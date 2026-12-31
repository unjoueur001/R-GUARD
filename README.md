<p align="center">
  <img src="app/logo.svg" alt="R-GUARD shield logo" width="132" />
</p>

<h1 align="center">R-GUARD</h1>

<p align="center"><strong>GENERATE · PROTECT · DEFEND</strong></p>

<p align="center">
  A local-first, open-source password generator and browser extension.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-25b8d2.svg"></a>
  <img alt="Status: experimental" src="https://img.shields.io/badge/status-experimental-orange.svg">
  <img alt="Runs locally" src="https://img.shields.io/badge/design-local--first-168c70.svg">
</p>

R-GUARD is a lightweight project for creating random passwords directly on the user's device. It includes a standalone web application and an optional browser extension that can help fill password fields when the user explicitly enables it for a website.

> **Security status:** R-GUARD is an experimental project and has not undergone an independent security audit. Do not describe it as unbreakable, certified, or equivalent to an audited password manager.

## What R-GUARD does

- Generates passwords from **8 to 512 characters**.
- Lets users choose lowercase letters, uppercase letters, digits, and symbols.
- Uses the browser's **Web Crypto API** (`crypto.getRandomValues`) for password generation.
- Uses rejection sampling when selecting characters to avoid modulo bias.
- Lets the user copy a generated password deliberately.
- Offers an optional, site-by-site browser form assistant.
- Keeps password generation on the user's device. R-GUARD has no account system, password history, telemetry, or remote password-generation service.

The web app and extension interface are currently in French. This README is in English.

## Project structure

```text
R-GUARD/
├── app/                 # Standalone web application
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── shared-core.js
│   └── logo.svg
├── extension/           # Firefox / Chromium browser extension
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── content-script.js
│   ├── shared-core.js
│   └── icons/
├── tests/               # Automated tests for the shared generator core
├── SECURITY.md
├── LICENSE
└── VERSION
```

## Run the web application locally

The web application uses standard HTML, CSS, and JavaScript. No build step or package installation is required.

### Linux / macOS

Run this command from the repository root:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

Then open <http://127.0.0.1:8000>. Stop the local server with `Ctrl+C`.

### Windows PowerShell

Run this command from the repository root:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory app
```

Then open <http://127.0.0.1:8000>.

The local server only serves the files on the loopback interface. It is not a R-GUARD cloud service.

## Install the browser extension

### Firefox (temporary developer installation)

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on…**.
3. Choose `extension/manifest.json`.
4. Firefox removes the temporary add-on when the browser is closed. Permanent public distribution requires Mozilla's extension signing process.

### Chrome / Edge (unpacked developer installation)

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the `extension/` folder.

Browser support must be verified on each target browser and version before calling the extension production-ready.

## Optional password form assistant

The assistant is opt-in. The user enables it for the currently open website and grants the browser's requested site permission. When the user explicitly chooses **Generate and fill**, R-GUARD generates a password locally and fills supported password fields in that form.

The user remains responsible for reviewing and submitting the form. After submission, the browser's own password manager may offer to save the credentials, depending on browser behavior and settings. R-GUARD does not write directly to the browser's private password vault and cannot guarantee that a save prompt will appear.

Only use password forms on trusted websites with HTTPS. A password entered into a plain HTTP website can be exposed in transit. Review the extension's permissions and transport restrictions before using the form assistant.

## R-Crypto and R-Core are separate

R-GUARD keeps the experimental mathematical project separate from password generation:

- **R-Crypto** is the password-generation path. It uses the browser's native cryptographic random-number API.
- **R-Core** is an experimental mathematical algorithm being specified and studied. It is **not currently used** to generate passwords and must not replace the browser's cryptographic random-number generator.

### R-Core: current experimental specification

The following describes the current design notes, not a finished or validated cryptographic algorithm.

#### X: system time and session runtime

The geographic-location component has been removed. The current proposed definition is:

```text
T_OS      = current operating-system timestamp, in milliseconds
T_session = elapsed milliseconds since the R-GUARD context started
X         = T_OS^3 + T_session
```

`T_session` is intended to be measured with the browser's monotonic `performance.now()` clock. `T_OS` is a wall-clock timestamp and can be changed by the operating system or user. The two values are numeric inputs to an experimental formula, not guaranteed sources of unpredictable entropy.

#### U: calendar components

The proposed calendar product is:

```text
U = year × month × ISO_week × day_of_month × hour × minute × second
```

The selected components are taken from the client's local date and time. The day is the **day of the month**, not the day of the week. The week number is intended to follow ISO week numbering.

#### Zero substitution

If `X` or `U` equals zero, the current proposal substitutes:

```text
F = 2.098763900983 ^ N0
```

The decimal part is to be preserved; no integer rounding is intended for `F`.

#### Recursive equation

The original recurrence currently recorded for R-Core is:

```text
N_(t+1) = N_t + N_t^2 + 4*N_t^3 + H*N_t
           + floor((6492*N_t^2) / 400)
```

**Open specification items:** the exact rule connecting `X` and `U` to `H` has not yet been fixed. The seed and initialization rule for `N0` also need to be made unambiguous before implementation. These gaps are intentionally documented rather than guessed. Arbitrary-precision arithmetic will be needed for large intermediate values.

### Important security note about R-Core

System clocks, calendar values, and session timers are observable or predictable. Making a formula more complicated does not make its output cryptographically secure. R-Core is for mathematical experimentation unless and until it receives a rigorous design, analysis, and independent review. Passwords must continue to be generated by R-Crypto using Web Crypto.

## Security and privacy

- Password generation uses `crypto.getRandomValues()`, not `Math.random()`.
- R-GUARD does not store generated passwords or keep a password history.
- R-GUARD does not send generated passwords to a R-GUARD server.
- The form assistant is optional and requires a user action to enable it for a site.
- The browser's own password manager, not R-GUARD, handles any credential-saving prompt.
- An independent security audit has not yet been completed.

Please read [SECURITY.md](SECURITY.md) before reporting a vulnerability. Do not include real passwords, API keys, or personal data in public issues.

## Tests

The shared generator core has Node.js tests using the built-in test runner and `node:crypto`:

```bash
node --test tests/core.test.cjs
```

Passing automated tests does not prove that the application or extension is secure.

## License

R-GUARD is distributed under the [MIT License](LICENSE).
