# Order Flow: capital markets, step by step

An interactive course with 42 lessons in 6 modules: one for every term in the capital-markets trading glossary (equities and market microstructure, options and volatility, futures, commodities and fixed income, crypto and digital assets, prediction markets), plus a module on liquidity and market impact.

Every lesson follows one fictional listed company, **Kopi Nusa (KOPI)** on the Nusa Stock Exchange (the same island as `../econ`), plus Pak Budi the coffee farmer, Pasar Market Making and Ombak Capital. Every chart is computed live from small, transparent models in `js/kit.js` (Black-Scholes, an order book, x·y = k, LMSR, bond maths), so the numbers agree across lessons. The models are teaching toys, not forecasts or trading advice. It shares the engine and look of `../econ`, `../corpfin` and `../ml-llm` (Notion palette, light and dark) and is plain HTML/JS with no build step.

- `index.html`: layout and styles
- `js/engine.js`: course catalog, 2D scene kit, step player, cheatsheet, progress (stored under `of-*` keys)
- `js/kit.js`: the market models (`path`, `book`/`walk`, `bs`/`greeks`/`iv`/`payoff`, `smile`, `fwd`, `bondPx`/`dur`/`cvx`, `ns` yield curves, `amm`, `funding`, `lmsr*`, `squeeze`, `sqrtImpact`, `acSchedule`, `execSim`) and chart helpers (`ladder`, `candles`, tables, waterfalls, timelines)
- `js/lessons-01.js` … `lessons-06.js`: lesson content, one file per module
- `js/sources.js`: papers, regulator and exchange documentation, encyclopedia entries and FRED data for every lesson
- `js/lab.js`: the Trading Lab: *Make a market*, *Option payoff builder*, *AMM vs order book*, *Run a prediction market*, *Execute a big order*

Modules: 01 Equities & Market Microstructure · 02 Options & Volatility · 03 Futures, Commodities & Fixed Income · 04 Crypto & Digital Assets · 05 Prediction Markets & Alternative Venues · 06 Liquidity & Market Impact (liquidity vacuums and flash crashes, the square-root impact law, temporary vs permanent impact, Kyle's lambda, order flow imbalance, VWAP/TWAP/implementation shortfall, icebergs, spoofing and phantom depth).

Landing page at `#/`. Deep links: `#/order-book/4`, `#/lab/options`, `#/cheatsheet`. Keys: ← → step · R replay · Space pause · T theme · Ctrl K search.
