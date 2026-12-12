"""Local backups, configuration comparison and confirmed restore."""
import asyncio
import aiohttp
import json
import re
import tempfile
import sys
import shutil
from pathlib import Path
import base64
import hashlib
import io
import ipaddress
import time
import uuid
import zipfile
from homeassistant.helpers.storage import Store
from homeassistant.helpers.aiohttp_client import async_get_clientsession

class BackupManager:
    def __init__(self, inventory):
        self.inv = inventory
        self.store = Store(inventory.hass, 1, 'tasmota_control_center.backups', private=True)
        self.records = []
        self.report = []
        self.jobs = {}
        self.busy = False
        self.schedule = 0
        self.last_run = 0
        self.retention = 5
        self.lock = asyncio.Lock()
        self.critical = []
        self.threshold = -75
        self.activity = []

    async def load(self):
        data = await self.store.async_load() or {}
        self.records = data.get('records', [])
        self.schedule = data.get('schedule', 0)
        self.last_run = data.get('last_run', 0)
        self.retention = data.get('retention', 5)
        self.report = data.get('report', [])
        self.critical = data.get('critical', [])
        self.threshold = data.get('threshold', -75)
        self.activity = data.get('activity', [])
        # Never resume a potentially destructive restore after a restart.
        latest = {}
        for event in self.activity:
            if event.get('action')=='restore': latest[event.get('mac')]=event.get('state')
        for mac,state in latest.items():
            if state=='sending': self.audit(mac,'restore','failed_or_unknown')

    async def save(self):
        await self.store.async_save(dict(records=self.records, schedule=self.schedule, last_run=self.last_run, retention=self.retention, report=self.report, critical=self.critical, threshold=self.threshold, activity=self.activity[-500:]))

    def summary(self):
        return dict(records=[{k:v for k,v in r.items() if k != 'data'} for r in self.records], busy=self.busy, jobs=self.jobs, report=self.report, schedule=self.schedule, retention=self.retention, critical=self.critical, threshold=self.threshold, activity=self.activity[-500:])

    def audit(self, mac, action, state):
        self.activity.append(dict(mac=mac, action=action, state=state, time=time.time()))
        self.activity=self.activity[-500:]

    def verify(self, ids):
        records=[r for r in self.records if r["id"] in ids]
        if not records or len(records)!=len(set(ids)): raise ValueError("Unknown backup")
        for r in records:
            raw=base64.b64decode(r["data"],validate=True)
            if len(raw)!=r["size"] or hashlib.sha256(raw).hexdigest()!=r["sha256"]: raise ValueError("Checksum mismatch")
            r["verified_at"]=time.time()
        return records

    async def restore_check(self, ids):
        async with self.lock:
            if len(ids)!=1: raise ValueError('Select one backup')
            r=self.verify(ids)[0]
            mac=r['mac']; d=self.inv.devices.get(mac)
            if not d or mac in self.critical: raise ValueError('Device missing or protected')
            ip=ipaddress.ip_address(d['ip'])
            if ip not in ipaddress.ip_network(self.inv.entry.data['network']): raise ValueError('Outside network')
            s=await self.inv.ota.query(ip,'Status 0')
            if int(s['StatusSTS']['Wifi']['Signal']) < self.threshold: raise ValueError('Segnale Wi-Fi insufficiente')
            if s['StatusNET']['Mac'].replace(':','').upper()!=mac: raise ValueError('MAC mismatch')
            f=s['StatusFWR']
            if f.get('Version')!=r.get('firmware') or f.get('Hardware')!=r.get('hardware'): raise ValueError('Firmware/hardware mismatch')
            validation=await self.inv.hass.async_add_executor_job(compare_configs,base64.b64decode(r['data']),base64.b64decode(r['data']))
            if validation.get('mode')!='decoded': raise ValueError('Decoder DMP non operativo: ripristino bloccato')
            self.audit(mac,'restore_check','passed')
            await self.save()
            return dict(ok=True, message='Identità, firmware e SHA-256 verificati. Pronto per ripristino con conferma esplicita; nessuna scrittura eseguita.')

    async def compare(self, ids):
        async with self.lock:
            records=self.verify(ids)
            if len(records)!=2 or records[0]['mac']!=records[1]['mac']:
                raise ValueError('Selezionare due backup dello stesso dispositivo')
            raw=[base64.b64decode(r['data'],validate=True) for r in records]
            return await self.inv.hass.async_add_executor_job(compare_configs, *raw)

    async def restore(self, ids):
        if getattr(self.inv,'closing',False) or self.busy or self.inv.ota.busy: raise ValueError('Operazione già in corso')
        await self.restore_check(ids)
        async with self.lock:
            if getattr(self.inv,'closing',False) or self.busy or self.inv.ota.busy: raise ValueError('Operazione già in corso')
            r=self.verify(ids)[0]; mac=r['mac']
            self.busy=True; self.jobs={mac:'restore'}
            try:
                if mac in self.critical: raise ValueError('Dispositivo protetto')
                pre=await self.capture(mac)
                if (pre['firmware'],pre['hardware'])!=(r['firmware'],r['hardware']): raise ValueError('Firmware/hardware cambiato')
                self.records.insert(0,pre); await self.save()
                ip=ipaddress.ip_address(self.inv.devices[mac]['ip'])
                live=await self.inv.ota.query(ip,'Status 0')
                if live['StatusNET']['Mac'].replace(':','').upper()!=mac or int(live['StatusSTS']['Wifi']['Signal'])<self.threshold: raise ValueError('Identità o segnale non valido')
                raw=base64.b64decode(r['data'],validate=True)
                validation=await self.inv.hass.async_add_executor_job(compare_configs,raw,raw)
                if validation.get('mode')!='decoded' or not validation.get('identical'): raise ValueError('Ripristino bloccato: decoder DMP non disponibile o configurazione non valida')
                session=async_get_clientsession(self.inv.hass)
                # Load the restore page to select settings upload mode.
                async with session.get(f'http://{ip}/rs',timeout=10,allow_redirects=False) as response:
                    response.raise_for_status(); page=await response.text()
                    if not re.search(r'/u2',page): raise ValueError('Modulo ripristino non riconosciuto')
                form=aiohttp.FormData(); form.add_field('u2',raw,filename='config.dmp',content_type='application/octet-stream')
                self.audit(mac,'restore','sending'); await self.save()
                async with session.post(f'http://{ip}/u2',params={'rs':str(len(raw))},data=form,timeout=45,allow_redirects=False) as response:
                    response.raise_for_status(); body=await response.text()
                    if re.search(r'failed|failure|fallito|errore',body,re.I): raise ValueError('Risposta di errore dal dispositivo')
                await asyncio.sleep(15)
                for _ in range(24):
                    try:
                        after=await self.capture(mac)
                        if (after['firmware'],after['hardware'])!=(r['firmware'],r['hardware']): raise ValueError('Firmware/hardware inatteso')
                        diff=await self.inv.hass.async_add_executor_job(compare_configs,raw,base64.b64decode(after['data']))
                        self.records.insert(0,after)
                        state='verified' if diff.get('mode')=='decoded' and diff['identical'] else 'review_required'
                        self.audit(mac,'restore',state); await self.save()
                        return dict(ok=state=='verified',message='Dispositivo nuovamente raggiungibile. '+('Configurazione identica.' if state=='verified' else 'Verifica strutturale non conclusiva. Differenze rilevate: '+', '.join(diff['paths'][:30])),preventive_backup=pre['id'])
                    except Exception:
                        await asyncio.sleep(5)
                raise ValueError('Ripristino inviato, verifica non riuscita: controllare il dispositivo. Nessun nuovo tentativo automatico.')
            except (Exception, asyncio.CancelledError):
                self.audit(mac,'restore','failed_or_unknown'); await self.save(); raise
            finally:
                self.busy=False; self.jobs={}

    async def capture(self, mac):
        d = self.inv.devices[mac]
        ip = ipaddress.ip_address(d['ip'])
        if ip not in ipaddress.ip_network(self.inv.entry.data['network']):
            raise ValueError('Address outside configured network')
        session = async_get_clientsession(self.inv.hass)
        # Verify device identity immediately before downloading.
        async with session.get(f'http://{ip}/cm', params={'cmnd':'Status 0'}, timeout=8, allow_redirects=False) as r:
            r.raise_for_status()
            status = await r.json(content_type=None)
        if status['StatusNET']['Mac'].replace(':','').upper() != mac:
            raise ValueError('MAC mismatch')
        async with session.get(f'http://{ip}/dl', timeout=20, allow_redirects=False) as r:
            if r.status != 200: raise ValueError(f'HTTP {r.status}')
            disposition = r.headers.get('Content-Disposition','').lower()
            if '.dmp' not in disposition: raise ValueError('Expected Tasmota DMP attachment')
            data = bytearray()
            async for chunk in r.content.iter_chunked(4096):
                data.extend(chunk)
                if len(data)>65536: raise ValueError('Backup too large')
        fresh=await self.inv.ota.query(ip,'Status 0')
        if fresh['StatusNET']['Mac'].replace(':','').upper()!=mac or fresh['StatusFWR']!=status['StatusFWR']: raise ValueError('Identità o firmware cambiati durante il backup')
        if len(data)<512 or data.lstrip().startswith((b'<',b'{')): raise ValueError('Invalid backup response')
        return dict(id=uuid.uuid4().hex, mac=mac, name=d.get('name',mac), model=d.get('model'), firmware=status['StatusFWR']['Version'], hardware=status['StatusFWR']['Hardware'], created=time.time(), size=len(data), sha256=hashlib.sha256(data).hexdigest(), data=base64.b64encode(data).decode())

    def start(self, macs):
        if getattr(self.inv,'closing',False) or self.busy or self.inv.ota.busy: raise ValueError("Operazione già in corso")
        self.busy=True
        self.jobs={mac: "queued" for mac in dict.fromkeys(macs)}
        self.inv.entry.async_create_background_task(self.inv.hass,self.run(list(self.jobs)), 'tcc_backup')

    async def run(self, macs):
        try:
            async with self.lock:
                for mac in dict.fromkeys(macs):
                    if self.jobs[mac]=="cancelled":
                        self.audit(mac,"backup","cancelled")
                        continue
                    self.jobs[mac]="running"
                    self.report=[r for r in self.report if r["mac"]!=mac]
                    try:
                        record=await self.capture(mac)
                        self.records.insert(0,record)
                        await self.save() # persist before pruning
                        count=0; kept=[]
                        for r in self.records:
                            if r['mac']==mac: count+=1
                            if r['mac']!=mac or count<=self.retention: kept.append(r)
                        self.records=kept
                        await self.save()
                        self.report.append(dict(mac=mac,ok=True))
                        self.jobs[mac]="done"
                    except Exception as exc:
                        self.jobs[mac]="failed"
                        self.report.append(dict(mac=mac,ok=False,error=type(exc).__name__+': '+str(exc)[:180]))
                    self.audit(mac,"backup",self.jobs[mac])
                    await self.save()
                self.last_run=time.time()
                await self.save()
        finally:
            for mac,state in list(self.jobs.items()):
                if state in ('queued','running'):
                    self.jobs[mac]='failed' if state=='running' else 'cancelled'
                    self.audit(mac,'backup',self.jobs[mac])
            try:
                await self.save()
            finally:
                self.busy=False

    async def tick(self,*_):
        if not getattr(self.inv,"closing",False) and self.schedule and not self.busy and not self.inv.ota.busy and time.time()-self.last_run>=self.schedule*3600:
            self.start(list(self.inv.devices))

    def export(self, ids):
        selected=[r for r in self.records if r['id'] in ids]
        if not selected or len(selected)!=len(set(ids)): raise ValueError('Unknown backup')
        out=io.BytesIO()
        with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
            for r in selected:
                raw=base64.b64decode(r['data'],validate=True)
                if hashlib.sha256(raw).hexdigest()!=r['sha256']: raise ValueError('Checksum mismatch')
                z.writestr(f"{r['mac']}_{r['id']}.dmp",raw)
        return base64.b64encode(out.getvalue()).decode()


