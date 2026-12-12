import ipaddress
import voluptuous as vol
from homeassistant import config_entries
class Flow(config_entries.ConfigFlow, domain="tasmota_control_center"):
    VERSION=1
    async def async_step_user(self,user_input=None):
        errors={}
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            try:
                net=ipaddress.ip_network(user_input['network'],strict=False)
                if net.version!=4 or not net.is_private or net.num_addresses>1024: raise ValueError()
                return self.async_create_entry(title="Tasmota Control Center",data={"network":str(net)})
            except ValueError: errors['network']='invalid_network'
        return self.async_show_form(step_id='user',data_schema=vol.Schema({vol.Required('network'):str}),errors=errors)
