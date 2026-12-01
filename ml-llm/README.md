# Beyond Curve

ML & LLM step by step.

An interactive course with 88 lessons in 14 modules, from linear regression to attention, transformers, context windows, RAG and agents, followed by the statistics behind trustworthy decisions: probability, hypothesis testing, A/B tests, bandits and switchback experiments. Every lesson is a step-by-step story told with animated SVG diagrams, and every lesson links to the original papers and the best explainers for the full reading. It shares the look of `../sysdesign` (Notion palette, light and dark) and is plain HTML/JS with no build step.

- `index.html`: layout and styles
- `js/engine.js`: course catalog, 2D scene kit (plots, boxes, arrows, heatmaps, token chips, networks), step player, cheatsheet, progress
- `js/lessons-01.js` … `lessons-16.js`: lesson content. Display order and numbering come from `MODULES` in `engine.js`; files 11–13 hold the statistics modules (shown first), 14 holds module 04 plus additions to module 01, 15 holds ML additions, 16 holds LLM additions. Most visuals are computed live. `lessons-11.js` defines `ML.ST`, the shared statistics kit
- `js/lab.js` + `js/lab2.js`: the Lab, 21 hands-on simulations in the spirit of Brown University’s Seeing Theory (coin & die, distributions, CLT, CI coverage, Bayes, p-values, shuffle test, peeking, bandits, switchback, regression, likelihood, MCMC, shrinkage, forecasting, survival, confounding, threshold & imbalance, tuning race, MoE router, speculative decoding). `lab2.js` registers into `ML.labKit`
- `js/sources.js`: papers and further reading for every lesson

Modules (statistics first, since everything else builds on it): 01 Probability & Inference (+ maximum likelihood, MCMC, hierarchical models) · 02 Statistical Testing · 03 Experimentation · 04 Regression, Time & Causality (correlation & regression inference, time series, survival analysis, causal graphs & propensity scores, uplift) · 05 Foundations (+ data prep & leakage, hyperparameter tuning, ML in production) · 06 Supervised Learning (+ imbalance & calibration, explainability, recommender systems) · 07 Trees & Ensembles · 08 Unsupervised Learning (+ anomaly detection) · 09 Neural Networks (+ contrastive learning, graph neural networks) · 10 Beyond Labels · 11 How LLMs Read · 12 Inside the Transformer (+ mixture of experts, fast inference) · 13 Making LLMs Useful (+ reasoning models, LLM evaluation, prompting & structured output, distillation & synthetic data, interpretability) · 14 Images & Video (+ vision-language & speech).

Landing page at `#/`. Deep links: `#/attention/3`, `#/switchback/2`, `#/lab`, `#/lab/bandit`, `#/cheatsheet`. Keys: ← → step · R replay · Space pause · T theme · Ctrl K search.
