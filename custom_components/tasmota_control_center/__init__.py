import asyncio, ipaddress, time, re, uuid
from pathlib import Path
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC
from homeassistant.helpers.event import async_track_time_interval
from datetime import timedelta
from .mqtt_monitor import Monitor, update_wifi
from .diagnostics import Diagnostics
from .anomaly_monitor import AnomalyMonitor
import logging
import voluptuous as vol
from .backup_manager import BackupManager
from .ota_manager import OTA
_LOGGER = logging.getLogger(__name__)
DOMAIN='tasmota_control_center'
class Inventory:
    def __init__(self,hass,entry):
        self.hass=hass; self.entry=entry; self.store=Store(hass,1,DOMAIN); self.devices={}; self.lock=asyncio.Lock(); self.scanning=False; self.monitor=Monitor(self); self.backups=BackupManager(self); self.ota=OTA(self); self.diagnostics=Diagnostics(self); self.discovery_store=Store(hass,1,DOMAIN+".discovery"); self.discovery={"full_minutes":60,"known_minutes":2}; self.last_full=0; self.last_known=0; self.pending={}; self.last_report={}; self.mqtt_retry_at=0; self.closing=False
    async def tick_discovery(self,*_):
        if self.closing: return
        now=time.time()
        if not self.monitor.active and now>=self.mqtt_retry_at:
            self.mqtt_retry_at=now+120
            try:
                await self.monitor.start()
            except Exception:
                _LOGGER.debug("MQTT unavailable; retry scheduled", exc_info=True)
        if self.closing or self.lock.locked(): return
        if now-self.last_full>=self.discovery['full_minutes']*60:
            await self.scan()
        elif self.pending or now-self.last_known>=self.discovery['known_minutes']*60:
            await self.scan(full=False)
    def candidate(self,mac,ip):
        try:
            addr=ipaddress.ip_address(ip)
            if addr not in ipaddress.ip_network(self.entry.data['network']) or addr.version!=4: return
        except (ValueError,TypeError): return
        if self.devices.get(mac,{}).get('ip')!=str(addr) and len(self.pending)<1024:
            self.pending[mac]=str(addr)
    async def scan(self,*_,full=True):
        if self.closing or self.lock.locked(): return
        async with self.lock:
            self.scanning=True
            started=time.time(); pending=dict(self.pending); self.pending.clear()
            network=ipaddress.ip_network(self.entry.data['network'])
            known={mac:d.get('ip') for mac,d in self.devices.items() if d.get('discovery_http') or d.get('last_seen')}
            targets={str(ip) for ip in network.hosts()} if full else set()
            if not full:
                for ip in [*known.values(),*pending.values()]:
                    try:
                        if ipaddress.ip_address(ip) in network: targets.add(str(ip))
                    except (ValueError,TypeError): pass
            try:
                sem=asyncio.Semaphore(16); session=async_get_clientsession(self.hass)
                async def query(ip,cmd):
                    try:
                        async with session.get(f'http://{ip}/cm',params={'cmnd':cmd},timeout=3,allow_redirects=False) as r:
                            if r.status!=200:return {}
                            data=await r.json(content_type=None)
                            return data if isinstance(data,dict) else {}
                    except Exception:return {}
                async def probe(ip):
                    async with sem:
                        d=await query(ip,'Status 0')
                        if not isinstance(d,dict) or not all(k in d for k in ('Status','StatusFWR','StatusNET')):return None
                        s=d['Status']; f=d['StatusFWR']; n=d['StatusNET']; w=d.get('StatusSTS',{}).get('Wifi',{}); m=d.get('StatusMEM',{})
                        mac=re.sub('[^0-9A-F]','',str(n.get('Mac','')).upper())
                        if len(mac)!=12:return None
                        previous=self.devices.get(mac,{})
                        info=dict(restart=d.get('StatusPRM',{}).get('RestartReason'),bootcount=d.get('StatusPRM',{}).get('BootCount'),gateway=n.get('Gateway'),subnet=n.get('Subnetmask'),dns=n.get('DNSServer1'),build=f.get('BuildDateTime'))
                        if not full and previous.get('gpio') and previous.get('discovery_http') and previous.get('ip')==str(ip) and previous.get('firmware')==f.get('Version'):
                            return mac,dict(system_info=info,wifi_raw=w,ip=str(ip),mac=mac,name=s.get('DeviceName') or previous.get('name'),firmware=f.get('Version'),hardware=f.get('Hardware'),rssi=w.get('RSSI'),dbm=w.get('Signal'),flash=m.get('FlashSize'),heap=m.get('Heap'),online=True,last_seen=time.time(),uptime=d.get('StatusSTS',{}).get('Uptime'),misses=0,discovery_http=True)
                        gpio=await query(ip,'GPIO'); mod=await query(ip,'Module'); tpl=await query(ip,'Template'); ota=await query(ip,'OtaUrl'); full_topic=await query(ip,'FullTopic'); period=await query(ip,'TelePeriod')
                        modules=mod.get('Module',{}) if isinstance(mod,dict) else {}; mid,model=next(iter(modules.items()),('', 'Unknown')) if isinstance(modules,dict) else ('','Unknown')
                        if mid=='0' and isinstance(tpl,dict):model=tpl.get('NAME',model)
                        if tpl.get('BASE')==46 and mid=='0' and not str(model).lower().startswith('shelly'):model='Shelly 1 (inferred)'
                        model=re.sub(r'^Shelly1$', 'Shelly 1',str(model),flags=re.I)
                        brand=next((b for b in ('Shelly','Sonoff','Athom','Gosund','Moes','Tuya') if model.lower().startswith(b.lower())), 'Unknown')
                        return mac,dict(system_info=info,wifi_raw=w,ip=str(ip),mac=mac,name=s.get('DeviceName') or str(ip),model=model,brand=brand,hardware=f.get('Hardware'),firmware=f.get('Version'),topic=s.get('Topic'),area=str(s.get('Topic','')).split('/')[0],rssi=w.get('RSSI'),dbm=w.get('Signal'),flash=m.get('FlashSize'),heap=m.get('Heap'),gpio={k:v for k,v in gpio.items() if re.fullmatch(r"GPIO\d+",k,re.I)},template=tpl,module=mid,discovery_http=True,hostname=n.get("Hostname"),ota=ota.get('OtaUrl'),full_topic=full_topic.get('FullTopic'),tele_period=period.get('TelePeriod'),sensors=list(d.get('StatusSNS',{})),online=True,last_seen=time.time(),uptime=d.get('StatusSTS',{}).get('Uptime'),misses=0)
                ordered=sorted(targets)
                results=await asyncio.gather(*(probe(ip) for ip in ordered),return_exceptions=True)
                failed_ips=set()
                found={}
                for ip,result in zip(ordered,results):
                    if isinstance(result,Exception):
                        failed_ips.add(ip)
                        _LOGGER.warning('Tasmota discovery probe failed: %s',type(result).__name__)
                    if isinstance(result,tuple):
                        mac,data=result
                        # A discovery candidate must answer with its own MAC; other valid HTTP discoveries are independent.
                        found[mac]=data
                for mac,d in self.devices.items():
                    if mac not in found and (full or known.get(mac) in targets):
                        if known.get(mac) in failed_ips: continue
                        d['misses']=d.get('misses',0)+1
                        if d['misses']>=2:d['online']=False
                for mac,data in found.items():
                    d=self.devices.setdefault(mac,{})
                    d.setdefault('first_seen',d.get('last_seen') or started)
                    wifi=data.pop('wifi_raw',{})
                    d.update(data)
                    update_wifi(d,wifi,time.time())
                self.last_known=time.time()
                if full:self.last_full=self.last_known
                self.last_report=dict(kind='full' if full else 'known',targets=len(targets),found=len(found),duration=round(time.time()-started,1),time=self.last_known,probe_errors=len(failed_ips))
                await self.store.async_save({mac:{k:v for k,v in d.items() if k != "mqtt_sensor_payload"} for mac,d in self.devices.items()})
            except (Exception, asyncio.CancelledError):
                # Preserve candidates received before an interrupted scan. Newer MQTT announcements win.
                self.pending={**pending,**self.pending}
                raise
            finally:self.scanning=False
