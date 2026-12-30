# Congedo Parentale INPS 2026 (`it-congedo-parentale`)

Static, offline-first Italian Parental Leave (*Congedo parentale INPS*) 2026 calculator (`it-IT` + `en`) built on `calculator-kit v1.1.0` with exact `BigInt` euro-cent arithmetic.

## Highlights
- **2026 Budget Law (L. 199/2025)**: 14-year employee age limit (extended from 12) and 2026 IRPEF brackets (`23%` / `33%` / `43%`, `0%` employee INPS via *contribuzione figurativa*).
- **INPS Circolare 95/2025**: Dual birth-year OR mandatory-leave-end-date 80% cohort criterion (up to 3 months at 80% under age 6), prior used 80% tracking, and non-transferable 3-month couple cap.
- **INPS Circolare 130/2026**: Decoupled statutory months vs actual indemnifiable days (e.g., Jan 1–31 = 1 statutory month & 31 paid days).
- **INPS Circolare 47/2026**: Exact `€19,885.13` (`2.5 × €7,954.05`) low-income gate for Months 10–11 and Father's 7th individual month.
- **Art. 23 cc. 4–5 RMGG**: Direct daily RMGG or monthly gross (excluding 13th/14th) ÷ custom divisor (`30` salaried or `22..31`).

## Commands
```sh
node tools/verify.mjs
node tools/smoke.mjs
node tools/offline.mjs
```
