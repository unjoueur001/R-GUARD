# R-GUARD platform support

This document describes the intended targets and their packaging requirements. Apple platforms, including Safari, are intentionally out of scope.

## Browser extensions

| Target | Browser extension package | Install page | Status |
|---|---|---|---|
| Firefox | Firefox manifest: `extension/manifest.json` | `about:debugging#/runtime/this-firefox` | Temporary developer installation |
| Chrome | Chromium manifest/package | `chrome://extensions` | Unpacked developer installation |
| Microsoft Edge | Same Chromium package as Chrome | `edge://extensions` | Unpacked developer installation; current stable Edge is a target |
| Opera GX | Same Chromium package as Chrome | `opera://extensions` | Unpacked developer installation |

Firefox and Chromium use separate manifests. The HTML, CSS, and JavaScript are shared where possible. Chrome, Edge, and Opera GX are Chromium-based, but each target still needs real-browser testing before being described as fully supported or production-ready.

### Firefox

1. Download and extract the Firefox package, or clone the repository.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on…**.
4. Select the extracted extension's `manifest.json`.
5. Temporary add-ons are removed when Firefox closes. This is a testing installation, not a permanent public release.

### Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select the extracted Chromium extension folder.

### Microsoft Edge

1. Open `edge://extensions` in the current Microsoft Edge browser.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select the extracted Chromium extension folder.

### Opera GX

1. Open `opera://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** (or the equivalent developer extension option).
4. Select the extracted Chromium extension folder.

Store publication, signing, review, and policy compliance are separate steps. These development packages are not browser-store releases.

## Local-only privacy

R-GUARD is designed to work locally:

- Passwords are generated on the user's device with Web Crypto.
- R-GUARD does not send generated passwords, settings, or analytics to an R-GUARD server.
- Extension preferences use the browser's local extension storage.
- Generated passwords are not saved by R-GUARD.
- SmartFill is optional and requires permission for the specific HTTPS website selected by the user.
- SmartFill inserts a locally generated password only after the user clicks its button. It does not submit the form.
- A website receives the password only if the user submits that website's form. This is the site's normal account-registration process.

The optional HTTPS host permission is needed for SmartFill to interact with a form on a user-approved site. The standalone generator does not need website access.

## Linux and Windows desktop application

The current `app/` directory is a standalone web application that runs locally in a browser on Linux and Windows. It is not yet a native desktop program.

A native desktop edition is planned under `desktop/`. It must:

- use the operating system's cryptographic random-number provider;
- make no network calls for password generation;
- never transmit or persist generated passwords;
- include no analytics, accounts, telemetry, password history, or cloud sync;
- provide separate Linux and Windows packages;
- be tested on both operating systems before release.

The desktop application is not packaged or released yet. The local web app can be used now on Linux and Windows as described in the main README.

## Security and release status

R-GUARD is experimental and has not received an independent security audit. Automated packaging is not a security certification. Test each target browser and operating system before publishing a stable release.
