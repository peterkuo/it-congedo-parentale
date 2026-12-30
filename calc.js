'use strict';

// Single-source-of-truth adapter delegating all Italy 2026 Congedo parentale INPS
// (L. 199/2025 14-year age extension & 33% IRPEF, Circ. 95/2025 3m @ 80% dual cohort,
// Circ. 130/2026 separate statutory months vs actual paid days, Art. 23 RMGG direct/custom divisor,
// Circ. 47/2026 €19,885.13 low-income gate) exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const ItCongedoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const IT_2026 = DESCRIPTOR.params.it2026;

const LAW_META = Object.freeze({
  region: 'IT',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('it-IT', {
      timeZone: LAW_META.timeZone || 'Europe/Rome',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const TRATTAMENTO_MINIMO_2026_CENTS = Number(IT_2026.trattamentoMinimoCents); // 795405 (€7,954.05)
const LOW_INCOME_THRESHOLD_2026_CENTS = Number(IT_2026.lowIncomeThresholdCents); // 1988513 (€19,885.13)
const MAX_MONTHLY_GROSS_CENTS = Number(IT_2026.maxMonthlyGrossCents); // 5000000 (€50,000.00/mo)
const MAX_DIRECT_RMGG_CENTS = Number(IT_2026.maxDirectRmggCents); // 200000 (€2,000.00/day)
const MAX_ANNUAL_INCOME_CENTS = Number(IT_2026.maxAnnualIncomeCents); // 50000000 (€500,000.00/yr)

const VALID_FAMILY_MODES = Object.freeze(['couple', 'single']);
const VALID_BIRTH_COHORTS = Object.freeze(['post_2024', 'year_2024', 'year_2023', 'pre_2023']);
const VALID_MANDATORY_COHORTS = Object.freeze(['post_2024', 'year_2024', 'year_2023', 'pre_2023', 'none']);
const VALID_PRIORITIES = Object.freeze(['mother', 'father', 'higher_salary']);
const VALID_RMGG_MODES = Object.freeze(['monthly_divisor', 'direct_daily']);
const VALID_IRPEF_RATES = Object.freeze(['0', '23', '33', '43']);

const DEFAULT_EVAL_DATE = '2026-06-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'familyMode',
  'childAgeYears',
  'birthCohort',
  'mandatoryLeaveCohort',
  'priorUsed80Months',
  'priority80',
  'rmggInputMode',
  'motherMonthlyGrossCents',
  'motherDivisor',
  'motherDirectRmggCents',
  'motherMonths',
  'motherPaidDays',
  'motherAnnualIncomeCents',
  'motherIrpefPct',
  'fatherMonthlyGrossCents',
  'fatherDivisor',
  'fatherDirectRmggCents',
  'fatherMonths',
  'fatherPaidDays',
  'fatherAnnualIncomeCents',
  'fatherIrpefPct'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'childAgeYears',
  'priorUsed80Months',
  'motherMonthlyGrossEur',
  'motherDivisor',
  'motherDirectRmggEur',
  'motherMonths',
  'motherPaidDays',
  'motherAnnualIncomeEur',
  'fatherMonthlyGrossEur',
  'fatherDivisor',
  'fatherDirectRmggEur',
  'fatherMonths',
  'fatherPaidDays',
  'fatherAnnualIncomeEur'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'motherMonthlyGrossEur',
  'motherDirectRmggEur',
  'motherAnnualIncomeEur',
  'fatherMonthlyGrossEur',
  'fatherDirectRmggEur',
  'fatherAnnualIncomeEur',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'fm', 'ca', 'bc', 'mc', 'pu', 'pr', 'rm',
  'mg', 'md', 'mr', 'mm', 'mp', 'mi', 'mt',
  'fg', 'fd', 'fr', 'fmo', 'fp', 'fi', 'ft'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  familyMode: 'couple',
  childAgeYears: 1,
  birthCohort: 'post_2024',
  mandatoryLeaveCohort: 'post_2024',
  priorUsed80Months: 0,
  priority80: 'mother',
  rmggInputMode: 'monthly_divisor',
  motherMonthlyGrossCents: 240000,
  motherDivisor: 30,
  motherDirectRmggCents: 8000,
  motherMonths: 1,
  motherPaidDays: 31,
  motherAnnualIncomeCents: 3120000,
  motherIrpefPct: '23',
  fatherMonthlyGrossCents: 270000,
  fatherDivisor: 30,
  fatherDirectRmggCents: 9000,
  fatherMonths: 0,
  fatherPaidDays: 0,
  fatherAnnualIncomeCents: 3510000,
  fatherIrpefPct: '33'
});

const SCENARIO_PRESETS = Object.freeze({
  jan31Month80: DEFAULT_STATE,
  couple9m33: Object.freeze({
    ...DEFAULT_STATE,
    motherMonthlyGrossCents: 300000,
    motherDirectRmggCents: 10000,
    motherMonths: 6,
    motherPaidDays: 180,
    motherAnnualIncomeCents: 3900000,
    motherIrpefPct: '33',
    fatherMonthlyGrossCents: 270000,
    fatherDirectRmggCents: 9000,
    fatherMonths: 3,
    fatherPaidDays: 90,
    fatherAnnualIncomeCents: 3510000,
    fatherIrpefPct: '33'
  }),
  single11mLowIncome: Object.freeze({
    ...DEFAULT_STATE,
    familyMode: 'single',
    motherMonthlyGrossCents: 150000,
    motherDirectRmggCents: 5000,
    motherMonths: 11,
    motherPaidDays: 330,
    motherAnnualIncomeCents: 1800000,
    motherIrpefPct: '23',
    fatherMonths: 0,
    fatherPaidDays: 0
  }),
  childAge13Extension: Object.freeze({
    ...DEFAULT_STATE,
    childAgeYears: 13,
    birthCohort: 'pre_2023',
    mandatoryLeaveCohort: 'pre_2023',
    motherMonthlyGrossCents: 210000,
    motherDirectRmggCents: 7000,
    motherMonths: 2,
    motherPaidDays: 60,
    motherAnnualIncomeCents: 2730000,
    motherIrpefPct: '23',
    fatherMonths: 0,
    fatherPaidDays: 0
  })
});

function cohortToMonths(cohort) {
  if (cohort === 'post_2024') return 3;
  if (cohort === 'year_2024') return 2;
  if (cohort === 'year_2023') return 1;
  return 0;
}

function fmtEurCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: '€',
    symbolPosition: 'prefix',
    space: '',
    signed: false
  });
}

function fmtSignedEurCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: '€',
    symbolPosition: 'prefix',
    space: '',
    signed: true
  });
}

function fmtEur(major) {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtEurCents(minor);
}

function fmtSignedEur(major) {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtSignedEurCents(minor);
}

function formatCentsForInput(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function parseEurCentsStrict(raw, { min = 0, max = MAX_ANNUAL_INCOME_CENTS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(raw, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = 0, max = 341 } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const m = { ...DEFAULT_STATE, ...input };
  if (!VALID_FAMILY_MODES.includes(m.familyMode)) throw new RangeError(`Invalid familyMode: ${m.familyMode}`);
  if (!VALID_BIRTH_COHORTS.includes(m.birthCohort)) throw new RangeError(`Invalid birthCohort: ${m.birthCohort}`);
  if (!VALID_MANDATORY_COHORTS.includes(m.mandatoryLeaveCohort)) throw new RangeError(`Invalid mandatoryLeaveCohort: ${m.mandatoryLeaveCohort}`);
  if (!VALID_PRIORITIES.includes(m.priority80)) throw new RangeError(`Invalid priority80: ${m.priority80}`);
  if (!VALID_RMGG_MODES.includes(m.rmggInputMode)) throw new RangeError(`Invalid rmggInputMode: ${m.rmggInputMode}`);
  if (!VALID_IRPEF_RATES.includes(m.motherIrpefPct)) throw new RangeError(`Invalid motherIrpefPct: ${m.motherIrpefPct}`);
  if (!VALID_IRPEF_RATES.includes(m.fatherIrpefPct)) throw new RangeError(`Invalid fatherIrpefPct: ${m.fatherIrpefPct}`);

  assertSafeIntInRange(m.childAgeYears, 0, 13, 'childAgeYears');
  assertSafeIntInRange(m.priorUsed80Months, 0, 3, 'priorUsed80Months');
  assertSafeIntInRange(m.motherMonthlyGrossCents, 0, MAX_MONTHLY_GROSS_CENTS, 'motherMonthlyGrossCents');
  assertSafeIntInRange(m.motherDivisor, 22, 31, 'motherDivisor');
  assertSafeIntInRange(m.motherDirectRmggCents, 0, MAX_DIRECT_RMGG_CENTS, 'motherDirectRmggCents');
  assertSafeIntInRange(m.motherMonths, 0, 11, 'motherMonths');
  assertSafeIntInRange(m.motherPaidDays, 0, 341, 'motherPaidDays');
  assertSafeIntInRange(m.motherAnnualIncomeCents, 0, MAX_ANNUAL_INCOME_CENTS, 'motherAnnualIncomeCents');
  assertSafeIntInRange(m.fatherMonthlyGrossCents, 0, MAX_MONTHLY_GROSS_CENTS, 'fatherMonthlyGrossCents');
  assertSafeIntInRange(m.fatherDivisor, 22, 31, 'fatherDivisor');
  assertSafeIntInRange(m.fatherDirectRmggCents, 0, MAX_DIRECT_RMGG_CENTS, 'fatherDirectRmggCents');
  assertSafeIntInRange(m.fatherMonths, 0, 7, 'fatherMonths');
  assertSafeIntInRange(m.fatherPaidDays, 0, 217, 'fatherPaidDays');
  assertSafeIntInRange(m.fatherAnnualIncomeCents, 0, MAX_ANNUAL_INCOME_CENTS, 'fatherAnnualIncomeCents');

  return Object.freeze({
    familyMode: m.familyMode,
    childAgeYears: m.childAgeYears,
    birthCohort: m.birthCohort,
    mandatoryLeaveCohort: m.mandatoryLeaveCohort,
    priorUsed80Months: m.priorUsed80Months,
    priority80: m.priority80,
    rmggInputMode: m.rmggInputMode,
    motherMonthlyGrossCents: m.motherMonthlyGrossCents,
    motherDivisor: m.motherDivisor,
    motherDirectRmggCents: m.motherDirectRmggCents,
    motherMonths: m.motherMonths,
    motherPaidDays: m.motherPaidDays,
    motherAnnualIncomeCents: m.motherAnnualIncomeCents,
    motherIrpefPct: m.motherIrpefPct,
    fatherMonthlyGrossCents: m.fatherMonthlyGrossCents,
    fatherDivisor: m.fatherDivisor,
    fatherDirectRmggCents: m.fatherDirectRmggCents,
    fatherMonths: m.fatherMonths,
    fatherPaidDays: m.fatherPaidDays,
    fatherAnnualIncomeCents: m.fatherAnnualIncomeCents,
    fatherIrpefPct: m.fatherIrpefPct
  });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `fm=${encodeURIComponent(s.familyMode)}`,
    `ca=${encodeURIComponent(String(s.childAgeYears))}`,
    `bc=${encodeURIComponent(s.birthCohort)}`,
    `mc=${encodeURIComponent(s.mandatoryLeaveCohort)}`,
    `pu=${encodeURIComponent(String(s.priorUsed80Months))}`,
    `pr=${encodeURIComponent(s.priority80)}`,
    `rm=${encodeURIComponent(s.rmggInputMode)}`,
    `mg=${encodeURIComponent(formatCentsForInput(s.motherMonthlyGrossCents))}`,
    `md=${encodeURIComponent(String(s.motherDivisor))}`,
    `mr=${encodeURIComponent(formatCentsForInput(s.motherDirectRmggCents))}`,
    `mm=${encodeURIComponent(String(s.motherMonths))}`,
    `mp=${encodeURIComponent(String(s.motherPaidDays))}`,
    `mi=${encodeURIComponent(formatCentsForInput(s.motherAnnualIncomeCents))}`,
    `mt=${encodeURIComponent(s.motherIrpefPct)}`,
    `fg=${encodeURIComponent(formatCentsForInput(s.fatherMonthlyGrossCents))}`,
    `fd=${encodeURIComponent(String(s.fatherDivisor))}`,
    `fr=${encodeURIComponent(formatCentsForInput(s.fatherDirectRmggCents))}`,
    `fmo=${encodeURIComponent(String(s.fatherMonths))}`,
    `fp=${encodeURIComponent(String(s.fatherPaidDays))}`,
    `fi=${encodeURIComponent(formatCentsForInput(s.fatherAnnualIncomeCents))}`,
    `ft=${encodeURIComponent(s.fatherIrpefPct)}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') return { status: 'empty', state: null, reason: null };
  if (parsed.status !== 'valid') return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };

  const p = parsed.params;
  const has = k => Object.prototype.hasOwnProperty.call(p, k);
  const next = { ...DEFAULT_STATE };

  if (has('fm')) { if (!VALID_FAMILY_MODES.includes(p.fm)) return { status: 'invalid', state: null, reason: 'invalid-familyMode' }; next.familyMode = p.fm; }
  if (has('bc')) { if (!VALID_BIRTH_COHORTS.includes(p.bc)) return { status: 'invalid', state: null, reason: 'invalid-birthCohort' }; next.birthCohort = p.bc; }
  if (has('mc')) { if (!VALID_MANDATORY_COHORTS.includes(p.mc)) return { status: 'invalid', state: null, reason: 'invalid-mandatoryLeaveCohort' }; next.mandatoryLeaveCohort = p.mc; }
  if (has('pr')) { if (!VALID_PRIORITIES.includes(p.pr)) return { status: 'invalid', state: null, reason: 'invalid-priority80' }; next.priority80 = p.pr; }
  if (has('rm')) { if (!VALID_RMGG_MODES.includes(p.rm)) return { status: 'invalid', state: null, reason: 'invalid-rmggInputMode' }; next.rmggInputMode = p.rm; }
  if (has('mt')) { if (!VALID_IRPEF_RATES.includes(p.mt)) return { status: 'invalid', state: null, reason: 'invalid-motherIrpefPct' }; next.motherIrpefPct = p.mt; }
  if (has('ft')) { if (!VALID_IRPEF_RATES.includes(p.ft)) return { status: 'invalid', state: null, reason: 'invalid-fatherIrpefPct' }; next.fatherIrpefPct = p.ft; }

  const intSpecs = [
    ['ca', 'childAgeYears', 0, 13],
    ['pu', 'priorUsed80Months', 0, 3],
    ['md', 'motherDivisor', 22, 31],
    ['mm', 'motherMonths', 0, 11],
    ['mp', 'motherPaidDays', 0, 341],
    ['fd', 'fatherDivisor', 22, 31],
    ['fmo', 'fatherMonths', 0, 7],
    ['fp', 'fatherPaidDays', 0, 217]
  ];
  for (const [hk, sk, min, max] of intSpecs) {
    if (has(hk)) {
      const v = parseIntStrict(p[hk], { min, max });
      if (v === null) return { status: 'invalid', state: null, reason: `invalid-${sk}` };
      next[sk] = v;
    }
  }
  const moneySpecs = [
    ['mg', 'motherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS],
    ['mr', 'motherDirectRmggCents', MAX_DIRECT_RMGG_CENTS],
    ['mi', 'motherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS],
    ['fg', 'fatherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS],
    ['fr', 'fatherDirectRmggCents', MAX_DIRECT_RMGG_CENTS],
    ['fi', 'fatherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS]
  ];
  for (const [hk, sk, max] of moneySpecs) {
    if (has(hk)) {
      const v = parseEurCentsStrict(p[hk], { min: 0, max });
      if (v === null) return { status: 'invalid', state: null, reason: `invalid-${sk}` };
      next[sk] = v;
    }
  }

  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function failResult(errorField, reason) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    errorField: errorField || null,
    reason: reason || 'invalid-input'
  });
}

function resolveMoneyField(rawInput, eurKey, centsKey, maxCents, defaultCents) {
  const has = k => Object.prototype.hasOwnProperty.call(rawInput, k);
  if (has(eurKey) && has(centsKey)) {
    return { ok: false, field: eurKey, reason: `conflicting-${eurKey}-fields` };
  }
  if (has(centsKey)) {
    const v = rawInput[centsKey];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxCents) {
      return { ok: false, field: centsKey, reason: `invalid-${centsKey}` };
    }
    return { ok: true, str: formatCentsForInput(v), cents: v };
  }
  if (has(eurKey)) {
    const v = rawInput[eurKey];
    if (typeof v === 'string') {
      const parsed = parseEurCentsStrict(v, { min: 0, max: maxCents });
      if (parsed === null) return { ok: false, field: eurKey, reason: `invalid-${eurKey}` };
      return { ok: true, str: v, cents: parsed };
    }
    if (typeof v === 'number' && Number.isFinite(v)) {
      const minor = CK.roundMajorNumberToMinorBigInt(v, 2, 'HALF_UP');
      if (minor < 0n || minor > BigInt(maxCents)) {
        return { ok: false, field: eurKey, reason: `out-of-range-${eurKey}` };
      }
      return { ok: true, str: formatCentsForInput(minor), cents: Number(minor) };
    }
    return { ok: false, field: eurKey, reason: `invalid-${eurKey}` };
  }
  return { ok: true, str: formatCentsForInput(defaultCents), cents: defaultCents };
}

function resolveIntField(rawInput, key, min, max, defaultVal) {
  if (!Object.prototype.hasOwnProperty.call(rawInput, key)) {
    return { ok: true, str: String(defaultVal), num: defaultVal };
  }
  const v = rawInput[key];
  const parsed = parseIntStrict(v, { min, max });
  if (parsed === null) return { ok: false, field: key, reason: `invalid-${key}` };
  return { ok: true, str: String(parsed), num: parsed };
}

function computeItCongedo(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(null, err.message);
  }

  const has = k => Object.prototype.hasOwnProperty.call(rawInput, k);
  const dateRes = CK.resolveEvaluationDateStrict(rawInput.evaluationDate, options.evaluationDate, DEFAULT_EVAL_DATE);
  if (!dateRes.ok) return failResult('evaluationDate', dateRes.reason);
  const parsedDate = CK.parseStrictIsoDate(dateRes.date);
  if (parsedDate.status !== 'ok') return failResult('evaluationDate', 'invalid-evaluation-date');
  const isoDate = parsedDate.value.iso;
  if (isoDate < '2026-01-01' || isoDate >= '2027-01-01') {
    return failResult('evaluationDate', 'out-of-2026-window');
  }

  const familyMode = has('familyMode') ? rawInput.familyMode : DEFAULT_STATE.familyMode;
  if (!VALID_FAMILY_MODES.includes(familyMode)) return failResult('familyMode', 'invalid-familyMode');
  const birthCohort = has('birthCohort') ? rawInput.birthCohort : DEFAULT_STATE.birthCohort;
  if (!VALID_BIRTH_COHORTS.includes(birthCohort)) return failResult('birthCohort', 'invalid-birthCohort');
  const mandatoryLeaveCohort = has('mandatoryLeaveCohort') ? rawInput.mandatoryLeaveCohort : DEFAULT_STATE.mandatoryLeaveCohort;
  if (!VALID_MANDATORY_COHORTS.includes(mandatoryLeaveCohort)) return failResult('mandatoryLeaveCohort', 'invalid-mandatoryLeaveCohort');
  const priority80 = has('priority80') ? rawInput.priority80 : DEFAULT_STATE.priority80;
  if (!VALID_PRIORITIES.includes(priority80)) return failResult('priority80', 'invalid-priority80');
  const rmggInputMode = has('rmggInputMode') ? rawInput.rmggInputMode : DEFAULT_STATE.rmggInputMode;
  if (!VALID_RMGG_MODES.includes(rmggInputMode)) return failResult('rmggInputMode', 'invalid-rmggInputMode');
  const motherIrpefPct = has('motherIrpefPct') ? rawInput.motherIrpefPct : DEFAULT_STATE.motherIrpefPct;
  if (!VALID_IRPEF_RATES.includes(motherIrpefPct)) return failResult('motherIrpefPct', 'invalid-motherIrpefPct');
  const fatherIrpefPct = has('fatherIrpefPct') ? rawInput.fatherIrpefPct : DEFAULT_STATE.fatherIrpefPct;
  if (!VALID_IRPEF_RATES.includes(fatherIrpefPct)) return failResult('fatherIrpefPct', 'invalid-fatherIrpefPct');

  const ca = resolveIntField(rawInput, 'childAgeYears', 0, 13, DEFAULT_STATE.childAgeYears);
  if (!ca.ok) return failResult(ca.field, ca.reason);
  const pu = resolveIntField(rawInput, 'priorUsed80Months', 0, 3, DEFAULT_STATE.priorUsed80Months);
  if (!pu.ok) return failResult(pu.field, pu.reason);
  const md = resolveIntField(rawInput, 'motherDivisor', 22, 31, DEFAULT_STATE.motherDivisor);
  if (!md.ok) return failResult(md.field, md.reason);
  const mm = resolveIntField(rawInput, 'motherMonths', 0, 11, DEFAULT_STATE.motherMonths);
  if (!mm.ok) return failResult(mm.field, mm.reason);
  const mp = resolveIntField(rawInput, 'motherPaidDays', 0, 341, DEFAULT_STATE.motherPaidDays);
  if (!mp.ok) return failResult(mp.field, mp.reason);
  const fd = resolveIntField(rawInput, 'fatherDivisor', 22, 31, DEFAULT_STATE.fatherDivisor);
  if (!fd.ok) return failResult(fd.field, fd.reason);
  const fmo = resolveIntField(rawInput, 'fatherMonths', 0, 7, DEFAULT_STATE.fatherMonths);
  if (!fmo.ok) return failResult(fmo.field, fmo.reason);
  const fp = resolveIntField(rawInput, 'fatherPaidDays', 0, 217, DEFAULT_STATE.fatherPaidDays);
  if (!fp.ok) return failResult(fp.field, fp.reason);

  const mg = resolveMoneyField(rawInput, 'motherMonthlyGrossEur', 'motherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS, DEFAULT_STATE.motherMonthlyGrossCents);
  if (!mg.ok) return failResult(mg.field, mg.reason);
  const mr = resolveMoneyField(rawInput, 'motherDirectRmggEur', 'motherDirectRmggCents', MAX_DIRECT_RMGG_CENTS, DEFAULT_STATE.motherDirectRmggCents);
  if (!mr.ok) return failResult(mr.field, mr.reason);
  const mi = resolveMoneyField(rawInput, 'motherAnnualIncomeEur', 'motherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS, DEFAULT_STATE.motherAnnualIncomeCents);
  if (!mi.ok) return failResult(mi.field, mi.reason);
  const fg = resolveMoneyField(rawInput, 'fatherMonthlyGrossEur', 'fatherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS, DEFAULT_STATE.fatherMonthlyGrossCents);
  if (!fg.ok) return failResult(fg.field, fg.reason);
  const fr = resolveMoneyField(rawInput, 'fatherDirectRmggEur', 'fatherDirectRmggCents', MAX_DIRECT_RMGG_CENTS, DEFAULT_STATE.fatherDirectRmggCents);
  if (!fr.ok) return failResult(fr.field, fr.reason);
  const fi = resolveMoneyField(rawInput, 'fatherAnnualIncomeEur', 'fatherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS, DEFAULT_STATE.fatherAnnualIncomeCents);
  if (!fi.ok) return failResult(fi.field, fi.reason);

  // Cross-field contradiction guards mirroring descriptor.json identically (zero silent clamping!)
  if ((birthCohort === 'post_2024' && ca.num > 1) ||
      (birthCohort === 'year_2024' && (ca.num < 1 || ca.num > 2)) ||
      (birthCohort === 'year_2023' && (ca.num < 2 || ca.num > 3)) ||
      (birthCohort === 'pre_2023' && ca.num < 3)) {
    return failResult('childAgeYears', 'birth-age-conflict');
  }
  const base80 = Math.max(cohortToMonths(birthCohort), cohortToMonths(mandatoryLeaveCohort));
  if (pu.num > base80) {
    return failResult('priorUsed80Months', 'prior-used-exceeds-cohort');
  }
  if (familyMode === 'single' && (fmo.num > 0 || fp.num > 0)) {
    return failResult('fatherMonths', 'single-father-nonzero');
  }
  if ((familyMode === 'couple' && mm.num > 6) || (familyMode === 'single' && (pu.num + mm.num) > 11)) {
    return failResult('motherMonths', 'mother-cap-exceeded');
  }
  const fatherMax = fmo.num >= 3 ? 7 : 6;
  if (fmo.num > fatherMax) {
    return failResult('fatherMonths', 'father-cap-exceeded');
  }
  const coupleMax = fmo.num >= 3 ? 11 : 10;
  if (familyMode === 'couple' && (pu.num + mm.num + fmo.num) > coupleMax) {
    return failResult('motherMonths', 'couple-cap-exceeded');
  }
  const mMinDays = mm.num > 0 ? (mm.num - 1) * 28 + 1 : 0;
  if ((mm.num === 0 && mp.num !== 0) || (mm.num > 0 && (mp.num < mMinDays || mp.num > mm.num * 31))) {
    return failResult('motherPaidDays', 'mother-days-mismatch');
  }
  const fMinDays = fmo.num > 0 ? (fmo.num - 1) * 28 + 1 : 0;
  if ((fmo.num === 0 && fp.num !== 0) || (fmo.num > 0 && (fp.num < fMinDays || fp.num > fmo.num * 31))) {
    return failResult('fatherPaidDays', 'father-days-mismatch');
  }

  const engineInput = {
    familyMode,
    childAgeYears: ca.str,
    birthCohort,
    mandatoryLeaveCohort,
    priorUsed80Months: pu.str,
    priority80,
    rmggInputMode,
    motherMonthlyGrossEur: mg.str,
    motherDivisor: md.str,
    motherDirectRmggEur: mr.str,
    motherMonths: mm.str,
    motherPaidDays: mp.str,
    motherAnnualIncomeEur: mi.str,
    motherIrpefPct,
    fatherMonthlyGrossEur: fg.str,
    fatherDivisor: fd.str,
    fatherDirectRmggEur: fr.str,
    fatherMonths: fmo.str,
    fatherPaidDays: fp.str,
    fatherAnnualIncomeEur: fi.str,
    fatherIrpefPct
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: isoDate });
  if (!res.actionsAllowed) {
    return failResult(res.errorField, res.reason);
  }

  const out = res.snapshot.outputs;
  const toNum = v => {
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    throw new TypeError(`Expected BigInt or finite number output, got ${typeof v}: ${String(v)}`);
  };

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    errorField: null,
    reason: null,
    ruleSetId: res.ruleSetId,
    evaluationDate: isoDate,
    familyMode,
    childAgeYears: ca.num,
    birthCohort,
    mandatoryLeaveCohort,
    priorUsed80Months: pu.num,
    priority80,
    rmggInputMode,
    base80Months: toNum(out.base80Months),
    remaining80Months: toNum(out.remaining80Months),
    fatherBonusUnlocked: Boolean(out.fatherBonusUnlocked),
    motherRmggDailyCents: toNum(out.motherRmggDailyCents),
    fatherRmggDailyCents: toNum(out.fatherRmggDailyCents),
    mother80Months: toNum(out.mother80Months),
    mother30UncondMonths: toNum(out.mother30UncondMonths),
    mother30LowMonths: toNum(out.mother30LowMonths),
    motherUnpaidMonths: toNum(out.motherUnpaidMonths),
    father80Months: toNum(out.father80Months),
    father30UncondMonths: toNum(out.father30UncondMonths),
    father30LowMonths: toNum(out.father30LowMonths),
    fatherUnpaidMonths: toNum(out.fatherUnpaidMonths),
    motherLowIncomeEligible: Boolean(out.motherLowIncomeEligible),
    fatherLowIncomeEligible: Boolean(out.fatherLowIncomeEligible),
    motherGross80Cents: toNum(out.motherGross80Cents),
    motherGross30UncondCents: toNum(out.motherGross30UncondCents),
    motherGross30LowCents: toNum(out.motherGross30LowCents),
    motherGross30TotalCents: toNum(out.motherGross30TotalCents),
    motherTotalGrossCents: toNum(out.motherTotalGrossCents),
    motherFullSalaryEquivCents: toNum(out.motherFullSalaryEquivCents),
    motherGrossGapCents: toNum(out.motherGrossGapCents),
    motherEstIrpefCents: toNum(out.motherEstIrpefCents),
    motherEstNetCents: toNum(out.motherEstNetCents),
    fatherGross80Cents: toNum(out.fatherGross80Cents),
    fatherGross30UncondCents: toNum(out.fatherGross30UncondCents),
    fatherGross30LowCents: toNum(out.fatherGross30LowCents),
    fatherGross30TotalCents: toNum(out.fatherGross30TotalCents),
    fatherTotalGrossCents: toNum(out.fatherTotalGrossCents),
    fatherFullSalaryEquivCents: toNum(out.fatherFullSalaryEquivCents),
    fatherGrossGapCents: toNum(out.fatherGrossGapCents),
    fatherEstIrpefCents: toNum(out.fatherEstIrpefCents),
    fatherEstNetCents: toNum(out.fatherEstNetCents),
    totalStatutoryMonths: toNum(out.totalStatutoryMonths),
    totalPaidDays: toNum(out.totalPaidDays),
    total80Months: toNum(out.total80Months),
    total30UncondMonths: toNum(out.total30UncondMonths),
    total30LowMonths: toNum(out.total30LowMonths),
    totalUnpaidMonths: toNum(out.totalUnpaidMonths),
    totalGross80Cents: toNum(out.totalGross80Cents),
    totalGross30Cents: toNum(out.totalGross30Cents),
    totalGrossIndemnityCents: toNum(out.totalGrossIndemnityCents),
    totalFullSalaryEquivCents: toNum(out.totalFullSalaryEquivCents),
    totalGrossGapCents: toNum(out.totalGrossGapCents),
    totalEstIrpefCents: toNum(out.totalEstIrpefCents),
    totalEstNetCents: toNum(out.totalEstNetCents),
    employeeInpsCents: toNum(out.employeeInpsCents),
    snapshot: res.snapshot
  });
}

function evaluateRuntimeWithDrafts(stateInput = {}, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateInput, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(null, err.message);
  }

  let norm;
  try {
    norm = normalizeStateRuntime(stateInput);
  } catch (err) {
    return failResult(null, err.message);
  }

  const has = k => Object.prototype.hasOwnProperty.call(drafts, k);
  const ci = {
    familyMode: norm.familyMode,
    childAgeYears: has('childAgeYears') ? drafts.childAgeYears : norm.childAgeYears,
    birthCohort: norm.birthCohort,
    mandatoryLeaveCohort: norm.mandatoryLeaveCohort,
    priorUsed80Months: has('priorUsed80Months') ? drafts.priorUsed80Months : norm.priorUsed80Months,
    priority80: norm.priority80,
    rmggInputMode: norm.rmggInputMode,
    motherDivisor: has('motherDivisor') ? drafts.motherDivisor : norm.motherDivisor,
    motherMonths: has('motherMonths') ? drafts.motherMonths : norm.motherMonths,
    motherPaidDays: has('motherPaidDays') ? drafts.motherPaidDays : norm.motherPaidDays,
    motherIrpefPct: norm.motherIrpefPct,
    fatherDivisor: has('fatherDivisor') ? drafts.fatherDivisor : norm.fatherDivisor,
    fatherMonths: has('fatherMonths') ? drafts.fatherMonths : norm.fatherMonths,
    fatherPaidDays: has('fatherPaidDays') ? drafts.fatherPaidDays : norm.fatherPaidDays,
    fatherIrpefPct: norm.fatherIrpefPct
  };

  if (has('motherMonthlyGrossEur')) ci.motherMonthlyGrossEur = drafts.motherMonthlyGrossEur;
  else ci.motherMonthlyGrossCents = norm.motherMonthlyGrossCents;

  if (has('motherDirectRmggEur')) ci.motherDirectRmggEur = drafts.motherDirectRmggEur;
  else ci.motherDirectRmggCents = norm.motherDirectRmggCents;

  if (has('motherAnnualIncomeEur')) ci.motherAnnualIncomeEur = drafts.motherAnnualIncomeEur;
  else ci.motherAnnualIncomeCents = norm.motherAnnualIncomeCents;

  if (has('fatherMonthlyGrossEur')) ci.fatherMonthlyGrossEur = drafts.fatherMonthlyGrossEur;
  else ci.fatherMonthlyGrossCents = norm.fatherMonthlyGrossCents;

  if (has('fatherDirectRmggEur')) ci.fatherDirectRmggEur = drafts.fatherDirectRmggEur;
  else ci.fatherDirectRmggCents = norm.fatherDirectRmggCents;

  if (has('fatherAnnualIncomeEur')) ci.fatherAnnualIncomeEur = drafts.fatherAnnualIncomeEur;
  else ci.fatherAnnualIncomeCents = norm.fatherAnnualIncomeCents;

  return computeItCongedo(ci, options);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  TRATTAMENTO_MINIMO_2026_CENTS,
  LOW_INCOME_THRESHOLD_2026_CENTS,
  MAX_MONTHLY_GROSS_CENTS,
  MAX_DIRECT_RMGG_CENTS,
  MAX_ANNUAL_INCOME_CENTS,
  VALID_FAMILY_MODES,
  VALID_BIRTH_COHORTS,
  VALID_MANDATORY_COHORTS,
  VALID_PRIORITIES,
  VALID_RMGG_MODES,
  VALID_IRPEF_RATES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeItCongedo,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ItCongedoCalc;
}
