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

R-GUARD is a lightweight project for creating random passwords directly on the user's device. It includes a standalone web application, an optional browser extension with a floating SmartFill suggestion, and a separate minimal library named R-GUARD Core for developers who want to reuse the generator without the full product.

> **Security status:** R-GUARD is an experimental project and has not undergone an independent security audit. Do not describe it as unbreakable, certified, or equivalent to an audited password manager.

## What R-GUARD does

- Generates passwords from **8 to 512 characters**.
- Lets users choose lowercase letters, uppercase letters, digits, and symbols.
- Uses the browser's **Web Crypto API** (`crypto.getRandomValues`) for password generation.
- Uses rejection sampling when selecting characters to avoid modulo bias.
- Lets the user copy a generated password deliberately.
- Offers an optional, site-by-site browser form assistant. When enabled, a compact R-GUARD suggestion appears below a supported new-password field; the user must click to generate and insert the password.
- Includes `rguard-core/`, a minimal reusable library without the extension UI, SmartFill, saved preferences, or R-Core.
- Keeps password generation on the user's device. R-GUARD has no account system, password history, telemetry, or remote password-generation service.

The web app and extension interface are currently in French. This README is in English.

## Language detection plan

R-GUARD is planned to detect the browser's default language automatically and display the matching interface. French (`fr`) and English (`en`) are the initial planned locales; additional languages can be added later. Translation files should be bundled locally, without calling an external translation service.

For the browser extension, use the WebExtensions `_locales/<locale>/messages.json` structure and set `default_locale` in the manifest. For the web app, use `navigator.languages` with `navigator.language` as a fallback, and provide a manual language selector.

The language also has an experimental mathematical parameter `P` in R-Core. Each supported locale will need a stable numeric value in a documented mapping. **That mapping has not been selected yet**, so no numeric values should be guessed or silently assigned.

## How R-GUARD works

The diagram below shows the normal password-generation path. R-Core is a separate mathematical experiment and is not part of this security-sensitive path.

```mermaid
flowchart TD
    USER["You choose the password options"] --> APP["R-GUARD web app or browser extension"]
    APP --> CHECK["Validate length and selected character groups"]
    CHECK --> RNG["Browser Web Crypto API"]
    RNG --> BYTES["crypto.getRandomValues()"]
    BYTES --> SAMPLE["Unbiased character selection"]
    SAMPLE --> OUTPUT["Password appears in your current device"]
    OUTPUT --> COPY["You choose whether to copy it"]
    APP2["Optional form assistant"] --> CONSENT["You enable it for one website"]
    CONSENT --> HTTPS["Use only a trusted HTTPS website"]
    HTTPS --> CLICK["You explicitly click Generate and fill"]
    CLICK --> FILL["R-GUARD fills supported password fields"]
    FILL --> SUBMIT["You review and submit the form"]
    SUBMIT --> MANAGER["Your browser may offer to save the password"]
```

### What happens at each step?

1. **Choose options:** select a password length and the character groups to include.
2. **Generate locally:** the app asks the browser's Web Crypto API for random bytes. It does not use `Math.random()`.
3. **Select characters:** rejection sampling avoids modulo bias when mapping random values to the selected character set.
4. **Review the result:** the generated password is shown to you. R-GUARD does not keep a password history.
5. **Copy or fill:** you decide whether to copy the password. The optional extension assistant requires a separate user action and a site permission.
6. **Save credentials:** if you submit a form, your browser may display its own password-saving prompt. R-GUARD cannot force that prompt or write directly into the browser's private password vault.

### Important extension safety note

**HTTPS enforcement:** the extension manifest now requests optional HTTPS host access only. The popup rejects non-HTTPS pages, and the content script refuses to run outside HTTPS. This is a targeted mitigation, not a substitute for a full independent security audit. The standalone password generator does not need website access.

## Extension settings

The browser extension has a dedicated settings page, opened from **Paramètres** in the extension popup or from the browser's extension manager.

The settings page lets users:

