# R-GUARD 1.5.0-beta.1

**Public test build · experimental · not independently security-audited**

This beta is published to collect compatibility, usability, and bug reports. It is not a security certification and must not be described as unbreakable or audited.

## What is included

- Standalone local web password generator.
- Browser extension source for Firefox and Chromium-based browsers.
- Optional SmartFill flow, which requires the user to enable access for a chosen HTTPS website.
- R-GUARD Core minimal library.

**Important scope note:** R-Core and R-Code are still design work. They are not integrated into the password-generation path in this beta. Actual password generation continues to rely on the Web Crypto API.

## Download

Download the ZIP of this beta branch:

https://github.com/unjoueur001/R-GUARD/archive/refs/heads/beta/1.5.0-beta.1.zip

Extract the ZIP before installing or testing.

## Test the web app

1. Extract the archive.
2. Open a terminal in the extracted project folder.
3. Start a local server:

Linux:
```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

Windows PowerShell:
```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory app
```

4. Open http://127.0.0.1:8000 in your browser.
5. Try different lengths and character selections. Check that the generated length matches the selected length.

## Test the browser extension

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Charger un module complémentaire temporaire**.
3. Select the extracted `extension/manifest.json` file.

### Chrome, Edge, or Opera GX

1. Open the browser's extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Opera GX: `opera://extensions`
2. Enable developer mode.
3. Choose **Load unpacked / Charger l'extension non empaquetée**.
4. Select the extracted `extension/` folder.

These are test instructions, not a claim that every browser version has been independently validated.

## What to report

Please report:
- Browser and exact version, or operating system.
- Whether you tested the web app, extension, or both.
- Steps to reproduce the issue.
- What you expected and what happened.
- Console error text, if relevant, after removing any private information.

Open a report at:
https://github.com/unjoueur001/R-GUARD/issues

**Never include a generated password, a real password, account details, private URLs, or personal data in an issue or screenshot.** Do not paste passwords into bug reports.

## Beta limitations

- Experimental software. No independent security audit has been completed.
- Browser compatibility is not fully validated across all versions.
- R-Core and R-Code are not implemented in the password-generation path.
- Do not use this beta as the only protection for high-value or critical accounts.
- Back up your existing setup before replacing any installed copy.
