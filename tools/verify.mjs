import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeItCongedo
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending.');
});

test('descriptor.json === calc-descriptor.js strict parity + static traceRuleVal = — + offline invariants', () => {
  const jsonDesc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.deepStrictEqual(DESCRIPTOR, jsonDesc, 'calc-descriptor.js must strictly equal descriptor.json');

  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="it-IT"[^>]*\bdata-region="IT"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('bilingual it-IT + en dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['it-IT', 'en']);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['it-IT'])) assert.ok(dict[field]?.trim(), `${lang} missing ${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(dict[field], `${lang} missing DOM key ${field}`);
  }
  assert.equal(matchLanguage('it'), 'it-IT');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'it-IT');
});

test('all 32 independent-hand-calculation Oracles in tools/oracles/index.json match computeItCongedo exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 32);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeItCongedo(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation, cross-field contradiction parity in BOTH calc.js AND native descriptor engine, and EUR formatters', () => {
  for (const badVal of ['240000', '2400.00', ['240000'], 80.5, null, true, NaN, -1, 5000001]) {
    const r = computeItCongedo({ motherMonthlyGrossCents: badVal });
    assert.equal(r.ok, false, `should reject motherMonthlyGrossCents=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
  }
  assert.equal(computeItCongedo({ motherMonthlyGrossEur: '2400.00', motherMonthlyGrossCents: 240000 }).ok, false);
  assert.equal(computeItCongedo({ evaluationDate: '2025-12-31' }).ok, false);
  assert.equal(computeItCongedo({ evaluationDate: '2027-01-01' }).ok, false);

  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeItCongedo(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }

  // Cross-field contradictions strictly rejected identically in calc.js AND native CalculatorKit engine!
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const nativeDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));
  const contradictions = [
    [{ birthCohort: 'post_2024', childAgeYears: 2 }, 'birth-age-conflict'],
    [{ birthCohort: 'year_2024', childAgeYears: 0 }, 'birth-age-conflict'],
    [{ birthCohort: 'year_2024', childAgeYears: 3 }, 'birth-age-conflict'],
    [{ birthCohort: 'year_2023', childAgeYears: 1 }, 'birth-age-conflict'],
    [{ birthCohort: 'year_2023', childAgeYears: 4 }, 'birth-age-conflict'],
    [{ birthCohort: 'pre_2023', childAgeYears: 0 }, 'birth-age-conflict'],
    [{ birthCohort: 'pre_2023', childAgeYears: 2 }, 'birth-age-conflict'],
    [{ birthCohort: 'year_2023', mandatoryLeaveCohort: 'year_2023', childAgeYears: 3, priorUsed80Months: 2 }, 'prior-used-exceeds-cohort'],
    [{ familyMode: 'single', fatherMonths: 1, fatherPaidDays: 30 }, 'single-father-nonzero'],
    [{ familyMode: 'single', priorUsed80Months: 3, motherMonths: 9, motherPaidDays: 270 }, 'mother-cap-exceeded'],
    [{ familyMode: 'couple', motherMonths: 7, motherPaidDays: 210 }, 'mother-cap-exceeded'],
    [{ familyMode: 'couple', motherMonths: 6, motherPaidDays: 180, fatherMonths: 6, fatherPaidDays: 180 }, 'couple-cap-exceeded'],
    [{ familyMode: 'couple', priorUsed80Months: 3, motherMonths: 5, motherPaidDays: 150, fatherMonths: 4, fatherPaidDays: 120 }, 'couple-cap-exceeded'],
    [{ motherMonths: 0, motherPaidDays: 1 }, 'mother-days-mismatch'],
    [{ motherMonths: 1, motherPaidDays: 0 }, 'mother-days-mismatch'],
    [{ motherMonths: 1, motherPaidDays: 32 }, 'mother-days-mismatch'],
    [{ familyMode: 'single', motherMonths: 11, motherPaidDays: 1 }, 'mother-days-mismatch'],
    [{ motherMonths: 2, motherPaidDays: 28 }, 'mother-days-mismatch'],
    [{ fatherMonths: 1, fatherPaidDays: 32 }, 'father-days-mismatch'],
    [{ fatherMonths: 2, fatherPaidDays: 28 }, 'father-days-mismatch']
  ];
  for (const [patch, expectedReason] of contradictions) {
    const adapterRes = computeItCongedo(patch);
    assert.equal(adapterRes.ok, false, `adapter should reject ${expectedReason}`);
    assert.equal(adapterRes.reason, expectedReason);
    const nativePatch = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v)]));
    const nativeRes = nativeEngine.evaluate({ ...nativeDefaults, ...nativePatch }, { evaluationDate: '2026-06-15' });
    assert.equal(nativeRes.actionsAllowed, false, `native descriptor engine must ALSO reject ${expectedReason}`);
  }

  assert.equal(fmtEurCents(198400), '€1,984.00');
  assert.equal(fmtSignedEurCents(198400), '+€1,984.00');
  assert.equal(fmtSignedEurCents(-45632), '−€456.32');
  assert.equal(fmtEur(95.5), '€95.50');
  assert.equal(fmtSignedEur(-10.0), '−€10.00');
  assert.equal(formatCentsForInput(240000), '2400.00');
  assert.equal(parseEurCentsStrict('2400.00'), 240000);
  assert.equal(parseEurCentsStrict('2,400.00'), null);
  assert.equal(parseIntStrict('31', { min: 0, max: 31 }), 31);
  assert.equal(parseIntStrict('31.5', { min: 0, max: 31 }), null);
});

test('strict scenario hash round-trip, malformed hash rejection, and empty-# recovery', () => {
  const hash = encodeScenarioHash({
    familyMode: 'couple', childAgeYears: 1, birthCohort: 'post_2024', mandatoryLeaveCohort: 'post_2024',
    priorUsed80Months: 1, priority80: 'higher_salary', rmggInputMode: 'direct_daily',
    motherMonthlyGrossCents: 240000, motherDivisor: 30, motherDirectRmggCents: 9550,
    motherMonths: 2, motherPaidDays: 61, motherAnnualIncomeCents: 3120000, motherIrpefPct: '33',
    fatherMonthlyGrossCents: 270000, fatherDivisor: 26, fatherDirectRmggCents: 11000,
    fatherMonths: 3, fatherPaidDays: 90, fatherAnnualIncomeCents: 3510000, fatherIrpefPct: '43'
  });
  const parsed = parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.motherPaidDays, 61);
  assert.equal(parsed.state.fatherDivisor, 26);
  assert.deepEqual(parseScenarioHash(hash), parsed.state);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  for (const bad of ['#?fm=couple', '#fm=couple&&ca=1', '#fm=couple&fm=single', '#bogus=1', '#mg=2,400.00', '#ca=14', '#md=21']) {
    assert.equal(parseScenarioHashStatus(bad).status, 'invalid', `should reject ${bad}`);
    assert.equal(parseScenarioHash(bad), null);
  }
});

test('LAW_META & Europe/Rome reviewDue boundary + directory/preview/offline/sw checks', () => {
  assert.equal(LAW_META.region, 'IT');
  assert.equal(LAW_META.timeZone, 'Europe/Rome');
  assert.equal(LAW_META.reviewDue, '2027-01-15');
  assert.equal(isLawReviewDue(new Date('2027-01-14T22:59:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-14T23:01:00Z')), true);

  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('../secret'), false);

  const off = read('offline.html');
  assert.equal(off, offlineHTML(), 'Rebuild offline.html with node tools/offline.mjs');
  assert.ok(fixedHTML(off, 'v002', read('LICENSE')).includes('it-congedo-parentale'));

  const files = new Set();
  const selfObj = { registration: { scope: 'https://example.org/it-congedo-parentale/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self: selfObj, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    if (url === './offline.html' || url === './history/' || url === './LICENSE') continue;
    assert.ok(files.has(url), url);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.ok(new RegExp(`(['"\`#])${escaped}\\b`).test(scripts), `Orphan <${tag} id="${id}"> in index.html`);
  }
});

test('real app.js lifecycle: 0 writes pre-opt-in (incl. language), 4-stage atomic QuotaExceededError rollback, 2-tab OPTIN_GEN_KEY fence + conflict detection, subsequent save failure toast preserved over Reset, corrupt recovery, mid-typing & clean share', async () => {
  const html = read('index.html');
  const makeEnv = (initialStorage = [], { failQuotaOnKey = null } = {}) => {
    const nodes = new Map();
    for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
      if (nodes.has(id)) continue;
      const listeners = new Map();
      const classes = new Set();
      const attrs = new Map();
      const node = {
        id,
        tagName: tag.toUpperCase(),
        value: '',
        textContent: '',
        innerHTML: '',
        hidden: id === 'storageBanner' || id === 'errorBanner' || id === 'validationMsg' || id === 'policyNotice',
        disabled: false,
        open: false,
        dataset: {},
        style: {},
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
          contains: c => classes.has(c)
        },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: k => attrs.get(k) ?? null,
        removeAttribute: k => attrs.delete(k),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev) {
          if (typeof node['on' + ev] === 'function') node['on' + ev]({ target: node, preventDefault() {} });
          for (const fn of listeners.get(ev) || []) fn({ target: node, preventDefault() {} });
        },
        showModal() { node.open = true; },
        close() { node.open = false; },
        querySelector: () => null
      };
      nodes.set(id, node);
    }

    const winListeners = new Map();
    const storageMap = new Map(initialStorage);
    let storageWriteCount = 0;
    const writeOrder = [];
    const clipboardWrites = [];
    const shareCalls = [];
    let shareThrowAbort = false;
    const csvDownloads = [];
    let printCount = 0;
    const loc = {
      href: 'https://peterkuo.github.io/it-congedo-parentale/?utm=1#old=1',
      hash: '',
      search: '?utm=1',
      pathname: '/it-congedo-parentale/',
      protocol: 'https:',
      origin: 'https://peterkuo.github.io'
    };

    const ctx = {
      RELEASE: 'v001',
      console,
      crypto: globalThis.crypto,
      setTimeout,
      clearTimeout,
      Blob,
      URL: Object.assign(URL, {
        createObjectURL: blob => { csvDownloads.push(blob); return 'blob:mock-csv'; },
        revokeObjectURL: () => {}
      }),
      URLSearchParams,
      location: loc,
      history: { state: null, replaceState(_s, _t, u) { if (typeof u === 'string' && !u.includes('#')) loc.hash = ''; } },
      navigator: {
        languages: ['it-IT'],
        language: 'it-IT',
        clipboard: { writeText: async txt => { clipboardWrites.push(txt); } },
        share: async payload => {
          shareCalls.push(payload);
          if (shareThrowAbort) {
            const e = new Error('Cancelled');
            e.name = 'AbortError';
            throw e;
          }
        }
      },
      localStorage: {
        getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
        setItem: (k, v) => {
          if (failQuotaOnKey && k === failQuotaOnKey) {
            const err = new Error('QuotaExceededError');
            err.name = 'QuotaExceededError';
            throw err;
          }
          storageWriteCount += 1;
          writeOrder.push(k);
          storageMap.set(k, String(v));
        },
        removeItem: k => storageMap.delete(k)
      },
      document: {
        title: 'Congedo Parentale INPS 2026',
        documentElement: { lang: 'it-IT', dir: 'ltr' },
        body: { append: () => {}, appendChild: () => {} },
        getElementById: id => nodes.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: tag => ({ tagName: tag.toUpperCase(), href: '', download: '', style: {}, setAttribute(k, v) { this[k] = v; }, click() { csvDownloads.push(this.download); }, remove() {} }),
        addEventListener: () => {}
      },
      window: null
    };
    ctx.window = {
      location: loc,
      addEventListener(ev, fn) {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      },
      dispatch(ev) { for (const fn of winListeners.get(ev) || []) fn({ target: ctx.window }); },
      print() { printCount += 1; }
    };
    ctx.print = () => { printCount += 1; };
    ctx.globalThis = ctx;
    ctx.self = ctx;

    for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
      runInNewContext(read(file), ctx, { filename: file });
    }
    return {
      nodes, ctx, loc, storageMap, writeOrder, clipboardWrites, shareCalls, csvDownloads,
      getStorageWriteCount: () => storageWriteCount,
      setShareAbort: v => { shareThrowAbort = v; },
      getPrintCount: () => printCount
    };
  };

  const env = makeEnv();
  const { nodes, ctx, loc, storageMap, writeOrder, clipboardWrites, shareCalls, csvDownloads } = env;

  // 1. 0 localStorage writes pre-opt-in (including language switch & preset clicks!)
  assert.equal(env.getStorageWriteCount(), 0);
  assert.equal(nodes.get('heroTotalOut').textContent, '€1,984.00');
  assert.equal(nodes.get('traceRuleVal').textContent, 'it-inps-congedo-parentale-2026 · couple');

  nodes.get('langToggleBtn').dispatch('click');
  assert.equal(ctx.document.documentElement.lang, 'en');
  assert.equal(env.getStorageWriteCount(), 0, 'Language switch must perform 0 writes before opt-in');
  nodes.get('langToggleBtn').dispatch('click');
  assert.equal(ctx.document.documentElement.lang, 'it-IT');

  nodes.get('presetCouple9mBtn').dispatch('click');
  assert.equal(nodes.get('heroTotalOut').textContent, '€12,330.00');
  nodes.get('presetSingle11mBtn').dispatch('click');
  assert.equal(nodes.get('heroTotalOut').textContent, '€7,200.00');
  nodes.get('presetAge13Btn').dispatch('click');
  assert.equal(nodes.get('heroTotalOut').textContent, '€1,260.00');
  nodes.get('presetJan31Btn').dispatch('click');
  assert.equal(nodes.get('heroTotalOut').textContent, '€1,984.00');
  assert.equal(env.getStorageWriteCount(), 0);

  // 2. Mid-typing preservation + invalid draft retraction
  const grossEl = nodes.get('motherMonthlyGrossIn');
  grossEl.dispatch('focus');
  for (const step of ['2', '25', '250', '2500', '2500.', '2500.5']) {
    grossEl.value = step;
    grossEl.dispatch('input');
    assert.equal(grossEl.value, step);
  }
  grossEl.dispatch('blur');
  assert.equal(grossEl.value, '2500.50');

  grossEl.value = 'abc';
  grossEl.dispatch('input');
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');
  assert.equal(nodes.get('exportCsvBtn').disabled, true);
  grossEl.value = '2400.00';
  grossEl.dispatch('input');
  assert.equal(nodes.get('heroTotalOut').textContent, '€1,984.00');

  // 3. Invalid hash retracts & empty-# recovers
  loc.hash = '#bad=1';
  ctx.window.dispatch('hashchange');
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  loc.hash = '';
  ctx.window.dispatch('hashchange');
  assert.equal(nodes.get('heroTotalOut').textContent, '€1,984.00');

  // 4. Clean share strips ?search AND #hash + AbortError silent + copy/CSV/print
  await nodes.get('shareBtn').onclick();
  assert.equal(shareCalls.length, 1);
  assert.equal(shareCalls[0].url, 'https://peterkuo.github.io/it-congedo-parentale/');
  assert.equal(shareCalls[0].text, undefined);
  env.setShareAbort(true);
  const clipBefore = clipboardWrites.length;
  await nodes.get('shareBtn').onclick();
  assert.equal(clipboardWrites.length, clipBefore);
  env.setShareAbort(false);
  await nodes.get('copySummaryBtn').onclick();
  assert.match(clipboardWrites[0], /it-inps-congedo-parentale-2026/);
  nodes.get('exportCsvBtn').onclick();
  assert.ok(csvDownloads.includes('it-congedo-parentale-it-inps-congedo-parentale-2026.csv'));
  nodes.get('printBtn').onclick();
  assert.equal(env.getPrintCount(), 1);

  // 5. Initial opt-in writes OPTIN_GEN_KEY FIRST -> OPTIN_KEY -> STORAGE_V2_KEY -> LANG_KEY + preserves .state.v2.lock
  storageMap.set('it-congedo-parentale.state.v2.lock', 'lock-owner');
  nodes.get('saveLocalBtn').dispatch('click');
  assert.deepEqual(writeOrder.slice(0, 4), [
    'it-congedo-parentale.storageOptInGen',
    'it-congedo-parentale.storageOptIn',
    'it-congedo-parentale.state.v2',
    'it-congedo-parentale.language'
  ]);

  // 6. 2-tab conflict: Tab 2 holds liveOpt === '1' && liveGen -> Tab 1 opt-out MUST NOT delete Tab 2's keys!
  storageMap.set('it-congedo-parentale.storageOptInGen', 'tab2-newer-uuid');
  const tab2State = storageMap.get('it-congedo-parentale.state.v2');
  nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(storageMap.get('it-congedo-parentale.storageOptInGen'), 'tab2-newer-uuid');
  assert.equal(nodes.get('storageBanner').hidden, false);
  // Attempting initial opt-in while Tab 2 still holds liveOpt === '1' && liveGen enters conflict without clobbering!
  nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(storageMap.get('it-congedo-parentale.storageOptInGen'), 'tab2-newer-uuid');
  assert.equal(storageMap.get('it-congedo-parentale.state.v2'), tab2State);
  // Dismiss hides banner without deleting Tab 2
  nodes.get('recoverStorageBtn').dispatch('click');
  assert.equal(nodes.get('storageBanner').hidden, true);
  assert.equal(storageMap.get('it-congedo-parentale.storageOptInGen'), 'tab2-newer-uuid');
  assert.equal(storageMap.get('it-congedo-parentale.state.v2.lock'), 'lock-owner');

  // 7. 4-stage atomic QuotaExceededError rollback on ALL 4 stages (OPTIN_GEN_KEY, OPTIN_KEY, STORAGE_V2_KEY, LANG_KEY)!
  for (const failKey of [
    'it-congedo-parentale.storageOptInGen',
    'it-congedo-parentale.storageOptIn',
    'it-congedo-parentale.state.v2',
    'it-congedo-parentale.language'
  ]) {
    const qEnv = makeEnv([['it-congedo-parentale.state.v2.lock', 'keep-lock']], { failQuotaOnKey: failKey });
    qEnv.nodes.get('saveLocalBtn').dispatch('click');
    assert.equal(qEnv.storageMap.has('it-congedo-parentale.storageOptInGen'), false, `rollback OPTIN_GEN_KEY on ${failKey}`);
    assert.equal(qEnv.storageMap.has('it-congedo-parentale.storageOptIn'), false, `rollback OPTIN_KEY on ${failKey}`);
    assert.equal(qEnv.storageMap.has('it-congedo-parentale.state.v2'), false, `rollback STORAGE_V2_KEY on ${failKey}`);
    assert.equal(qEnv.storageMap.has('it-congedo-parentale.language'), false, `rollback LANG_KEY on ${failKey}`);
    assert.equal(qEnv.storageMap.get('it-congedo-parentale.state.v2.lock'), 'keep-lock', `preserve lock on ${failKey}`);
    assert.equal(qEnv.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  }

  // 8. Subsequent save failure toast distinguishes quota vs revoked & is NOT overwritten by Reset toast,
  //    AND P1-05: Clear Saved after subsequent quota failure STILL recognizes ownership (optInGen preserved) and deletes all 4 keys!
  const subQuotaEnv = makeEnv([['it-congedo-parentale.state.v2.lock', 'keep-lock']]);
  subQuotaEnv.nodes.get('saveLocalBtn').dispatch('click');
  const origSet = subQuotaEnv.ctx.localStorage.setItem;
  subQuotaEnv.ctx.localStorage.setItem = (k, v) => {
    if (k === 'it-congedo-parentale.state.v2') {
      const e = new Error('QuotaExceededError');
      e.name = 'QuotaExceededError';
      throw e;
    }
    return origSet(k, v);
  };
  subQuotaEnv.nodes.get('resetBtn').dispatch('click');
  assert.equal(subQuotaEnv.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  assert.match(subQuotaEnv.nodes.get('toastText').textContent, /archivio pieno/i, 'Quota failure toast MUST NOT be overwritten by toastReset');
  subQuotaEnv.nodes.get('clearSavedBtn').dispatch('click');
  assert.equal(subQuotaEnv.storageMap.has('it-congedo-parentale.storageOptInGen'), false, 'P1-05: Clear Saved after quota fail must delete OPTIN_GEN_KEY');
  assert.equal(subQuotaEnv.storageMap.has('it-congedo-parentale.storageOptIn'), false, 'P1-05: Clear Saved after quota fail must delete OPTIN_KEY');
  assert.equal(subQuotaEnv.storageMap.has('it-congedo-parentale.state.v2'), false, 'P1-05: Clear Saved after quota fail must delete STORAGE_V2_KEY');
  assert.equal(subQuotaEnv.storageMap.has('it-congedo-parentale.language'), false, 'P1-05: Clear Saved after quota fail must delete LANG_KEY');
  assert.equal(subQuotaEnv.storageMap.get('it-congedo-parentale.state.v2.lock'), 'keep-lock', 'P1-05: .state.v2.lock preserved');

  const subRevokedEnv = makeEnv();
  subRevokedEnv.nodes.get('saveLocalBtn').dispatch('click');
  subRevokedEnv.storageMap.set('it-congedo-parentale.storageOptInGen', 'other-tab-gen');
  subRevokedEnv.nodes.get('resetBtn').dispatch('click');
  assert.match(subRevokedEnv.nodes.get('toastText').textContent, /revocato/i, 'Revoked toast MUST NOT be overwritten by toastReset');

  // 9. Corrupt V2 snapshot -> normal #resetBtn preserves storageCorruptError; #recoverStorageBtn recovers cleanly
  const corruptEnv = makeEnv([
    ['it-congedo-parentale.storageOptIn', '1'],
    ['it-congedo-parentale.storageOptInGen', 'g1'],
    ['it-congedo-parentale.state.v2', JSON.stringify({ schemaVersion: 2, childAgeYears: 99 })]
  ]);
  assert.equal(corruptEnv.nodes.get('storageBanner').hidden, false);
  assert.equal(corruptEnv.nodes.get('heroTotalOut').textContent, '—');
  corruptEnv.nodes.get('resetBtn').dispatch('click');
  assert.equal(corruptEnv.nodes.get('heroTotalOut').textContent, '—', 'Normal Reset MUST NOT clear storageCorruptError');
  corruptEnv.nodes.get('recoverStorageBtn').dispatch('click');
  assert.equal(corruptEnv.nodes.get('storageBanner').hidden, true);
  assert.equal(corruptEnv.nodes.get('heroTotalOut').textContent, '€1,984.00');
});
