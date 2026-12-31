# R-Code architecture (proposal)

**Status: design specification, not a cryptographic security claim.**

R-Code is the transformation and composition layer in the R-GUARD project. It coordinates the output of R-GUARD's cryptographic generator with the experimental result produced by R-Core.

## 1. Responsibilities

- **R-GUARD / R-Crypto:** obtains cryptographically secure random bytes from the Web Crypto API. This is the source of unpredictability.
- **R-Core:** calculates an experimental numeric result from its mathematical inputs and configured iteration count. Its result is not considered secret or cryptographically random.
- **R-Code:** receives the R-GUARD random material and the R-Core result. It interprets the R-Core result as a transformation recipe/configuration, then creates the final character representation while preserving cryptographic randomness.

R-Core must never replace the Web Crypto random source. R-Code must not claim that predictable inputs, unusual alphabets, or arithmetic operations increase entropy.

## 2. Processing pipeline

1. R-GUARD obtains fresh random bytes using `crypto.getRandomValues()`.
2. R-Core calculates its experimental result using its current documented formula and settings.
3. R-Code validates and normalizes the R-Core result. Invalid, non-finite, out-of-range, or unsupported values cause a safe fallback to the default R-Code profile; they must not silently become zero or one.
4. R-Code converts the validated result into a bounded transformation profile: allowed character groups, Unicode repertoire, output length constraints, and presentation options.
5. R-Code generates the final password by selecting characters with cryptographically secure random sampling. Use rejection sampling to avoid modulo bias.
6. R-GUARD displays the result. Generated passwords are not stored by the project.

The R-Core result may influence *which allowed repertoire or profile is selected*, but must not be used as a substitute for random bytes or as a predictable password seed. A profile change can change the output format; it does not add entropy by itself.

## 3. Character repertoires

R-Code may support user-selected character groups, including:

- Latin letters;
- Arabic letters;
- Cyrillic letters;
- Chinese characters from a defined, tested repertoire;
- digits;
- symbols;
- user-defined safe character sets.

Unicode handling must be explicit. The implementation should use a documented repertoire of Unicode code points, avoid malformed surrogate sequences, and account for normalization and grapheme-cluster differences. Some websites reject non-ASCII characters or normalize them, so an ASCII-compatible profile must remain available.

The use of another writing system does not inherently make a password harder to crack. Security depends on unpredictability, length, the effective character set, and correct handling by the destination website.

## 4. Iteration and accumulation

The configured iteration count is an integer from 1 through 21, with a default of 1.

For each iteration, R-Core produces a value (V_i). R-Core's cumulative result follows:

`R_1 = V_1`

`R_i = R_{i-1} \\times V_i`

This multiplication rule belongs to the experimental R-Core calculation. It does not mean that multiplying outputs increases cryptographic strength. Implementations must define numeric precision and overflow behavior before treating the result as stable.

## 5. Safe fallback

If an R-Core input or result cannot be evaluated safely, R-Code uses a documented default transformation profile. The fallback is a configuration fallback, not a secret source and not an additional source of randomness.

The earlier proposed (F) substitution for invalid (X) or (U) remains part of the R-Core mathematical specification and must be fully defined there before implementation. R-Code must not invent missing values for (H), (N_0), (P), or (F).

## 6. Security requirements

- Use Web Crypto for every random choice that affects the password.
- Never fall back to `Math.random()`.
- Use rejection sampling for unbiased selection from a character set.
- Do not claim that R-Code or R-Core makes a password uncrackable.
- Do not store generated passwords or send them to a server.
- Test the complete pipeline, including Unicode, browser compatibility, impossible settings, and malformed R-Core results.
- Keep the R-Core mathematical experiment separate from the security claims of R-GUARD.

## 7. Current implementation status

This document defines the intended architecture. It does not claim that an R-Code implementation or a complete R-Core specification already exists. Before implementing the complete pipeline, the R-Core definitions of (H), (N_0), (P), (F), numeric precision, and overflow handling must be finalized.