def _official_tasmota_device(hass, mac):
    """Return the official Tasmota config entry and HA device for a MAC."""
    registry = dr.async_get(hass)
    mac = re.sub(r'[^0-9A-F]', '', str(mac).upper())
    if len(mac) != 12:
        return None, None
    colon_mac = ':'.join(mac[i:i + 2] for i in range(0, 12, 2))
    for config_entry in hass.config_entries.async_entries('tasmota'):
        for candidate in (colon_mac, mac, colon_mac.lower(), mac.lower()):
            device = registry.async_get_device_by_connection(
                (CONNECTION_NETWORK_MAC, candidate), config_entry.entry_id
            )
            if device is not None:
                return config_entry, device
    return None, None


@websocket_api.websocket_command({'type':DOMAIN+'/inventory'})
@websocket_api.async_response
async def inventory(hass,connection,msg):
    if not connection.user.is_admin: return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj:
        return connection.send_result(msg['id'], {'devices': [], 'scanning': False})
    devices=[]
    for device in obj.devices.values():
        row=dict(device)
        entry, registry_device = _official_tasmota_device(hass, row.get('mac'))
        row['ha_removal_available'] = bool(entry and registry_device and str(getattr(entry.state, "value", entry.state)) == "loaded" and entry.supports_remove_device and registry_device.config_entry_id == entry.entry_id)
        row['ha_device_id'] = registry_device.id if row['ha_removal_available'] else None
        devices.append(row)
    connection.send_result(msg['id'],{'devices':devices,'scanning':obj.scanning,'discovery':{**obj.discovery,'network':obj.entry.data['network'],'last_full':obj.last_full,'last_known':obj.last_known,'report':obj.last_report,'pending':len(obj.pending)},'mqtt':{'active':obj.monitor.active,'messages':obj.monitor.messages,'last_message':obj.monitor.last_message,'total':obj.monitor.total,'unmatched':obj.monitor.unmatched,'retained':obj.monitor.retained,'last_received':obj.monitor.last_received,'subscriptions':obj.monitor.subscriptions}})