- enable or disable lowercase letters, uppercase letters, digits, and symbols;
- exclude individual characters from the selected alphabet (for example, confusing characters such as `O`, `0`, `I`, and `l`);
- set minimum, maximum, and default password lengths, within the prototype's technical range of 8–512 characters;
- allow repeated characters and set the maximum total occurrences of any one character, or disallow repeats entirely.

The repetition limit applies to a character across the entire password, not only to adjacent characters. For example, a maximum of 3 means the same `a` can appear no more than three times in the whole password.

Preferences are saved locally with the browser extension storage API. Only configuration is stored; generated passwords are not. If the selected alphabet and repetition limit cannot produce the requested length, R-GUARD displays an error instead of silently ignoring the rule.

**Important:** character exclusions and repetition limits change the allowed output format; they do not add cryptographic entropy or make the generator mathematically harder to crack by themselves. Password generation continues to use Web Crypto. The optional form assistant uses the saved preferences and remains restricted to HTTPS.

## Platform availability

Apple platforms, including Safari, are intentionally not supported or planned for this project.

- **Firefox:** development extension package, see [platform instructions](platforms/README.md).
- **Chrome, Opera GX and Edge:** shared Chromium-based extension package, see [platform instructions](platforms/README.md).
- **Linux and Windows:** the local web app works in a browser today; a native desktop application is planned but not yet packaged. See [desktop status](desktop/README.md).

GitHub Actions can create downloadable Firefox and Chromium development ZIP artifacts. These are not signed store releases.

## Quick start for new users

### Use the web app

1. Download or clone this repository.
2. Start a local static server from the repository root:

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1 --directory app
   ```

3. Open `http://127.0.0.1:8000` in your browser.
4. Choose a length and at least one character group.
5. Select **Generate**, review the result, and copy it only when you are ready.

### Try the extension

