'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ItCongedoCalc !== 'undefined' ? ItCongedoCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('ItCongedoCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'it-congedo-parentale.storageOptIn';
  const OPTIN_GEN_KEY = 'it-congedo-parentale.storageOptInGen';
  const STORAGE_V2_KEY = 'it-congedo-parentale.state.v2';
  const STORAGE_V1_KEY = 'it-congedo-parentale.state.v1';
  const STORAGE_MIRROR_KEY = 'it-congedo-parentale.state.v2.mirror';
  const LANG_KEY = 'it-congedo-parentale.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'bar80Val', 'bar30Val', 'barNetVal', 'barGapVal',
    'netOut', 'netSub',
    'rmggOut', 'rmggSub',
    'monthsOut', 'monthsSub',
    'quotaOut', 'quotaSub',
    'motherRowOut', 'fatherRowOut', 'cohortRowOut', 'lowIncomeRowOut',
    'traceRuleVal'
  ]);

  // Strict v1.1.0 schema using `options: [...]` for all enum fields
  const stateSchema = CK.createStrictStateSchema({
    familyMode: { type: 'enum', options: [...VALID_FAMILY_MODES], default: DEFAULT_STATE.familyMode },
    childAgeYears: { type: 'int', min: 0, max: 13, default: DEFAULT_STATE.childAgeYears },
    birthCohort: { type: 'enum', options: [...VALID_BIRTH_COHORTS], default: DEFAULT_STATE.birthCohort },
    mandatoryLeaveCohort: { type: 'enum', options: [...VALID_MANDATORY_COHORTS], default: DEFAULT_STATE.mandatoryLeaveCohort },
    priorUsed80Months: { type: 'int', min: 0, max: 3, default: DEFAULT_STATE.priorUsed80Months },
    priority80: { type: 'enum', options: [...VALID_PRIORITIES], default: DEFAULT_STATE.priority80 },
    rmggInputMode: { type: 'enum', options: [...VALID_RMGG_MODES], default: DEFAULT_STATE.rmggInputMode },
    motherMonthlyGrossCents: { type: 'int', min: 0, max: MAX_MONTHLY_GROSS_CENTS, default: DEFAULT_STATE.motherMonthlyGrossCents, v2String: true },
    motherDivisor: { type: 'int', min: 22, max: 31, default: DEFAULT_STATE.motherDivisor },
    motherDirectRmggCents: { type: 'int', min: 0, max: MAX_DIRECT_RMGG_CENTS, default: DEFAULT_STATE.motherDirectRmggCents, v2String: true },
    motherMonths: { type: 'int', min: 0, max: 11, default: DEFAULT_STATE.motherMonths },
    motherPaidDays: { type: 'int', min: 0, max: 341, default: DEFAULT_STATE.motherPaidDays },
    motherAnnualIncomeCents: { type: 'int', min: 0, max: MAX_ANNUAL_INCOME_CENTS, default: DEFAULT_STATE.motherAnnualIncomeCents, v2String: true },
    motherIrpefPct: { type: 'enum', options: [...VALID_IRPEF_RATES], default: DEFAULT_STATE.motherIrpefPct },
    fatherMonthlyGrossCents: { type: 'int', min: 0, max: MAX_MONTHLY_GROSS_CENTS, default: DEFAULT_STATE.fatherMonthlyGrossCents, v2String: true },
    fatherDivisor: { type: 'int', min: 22, max: 31, default: DEFAULT_STATE.fatherDivisor },
    fatherDirectRmggCents: { type: 'int', min: 0, max: MAX_DIRECT_RMGG_CENTS, default: DEFAULT_STATE.fatherDirectRmggCents, v2String: true },
    fatherMonths: { type: 'int', min: 0, max: 7, default: DEFAULT_STATE.fatherMonths },
    fatherPaidDays: { type: 'int', min: 0, max: 217, default: DEFAULT_STATE.fatherPaidDays },
    fatherAnnualIncomeCents: { type: 'int', min: 0, max: MAX_ANNUAL_INCOME_CENTS, default: DEFAULT_STATE.fatherAnnualIncomeCents, v2String: true },
    fatherIrpefPct: { type: 'enum', options: [...VALID_IRPEF_RATES], default: DEFAULT_STATE.fatherIrpefPct }
  });

  let currentLang = typeof detectLanguage === 'function' ? detectLanguage() : 'it-IT';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages['it-IT'])) || {};
    return dict[key] ?? key;
  }

  function applyLanguageToDom() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = 'ltr';
    document.title = t('appTitle');
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.dataset.text;
      if (k) node.textContent = t(k);
    }
    if (el('language')) el('language').value = currentLang;
    if (el('langToggleBtn')) el('langToggleBtn').textContent = currentLang === 'it-IT' ? 'EN' : 'IT';
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return `gen-${Date.now()}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Non-reusable generation-fenced storage adapter: checks live OPTIN_KEY === '1' && OPTIN_GEN_KEY === ctrlGen right before EVERY write
  function createGatedAdapter(ctrlGen) {
    return {
      isLive() {
        if (!ctrlGen) return false;
        try {
          return localStorage.getItem(OPTIN_KEY) === '1' && localStorage.getItem(OPTIN_GEN_KEY) === ctrlGen;
        } catch {
          return false;
        }
      },
      writeItem(key, value) {
        if (!this.isLive()) return { ok: false, reason: 'revoked' };
        try {
          localStorage.setItem(key, String(value));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota', err };
        }
      }
    };
  }

  // NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    try {
      for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  // 4-stage atomic rollback guarded by liveGen === nextGen || liveGen === null (preserves .state.v2.lock)
  function rollbackInitialOptIn(nextGen) {
    let liveGen = null;
    try { liveGen = localStorage.getItem(OPTIN_GEN_KEY); } catch { liveGen = null; }
    if (liveGen === nextGen || liveGen === null) {
      for (const k of [LANG_KEY, STORAGE_V2_KEY, OPTIN_KEY, OPTIN_GEN_KEY]) {
        try { localStorage.removeItem(k); } catch { /* ignore */ }
      }
    }
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Returns { ok, reason: null | 'skipped' | 'revoked' | 'quota' }
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) {
      return { ok: true, reason: 'skipped' };
    }
    const adapter = createGatedAdapter(optInGen);
    const wState = adapter.writeItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
    if (!wState.ok) {
      if (wState.reason === 'revoked') {
        handleCrossTabRevoke();
        showToast(t('toastSaveRevoked'));
        return { ok: false, reason: 'revoked' };
      }
      // P1-05: Keep optInGen intact on subsequent quota failure so Clear Saved still recognizes ownership and deletes all 4 keys!
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveQuota'));
      return { ok: false, reason: 'quota' };
    }
    const wLang = adapter.writeItem(LANG_KEY, currentLang);
    if (!wLang.ok) {
      if (wLang.reason === 'revoked') {
        handleCrossTabRevoke();
        showToast(t('toastSaveRevoked'));
        return { ok: false, reason: 'revoked' };
      }
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveQuota'));
      return { ok: false, reason: 'quota' };
    }
    return { ok: true, reason: null };
  }

  function loadInitialStorageAndHash() {
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        const storedGen = localStorage.getItem(OPTIN_GEN_KEY);
        optInGen = storedGen || null;
        const storedLang = localStorage.getItem(LANG_KEY);
        if (storedLang && typeof matchLanguage === 'function') {
          const matched = matchLanguage(storedLang);
          if (matched) currentLang = matched;
        }
        const raw = localStorage.getItem(STORAGE_V2_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (stateSchema.isValidV2(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeItCongedo(candidate).ok) {
              state = candidate;
            } else {
              storageCorruptError = true;
              corruptSeenGen = storedGen;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = storedGen;
            updateStorageBanner('corrupt');
          }
        }
      }
    } catch {
      storageCorruptError = true;
      try { corruptSeenGen = localStorage.getItem(OPTIN_GEN_KEY); } catch { corruptSeenGen = null; }
      updateStorageBanner('corrupt');
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['jan31Month80', 'presetJan31Btn'],
    ['couple9m33', 'presetCouple9mBtn'],
    ['single11mLowIncome', 'presetSingle11mBtn'],
    ['childAge13Extension', 'presetAge13Btn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('familyModeIn', state.familyMode);
    setSel('birthCohortIn', state.birthCohort);
    setSel('mandatoryLeaveCohortIn', state.mandatoryLeaveCohort);
    setSel('priority80In', state.priority80);
    setSel('rmggInputModeIn', state.rmggInputMode);
    setSel('motherIrpefPctIn', state.motherIrpefPct);
    setSel('fatherIrpefPctIn', state.fatherIrpefPct);

    const syncMoney = (domId, draftKey, valCents) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(valCents);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncInt('childAgeYearsIn', 'childAgeYears', state.childAgeYears);
    syncInt('priorUsed80MonthsIn', 'priorUsed80Months', state.priorUsed80Months);
    syncMoney('motherMonthlyGrossIn', 'motherMonthlyGrossEur', state.motherMonthlyGrossCents);
    syncInt('motherDivisorIn', 'motherDivisor', state.motherDivisor);
    syncMoney('motherDirectRmggIn', 'motherDirectRmggEur', state.motherDirectRmggCents);
    syncInt('motherMonthsIn', 'motherMonths', state.motherMonths);
    syncInt('motherPaidDaysIn', 'motherPaidDays', state.motherPaidDays);
    syncMoney('motherAnnualIncomeIn', 'motherAnnualIncomeEur', state.motherAnnualIncomeCents);
    syncMoney('fatherMonthlyGrossIn', 'fatherMonthlyGrossEur', state.fatherMonthlyGrossCents);
    syncInt('fatherDivisorIn', 'fatherDivisor', state.fatherDivisor);
    syncMoney('fatherDirectRmggIn', 'fatherDirectRmggEur', state.fatherDirectRmggCents);
    syncInt('fatherMonthsIn', 'fatherMonths', state.fatherMonths);
    syncInt('fatherPaidDaysIn', 'fatherPaidDays', state.fatherPaidDays);
    syncMoney('fatherAnnualIncomeIn', 'fatherAnnualIncomeEur', state.fatherAnnualIncomeCents);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['bar80Fill', 'bar30Fill', 'barNetFill', 'barGapFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'birth-age-conflict': return t('errBirthAgeConflict');
      case 'prior-used-exceeds-cohort': return t('errPriorUsedExceedsCohort');
      case 'single-father-nonzero': return t('errSingleFatherNonZero');
      case 'mother-cap-exceeded': return t('errMotherCapExceeded');
      case 'father-cap-exceeded': return t('errFatherCapExceeded');
      case 'couple-cap-exceeded': return t('errCoupleCapExceeded');
      case 'mother-days-mismatch': return t('errMotherDaysMismatch');
      case 'father-days-mismatch': return t('errFatherDaysMismatch');
      case 'out-of-2026-window': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();
    syncUndoButtons();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    lastValidResult = res;
    if (el('validationMsg')) {
      el('validationMsg').textContent = '';
      el('validationMsg').hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.snapshot.ruleSetId} · ${res.familyMode}`;

    const pill = el('statusPill');
    const notice = el('policyNotice');
    const isIt = currentLang === 'it-IT';
    const motherCrossTier = res.mother80Months > 0 && (res.mother30UncondMonths + res.mother30LowMonths) > 0;
    const fatherCrossTier = res.father80Months > 0 && (res.father30UncondMonths + res.father30LowMonths) > 0;
    const hasCrossTier = motherCrossTier || fatherCrossTier;
    const crossTierNote = hasCrossTier
      ? (isIt
        ? 'Ripartizione giorni tra fascia 80% e 30% stimata a mesi di uguale durata (i mesi reali di 28–31 gg possono variare di ±1–3 giorni).'
        : 'Cross-tier 80%/30% day split uses an equal-month-length approximation (actual 28–31d calendar months may vary by ±1–3 days).')
      : '';

    const notices = [];
    if (res.totalUnpaidMonths > 0) {
      pill.textContent = t('statusMixedUnpaid');
      pill.dataset.status = 'warn';
      notices.push(isIt
        ? `Inclusi ${res.totalUnpaidMonths} mesi allo 0% (oltre i 9m indennizzati o 7° mese padre con reddito ≥ €19,885.13).`
        : `Includes ${res.totalUnpaidMonths} unpaid month(s) at 0% (beyond 9 indemnified months or father 7th month with income ≥ €19,885.13).`);
    } else if (res.total80Months > 0) {
      pill.textContent = t('statusEnhanced');
      pill.dataset.status = 'ok';
    } else {
      pill.textContent = t('statusStandard30');
      pill.dataset.status = 'info';
      notices.push(isIt
        ? (res.childAgeYears >= 6
          ? `Figlio di ${res.childAgeYears} anni (estensione 14 anni L. 199/2025): l’80% si applica solo entro i 6 anni; i mesi indennizzati spettano al 30%.`
          : 'Nessun mese all’80% residuo per questa coorte/utilizzo pregresso; mesi indennizzati al 30%.')
        : (res.childAgeYears >= 6
          ? `Child age ${res.childAgeYears} (L. 199/2025 14-year window): 80% applies only under age 6; indemnified months pay 30%.`
          : 'No remaining 80% months for this cohort/prior usage; indemnified months pay 30%.'));
    }
    if (crossTierNote) notices.push(crossTierNote);
    if (notice) {
      notice.textContent = notices.join(' ');
      notice.hidden = notices.length === 0;
    }

    el('heroTotalOut').textContent = fmtEurCents(res.totalGrossIndemnityCents);
    el('heroSubOut').textContent = isIt
      ? `Netto stim. ${fmtEurCents(res.totalEstNetCents)} (−${fmtEurCents(res.totalEstIrpefCents)} IRPEF) · €0.00 INPS dip.`
      : `Est. net ${fmtEurCents(res.totalEstNetCents)} (−${fmtEurCents(res.totalEstIrpefCents)} IRPEF) · €0.00 emp. INPS`;

    const maxBar = Math.max(res.totalFullSalaryEquivCents, res.totalGrossIndemnityCents, 1);
    const pct = v => (maxBar > 0 ? `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%` : '0%');
    el('bar80Val').textContent = fmtEurCents(res.totalGross80Cents);
    el('bar30Val').textContent = fmtEurCents(res.totalGross30Cents);
    el('barNetVal').textContent = fmtEurCents(res.totalEstNetCents);
    el('barGapVal').textContent = fmtEurCents(res.totalGrossGapCents);
    el('bar80Fill').style.width = pct(res.totalGross80Cents);
    el('bar30Fill').style.width = pct(res.totalGross30Cents);
    el('barNetFill').style.width = pct(res.totalEstNetCents);
    el('barGapFill').style.width = pct(res.totalGrossGapCents);

    el('netOut').textContent = fmtEurCents(res.totalEstNetCents);
    el('netSub').textContent = isIt
      ? `−${fmtEurCents(res.totalEstIrpefCents)} IRPEF · €0.00 INPS (figurativa)`
      : `−${fmtEurCents(res.totalEstIrpefCents)} IRPEF · €0.00 INPS (credited)`;

    const m80Day = CK.divRoundBigInt(BigInt(res.motherRmggDailyCents) * 80n, 100n, 'HALF_UP');
    const m30Day = CK.divRoundBigInt(BigInt(res.motherRmggDailyCents) * 30n, 100n, 'HALF_UP');
    el('rmggOut').textContent = state.familyMode === 'couple' && state.fatherMonths > 0
      ? `${fmtEurCents(res.motherRmggDailyCents)} / ${fmtEurCents(res.fatherRmggDailyCents)}`
      : `${fmtEurCents(res.motherRmggDailyCents)}/${isIt ? 'g' : 'd'}`;
    el('rmggSub').textContent = `80%: ${fmtEurCents(m80Day)} · 30%: ${fmtEurCents(m30Day)}`;

    el('monthsOut').textContent = isIt
      ? `${res.totalStatutoryMonths}m · ${res.totalPaidDays} gg`
      : `${res.totalStatutoryMonths}m · ${res.totalPaidDays} d`;
    el('monthsSub').textContent = `${res.total80Months}m 80% · ${res.total30UncondMonths + res.total30LowMonths}m 30% · ${res.totalUnpaidMonths}m 0%`;

    const maxCoupleMonths = res.familyMode === 'single' ? 11 : (res.fatherBonusUnlocked ? 11 : 10);
    const postPlan80Left = Math.max(0, res.remaining80Months - res.total80Months);
    el('quotaOut').textContent = isIt
      ? `${res.remaining80Months}m → ${postPlan80Left}m residui (${res.total80Months}m nel piano)`
      : `${res.remaining80Months}m → ${postPlan80Left}m left (${res.total80Months}m planned)`;
    el('quotaSub').textContent = isIt
      ? `Tetto: ${maxCoupleMonths}m (${res.priorUsed80Months}m pregressi)${res.fatherBonusUnlocked ? ' · bonus papà' : ''}`
      : `Cap: ${maxCoupleMonths}m (${res.priorUsed80Months}m prior)${res.fatherBonusUnlocked ? ' · father bonus' : ''}`;

    el('motherRowOut').textContent = `${state.motherMonths}m (${state.motherPaidDays}${isIt ? 'g' : 'd'}) → ${fmtEurCents(res.motherTotalGrossCents)} (${res.mother80Months}m 80% · ${res.mother30UncondMonths + res.mother30LowMonths}m 30%)`;
    el('fatherRowOut').textContent = state.familyMode === 'single'
      ? (isIt ? 'N/A (Genitore solo)' : 'N/A (Single parent)')
      : `${state.fatherMonths}m (${state.fatherPaidDays}${isIt ? 'g' : 'd'}) → ${fmtEurCents(res.fatherTotalGrossCents)} (${res.father80Months}m 80% · ${res.father30UncondMonths + res.father30LowMonths}m 30%)`;
    el('cohortRowOut').textContent = isIt
      ? `Base ${res.base80Months}m → ${res.remaining80Months}m disp. · figlio ${res.childAgeYears} anni`
      : `Base ${res.base80Months}m → ${res.remaining80Months}m left · child age ${res.childAgeYears}`;
    el('lowIncomeRowOut').textContent = `< €19,885.13 (2.5× €7,954.05 · Circ. 47/2026)`;

    return { ok: true, actionsAllowed: true, snapshot: res.snapshot, result: res };
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    return [
      `Congedo Parentale INPS 2026 (${r.snapshot.ruleSetId}, ${r.familyMode})`,
      `Child Age: ${r.childAgeYears} | 80% Quota: ${r.remaining80Months}m remaining (base ${r.base80Months}m, prior used ${r.priorUsed80Months}m)`,
      `Statutory Months & Paid Days: ${r.totalStatutoryMonths}m / ${r.totalPaidDays}d (${r.total80Months}m @ 80%, ${r.total30UncondMonths + r.total30LowMonths}m @ 30%, ${r.totalUnpaidMonths}m @ 0%)`,
      `Mother/Single Daily RMGG: ${fmtEurCents(r.motherRmggDailyCents)} | Gross: ${fmtEurCents(r.motherTotalGrossCents)} | Est. Net: ${fmtEurCents(r.motherEstNetCents)}`,
      `Father Daily RMGG: ${fmtEurCents(r.fatherRmggDailyCents)} | Gross: ${fmtEurCents(r.fatherTotalGrossCents)} | Est. Net: ${fmtEurCents(r.fatherEstNetCents)}`,
      `Total Gross INPS Indemnity: ${fmtEurCents(r.totalGrossIndemnityCents)} (80%: ${fmtEurCents(r.totalGross80Cents)} · 30%: ${fmtEurCents(r.totalGross30Cents)})`,
      `Employee INPS: €0.00 (contribuzione figurativa) | Est. IRPEF: ${fmtEurCents(r.totalEstIrpefCents)}`,
      `Total Estimated Net Indemnity: ${fmtEurCents(r.totalEstNetCents)} | Gross Pay Gap: ${fmtEurCents(r.totalGrossGapCents)}`
    ].join('\n');
  }

  // Clean share URL: strips BOTH search AND hash!
  function buildCleanUrl() {
    if (!/^https?:$/.test(location.protocol)) return '';
    try {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    } catch {
      return `${location.origin}${location.pathname}`;
    }
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback below */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Family Mode' }, { kind: 'text', value: r.familyMode }, { kind: 'text', value: 'mode' }],
      [{ kind: 'text', value: 'Mother Daily RMGG' }, { kind: 'validated-number', minor: BigInt(r.motherRmggDailyCents), digits: 2 }, { kind: 'text', value: 'EUR/day' }],
      [{ kind: 'text', value: 'Father Daily RMGG' }, { kind: 'validated-number', minor: BigInt(r.fatherRmggDailyCents), digits: 2 }, { kind: 'text', value: 'EUR/day' }],
      [{ kind: 'text', value: 'Total 80% Gross Indemnity' }, { kind: 'validated-number', minor: BigInt(r.totalGross80Cents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Total 30% Gross Indemnity' }, { kind: 'validated-number', minor: BigInt(r.totalGross30Cents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Total Gross INPS Indemnity' }, { kind: 'validated-number', minor: BigInt(r.totalGrossIndemnityCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Employee INPS Contributions' }, { kind: 'validated-number', minor: 0n, digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Estimated IRPEF (2026 Marginal)' }, { kind: 'validated-number', minor: BigInt(r.totalEstIrpefCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Estimated Net Indemnity' }, { kind: 'validated-number', minor: BigInt(r.totalEstNetCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Full-Salary Equivalent' }, { kind: 'validated-number', minor: BigInt(r.totalFullSalaryEquivCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Gross Pay Gap' }, { kind: 'validated-number', minor: BigInt(r.totalGrossGapCents), digits: 2 }, { kind: 'text', value: 'EUR' }]
    ];
    const csvText = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it-congedo-parentale-${r.snapshot.ruleSetId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  function commitStatePatch(patch, mergeKey = null) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey });
    const out = render();
    if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
  }

  function wireMoneyInput(domId, draftKey, stateKey, maxCents) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseEurCentsStrict(raw, { min: 0, max: maxCents });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(state[stateKey]);
      }
    });
  }

  function wireIntInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseIntStrict(raw, { min, max });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(state[stateKey]);
      }
    });
  }

  function setLanguage(nextLang) {
    const matched = typeof matchLanguage === 'function' ? matchLanguage(nextLang) : null;
    if (!matched || matched === currentLang) return;
    currentLang = matched;
    applyLanguageToDom();
    render();
    // 0 localStorage writes before opt-in! Only persist if opted-in!
    if (storageOptIn && optInGen && !storageCorruptError) {
      saveStateIfOptIn();
    }
  }

  function wireEvents() {
    // Select toggles NEVER auto-mutate user numeric inputs!
    el('familyModeIn')?.addEventListener('change', e => commitStatePatch({ familyMode: e.target.value }, 'familyMode'));
    el('birthCohortIn')?.addEventListener('change', e => commitStatePatch({ birthCohort: e.target.value }, 'birthCohort'));
    el('mandatoryLeaveCohortIn')?.addEventListener('change', e => commitStatePatch({ mandatoryLeaveCohort: e.target.value }, 'mandatoryLeaveCohort'));
    el('priority80In')?.addEventListener('change', e => commitStatePatch({ priority80: e.target.value }, 'priority80'));
    el('rmggInputModeIn')?.addEventListener('change', e => commitStatePatch({ rmggInputMode: e.target.value }, 'rmggInputMode'));
    el('motherIrpefPctIn')?.addEventListener('change', e => commitStatePatch({ motherIrpefPct: e.target.value }, 'motherIrpefPct'));
    el('fatherIrpefPctIn')?.addEventListener('change', e => commitStatePatch({ fatherIrpefPct: e.target.value }, 'fatherIrpefPct'));

    wireIntInput('childAgeYearsIn', 'childAgeYears', 'childAgeYears', 0, 13);
    wireIntInput('priorUsed80MonthsIn', 'priorUsed80Months', 'priorUsed80Months', 0, 3);
    wireMoneyInput('motherMonthlyGrossIn', 'motherMonthlyGrossEur', 'motherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS);
    wireIntInput('motherDivisorIn', 'motherDivisor', 'motherDivisor', 22, 31);
    wireMoneyInput('motherDirectRmggIn', 'motherDirectRmggEur', 'motherDirectRmggCents', MAX_DIRECT_RMGG_CENTS);
    wireIntInput('motherMonthsIn', 'motherMonths', 'motherMonths', 0, 11);
    wireIntInput('motherPaidDaysIn', 'motherPaidDays', 'motherPaidDays', 0, 341);
    wireMoneyInput('motherAnnualIncomeIn', 'motherAnnualIncomeEur', 'motherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS);
    wireMoneyInput('fatherMonthlyGrossIn', 'fatherMonthlyGrossEur', 'fatherMonthlyGrossCents', MAX_MONTHLY_GROSS_CENTS);
    wireIntInput('fatherDivisorIn', 'fatherDivisor', 'fatherDivisor', 22, 31);
    wireMoneyInput('fatherDirectRmggIn', 'fatherDirectRmggEur', 'fatherDirectRmggCents', MAX_DIRECT_RMGG_CENTS);
    wireIntInput('fatherMonthsIn', 'fatherMonths', 'fatherMonths', 0, 7);
    wireIntInput('fatherPaidDaysIn', 'fatherPaidDays', 'fatherPaidDays', 0, 217);
    wireMoneyInput('fatherAnnualIncomeIn', 'fatherAnnualIncomeEur', 'fatherAnnualIncomeCents', MAX_ANNUAL_INCOME_CENTS);

    el('language')?.addEventListener('change', e => setLanguage(e.target.value));
    el('langToggleBtn')?.addEventListener('click', () => setLanguage(currentLang === 'it-IT' ? 'en' : 'it-IT'));

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        if (state.fatherMonths > 0 && el('fatherDetails')) el('fatherDetails').open = true;
        historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev.state };
      drafts = { ...(prev.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next.state };
      drafts = { ...(next.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      if (storageCorruptError) {
        updateStorageBanner('corrupt');
        return;
      }
      if (!storageOptIn) {
        // Check BEFORE writing if another tab already holds liveOpt === '1' && liveGen
        let liveOpt = null;
        let liveGen = null;
        try {
          liveOpt = localStorage.getItem(OPTIN_KEY);
          liveGen = localStorage.getItem(OPTIN_GEN_KEY);
        } catch {
          showToast(t('toastSaveQuota'));
          return;
        }
        if (liveOpt === '1' && liveGen) {
          updateStorageBanner('conflict');
          return;
        }

        const nextGen = newGenToken();
        // 4-stage atomic write: OPTIN_GEN_KEY FIRST -> OPTIN_KEY -> STORAGE_V2_KEY -> LANG_KEY
        try {
          localStorage.setItem(OPTIN_GEN_KEY, nextGen);
          localStorage.setItem(OPTIN_KEY, '1');
          if (lastValidResult && lastValidResult.ok && !activeHashError && Object.keys(drafts).length === 0) {
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
          }
          localStorage.setItem(LANG_KEY, currentLang);
        } catch {
          rollbackInitialOptIn(nextGen);
          showToast(t('toastSaveQuota'));
          return;
        }
        storageOptIn = true;
        optInGen = nextGen;
        el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        if (storageBannerMode === 'conflict') updateStorageBanner('none');
      } else {
        // Generation-fenced opt-out: stale tab NEVER deletes newer-generation keys!
        let liveGen = null;
        try { liveGen = localStorage.getItem(OPTIN_GEN_KEY); } catch {}
        const sameGen = !liveGen || liveGen === optInGen;
        storageOptIn = false;
        optInGen = null;
        el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (sameGen) {
          clearAllAppStorage();
        } else {
          updateStorageBanner('conflict');
        }
        clearAllHistory(state);
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    if (el('exportCsvBtn')) el('exportCsvBtn').onclick = () => exportCsv();
    if (el('printBtn')) el('printBtn').onclick = () => window.print();

    // Normal #resetBtn NEVER clears storageCorruptError & NEVER overwrites save failure toast!
    const doReset = () => {
      editingDomId = null;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
      const out = render();
      const saved = out.ok ? saveStateIfOptIn() : { ok: true, reason: 'skipped' };
      if (saved.ok) {
        showToast(t('toastReset'), { withUndo: true });
      }
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
    });

    const clearSaved = () => {
      editingDomId = null;
      let liveOpt = null;
      let liveGen = null;
      try {
        liveOpt = localStorage.getItem(OPTIN_KEY);
        liveGen = localStorage.getItem(OPTIN_GEN_KEY);
      } catch {}
      const foreignLive = liveOpt === '1' && liveGen && liveGen !== optInGen && liveGen !== corruptSeenGen;
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      if (!foreignLive) clearAllAppStorage();
      updateStorageBanner('none');
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
      render();
      showToast(t('toastSavedClear'));
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        updateStorageBanner('none');
        return;
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
    el('closeHelpBtn')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    });

    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        clearAllHistory(state);
        render();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        clearAllHistory(state);
        render();
      } else if (status.status === 'valid' && status.state) {
        activeHashError = null;
        editingDomId = null;
        drafts = {};
        state = { ...status.state };
        clearAllHistory(state);
        render();
      }
    });

    let printSavedDetails = null;
    window.addEventListener('beforeprint', () => {
      if (printSavedDetails) return;
      const list = [...document.querySelectorAll('main details')];
      printSavedDetails = list.map(d => ({ el: d, open: d.open }));
      for (const d of list) d.open = true;
    });
    window.addEventListener('afterprint', () => {
      if (!printSavedDetails) return;
      for (const item of printSavedDetails) item.el.open = item.open;
      printSavedDetails = null;
    });

    window.addEventListener('error', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
    window.addEventListener('unhandledrejection', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
  }

  if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
  if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue();

  applyLanguageToDom();
  wireEvents();
  render();
  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
}

if (isNodeCjs) {
  module.exports = {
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
  };
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
