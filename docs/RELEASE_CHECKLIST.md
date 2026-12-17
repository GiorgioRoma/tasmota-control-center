# 1.0.0 release acceptance

Release 1.0.0: the maintainer authorized stable publication on 2026-12-17. Automated validation remains mandatory. Physical-device acceptance is outstanding and is not certified; the unchecked items below remain open.

## Automated checks
- [ ] Python and JavaScript syntax; unit and regression tests; full panel rendering, light/dark, desktop/mobile.
- [ ] HACS and Hassfest on final commit.
- [ ] Configuration journal persistence and guarded restore; failed and interrupted operations.

## Hardware acceptance (record Core, firmware, device model and result)
- [ ] Clean installation and HACS upgrade without deleting config entry.
- [ ] Restart and confirm all existing records/settings remain.
- [ ] HTTP discovery, MQTT reconnect, offline and protected device exclusions.
- [ ] Noncritical device: configuration read/write/readback and guarded rollback.
- [ ] Backup capture, checksum, export, compatible restore and OTA interruption.
- [ ] Dashboard screenshots from actual rendered panel with synthetic or anonymized data; no real IP/MAC/IEEE, tokens or secrets.
- [ ] Documentation, dependency matrix, known limitations, release notes.
- [ ] Merge final tested source into default branch; tag exact commit; verify GitHub release and HACS upgrade.

No physical device results have been certified by this checklist alone.
