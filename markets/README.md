# Order Flow: capital markets, step by step

An interactive course with 68 lessons in 10 modules: one for every term in the capital-markets trading glossary (equities and market microstructure, options and volatility, futures, commodities and fixed income, crypto and digital assets, prediction markets), plus modules on liquidity and market impact, market plumbing, credit/rates/FX, risk and quant strategies, and structured, hybrid and tokenized assets.

Every lesson follows one fictional listed company, **Kopi Nusa (KOPI)** on the Nusa Stock Exchange (the same island as `../econ`), plus Pak Budi the coffee farmer, Pasar Market Making and Ombak Capital. Every chart is computed live from small, transparent models in `js/kit.js` (Black-Scholes, an order book, x·y = k, LMSR, bond maths), so the numbers agree across lessons. The models are teaching toys, not forecasts or trading advice. It shares the engine and look of `../econ`, `../corpfin` and `../ml-llm` (Notion palette, light and dark) and is plain HTML/JS with no build step.

- `index.html`: layout and styles
- `js/engine.js`: course catalog, 2D scene kit, step player, cheatsheet, progress (stored under `of-*` keys)
- `js/kit.js`: the market models (`path`, `book`/`walk`, `bs`/`greeks`/`iv`/`payoff`, `smile`, `fwd`, `bondPx`/`dur`/`cvx`, `ns` yield curves, `amm`, `funding`, `lmsr*`, `squeeze`, `sqrtImpact`, `acSchedule`, `execSim`) and chart helpers (`ladder`, `candles`, tables, waterfalls, timelines)
- `js/lessons-01.js` … `lessons-10.js`: lesson content, one file per module
- `js/sources.js`: papers, regulator and exchange documentation, encyclopedia entries and FRED data for every lesson
- `js/lab.js`: the Trading Lab: *Make a market*, *Option payoff builder*, *AMM vs order book*, *Run a prediction market*, *Execute a big order*

Modules: 01 Equities & Market Microstructure · 02 Options & Volatility · 03 Futures, Commodities & Fixed Income · 04 Crypto & Digital Assets · 05 Prediction Markets & Alternative Venues · 06 Liquidity & Market Impact (liquidity vacuums and flash crashes, the square-root impact law, temporary vs permanent impact, Kyle's lambda, order flow imbalance, VWAP/TWAP/implementation shortfall, icebergs, spoofing and phantom depth) · 07 Market Plumbing (order types, auctions, NBBO and fragmentation, PFOF, HFT, clearing and T+1, index rebalancing) · 08 Credit, Rates & FX (credit spreads, CDS, interest-rate swaps, repo and SOFR, FX forwards and interest parity, the carry trade) · 09 Risk, Portfolio & Quant (beta and hedging, VaR and expected shortfall, Sharpe and drawdowns, Kelly sizing, factor investing, pairs trading, VIX products) · 10 Structured, Hybrid & Tokenized Assets (securitization and MBS, tranching and CLOs, inflation-linked bonds, convertible bonds, staking and liquid staking, tokenized real-world assets).

Landing page at `#/`. Deep links: `#/order-book/4`, `#/lab/options`, `#/cheatsheet`. Keys: ← → step · R replay · Space pause · T theme · Ctrl K search.