@websocket_api.websocket_command({'type':DOMAIN+'/scan'})
@websocket_api.async_response
async def scan(hass,connection,msg):
    if not connection.user.is_admin:return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj or obj.closing: return connection.send_error(msg['id'],'unavailable','Integration unavailable')
    if obj.scanning or obj.lock.locked(): return connection.send_error(msg['id'],'scan_busy','Scansione già in corso')
    obj.entry.async_create_background_task(hass, obj.scan(), "tcc_manual_discovery")
    connection.send_result(msg['id'])
async def collect_anomalies(obj):
    if obj.closing or obj.scanning or not obj.last_full:
        return None
    devices=list(obj.devices.values())
    journal=await configuration_journal(obj.hass).list()
    backup=obj.backups.summary()
    ota=obj.ota.summary()
    return {
        "offline":sum(d.get("online") is False for d in devices),
        "weak_wifi":sum(d.get("online") is True and isinstance(d.get("dbm"),(int,float)) and d["dbm"]<obj.backups.threshold for d in devices),
        "backup_failed":sum(r.get("ok") is False for r in backup.get("report",[])),
        "firmware_error":sum(r.get("state")=="error" for r in ota.get("rows",[])),
        "configuration_unconfirmed":sum(r.get("status")=="unconfirmed" and time.time()-r.get("time",0)<86400 for r in journal),
    }


@websocket_api.websocket_command({"type":DOMAIN+"/anomalies",vol.Optional("enabled"):bool,vol.Optional("notify"):bool})
@websocket_api.async_response
async def anomalies(hass,connection,msg):
    if not connection.user.is_admin:
        return connection.send_error(msg["id"],"unauthorized","Admin required")
    obj=hass.data.get(DOMAIN)
    if not obj or obj.closing:
        return connection.send_error(msg["id"],"unavailable","Integration unavailable")
    try:
        monitor=obj.anomalies
        if "enabled" in msg or "notify" in msg:
            await monitor.configure(msg.get("enabled",monitor.enabled),msg.get("notify",monitor.notify))
        connection.send_result(msg["id"],monitor.snapshot())
    except Exception as exc:
        connection.send_error(msg["id"],"anomaly_error",str(exc))


