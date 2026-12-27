# Attack Surface: cyber security from the foundations

An interactive course with 36 lessons in 8 modules (144 animated steps) and a Lab with 8 hands-on simulations. No background needed: it starts with bytes, programs, networks and one web request, and only then moves on to security.

Every lesson follows **Kopi Nusa**, the coffee company from `../econ` and `../markets`: Sari (founder), Dewi (its first security engineer), Budi (finance) and Malam (the attacker). Numbers are computed live by small real models in `js/kit.js`: SHA-256, Caesar and XOR, toy Diffie-Hellman and RSA, password entropy and cracking time, a first-match firewall, a mini SQL `WHERE` evaluator, a worm in a 24-machine office, and alert base rates. It shares the engine and look of `../markets` and `../ml-llm` (Notion palette, light and dark) and is plain HTML/JS with no build step.

It is defensive and educational. All domains end in `.example`, the attacks run only against pretend systems inside the page, and nothing typed in the Lab is sent or stored.

- `index.html`: layout and styles
- `js/engine.js`: course catalog, 2D scene kit, step player, cheatsheet, progress (stored under `as-*` keys)
- `js/kit.js`: the models and drawing helpers (`g.host`, `g.code`, `CS.seq` for sequence diagrams, `CS.add` to register a lesson)
- `js/lessons-01.js` … `lessons-08.js`: lesson content, one file per module
- `js/sources.js`: standards (NIST, RFCs), OWASP and CISA guidance, papers and incidents for every lesson
- `js/lab.js`: the Lab

Modules: 01 How Computers Work, Just Enough · 02 Thinking Like a Defender · 03 Cryptography · 04 Identity & Access · 05 Network Security · 06 Software & Web Security · 07 How Attacks Unfold · 08 Detect, Respond, Recover

Lab: *Break a cipher* · *Hash playground* · *Password strength* · *Firewall builder* · *SQL injection* · *Phishing inbox* · *Outbreak* · *Night shift*

To add a lesson: put its id in `MODULES` in `engine.js`, call `CS.add({...})` with one view in `v` per step, and add its links in `sources.js`.

Landing page at `#/`. Deep links: `#/hashing/2`, `#/lab/firewall`, `#/cheatsheet`. Keys: ← → step · R replay · Space pause · T theme · Ctrl K search.
