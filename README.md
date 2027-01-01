# R-GUARD

<p align="center">
  <img src="app/logo.svg" alt="R-GUARD shield logo" width="132" />
</p>

<p align="center"><strong>GENERATE · PROTECT · DEFEND</strong></p>

<p align="center">A local-first, open-source password generator and browser extension.</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-25b8d2.svg"></a>
  <img alt="Status: experimental" src="https://img.shields.io/badge/status-experimental-orange.svg">
  <img alt="Runs locally" src="https://img.shields.io/badge/design-local--first-168c70.svg">
</p>

R-GUARD creates random passwords directly on the user's device. It includes a standalone web application, an optional browser extension with a floating SmartFill suggestion, and a separate minimal library named R-GUARD Core for developers.

**Download once. Keep forever.** R-GUARD is an open-source download, not a subscription service: no recurring payment, no mandatory R-GUARD account, and no R-GUARD cloud dependency. Keep the version you downloaded and continue using it offline while your operating system and browser remain compatible. Updates are optional and are not promised forever.

> **Security status:** R-GUARD is experimental and has not undergone an independent security audit. Do not describe it as unbreakable, certified, or equivalent to an audited password manager.

## Core features

- Generates passwords from 8 to 512 characters.
- Supports lowercase letters, uppercase letters, digits, and symbols.
- Uses the browser **Web Crypto API** (`crypto.getRandomValues()`) with rejection sampling.
- Offers configurable character exclusions, length limits, and repetition limits in the full extension.
- Includes optional SmartFill: a small R-GUARD suggestion appears below supported new-password fields after the user enables the assistant for that HTTPS website.
- Requires a deliberate click before generating and inserting a password.
- Includes `rguard-core/`, a minimal reusable generator for developers who do not need the full extension.
- Keeps password generation on the user's device. There is no R-GUARD account, cloud generation service, password history, analytics, or telemetry.

## Offline by design

R-GUARD and R-GUARD Core are designed to generate passwords locally. **An Internet connection is not required for password generation once the files are on the device.** The app can be served from the local computer, and the extension and Core library do not need an R-GUARD server.

<p align="center">
  <img src="docs/images/offline-by-design.png" alt="Offline by design: R-GUARD and R-GUARD Core generate passwords locally on the device without cloud generation" width="100%">
</p>

This offline promise concerns password generation. Installing or downloading the software, checking for updates, and visiting websites still require connectivity when those activities involve the Internet. SmartFill also needs the browser's permission to interact with the selected website, but it does not need an R-GUARD cloud service.

## Keep your copy

There is no subscription, mandatory account, activation server, or expiry timer in the project design. A user can keep the downloaded open-source version and continue using it without paying R-GUARD or connecting to an R-GUARD server. This is not a promise of lifetime updates or permanent compatibility with future browser and operating-system releases. Keep a backup of the downloaded release.

<p align="center">
  <img src="docs/images/download-keep-forever.svg" alt="Download once and keep forever: no subscription, no account, no cloud dependency, keep your copy" width="100%">
</p>

## Local-only privacy

**Password generation is performed locally on the device. R-GUARD does not send generated passwords, settings, or usage analytics to an R-GUARD server.** There is no R-GUARD server involved in generating or storing passwords.

- The extension saves its preferences using the browser's local extension storage.
- Generated passwords are not saved by R-GUARD. They exist in the current interface or form field until the page or user clears them.
- SmartFill is optional. The user grants access to a specific HTTPS website, rather than granting access to every website by default.
- SmartFill does not read the existing value of a password field. It detects eligible new-password fields and inserts a newly generated password only after the user clicks its button.
- R-GUARD's code does not make network requests to send passwords or preferences elsewhere.
- If the user later submits a registration form, the website receives the password as part of that form submission. That is the website's normal registration process, not a transfer to R-GUARD.
- Copying a password uses the operating system/browser clipboard. The clipboard is outside R-GUARD's password storage and should be treated as sensitive.

The standalone generator does not need website permissions. SmartFill requires optional HTTPS site access because it must place the generated password into a form on the website the user selected.

## Supported platforms

Apple platforms, including Safari, are intentionally out of scope.

