# R-Core mathematical specification

**Status: working specification.** R-Core is an experimental deterministic calculation engine. It is not a cryptographic random-number generator and does not increase password entropy.

## 1. Initial state: N₀

`N₀` is the result of a calculation performed by R-GUARD. R-Core uses that result as its initial state.

Conceptually:

```text
N₀ = R_GUARD_BASE_RESULT
```

The exact upstream R-GUARD calculation and its interface must be named before implementation. N₀ is not assumed to be the generated password or the password's random bytes.

## 2. Country mapping: P

P is a table mapping country codes to unique numeric values. Values are allocated starting at 2.

Explicitly confirmed examples:

| Country code | Country | P |
|---|---|---:|
| ZA | South Africa | 3 |
| AL | Albania | 4 |

The complete table is not finalized. Do not infer the remaining assignments or invent a value for 2. The mapping must be versioned and stable so the same input table always produces the same result.

## 3. Zero rule: F

The zero rule is triggered if any intermediate result at any point in the calculation is exactly zero.

The proposed replacement value is:

```text
F = 2.098763900983 ^ N₀
```

The implementation must record which intermediate value was zero and apply F at the defined substitution point. It must not treat a missing value, NaN, infinity, or an invalid input as zero. Numeric precision and overflow handling remain separate numerical-design decisions.

## 4. Composite coefficient: H

H is recalculated at every R-Core iteration. Its clock inputs come from the browser's current local clock, not a server clock.

At the start of each iteration, read:

- `h`: hour, 0–23;
- `m`: minute, 0–59;
- `s`: second, 0–59;
- `ms`: millisecond, 0–999.

Proposed H v1.0 formula:

```text
H_t = (h + 1)(m + 1)(s + 1)(ms + 1) + X + U + P + N_t
```

The clock product uses `+1` so a zero-valued clock component does not make that product zero. The current state `N_t` makes H dependent on the current iteration state as well as the browser clock and existing inputs.

The recurrence uses `H_t × N_t`.

Browser time is predictable, user-modifiable, and may repeat across fast iterations. H is therefore a mathematical coefficient only, never a cryptographic entropy source.

## 5. Recurrence

The currently proposed recurrence is:

```text
N_(t+1) = N_t + N_t² + 4N_t³
          + H_t × N_t
          + floor(6492N_t² / 400)
          + P + P × N_t
```

The recurrence is experimental. It does not generate cryptographic randomness and must not be used as the seed or replacement for Web Crypto.

## 6. Iteration accumulation

The proposed accumulation rule is:

```text
R_1 = V_1
R_i = R_(i-1) × V_i
```

The proposed iteration count is 1 through 21, with a default of 1.

## 7. Still unresolved

- Exact R-GUARD calculation whose result becomes N₀.
- Full P table and assignment of numeric value 2.
- Exact substitution semantics for F when any intermediate result is zero.
- Numeric representation, precision, and overflow behavior.
- Reproducible test vectors for the full recurrence.

Do not describe R-Core as cryptographically secure, unpredictable, or as adding entropy to R-GUARD. Actual password generation must continue to use `crypto.getRandomValues()` and unbiased sampling.
