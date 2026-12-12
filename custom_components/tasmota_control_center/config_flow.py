"""Guided local network selection for Tasmota Control Center."""
import ipaddress
import logging
import re
import voluptuous as vol
from homeassistant import config_entries
from homeassistant.components import network
from homeassistant.helpers import selector

_LOGGER = logging.getLogger(__name__)
DOMAIN = "tasmota_control_center"
MANUAL = "manual"
MAX_ADDRESSES = 1024
VIRTUAL = re.compile(r"^(?:lo$|tun|tap|wg|tailscale|docker|veth|virbr|br-|hassio)", re.I)


def valid_network(value):
    net = ipaddress.ip_network(str(value).strip(), strict=False)
    if (net.version != 4 or not net.is_private or net.is_loopback or net.is_link_local
            or net.is_multicast or net.is_unspecified or net.num_addresses > MAX_ADDRESSES
            or net.num_addresses < 4):
        raise ValueError("Invalid discovery network")
    return str(net)


def candidates(adapters):
    result = {}
    for adapter in adapters:
        name = str(adapter.get("name", ""))
        if not adapter.get("enabled") or VIRTUAL.match(name):
            continue
        for info in adapter.get("ipv4", []):
            try:
                addr = ipaddress.ip_address(info["address"])
                cidr = valid_network(f'{addr}/{info["network_prefix"]}')
            except (KeyError, ValueError, TypeError):
                continue
            result.setdefault(cidr, f"{cidr} — {addr} ({name})")
    return result


class Flow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        return await self._choose("user", user_input)

    async def async_step_reconfigure(self, user_input=None):
        return await self._choose("reconfigure", user_input)

    async def _choose(self, step, user_input):
        try:
            detected = candidates(await network.async_get_adapters(self.hass))
        except Exception:
            _LOGGER.warning("Automatic network detection unavailable", exc_info=True)
            detected = {}
        current = self._get_reconfigure_entry().data.get("network") if step == "reconfigure" else None
        if current:
            try:
                detected.setdefault(valid_network(current), current)
            except ValueError:
                pass
        self._reconfigure = step == "reconfigure"
        errors = {}
        if user_input is not None:
            choice = user_input.get("network_choice")
            if choice == MANUAL:
                return await self.async_step_manual()
            if choice in detected:
                return self._finish(choice)
            errors["network_choice"] = "invalid_network"
        if not detected:
            return await self.async_step_manual()
        opts = [selector.SelectOptionDict(value=k, label=v) for k,v in detected.items()]
        opts.append(selector.SelectOptionDict(value=MANUAL, label="Manual / Manuale"))
        default = current if current in detected else next(iter(detected)) if len(detected)==1 else None
        field = vol.Required("network_choice", default=default) if default else vol.Required("network_choice")
        mqtt = any(e.state is config_entries.ConfigEntryState.LOADED for e in self.hass.config_entries.async_entries("mqtt"))
        return self.async_show_form(step_id=step, data_schema=vol.Schema({field: selector.SelectSelector(selector.SelectSelectorConfig(options=opts, mode=selector.SelectSelectorMode.DROPDOWN))}), errors=errors, description_placeholders={"mqtt": "MQTT ✓" if mqtt else "HTTP"})

    async def async_step_manual(self, user_input=None):
        errors = {}
        if user_input is not None:
            try:
                return self._finish(valid_network(user_input["network"]))
            except (KeyError, ValueError, TypeError):
                errors["network"] = "invalid_network"
        current = self._get_reconfigure_entry().data.get("network") if getattr(self,"_reconfigure",False) else None
        field = vol.Required("network", default=current) if current else vol.Required("network")
        return self.async_show_form(step_id="manual", data_schema=vol.Schema({field: str}), errors=errors)

    def _finish(self, cidr):
        if getattr(self,"_reconfigure",False):
            return self.async_update_reload_and_abort(self._get_reconfigure_entry(), data_updates={"network":cidr})
        return self.async_create_entry(title="Tasmota Control Center", data={"network":cidr})