1. Clone or download the repository.
2. In Firefox, open `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on…** and choose `extension/manifest.json`.
4. The temporary extension is removed when Firefox closes. This is a developer/testing installation, not a public store release.
5. Use the standalone generator independently of the optional form assistant.

### If something does not work

- **The extension does not appear:** reload it from the browser's extension developer page and check for manifest or console errors.
- **The generator says Web Crypto is unavailable:** use a current browser and serve the app from localhost or a secure context.
- **The form assistant does not appear:** check whether it was explicitly enabled for the current site and whether the browser granted that site's permission.
- **Firefox removes the extension after closing:** that is expected for a temporary add-on installation.

## Help R-GUARD reach more people

R-GUARD is an early open-source project. Helpful ways to improve its discoverability and quality include:

- **Try it and report reproducible bugs:** include your browser name/version, operating system, steps to reproduce, and the error message. Never include a real password or personal data.
- **Improve the documentation:** installation screenshots, clearer explanations, and translations are welcome.
- **Review the code:** especially password generation, browser permissions, content-script behavior, and privacy.
- **Suggest a feature:** explain the user problem it solves rather than only naming a feature.
- **Share the repository:** introduce it as an experimental local-first password generator, not as audited or guaranteed-secure software.

### Before opening an issue

1. Search existing issues to avoid duplicates.
2. Use a clear title that describes the problem.
3. List exact reproduction steps.
4. State what you expected and what actually happened.
5. Remove passwords, tokens, private URLs, and personal information from screenshots or logs.

For security vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of posting exploit details publicly.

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
│   ├── options.html       # Configurable extension settings
│   ├── options.css
│   ├── options.js
│   └── icons/
├── rguard-core/         # Minimal reusable generator library for other developers
│   ├── rguard-core.js
│   └── README.md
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

## Optional SmartFill password form assistant

The assistant is opt-in. The user enables it for the currently open website and grants the browser's requested site permission. When a supported new-password field receives focus, a compact R-GUARD suggestion appears just below the field, similar to a browser autofill suggestion. The user must click **Générer un mot de passe** before R-GUARD generates a password locally and fills supported password fields in that form.

The user remains responsible for reviewing and submitting the form. After submission, the browser's own password manager may offer to save the credentials, depending on browser behavior and settings. R-GUARD does not write directly to the browser's private password vault and cannot guarantee that a save prompt will appear.

Only use password forms on trusted websites with HTTPS. A password entered into a plain HTTP website can be exposed in transit. Review the extension's permissions and transport restrictions before using the form assistant.

## R-Crypto and R-Core are separate

R-GUARD keeps the experimental mathematical project separate from password generation:

- **R-Crypto** is the password-generation path. It uses the browser's native cryptographic random-number API.
- **R-Core** is an experimental mathematical algorithm being specified and studied. It is **not currently used** to generate passwords and must not replace the browser's cryptographic random-number generator.

## R-Core: current experimental specification

The following describes the current design notes, not a finished or validated cryptographic algorithm. The specification is intentionally marked as experimental because some relationships and initial values are still unresolved.

### X: system time and session runtime

The geographic-location component has been removed. The current proposed definition is:

```text
T_OS      = current operating-system timestamp, in milliseconds
T_session = elapsed milliseconds since the R-GUARD context started
X         = T_OS^3 + T_session
```

`T_session` is intended to be measured with the browser's monotonic `performance.now()` clock. `T_OS` is a wall-clock timestamp and can be changed by the operating system or user. The two values are numeric inputs to an experimental formula, not guaranteed sources of unpredictable entropy.

### U: calendar components

The proposed calendar product is:

```text
U = year × month × ISO_week × day_of_month × hour × minute × second
```

The selected components are taken from the client's local date and time. The day is the **day of the month**, not the day of the week. The week number is intended to follow ISO week numbering.

### Zero substitution

If `X` or `U` equals zero, the current proposal substitutes:

```text
F = 2.098763900983 ^ N0
X' = F when X = 0; otherwise X' = X
U' = F when U = 0; otherwise U' = U
```

The decimal part of `F` is to be preserved; no integer rounding is intended. Its precision and numeric representation must be explicitly specified before implementation.

### P: browser language parameter

`P` is a numeric parameter selected according to the browser's default language/locale. Each supported language must receive a stable, documented numeric value. For example, the locale identifier is used to look up `P`; the text `fr-FR` or `en-US` is not itself a numeric coefficient.

The exact locale-to-number mapping has **not** been chosen. Until it is defined, `P` is a symbolic input and must not be assigned an arbitrary value.

### Recursive equations

The original recurrence currently recorded for R-Core is preserved as the reference formula:

```text
N_(t+1) = N_t + N_t^2 + 4*N_t^3 + H*N_t
           + floor((6492*N_t^2) / 400)
```

The proposed extended recurrence adds the two language-dependent terms requested for R-Core: `P` and `P × N_t`.

```text
N_(t+1) = N_t + N_t^2 + 4*N_t^3 + H*N_t
           + floor((6492*N_t^2) / 400) + P + (P × N_t)
```

This extension does not replace the documented original recurrence. It is a separate proposed version.

### R-Core calculation and dependency diagram

The diagram shows which inputs feed each calculation and where their results are used. It also shows the unresolved connection between `X`, `U`, and `H`.

```mermaid
flowchart TD
  OS["OS clock: T_OS in ms"] --> CUBE["T_OS cubed: T_OS³"]
  SESSION["Local session timer: T_session"] --> X["X = T_OS³ + T_session"]
  CUBE --> X

  YEAR["A: year"] --> UMUL["Multiply calendar components"]
  MONTH["M: month"] --> UMUL
  WEEK["S: ISO week number"] --> UMUL
  DAY["J: day of month"] --> UMUL
  HOUR["Hr: hour"] --> UMUL
  MINUTE["Min: minute"] --> UMUL
  SECOND["Sec: second"] --> UMUL
  UMUL --> U["U = A × M × S × J × Hr × Min × Sec"]

  X --> ZERO["Check X and U for zero"]
  U --> ZERO
  N0["N₀: initial state, definition pending"] --> F["F = 2.098763900983^N₀"]
  F --> ZERO
  ZERO --> XU["X' and U': replace zero values with F"]

  LOCALE["Browser default language"] --> MAP["Stable locale-to-number mapping"]
  MAP --> P["P"]
  NT["Current state Nₜ"] --> PNT["P × Nₜ"]
  P --> PNT

  XU -. "relationship to H not finalized" .-> H["H: recurrence input"]
  H --> HNT["H × Nₜ"]
  NT --> HNT

  NT --> BASE["Nₜ + Nₜ² + 4Nₜ³"]
  NT --> FLOOR["floor(6492 × Nₜ² / 400)"]
  BASE --> SUM["Add all recurrence terms"]
  FLOOR --> SUM
  HNT --> SUM
  P --> SUM
  PNT --> SUM
  SUM --> NEXT["Next state Nₜ₊₁"]
