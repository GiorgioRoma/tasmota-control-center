"""Conservative official OTA: explicit plan, fresh backup, no automatic retries."""
import asyncio, ipaddress, re, time
from homeassistant.helpers.storage import Store
from homeassistant.helpers.aiohttp_client import async_get_clientsession

class OTA:
    def __init__(self, inv):
        self.inv=inv; self.busy=False; self.rows=[]; self.plan=None; self.store=Store(inv.hass,1,"tasmota_control_center.firmware"); self.last_check=0
    async def load(self):
        d=await self.store.async_load() or {}; self.rows=d.get("rows",[]);
        for row in self.rows:
            if row.get('restore_pending'):
                row.update(state='error',error='URL originale da verificare manualmente: '+row['restore_pending'])
            elif row.get('state')=='updating':
                row.update(state='error',manual_review=True,error='Aggiornamento interrotto: verifica manuale necessaria')
            elif not row.get('checked') or row.get('state') in ('queued','checking','backup'): row['state']='unverified'
        self.last_check=d.get("last_check",0)
    async def tick(self,*_):
        if not getattr(self.inv,"closing",False) and not self.busy and not self.inv.backups.busy and self.inv.devices and time.time()-self.last_check>=86400:
            pending={r['mac'] for r in self.rows if r.get('restore_pending') or r.get('manual_review')}
            ids=[i for i in self.inv.devices if i not in pending]
            if ids: self.start(ids)
    def start(self,ids,source="native",custom_url=""):
        if getattr(self.inv,"closing",False) or self.busy or self.inv.backups.busy: raise ValueError("Operazione già in corso")
        if any(r.get("restore_pending") and r["mac"] in ids for r in self.rows): raise ValueError("Ripristino URL originale in sospeso: controllo manuale richiesto")
        if any(i not in self.inv.devices for i in ids): raise ValueError("Dispositivo sconosciuto")
        self.busy=True
        rows={r['mac']:r for r in self.rows}
        for mac in ids: rows[mac]=dict(mac=mac,state='queued',source=source)
        self.rows=list(rows.values())
        self.inv.entry.async_create_background_task(self.inv.hass,self.preview(ids,source,custom_url),'tcc_ota_preview')
    async def query(self, ip, cmd):
        async with async_get_clientsession(self.inv.hass).get(f'http://{ip}/cm',params={'cmnd':cmd},timeout=8,allow_redirects=False) as r:
            if r.status!=200: raise ValueError(f'HTTP {r.status}')
            return await r.json(content_type=None)
    async def release(self):
        async with async_get_clientsession(self.inv.hass).get('https://api.github.com/repos/arendst/Tasmota/releases/latest',timeout=15,allow_redirects=False) as r:
            r.raise_for_status(); d=await r.json()
        tag=d['tag_name']; version=tag.lstrip('v')
        if not re.fullmatch(r'\d+\.\d+\.\d+',version): raise ValueError('Unsupported release tag')
        return version, {a['name']:a['browser_download_url'] for a in d['assets']}
    async def check(self, mac, version, assets, source="native", custom_url="", preview_only=False):
        d=self.inv.devices[mac]; ip=ipaddress.ip_address(d['ip'])
        if ip not in ipaddress.ip_network(self.inv.entry.data['network']): raise ValueError('Outside network')
        s=await self.query(ip,'Status 0'); f=s['StatusFWR']; n=s['StatusNET']; w=s['StatusSTS']['Wifi']; m=s['StatusMEM']
        if n['Mac'].replace(':','').upper()!=mac: raise ValueError('MAC mismatch')
        if not preview_only and mac in self.inv.backups.critical: raise ValueError('Protected device')
        if not preview_only and int(w['Signal']) < self.inv.backups.threshold: raise ValueError('Weak Wi-Fi')
        old=str(f['Version']); match=re.match(r'^(\d+\.\d+\.\d+)\(',old)
        if not match: raise ValueError('Unknown installed version')
        a=tuple(map(int,match[1].split('.'))); b=tuple(map(int,version.split('.')))
        if not preview_only and (b<=a or b[0]!=a[0] or b[1]-a[1]>1): raise ValueError('Not a newer same-major release; manual review required')
        url=(await self.query(ip,'OtaUrl'))['OtaUrl']; name=url.rsplit('/',1)[-1]; hw=str(f['Hardware']).lower()
        if 'esp8266' in hw or 'esp8285' in hw:
            if '(release-tasmota)' not in old: raise ValueError('Build installata non riconosciuta')
            if name not in ('tasmota.bin.gz','tasmota-IT.bin.gz') or int(m['FlashSize'])<1024: raise ValueError('Unsupported ESP8266 variant/flash')
        elif 'esp32' in hw and 'single-core' in old.lower():
            if '(release-solo1)' not in old: raise ValueError('Build installata non riconosciuta')
            if name!='tasmota32solo1.bin' or int(m['FlashSize'])<4096: raise ValueError('Unsupported ESP32 variant/flash')
        else: raise ValueError('Unsupported hardware')
        target=assets.get(name,''); expected=f'https://github.com/arendst/Tasmota/releases/download/v{version}/{name}'
        if target!=expected: raise ValueError('Exact official asset unavailable')
        from urllib.parse import urlsplit
        u=urlsplit(url)
        path='/tasmota32/release/' if name.startswith('tasmota32') else '/tasmota/release/'
        if u.scheme not in ('http','https') or u.netloc!='ota.tasmota.com' or u.path!=path+name or u.query or u.fragment: raise ValueError('URL nativo non ufficiale o non riconosciuto: controllo manuale')
        if source not in ('native','official','custom'): raise ValueError('Sorgente non valida')
        if source=='custom' and custom_url!=target: raise ValueError('URL personalizzato ammesso solo se coincide con asset ufficiale verificato')
        return dict(source=source,mac=mac,ip=str(ip),old=old,version=version,url=url if source=='native' else target,previous_url=url,name=d.get('name',mac),state='ready')
    async def preview(self, ids, source="native", custom_url=""):
        rows={r['mac']:r for r in self.rows}
        for mac in ids: rows[mac]=dict(mac=mac,state='queued')
        self.rows=list(rows.values())
        try:
            try: version,assets=await self.release()
            except Exception:
                for mac in ids: rows[mac].update(state='error',checked=time.time(),error='Catalogo ufficiale non disponibile')
                return
            for mac in dict.fromkeys(ids):
                d=self.inv.devices[mac]; r=rows[mac]; r.update(state='checking',checked=time.time(),old=d.get('firmware'),version=version,source=source)
                try:
                    ip=ipaddress.ip_address(d['ip'])
                    if ip not in ipaddress.ip_network(self.inv.entry.data['network']): raise ValueError('IP fuori rete')
                    live=await self.query(ip,'Status 0')
                    if live['StatusNET']['Mac'].replace(':','').upper()!=mac: raise ValueError('MAC non corrispondente')
                    r['old']=live['StatusFWR']['Version']
                    old=re.match(r'^\d+\.\d+\.\d+',str(r['old']))
                    if not old: raise ValueError('Versione installata sconosciuta')
                    a=tuple(map(int,old[0].split('.'))); b=tuple(map(int,version.split('.')))
                    r.update(await self.check(mac,version,assets,source,custom_url,preview_only=True))
                    if a>=b: r.update(state='current' if a==b else 'ahead')
                    else: r.update(await self.check(mac,version,assets,source,custom_url))
                except Exception as e: r.update(state='blocked',error=str(e)[:200])
            self.last_check=time.time()
        finally:
            try:
                await self.store.async_save(dict(rows=self.rows,last_check=self.last_check))
            finally:
                self.busy=False
    def summary(self): return dict(busy=self.busy,rows=self.rows)
    def execute(self, ids, parallel):
        if getattr(self.inv,"closing",False) or self.busy or self.inv.backups.busy: raise ValueError('Operazione già in corso')
        if parallel!=1: raise ValueError('Solo aggiornamento sequenziale')
        if not ids or len(ids)>100 or len(set(ids))!=len(ids): raise ValueError('Selezione non valida')
        rows={r['mac']:r for r in self.rows}
        if any(i not in rows or rows[i].get('restore_pending') or rows[i]['state']!='ready' or time.time()-rows[i].get('checked',0)>900 or i in self.inv.backups.critical for i in ids):
            raise ValueError('Verifica firmware recente e compatibile richiesta per tutti i selezionati')
        self.busy=True
        self.inv.entry.async_create_background_task(self.inv.hass,self.run(ids,parallel),'tcc_ota_update')

    async def run(self, ids, parallel):
        b=self.inv.backups
        rows={r['mac']:r for r in self.rows}
        stop=asyncio.Event(); semaphore=asyncio.Semaphore(parallel)
        async def worker(mac):
            row=rows[mac]
            plan=None; changed=False
            async with semaphore:
                if stop.is_set(): row['state']='cancelled'; return
                try:
                    async with b.lock:
                        if b.busy or mac in b.critical: raise ValueError('Backup occupato o dispositivo protetto')
                        plan=await self.check(mac,version,assets,row.get("source","native"),row.get("url",""))
                        if plan['version']!=row['version'] or plan['old']!=row['old']: raise ValueError('Piano cambiato: nuova verifica necessaria')
                        row['state']='backup'
                        record=await b.capture(mac); b.records.insert(0,record); await b.save()
                        if mac in b.critical: raise ValueError('Dispositivo protetto')
                        plan=await self.check(mac,version,assets,row.get("source","native"),row.get("url",""))
                        if plan['old']!=record['firmware']: raise ValueError('Firmware cambiato')
                        if plan['url']!=row.get('url'): raise ValueError('URL OTA cambiato: nuova verifica necessaria')
                        if plan['previous_url']!=row.get('previous_url'): raise ValueError('URL originale cambiato')
                        if plan['url']!=plan['previous_url']:
                            changed=True
                            row['restore_pending']=plan['previous_url']
                            await self.store.async_save(dict(rows=self.rows,last_check=self.last_check))
                            response=await self.query(plan['ip'],'OtaUrl '+plan['url'])
                            if response.get('OtaUrl')!=plan['url']: raise ValueError('URL alternativo non confermato')
                        row['state']='updating'; b.audit(mac,'ota','sent'); await b.save()
                        await self.store.async_save(dict(rows=self.rows,last_check=self.last_check))
                        await self.query(plan['ip'],'Upgrade 1')
                    await asyncio.sleep(30)
                    for _ in range(60):
                        try:
                            status=await self.query(plan['ip'],'Status 0')
                            if status['StatusNET']['Mac'].replace(':','').upper()!=mac: raise ValueError('MAC cambiato')
                            if status['StatusFWR']['Version'].split('(')[0]==version and status['StatusFWR']['Hardware']==record['hardware']:
                                row.update(state='current',old=status['StatusFWR']['Version'],checked=time.time()); break
                        except Exception: pass
                        await asyncio.sleep(5)
                    else: raise ValueError('Aggiornamento non verificato: controllo manuale richiesto')
                    async with b.lock:
                        b.audit(mac,'ota','verified'); await b.save()
                except Exception as exc:
                    row.update(state='error',error=str(exc)[:200]); stop.set()
                    async with b.lock:
                        b.audit(mac,'ota','failed_or_unknown'); await b.save()
                finally:
                    if changed and plan:
                        try:
                            live=await self.query(plan['ip'],'Status 0')
                            if live['StatusNET']['Mac'].replace(':','').upper()!=mac: raise ValueError('MAC cambiato')
                            result=await self.query(plan['ip'],'OtaUrl '+plan['previous_url'])
                            if result.get('OtaUrl')!=plan['previous_url']: raise ValueError('Ripristino URL non confermato')
                            row.pop('restore_pending',None)
                        except Exception:
                            row.update(state='error',error='URL originale da ripristinare manualmente: '+plan['previous_url']); stop.set()
                        await self.store.async_save(dict(rows=self.rows,last_check=self.last_check))

        try:
            version,assets=await self.release()
            await asyncio.gather(*(worker(mac) for mac in ids))
        except Exception as exc:
            for mac in ids:
                if rows[mac]["state"] not in ("current","error","cancelled"): rows[mac].update(state="error",error=str(exc)[:200])
        finally:
            try:
                await self.store.async_save(dict(rows=self.rows,last_check=self.last_check))
            finally:
                self.busy=False
