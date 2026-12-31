# R-GUARD Desktop (Linux / Windows)

This directory reserves the location for the future native desktop application.

## Current status

**Not implemented or packaged yet.** The existing `../app/` web application already runs locally on Linux and Windows in a modern browser, but it is not a native desktop program and does not produce a Windows installer or Linux package.

## Planned implementation

The intended desktop stack is .NET 10 with Avalonia UI, targeting:
- Windows x64
- Linux x64 (AppImage or another suitable package format, selected after testing)

The desktop app will be a minimal generator, not a copy of the full browser extension. It will include only password length, character-group selection, generation and deliberate copying.

## Security requirements

- Use `.NET System.Security.Cryptography.RandomNumberGenerator` for random selection.
- Never use `Random` for password generation.
- Never transmit or persist generated passwords.
- Do not add analytics, accounts, telemetry, password history or cloud sync.
- Keep generated output masked until the user chooses to reveal it.
- Do not claim production readiness until Linux and Windows builds and tests pass.

## Build status

No desktop executable, installer, AppImage or package is provided by this folder yet. The source project and CI packaging will be added only after the desktop implementation is ready to test.
