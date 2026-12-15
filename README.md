# Tasmota Control Center

![Tasmota Control Center](https://raw.githubusercontent.com/GiorgioRoma/tasmota-control-center/main/custom_components/tasmota_control_center/brand/icon.png)

Home Assistant custom integration · **1.0.0-rc.14 development candidate** · Shared UI 4.11.0 · MIT

Discover and monitor Tasmota devices over local HTTP and optional MQTT; manage verified configuration backups and review firmware updates.

## Install / Installazione

1. Back up Home Assistant / Esegui un backup di Home Assistant.
2. HACS → Custom repositories / Repository personalizzati → `https://github.com/GiorgioRoma/tasmota-control-center` → Integration / Integrazione.
3. Enable pre-releases and download the latest tagged version / Abilita le pre-release e scarica la versione numerica.
4. Restart Home Assistant / Riavvia Home Assistant.
5. Settings → Devices & services → Add integration / Impostazioni → Dispositivi e servizi → Aggiungi integrazione.

For upgrades do not delete the existing entry. / Per aggiornare non eliminare la configurazione esistente.

## Compatibility / Compatibilità

Minimum declared Core version: 2026.10.4. This is a pre-release, not a guarantee of compatibility with all later versions. The panel requires administrator access.

HTTP discovery requires a reachable private IPv4 network (maximum 1024 addresses). MQTT is optional. Restore uses decode-config 16.0.0.0 and requires compatible hardware and firmware. Test restore and OTA only on a noncritical device.

## Documentation / Documentazione

- [Guida utente / User guide](docs/USER_GUIDE.md)
- [Compatibility and testing](docs/COMPATIBILITY.md)
- [Security / Sicurezza](SECURITY.md)
- [Changelog](CHANGELOG.md)

Home Assistant local brand assets are bundled. HACS update icons may still use the central brands service. Developer-only controls are no longer exposed in the public panel. The configuration wizard has Italian and English translations; some dashboard and protocol messages remain Italian.

Report bugs via [Issues](https://github.com/GiorgioRoma/tasmota-control-center/issues). Never attach raw configuration backups, IP/MAC addresses, credentials or private logs to public issues.
