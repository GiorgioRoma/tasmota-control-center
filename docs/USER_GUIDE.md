# Tasmota Control Center — Guida utente / User guide

## Installazione / Installation

1. Eseguire un backup completo di Home Assistant. / Create a full Home Assistant backup.
2. In HACS aggiungere `https://github.com/GiorgioRoma/tasmota-control-center` come repository personalizzato di tipo integrazione. / Add the URL as a custom Integration repository in HACS.
3. Scaricare la versione pubblicata desiderata, abilitando le prerelease solo per collaudo. / Download the desired published version; enable prereleases only for testing.
4. Riavviare Home Assistant e aggiungere l'integrazione da Impostazioni → Dispositivi e servizi. / Restart Home Assistant and add the integration under Settings → Devices & services.
5. Aprire il pannello dalla barra laterale con un account amministratore. / Open the sidebar panel as an administrator.

## Uso quotidiano / Daily use

| Sezione | Italiano | English |
|---|---|---|
| Panoramica | Controllare disponibilità e segnale debole. | Review availability and weak signals. |
| Dispositivi | Cercare e filtrare; aprire il dettaglio per rete, hardware e MQTT. | Search, filter and open device details. |
| Configurazioni | Leggere prima il parametro, selezionare dispositivi compatibili e confermare la modifica; controllare la rilettura. | Read the parameter first, select compatible devices, confirm and verify readback. |
| Storico configurazioni | Consultare prima, richiesto e verificato; ripristinare solo se lo stato corrente coincide. | Review previous, requested and verified values; restore only when current value matches. |
| Backup | Consultare copertura e copie, avviare backup, verificare SHA-256, esportare ZIP. | Review coverage, capture backups, verify SHA-256 and export ZIP. |
| Firmware | Proteggere dispositivi critici, verificare aggiornamenti e testare su dispositivo non critico. | Protect critical devices, preview updates and test on noncritical hardware. |
| Impostazioni | Configurare rete privata IPv4, frequenza discovery, conservazione e pianificazione backup. | Configure private IPv4 network, discovery interval, backup retention and scheduling. |

Il checksum non garantisce la compatibilità del ripristino. I DMP possono contenere segreti. / A checksum does not guarantee restore compatibility. DMP files may contain secrets.

## Aggiornamento e rollback / Upgrade and rollback

Non eliminare la config entry durante un aggiornamento. Conservare un backup completo, scaricare la versione desiderata in HACS, riavviare e verificare inventario e storico. Per rollback ripristinare la versione precedente compatibile e, se necessario, il backup HA. / Keep the configuration entry, back up HA, download the desired version, restart and verify inventory and history. Roll back to a compatible prior version and restore HA backup if necessary.

## Disinstallazione / Uninstall

Esportare i dati necessari e fare un backup HA. Rimuovere la voce dell'integrazione da Dispositivi e servizi, quindi il pacchetto da HACS e riavviare. Non cancellare manualmente lo storage senza backup. / Export required data, back up HA, remove the integration entry, remove its HACS package and restart. Do not manually delete storage without backup.

## Sicurezza e problemi / Security and troubleshooting

Consultare [compatibilità](COMPATIBILITY.md) e [sicurezza](../SECURITY.md). In caso di errore di scrittura non confermato, rileggere il parametro prima di riprovare. Non inviare backup, credenziali o identificativi reali in issue pubbliche. / Check compatibility and security. After an unconfirmed write, read the current value before retrying. Never publish backups, credentials or real identifiers.


## Monitoraggio e assistenza / Monitoring and support

Aprire Diagnostica → Monitoraggio anomalie. Abilitare il monitoraggio e, facoltativamente, le notifiche locali. Il backend controlla ogni cinque minuti e conferma le transizioni dopo due rilevazioni consecutive. Il registro conserva 200 eventi. Le automazioni HA possono ascoltare l'evento `tasmota_control_center_anomaly`, con campi `code`, `state`, `count`, `time`. Il report JSON aggregato non include nomi, indirizzi, credenziali o testi originali degli errori. Nessun caricamento esterno automatico.

Open Diagnostics → Anomaly monitoring. Enable monitoring and optionally local notifications. Checks run in the backend every five minutes; transitions require two consecutive observations. The journal retains 200 events. HA automations can subscribe to the event above. The aggregate support JSON excludes identifiers, credentials and raw error text. No automatic external upload.

[Dashboard gallery](screenshots/). Screenshots use synthetic data, not a physical-device acceptance test.
