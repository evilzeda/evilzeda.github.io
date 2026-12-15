/* Master Plan · play against the coach */
(function () {
  const { $, $$, esc, i } = MP, app = () => $("#app");
  const LV = [["Newcomer", 0, 1], ["Casual", 3, 3], ["Club", 8, 6], ["Strong club", 13, 9], ["Full strength", 20, 14]];
  const STOP = { mist: ["Mistakes", 10], blun: ["Big mistakes", 18], none: ["Never", 999] };
  const rnd = a => { let t = Math.random() * a.reduce((s, x) => s + x.n, 0); return a.find(x => (t -= x.n) <= 0) || a[0]; };
  MP.coach = q => {
    const pref = MP.get("coach", { side: "w", lv: 1, stop: "mist", bar: false });
    let c, G, A, pl, v, tk = 0, hold = null, msg = null, thinking = false, hintN = 0, dead = false, arrows = [], marks = {};
    document.title = "Play the coach · Master Plan";
    const opts = `<option value="">The starting position</option><optgroup label="Openings">${MP.openings.map(o => `<option value="o:${o.id}">${esc(o.name)}</option>`).join("")}</optgroup><optgroup label="Positions from master games">${MP.games.map(g => `<option value="g:${g.id}">${esc(g.w.split(" ").pop())} – ${esc(g.b.split(" ").pop())}, ${g.y}</option>`).join("")}</optgroup>`;
    app().innerHTML = `<div class="app two"><main class="center"><header class="card lhead"><div class="lh-row"><div><h1>Play the coach</h1><p class="sub" id="ttl"></p></div><div class="chips"><span class="chip c-yellow" id="clv"></span><span class="chip c-blue" id="copn" hidden></span></div></div></header>
      <section class="card bcard"><div class="pbar"><span id="pt"></span><span class="turn" id="tn" role="status"></span></div><div class="bwrap bar"><div class="ebar" id="eb" role="img"><i></i></div><div id="bd"></div></div><div class="pbar"><span id="pb"></span><form id="tm"><label for="ti">Type a move</label><input id="ti" autocomplete="off" spellcheck="false" placeholder="Nf3"></form></div></section></main>
      <aside class="right"><section class="card stepcard" id="say" aria-live="polite"></section>
      <section class="card pad"><div class="row tools"><button class="btn sm" data-a="hint">${i("bulb", 13)}Hint</button><button class="btn sm" data-a="threat">${i("target", 13)}Threat?</button><button class="btn sm" data-a="undo">${i("undo", 13)}Take back</button><button class="btn sm" data-a="flip">${i("flip", 13)}Flip</button><button class="btn sm" data-a="bar" aria-pressed="false">${i("chart", 13)}Score bar</button></div><div class="lt">MOVES</div><div class="moves short" id="mv"></div><div class="row"><button class="btn sm" data-a="review">${i("eye", 13)}Review my moves</button><button class="btn sm" data-a="pgn">${i("copy", 13)}Copy PGN</button></div></section>
      <section class="card pad setup"><div class="lt">NEW GAME</div><div class="fl"><span>You play</span><div class="seg s" data-k="side"><button data-v="w">White</button><button data-v="b">Black</button></div></div><div class="fl"><span>Coach level</span><div class="seg s" data-k="lv">${LV.map((l, n) => `<button data-v="${n}">${l[0]}</button>`).join("")}</div></div><div class="fl"><span>Stop me at</span><div class="seg s" data-k="stop">${Object.keys(STOP).map(k => `<button data-v="${k}">${STOP[k][0]}</button>`).join("")}</div></div><label class="fl"><span>Start from</span><select id="from">${opts}</select></label><button class="btn pri" data-a="new"><span>Start a new game</span>${i("arrow")}</button></section></aside></div>`;
    const bd = new MP.Board($("#bd"), { side: pref.side, movable: () => !hold && !thinking && v === pl.length - 1 && !c.isGameOver() ? G.side : null, onMove: userMove });
    const save = () => MP.set("game", { side: G.side, lv: G.lv, title: G.title, fen: G.fen, pre: G.pre, mv: pl.slice(1).map(x => x.san), kept: G.kept });
    const sgn = () => G.side === "w" ? 1 : -1, mine = l => l ? (sgn() > 0 ? MP.win(l) : 100 - MP.win(l)) : 50;
    const push = r => pl.push({ fen: c.fen(), san: r.san, from: r.from, to: r.to, promotion: r.promotion, color: r.color, piece: r.piece, captured: r.captured });

    function begin(o) {
      tk++; MP.engine.stop(); hold = null; thinking = false; hintN = 0; arrows = []; marks = {}; A = {};
      G = Object.assign({ side: "w", lv: 1, title: "", fen: MP.START, pre: 0, kept: {} }, o);
      c = new Chess(G.fen); pl = [{ fen: c.fen() }];
      (o.mv || []).forEach(s => push(c.move(s)));
      if (o.pre == null) G.pre = pl.length - 1;
      v = pl.length - 1; bd.flip(G.side); save();
      say({ t: c.turn() === G.side ? "Your move" : "I start", b: G.title ? `We start from: ${G.title}.` : "Play naturally. I will speak up if a move costs you something, and I will explain mine." });
      draw(); if (c.isGameOver()) over(); else if (c.turn() !== G.side) coachMove(); else ev(v);
    }
    const ev = k => A[k] || (A[k] = MP.engine.go(pl[k].fen, { depth: 13 }).then(r => { if (r.stopped || !r.lines[0]) { delete A[k]; return null; } if (k === pl.length - 1) bar(r.lines[0]); return r.lines[0]; }));
    function bar(l) { const e = $("#eb"); if (!e || !l) return; const w = MP.win(l); e.firstChild.style.height = w + "%"; e.classList.toggle("fl", bd.side === "b"); e.setAttribute("aria-label", "Score " + MP.score(l)); e.title = MP.score(l); }
    function say(m) { msg = m; panel(); }
    function panel() {
      const m = msg, el = $("#say"); if (!el) return;
      el.innerHTML = `<div class="sc-h"><span>COACH</span><span class="kind c-${m.col || "gray"}">${m.tag || (thinking ? "THINKING" : "READY")}</span></div><h2>${esc(m.t)}</h2><div class="sc-b">${m.pre ? `<p class="yours">${m.pre}</p>` : ""}${m.b ? `<p>${esc(m.b)}</p>` : ""}${m.html || ""}</div>${m.btn ? `<div class="row">${m.btn}</div>` : ""}${thinking ? `<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>` : ""}`;
    }
    function draw() {
      const x = pl[v], live = v === pl.length - 1;
      bd.set(x.fen, { last: MP.last(x), check: MP.chk(x.san), arrows: live ? arrows : [], marks: live ? marks : {} });
      const mk = {}; for (const k in G.kept) mk[k] = G.kept[k] >= 18 ? "warn" : "sac";
      $("#mv").innerHTML = pl.length > 1 ? MP.moveList(pl, v, mk) + (live ? "" : `<button class="btn sm backg" data-a="live">Back to the game</button>`) : `<p class="empty">No moves yet.</p>`; MP.keepInView($("#mv"));
      const nm = MP.lineName(pl.map(p => p.fen)), co = $("#copn"); co.hidden = !nm; co.textContent = nm ? nm[1] : "";
      $("#ttl").textContent = G.title ? "From " + G.title : "From the starting position"; $("#clv").textContent = LV[G.lv][0];
      const me = { w: "White", b: "Black" }, pt = bd.side === "w" ? "b" : "w", who = s => `<i class="cdot ${s}"></i>${s === G.side ? "You" : "Coach"} · ${me[s]}`;
      $("#pt").innerHTML = who(pt); $("#pb").innerHTML = who(bd.side);
      $("#tn").textContent = c.isGameOver() ? "Game over" : !live ? "Looking back" : hold ? "Paused" : c.turn() === G.side ? "Your move" : "Coach is thinking";
      $$("[data-k=side] button").forEach(b => b.classList.toggle("on", b.dataset.v === pref.side)); $$("[data-k=lv] button").forEach(b => b.classList.toggle("on", +b.dataset.v === pref.lv)); $$("[data-k=stop] button").forEach(b => b.classList.toggle("on", b.dataset.v === pref.stop));
      $(".bwrap").classList.toggle("nobar", !pref.bar); const bb = $("[data-a=bar]"); bb.classList.toggle("on", pref.bar); bb.setAttribute("aria-pressed", pref.bar);
    }
    const noEngine = e => { console.error(e); thinking = false; if (!dead) say({ t: "The engine did not start", b: "Your browser may block WebAssembly or web workers. Reading games and openings still works.", tag: "ERROR", col: "red", btn: `<button class="btn sm" data-a="retry">Try again</button>` }); };

    async function userMove(m) {
      const t = ++tk, k = pl.length - 1, f = pl[k].fen; let r; try { r = c.move(Object.assign({ promotion: "q" }, m)); } catch (e) { draw(); return MP.toast("That move is not legal here"); }
      push(r); v = pl.length - 1; thinking = true; arrows = []; marks = {}; hintN = 0; draw(); say({ t: "Let me look at " + r.san, tag: "THINKING" });
      if (c.isGameOver()) return over();
      try {
        let a = await ev(k), b = await ev(k + 1); if (t !== tk || dead) return; if (!a || !b) return coachMove("");
        let drop = mine(a) - mine(b); const best = MP.line(f, a.pv, 1)[0];
        const bk = MP.book(f), bm = bk.find(x => x.san === r.san);
        if (bm && bm.n >= 5 && bm.n / bk.reduce((s, x) => s + x.n, 0) > .02) drop = Math.min(drop, 4); /* masters play it regularly */
        if (drop >= 10) { /* look twice before interrupting */
          const a2 = await MP.engine.go(f, { depth: 16 }), b2 = await MP.engine.go(pl[k + 1].fen, { depth: 16 }); if (t !== tk || dead) return;
          if (a2.lines[0] && b2.lines[0]) { a = a2.lines[0]; b = b2.lines[0]; A[k] = Promise.resolve(a); A[k + 1] = Promise.resolve(b); drop = mine(a) - mine(b); }
        }
        if (drop >= 10) {
          const e = MP.mistake(f, { from: r.from, to: r.to, promotion: r.promotion }, a, b);
          if (drop >= STOP[pref.stop][1]) {
            thinking = false; hold = { k, e, drop, best: a }; arrows = e.line[0] ? [{ m: e.line[0].from + e.line[0].to, c: "r" }] : []; draw();
            return say({ t: drop >= 18 ? "Hold on. That one hurts." : "Wait a moment.", b: e.text, tag: "STOP", col: "red", btn: `<button class="btn pri" data-a="back"><span>Take it back</span>${i("undo")}</button>${e.line.length ? `<button class="btn sm" data-a="show">${i("eye", 13)}Show me</button>` : ""}<button class="btn sm" data-a="keep">Play it anyway</button>` });
          }
          G.kept[k + 1] = Math.round(drop);
        }
        const why = MP.reasons(f, { from: r.from, to: r.to, promotion: r.promotion })[0];
        coachMove(drop < 2 ? `<b>${esc(r.san)}</b>: ${best && best.san === r.san ? "the move I would have played" : "a good move"}. It ${esc(why)}.` : drop < 5 ? `<b>${esc(r.san)}</b> is fine. It ${esc(why)}.` : drop < 10 ? `<b>${esc(r.san)}</b> is playable, but ${best ? "I had <b>" + esc(best.san) + "</b> in mind" : "there was better"}.` : `<b>${esc(r.san)}</b> was a mistake. We can look at it in the review.`);
      } catch (e) { noEngine(e); }
    }
    async function coachMove(pre) {
      const t = ++tk; hold = null; thinking = true; v = pl.length - 1; arrows = []; draw(); if (pre != null) say({ t: "My turn", pre, tag: "THINKING" }); else panel();
      const f = c.fen(), L = LV[G.lv]; let mv, bk = null;
      try {
        const t0 = performance.now(), book = MP.book(f).filter(x => x.n >= 15);
        if (book.length && pl.length < 18) { bk = rnd(book); mv = bk.san; await MP.engine.boot(); }
        else { const r = await MP.engine.go(f, { skill: L[1], depth: L[2] }); if (t !== tk || dead || r.stopped) return; mv = MP.uci(r.best); }
        const w = 450 - (performance.now() - t0); if (w > 0) await new Promise(r => setTimeout(r, w)); if (t !== tk || dead) return;
        const r = c.move(mv); push(r); v = pl.length - 1; thinking = false; save(); draw();
        if (c.isGameOver()) return over(pre);
        say({ t: "I play " + r.san, pre, b: MP.plan(f, { from: r.from, to: r.to, promotion: r.promotion }).text, tag: "YOUR MOVE", col: "yellow" });
        const l = await ev(v); if (t !== tk || dead || !l) return;
        const p = MP.plan(f, { from: r.from, to: r.to, promotion: r.promotion }, l.pv), tot = bk && MP.book(f).reduce((s, x) => s + x.n, 0);
        say({ t: "I play " + r.san, pre, b: p.text + (bk ? ` Masters chose this in ${Math.max(1, Math.round(bk.n / tot * 100))}% of the games in this library.` : ""), tag: "YOUR MOVE", col: "yellow" });
      } catch (e) { noEngine(e); }
    }
    function over(pre) {
      thinking = false; hold = null; save(); draw(); let t, b;
      if (c.isCheckmate()) { const won = c.turn() !== G.side; t = won ? "Checkmate. You win." : "Checkmate."; b = won ? "Well played. Have a look at the review, then try me one level higher." : "The review shows where the game turned. Those moves are worth more than the result."; }
      else { t = "It is a draw"; b = c.isStalemate() ? "Stalemate: the side to move has no legal move and is not in check." : c.isInsufficientMaterial() ? "Neither side has enough pieces left to give mate." : c.isThreefoldRepetition() ? "The same position came up three times." : "Fifty moves passed without a capture or a pawn move."; }
      say({ t, pre, b, tag: "GAME OVER", col: "green", btn: `<button class="btn pri" data-a="review"><span>Review my moves</span>${i("eye")}</button><button class="btn sm" data-a="new">New game</button>` });
    }
    function unwind(n) { tk++; MP.engine.stop(); thinking = false; hold = null; arrows = []; marks = {}; hintN = 0; while (n-- && pl.length > 1) { delete A[pl.length - 1]; delete G.kept[pl.length - 1]; pl.pop(); c.undo(); } v = pl.length - 1; save(); draw(); if (!A[v]) ev(v).catch(noEngine); }
    async function hint() {
      if (thinking || hold || c.isGameOver()) return; if (v !== pl.length - 1) { v = pl.length - 1; draw(); }
      const t = tk, k = v, l = await ev(k).catch(noEngine); if (t !== tk || !l || dead) return; const m = MP.line(pl[k].fen, l.pv, 1)[0], why = MP.reasons(pl[k].fen, { from: m.from, to: m.to, promotion: "q" });
      hintN = Math.min(3, hintN + 1); marks = {}; arrows = [];
      if (hintN === 1) say({ t: "Hint 1: the idea", b: `Look for a move that ${MP.joinList(why).replace(/ on [a-h][1-8]/g, "").replace(/threatens \S+#/, "threatens mate")}.`, tag: "HINT", col: "blue", btn: `<button class="btn sm" data-a="hint">Which piece?</button>` });
      if (hintN === 2) { marks = { [m.from]: "hint" }; say({ t: "Hint 2: the piece", b: `Move the ${MP.PN[m.piece]} on ${m.from}.`, tag: "HINT", col: "blue", btn: `<button class="btn sm" data-a="hint">Show the move</button>` }); }
      if (hintN === 3) { arrows = [{ m: m.from + m.to, c: "g" }]; say({ t: "I would play " + m.san, b: `It ${MP.joinList(why)}.`, tag: "HINT", col: "blue" }); }
      draw();
    }
    async function threat() {
      if (thinking || hold || c.isGameOver()) return; if (v !== pl.length - 1) { v = pl.length - 1; draw(); }
      if (c.inCheck()) return say({ t: "You are in check", b: "That is the threat. Deal with it first: capture, block or move the king.", tag: "THREAT", col: "orange" });
      const t = tk, a = pl[v].fen.split(" "); a[1] = a[1] === "w" ? "b" : "w"; a[3] = "-"; const f = a.join(" ");
      try {
        const now = await ev(v), r = await MP.engine.go(f, { depth: 11 }); if (t !== tk || dead || !r.lines[0] || !now) return;
        const l = r.lines[0], m = MP.line(f, l.pv, 1)[0], d = mine(now) - mine(l), w = MP.reasons(f, { from: m.from, to: m.to, promotion: "q" });
        if (d < 12) { arrows = []; say({ t: "Nothing urgent", b: "If you passed, I would improve my position, but I have no direct threat. Follow your own plan.", tag: "THREAT", col: "green" }); }
        else { arrows = [{ m: m.from + m.to, c: "r" }]; say({ t: "I want to play " + m.san, b: `If you did nothing, ${m.san} would hurt: it ${MP.joinList(w)}.`, tag: "THREAT", col: "orange" }); }
        draw();
      } catch (e) { noEngine(e); }
    }
    async function showLine() {
      const t = tk, L = hold.e.line; let f = pl[v].fen; bd.set(f, { last: MP.last(pl[v]) });
      for (const m of L) { await new Promise(r => setTimeout(r, 850)); if (t !== tk || !hold || dead) return; bd.set(m.fen, { last: [m.from, m.to], check: MP.chk(m.san) }); }
      await new Promise(r => setTimeout(r, 1600)); if (t === tk && hold && !dead) draw();
    }
    async function review() {
      if (hold) return MP.toast("Decide about this move first"); if (thinking) return MP.toast("One moment, I am thinking");
      const ks = []; for (let k = G.pre; k < pl.length - 1; k++) if (pl[k + 1].color === G.side) ks.push(k);
      if (!ks.length) return say({ t: "Nothing to review yet", b: "Play a few moves first.", tag: "REVIEW", col: "blue" });
      const t = ++tk, rows = []; let good = 0;
      try {
        for (const k of ks) {
          say({ t: "Reviewing your moves", b: `Move ${ks.indexOf(k) + 1} of ${ks.length}`, tag: "REVIEW", col: "blue" });
          const a = await ev(k), end = new Chess(pl[k + 1].fen).isGameOver(), b = end ? null : await ev(k + 1); if (t !== tk || dead) return; if (!a || (!b && !end)) continue;
          const nm = MP.book(pl[k].fen).find(x => x.san === pl[k + 1].san), d = nm && nm.n >= 5 ? 0 : end ? (c.isCheckmate() ? 0 : mine(a) - 50) : mine(a) - mine(b); if (d < 5) good++; else rows.push({ k, d, a, b });
        }
      } catch (e) { return noEngine(e); }
      rows.sort((x, y) => y.d - x.d); G.rev = rows;
      say({ t: `${good} of ${ks.length} moves were sound`, b: rows.length ? "These are the moments worth another look, biggest first:" : "I have nothing to correct. Try a higher level.", tag: "REVIEW", col: "blue", html: `<div class="revs">${rows.slice(0, 5).map((r, n) => `<button data-rev="${n}"><b>${esc(MP.num(pl[r.k].fen) + pl[r.k + 1].san)}</b><span class="chip c-${r.d >= 18 ? "red" : r.d >= 10 ? "orange" : "yellow"}">${r.d >= 18 ? "big mistake" : r.d >= 10 ? "mistake" : "inaccuracy"}</span></button>`).join("")}</div>` });
      ev(pl.length - 1).catch(() => { });
    }
    function revAt(n) {
      const r = G.rev[n], x = pl[r.k + 1], b = MP.line(pl[r.k].fen, r.a.pv, 1)[0], e = r.b ? MP.mistake(pl[r.k].fen, { from: x.from, to: x.to, promotion: x.promotion }, r.a, r.b) : { text: "The game ended in a draw here." };
      v = r.k; draw(); bd.arrows([{ m: x.from + x.to, c: "r" }, { m: b.from + b.to, c: "g" }]);
      say({ t: `${MP.num(pl[r.k].fen)}${x.san}`, b: `${e.text} Better was ${b.san}: it ${MP.joinList(MP.reasons(pl[r.k].fen, { from: b.from, to: b.to, promotion: "q" }))}.`, tag: "REVIEW", col: "blue", btn: `<button class="btn sm" data-a="review">${i("back", 13)}All moments</button><button class="btn sm" data-a="live">Back to the game</button>` });
    }
    function fresh() {
      const s = $("#from").value, o = { side: pref.side, lv: pref.lv };
      if (s[0] === "o") { const x = MP.openings.find(o => o.id === s.slice(2)); o.title = "the " + x.name; o.mv = x.pgn.split(" "); }
      if (s[0] === "g") { const g = MP.featured(s.slice(2)), p = MP.gPlies(g), k = g._at[g.from] - 1; o.side = g.side; o.title = `${g.w} – ${g.b}, ${g.y}`; o.mv = p.slice(1, k + 1).map(x => x.san); }
      begin(o); if (innerWidth < 900) scrollTo({ top: 0, behavior: "smooth" });
    }
    const act = {
      hint, threat, review, "new": fresh, show: showLine, flip() { bd.flip(); draw(); }, pgn() { MP.copyPgn(pl, { White: G.side === "w" ? "You" : "Coach", Black: G.side === "b" ? "You" : "Coach", Event: "Master Plan" }); },
      bar() { pref.bar = !pref.bar; MP.set("coach", pref); draw(); if (pref.bar && A[pl.length - 1]) A[pl.length - 1].then(bar); }, back() { unwind(1); say({ t: "Try again", b: "Same position. Before you move, check what your opponent can capture.", tag: "YOUR MOVE", col: "yellow", btn: `<button class="btn sm" data-a="hint">${i("bulb", 13)}Give me a hint</button>` }); },
      keep() { const x = pl[v]; G.kept[v] = Math.round(hold.drop); coachMove(`<b>${esc(x.san)}</b> it is. I will not go easy on you.`); },
      live() { v = pl.length - 1; draw(); if (msg.tag === "REVIEW") c.isGameOver() ? over() : say({ t: c.turn() === G.side ? "Your move" : "My move", b: "Back to the game.", tag: "YOUR MOVE", col: "yellow" }); },
      undo() { if (hold) return act.back(); if (pl.length - 1 <= G.pre) return MP.toast("Nothing to take back"); let n = pl[pl.length - 1].color === G.side ? 1 : 2; if (pl.length - 1 - n < G.pre) return MP.toast("Nothing to take back"); unwind(n); say({ t: "Your move", b: "Taken back.", tag: "YOUR MOVE", col: "yellow" }); },
      retry() { A = {}; if (c.turn() === G.side) { ev(pl.length - 1).then(() => say({ t: "Your move", b: "The engine is running.", tag: "YOUR MOVE", col: "yellow" })).catch(noEngine); } else coachMove(); }
    };
    app().onclick = e => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.a) act[d.a](); else if (d.rev) revAt(+d.rev); else if (d.ply) { v = +d.ply; draw(); }
      else if (d.v != null) { const k = b.parentNode.dataset.k; pref[k] = k === "lv" ? +d.v : d.v; MP.set("coach", pref); if (k === "lv" && G) { G.lv = pref.lv; save(); } draw(); if (k === "side" && G.side !== pref.side) MP.toast("Press “Start a new game” to play " + (pref.side === "w" ? "White" : "Black")); }
    };
    $("#tm").onsubmit = e => {
      e.preventDefault(); const s = $("#ti").value.trim(); if (!s) return; if (hold || thinking || v !== pl.length - 1 || c.turn() !== G.side || c.isGameOver()) return MP.toast("It is not your move right now");
      let m; try { const x = new Chess(c.fen()); const r = x.move(s, { strict: false }); m = { from: r.from, to: r.to, promotion: r.promotion }; } catch (_) { return MP.toast("“" + s + "” is not a legal move here"); } $("#ti").value = ""; userMove(m);
    };
    /* where to start: a link with a position, the saved game, or a new one */
    const f = q.get("fen"), sv = MP.get("game", null); let ok = false;
    if (f) { try { const o = { side: q.get("side") === "b" ? "b" : "w", lv: pref.lv, title: q.get("title") || "a chosen position", fen: f }; new Chess(f); if (q.get("line")) { o.fen = MP.START; o.mv = MP.replay(MP.decode(q.get("line"))).slice(1).map(x => x.san); } history.replaceState(null, "", "#/play"); begin(o); ok = true; } catch (e) { console.warn(e); } }
    else if (sv && sv.mv && sv.mv.length > sv.pre) { try { begin(sv); if (!c.isGameOver()) { if (c.turn() === G.side) say({ t: "Welcome back", b: "This is the game you left. Carry on, or start a new one below.", tag: "YOUR MOVE", col: "yellow" }); } ok = true; } catch (e) { console.warn(e); } }
    if (!ok) begin({ side: pref.side, lv: pref.lv });
    return { keys: e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); v = Math.max(0, Math.min(pl.length - 1, v + k)); draw(); } else if (e.key === "h") hint(); else if (e.key === "f") act.flip(); }, leave() { dead = true; tk++; MP.engine.stop(); } };
  };
})();
