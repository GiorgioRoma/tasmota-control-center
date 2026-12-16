"""Local, opt-in anomaly monitor with bounded persistent transition history."""
import asyncio
import time
from homeassistant.helpers.storage import Store

class AnomalyMonitor:
    def __init__(self,hass,domain,collector):
        self.hass=hass
        self.domain=domain
        self.collector=collector
        self.store=Store(hass,1,domain+".anomalies",private=True)
        self.lock=asyncio.Lock()
        self.enabled=False
        self.notify=False
        self.active={}
        self.pending={}
        self.records=[]
        self.last_check=None
        self.error=False
        self.closed=False

    async def load(self):
        data=await self.store.async_load() or {}
        self.enabled=data.get("enabled") is True
        self.notify=data.get("notify") is True
        self.active=data.get("active",{})
        self.records=data.get("records",[])[-200:]

    async def save(self):
        await self.store.async_save({"enabled":self.enabled,"notify":self.notify,"active":self.active,"records":self.records[-200:]})

    def snapshot(self):
        return {"enabled":self.enabled,"notify":self.notify,"active":dict(self.active),"records":list(self.records),"last_check":self.last_check,"error":self.error}

    async def configure(self,enabled,notify):
        async with self.lock:
            self.enabled=enabled
            self.notify=notify
            self.pending={}
            await self.save()
            return self.snapshot()

    async def tick(self,*_):
        if self.closed or not self.enabled or self.lock.locked():
            return
        async with self.lock:
            if self.closed or not self.enabled:
                return
            try:
                observed=await self.collector()
                if observed is None:
                    self.pending.clear()
                    self.error=True
                    return
                now=time.time()
                changed=[]
                dirty=False
                for code in set(self.pending)-set(observed):
                    self.pending.pop(code,None)
                # None means source unavailable, not a recovery.
                for code,count in observed.items():
                    if count is None:
                        self.pending.pop(code,None)
                        continue
                    present=count>0
                    previous=code in self.active
                    if present==previous:
                        self.pending.pop(code,None)
                        if present and self.active[code]!=count:
                            self.active[code]=count
                            dirty=True
                        continue
                    streak=self.pending.get(code,0)+1
                    self.pending[code]=streak
                    if streak<2:
                        continue
                    self.pending.pop(code,None)
                    if present:
                        self.active[code]=count
                    else:
                        self.active.pop(code,None)
                    changed.append({"time":now,"code":code,"state":"opened" if present else "resolved","count":count})
                self.last_check=now
                self.error=False
                if changed or dirty:
                    self.records=(self.records+changed)[-200:]
                    await self.save()
                    for row in changed:
                        self.hass.bus.async_fire(self.domain+"_anomaly",dict(row))
                        if self.notify:
                            await self.hass.services.async_call("persistent_notification","create",{"notification_id":self.domain+"_"+row["code"],"title":self.domain.replace("_"," ").title(),"message":row["code"]+": "+row["state"]+" ("+str(row["count"])+")"},blocking=True)
            except Exception:
                self.pending.clear()
                self.error=True

    async def close(self):
        self.closed=True
        async with self.lock:
            pass