async def async_setup_entry(hass,entry):
    obj=Inventory(hass,entry); obj.devices=await obj.store.async_load() or {}; obj.discovery.update(await obj.discovery_store.async_load() or {}); await obj.backups.load(); await obj.ota.load(); await obj.diagnostics.load();
    for d in obj.devices.values():
        d.pop("mqtt_sensor_payload", None); d.pop("mqtt_count", None); d.pop("mqtt_seen", None); d.pop("mqtt_online", None); d.pop("mqtt_retained_count", None); d.pop("mqtt_last_topic", None); d.pop("mqtt_last_interval", None); d.pop("mqtt_sensor_seen", None); d.pop("mqtt_sensor_interval", None); d.pop("mqtt_first_seen", None)
    obj.anomalies=AnomalyMonitor(hass,DOMAIN,lambda:collect_anomalies(obj)); await obj.anomalies.load()
    hass.data[DOMAIN]=obj
    if not hass.data.get(DOMAIN+'_registered'):
        await hass.http.async_register_static_paths([StaticPathConfig('/tcc-assets-v10018/panel.js',str(Path(__file__).parent/'frontend'/'panel.js'),False), StaticPathConfig('/tcc-assets-v10018/cc-support.js',str(Path(__file__).parent/'frontend'/'cc-support.js'),False), StaticPathConfig('/tcc-assets-v10018/cc-ui.js',str(Path(__file__).parent/'frontend'/'cc-ui.js'),False), StaticPathConfig('/tcc-assets-v10018/cc-lit-runtime.js',str(Path(__file__).parent/'frontend'/'cc-lit-runtime.js'),False), StaticPathConfig('/tcc-assets-v10018/cc-lit-advanced.js',str(Path(__file__).parent/'frontend'/'cc-lit-advanced.js'),False), StaticPathConfig('/tcc-assets-v10018/cc-localization.js',str(Path(__file__).parent/'frontend'/'cc-localization.js'),False)])
        websocket_api.async_register_command(hass,anomalies); websocket_api.async_register_command(hass,configuration); websocket_api.async_register_command(hass,configuration_history); websocket_api.async_register_command(hass,discovery_settings); websocket_api.async_register_command(hass,diagnostics); websocket_api.async_register_command(hass,inventory); websocket_api.async_register_command(hass,scan); websocket_api.async_register_command(hass,backup); websocket_api.async_register_command(hass,ota); hass.data[DOMAIN+'_registered']=True
    await panel_custom.async_register_panel(hass, frontend_url_path=DOMAIN, webcomponent_name='tcc-panel-v10018', sidebar_title='Tasmota Control Center', sidebar_icon='mdi:chip', module_url='/tcc-assets-v10018/panel.js', require_admin=True)
    entry.async_on_unload(async_track_time_interval(hass,obj.anomalies.tick,timedelta(minutes=5)))
    entry.async_on_unload(async_track_time_interval(hass,obj.tick_discovery,timedelta(seconds=30)))
    entry.async_on_unload(async_track_time_interval(hass,obj.diagnostics.sample,timedelta(minutes=5)))
    entry.async_on_unload(async_track_time_interval(hass,obj.backups.tick,timedelta(minutes=1)))
    try:
        await obj.monitor.start()
    except Exception:
        _LOGGER.exception('MQTT monitoring unavailable; HTTP discovery remains active')
    entry.async_on_unload(async_track_time_interval(hass,obj.ota.tick,timedelta(hours=24)))
    async def initial():
        await obj.scan()
        await obj.ota.tick()
    entry.async_create_background_task(hass, initial(), "tcc_initial_discovery"); return True
async def async_unload_entry(hass,entry):
    obj=hass.data.get(DOMAIN)
    if obj:
        if obj.backups.busy or obj.ota.busy:
            _LOGGER.warning('Unload blocked while backup or firmware operation is active')
            return False
        obj.closing=True
        await obj.anomalies.close()
        obj.monitor.stop()
        async with obj.lock:
            pass
    frontend.async_remove_panel(hass,DOMAIN); hass.data.pop(DOMAIN,None); return True