```

### What each calculation changes

| Calculation | Direct effect |
|---|---|
| `T_OS³` | Produces the cubed operating-system timestamp contribution to `X`. |
| `T_session` | Adds elapsed R-GUARD session time to `X`. |
| `X = T_OS³ + T_session` | Combines the two time-based values into `X`. |
| `A × M × S × J × Hr × Min × Sec` | Produces calendar product `U`. If any factor is zero, the product is zero. |
| `F = 2.098763900983^N₀` | Provides the proposed replacement for a zero `X` or `U`. |
| `floor(6492 × Nₜ² / 400)` | Produces an integer-valued term in the recurrence. |
| `4 × Nₜ³` | Produces the cubic contribution to the next state. |
| `H × Nₜ` | Adds the recurrence term controlled by `H`; its final definition is pending. |
| `P` | Adds the numeric value assigned to the browser's default language. |
| `P × Nₜ` | Makes the language parameter contribute in proportion to the current state. |
| Final sum | Combines the original recurrence terms and the two proposed language terms to produce `Nₜ₊₁`. |

### Open specification items

The following points must be defined before R-Core is implemented:

1. **The exact definition of `H`:** the relationship between `X`, `U`, and `H` is not yet fixed. The previous idea of using elapsed time since device startup was not finalized. The current `T_session` is specifically the R-GUARD context runtime used in `X`.
2. **The initial state `N₀`:** a proposed expression `N₀ = Nₜ³ × Nₜ = Nₜ⁴` depends on `Nₜ`. If `N₀` is also needed to start the recurrence, this creates a circular dependency unless a separate seed or initialization rule is defined.
3. **The language mapping for `P`:** assign stable numeric values to supported locales and document how unknown locales are handled.
4. **Numeric precision:** `T_OS³`, repeated recurrence steps, and the fractional fallback may become extremely large. The implementation needs arbitrary-precision arithmetic and a documented precision/rounding policy.
5. **Zero behavior:** because the calendar product includes hour, minute, and second, it can equal zero whenever any of those components is zero. This is a consequence of the current formula and should be tested intentionally.

Do not silently guess these missing rules or claim the recurrence is cryptographically secure.

## Important security note about R-Core

System clocks, calendar values, session timers, and browser locale are observable or predictable. Making a formula more complicated does not make its output cryptographically secure. R-Core is for mathematical experimentation unless and until it receives rigorous design, analysis, and independent review. Passwords must continue to be generated by R-Crypto using Web Crypto.

## Security and privacy

- Password generation uses `crypto.getRandomValues()`, not `Math.random()` or R-Core.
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


## R-GUARD Core: reusable generator

The `rguard-core/` directory contains a deliberately minimal generator for developers who want to reuse the password-generation engine without the full R-GUARD product. It has no settings page, extension UI, SmartFill, saved preferences, or R-Core. See [rguard-core/README.md](rguard-core/README.md) for the API and examples.

The full extension continues to use its own configurable generator so that its advanced preferences remain available. The standalone R-GUARD Core API is a separate, simpler integration surface.
