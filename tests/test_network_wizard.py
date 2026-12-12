import asyncio, importlib.util, pathlib, sys, types, unittest
from unittest.mock import patch
from types import SimpleNamespace as NS
ROOT=pathlib.Path(__file__).parents[1]
class ConfigFlow:
    def __init_subclass__(cls, **kwargs): super().__init_subclass__()
    def _async_current_entries(self): return self.entries
    def _get_reconfigure_entry(self): return self.existing
    def async_show_form(self, **kw): return dict(type='form',**kw)
    def async_create_entry(self, **kw): return dict(type='create_entry',**kw)
    def async_abort(self, **kw): return dict(type='abort',**kw)
    def async_update_reload_and_abort(self, entry, *, data_updates):
        entry.data.update(data_updates);return dict(type='abort',reason='reconfigure_successful')
async def get_adapters(hass): return hass.adapters
class Field:
    def __init__(self,key,**kw): self.key=key;self.default=kw.get('default')
    def __hash__(self):return hash(self.key)
def load():
    ce=NS(ConfigFlow=ConfigFlow,ConfigEntryState=NS(LOADED='loaded'))
    selector=NS(SelectOptionDict=dict, SelectSelector=lambda v:v, SelectSelectorConfig=dict, SelectSelectorMode=NS(DROPDOWN='dropdown'))
    mods={'voluptuous':NS(Required=Field,Schema=lambda x:x),'homeassistant':NS(config_entries=ce),'homeassistant.components':NS(network=NS(async_get_adapters=get_adapters)),'homeassistant.helpers':NS(selector=selector)}
    with patch.dict(sys.modules,mods):
        spec=importlib.util.spec_from_file_location('wizard',ROOT/'custom_components/tasmota_control_center/config_flow.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
m=load()
def adapter(name,ip,prefix=24,enabled=True):return dict(name=name,enabled=enabled,ipv4=[dict(address=ip,network_prefix=prefix)])
class Wizard(unittest.IsolatedAsyncioTestCase):
    def flow(self,*adapters):
        f=m.Flow();f.entries=[];f.hass=NS(adapters=adapters,config_entries=NS(async_entries=lambda _: [NS(state='loaded')]));f.existing=NS(data={'network':'192.168.10.0/24','keep':True});return f
    async def test_single_default(self):
        f=self.flow(adapter('eth0','192.168.1.100'));r=await f.async_step_user();self.assertEqual(next(iter(r['data_schema'])).default,'192.168.1.0/24');self.assertEqual(r['description_placeholders']['mqtt'],'MQTT ✓');r=await f.async_step_user({'network_choice':'192.168.1.0/24'});self.assertEqual(r['data'],{'network':'192.168.1.0/24'})
    async def test_multiple_no_guess(self):
        f=self.flow(adapter('eth0','192.168.1.100'),adapter('eth1','10.2.3.4'));r=await f.async_step_user();self.assertIsNone(next(iter(r['data_schema'])).default);self.assertEqual(len(next(iter(r['data_schema'].values()))['options']),3)
    async def test_exclude_virtual_and_large(self):
        f=self.flow(adapter('wg0','10.2.3.4'),adapter('docker0','172.17.0.1'),adapter('lo','127.0.0.1',8),adapter('eth0','10.5.6.7',16),adapter('eth1','192.168.1.100',24,False));r=await f.async_step_user();self.assertEqual(r['step_id'],'manual')
    async def test_manual_validation(self):
        f=self.flow(adapter('eth0','192.168.1.100'));r=await f.async_step_user({'network_choice':'manual'});self.assertEqual(r['step_id'],'manual');
        for s in ['not-a-network','8.8.8.0/24','192.168.1.1/16','::1/128','169.254.1.0/24']:
            self.assertEqual((await f.async_step_manual({'network':s}))['errors']['network'],'invalid_network')
        self.assertEqual((await f.async_step_manual({'network':'192.168.2.123/24'}))['data']['network'],'192.168.2.0/24')
    async def test_reconfigure_preserves_entry(self):
        f=self.flow(adapter('eth0','192.168.1.100'));r=await f.async_step_reconfigure();self.assertEqual(next(iter(r['data_schema'])).default,'192.168.10.0/24');r=await f.async_step_reconfigure({'network_choice':'192.168.1.0/24'});self.assertEqual(r['reason'],'reconfigure_successful');self.assertEqual(f.existing.data,{'network':'192.168.1.0/24','keep':True})
    async def test_no_duplicate(self):
        f=self.flow();f.entries=[object()];self.assertEqual((await f.async_step_user())['reason'],'single_instance_allowed')
