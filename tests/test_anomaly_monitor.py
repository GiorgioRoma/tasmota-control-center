import asyncio
import copy
import importlib.util
import pathlib
import sys
import types
import unittest
from unittest.mock import AsyncMock, Mock, patch

class MemoryStore:
    def __init__(self,*args,**kwargs): self.data={}
    async def async_load(self): return copy.deepcopy(self.data)
    async def async_save(self,data): self.data=copy.deepcopy(data)

path=pathlib.Path(__file__).parents[1]/"custom_components/tasmota_control_center/anomaly_monitor.py"
spec=importlib.util.spec_from_file_location("tasmota_anomaly_test",path)
module=importlib.util.module_from_spec(spec)
with patch.dict(sys.modules,{"homeassistant.helpers.storage":types.SimpleNamespace(Store=MemoryStore)}):
    spec.loader.exec_module(module)

class AnomalyTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.hass=types.SimpleNamespace(services=types.SimpleNamespace(async_call=AsyncMock()),bus=types.SimpleNamespace(async_fire=Mock()))
        self.collect=AsyncMock(return_value={"offline":1})
        self.monitor=module.AnomalyMonitor(self.hass,"test",self.collect)

    async def test_default_disabled(self):
        await self.monitor.tick()
        self.collect.assert_not_awaited()

    async def test_two_samples_and_resolution(self):
        await self.monitor.configure(True,True)
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{})
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{"offline":1})
        self.assertEqual(self.monitor.records[-1]["state"],"opened")
        self.collect.return_value={"offline":3}
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{"offline":3})
        self.collect.return_value={"offline":0}
        await self.monitor.tick()
        self.assertIn("offline",self.monitor.active)
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{})
        self.assertEqual(self.monitor.records[-1]["state"],"resolved")
        self.assertEqual(self.hass.services.async_call.await_count,2)

    async def test_missing_source_interrupts_confirmation(self):
        await self.monitor.configure(True,False)
        await self.monitor.tick()
        self.collect.return_value=None
        await self.monitor.tick()
        self.collect.return_value={"offline":1}
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{})
        await self.monitor.tick()
        self.assertEqual(self.monitor.active,{"offline":1})
        self.hass.services.async_call.assert_not_awaited()
        self.hass.bus.async_fire.assert_called_once()

    async def test_persistence(self):
        await self.monitor.configure(True,True)
        await self.monitor.tick()
        await self.monitor.tick()
        restored=module.AnomalyMonitor(self.hass,"test",self.collect)
        restored.store=self.monitor.store
        await restored.load()
        self.assertTrue(restored.enabled)
        self.assertTrue(restored.notify)
        self.assertEqual(restored.active,{"offline":1})
        self.assertEqual(restored.records,self.monitor.records)

    async def test_closed(self):
        await self.monitor.configure(True,True)
        await self.monitor.close()
        await self.monitor.tick()
        self.collect.assert_not_awaited()
