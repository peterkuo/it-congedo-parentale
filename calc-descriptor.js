'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "it-congedo-parentale",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IT",
    "jurisdiction": "Italy",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Parlamento Italiano / INPS / Agenzia delle Entrate — D.Lgs. 151/2001 (Artt. 23, 32, 34, 35), D.Lgs. 105/2022, L. 207/2024 Art. 1 cc. 217–218, L. 199/2025 Art. 1 c. 219 & c. 3, Circolari INPS 60/2002, 95/2025, 47/2026, 130/2026 & Messaggio INPS 251/2026",
    "officialUrl": "https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/01/Messaggio_numero_251_del_26-01-2026.pdf",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Rome",
    "sources": [
      "normattiva.it — D.Lgs. 26 marzo 2001, n. 151 (Artt. 23, 32, 34 c. 1 & c. 3 & c. 5, 35) e D.Lgs. 30 giugno 2022, n. 105.",
      "gazzettaufficiale.it — Legge 30 dicembre 2025, n. 199 (Legge di Bilancio 2026, Art. 1 c. 219 estensione 14 anni dipendenti; Art. 1 c. 3 IRPEF 33% su > €28.000–€50.000) e Legge 30 dicembre 2024, n. 207 (Art. 1 cc. 217–218, 3 mesi all’80%).",
      "inps.it — Circolare INPS n. 95/2025 (doppio criterio nascita / fine congedo obbligatorio per 80%), Messaggio INPS n. 251/2026 (14 anni dal 01/01/2026), Circolare INPS n. 47/2026 (€7.954,05 / €19.885,13), Circolare INPS n. 130/2026 (mesi statutari vs giorni effettivi indennizzabili)."
    ],
    "exclusions": [
      "Biological birth employee scope only — excludes adoption/foster (14y/6y from family entry capped at 18), Gestione Separata (12y, no 80%), self-employed (1y, no 80%), domestic workers, homeworkers, and suspended contracts.",
      "Excludes Art. 33 severe-disability prolungamento (L. 104/1992), hourly parental leave (congedo a ore), and CCNL/public-sector employer top-ups (e.g. Pubblico Impiego 100% first 30 days).",
      "Indicative marginal IRPEF estimate only — excludes Art. 13 TUIR employment tax credits, trattamento integrativo, and regional/municipal IRPEF surtaxes (addizionali)."
    ],
    "assumptions": [
      "All arithmetic uses exact BigInt euro cents (no floats); half-up cent rounding is an explicit model convention.",
      "Statutory months consumed (0–11) are modeled separately from actual indemnifiable leave days (e.g., Jan 1–31 = 1 statutory month and 31 paid days per INPS Circolare 130/2026 §§ 1, 4). When a single multi-month block spans both 80% and 30% tiers, proportional day splitting across tiers is an equal-month-length approximation (actual calendar-month lengths e.g. Feb 28d vs Mar 31d may vary by ±1–3 days).",
      "D.Lgs. 151/2001 Art. 34 c. 1 excludes Art. 23 c. 2 (13th/14th month accruals) from INPS RMGG while Art. 34 c. 5 preserves full 13th-month accrual with the employer."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "it-inps-congedo-parentale-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "it2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "familyMode",
      "type": "enum",
      "options": [
        "couple",
        "single"
      ],
      "default": "couple",
      "privacy": "public",
      "required": true
    },
    {
      "id": "childAgeYears",
      "type": "integer",
      "min": "0",
      "max": "13",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "birthCohort",
      "type": "enum",
      "options": [
        "post_2024",
        "year_2024",
        "year_2023",
        "pre_2023"
      ],
      "default": "post_2024",
      "privacy": "private",
      "required": true
    },
    {
      "id": "mandatoryLeaveCohort",
      "type": "enum",
      "options": [
        "post_2024",
        "year_2024",
        "year_2023",
        "pre_2023",
        "none"
      ],
      "default": "post_2024",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorUsed80Months",
      "type": "integer",
      "min": "0",
      "max": "3",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priority80",
      "type": "enum",
      "options": [
        "mother",
        "father",
        "higher_salary"
      ],
      "default": "mother",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rmggInputMode",
      "type": "enum",
      "options": [
        "monthly_divisor",
        "direct_daily"
      ],
      "default": "monthly_divisor",
      "privacy": "public",
      "required": true
    },
    {
      "id": "motherMonthlyGrossEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "2400.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherDivisor",
      "type": "integer",
      "min": "22",
      "max": "31",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherDirectRmggEur",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "80.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherMonths",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherPaidDays",
      "type": "integer",
      "min": "0",
      "max": "341",
      "default": "31",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherAnnualIncomeEur",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "31200.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "motherIrpefPct",
      "type": "enum",
      "options": [
        "0",
        "23",
        "33",
        "43"
      ],
      "default": "23",
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherMonthlyGrossEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "2700.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherDivisor",
      "type": "integer",
      "min": "22",
      "max": "31",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherDirectRmggEur",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "90.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherMonths",
      "type": "integer",
      "min": "0",
      "max": "7",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherPaidDays",
      "type": "integer",
      "min": "0",
      "max": "217",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherAnnualIncomeEur",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "35100.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fatherIrpefPct",
      "type": "enum",
      "options": [
        "0",
        "23",
        "33",
        "43"
      ],
      "default": "33",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "jan31Month80",
      "kind": "official",
      "values": {
        "familyMode": "couple",
        "childAgeYears": "1",
        "birthCohort": "post_2024",
        "mandatoryLeaveCohort": "post_2024",
        "priorUsed80Months": "0",
        "priority80": "mother",
        "rmggInputMode": "monthly_divisor",
        "motherMonthlyGrossEur": "2400.00",
        "motherDivisor": "30",
        "motherDirectRmggEur": "80.00",
        "motherMonths": "1",
        "motherPaidDays": "31",
        "motherAnnualIncomeEur": "31200.00",
        "motherIrpefPct": "23",
        "fatherMonthlyGrossEur": "2700.00",
        "fatherDivisor": "30",
        "fatherDirectRmggEur": "90.00",
        "fatherMonths": "0",
        "fatherPaidDays": "0",
        "fatherAnnualIncomeEur": "35100.00",
        "fatherIrpefPct": "33"
      }
    },
    {
      "id": "couple9m33",
      "kind": "official",
      "values": {
        "familyMode": "couple",
        "childAgeYears": "1",
        "birthCohort": "post_2024",
        "mandatoryLeaveCohort": "post_2024",
        "priorUsed80Months": "0",
        "priority80": "mother",
        "rmggInputMode": "monthly_divisor",
        "motherMonthlyGrossEur": "3000.00",
        "motherDivisor": "30",
        "motherDirectRmggEur": "100.00",
        "motherMonths": "6",
        "motherPaidDays": "180",
        "motherAnnualIncomeEur": "39000.00",
        "motherIrpefPct": "33",
        "fatherMonthlyGrossEur": "2700.00",
        "fatherDivisor": "30",
        "fatherDirectRmggEur": "90.00",
        "fatherMonths": "3",
        "fatherPaidDays": "90",
        "fatherAnnualIncomeEur": "35100.00",
        "fatherIrpefPct": "33"
      }
    },
    {
      "id": "single11mLowIncome",
      "kind": "official",
      "values": {
        "familyMode": "single",
        "childAgeYears": "1",
        "birthCohort": "post_2024",
        "mandatoryLeaveCohort": "post_2024",
        "priorUsed80Months": "0",
        "priority80": "mother",
        "rmggInputMode": "monthly_divisor",
        "motherMonthlyGrossEur": "1500.00",
        "motherDivisor": "30",
        "motherDirectRmggEur": "50.00",
        "motherMonths": "11",
        "motherPaidDays": "330",
        "motherAnnualIncomeEur": "18000.00",
        "motherIrpefPct": "23",
        "fatherMonthlyGrossEur": "2700.00",
        "fatherDivisor": "30",
        "fatherDirectRmggEur": "90.00",
        "fatherMonths": "0",
        "fatherPaidDays": "0",
        "fatherAnnualIncomeEur": "35100.00",
        "fatherIrpefPct": "33"
      }
    },
    {
      "id": "childAge13Extension",
      "kind": "official",
      "values": {
        "familyMode": "couple",
        "childAgeYears": "13",
        "birthCohort": "pre_2023",
        "mandatoryLeaveCohort": "pre_2023",
        "priorUsed80Months": "0",
        "priority80": "mother",
        "rmggInputMode": "monthly_divisor",
        "motherMonthlyGrossEur": "2100.00",
        "motherDivisor": "30",
        "motherDirectRmggEur": "70.00",
        "motherMonths": "2",
        "motherPaidDays": "60",
        "motherAnnualIncomeEur": "27300.00",
        "motherIrpefPct": "23",
        "fatherMonthlyGrossEur": "2700.00",
        "fatherDivisor": "30",
        "fatherDirectRmggEur": "90.00",
        "fatherMonths": "0",
        "fatherPaidDays": "0",
        "fatherAnnualIncomeEur": "35100.00",
        "fatherIrpefPct": "33"
      }
    }
  ],
  "params": {
    "it2026": {
      "trattamentoMinimoCents": "795405",
      "lowIncomeThresholdCents": "1988513",
      "maxMonthlyGrossCents": "5000000",
      "maxDirectRmggCents": "200000",
      "maxAnnualIncomeCents": "50000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "six",
      "op": "const",
      "value": {
        "int": "6"
      }
    },
    {
      "id": "seven",
      "op": "const",
      "value": {
        "int": "7"
      }
    },
    {
      "id": "nine",
      "op": "const",
      "value": {
        "int": "9"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "eleven",
      "op": "const",
      "value": {
        "int": "11"
      }
    },
    {
      "id": "twentyThree",
      "op": "const",
      "value": {
        "int": "23"
      }
    },
    {
      "id": "twentyEight",
      "op": "const",
      "value": {
        "int": "28"
      }
    },
    {
      "id": "thirty",
      "op": "const",
      "value": {
        "int": "30"
      }
    },
    {
      "id": "thirtyOne",
      "op": "const",
      "value": {
        "int": "31"
      }
    },
    {
      "id": "thirtyThree",
      "op": "const",
      "value": {
        "int": "33"
      }
    },
    {
      "id": "fortyThree",
      "op": "const",
      "value": {
        "int": "43"
      }
    },
    {
      "id": "eighty",
      "op": "const",
      "value": {
        "int": "80"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "isCouple",
      "op": "logic.eq",
      "args": [
        "$in.familyMode",
        "couple"
      ]
    },
    {
      "id": "isSingle",
      "op": "logic.eq",
      "args": [
        "$in.familyMode",
        "single"
      ]
    },
    {
      "id": "isDirectRmgg",
      "op": "logic.eq",
      "args": [
        "$in.rmggInputMode",
        "direct_daily"
      ]
    },
    {
      "id": "isBirthPost2024",
      "op": "logic.eq",
      "args": [
        "$in.birthCohort",
        "post_2024"
      ]
    },
    {
      "id": "isBirth2024",
      "op": "logic.eq",
      "args": [
        "$in.birthCohort",
        "year_2024"
      ]
    },
    {
      "id": "isBirth2023",
      "op": "logic.eq",
      "args": [
        "$in.birthCohort",
        "year_2023"
      ]
    },
    {
      "id": "birthCohort23",
      "op": "logic.if",
      "args": [
        "$n.isBirth2023",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "birthCohort24",
      "op": "logic.if",
      "args": [
        "$n.isBirth2024",
        "$n.two",
        "$n.birthCohort23"
      ]
    },
    {
      "id": "birthCohortMonths",
      "op": "logic.if",
      "args": [
        "$n.isBirthPost2024",
        "$n.three",
        "$n.birthCohort24"
      ]
    },
    {
      "id": "isMandPost2024",
      "op": "logic.eq",
      "args": [
        "$in.mandatoryLeaveCohort",
        "post_2024"
      ]
    },
    {
      "id": "isMand2024",
      "op": "logic.eq",
      "args": [
        "$in.mandatoryLeaveCohort",
        "year_2024"
      ]
    },
    {
      "id": "isMand2023",
      "op": "logic.eq",
      "args": [
        "$in.mandatoryLeaveCohort",
        "year_2023"
      ]
    },
    {
      "id": "mandCohort23",
      "op": "logic.if",
      "args": [
        "$n.isMand2023",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "mandCohort24",
      "op": "logic.if",
      "args": [
        "$n.isMand2024",
        "$n.two",
        "$n.mandCohort23"
      ]
    },
    {
      "id": "mandCohortMonths",
      "op": "logic.if",
      "args": [
        "$n.isMandPost2024",
        "$n.three",
        "$n.mandCohort24"
      ]
    },
    {
      "id": "base80Months",
      "op": "math.max",
      "args": [
        "$n.birthCohortMonths",
        "$n.mandCohortMonths"
      ]
    },
    {
      "id": "isBirthPre2023",
      "op": "logic.eq",
      "args": [
        "$in.birthCohort",
        "pre_2023"
      ]
    },
    {
      "id": "ageLe1",
      "op": "logic.lte",
      "args": [
        "$in.childAgeYears",
        "$n.one"
      ]
    },
    {
      "id": "ageGe1",
      "op": "logic.gte",
      "args": [
        "$in.childAgeYears",
        "$n.one"
      ]
    },
    {
      "id": "ageLe2",
      "op": "logic.lte",
      "args": [
        "$in.childAgeYears",
        "$n.two"
      ]
    },
    {
      "id": "ageGe2",
      "op": "logic.gte",
      "args": [
        "$in.childAgeYears",
        "$n.two"
      ]
    },
    {
      "id": "ageLe3",
      "op": "logic.lte",
      "args": [
        "$in.childAgeYears",
        "$n.three"
      ]
    },
    {
      "id": "ageGe3",
      "op": "logic.gte",
      "args": [
        "$in.childAgeYears",
        "$n.three"
      ]
    },
    {
      "id": "age1to2",
      "op": "logic.and",
      "args": [
        "$n.ageGe1",
        "$n.ageLe2"
      ]
    },
    {
      "id": "age2to3",
      "op": "logic.and",
      "args": [
        "$n.ageGe2",
        "$n.ageLe3"
      ]
    },
    {
      "id": "notBirthPost2024",
      "op": "logic.not",
      "args": [
        "$n.isBirthPost2024"
      ]
    },
    {
      "id": "notBirth2024",
      "op": "logic.not",
      "args": [
        "$n.isBirth2024"
      ]
    },
    {
      "id": "notBirth2023",
      "op": "logic.not",
      "args": [
        "$n.isBirth2023"
      ]
    },
    {
      "id": "notBirthPre2023",
      "op": "logic.not",
      "args": [
        "$n.isBirthPre2023"
      ]
    },
    {
      "id": "okBirthPost2024",
      "op": "logic.or",
      "args": [
        "$n.notBirthPost2024",
        "$n.ageLe1"
      ]
    },
    {
      "id": "okBirth2024",
      "op": "logic.or",
      "args": [
        "$n.notBirth2024",
        "$n.age1to2"
      ]
    },
    {
      "id": "okBirth2023",
      "op": "logic.or",
      "args": [
        "$n.notBirth2023",
        "$n.age2to3"
      ]
    },
    {
      "id": "okBirthPre2023",
      "op": "logic.or",
      "args": [
        "$n.notBirthPre2023",
        "$n.ageGe3"
      ]
    },
    {
      "id": "okBirth12",
      "op": "logic.and",
      "args": [
        "$n.okBirthPost2024",
        "$n.okBirth2024"
      ]
    },
    {
      "id": "okBirth34",
      "op": "logic.and",
      "args": [
        "$n.okBirth2023",
        "$n.okBirthPre2023"
      ]
    },
    {
      "id": "okBirthAge",
      "op": "logic.and",
      "args": [
        "$n.okBirth12",
        "$n.okBirth34"
      ]
    },
    {
      "id": "guardBirthAgeNum",
      "op": "logic.if",
      "args": [
        "$n.okBirthAge",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardBirthAge",
      "op": "round.clamp",
      "args": [
        "$n.guardBirthAgeNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "childAgeYears"
    },
    {
      "id": "okPriorUsed80",
      "op": "logic.lte",
      "args": [
        "$in.priorUsed80Months",
        "$n.base80Months"
      ]
    },
    {
      "id": "guardPriorUsed80Num",
      "op": "logic.if",
      "args": [
        "$n.okPriorUsed80",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardPriorUsed80",
      "op": "round.clamp",
      "args": [
        "$n.guardPriorUsed80Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "priorUsed80Months"
    },
    {
      "id": "fatherMonthsZero",
      "op": "logic.eq",
      "args": [
        "$in.fatherMonths",
        "$n.zero"
      ]
    },
    {
      "id": "fatherDaysZero",
      "op": "logic.eq",
      "args": [
        "$in.fatherPaidDays",
        "$n.zero"
      ]
    },
    {
      "id": "fatherBothZero",
      "op": "logic.and",
      "args": [
        "$n.fatherMonthsZero",
        "$n.fatherDaysZero"
      ]
    },
    {
      "id": "okSingleFather",
      "op": "logic.or",
      "args": [
        "$n.isCouple",
        "$n.fatherBothZero"
      ]
    },
    {
      "id": "guardSingleFatherNum",
      "op": "logic.if",
      "args": [
        "$n.okSingleFather",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSingleFather",
      "op": "round.clamp",
      "args": [
        "$n.guardSingleFatherNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "fatherMonths"
    },
    {
      "id": "fatherBonusUnlocked",
      "op": "logic.gte",
      "args": [
        "$in.fatherMonths",
        "$n.three"
      ]
    },
    {
      "id": "motherPlusPriorSingle",
      "op": "math.add",
      "args": [
        "$in.motherMonths",
        "$in.priorUsed80Months"
      ]
    },
    {
      "id": "motherCapCheckVal",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.motherPlusPriorSingle",
        "$in.motherMonths"
      ]
    },
    {
      "id": "motherMaxMonths",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.eleven",
        "$n.six"
      ]
    },
    {
      "id": "okMotherCap",
      "op": "logic.lte",
      "args": [
        "$n.motherCapCheckVal",
        "$n.motherMaxMonths"
      ]
    },
    {
      "id": "guardMotherCapNum",
      "op": "logic.if",
      "args": [
        "$n.okMotherCap",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardMotherCap",
      "op": "round.clamp",
      "args": [
        "$n.guardMotherCapNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "motherMonths"
    },
    {
      "id": "fatherMaxMonths",
      "op": "logic.if",
      "args": [
        "$n.fatherBonusUnlocked",
        "$n.seven",
        "$n.six"
      ]
    },
    {
      "id": "okFatherCap",
      "op": "logic.lte",
      "args": [
        "$in.fatherMonths",
        "$n.fatherMaxMonths"
      ]
    },
    {
      "id": "guardFatherCapNum",
      "op": "logic.if",
      "args": [
        "$n.okFatherCap",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardFatherCap",
      "op": "round.clamp",
      "args": [
        "$n.guardFatherCapNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "fatherMonths"
    },
    {
      "id": "coupleTotalMonths",
      "op": "math.add",
      "args": [
        "$in.motherMonths",
        "$in.fatherMonths"
      ]
    },
    {
      "id": "coupleTotalWithPrior",
      "op": "math.add",
      "args": [
        "$n.coupleTotalMonths",
        "$in.priorUsed80Months"
      ]
    },
    {
      "id": "coupleMaxMonths",
      "op": "logic.if",
      "args": [
        "$n.fatherBonusUnlocked",
        "$n.eleven",
        "$n.ten"
      ]
    },
    {
      "id": "coupleCapLe",
      "op": "logic.lte",
      "args": [
        "$n.coupleTotalWithPrior",
        "$n.coupleMaxMonths"
      ]
    },
    {
      "id": "okCoupleCap",
      "op": "logic.or",
      "args": [
        "$n.isSingle",
        "$n.coupleCapLe"
      ]
    },
    {
      "id": "guardCoupleCapNum",
      "op": "logic.if",
      "args": [
        "$n.okCoupleCap",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardCoupleCap",
      "op": "round.clamp",
      "args": [
        "$n.guardCoupleCapNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "motherMonths"
    },
    {
      "id": "motherMonthsZero",
      "op": "logic.eq",
      "args": [
        "$in.motherMonths",
        "$n.zero"
      ]
    },
    {
      "id": "motherDaysZero",
      "op": "logic.eq",
      "args": [
        "$in.motherPaidDays",
        "$n.zero"
      ]
    },
    {
      "id": "motherMonthsMinus1",
      "op": "math.sub",
      "args": [
        "$in.motherMonths",
        "$n.one"
      ]
    },
    {
      "id": "motherMonthsMinus1Safe",
      "op": "math.max",
      "args": [
        "$n.motherMonthsMinus1",
        "$n.zero"
      ]
    },
    {
      "id": "motherMinDaysBase",
      "op": "math.mul",
      "args": [
        "$n.motherMonthsMinus1Safe",
        "$n.twentyEight"
      ]
    },
    {
      "id": "motherMinDays",
      "op": "math.add",
      "args": [
        "$n.motherMinDaysBase",
        "$n.one"
      ]
    },
    {
      "id": "motherDaysGeMin",
      "op": "logic.gte",
      "args": [
        "$in.motherPaidDays",
        "$n.motherMinDays"
      ]
    },
    {
      "id": "motherMaxDays",
      "op": "math.mul",
      "args": [
        "$in.motherMonths",
        "$n.thirtyOne"
      ]
    },
    {
      "id": "motherDaysLeMax",
      "op": "logic.lte",
      "args": [
        "$in.motherPaidDays",
        "$n.motherMaxDays"
      ]
    },
    {
      "id": "motherDaysPosValid",
      "op": "logic.and",
      "args": [
        "$n.motherDaysGeMin",
        "$n.motherDaysLeMax"
      ]
    },
    {
      "id": "okMotherDays",
      "op": "logic.if",
      "args": [
        "$n.motherMonthsZero",
        "$n.motherDaysZero",
        "$n.motherDaysPosValid"
      ]
    },
    {
      "id": "guardMotherDaysNum",
      "op": "logic.if",
      "args": [
        "$n.okMotherDays",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardMotherDays",
      "op": "round.clamp",
      "args": [
        "$n.guardMotherDaysNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "motherPaidDays"
    },
    {
      "id": "fatherMonthsMinus1",
      "op": "math.sub",
      "args": [
        "$in.fatherMonths",
        "$n.one"
      ]
    },
    {
      "id": "fatherMonthsMinus1Safe",
      "op": "math.max",
      "args": [
        "$n.fatherMonthsMinus1",
        "$n.zero"
      ]
    },
    {
      "id": "fatherMinDaysBase",
      "op": "math.mul",
      "args": [
        "$n.fatherMonthsMinus1Safe",
        "$n.twentyEight"
      ]
    },
    {
      "id": "fatherMinDays",
      "op": "math.add",
      "args": [
        "$n.fatherMinDaysBase",
        "$n.one"
      ]
    },
    {
      "id": "fatherDaysGeMin",
      "op": "logic.gte",
      "args": [
        "$in.fatherPaidDays",
        "$n.fatherMinDays"
      ]
    },
    {
      "id": "fatherMaxDays",
      "op": "math.mul",
      "args": [
        "$in.fatherMonths",
        "$n.thirtyOne"
      ]
    },
    {
      "id": "fatherDaysLeMax",
      "op": "logic.lte",
      "args": [
        "$in.fatherPaidDays",
        "$n.fatherMaxDays"
      ]
    },
    {
      "id": "fatherDaysPosValid",
      "op": "logic.and",
      "args": [
        "$n.fatherDaysGeMin",
        "$n.fatherDaysLeMax"
      ]
    },
    {
      "id": "okFatherDays",
      "op": "logic.if",
      "args": [
        "$n.fatherMonthsZero",
        "$n.fatherDaysZero",
        "$n.fatherDaysPosValid"
      ]
    },
    {
      "id": "guardFatherDaysNum",
      "op": "logic.if",
      "args": [
        "$n.okFatherDays",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardFatherDays",
      "op": "round.clamp",
      "args": [
        "$n.guardFatherDaysNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "fatherPaidDays"
    },
    {
      "id": "underAge6",
      "op": "logic.lt",
      "args": [
        "$in.childAgeYears",
        "$n.six"
      ]
    },
    {
      "id": "rawRemaining80",
      "op": "math.sub",
      "args": [
        "$n.base80Months",
        "$in.priorUsed80Months"
      ]
    },
    {
      "id": "remaining80Months",
      "op": "logic.if",
      "args": [
        "$n.underAge6",
        "$n.rawRemaining80",
        "$n.zero"
      ]
    },
    {
      "id": "motherRmggNum",
      "op": "logic.if",
      "args": [
        "$n.isDirectRmgg",
        "$in.motherDirectRmggEur",
        "$in.motherMonthlyGrossEur"
      ]
    },
    {
      "id": "motherRmggDen",
      "op": "logic.if",
      "args": [
        "$n.isDirectRmgg",
        "$n.one",
        "$in.motherDivisor"
      ]
    },
    {
      "id": "motherRmggDailyCents",
      "op": "math.divRound",
      "args": [
        "$n.motherRmggNum",
        "$n.motherRmggDen"
      ]
    },
    {
      "id": "fatherRmggNum",
      "op": "logic.if",
      "args": [
        "$n.isDirectRmgg",
        "$in.fatherDirectRmggEur",
        "$in.fatherMonthlyGrossEur"
      ]
    },
    {
      "id": "fatherRmggDen",
      "op": "logic.if",
      "args": [
        "$n.isDirectRmgg",
        "$n.one",
        "$in.fatherDivisor"
      ]
    },
    {
      "id": "fatherRmggDailyCents",
      "op": "math.divRound",
      "args": [
        "$n.fatherRmggNum",
        "$n.fatherRmggDen"
      ]
    },
    {
      "id": "isPrioMother",
      "op": "logic.eq",
      "args": [
        "$in.priority80",
        "mother"
      ]
    },
    {
      "id": "isPrioHigher",
      "op": "logic.eq",
      "args": [
        "$in.priority80",
        "higher_salary"
      ]
    },
    {
      "id": "mCross",
      "op": "math.mul",
      "args": [
        "$n.motherRmggNum",
        "$n.fatherRmggDen"
      ]
    },
    {
      "id": "fCross",
      "op": "math.mul",
      "args": [
        "$n.fatherRmggNum",
        "$n.motherRmggDen"
      ]
    },
    {
      "id": "mGeF",
      "op": "logic.gte",
      "args": [
        "$n.mCross",
        "$n.fCross"
      ]
    },
    {
      "id": "higherPicksMother",
      "op": "logic.and",
      "args": [
        "$n.isPrioHigher",
        "$n.mGeF"
      ]
    },
    {
      "id": "motherFirst",
      "op": "logic.or",
      "args": [
        "$n.isPrioMother",
        "$n.higherPicksMother"
      ]
    },
    {
      "id": "remUncondPoolRaw",
      "op": "math.sub",
      "args": [
        "$n.nine",
        "$in.priorUsed80Months"
      ]
    },
    {
      "id": "remUncondPool",
      "op": "math.max",
      "args": [
        "$n.remUncondPoolRaw",
        "$n.zero"
      ]
    },
    {
      "id": "motherOwn3",
      "op": "math.min",
      "args": [
        "$in.motherMonths",
        "$n.three"
      ]
    },
    {
      "id": "fatherOwn3",
      "op": "math.min",
      "args": [
        "$in.fatherMonths",
        "$n.three"
      ]
    },
    {
      "id": "motherExcess",
      "op": "math.sub",
      "args": [
        "$in.motherMonths",
        "$n.motherOwn3"
      ]
    },
    {
      "id": "fatherExcess",
      "op": "math.sub",
      "args": [
        "$in.fatherMonths",
        "$n.fatherOwn3"
      ]
    },
    {
      "id": "mSharedIfFirst",
      "op": "math.min",
      "args": [
        "$n.motherExcess",
        "$n.three"
      ]
    },
    {
      "id": "sharedRemAfterM",
      "op": "math.sub",
      "args": [
        "$n.three",
        "$n.mSharedIfFirst"
      ]
    },
    {
      "id": "fSharedIfSecond",
      "op": "math.min",
      "args": [
        "$n.fatherExcess",
        "$n.sharedRemAfterM"
      ]
    },
    {
      "id": "fSharedIfFirst",
      "op": "math.min",
      "args": [
        "$n.fatherExcess",
        "$n.three"
      ]
    },
    {
      "id": "sharedRemAfterF",
      "op": "math.sub",
      "args": [
        "$n.three",
        "$n.fSharedIfFirst"
      ]
    },
    {
      "id": "mSharedIfSecond",
      "op": "math.min",
      "args": [
        "$n.motherExcess",
        "$n.sharedRemAfterF"
      ]
    },
    {
      "id": "motherSharedCouple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.mSharedIfFirst",
        "$n.mSharedIfSecond"
      ]
    },
    {
      "id": "fatherSharedCouple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.fSharedIfSecond",
        "$n.fSharedIfFirst"
      ]
    },
    {
      "id": "motherUncondRaw",
      "op": "math.add",
      "args": [
        "$n.motherOwn3",
        "$n.motherSharedCouple"
      ]
    },
    {
      "id": "fatherUncondRaw",
      "op": "math.add",
      "args": [
        "$n.fatherOwn3",
        "$n.fatherSharedCouple"
      ]
    },
    {
      "id": "mUncondFirst",
      "op": "math.min",
      "args": [
        "$n.motherUncondRaw",
        "$n.remUncondPool"
      ]
    },
    {
      "id": "remPoolAfterM",
      "op": "math.sub",
      "args": [
        "$n.remUncondPool",
        "$n.mUncondFirst"
      ]
    },
    {
      "id": "fUncondSecond",
      "op": "math.min",
      "args": [
        "$n.fatherUncondRaw",
        "$n.remPoolAfterM"
      ]
    },
    {
      "id": "fUncondFirst",
      "op": "math.min",
      "args": [
        "$n.fatherUncondRaw",
        "$n.remUncondPool"
      ]
    },
    {
      "id": "remPoolAfterF",
      "op": "math.sub",
      "args": [
        "$n.remUncondPool",
        "$n.fUncondFirst"
      ]
    },
    {
      "id": "mUncondSecond",
      "op": "math.min",
      "args": [
        "$n.motherUncondRaw",
        "$n.remPoolAfterF"
      ]
    },
    {
      "id": "motherUncondCouple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.mUncondFirst",
        "$n.mUncondSecond"
      ]
    },
    {
      "id": "fatherUncondCouple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.fUncondSecond",
        "$n.fUncondFirst"
      ]
    },
    {
      "id": "motherUncondSingle",
      "op": "math.min",
      "args": [
        "$in.motherMonths",
        "$n.remUncondPool"
      ]
    },
    {
      "id": "motherUncondMonths",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.motherUncondSingle",
        "$n.motherUncondCouple"
      ]
    },
    {
      "id": "fatherUncondMonths",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.zero",
        "$n.fatherUncondCouple"
      ]
    },
    {
      "id": "motherBeyondMonths",
      "op": "math.sub",
      "args": [
        "$in.motherMonths",
        "$n.motherUncondMonths"
      ]
    },
    {
      "id": "fatherBeyondMonths",
      "op": "math.sub",
      "args": [
        "$in.fatherMonths",
        "$n.fatherUncondMonths"
      ]
    },
    {
      "id": "m80Single",
      "op": "math.min",
      "args": [
        "$n.motherUncondMonths",
        "$n.remaining80Months"
      ]
    },
    {
      "id": "m80CoupleFirst",
      "op": "math.min",
      "args": [
        "$n.motherOwn3",
        "$n.remaining80Months"
      ]
    },
    {
      "id": "rem80AfterM",
      "op": "math.sub",
      "args": [
        "$n.remaining80Months",
        "$n.m80CoupleFirst"
      ]
    },
    {
      "id": "f80CoupleSecond",
      "op": "math.min",
      "args": [
        "$n.fatherOwn3",
        "$n.rem80AfterM"
      ]
    },
    {
      "id": "f80CoupleFirst",
      "op": "math.min",
      "args": [
        "$n.fatherOwn3",
        "$n.remaining80Months"
      ]
    },
    {
      "id": "rem80AfterF",
      "op": "math.sub",
      "args": [
        "$n.remaining80Months",
        "$n.f80CoupleFirst"
      ]
    },
    {
      "id": "m80CoupleSecond",
      "op": "math.min",
      "args": [
        "$n.motherOwn3",
        "$n.rem80AfterF"
      ]
    },
    {
      "id": "m80Couple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.m80CoupleFirst",
        "$n.m80CoupleSecond"
      ]
    },
    {
      "id": "f80Couple",
      "op": "logic.if",
      "args": [
        "$n.motherFirst",
        "$n.f80CoupleSecond",
        "$n.f80CoupleFirst"
      ]
    },
    {
      "id": "mother80Months",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.m80Single",
        "$n.m80Couple"
      ]
    },
    {
      "id": "father80Months",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.zero",
        "$n.f80Couple"
      ]
    },
    {
      "id": "mother30UncondMonths",
      "op": "math.sub",
      "args": [
        "$n.motherUncondMonths",
        "$n.mother80Months"
      ]
    },
    {
      "id": "father30UncondMonths",
      "op": "math.sub",
      "args": [
        "$n.fatherUncondMonths",
        "$n.father80Months"
      ]
    },
    {
      "id": "motherLowIncomeEligible",
      "op": "logic.lt",
      "args": [
        "$in.motherAnnualIncomeEur",
        "$p.lowIncomeThresholdCents"
      ]
    },
    {
      "id": "fatherLowIncomeEligible",
      "op": "logic.lt",
      "args": [
        "$in.fatherAnnualIncomeEur",
        "$p.lowIncomeThresholdCents"
      ]
    },
    {
      "id": "mother30LowMonths",
      "op": "logic.if",
      "args": [
        "$n.motherLowIncomeEligible",
        "$n.motherBeyondMonths",
        "$n.zero"
      ]
    },
    {
      "id": "motherUnpaidMonths",
      "op": "logic.if",
      "args": [
        "$n.motherLowIncomeEligible",
        "$n.zero",
        "$n.motherBeyondMonths"
      ]
    },
    {
      "id": "father30LowMonths",
      "op": "logic.if",
      "args": [
        "$n.fatherLowIncomeEligible",
        "$n.fatherBeyondMonths",
        "$n.zero"
      ]
    },
    {
      "id": "fatherUnpaidMonths",
      "op": "logic.if",
      "args": [
        "$n.fatherLowIncomeEligible",
        "$n.zero",
        "$n.fatherBeyondMonths"
      ]
    },
    {
      "id": "motherMonthsSafe",
      "op": "math.max",
      "args": [
        "$in.motherMonths",
        "$n.one"
      ]
    },
    {
      "id": "motherBaseNum",
      "op": "math.mul",
      "args": [
        "$n.motherRmggNum",
        "$in.motherPaidDays"
      ]
    },
    {
      "id": "motherDenScale",
      "op": "math.mul",
      "args": [
        "$n.motherRmggDen",
        "$n.motherMonthsSafe"
      ]
    },
    {
      "id": "motherDen100",
      "op": "math.mul",
      "args": [
        "$n.motherDenScale",
        "$n.hundred"
      ]
    },
    {
      "id": "motherNum80a",
      "op": "math.mul",
      "args": [
        "$n.motherBaseNum",
        "$n.mother80Months"
      ]
    },
    {
      "id": "motherNum80",
      "op": "math.mul",
      "args": [
        "$n.motherNum80a",
        "$n.eighty"
      ]
    },
    {
      "id": "motherGross80Cents",
      "op": "math.divRound",
      "args": [
        "$n.motherNum80",
        "$n.motherDen100"
      ]
    },
    {
      "id": "motherNum30ua",
      "op": "math.mul",
      "args": [
        "$n.motherBaseNum",
        "$n.mother30UncondMonths"
      ]
    },
    {
      "id": "motherNum30u",
      "op": "math.mul",
      "args": [
        "$n.motherNum30ua",
        "$n.thirty"
      ]
    },
    {
      "id": "motherGross30UncondCents",
      "op": "math.divRound",
      "args": [
        "$n.motherNum30u",
        "$n.motherDen100"
      ]
    },
    {
      "id": "motherNum30la",
      "op": "math.mul",
      "args": [
        "$n.motherBaseNum",
        "$n.mother30LowMonths"
      ]
    },
    {
      "id": "motherNum30l",
      "op": "math.mul",
      "args": [
        "$n.motherNum30la",
        "$n.thirty"
      ]
    },
    {
      "id": "motherGross30LowCents",
      "op": "math.divRound",
      "args": [
        "$n.motherNum30l",
        "$n.motherDen100"
      ]
    },
    {
      "id": "motherGross30TotalCents",
      "op": "math.add",
      "args": [
        "$n.motherGross30UncondCents",
        "$n.motherGross30LowCents"
      ]
    },
    {
      "id": "motherTotalGrossCents",
      "op": "math.add",
      "args": [
        "$n.motherGross80Cents",
        "$n.motherGross30TotalCents"
      ]
    },
    {
      "id": "motherFullSalaryEquivCents",
      "op": "math.divRound",
      "args": [
        "$n.motherBaseNum",
        "$n.motherRmggDen"
      ]
    },
    {
      "id": "motherGrossGapCents",
      "op": "math.sub",
      "args": [
        "$n.motherFullSalaryEquivCents",
        "$n.motherTotalGrossCents"
      ]
    },
    {
      "id": "motherIsIrpef23",
      "op": "logic.eq",
      "args": [
        "$in.motherIrpefPct",
        "23"
      ]
    },
    {
      "id": "motherIsIrpef33",
      "op": "logic.eq",
      "args": [
        "$in.motherIrpefPct",
        "33"
      ]
    },
    {
      "id": "motherIsIrpef43",
      "op": "logic.eq",
      "args": [
        "$in.motherIrpefPct",
        "43"
      ]
    },
    {
      "id": "motherRate43",
      "op": "logic.if",
      "args": [
        "$n.motherIsIrpef43",
        "$n.fortyThree",
        "$n.zero"
      ]
    },
    {
      "id": "motherRate33",
      "op": "logic.if",
      "args": [
        "$n.motherIsIrpef33",
        "$n.thirtyThree",
        "$n.motherRate43"
      ]
    },
    {
      "id": "motherIrpefRate",
      "op": "logic.if",
      "args": [
        "$n.motherIsIrpef23",
        "$n.twentyThree",
        "$n.motherRate33"
      ]
    },
    {
      "id": "motherIrpefNum",
      "op": "math.mul",
      "args": [
        "$n.motherTotalGrossCents",
        "$n.motherIrpefRate"
      ]
    },
    {
      "id": "motherEstIrpefCents",
      "op": "math.divRound",
      "args": [
        "$n.motherIrpefNum",
        "$n.hundred"
      ]
    },
    {
      "id": "motherEstNetCents",
      "op": "math.sub",
      "args": [
        "$n.motherTotalGrossCents",
        "$n.motherEstIrpefCents"
      ]
    },
    {
      "id": "fatherMonthsSafe",
      "op": "math.max",
      "args": [
        "$in.fatherMonths",
        "$n.one"
      ]
    },
    {
      "id": "fatherBaseNum",
      "op": "math.mul",
      "args": [
        "$n.fatherRmggNum",
        "$in.fatherPaidDays"
      ]
    },
    {
      "id": "fatherDenScale",
      "op": "math.mul",
      "args": [
        "$n.fatherRmggDen",
        "$n.fatherMonthsSafe"
      ]
    },
    {
      "id": "fatherDen100",
      "op": "math.mul",
      "args": [
        "$n.fatherDenScale",
        "$n.hundred"
      ]
    },
    {
      "id": "fatherNum80a",
      "op": "math.mul",
      "args": [
        "$n.fatherBaseNum",
        "$n.father80Months"
      ]
    },
    {
      "id": "fatherNum80",
      "op": "math.mul",
      "args": [
        "$n.fatherNum80a",
        "$n.eighty"
      ]
    },
    {
      "id": "fatherGross80Cents",
      "op": "math.divRound",
      "args": [
        "$n.fatherNum80",
        "$n.fatherDen100"
      ]
    },
    {
      "id": "fatherNum30ua",
      "op": "math.mul",
      "args": [
        "$n.fatherBaseNum",
        "$n.father30UncondMonths"
      ]
    },
    {
      "id": "fatherNum30u",
      "op": "math.mul",
      "args": [
        "$n.fatherNum30ua",
        "$n.thirty"
      ]
    },
    {
      "id": "fatherGross30UncondCents",
      "op": "math.divRound",
      "args": [
        "$n.fatherNum30u",
        "$n.fatherDen100"
      ]
    },
    {
      "id": "fatherNum30la",
      "op": "math.mul",
      "args": [
        "$n.fatherBaseNum",
        "$n.father30LowMonths"
      ]
    },
    {
      "id": "fatherNum30l",
      "op": "math.mul",
      "args": [
        "$n.fatherNum30la",
        "$n.thirty"
      ]
    },
    {
      "id": "fatherGross30LowCents",
      "op": "math.divRound",
      "args": [
        "$n.fatherNum30l",
        "$n.fatherDen100"
      ]
    },
    {
      "id": "fatherGross30TotalCents",
      "op": "math.add",
      "args": [
        "$n.fatherGross30UncondCents",
        "$n.fatherGross30LowCents"
      ]
    },
    {
      "id": "fatherTotalGrossCents",
      "op": "math.add",
      "args": [
        "$n.fatherGross80Cents",
        "$n.fatherGross30TotalCents"
      ]
    },
    {
      "id": "fatherFullSalaryEquivCents",
      "op": "math.divRound",
      "args": [
        "$n.fatherBaseNum",
        "$n.fatherRmggDen"
      ]
    },
    {
      "id": "fatherGrossGapCents",
      "op": "math.sub",
      "args": [
        "$n.fatherFullSalaryEquivCents",
        "$n.fatherTotalGrossCents"
      ]
    },
    {
      "id": "fatherIsIrpef23",
      "op": "logic.eq",
      "args": [
        "$in.fatherIrpefPct",
        "23"
      ]
    },
    {
      "id": "fatherIsIrpef33",
      "op": "logic.eq",
      "args": [
        "$in.fatherIrpefPct",
        "33"
      ]
    },
    {
      "id": "fatherIsIrpef43",
      "op": "logic.eq",
      "args": [
        "$in.fatherIrpefPct",
        "43"
      ]
    },
    {
      "id": "fatherRate43",
      "op": "logic.if",
      "args": [
        "$n.fatherIsIrpef43",
        "$n.fortyThree",
        "$n.zero"
      ]
    },
    {
      "id": "fatherRate33",
      "op": "logic.if",
      "args": [
        "$n.fatherIsIrpef33",
        "$n.thirtyThree",
        "$n.fatherRate43"
      ]
    },
    {
      "id": "fatherIrpefRate",
      "op": "logic.if",
      "args": [
        "$n.fatherIsIrpef23",
        "$n.twentyThree",
        "$n.fatherRate33"
      ]
    },
    {
      "id": "fatherIrpefNum",
      "op": "math.mul",
      "args": [
        "$n.fatherTotalGrossCents",
        "$n.fatherIrpefRate"
      ]
    },
    {
      "id": "fatherEstIrpefCents",
      "op": "math.divRound",
      "args": [
        "$n.fatherIrpefNum",
        "$n.hundred"
      ]
    },
    {
      "id": "fatherEstNetCents",
      "op": "math.sub",
      "args": [
        "$n.fatherTotalGrossCents",
        "$n.fatherEstIrpefCents"
      ]
    },
    {
      "id": "totalStatutoryMonths",
      "op": "math.add",
      "args": [
        "$in.motherMonths",
        "$in.fatherMonths"
      ]
    },
    {
      "id": "totalPaidDays",
      "op": "math.add",
      "args": [
        "$in.motherPaidDays",
        "$in.fatherPaidDays"
      ]
    },
    {
      "id": "total80Months",
      "op": "math.add",
      "args": [
        "$n.mother80Months",
        "$n.father80Months"
      ]
    },
    {
      "id": "total30UncondMonths",
      "op": "math.add",
      "args": [
        "$n.mother30UncondMonths",
        "$n.father30UncondMonths"
      ]
    },
    {
      "id": "total30LowMonths",
      "op": "math.add",
      "args": [
        "$n.mother30LowMonths",
        "$n.father30LowMonths"
      ]
    },
    {
      "id": "totalUnpaidMonths",
      "op": "math.add",
      "args": [
        "$n.motherUnpaidMonths",
        "$n.fatherUnpaidMonths"
      ]
    },
    {
      "id": "totalGross80Cents",
      "op": "math.add",
      "args": [
        "$n.motherGross80Cents",
        "$n.fatherGross80Cents"
      ]
    },
    {
      "id": "totalGross30Cents",
      "op": "math.add",
      "args": [
        "$n.motherGross30TotalCents",
        "$n.fatherGross30TotalCents"
      ]
    },
    {
      "id": "totalGrossIndemnityCents",
      "op": "math.add",
      "args": [
        "$n.motherTotalGrossCents",
        "$n.fatherTotalGrossCents"
      ],
      "requires": [
        "$n.guardBirthAge",
        "$n.guardPriorUsed80",
        "$n.guardSingleFather",
        "$n.guardMotherCap",
        "$n.guardFatherCap",
        "$n.guardCoupleCap",
        "$n.guardMotherDays",
        "$n.guardFatherDays"
      ]
    },
    {
      "id": "totalFullSalaryEquivCents",
      "op": "math.add",
      "args": [
        "$n.motherFullSalaryEquivCents",
        "$n.fatherFullSalaryEquivCents"
      ]
    },
    {
      "id": "totalGrossGapCents",
      "op": "math.add",
      "args": [
        "$n.motherGrossGapCents",
        "$n.fatherGrossGapCents"
      ]
    },
    {
      "id": "totalEstIrpefCents",
      "op": "math.add",
      "args": [
        "$n.motherEstIrpefCents",
        "$n.fatherEstIrpefCents"
      ]
    },
    {
      "id": "totalEstNetCents",
      "op": "math.add",
      "args": [
        "$n.motherEstNetCents",
        "$n.fatherEstNetCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalGrossIndemnityCents",
      "ref": "$n.totalGrossIndemnityCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalEstNetCents",
      "ref": "$n.totalEstNetCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalEstIrpefCents",
      "ref": "$n.totalEstIrpefCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGross80Cents",
      "ref": "$n.totalGross80Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGross30Cents",
      "ref": "$n.totalGross30Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalFullSalaryEquivCents",
      "ref": "$n.totalFullSalaryEquivCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalGrossGapCents",
      "ref": "$n.totalGrossGapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "employeeInpsCents",
      "ref": "$n.zero",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "base80Months",
      "ref": "$n.base80Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "remaining80Months",
      "ref": "$n.remaining80Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "fatherBonusUnlocked",
      "ref": "$n.fatherBonusUnlocked",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "motherRmggDailyCents",
      "ref": "$n.motherRmggDailyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherRmggDailyCents",
      "ref": "$n.fatherRmggDailyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "mother80Months",
      "ref": "$n.mother80Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "mother30UncondMonths",
      "ref": "$n.mother30UncondMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "mother30LowMonths",
      "ref": "$n.mother30LowMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "motherUnpaidMonths",
      "ref": "$n.motherUnpaidMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "father80Months",
      "ref": "$n.father80Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "father30UncondMonths",
      "ref": "$n.father30UncondMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "father30LowMonths",
      "ref": "$n.father30LowMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "fatherUnpaidMonths",
      "ref": "$n.fatherUnpaidMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "motherLowIncomeEligible",
      "ref": "$n.motherLowIncomeEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "fatherLowIncomeEligible",
      "ref": "$n.fatherLowIncomeEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "motherGross80Cents",
      "ref": "$n.motherGross80Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherGross30UncondCents",
      "ref": "$n.motherGross30UncondCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherGross30LowCents",
      "ref": "$n.motherGross30LowCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherGross30TotalCents",
      "ref": "$n.motherGross30TotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherTotalGrossCents",
      "ref": "$n.motherTotalGrossCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherFullSalaryEquivCents",
      "ref": "$n.motherFullSalaryEquivCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherGrossGapCents",
      "ref": "$n.motherGrossGapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherEstIrpefCents",
      "ref": "$n.motherEstIrpefCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "motherEstNetCents",
      "ref": "$n.motherEstNetCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherGross80Cents",
      "ref": "$n.fatherGross80Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherGross30UncondCents",
      "ref": "$n.fatherGross30UncondCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherGross30LowCents",
      "ref": "$n.fatherGross30LowCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherGross30TotalCents",
      "ref": "$n.fatherGross30TotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherTotalGrossCents",
      "ref": "$n.fatherTotalGrossCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherFullSalaryEquivCents",
      "ref": "$n.fatherFullSalaryEquivCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherGrossGapCents",
      "ref": "$n.fatherGrossGapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherEstIrpefCents",
      "ref": "$n.fatherEstIrpefCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fatherEstNetCents",
      "ref": "$n.fatherEstNetCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalStatutoryMonths",
      "ref": "$n.totalStatutoryMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalPaidDays",
      "ref": "$n.totalPaidDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "total80Months",
      "ref": "$n.total80Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "total30UncondMonths",
      "ref": "$n.total30UncondMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "total30LowMonths",
      "ref": "$n.total30LowMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalUnpaidMonths",
      "ref": "$n.totalUnpaidMonths",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGrossIndemnityCents",
          "totalEstNetCents",
          "totalGross80Cents",
          "totalGross30Cents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "it-01-jan-31d-80pct-default",
      "it-02-std-30d-month-80pct",
      "it-03-feb-28d-month-80pct",
      "it-04-3m-90d-80pct-23irpef",
      "it-05-couple-9m-mother6-father3-33irpef",
      "it-06-couple-11m-high-income-unpaid",
      "it-07-couple-11m-low-income-30pct",
      "it-08-couple-10m-father2-no-bonus",
      "it-09-couple-higher-salary-priority",
      "it-10-couple-father-priority-split-80",
      "it-11-couple-nontransferable-80-cap",
      "it-12-father-7th-month-above-threshold",
      "it-13-father-7th-month-below-threshold",
      "it-14-single-11m-low-19885-12",
      "it-15-single-11m-cliff-19885-13",
      "it-16-single-3m-80pct-post2024",
      "it-17-single-9m-high-income",
      "it-18-age-5-eligible-80pct",
      "it-19-age-6-cliff-drops-to-30pct",
      "it-20-age-13-2026-extension-30pct",
      "it-21-cohort-2024-2m-80pct",
      "it-22-cohort-2023-1m-80pct",
      "it-23-cohort-pre2023-0m-80pct",
      "it-24-dual-cohort-birth2024-mand2025",
      "it-25-dual-cohort-birth2025-mand-none",
      "it-26-prior-used-80-1m-remaining-2m",
      "it-27-prior-used-80-3m-remaining-0m",
      "it-28-operaio-divisor-26-13d",
      "it-29-custom-divisor-22-10d",
      "it-30-direct-daily-rmgg-33irpef",
      "it-31-irpef-0pct-notax-43pct-high",
      "it-32-zero-months-zero-days-clean"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
