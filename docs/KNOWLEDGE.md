# 專案知識庫 — `it-congedo-parentale`

## 🎯 願景、憲法與真人原話
- 遵循 `C:\projects\AGENTS.md` 與 `R274 r3 #3431` Truth-First Constitution：先完成 `docs/LAW-SPEC.md` 並通過獨立 R0 雙核，再建置 `calculator-kit v1.1.0` 單一真相來源試算器。

## 💡 給人看的技術真相與決策依據
- **2026 義大利重大修法**：Legge di Bilancio 2026 (L. 199/2025 Art. 1 c. 219) 將受僱勞工育兒假上限由 12 歲延長至 **14 歲**（6–13 歲給付 30%，80% 仍限 6 歲內），並將 IRPEF 第二級距（`> €28,000` 至 `≤ €50,000`）由 35% 降至 **33%**。
- **法定月數 vs 實際計薪日分離（Circolare INPS 130/2026）**：1 月 1–31 日整月消耗 1 個法定月、實際給付 **31 天**（`€1,984.00` 而非 `€1,920.00`），避免硬套 `1 月 = 30 天` 或 `operaio = 26 天` 造成靜態誤差。
- **父親第 7 個月門檻**：雙親不可轉讓額度為各 3 個月＋共用 3 個月；若母親請 0 個月、父親請滿 7 個月，父親第 7 個月仍須通過 `€19,885.13` 低所得門檻才領 30%，否則為 0%。

## ⭐ 核心決策與踩坑解法
- `descriptor.json` 與 `calc-descriptor.js` 由同一支腳本同步輸出，保證 `assert.deepStrictEqual` 零漂移。
- 初始 `optIn` 採 `OPTIN_GEN_KEY → OPTIN_KEY → STORAGE_V2_KEY → LANG_KEY` 四階段原子寫入與世代防呆回滾，確保 `QuotaExceededError` 或雙分頁衝突時零殘留、零誤刪。

## 📥 近期收件區
- `2026-12-30`：完成 R0 雙核（Codex `01a2c774-3bc9-76f2-99ca-91aa5a04c60b` 全部 P0/P1/P2 修訂）與 `calculator-kit v1.1.0` 初版建置。
