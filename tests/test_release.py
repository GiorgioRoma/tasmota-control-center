import ast, asyncio, importlib.util, pathlib, sys, tempfile, types, unittest, json
from unittest.mock import patch
ROOT=pathlib.Path(__file__).parents[1]
def load(name,path):
    spec=importlib.util.spec_from_file_location(name,path); mod=importlib.util.module_from_spec(spec); spec.loader.exec_module(mod); return mod

class ReleaseTests(unittest.TestCase):
    def test_mqtt_single_subscription_and_unload(self):
        callbacks=[]; unsubscribed=[]; unload=[]
        async def subscribe(hass,topic,callback,qos=0):
            callbacks.append(topic); return lambda: unsubscribed.append(topic)
        package=types.ModuleType('homeassistant.components'); package.mqtt=types.SimpleNamespace(async_subscribe=subscribe)
        with patch.dict(sys.modules,{'homeassistant.components':package}):
            monitor=load('mock_mqtt_monitor',ROOT/'custom_components/tasmota_control_center/mqtt_monitor.py')
        obj=monitor.Monitor(types.SimpleNamespace(hass=None,entry=types.SimpleNamespace(async_on_unload=unload.append)))
        async def run(): await asyncio.gather(obj.start(),obj.start()); self.assertTrue(obj.active)
        asyncio.run(run()); self.assertEqual(len(callbacks),3); self.assertEqual(len(unload),1)
        unload[0](); unload[0](); self.assertFalse(obj.active); self.assertCountEqual(unsubscribed,callbacks)

    def test_no_private_zha_tasmota_imports(self):
        for p in (ROOT/'custom_components').rglob('*.py'):
            if p.name == 'native_scan_adapter.py': continue
            self.assertNotRegex(p.read_text(),r'homeassistant\.components\.(zha|tasmota)\b|TASMOTA_DISCOVERY_INSTANCE|application_controller\.topology')


class Reliability(unittest.IsolatedAsyncioTestCase):
    async def test_mqtt_partial_subscription_retry(self):
        calls=[]; undone=[]; unload=[]
        async def subscribe(hass,topic,callback,qos=0):
            calls.append(topic)
            if len(calls)==2: raise RuntimeError('broker unavailable')
            return lambda: undone.append(topic)
        package=types.ModuleType('homeassistant.components'); package.mqtt=types.SimpleNamespace(async_subscribe=subscribe)
        with patch.dict(sys.modules,{'homeassistant.components':package}):
            mod=load('reliability_mqtt',ROOT/'custom_components/tasmota_control_center/mqtt_monitor.py')
        m=mod.Monitor(types.SimpleNamespace(hass=None,entry=types.SimpleNamespace(async_on_unload=unload.append)))
        with self.assertRaises(RuntimeError): await m.start()
        self.assertFalse(m.active); self.assertEqual(len(undone),1)
        await m.start(); self.assertTrue(m.active); m.stop(); await m.start(); self.assertEqual(len(unload),1); m.stop()

    async def test_mqtt_stop_during_start(self):
        gate=asyncio.Event(); started=asyncio.Event(); undone=[]
        async def subscribe(hass,topic,callback,qos=0):
            started.set(); await gate.wait(); return lambda: undone.append(topic)
        package=types.ModuleType('homeassistant.components'); package.mqtt=types.SimpleNamespace(async_subscribe=subscribe)
        with patch.dict(sys.modules,{'homeassistant.components':package}):
            mod=load('reliability_mqtt2',ROOT/'custom_components/tasmota_control_center/mqtt_monitor.py')
        m=mod.Monitor(types.SimpleNamespace(hass=None,entry=types.SimpleNamespace(async_on_unload=lambda cb:None)))
        task=asyncio.create_task(m.start()); await started.wait(); m.stop(); gate.set(); await task
        self.assertFalse(m.active); self.assertEqual(len(undone),3)

    async def test_ota_interrupted_not_retried(self):
        async def read(): return {'rows':[{'mac':'a','state':'updating','checked':1}]}
        storage=types.ModuleType('homeassistant.helpers.storage'); storage.Store=lambda *a,**k:types.SimpleNamespace(async_load=read)
        aio=types.ModuleType('homeassistant.helpers.aiohttp_client'); aio.async_get_clientsession=lambda *a:None
        with patch.dict(sys.modules,{'homeassistant.helpers.storage':storage,'homeassistant.helpers.aiohttp_client':aio}):
            mod=load('reliability_ota',ROOT/'custom_components/tasmota_control_center/ota_manager.py')
        m=mod.OTA(types.SimpleNamespace(hass=None,devices={'a':{}},backups=types.SimpleNamespace(busy=False)))
        await m.load(); self.assertTrue(m.rows[0]['manual_review']); self.assertEqual(m.rows[0]['state'],'error')
        with patch.object(m,'start') as start: await m.tick(); start.assert_not_called()