| Platform | Target | Status |
|---|---|---|
| Firefox | Firefox WebExtension | Development package; test with Firefox |
| Chrome | Chromium WebExtension | Development package; test with Chrome |
| Microsoft Edge | Chromium WebExtension | Uses the Chromium package; test with current Edge |
| Opera GX | Chromium WebExtension | Uses the Chromium package; test with Opera GX |
| Linux | Local web app in a browser | Available; native desktop app planned |
| Windows | Local web app in a browser | Available; native desktop app planned |

The Chromium extension package is intended for Chrome, Microsoft Edge, and Opera GX. These browsers share the Chromium extension platform, but compatibility must still be verified in each browser before a public release. Edge is explicitly included; use the current stable Microsoft Edge release.

Firefox uses its own manifest file. Safari and all other Apple-platform versions are not planned.

See [platform-specific instructions](platforms/README.md).

## Quick start: local web app

No build step or package installation is required.

### Linux

From the repository root:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

### Windows PowerShell

From the repository root:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory app
```

Then open <http://127.0.0.1:8000>. The server is bound to the local loopback interface and serves the app from your own computer. Stop it with Ctrl+C.

## Install the browser extension for testing

These are developer installations. They are not signed store releases.

### Firefox

1. Download or clone this repository and extract it if needed.
2. Open `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on…**.
4. Select `extension/manifest.json`.
5. Firefox removes a temporary add-on when the browser closes. Load it again to continue testing.

### Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Select the `extension/` folder, using the Chromium manifest as `manifest.json` in the Chromium package.

### Microsoft Edge

1. Open `edge://extensions` in the current Microsoft Edge browser.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Select the extracted Chromium extension folder.

### Opera GX

