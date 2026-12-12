"""Bounded, local diagnostic samples; no MQTT payload storage."""
import time
from homeassistant.helpers.storage import Store

class Diagnostics:
    def __init__(self, inv):
        self.inv = inv
        self.store = Store(inv.hass, 1, 'tasmota_control_center_diagnostics')
        self.history = {}

    async def load(self):
        self.history = await self.store.async_load() or {}

    async def sample(self, *_):
        now = int(time.time())
        for mac, d in self.inv.devices.items():
            v = d.get('dbm')
            if not d.get('online') or not isinstance(v, (int, float)) or not -120 <= v < 0:
                continue
            if now - max(d.get('last_seen') or 0, d.get('mqtt_wifi_seen') or 0) > 600:
                continue
            points = self.history.setdefault(mac, [])
            if not points or now - points[-1][0] >= 270:
                points.append([now, v])
        self.history = {m: [p for p in pts if p[0] >= now-604800][-2016:] for m, pts in self.history.items() if m in self.inv.devices}
        await self.store.async_save(self.history)

    def summary(self, mac, hours):
        points = [p for p in self.history.get(mac, []) if p[0] >= time.time()-hours*3600]
        vals = [p[1] for p in points]
        return {'points': points, 'min': min(vals) if vals else None, 'max': max(vals) if vals else None, 'mean': round(sum(vals)/len(vals),1) if vals else None}

async def async_get_config_entry_diagnostics(hass, entry):
    obj = hass.data.get("tasmota_control_center")
    if obj is None:
        return {"available": False}
    return {"available": True, "devices": len(obj.devices), "online": sum(bool(d.get("online")) for d in obj.devices.values()), "scanning": obj.scanning, "mqtt_active": obj.monitor.active, "backup_busy": obj.backups.busy, "firmware_busy": obj.ota.busy, "backup_count": len(obj.backups.records)}
