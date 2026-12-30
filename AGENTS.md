# `it-congedo-parentale` — App Agent Rules

- Follow `C:\projects\AGENTS.md`, `C:\projects\webApp\AGENTS.md`, and `docs/LAW-SPEC.md` (`R0-VERIFIED`).
- Pure static `calculator-kit v1.1.0` app (`M05` model, `it-IT` default + `en`, EUR cents `BigInt` exact arithmetic).
- Keep `tools/calculator-kit/descriptor.json` and `calc-descriptor.js` strictly identical (`assert.deepStrictEqual`).
- Never silently clamp or auto-mutate inputs; preserve strict opt-in storage with 4-stage atomic rollback and generation-fenced cross-tab protection.