@websocket_api.websocket_command({"type": DOMAIN+"/backup", vol.Required("action"):vol.In(["list","run","settings","export","cancel","verify","restore_check","restore","compare","protect","threshold"]), vol.Optional("ids",default=[]):vol.All([str],vol.Length(max=1024)), vol.Optional("confirm",default=False):bool, vol.Optional("schedule",default=0):vol.All(int,vol.Range(min=0,max=720)), vol.Optional("protected",default=True):bool, vol.Optional("threshold",default=-75):vol.All(int,vol.Range(min=-85,max=-50)), vol.Optional("retention",default=5):vol.All(int,vol.Range(min=1,max=20))})
@websocket_api.async_response
async def backup(hass,connection,msg):
    if not connection.user.is_admin: return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj or obj.closing: return connection.send_error(msg['id'],'unavailable','Integration unavailable')
    b=obj.backups
    try:
        action=msg['action']
        if action=='run':
            if b.busy: raise ValueError('Backup already running')
            if not msg['ids'] or any(i not in obj.devices for i in msg['ids']): raise ValueError('Select known devices')
            b.start(msg['ids'])
        elif action=='settings':
            async with b.lock:
                b.schedule=msg['schedule']; b.retention=msg['retention']; await b.save()
        elif action=='cancel':
            for mac in msg['ids']:
                if b.jobs.get(mac)=='queued': b.jobs[mac]='cancelled'
        elif action=='compare':
            return connection.send_result(msg['id'],await b.compare(msg['ids']))
        elif action=='restore':
            if not msg['confirm']: raise ValueError('Conferma esplicita richiesta')
            return connection.send_result(msg['id'],await b.restore(msg['ids']))
        elif action=='restore_check':
            result=await b.restore_check(msg['ids'])
            return connection.send_result(msg['id'],result)
        elif action=='verify':
            async with b.lock:
                records=b.verify(msg['ids'])
                await b.save()
            return connection.send_result(msg['id'],{'verified':[r['id'] for r in records]})
        elif action in ('protect','threshold'):
            if b.busy or obj.ota.busy: raise ValueError('Operazione in corso')
            async with b.lock:
                if action=='protect':
                    if not msg['ids'] or any(i not in obj.devices for i in msg['ids']): raise ValueError('Unknown device')
                    for mac in msg['ids']:
                        if msg['protected'] and mac not in b.critical: b.critical.append(mac)
                        elif not msg['protected'] and mac in b.critical: b.critical.remove(mac)
                        b.audit(mac,'protection','enabled' if msg['protected'] else 'disabled')
                else: b.threshold=msg['threshold']
                await b.save()
        elif action=='export':
            result=await hass.async_add_executor_job(b.export,msg['ids'])
            return connection.send_result(msg['id'],{'data':result})
        connection.send_result(msg['id'],b.summary())
    except Exception as exc:
        connection.send_error(msg['id'],'backup_error',str(exc))

@websocket_api.websocket_command({"type":DOMAIN+"/ota",vol.Required("action"):vol.In(["list","preview","run"]),vol.Optional("ids",default=[]):[str],vol.Optional("source",default="native"):vol.In(["native","official","custom"]),vol.Optional("custom_url",default=""):str,vol.Optional("confirm",default=False):bool,vol.Optional("parallel",default=1):vol.All(int,vol.Range(min=1,max=2))})
@websocket_api.async_response
async def ota(hass,connection,msg):
    if not connection.user.is_admin: return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj or obj.closing: return connection.send_error(msg['id'],'unavailable','Integration unavailable')
    o=obj.ota
    try:
        if msg['action']=='preview':
            if not msg['ids'] or len(msg['ids'])>100: raise ValueError('Select 1–100 devices')
            o.start(msg['ids'],msg['source'],msg['custom_url'])
        elif msg['action']=='run':
            if not msg['confirm']: raise ValueError('Conferma esplicita richiesta')
            o.execute(msg['ids'],msg['parallel'])
        connection.send_result(msg['id'],o.summary())
    except Exception as e: connection.send_error(msg['id'],'ota_error',str(e))

