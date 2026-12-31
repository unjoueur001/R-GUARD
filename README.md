# R-GUARD

**A local-first password generator built to make password creation simple, transparent, and accessible.**

R-GUARD currently provides two lightweight components: a browser-based password generator and an optional browser extension. Passwords are generated on the user's device with the browser's native Web Crypto API.

> **Project status:** R-GUARD is an early prototype. It has not undergone an independent security audit. Do not treat it as certified, invulnerable, or a replacement for a professionally audited password manager.

## Features

- Generate passwords from 8 to 512 characters.
- Choose lowercase letters, uppercase letters, digits, and symbols.
- Use `crypto.getRandomValues()` with rejection sampling to avoid modulo bias when selecting characters.
- Copy a generated password explicitly.
- Optional, site-by-site password form assistant in the browser extension.
- No account, telemetry, password history, or password storage built into R-GUARD.
- No password value is sent to a R-GUARD server.

The current application interface is in French. English documentation is provided here; interface translations may be added later.

## Repository layout

```text
R-GUARD/
├── app/             # Standalone web application
├── extension/       # Firefox / Chromium browser extension
├── tests/           # Core generator tests
├── README.md
├── SECURITY.md
└── VERSION
```

## 1. Run the web app locally

The web app uses standard HTML, CSS, and JavaScript. It does not require a build step or package installation.

### Linux / macOS

From the repository root:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

Open <http://127.0.0.1:8000> in a modern browser. Stop the local server with `Ctrl+C`.

### Windows PowerShell

From the repository root:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory app
```

Then open <http://127.0.0.1:8000>.

## 2. Load the browser extension

### Firefox (temporary developer installation)

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on…**.
3. Choose `extension/manifest.json`.
4. The temporary add-on is removed when Firefox is closed. Permanent distribution through Firefox stable requires Mozilla's signing process.

### Chrome / Edge (unpacked developer installation)

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the `extension/` folder.

Browser compatibility should be tested on each target browser and version before a general release.

## 3. Optional password form assistant

The form assistant is opt-in. The user enables it for the currently open site and grants the browser's site permission. When the user explicitly clicks the extension's generate-and-fill action, R-GUARD creates a password locally and fills supported password fields in the relevant form.

The user submits the form themselves. The browser's built-in password manager may then offer to save the credentials, depending on browser behavior and settings. R-GUARD does not write directly to the browser's private password store and cannot guarantee that the browser will show a save prompt.

## Security design and limitations

- Password generation uses the browser's Web Crypto API, not `Math.random()`.
- The experimental R-Core formula is not used to generate passwords.
- R-GUARD does not store generated passwords or maintain a password history.
- The extension asks for site access only when the user enables the assistant for a site; it does not request blanket access to all websites at installation.
- R-GUARD has not received an independent security audit. Automated tests are useful but do not prove cryptographic security.

See [SECURITY.md](SECURITY.md) for security reporting guidance.

## Development and tests

The core tests use Node.js built-in test runner and `node:crypto`:

```bash
node --test tests/core.test.cjs
```

## License

R-GUARD is distributed under the [MIT License](LICENSE).
