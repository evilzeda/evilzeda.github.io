# Money Machine: how the economy works, step by step

An interactive course with 98 lessons in 13 modules, inspired by Ray Dalio's 30-minute video *How the Economic Machine Works*, and expanded with money supply, banking, bonds, the yield curve, the Taylor rule, a history of financial crises (Rome 33 AD to COVID-19 and SVB 2023) how the dollar became the world's currency, and how commercial and central banks operate (balance sheets, capital, liquidity, payments, the rate corridor, open market operations, reserve requirements, FX intervention, QE), with Bank Indonesia as the running real-world example. Modules 11–12 cover research-level topics from Rustam Jamilov's PhD courses (financial accelerator, macro-banking, heterogeneous banks, heterogeneous households and firms, HANK/TANK, granularity, global imbalances) in toy-model form.

Every lesson follows one fictional island economy, **Nusa** (Sari's coffee stall, Budi the rice farmer, Bank Nusa and the Central Bank of Nusa), and every chart is computed live from a few small, transparent models in `js/kit.js`, so the short cycle, the long cycle and the deleveraging all agree. The models are teaching toys, not forecasts. It shares the engine and look of `../corpfin` and `../ml-llm` (Notion palette, light and dark) and is plain HTML/JS with no build step.

- `index.html`: layout and styles
- `js/engine.js`: course catalog, 2D scene kit, step player, cheatsheet, progress (progress is stored under `mm-*` keys)
- `js/kit.js`: the economy models (`forces`, `machine` long-term debt cycle, `cbStep` quarterly short cycle + Taylor rule, `delev` four-lever deleveraging, `bankStep` a commercial bank year by year, `accel`/`bankSpiral`/`reversal` financial frictions, `households`/`tank`/`granular` heterogeneous agents, plus `loan`, `bond`, `banks`) and chart helpers
- `js/lessons-01.js` … `lessons-13.js`: lesson content, one file per module (07 and 08 are history; their price series are approximate)
- `js/sources.js`: Dalio video timestamps, central-bank explainers, classic papers and FRED data series for every lesson
- `js/lab.js`: the Machine Lab: *Be the central bank*, *Run a bank*, *Financial accelerator*, *Sell the loan?* (AI data-center loan sales, lesson 9.9), *Yield curve* (Module 13), *Deleveraging mixer*, *Long-cycle builder*

Modules: 01 Transactions, Markets & Government · 02 Credit, Loans & Interest · 03 Money, Banks & Money Supply · 04 Interest Rates & the Central Bank · 05 Core Forces & Cycles · 06 Deleveraging & Policy Levers · 07 Financial Crises Through History · 08 The Dollar & the World · 09 Commercial Banks · 10 Central Banks · 11 Financial Frictions & Macro-Banking · 12 Heterogeneous Agents.

Landing page at `#/`. Deep links: `#/long-cycle/2`, `#/lab/delev`, `#/cheatsheet`. Keys: ← → step · R replay · Space pause · T theme · Ctrl K search.
