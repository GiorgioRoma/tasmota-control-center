# Compatibility and release gates

| Core | Status |
|---|---|
| 2026.10.4 | Baseline used during development; real installation tests still required for 0.11.0 |
| 2026.12.2 | Upstream source reviewed, not runtime-certified |

Verify HTTP discovery, MQTT reconnection, backup verification and safe interruption on each target Core version.

GitHub runs unit tests with mocked HA objects, native UI adapter tests, syntax/version checks, Hassfest and HACS. These do not replace browser and hardware tests.

Before 1.0: clean installation, HACS upgrade, restart persistence, theme and iPhone review, translated UI review, controlled functional tests on supported Core versions.
