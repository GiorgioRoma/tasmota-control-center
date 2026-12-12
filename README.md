# Tasmota Control Center

Custom integration for Home Assistant — Shared UI 2.5.0 RC. Version 0.10.17.

## Install with HACS
1. Open HACS → Custom repositories.
2. Add `https://github.com/GiorgioRoma/tasmota-control-center` with type **Integration**.
3. Download Tasmota Control Center, restart Home Assistant.
4. Open Settings → Devices & services → Add integration → Tasmota Control Center.

Requirements: Home Assistant 2026.10.4 or newer (newer versions not yet certified); MQTT (per il monitoraggio MQTT; discovery HTTP disponibile). The sidebar panel requires an administrator. Existing configuration entries and stored history are retained when updating; back up Home Assistant before updating. Do not remove the existing integration entry.

## Installazione italiana
HACS → Repository personalizzati → aggiungere `https://github.com/GiorgioRoma/tasmota-control-center` come **Integrazione**. Scaricare, riavviare HA, quindi aggiungere l’integrazione da Impostazioni → Dispositivi e servizi se non già configurata.

## Status
Release candidate. Native HA widgets are used when available, with fallback controls. Real HA frontend compatibility still needs validation. No Zigbee2MQTT support.

## Issues
Report issues at https://github.com/GiorgioRoma/tasmota-control-center/issues. Do not publish private diagnostics, credentials or network addresses.
