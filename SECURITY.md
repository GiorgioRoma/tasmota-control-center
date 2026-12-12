# Security policy

The current pre-release is intended for testing. Keep Home Assistant and the integration updated on supported versions. Do not expose device HTTP interfaces to the internet. Administrative access is required for the panel and operational WebSocket commands.

Use [private vulnerability reporting](https://github.com/GiorgioRoma/tasmota-control-center/security) if enabled; otherwise open a non-sensitive issue requesting a private contact channel. Do not include credentials, full device backups, identifiers or private network details. Standard Home Assistant integration diagnostics omit device identifiers and raw payloads.

Raw DMP backups may contain passwords and tokens; keep them encrypted and access-restricted. Firmware and restore operations must be explicitly confirmed, never retried automatically after uncertainty.
