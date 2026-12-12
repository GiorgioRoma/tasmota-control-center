import asyncio
import json
import time
import re
from homeassistant.components import mqtt

def update_wifi(d, wifi, now):
    if not isinstance(wifi, dict): return
    fields={'SSId':'wifi_ssid','BSSId':'wifi_bssid','Channel':'wifi_channel','Mode':'wifi_mode','AP':'wifi_profile','LinkCount':'wifi_links','Downtime':'wifi_downtime','RSSI':'rssi','Signal':'dbm'}
    old=d.get('wifi_bssid'); new=wifi.get('BSSId')
    if isinstance(new,str) and re.fullmatch(r'(?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}',new):
        new=new.upper(); wifi=dict(wifi,BSSId=new)
        if old and old!=new:
            d['wifi_changes']=(d.get('wifi_changes',[])+[dict(time=now,previous=old,current=new)])[-100:]
    else:
        wifi={k:v for k,v in wifi.items() if k!='BSSId'}
    for key,field in fields.items():
        value=wifi.get(key)
        if isinstance(value,(str,int,float)) and not isinstance(value,bool): d[field]=value
    if any(k in wifi for k in ('SSId','BSSId','Signal')): d['wifi_seen']=now

class Monitor:
    def __init__(self, inventory):
        self.inventory = inventory
        self.messages = 0
        self.last_message = None
        self.active = False
        self.total = 0
        self.unmatched = 0
        self.retained = 0
        self.last_received = None
        self.subscriptions = []
        self._start_lock = asyncio.Lock()
        self._unsubs = []
        self._unload_registered = False
        self._generation = 0
    async def start(self):
        async with self._start_lock:
            if self.active or getattr(self.inventory,"closing",False):
                return
            generation = self._generation
            pending = []
            topics = ('tasmota/discovery/+/config', 'tele/#', 'stat/#')
            try:
                for topic in topics:
                    pending.append(await mqtt.async_subscribe(self.inventory.hass, topic, self.receive, qos=0))
            except BaseException:
                for unsub in reversed(pending):
                    unsub()
                raise
            if generation != self._generation or getattr(self.inventory,"closing",False):
                for unsub in reversed(pending):
                    unsub()
                return
            self._unsubs = pending
            self.subscriptions = list(topics)
            self.active = True
            if not self._unload_registered:
                self.inventory.entry.async_on_unload(self.stop)
                self._unload_registered = True

    def stop(self):
        self._generation += 1
        self.active = False
        for unsub in reversed(self._unsubs):
            unsub()
        self._unsubs.clear()
        self.subscriptions.clear()
    def receive(self, msg):
        inv = self.inventory
        if getattr(inv,"closing",False): return
        try:
            payload = json.loads(msg.payload)
        except (ValueError, TypeError):
            payload = msg.payload
        now = time.time()
        self.total += 1
        self.last_received = now
        if getattr(msg, "retain", False): self.retained += 1
        if msg.topic.startswith('tasmota/discovery/'):
            if not isinstance(payload, dict): return
            mac = re.sub('[^0-9A-F]', '', str(payload.get('mac','')).upper())
            if len(mac) != 12: return
            d = inv.devices.setdefault(mac, {'mac':mac, 'online':False, 'brand':'Unknown', 'model':'Unknown'})
            inv.candidate(mac,payload.get('ip'))
            d.setdefault('first_seen',now)
            d['mqtt_discovery_seen']=now
            for k, field in [('dn','name'),('t','topic'),('sw','firmware'),('md','model'),('hn','hostname')]:
                value=payload.get(k)
                if isinstance(value,str) and value and not d.get(field): d[field] = value[:512]
            d['discovery_mqtt'] = True
            if isinstance(payload.get('ft'),str): d['full_topic'] = d.get('full_topic') or payload['ft'][:512]
            d['area'] = d.get('area') or str(d.get('topic','')).split('/')[0]
        else:
            matches = [d for d in inv.devices.values() if d.get('topic') and any(msg.topic.startswith(p+'/'+d['topic']+'/') for p in ('tele','stat'))]
            if len(matches) != 1:
                self.unmatched += 1
                return
            d = matches[0]
            if getattr(msg,'retain',False):
                d['mqtt_retained_count']=d.get('mqtt_retained_count',0)+1
                return
            if msg.topic.endswith('/SENSOR'):
                d['mqtt_sensor_interval']=round(now-d['mqtt_sensor_seen'],1) if d.get('mqtt_sensor_seen') else None
                d['mqtt_sensor_seen']=now
            # Only expose bounded telemetry; never expose arbitrary RESULT/config messages.
            if msg.topic.startswith('tele/') and msg.topic.endswith('/SENSOR') and isinstance(payload, dict):
                allowed = {'Time', 'ENERGY', 'Temperature', 'Humidity', 'Pressure', 'TempUnit', 'DewPoint'}
                energy_keys = {'TotalStartTime','Total','Yesterday','Today','Period','Power','ApparentPower','ReactivePower','Factor','Voltage','Current','Frequency'}
                safe = {k:v for k,v in payload.items() if k in allowed and isinstance(v,(str,int,float,bool))}
                if isinstance(payload.get('ENERGY'),dict):
                    safe['ENERGY']={k:v for k,v in payload['ENERGY'].items() if k in energy_keys and isinstance(v,(int,float))}
                d['mqtt_sensor_payload']=json.dumps(safe,ensure_ascii=False)[:2048]
            d['mqtt_last_topic']=msg.topic
            d['mqtt_last_interval']=round(now-d['mqtt_seen'],1) if d.get('mqtt_seen') else None
            d['mqtt_seen'] = now
            d['mqtt_first_seen'] = d.get('mqtt_first_seen') or now
            d['mqtt_count'] = d.get('mqtt_count', 0) + 1
            if msg.topic.endswith('/LWT'):
                d['mqtt_online'] = str(payload).lower() == 'online'
            elif isinstance(payload,dict):
                d['mqtt_online'] = True
                for k, field in [('Uptime','uptime'),('Heap','heap')]:
                    if k in payload: d[field] = payload[k]
                wifi = payload.get('Wifi',{})
                if isinstance(wifi,dict):
                    update_wifi(d,wifi,now)
                    if 'Signal' in wifi: d['mqtt_wifi_seen'] = now
        self.messages += 1
        self.last_message = now
