# Tasmota Control Center

![Tasmota Control Center](https://raw.githubusercontent.com/GiorgioRoma/tasmota-control-center/main/custom_components/tasmota_control_center/brand/icon.png)

Home Assistant custom integration · **1.0.0-rc.16 development candidate** · Shared UI 4.11.0 · MIT

Discover and monitor Tasmota devices over local HTTP and optional MQTT; manage verified configuration backups and review firmware updates.

## Funzionalità / Features

| Sezione | Funzionalità |
|---|---|
| Panoramica | Inventario locale, online/offline, segnale debole, dispositivi protetti |
| Dispositivi | Ricerca, filtri, ordinamento, raggruppamento per area, lista e schede, selezione multipla, dettaglio hardware e rete |
| Discovery | Scansione HTTP privata IPv4, aggiornamento dispositivi conosciuti, pianificazione, MQTT opzionale |
| MQTT | Monitor connessione e telemetria, diagnostica e indicatori distinti da HTTP |
| Wi-Fi | RSSI, storico segnale, filtri SSID e access point |
| Configurazioni | Lettura individuale e collettiva, confronto per parametro, scrittura con conferma e rilettura; 26 comandi in allowlist, secondo firmware |
| Storico configurazioni (RC16) | Registro persistente di 500 operazioni, esito e ripristino condizionato al valore corrente |
| Backup | Riepilogo centralizzato, backup singolo e multiplo, pianificazione, conservazione, storico, verifica SHA-256, esportazione ZIP |
| Ripristino backup | Controlli compatibilità e identità, conferma esplicita, dispositivi compatibili |
| Firmware | Verifica aggiornamenti, anteprima OTA, backup preventivo, protezione dispositivi critici |
| Interfaccia | Tema Home Assistant, desktop e mobile, dialog condivisi, accesso amministratore |

## Install / Installazione

1. Back up Home Assistant / Esegui un backup di Home Assistant.
2. HACS → Custom repositories / Repository personalizzati → `https://github.com/GiorgioRoma/tasmota-control-center` → Integration / Integrazione.
3. Enable pre-releases and download the latest tagged version / Abilita le pre-release e scarica la versione numerica.
4. Restart Home Assistant / Riavvia Home Assistant.
5. Settings → Devices & services → Add integration / Impostazioni → Dispositivi e servizi → Aggiungi integrazione.

For upgrades do not delete the existing entry. / Per aggiornare non eliminare la configurazione esistente.

## Dependencies / Dipendenze

| Dependency | Requirement |
|---|---|
| Home Assistant Core | Declared minimum 2026.10.4; runtime compatibility must be tested separately |
| frontend, http, panel_custom, network | Built-in HA dependencies |
| MQTT | Optional; required for MQTT monitoring features, with a configured broker |
| decode-config==16.0.0.0 | Python requirement installed automatically by Home Assistant |
| Tasmota devices | Reachable on the configured private IPv4 LAN |
| HACS | Recommended installation/update method; not a runtime dependency |

No separate official Tasmota integration is required for basic HTTP discovery. HA-specific device actions depend on the relevant registered integration. No separate Control Center Suite installation is required.

## Compatibility / Compatibilità

Minimum declared Core version: 2026.10.4. This is a pre-release, not a guarantee of compatibility with all later versions. The panel requires administrator access.

HTTP discovery requires a reachable private IPv4 network (maximum 1024 addresses). MQTT is optional. Restore uses decode-config 16.0.0.0 and requires compatible hardware and firmware. Test restore and OTA only on a noncritical device.

## Screenshot / Dashboard gallery

Le immagini della versione stabile saranno acquisite dalla dashboard effettiva con dati dimostrativi o anonimizzati. / Stable-release screenshots will use the actual dashboard with demo or anonymized data.

## Control Center Suite

Installazione indipendente: [Zigbee Control Center](https://github.com/GiorgioRoma/zigbee-control-center).

## Documentation / Documentazione

- [Guida utente / User guide](docs/USER_GUIDE.md)
- [Compatibility and testing](docs/COMPATIBILITY.md)
- [Security / Sicurezza](SECURITY.md)
- [Changelog](CHANGELOG.md)

Home Assistant local brand assets are bundled. HACS update icons may still use the central brands service. Developer-only controls are no longer exposed in the public panel. The configuration wizard has Italian and English translations; some dashboard and protocol messages remain Italian.

Report bugs via [Issues](https://github.com/GiorgioRoma/tasmota-control-center/issues). Never attach raw configuration backups, IP/MAC addresses, credentials or private logs to public issues.
