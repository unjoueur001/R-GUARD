# R-GUARD Core

R-GUARD Core is the small, reusable password-generation library extracted as a standalone public component of R-GUARD.

It is intended for developers who want the password generator without the full R-GUARD browser extension, settings screen, SmartFill assistant, or experimental R-Core project.

## Features

- Generates passwords from 8 to 512 characters.
- Supports lowercase letters, uppercase letters, numbers, and symbols.
- Uses the Web Crypto API and rejection sampling.
- Includes at least one character from every enabled group.
- Has no user interface, network requests, storage, telemetry, or browser-extension dependencies.
- Does not use `Math.random()` and does not fall back to an insecure random source.

## Quick use in a browser

Load `rguard-core.js` before your own script:

```html
<script src="./rguard-core.js"></script>
<script>
  const password = RGuardCore.generatePassword({
    length: 24,
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true
  });
  console.log(password);
</script>
```

## Quick use with Node.js

Node.js 19+ provides the Web Crypto API globally:

```js
const { generatePassword } = require('./rguard-core.js');

const password = generatePassword({
  length: 24,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true
});
console.log(password);
```

If your Node.js environment does not expose `globalThis.crypto`, initialize it explicitly with Node's built-in `node:crypto` module before calling the generator.

## API

`generatePassword(options)` accepts:

| Option | Type | Default | Description |
|---|---|---:|---|
| `length` | number | `20` | Output length, from 8 to 512 |
| `lowercase` | boolean | `true` | Include a-z |
| `uppercase` | boolean | `true` | Include A-Z |
| `numbers` | boolean | `true` | Include 0-9 |
| `symbols` | boolean | `true` | Include the built-in symbol set |
| `crypto` | Crypto-like object | global Web Crypto | Optional provider, mainly useful for controlled tests |

At least one character group must be enabled. Every enabled group is represented at least once in the result. Invalid or impossible options throw an error.

## What this library does not include

This minimal library intentionally does not include:

- R-GUARD's saved preferences and advanced repetition/exclusion settings;
- the Firefox/Chromium extension interface;
- SmartFill or interaction with website forms;
- R-Core, the separate experimental mathematical project;
- password storage, password history, accounts, or synchronization.

## Security notes

Use a current runtime with a working Web Crypto implementation. Do not replace Web Crypto with `Math.random()`. The library generates passwords locally, but the security of an application also depends on how it displays, handles, transmits, and stores those passwords.

R-GUARD Core has not undergone an independent security audit. It is an open-source component, not a certification or guarantee of security.

## License

This component is distributed under the repository's MIT License.
