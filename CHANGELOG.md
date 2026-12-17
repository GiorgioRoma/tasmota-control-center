# Changelog

## 1.0.0 — 2026-12-17

- First stable release, based on the validated RC18.
- Local discovery, inventory, MQTT monitoring, configuration management, verified backups, firmware checks and diagnostics.
- Italian/English dashboard and 16 English documentation screenshots (candidate captures with synthetic data).
- Stable publication authorized by the maintainer; physical-device acceptance and Safari testing remain unverified. Test restore and OTA on noncritical devices only.

## 1.0.0-rc.18

- English and Italian dashboard localization, including inventory, device configuration, shared controls, history and diagnostics.
- Register the localization module with Home Assistant's versioned frontend assets; bump panel and asset cache identity.
- Refresh the 16-image English documentation gallery using real Chromium rendering with demo data.
- Extend release validation to cover all dashboard sections, Italian fallback and frontend asset registration.
- Pre-release for hardware acceptance; not the stable 1.0.0 release.

## 1.0.0-rc.17

- Final candidate for hardware acceptance; not a stable release.
- Backend anomaly monitoring every five minutes, two-sample confirmation, persistent 200-event history, optional local notifications and Home Assistant automation events.
- Diagnostics center with aggregate support export designed to exclude identifiers, credentials and raw error text.
- Dashboard gallery generated from the actual panel in Chromium with synthetic data; expanded bilingual user guide and dependency documentation.
- Physical-device, Safari and upgrade acceptance remain required before 1.0.0.

## 1.0.0-rc.16

- Five responsive backup summary metrics.
- Persistent configuration journal (last 500 operations), verified writes and guarded parameter restore.
- Shared confirmation dialogs.
- Expanded public feature and dependency documentation.
- Candidate for hardware testing; not a stable release.

## 1.0.0-rc.14 (development candidate; not published)

- Centralized Tasmota configuration inventory with per-parameter read, comparison and bulk apply.
- Added documented TelePeriod, PowerOnState, retain, MqttRetry, Sleep, LedState, SaveData, PowerDelta, SwitchDebounce, PulseTime1–8 and SwitchMode1–8 controls; unsupported firmware commands are reported per device.
- Automatic parameter reads on opening the detail configuration tab and when selecting a fleet parameter.
- ON/OFF controls for retain parameters; per-device serialized writes, LAN/MAC validation, protected-device and operation guards, and post-write verification.
- Desktop and mobile regression review remains pending; no release tag created.
- Shared UI 4.11.0.

## 1.0.0-rc.5

- Mobile inventory diagnostics, firmware availability filters, compact controls and unpaginated inventory.
- Shared UI 4.3.0; live HA validation pending.

## 1.0.0-rc.4

- Compact mobile inventory and diagnostic cards, clearer settings and labels, keyboard focus refinement.
- Shared UI 4.2.0. Live iOS validation pending.

## 1.0.0-rc.3

- Shared UI 4.1.0: mobile detail layout, action menu, device icons and technical labels.
- Expanded responsive UI regression tests. Live Home Assistant validation pending.


## 1.0.0-rc.2

- Shared UI 4.0: compact mobile inventory, optional grouping, section selector, collapsible filters and full-height details.
- Responsive charts and touch-friendly mesh; shared HA theme styling.
- Browser inventory regression matrix: seven viewport sizes, light/dark, Chromium with synthetic data.
- No backend or storage schema changes. Real HA/Safari acceptance remains pending.

## 1.0.0-rc.1

- Feature freeze, versioned frontend assets and RC publication support.
- Acceptance checklist and diagnostic privacy regression test.
- Runtime certification pending.

## 0.11.0 (pre-release)

- Remove developer audit/collaboration controls from public panel.
- Add privacy-minimised HA diagnostics and bilingual user documentation.
- Gate publication on regression tests, UI adapter tests, Hassfest and HACS (including local brands).
- Retain Shared UI 3.2, persistent data and explicit device-operation confirmation.
- Remove installation-specific area aliases and bound backup request lists.
- Real HA/mobile and hardware validation remain open.