@websocket_api.websocket_command({'type':DOMAIN+'/diagnostics',vol.Required('mac'):str,vol.Required('hours'):vol.In([1,6,24,168])})
@websocket_api.async_response
async def diagnostics(hass,connection,msg):
    if not connection.user.is_admin: return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj or msg['mac'] not in obj.devices: return connection.send_error(msg['id'],'unknown_device','Unknown device')
    connection.send_result(msg['id'],obj.diagnostics.summary(msg['mac'],msg['hours']))

@websocket_api.websocket_command({'type':DOMAIN+'/discovery_settings',vol.Required('full_minutes'):vol.All(int,vol.Range(min=10,max=1440)),vol.Required('known_minutes'):vol.All(int,vol.Range(min=1,max=60))})
@websocket_api.async_response
async def discovery_settings(hass,connection,msg):
    if not connection.user.is_admin: return connection.send_error(msg['id'],'unauthorized','Admin required')
    obj=hass.data.get(DOMAIN)
    if not obj or obj.closing: return connection.send_error(msg['id'],'unavailable','Integration unavailable')
    settings={'full_minutes':msg['full_minutes'],'known_minutes':msg['known_minutes']}
    await obj.discovery_store.async_save(settings)
    obj.discovery=settings
    connection.send_result(msg['id'],obj.discovery)

class ConfigurationJournal:
    """Bounded persistent journal; pending entries survive interrupted writes."""
    def __init__(self, hass):
        self.store = Store(hass, 1, DOMAIN + ".configuration_history", private=True)
        self.lock = asyncio.Lock()

    async def list(self):
        async with self.lock:
            return (await self.store.async_load() or {}).get("records", [])

    async def put(self, record):
        async with self.lock:
            rows = (await self.store.async_load() or {}).get("records", [])
            rows = [r for r in rows if r["id"] != record["id"]]
            await self.store.async_save({"records": [dict(record), *rows][:500]})


def configuration_journal(hass):
    key = DOMAIN + "_configuration_journal"
    if key not in hass.data:
        hass.data[key] = ConfigurationJournal(hass)
    return hass.data[key]


@websocket_api.websocket_command({"type": DOMAIN+"/configuration_history"})
@websocket_api.async_response
async def configuration_history(hass, connection, msg):
    if not connection.user.is_admin:
        return connection.send_error(msg["id"], "unauthorized", "Admin required")
    connection.send_result(msg["id"], await configuration_journal(hass).list())


CONFIG_RANGES = {"TelePeriod": (0,3600), "PowerOnState": (0,5), "PowerRetain": (0,1), "SensorRetain": (0,1), "MqttRetry": (10,32000), "Sleep": (0,250), "LedState": (0,8), "SaveData": (0,3600)}
CONFIG_RANGES.update({f"PulseTime{i}": (0, 64900) for i in range(1, 9)})
CONFIG_RANGES.update({f"SwitchMode{i}": (0, 16) for i in range(1, 9)})
CONFIG_RANGES.update({"PowerDelta": (0, 32000), "SwitchDebounce": (40, 1000)})

def normalize_configuration(key, raw):
    if isinstance(raw, bool):
        return int(raw) if key in ("PowerRetain", "SensorRetain") else None
    if isinstance(raw, int):
        return raw
    if isinstance(raw, str):
        value = raw.strip().upper()
        if key in ("PowerRetain", "SensorRetain") and value in ("ON", "OFF"):
            return int(value == "ON")
        match = re.fullmatch(r"(\d+)(?:\s*\((?:MS|S|SEC|SECONDS)\))?", value)
        if match:
            return int(match.group(1))
    return None

