# Browser build targets

- Firefox uses `manifest.json`.
- Chrome, Opera GX and Edge use `manifest.chromium.json` copied to `manifest.json` by the packaging workflow.
- Safari requires a separate Xcode-based conversion and signing workflow on macOS; it is not included in these ZIP artifacts.

See [platform support](../platforms/README.md).