1. Open `opera://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked** (or the equivalent developer extension option).
4. Select the extracted Chromium extension folder.

For Chrome, Edge, and Opera GX, use the Chromium package produced by the packaging workflow. Do not rename the Firefox manifest and assume that browser-specific metadata is interchangeable.

## Extension settings

The full extension's settings page lets users:

- enable or disable lowercase letters, uppercase letters, digits, and symbols;
- exclude individual characters;
- set minimum, maximum, and default password lengths, within the technical range of 8–512 characters;
- allow repeated characters and set the maximum total occurrences of any one character, or disallow repeats.

The repetition limit applies across the entire password, not only to adjacent characters. Preferences are stored locally with the browser extension storage API. Generated passwords are not stored.

Character exclusions and repetition limits change the allowed output format; they do not automatically add cryptographic entropy. Password generation continues to use Web Crypto.

## SmartFill

SmartFill is an optional browser form assistant. After the user enables it for a particular HTTPS website and grants that site's permission, a small R-GUARD panel can appear below an eligible new-password field.

1. Focus a supported new-password field.
2. R-GUARD displays its floating suggestion near the field.
3. Click **Générer un mot de passe**.
4. R-GUARD generates the password locally and inserts it into eligible password fields in that form.
5. Review the form yourself before submitting it.

SmartFill does not submit forms. The browser's own password manager may offer to save credentials after form submission, depending on browser behavior and settings. R-GUARD cannot force that prompt or write directly to the browser's private password vault.

<p align="center">
  <img src="docs/images/rguard-vs-core.svg" alt="Comparison of R-GUARD full browser extension and minimal R-GUARD Core library" width="100%">
</p>

## R-GUARD Core

The `rguard-core/` directory contains a deliberately minimal generator for developers who want to reuse password generation without the full R-GUARD product. It has no extension UI, SmartFill, settings page, saved preferences, or R-Core. See [rguard-core/README.md](rguard-core/README.md) for the API and examples.

The full extension retains its own configurable generator so its advanced preferences remain available.

## R-Code: combining the engines

R-Code is the planned transformation layer between R-GUARD's cryptographic generator and the experimental R-Core calculation:

1. R-GUARD obtains fresh cryptographic random bytes with Web Crypto.
2. R-Core calculates an experimental result using its mathematical inputs and configured iterations.
3. R-Code uses the validated R-Core result to select a bounded transformation profile, such as a character repertoire or output format, and produces the final representation using cryptographically secure sampling.

R-Code may support Latin, Arabic, Cyrillic, Chinese character repertoires, digits, symbols, and user-defined sets. Unicode support must be tested carefully, and an ASCII-compatible option remains necessary because some websites reject non-ASCII characters.

Unusual alphabets and arithmetic transformations do not inherently make passwords harder to crack or add entropy. The unpredictability must continue to come from Web Crypto. R-Core must not be used as a password seed or as a replacement for `crypto.getRandomValues()`.

The iteration setting is planned to default to 1 and allow values up to 21. R-Core's cumulative iteration rule is (R_1=V_1), then (R_i=R_{i-1}\\times V_i). Numeric precision and overflow behavior still need to be specified before implementation.

See [R-Code architecture](docs/R-CODE-ARCHITECTURE.md) for the detailed design and current implementation status.

## R-GUARD, R-Core, and R-Code

The planned architecture gives each engine a separate responsibility:

- **R-GUARD / R-Crypto** supplies cryptographically secure randomness through the Web Crypto API.
- **R-Core** calculates an experimental mathematical result using its inputs and configured iteration count.
- **R-Code** uses the validated R-Core result to select a bounded transformation profile and formats the final output while continuing to use Web Crypto for every random choice.

The intended iteration setting defaults to 1 and has a maximum of 21. R-Core's proposed cumulative rule is `R_1=V_1`, then `R_i=R_(i-1) × V_i`.

R-Core now has a working mathematical specification: H is defined as a composite coefficient recalculated at each iteration from the browser's local hour, minute, second, millisecond, X, U, P, and Nₜ. The exact upstream result used for N₀, the complete P mapping, F substitution semantics, numeric precision, and overflow handling remain open. The R-Code integration is documented as an architecture baseline, not a finished or active password-generation pipeline. Until implementation and tests are complete, the existing R-GUARD generator remains the actual password-generation path. See [R-Core mathematical specification](docs/R-CORE-SPECIFICATION.md).

Time, calendar, session, and locale inputs are predictable. Neither R-Core nor R-Code may be described as cryptographically secure by themselves. Unusual alphabets and arithmetic transformations do not inherently add entropy.

### Combined architecture

The pyramid below summarizes the intended relationship between the three components. R-GUARD remains responsible for cryptographic randomness, R-Core is an experimental calculation layer, and R-Code is the planned transformation layer. Their complete integration is still under development.

<p align="center">
  <img src="docs/images/rguard-system-pyramid.svg" alt="R-GUARD ecosystem pyramid: cryptographic generation at the base, experimental R-Core calculations in the middle, and planned R-Code transformations at the top" width="100%">
</p>

## R-Core calculation map

The diagram below shows what each input calculates, where it flows, and which parts of the specification remain unresolved. It also makes the separation between experimental R-Core and the real password generator explicit.

<p align="center">
  <img src="docs/images/r-core-calcul-map.svg" alt="R-Core calculation map showing X, U, P, N0, zero substitution, H and the recurrence, separated from Web Crypto password generation" width="100%">
</p>

The diagram is an explanatory map of the current working specification, not proof that R-Core is cryptographically secure. H has a proposed v1.0 formula; N₀'s upstream calculation and the complete P mapping remain open.

## Intended use and project description

R-GUARD is a local, open-source password generator intended to help individuals and public- or private-sector personnel create new passwords, including when responding to a data-breach incident. Password generation runs on the user's device. R-GUARD does not send generated passwords or settings to an R-GUARD server.

R-GUARD is an independent experimental tool, not a government-approved incident-response product, not a breach-investigation service, and not a substitute for an organization's incident-response process. After a password is submitted to a website, that website receives it as part of its normal registration or password-change process.

## Linux and Windows desktop application

The current web app runs locally in a browser on Linux and Windows. A native desktop application is planned separately under `desktop/`, with Windows and Linux packaging. No native executable, installer, or AppImage is released yet. See [desktop/README.md](desktop/README.md).

## Tests

The shared generator core has Node.js tests:

```bash
node --test tests/core.test.cjs
```

Passing automated tests does not prove that the application or extension is secure. Each browser and operating system must be tested before a stable release.

## Contributing

Bug reports, documentation improvements, translations, code review, and feature suggestions are welcome.

When reporting a bug, include the browser and version, operating system, reproduction steps, and error message. Never include a real password, token, private URL, or personal data.

For security vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of posting exploit details publicly.

## License

R-GUARD is distributed under the [MIT License](LICENSE).