@websocket_api.websocket_command({"type": DOMAIN+"/configuration", vol.Required("mac"):str, vol.Required("parameter"):vol.In(list(CONFIG_RANGES)), vol.Optional("value"):vol.All(int,vol.Range(min=0,max=64900)), vol.Optional("confirm",default=False):bool, vol.Optional("restore_id"):str})
@websocket_api.async_response
async def configuration(hass,connection,msg):
    if not connection.user.is_admin:
        return connection.send_error(msg["id"],"unauthorized","Admin required")
    obj=hass.data.get(DOMAIN)
    event=None
    journal=configuration_journal(hass)
    try:
        if not obj or obj.closing:
            raise ValueError("Integration unavailable")
        mac=re.sub(r"[^0-9A-F]","",msg["mac"].upper())
        if not re.fullmatch(r"[0-9A-F]{12}",mac):
            raise ValueError("Invalid MAC address")
        d=obj.devices.get(mac)
        if not d:
            raise ValueError("Device not found in the current inventory")
        if not d.get("online"):
            raise ValueError("Device offline; configuration is read-only until it responds")
        if obj.backups.busy or obj.ota.busy:
            raise ValueError("A backup or firmware operation is in progress")
        ip=ipaddress.ip_address(d["ip"])
        network=ipaddress.ip_network(obj.entry.data["network"],strict=False)
        if ip.version!=4 or ip not in network:
            raise ValueError("Device address outside configured LAN")
        key=msg["parameter"]
        locks=getattr(obj,"_configuration_locks",None)
        if locks is None:
            locks={};obj._configuration_locks=locks
        lock=locks.setdefault(mac,asyncio.Lock())
        async with lock:
            session=async_get_clientsession(hass)
            async def query(command):
                async with session.get(f"http://{ip}/cm",params={"cmnd":command},timeout=5,allow_redirects=False) as response:
                    if response.status!=200:
                        raise ValueError(f"Tasmota HTTP status {response.status}")
                    payload=await response.json(content_type=None)
                    if not isinstance(payload,dict):
                        raise ValueError("Unexpected Tasmota response")
                    return payload
            identity=await query("Status 5")
            returned_mac=re.sub(r"[^0-9A-F]","",str(identity.get("StatusNET",{}).get("Mac","")).upper())
            if returned_mac!=mac:
                raise ValueError("Device identity mismatch")
            before=(await query(key)).get(key)
            if before is None:
                raise ValueError(f"Parameter {key} not returned by this firmware")
            if "value" in msg:
                if normalize_configuration(key,before) is None:
                    raise ValueError("Unsupported current parameter format; write blocked")
                value=msg["value"]
                lo,hi=CONFIG_RANGES[key]
                if not msg["confirm"] or not lo<=value<=hi or (key=="TelePeriod" and 0<value<10):
                    raise ValueError("Invalid value or explicit confirmation missing")
                if mac in obj.backups.critical:
                    raise ValueError("Protected device: configuration is read-only")
                if obj.backups.busy or obj.ota.busy:
                    raise ValueError("A backup or firmware operation started; write cancelled")
                restore_id=msg.get("restore_id")
                if restore_id:
                    source=next((x for x in await journal.list() if x["id"]==restore_id),None)
                    if not source or source["status"]!="verified" or source["mac"]!=mac or source["parameter"]!=key or source["before"]!=value or source["after"]!=normalize_configuration(key,before):
                        raise ValueError("Restore refused: current value differs from recorded value or record is invalid")
                event=dict(id=uuid.uuid4().hex,time=time.time(),mac=mac,name=d.get("name",mac),parameter=key,before=normalize_configuration(key,before),requested=value,after=None,status="pending",restore_id=restore_id)
                await journal.put(event)
                await query(f"{key} {value}")
                after=(await query(key)).get(key)
                event["after"]=normalize_configuration(key,after)
                if event["after"]!=value:
                    raise ValueError("Write verification failed; device returned a different value")
                event["status"]="verified"
                await journal.put(event)
            else:
                after=before
            connection.send_result(msg["id"],{"mac":mac,"parameter":key,"value":after,"previous":before,"normalized":normalize_configuration(key,after),"writable":mac not in obj.backups.critical})
    except Exception as err:
        if event is not None:
            event["status"]="unconfirmed"
            try:
                await journal.put(event)
            except Exception:
                _LOGGER.exception("Unable to persist configuration outcome")
        connection.send_error(msg["id"],"configuration_error",str(err))
