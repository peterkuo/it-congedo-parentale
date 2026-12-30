# LAW-SPEC — `it-congedo-parentale` (`Italy` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `it-congedo-parentale`
- **Primary Model / Region**: `M05` (L2) · `IT` (`timeZone`: `Europe/Rome`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-15`)
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `it-inps-congedo-parentale-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, D.Lgs. 151/2001 Arts. 23, 32, 34, 35 + D.Lgs. 105/2022 + L. 197/2022 Art. 1 c. 359 + L. 213/2023 Art. 1 c. 179 + L. 207/2024 Art. 1 cc. 217–218 + L. 199/2025 Art. 1 c. 219 & c. 3 + INPS Circolare 60/2002 + INPS Circolare 95/2025 + INPS Messaggio 251/2026 + INPS Circolare 47/2026 + INPS Circolare 130/2026):
    - **Employee Age Window — Biological Birth Scope (2026 Extension)**: *Legge di Bilancio 2026* (L. 30 dicembre 2025, n. 199, Art. 1, c. 219) + INPS Messaggio n. 251/2026 extended ordinary *congedo parentale* for **lavoratori dipendenti** from **12 to 14 years** of child's age (`childAgeYears ∈ {0..13}`) effective `2026-01-01`.
    - **Duration Limits (D.Lgs. 151/2001 Art. 32)**: Couple max **10 statutory months**, elevated to **11 statutory months** if the father takes **≥ 3 statutory months** continuous or split (*bonus papà*). Individual max: Mother **6 months**; Father **6 months**, elevated to **7 months** if taking ≥ 3 months. Single parent (*genitore solo*, Art. 32 c. 1 lett. c, including sole-custody orders): **11 statutory months**.
    - **Separate Statutory Months vs Actual Indemnifiable Days (INPS Circolare n. 130/2026 §§ 1, 4)**: Never equates `1 month = 30 days` or `1 operaio month = 26 days` as a universal statutory rule. Full calendar months consume 1 statutory month while paying **all** eligible leave days in that calendar month (e.g., Jan 1–31 consumes `1` statutory month and pays **`31`** days → `31 × €80 × 80% = €1,984.00`, NOT `€1,920.00`); fractional days accumulate at 30 days = 1 month. The calculator explicitly decouples `statutoryMonthsConsumed` (`0..11`) from `actualIndemnifiableDays` (`0..months × 31`), while offering 30-day illustrative blocks as an optional convenience preset.
    - **Dual Criterion for Enhanced 80% Rate Cohorts (L. 207/2024 Art. 1 cc. 217–218 + INPS Circolare n. 95/2025 § 3)**: Applies **exclusively to lavoratori dipendenti** and **strictly within child's 6th birthday** (`childAgeYears < 6`). Determined by the **higher** qualifying cohort between **biological birth date** (`>= 2025-01-01` → `3m`, `2024` → `2m`, `2023` → `1m`, `<= 2022` → `0m`) **OR** qualifying employee **mandatory maternity/paternity leave end date** (`> 2024-12-31` → `3m`, `2024` → `2m`, `2023` → `1m`, `<= 2022` → `0m`). Tracks `priorUsed80Months` (`0..3`) to compute remaining 80% months without rewriting past usage. Shared as a couple (NOT per parent) and in couple mode applies **only within each parent's own non-transferable 3 months** (Art. 34 c. 1).
    - **9 Unconditional Indemnified Months & Father's 7th-Month / Months 10–11 Low-Income Gate (Art. 34 c. 1 & c. 3 + INPS Circolare n. 47/2026)**: Up to **9 statutory months** unconditionally indemnified (`3m` non-transferable Mother + `3m` non-transferable Father + `3m` shared; or `9m` total for *genitore solo*). Both **Months 10–11** AND a **father's 7th individual month** (when mother took 0, because mother's 3 non-transferable months cannot transfer to father) require individual annual income (computed per minimum-pension integration rules, Art. 34 c. 3) strictly **`< €19,885.13`** (`2.5 × €7,954.05` 2026 provisional annual *trattamento minimo* per INPS Circolare 47/2026) to be paid at **30%**; otherwise **0% (unpaid)**.
    - **RMGG Base & Divisors (D.Lgs. 151/2001 Art. 34 c. 1 + Art. 23 cc. 4–5 + INPS Circolare n. 60/2002)**: **Art. 34, comma 1** excludes Art. 23 c. 2 (*rateo tredicesima/quattordicesima* excluded from INPS RMGG), while Art. 34 c. 5 (post-D.Lgs. 105/2022) preserves full *tredicesima*/*ferie* accrual with the employer. Supports **Direct Daily RMGG** OR **Monthly Gross ÷ Statutory Divisor** (`30` standard *impiegati*, or actual paid/worked days `22..31`, e.g., `26` for specific *operaio* payslips — never hardcoded `/26` for all *operai*).
    - **Taxation & Social Security (TUIR + L. 199/2025 Art. 1 c. 3 + Art. 35)**: Exempt from employee INPS contributions (`0%`, *contribuzione figurativa*); subject to **IRPEF 2026** (`23%` ≤ `€28,000`; **`33%`** `> €28,000` to `≤ €50,000`; `43%` `> €50,000`; plus `0%` no-tax-area illustrative option, not a 4th statutory bracket). Half-up cent rounding is an explicit model convention.
    - **Scope Exclusions**: Biological birth only (excludes adoption/foster `14y`/`6y` from family entry capped at age 18); excludes *Gestione Separata* (12-year limit, no 80%), *lavoratori autonomi* (1-year limit, no 80%), domestic workers (*lavoratori domestici*), homeworkers (*lavoratori a domicilio*), suspended contracts, *prolungamento* for severe disability (Art. 33 / L. 104/1992), hourly leave (*congedo parentale a ore*), public-sector CCNL 100% first-30-days top-up, private CCNL employer top-ups, regional/municipal IRPEF surtaxes (*addizionali*), and Art. 13 TUIR full-year CU tax reconciliation.
    - **Refusal / Input Integrity**: Refuse calculation and retract outputs on negative/non-numeric inputs, `childAgeYears >= 14`, cohort/age contradictions (e.g., `birthCohort = post_2024` with `childAgeYears > 1`, `year_2024` with `childAgeYears > 2`, `year_2023` with `childAgeYears > 3`), `priorUsed80Months` exceeding base cohort quota, `months === 0` with `paidDays > 0` or `months > 0` with `paidDays === 0` or `paidDays > months × 31`, `fatherMonths > 0` in `single` mode, individual/couple statutory month cap violations, or out-of-range divisors (`< 22` or `> 31`).
- **Review**: Independently compiled and dual-audited against Italian primary legislation (`normattiva.it`, `gazzettaufficiale.it`), INPS official circulars/messages (`inps.it` PDFs), and Agenzia delle Entrate (`agenziaentrate.gov.it`). Indicative IRPEF marginal estimate and half-up cent rounding are explicitly distinguished from full-year CU settlement and INPS payroll-level rounding.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Parlamento Italiano — *Decreto Legislativo 26 marzo 2001, n. 151* (*Testo unico maternità e paternità*), Art. 23 (cc. 1–5 RMGG & divisors), Art. 32 (*Congedo parentale*), Art. 34 (c. 1 excludes Art. 23 c. 2; c. 3 low-income gate; c. 5 *tredicesima*/*ferie*), Art. 35 (*contribuzione figurativa*) | `2001-04-27` – `2026-12-31` | `in-force` | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2001-03-26;151 |
| S2 | Parlamento Italiano — *Decreto Legislativo 30 giugno 2022, n. 105* (GU n. 176 del 29-07-2022) — 9 indemnified months (3+3+3), 11m *genitore solo*, Art. 34 c. 5 full *tredicesima*/*ferie* accrual | `2022-08-13` – `2026-12-31` | `in-force` | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2022-06-30;105 |
| S3 | Parlamento Italiano — *Legge 29 dicembre 2022, n. 197* (*Legge di Bilancio 2023*, Art. 1 c. 359) & *Legge 30 dicembre 2023, n. 213* (*Legge di Bilancio 2024*, Art. 1 c. 179) — 1st and 2nd enhanced 80%/60% months | `2023-01-01` – `2026-12-31` | `in-force` | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2022-12-29;197 |
| S4 | Parlamento Italiano — *Legge 30 dicembre 2024, n. 207* (*Legge di Bilancio 2025*, GU n. 305 del 31-12-2024 SO n. 43/L), Art. 1, cc. 217–218 — 2nd month permanently 80% & 3rd month 80% within child's 6th year | `2025-01-01` – `2026-12-31` | `in-force` | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2024-12-30;207 |
| S5 | Parlamento Italiano — *Legge 30 dicembre 2025, n. 199* (*Legge di Bilancio 2026*, GU n. 301 del 30-12-2025 SO n. 42), Art. 1 c. 219 (**12 → 14 years** age limit for employees) & Art. 1 c. 3 (2nd IRPEF bracket `> €28,000` to `≤ €50,000` cut from 35% to **33%**) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.gazzettaufficiale.it/eli/id/2025/12/30/25G00212/sg |
| S6 | INPS — *Circolare INPS n. 95 del 26 maggio 2025* (§ 3 dual birth-date OR mandatory-leave-end-date 80% cohort criterion, non-transferable 3m scope, single-parent eligibility, employee-only restriction) | `2025-05-26` – `2026-12-31` | `in-force` | https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/05/Circolare_numero_95_del_26-05-2025.pdf |
| S7 | INPS — *Messaggio INPS n. 251 del 26 gennaio 2026* (14-year age limit effective `2026-01-01` for *lavoratori dipendenti*; 12y *Gestione Separata*, 1y *autonomi*) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/01/Messaggio_numero_251_del_26-01-2026.pdf |
| S8 | INPS — *Circolare INPS n. 47 del 21 aprile 2026* (2026 provisional annual *trattamento minimo* = **`€7,954.05`**, `2.5 ×` threshold = **`€19,885.13`**) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/04/Circolare_numero_47_del_21-04-2026.pdf |
| S9 | INPS — *Circolare INPS n. 130 del 23 dicembre 2026* (§§ 1, 4 full calendar month consumes 1 statutory month & pays all eligible days e.g. 31d in Jan; fractional 30d = 1m; weekends/holidays inside annual/sick leave between parental blocks are NOT counted as parental leave) | `2026-12-23` – `2026-12-31` | `in-force` | https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/12/Circolare_numero_130_del_23-12-2026.pdf |
| S10 | Agenzia delle Entrate & TUIR (D.P.R. 917/1986 Art. 6 c. 2 & Art. 11) — IRPEF 2026 statutory brackets (`23%` ≤ €28,000; `33%` > €28,000 to ≤ €50,000; `43%` > €50,000) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2026 — Lavoratori Dipendenti, Biological Birth Scope)

| Parameter | 2026 Statutory Value | Statutory Basis |
|---|---|---|
| **Child Age Limit (Ordinary Leave — Employees)** | Up to **14th birthday** (`childAgeYears ∈ {0..13}`; extended from 12 eff. `2026-01-01`) | S1 (Art. 32), S5 (Art. 1 c. 219), S7 |
| **Child Age Limit (Enhanced 80% Rate)** | Strictly up to **6th birthday** (`childAgeYears ∈ {0..5}`) | S1 (Art. 34 c. 1), S4, S6 |
| **Individual Max — Mother (Couple)** | **6 statutory months** | S1 (Art. 32 c. 1 lett. a) |
| **Individual Max — Father (Couple)** | **6 statutory months**, elevated to **7 statutory months** if taking **≥ 3 statutory months** | S1 (Art. 32 c. 1 lett. b & c. 2) |
| **Combined Max — Couple** | **10 statutory months**, elevated to **11 statutory months** if Father takes **≥ 3 statutory months** | S1 (Art. 32 c. 1 & c. 2) |
| **Individual Max — Single Parent (*Genitore Solo*, incl. sole custody)** | **11 statutory months** | S1 (Art. 32 c. 1 lett. c), S2 |
| **Unconditional Indemnified Cap** | **9 statutory months**: Couple = `3m` Mother (non-transferable) + `3m` Father (non-transferable) + `3m` shared; Single Parent = `9m` | S1 (Art. 34 c. 1), S2 |
| **Dual 80% Cohort Criterion (`max(birthCohort, mandatoryLeaveCohort)`)** | `post_2024` (born `≥ 2025-01-01` OR mandatory leave ended `> 2024-12-31`): **3m @ 80%** · `year_2024`: **2m @ 80%** · `year_2023`: **1m @ 80%** · `pre_2023`: **0m @ 80%** (minus `priorUsed80Months`; couple 80% capped within each parent's own non-transferable 3m) | S3, S4, S6 (§ 3) |
| **2026 *Trattamento Minimo* & Low-Income Gate (Months 10–11 & Father's 7th Month)** | Provisional annual *trattamento minimo* = **`€7,954.05`** (`795405n` cents); strict **`< €19,885.13`** (`1988513n` cents = `2.5 ×`) → **30%**, else **0% (unpaid)** | S1 (Art. 34 c. 3), S8 |
| **RMGG Base & Divisors** | Previous-month gross **excluding** 13th/14th month accruals (**Art. 34 c. 1** excludes Art. 23 c. 2). Supports **Direct Daily RMGG** or **Monthly Gross ÷ Divisor** (`30` standard *impiegati*, or actual paid/worked days `22..31`, e.g., `26` for specific *operaio* payslips) | S1 (Art. 23 cc. 4–5, Art. 34 c. 1) |
| **Employee INPS Contributions on Indemnity** | **`0%`** (exempt; covered by *contribuzione figurativa*, Art. 35) | S1 (Art. 35) |
| **IRPEF 2026 Statutory Brackets** | `23%` (`≤ €28,000`) · **`33%`** (`> €28,000` to `≤ €50,000`) · `43%` (`> €50,000`) *(plus `0%` no-tax-area illustrative option, not a 4th statutory bracket)* | S5 (Art. 1 c. 3), S10 |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Rounding

All monetary arithmetic uses **exact `BigInt` integer euro cents** (`€1.00 = 100n`; zero IEEE-754 floats). Half-up cent rounding (`roundHalfUpCents(num, den) = (num * 2n + den) / (den * 2n)`) is an explicit model convention.

1. **Cohort & Age Consistency Validation (`S6 § 3`, `S7`)**:
   - Require `0 <= childAgeYears <= 13`.
   - Enforce exact 2026 biological birth-cohort lower & upper age bounds: `birthCohort === 'post_2024'` → `0 <= childAgeYears <= 1`; `year_2024` → `1 <= childAgeYears <= 2`; `year_2023` → `2 <= childAgeYears <= 3`; `pre_2023` → `3 <= childAgeYears <= 13`.
   - Base cohort 80% months: `base80Months = max(cohortMonths(birthCohort), cohortMonths(mandatoryLeaveCohort))` (`post_2024 → 3`, `year_2024 → 2`, `year_2023 → 1`, `pre_2023 → 0`, `none → 0`).
   - Require `0 <= priorUsed80Months <= base80Months`.
   - `remaining80Months = (childAgeYears < 6) ? (base80Months - priorUsed80Months) : 0`.
2. **Statutory Months vs Actual Indemnifiable Days Validation (`S9 §§ 1, 4`)**:
   - In `single` mode: require `fatherMonths === 0`, `fatherPaidDays === 0`, and `priorUsed80Months + motherMonths <= 11`.
   - In `couple` mode: `fatherBonusUnlocked = (fatherMonths >= 3)`; require `0 <= motherMonths <= 6`, `0 <= fatherMonths <= (fatherBonusUnlocked ? 7 : 6)`, and `priorUsed80Months + motherMonths + fatherMonths <= (fatherBonusUnlocked ? 11 : 10)`.
   - For each parent: if `months === 0`, require `paidDays === 0`; if `months > 0`, require `(months - 1) * 28 + 1 <= paidDays <= months * 31`.
3. **RMGG Rational Representation (`S1 Art. 23 cc. 4–5 & Art. 34 c. 1`)**:
   - If `rmggInputMode === 'monthly_divisor'`: `rmggNum = monthlyGrossCents`, `rmggDen = BigInt(divisor)` (`divisor ∈ {22..31}`, default `30`).
   - If `rmggInputMode === 'direct_daily'`: `rmggNum = directRmggCents`, `rmggDen = 1n`.
   - Display daily RMGG: `rmggDailyCents = roundHalfUpCents(rmggNum, rmggDen)`.
4. **Tier Allocation (Statutory Months)**:
   - **Step A — Unconditional Indemnified Months (`remainingUncondPool = max(0, 9 - priorUsed80Months)`)**:
     - `single`: `mUncond = min(motherMonths, remainingUncondPool)`, `mBeyond = max(0, motherMonths - mUncond)`.
     - `couple`: `mOwn = min(motherMonths, 3)`, `fOwn = min(fatherMonths, 3)`; `mExcess = max(0, motherMonths - 3)`, `fExcess = max(0, fatherMonths - 3)`. `priority80` (`'mother' | 'father' | 'higher_salary'`, comparing exact rational RMGG `mNum * fDen >= fNum * mDen` for `'higher_salary'`) explicitly orders **both** the couple's shared 80% quota **and** the couple's shared 3 months within the 9-month unconditional pool (capped combined by `remainingUncondPool`). `mBeyond = motherMonths - mUncond`, `fBeyond = fatherMonths - fUncond`. (Automatically routes Father's 7th month when Mother took 0 into `fBeyond = 1`!)
   - **Step B — Enhanced 80% Months (P1-02 Non-Transferable Cap)**:
     - `single`: `m80 = min(mUncond, remaining80Months)`, `m30Uncond = mUncond - m80`.
     - `couple`: Each parent's 80% months are capped by their **own non-transferable 3 months** (`mOwn`, `fOwn`) AND the shared `remaining80Months` pool, allocated in `priority80` order:
       - First-priority parent gets `min(firstOwn, remaining80Months)`; second-priority parent gets `min(secondOwn, remaining80Months - first80)`.
       - `m30Uncond = mUncond - m80`, `f30Uncond = fUncond - f80`.
   - **Step C — Low-Income Gate (`< 1988513n` cents = `€19,885.13`, Art. 34 c. 3)**:
     - For each parent with `beyond > 0`: if `annualIncomeCents < 1988513n`, `m30Low = beyond, mUnpaid = 0`; else `m30Low = 0, mUnpaid = beyond`.
5. **Exact Tier Gross, Cross-Tier Equal-Month Approximation, Indicative IRPEF & Full-Salary Gap**:
   - For each parent with `totalMonths > 0` (when a single multi-month block spans both 80% and 30% tiers, proportional day splitting across tiers is an **equal-month-length approximation**; actual calendar-month lengths e.g. Feb 28d vs Mar 31d may vary by ±1–3 days and are explicitly disclosed in the UI):
     - `gross80Cents = roundHalfUpCents(rmggNum * BigInt(paidDays) * BigInt(m80) * 80n, rmggDen * BigInt(totalMonths) * 100n)`
     - `gross30UncondCents = roundHalfUpCents(rmggNum * BigInt(paidDays) * BigInt(m30Uncond) * 30n, rmggDen * BigInt(totalMonths) * 100n)`
     - `gross30LowCents = roundHalfUpCents(rmggNum * BigInt(paidDays) * BigInt(m30Low) * 30n, rmggDen * BigInt(totalMonths) * 100n)`
     - `totalGrossCents = gross80Cents + gross30UncondCents + gross30LowCents`
     - `fullSalaryEquivCents = roundHalfUpCents(rmggNum * BigInt(paidDays), rmggDen)`
     - `grossGapCents = fullSalaryEquivCents - totalGrossCents`
     - `employeeInpsCents = 0n`
     - `estIrpefCents = roundHalfUpCents(totalGrossCents * BigInt(irpefPct), 100n)`
     - `estNetCents = totalGrossCents - estIrpefCents`

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Scope**: Biological birth, private- and public-sector *lavoratori dipendenti* with active employment (*in costanza di rapporto di lavoro*). *Genitore solo* includes sole-custody orders (Art. 32 c. 1 lett. c).
- **Split-Leave Continuity (`S9 Circ. 130/2026`)**: Weekends/holidays between consecutive parental blocks without actual return to work count as continuous parental leave, EXCEPT weekends/holidays falling entirely inside intervening annual leave (*ferie*) or sick leave (*malattia*), which are NOT counted as parental leave.
- **Explicit Exclusions**: Adoption/foster (`14y`/`6y` from family entry capped at age 18), *Gestione Separata*, *lavoratori autonomi*, domestic workers (*lavoratori domestici*), homeworkers (*lavoratori a domicilio*), suspended contracts, Art. 33 disability *prolungamento*, hourly leave, CCNL/public-sector top-ups, regional/municipal IRPEF surtaxes, and full-year CU Art. 13 TUIR tax credits.

---

## 4. Independent Ground-Truth Spot Checks（8 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (2026 Circolare 130/2026 Full 31-Day January Month @ 80% — `€1,984.00`, NOT `€1,920.00`!)**: `familyMode = couple`, `birthCohort = post_2024`, `mandatoryLeaveCohort = post_2024`, `childAgeYears = 1`, `rmggInputMode = monthly_divisor`, `motherMonthlyGross = €2,400.00`, `motherDivisor = 30` (`RMGG = €80.00/d`), `motherMonths = 1`, **`motherPaidDays = 31`** (Jan 1–31 full calendar month), `fatherMonths = 0`, `motherIrpefPct = 23` → Consumes `1` statutory month while paying all `31` days: Gross 80% = `31 × €80.00 × 80%` = **`€1,984.00`** (NOT `30 × €64 = €1,920.00`!); Full-Salary Equiv = `€2,480.00` (Gap `€496.00`); Employee INPS = `€0.00`; Est. IRPEF (23%) = **`€456.32`**; Est. Net = **`€1,527.68`**.
2. **Case 2 (2026 Couple 9 Indemnified Months — Mother 6m/180d + Father 3m/90d, Bonus Papà Unlocks 11m Cap, New 2026 33% IRPEF)**: `familyMode = couple`, `birthCohort = post_2024`, `mandatoryLeaveCohort = post_2024`, `childAgeYears = 1`, `priority80 = mother`, `rmggInputMode = monthly_divisor`; Mother `€3,000.00 / 30 = €100.00/d`, `6m`, `180d`, `33%` IRPEF; Father `€2,700.00 / 30 = €90.00/d`, `3m`, `90d`, `33%` IRPEF → Mother gets `3m` @ 80% (`€7,200.00`) + `3m` @ 30% (`€2,700.00`) = **`€9,900.00`** gross (Est. IRPEF 33% `€3,267.00`, Est. Net `€6,633.00`); Father gets `0m` @ 80% (couple 3m quota used by Mother) + `3m` @ 30% = **`€2,430.00`** gross (Est. IRPEF 33% `€801.90`, Est. Net `€1,628.10`); Combined = **`€12,330.00`** gross, **`€4,068.90`** est. IRPEF, **`€8,261.10`** est. net.
3. **Case 3 (2026 14-Year Extension Cliff — Child Age 13, `pre_2023` Cohort, 0 Months @ 80%)**: `familyMode = couple`, `birthCohort = pre_2023`, `mandatoryLeaveCohort = pre_2023`, `childAgeYears = 13` (eligible under L. 199/2025 14-year limit; `>= 6` → `0m` @ 80%), `motherMonthlyGross = €2,100.00 / 30 = €70.00/d`, `motherMonths = 2`, `motherPaidDays = 60`, `fatherMonths = 0`, `motherIrpefPct = 23` → `0m` @ 80% + `2m` @ 30% = `60 × €70.00 × 30%` = **`€1,260.00`** gross; Est. IRPEF (23%) = **`€289.80`**; Est. Net = **`€970.20`**.
4. **Case 4 (Single Parent / Genitore Solo — Full 11 Months / 330d, Low Income `€19,885.12 < €19,885.13` → Months 10–11 Paid at 30%)**: `familyMode = single`, `birthCohort = post_2024`, `mandatoryLeaveCohort = post_2024`, `childAgeYears = 1`, `motherMonthlyGross = €1,500.00 / 30 = €50.00/d`, `motherMonths = 11`, `motherPaidDays = 330`, `motherAnnualIncome = €19,885.12` (`< €19,885.13` per INPS Circ. 47/2026), `motherIrpefPct = 23` → `3m` @ 80% (`€3,600.00`) + `6m` @ 30% unconditional (`€2,700.00`) + `2m` @ 30% low-income (`€900.00`) = **`€7,200.00`** gross; Est. IRPEF (23%) = **`€1,656.00`**; Est. Net = **`€5,544.00`**.
5. **Case 5 (Low-Income Cliff Boundary — Exact `€19,885.13` Fails Strict `<` Inequality → Months 10–11 Unpaid `€0.00`)**: Same as Case 4 except `motherAnnualIncome = €19,885.13` (`>= €19,885.13`) → `3m` @ 80% (`€3,600.00`) + `6m` @ 30% (`€2,700.00`) + `2m` @ 0% (`€0.00`) = **`€6,300.00`** gross (`-€900.00` vs Case 4); Est. IRPEF (23%) = **`€1,449.00`**; Est. Net = **`€4,851.00`**.
6. **Case 6 (Father's 7th Individual Month Gate — Mother Takes 0m, Father Takes 7m/210d Above Threshold → 7th Month Unpaid `€0.00`!)**: `familyMode = couple`, `birthCohort = post_2024`, `mandatoryLeaveCohort = post_2024`, `childAgeYears = 1`, `motherMonths = 0`, `fatherMonths = 7`, `fatherPaidDays = 210`, `fatherMonthlyGross = €2,700.00 / 30 = €90.00/d`, `fatherAnnualIncome = €35,100.00` (`>= €19,885.13`), `fatherIrpefPct = 33` → Father gets `3m` own @ 80% (`€6,480.00`) + `3m` shared @ 30% (`€2,430.00`) + `1m` (7th month) @ **0%** (`€0.00`, because Mother's 3m are non-transferable!) = **`€8,910.00`** gross; Est. IRPEF (33%) = **`€2,940.30`**; Est. Net = **`€5,969.70`**. (If `fatherAnnualIncome = €18,000.00 < €19,885.13`, 7th month pays 30% = `€810.00`, raising gross to **`€9,720.00`**!)
7. **Case 7 (Dual Cohort Criterion + Prior Used 80% Months — Born in `2024` (`year_2024`), Mandatory Leave Ended in `2025` (`post_2024`), `priorUsed80Months = 1`)**: `familyMode = single`, `birthCohort = year_2024` (`2m`), `mandatoryLeaveCohort = post_2024` (`3m` → higher cohort = `3m`!), `priorUsed80Months = 1` (`remaining80Months = 2m`), `childAgeYears = 2 (< 6)`, `motherMonthlyGross = €2,400.00 / 30 = €80.00/d`, `motherMonths = 3`, `motherPaidDays = 90`, `motherIrpefPct = 23` → `2m` @ 80% (`€3,840.00`) + `1m` @ 30% (`€720.00`) = **`€4,560.00`** gross; Est. IRPEF (23%) = **`€1,048.80`**; Est. Net = **`€3,511.20`**.
8. **Case 8 (Custom Divisor `26` for Specific Operaio Payslip + Direct Daily RMGG Mode)**: (a) `rmggInputMode = monthly_divisor`, `motherMonthlyGross = €1,950.00`, `motherDivisor = 26` (`RMGG = €75.00/d`), `motherMonths = 1`, `motherPaidDays = 13`, `birthCohort = post_2024`, `childAgeYears = 1`, `motherIrpefPct = 23` → Gross 80% = `13 × €75.00 × 80%` = **`€780.00`** (Est. IRPEF `€179.40`, Est. Net `€600.60`); (b) `rmggInputMode = direct_daily`, `motherDirectRmgg = €95.50/d`, `motherMonths = 1`, `motherPaidDays = 30`, `motherIrpefPct = 33` → Gross 80% = `30 × €95.50 × 80%` = **`€2,292.00`** (Est. IRPEF `€756.36`, Est. Net `€1,535.64`).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Codex R1 audit (`82/100`) hardening: P0-01 cross-tier equal-month-length disclosure, P1-01 lower+upper birth-cohort age bounds (`pre_2023 >= 3`), P1-02 deduct `priorUsed80Months` from statutory month caps & 9m unconditional pool, P1-03 min paid days `(months-1)*28+1`, P1-04 `priority80` coupling disclosure, P1-05 preserve `optInGen` on subsequent quota failure | `implementation-bug` | S1, S6, S9 | Hardened `descriptor.json`, `calc.js`, `app.js`, `locales.js`, `index.html`, and `tools/verify.mjs` |
