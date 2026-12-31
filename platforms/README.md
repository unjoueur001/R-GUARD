# R-GUARD platform support

This folder documents platform targets and their real packaging requirements. A platform is not considered released merely because source code is shared with another browser.

## Browser extensions

| Target | Source/package | Status |
|---|---|---|
| Firefox | `extension/manifest.json` | Development package; load the manifest temporarily in Firefox |
| Chrome | `extension/manifest.chromium.json` | Chromium-compatible source package; validate in Chrome before store submission |
| Opera GX | Same Chromium package as Chrome | Expected to use the Chromium build; test in Opera GX before claiming support |
| Edge | Same Chromium package as Chrome | Expected to use the Chromium build; test in Edge before claiming support |
| Safari | Requires Safari Web Extension conversion and Xcode packaging/signing on macOS | Not packaged yet |

Firefox and Chromium use separate manifest files so browser-specific metadata does not leak between targets. The extension's shared HTML/CSS/JavaScript is reused.

### Firefox developer install

1. Download the Firefox package artifact or clone this repository.
2. Extract the package if downloaded as ZIP.
3. Open `about:debugging#/runtime/this-firefox`.
4. Choose **Load Temporary Add-on…**.
5. Select the extracted folder's `manifest.json`.
6. Temporary add-ons are removed when Firefox closes. This is for testing, not permanent public installation.

### Chrome, Opera GX and Edge developer install

1. Use the Chromium package artifact or clone the repository.
2. Open the browser's extensions page.
3. Enable developer mode.
4. Choose **Load unpacked** and select the extracted extension folder.

Store publication, browser review, signing and policy compliance are separate steps. No store listing is implied by these development packages.

### Safari

Safari Web Extensions are based on WebExtensions, but Safari distribution requires Apple's conversion/build/signing workflow with Xcode on macOS. This repository does not yet contain a verified Safari app wrapper or signed Safari extension. Do not install the Firefox or Chromium package in Safari and assume it is supported.

## Linux and Windows desktop application

The current `app/` directory is a standalone web application that runs locally in a browser on Linux and Windows. It is not yet a native desktop installer.

A native desktop edition is planned as a separate application under `desktop/`. It must:
- use the same local-only generation principles;
- use the operating system's cryptographic random-number provider;
- make no network calls for password generation;
- never store generated passwords or create a password history;
- provide separate Linux and Windows packaging;
- be tested on both operating systems before release.

The desktop application is **not packaged or released yet**. The browser app can be used now on Linux and Windows by serving the `app/` directory locally as described in the main README.

## Security and release status

R-GUARD is an experimental open-source project and has not received an independent security audit. Automated packaging is not a security certification. Test each target browser and operating system before publishing a stable release.
