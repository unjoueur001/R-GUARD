# Security Policy

## Scope

R-GUARD is an early-stage, local-first password generator. It uses the browser's Web Crypto API to generate passwords and includes an optional browser form assistant.

## Reporting a vulnerability

Please do not publish exploitable vulnerability details or real passwords in a public issue. Contact the maintainer through the GitHub profile, or use GitHub's private vulnerability reporting feature if it is enabled for this repository. Include only the minimum information needed to reproduce the issue, and never include real credentials, API tokens, or personal data.

## Current limitations

- R-GUARD has not undergone an independent security audit.
- Automated tests do not establish that the application is secure.
- Browser extension behavior and permissions must be reviewed for each supported browser.
- The experimental R-Core formula is not part of password generation.
- R-GUARD does not store passwords and does not access the browser's internal password manager vault.

Please do not rely on this prototype as the sole protection for high-value accounts or sensitive organizational systems.