def compare_configs(a,b):
    """Use the decoder when available; otherwise provide a safe binary fallback."""
    import subprocess
    def binary_fallback(reason=None):
        identical=hashlib.sha256(a).hexdigest()==hashlib.sha256(b).hexdigest()
        message='I backup sono binariamente identici.' if identical else 'Il decoder strutturale non è disponibile; i backup risultano diversi a livello binario.'
        return dict(identical=identical,count=0 if identical else 1,paths=[] if identical else ['raw_backup'],mode='binary',message=message,reason=reason)
    from importlib.metadata import distribution
    try:
        dist=distribution('decode-config')
        entry=next(e for e in dist.entry_points if e.group=='console_scripts' and e.name in ('decode-config','decode-config.py'))
        # Preserve HA's dependency search paths in the child interpreter.
        launcher="import sys,json; sys.path[:]=json.loads(sys.argv.pop(1)); from importlib.metadata import distribution; e=next(e for e in distribution('decode-config').entry_points if e.group=='console_scripts' and e.name in ('decode-config','decode-config.py')); sys.exit(e.load()())"
        command=[sys.executable,'-c',launcher,json.dumps(sys.path)]
    except (ImportError,StopIteration):
        executable=shutil.which('decode-config') or shutil.which('decode-config.py')
        if not executable: return binary_fallback('decoder_missing')
        command=[executable]
    def decode(raw,folder,name):
        source=Path(folder)/(name+'.dmp'); target=Path(folder)/(name+'.json')
        source.write_bytes(raw)
        result=subprocess.run(command+['--source',str(source),'--output-format','json'],capture_output=True,timeout=30)
        if result.returncode: raise ValueError('Decoder exit code '+str(result.returncode))
        data=json.loads(result.stdout)
        if not isinstance(data,dict) or not data: raise ValueError('Decoder output invalid')
        return data
    def flatten(obj,path=''):
        if isinstance(obj,dict):
            for k,v in obj.items():
                if k in ('header',): continue
                yield from flatten(v,path+'.'+str(k) if path else str(k))
        elif isinstance(obj,list):
            for i,v in enumerate(obj): yield from flatten(v,f'{path}[{i}]')
        else: yield path,obj
    try:
        with tempfile.TemporaryDirectory(prefix='tcc-dmp-') as folder:
            x=dict(flatten(decode(a,folder,'a'))); y=dict(flatten(decode(b,folder,'b')))
        missing=object(); paths=sorted(k for k in x.keys()|y.keys() if x.get(k,missing)!=y.get(k,missing))
        return dict(identical=not paths,count=len(paths),paths=paths[:500],mode='decoded')
    except Exception as exc:
        return binary_fallback(str(exc)[:200])
