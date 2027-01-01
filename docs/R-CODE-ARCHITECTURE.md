# R-Code architecture

**Specification: v1.0 design baseline. Implementation status: not yet integrated into the password-generation path.**

R-Code is the orchestration, validation, and output-format layer of the R-GUARD ecosystem. It coordinates the user's generation settings with the experimental R-Core calculation while preserving R-GUARD's cryptographic guarantees.

## 1. Component boundaries

- **R-GUARD / R-Crypto:** the only source of unpredictable material. It obtains random bytes from the browser Web Crypto API using `crypto.getRandomValues()`.
- **R-Core:** a deterministic, experimental mathematical calculation. Its inputs include time, calendar, locale mapping, the initial state, and the recurrence. Its output is not secret and is not cryptographic entropy.
- **R-Code:** validates configuration and R-Core metadata, applies output-format rules, and coordinates secure character selection. It does not turn predictable numbers into randomness.

No component may replace Web Crypto with a clock, locale, arithmetic formula, `Math.random()`, or a value derived from a previous password.

## 2. Processing pipeline

1. Read the user's requested length and character groups.
2. Build a documented set of allowed Unicode code points. Remove duplicates and excluded characters.
3. Reject impossible configurations before generation. Never silently weaken the requested constraints.
4. Ask R-GUARD for fresh Web Crypto random values.
5. Select every password character with unbiased rejection sampling. Use cryptographic randomness for mandatory group coverage and for the final shuffle too.
6. Validate the output length and character constraints.
7. Return the password to the interface. Do not persist it, log it, or send it over the network.

R-Core may provide diagnostic metadata or suggest a named profile, but it must not silently narrow the user's approved character set. A profile change requires an explicit user setting. The final character choices always come from Web Crypto.

## 3. Character repertoires

The architecture can support explicitly tested repertoires such as:

- Latin letters;
- Arabic letters;
- Cyrillic letters;
- selected Chinese characters;
- digits;
- symbols;
- user-defined character sets.

Unicode handling must operate on an explicit list of code points, not arbitrary UTF-16 code units. The implementation must reject malformed surrogate sequences, deduplicate characters, and document normalization behavior. Some websites reject non-ASCII characters or normalize them, so an ASCII-compatible profile must remain available.

A different writing system does not inherently make a password harder to crack. Security depends on unpredictability, length, the effective character set, and correct handling by the destination service.

## 4. Uniform selection and constraints

- Use Web Crypto for every random decision that affects the password.
- Use rejection sampling when mapping random 32-bit values to a character-set index. Do not use a raw modulo operation when it introduces bias.
- Use a cryptographically random shuffle when the generator first guarantees one character from each enabled group.
- Repetition limits and mandatory group coverage change the set and distribution of possible outputs. Do not report the simple estimate `length × log2(alphabet size)` as exact entropy when such constraints are enabled.
- If the user requests settings that cannot be satisfied, return a clear error. Do not silently relax the settings.

## 5. R-Core integration

R-Core is experimental and deterministic for a fixed set of inputs. R-Code may validate its result and display it as diagnostic information. It must not use that result as a password seed, as random bytes, or as proof of additional entropy.

If an R-Core result is invalid, non-finite, out of range, or unavailable, R-Code uses a documented neutral profile only if that profile still respects the user's explicit settings. Otherwise it reports an error. It must never silently reduce the requested character set or length.

The current R-Core proposal defines:

- `N₀` as the result of a calculation performed by R-GUARD, used as the initial R-Core state. The exact upstream calculation result still needs a named interface.
- `P` as a country-code mapping with unique numeric values allocated from 2 upward. Confirmed examples: `ZA = 3` and `AL = 4`. The complete mapping and the assignment of value 2 still need confirmation.
- `F = 2.098763900983 ^ N₀`, activated whenever any intermediate calculation result is exactly zero. The exact substitution point and numeric representation need implementation tests.
- `Hₜ` as a composite coefficient recalculated at each iteration, using the browser's current local clock and the current R-Core state.

### H v1.0 proposed formula

At the beginning of each iteration, read a fresh browser-local date:

```text
const now = new Date();
h  = now.getHours();
m  = now.getMinutes();
s  = now.getSeconds();
ms = now.getMilliseconds();
```

Then calculate:

```text
H_t = (h + 1)(m + 1)(s + 1)(ms + 1) + X + U + P + N_t
```

The `+1` terms keep the clock product non-zero when a clock component is zero. H is recalculated at each iteration, so it can change with the browser clock and with `N_t`. This is a deterministic mathematical input, not a source of cryptographic randomness. Browser time can be changed, is observable, and may repeat across fast iterations.

The recurrence term remains `H_t × N_t`. This H formula is a documented design baseline, not a security primitive. Numeric precision and overflow policy are intentionally left to the R-Core numerical specification.

## 6. Iterations

The existing proposal uses an iteration count from 1 through 21, defaulting to 1. The experimental cumulative rule is:

```text
R_1 = V_1
R_i = R_(i-1) × V_i
```

This multiplication does not increase cryptographic entropy. Numeric precision, exact integer representation, and overflow behavior must be defined and tested before the calculation is considered stable.

## 7. Privacy and handling

- Generation remains local to the device.
- Generated passwords are not stored by R-GUARD or R-Code.
- Passwords must never appear in logs, diagnostics, analytics, crash reports, or test output.
- Clipboard use is an explicit user action and should be treated as sensitive.
- R-Code must not make network requests containing passwords or generation inputs.

## 8. Testing requirements

Before enabling integration, add tests for:

- rejection sampling boundaries and uniform index mapping;
- absence of `Math.random()` and insecure fallback paths;
- every enabled character group being represented when that option is selected;
- Unicode code-point handling, duplicates, exclusions, and normalization;
- impossible lengths and repetition limits;
- invalid or unavailable R-Core results;
- clock values at their boundary ranges, including zero and 999 milliseconds;
- repeated clock readings across fast iterations;
- no password persistence, logging, or network transmission;
- browser compatibility and end-to-end generation.

Statistical tests can detect some implementation defects but cannot prove cryptographic security. Independent code review and security audit remain necessary.

## 9. Implementation status

This document is the R-Code design baseline. It does not claim that R-Code is already implemented or integrated. The current R-GUARD generator remains the actual password-generation path until the code, tests, and browser builds are completed and reviewed.
