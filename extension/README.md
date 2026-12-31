# R-GUARD Browser Extension

A local-first password generator with a configurable options page and an optional, opt-in HTTPS SmartFill assistant. When enabled for a site, a compact R-GUARD suggestion appears below supported new-password fields; the user clicks it to generate and insert a password.

## Configure the generator

Open the extension popup and choose **Paramètres**, or open the extension's **Options** page from your browser's extension manager. You can:

- enable or disable lowercase letters, uppercase letters, digits, and symbols;
- exclude individual characters (for example, confusing characters such as `O`, `0`, `I`, and `l`);
- choose minimum, maximum, and default password lengths (8–512);
- allow repeated characters and set the maximum total occurrences of each character, or disallow repeats entirely.

The repetition count applies to every occurrence of the same character across the whole password, not just adjacent repeats. For example, a limit of 3 means the same `a` can appear at most three times in the entire password.

Settings are stored locally with the browser extension storage API. Generated passwords are not stored. A low repetition limit can make a requested length impossible when the selected alphabet is too small; R-GUARD reports this instead of silently ignoring the limit.

## Firefox

Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on…**, and select this folder's `manifest.json`. Temporary add-ons are removed when Firefox closes.

## Chrome / Edge

Open `chrome://extensions` or `edge://extensions`, enable Developer mode, select **Load unpacked**, and choose this folder.

## Permissions

- `storage`: stores generator preferences locally; it does not store generated passwords.
- `activeTab` and `scripting`: support the form assistant after the user activates it.
- Optional HTTPS host permission: requested for one chosen HTTPS website at a time.

The assistant is not available on HTTP pages. The user must review and submit forms. The browser's built-in password manager remains responsible for saving credentials.
