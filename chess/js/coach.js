/* Royal Gambit · play your coach. A setup screen, then a game where the coach explains its moves,
   stops you on mistakes, quizzes you, and answers four questions: hint, what's in danger, plans, who's better. */
(function () {
  const { $, $$, esc, i } = MP, app = () => $("#app");
  /* name, Stockfish skill, search depth, rough rating */
  const LV = [["Newcomer", 0, 1, "~800"], ["Casual", 3, 3, "~1200"], ["Club", 8, 6, "~1600"], ["Strong club", 13, 9, "~2000"], ["Full strength", 20, 14, "2500+"]];
  const STOP_AT = 10, V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, PN = MP.PN, ot = c => c === "w" ? "b" : "w", COL = { w: "White", b: "Black" };
  const rnd = a => { let t = Math.random() * a.reduce((s, x) => s + x.n, 0); return a.find(x => (t -= x.n) <= 0) || a[0]; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------------- sound: tiny synth, no files ---------------- */
  let AC = null;
  function beep(seq) {
    if (!MP.get("sound", true)) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      const t0 = AC.currentTime;
      for (const [f, at, d, type, vol] of seq) {
        const o = AC.createOscillator(), g = AC.createGain(); o.type = type || "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol || .12, t0 + at + .008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
        o.connect(g).connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + .02);
      }
    } catch (e) { /* no audio */ }
  }
  const SFX = {
    move: [[420, 0, .07, "triangle", .14], [210, 0, .05, "sine", .1]],
    take: [[260, 0, .09, "square", .07], [160, .03, .12, "triangle", .16]],
    check: [[880, 0, .09, "square", .06], [660, .08, .12, "square", .05]],
    good: [[523, 0, .1], [659, .09, .1], [784, .18, .18]],
    bad: [[220, 0, .16, "sawtooth", .05], [175, .12, .22, "sawtooth", .05]],
    end: [[392, 0, .14], [523, .13, .14], [659, .26, .14], [784, .39, .3]],
    tick: [[1200, 0, .03, "sine", .05]]
  };
  const sfxFor = r => beep(r.san.includes("#") ? SFX.end : r.san.includes("+") ? SFX.check : r.captured ? SFX.take : SFX.move);

  function confetti() {
    if (MP.reduced()) return; const h = document.createElement("div"); h.id = "cf"; document.body.appendChild(h);
    const cs = ["green", "yellow", "blue", "orange", "purple", "red"];
    for (let n = 0; n < 70; n++) { const e = document.createElement("i"); e.style.cssText = `left:${Math.random() * 100}%;background:var(--${pick(cs)}-bg);--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .45}s`; h.appendChild(e); }
    setTimeout(() => h.remove(), 2600);
  }

  /* ---------------- board facts (no engine) ---------------- */
  /* best material gain for the side to move by capturing on sq (static exchange) */
  function see(c, sq, d) {
    const p = c.get(sq); if (!p) return 0;
    const ms = c.moves({ verbose: true }).filter(m => m.to === sq && m.captured).sort((a, b) => (V[a.piece] || 99) - (V[b.piece] || 99));
    if (!ms.length) return 0; const m = ms[0]; c.move(m); const r = (d || 0) > 8 ? 0 : see(c, sq, (d || 0) + 1); c.undo();
    return Math.max(0, V[m.captured] + (m.promotion ? V[m.promotion] - 1 : 0) - r);
  }
  /* pieces of the side NOT to move that the side to move can win */
  const loose = c => { const o = {}; if (!c) return o; for (const row of c.board()) for (const p of row) if (p && p.color !== c.turn() && p.type !== "k") { const g = see(c, p.square); if (g > 0) o[p.square] = { g, t: p.type }; } return o; };
  /* same position, other side to move (null when illegal, e.g. the side to move is in check) */
  const flipC = f => { const a = f.split(" "); a[1] = ot(a[1]); a[3] = "-"; try { const c = new Chess(a.join(" ")); const k = c.findPiece({ type: "k", color: ot(a[1]) })[0]; return c.isAttacked(k, a[1]) ? null : c; } catch (e) { return null; } };
  const cheapest = (c, sq, col) => c.attackers(sq, col).sort((a, b) => (V[c.get(a).type] || 99) - (V[c.get(b).type] || 99))[0];
  const pts = n => n === 1 ? "1 pawn" : n + " pawns";
  const count = fen => { const n = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }; for (const ch of fen.split(" ")[0]) { const t = ch.toLowerCase(); if ("pnbrq".includes(t)) n[ch < "a" ? "w" : "b"][t]++; } return n; };
  const matOf = (n, s) => "pnbrq".split("").reduce((a, t) => a + n[s][t] * V[t], 0);

  /* six plain factors for "who's better" */
  function factors(fen) {
    const c = new Chess(fen), f = { w: {}, b: {} }, n = count(fen), other = flipC(fen);
    for (const s of ["w", "b"]) {
      const home = s === "w" ? "1" : "8", k = c.findPiece({ type: "k", color: s })[0];
      f[s].mat = matOf(n, s);
      let dev = 0; for (const [sq, t] of [["b", "n"], ["g", "n"], ["c", "b"], ["f", "b"]]) { const p = c.get(sq + home); if (!(p && p.type === t && p.color === s)) dev++; }
      const castled = k && ["g", "c", "b", "h"].includes(k[0]) && k[1] === home;
      f[s].dev = Math.min(4, dev) + (castled ? 1 : 0);
      let shield = 0; if (k) { const fl = k.charCodeAt(0), dir = s === "w" ? 1 : -1; for (let x = fl - 1; x <= fl + 1; x++) for (let r = 1; r <= 2; r++) { const q = String.fromCharCode(x) + (+k[1] + dir * r); const p = /^[a-h][1-8]$/.test(q) && c.get(q); if (p && p.type === "p" && p.color === s) shield++; } }
      let near = 0; if (k) { const fl = k.charCodeAt(0); for (let x = fl - 1; x <= fl + 1; x++) for (let r = +k[1] - 1; r <= +k[1] + 1; r++) { const q = String.fromCharCode(x) + r; if (/^[a-h][1-8]$/.test(q)) near += c.attackers(q, ot(s)).length; } }
      f[s].king = Math.max(0, Math.min(10, (castled ? 4 : 1) + shield * 1.5 - near));
      f[s].ctr = ["d4", "e4", "d5", "e5"].reduce((a, q) => { const p = c.get(q); return a + c.attackers(q, s).length + (p && p.color === s ? 1 : 0); }, 0);
      f[s].mob = c.turn() === s ? c.moves().length : other ? other.moves().length : 0;
      let pw = 0; const files = {}; c.board().flat().forEach(p => { if (p && p.type === "p" && p.color === s) (files[p.square[0]] = files[p.square[0]] || []).push(+p.square[1]); });
      for (const fl in files) {
        if (files[fl].length > 1) pw -= .5 * (files[fl].length - 1);
        const nb = [String.fromCharCode(fl.charCodeAt(0) - 1), String.fromCharCode(fl.charCodeAt(0) + 1)]; if (!nb.some(x => files[x])) pw -= .5;
        for (const r of files[fl]) { let free = true; for (const x of [fl, ...nb]) for (let rr = r + (s === "w" ? 1 : -1); rr > 0 && rr < 9; rr += s === "w" ? 1 : -1) { const p = c.get(x + rr); if (p && p.type === "p" && p.color !== s) free = false; } if (free) pw += 1; }
      }
      f[s].pawn = pw + (n[s].b >= 2 ? .5 : 0);
    }
    return f;
  }

  MP.coach = q => {
    const pref = Object.assign({ side: "w", lv: 1, ask: true, bar: true }, MP.get("coach", {}));
    if (pref.stop && pref.ask == null) pref.ask = pref.stop !== "none";
    let c, G, A, pl, v, bd, tk = 0, an = 0, hold = null, msg = null, thinking = false, hintN = 0, dead = false, arrows = [], marks = {}, ins = null, quiz = null, mode = "setup", resignArm = 0;
    const savePref = () => MP.set("coach", pref);
    const opts = () => `<option value="">The starting position</option><optgroup label="Openings">${MP.openings.map(o => `<option value="o:${o.id}">${esc(o.name)}</option>`).join("")}</optgroup><optgroup label="Positions from master games">${MP.games.map(g => `<option value="g:${g.id}">${esc(g.w.split(" ").pop())} – ${esc(g.b.split(" ").pop())}, ${g.y}</option>`).join("")}</optgroup>`;
    /* what the "start from" choice means as a game */
    function fromChoice(s, side) {
      const o = { side, lv: pref.lv };
      if (s && s[0] === "o") { const x = MP.openings.find(o => o.id === s.slice(2)); o.title = "the " + x.name; o.mv = x.pgn.split(" "); }
      if (s && s[0] === "g") { const g = MP.featured(s.slice(2)), p = MP.gPlies(g), k = g._at[g.from] - 1; o.side = g.side; o.title = `${g.w} – ${g.b}, ${g.y}`; o.mv = p.slice(1, k + 1).map(x => x.san); }
      return o;
    }

    /* ================= setup screen ================= */
    function setup() {
      mode = "setup"; tk++; an++; MP.engine.stop(); ins = null; quiz = null;
      document.title = "Play your coach · Royal Gambit";
      const sv = MP.get("game", null), resumable = sv && sv.mv && sv.mv.length > (sv.pre || 0) && !sv.done;
      app().innerHTML = `<div class="setupg"><div class="sbd"><div id="pv"></div><p class="sbd-cap" id="pvc"></p></div><div class="sform">
        <h1 class="big">Play your <mark>coach</mark></h1><p class="lead">Your coach plays Stockfish's moves, tells you the plan behind each one, warns you when you slip, and asks you about the position.</p>
        <div class="fl"><span>Your colour</span><div class="seg big" data-k="side"><button data-v="w">${MP.piece("k", "w")}White</button><button data-v="b">${MP.piece("k", "b")}Black</button><button data-v="r"><span class="dice">?</span>Random</button></div></div>
        <div class="fl"><span>Your coach's strength</span><div class="seg big lv" data-k="lv">${LV.map((l, n) => `<button data-v="${n}"><b>${l[0]}</b><small>${l[3]}</small></button>`).join("")}</div></div>
        <label class="fl"><span>Start from</span><select id="from">${opts()}</select></label>
        <label class="chk"><input type="checkbox" id="ask"${pref.ask ? " checked" : ""}><span>Ask me questions, and stop me when I make a mistake</span></label>
        <label class="chk"><input type="checkbox" id="snd"${MP.get("sound", true) ? " checked" : ""}><span>Sound effects</span></label>
        <button class="btn pri xl" data-a="start"><span>Start playing</span>${i("arrow")}</button>
        ${resumable ? `<button class="btn xl" data-a="resume">${i("play", 13)}<span>Continue your game · move ${Math.ceil(sv.mv.length / 2)} vs ${esc(LV[sv.lv] ? LV[sv.lv][0] : "coach")}</span></button>` : ""}
        <p class="keys"><kbd>H</kbd> hint · <kbd>D</kbd> danger · <kbd>P</kbd> plans · <kbd>B</kbd> who's better · <kbd>F</kbd> flip · <kbd>←</kbd><kbd>→</kbd> moves</p>
      </div></div>`;
      bd = new MP.Board($("#pv"), { side: pref.side === "b" ? "b" : "w" });
      const paint = () => {
        $$("[data-k=side] button").forEach(b => b.classList.toggle("on", b.dataset.v === pref.side));
        $$("[data-k=lv] button").forEach(b => b.classList.toggle("on", +b.dataset.v === pref.lv));
        const o = fromChoice($("#from").value, pref.side === "b" ? "b" : "w"), p = MP.replay(o.mv || []), x = p[p.length - 1];
        bd.flip(o.side); bd.set(x.fen, { last: MP.last(x) });
        $("#pvc").textContent = (o.title ? "From " + o.title : "From the starting position") + (pref.side === "r" && !$("#from").value.startsWith("g") ? " · colour picked at random" : ` · you play ${COL[o.side]}`);
      };
      paint();
      $("#from").onchange = paint;
      $("#ask").onchange = e => { pref.ask = e.target.checked; savePref(); };
      $("#snd").onchange = e => { MP.set("sound", e.target.checked); if (e.target.checked) beep(SFX.good); };
      app().onclick = e => {
        const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
        if (d.v != null) { const k = b.parentNode.dataset.k; pref[k] = k === "lv" ? +d.v : d.v; savePref(); beep(SFX.tick); paint(); }
        else if (d.a === "start") { const side = pref.side === "r" ? (Math.random() < .5 ? "w" : "b") : pref.side, o = fromChoice($("#from").value, side); game(); begin(o); }
        else if (d.a === "resume") { game(); begin(sv); if (!ended() && c.turn() === G.side) say({ t: "Welcome back", b: "This is the game you left. Carry on.", tag: "YOUR MOVE", col: "yellow" }); }
      };
    }

    /* ================= game screen ================= */
    function game() {
      mode = "game"; document.title = "Playing the coach · Royal Gambit";
      app().innerHTML = `<div class="app two game"><main class="center">
        <header class="ghead"><h1 id="st" aria-live="polite"></h1><div class="chips"><span class="chip c-yellow" id="clv"></span><span class="chip c-blue" id="copn" hidden></span></div></header>
        <section class="card bcard"><div class="pbar"><span class="who" id="pt"></span><span class="cap" id="ct"></span></div>
          <div class="bwrap bar"><div class="ebar" id="eb" role="img"><i></i><b id="ebn"></b></div><div id="bd"></div></div>
          <div class="pbar"><span class="who" id="pb"></span><span class="cap" id="cb"></span></div>
          <div class="bnav"><button class="tb" data-a="prev" aria-label="Previous move">${i("prev")}</button><button class="tb" data-a="next" aria-label="Next move">${i("next")}</button><button class="tb" data-a="flip" aria-label="Flip the board">${i("flip")}</button><span class="sp"></span><button class="btn sm" data-a="undo">${i("undo", 13)}Take back</button><button class="btn sm" data-a="resign">${i("flag", 13)}<span>Resign</span></button><button class="btn sm" data-a="setup">${i("plus", 13)}New game</button></div>
          <form id="tm" class="bnav"><label for="ti">Or type a move</label><input id="ti" autocomplete="off" spellcheck="false" placeholder="Nf3"></form></section></main>
        <aside class="right">
          <section class="card pad"><div class="cgrid"><button class="cb" data-a="hint">${i("bulb")}<span>Give me a hint</span><kbd>H</kbd></button><button class="cb" data-a="danger">${i("warn")}<span>What's in danger?</span><kbd>D</kbd></button><button class="cb" data-a="plans">${i("open")}<span>Show me plans</span><kbd>P</kbd></button><button class="cb" data-a="better">${i("chart")}<span>Who's better?</span><kbd>B</kbd></button></div></section>
          <section class="card pad ins" id="ins" hidden aria-live="polite"></section>
          <section class="card stepcard" id="say" aria-live="polite"></section>
          <section class="card pad"><div class="lt">MOVES</div><div class="moves short" id="mv"></div><div class="row"><button class="btn sm" data-a="review">${i("eye", 13)}Review my moves</button><button class="btn sm" data-a="pgn">${i("copy", 13)}Copy PGN</button><button class="btn sm" data-a="bar" aria-pressed="false">${i("chart", 13)}Score bar</button><button class="btn sm" data-a="sound" aria-pressed="false">${i("bulb", 13)}Sound</button></div></section>
        </aside></div>`;
      bd = new MP.Board($("#bd"), { side: pref.side === "b" ? "b" : "w", movable: () => !hold && !thinking && v === pl.length - 1 && !ended() ? G.side : null, onMove: userMove });
      app().onclick = click;
      $("#tm").onsubmit = typed;
    }

    const ended = () => c.isGameOver() || !!G.done;
    const save = () => MP.set("game", { side: G.side, lv: G.lv, title: G.title, fen: G.fen, pre: G.pre, mv: pl.slice(1).map(x => x.san), kept: G.kept, done: G.done || null });
    const sgn = () => G.side === "w" ? 1 : -1, mine = l => l ? (sgn() > 0 ? MP.win(l) : 100 - MP.win(l)) : 50;
    const push = r => { pl.push({ fen: c.fen(), san: r.san, from: r.from, to: r.to, promotion: r.promotion, color: r.color, piece: r.piece, captured: r.captured }); sfxFor(r); };

    function begin(o) {
      tk++; an++; MP.engine.stop(); hold = null; thinking = false; hintN = 0; arrows = []; marks = {}; A = {}; ins = null; quiz = null;
      G = Object.assign({ side: "w", lv: 1, title: "", fen: MP.START, pre: 0, kept: {} }, o); G.done = o.done || null;
      c = new Chess(G.fen); pl = [{ fen: c.fen() }];
      (o.mv || []).forEach(s => { const r = c.move(s); pl.push({ fen: c.fen(), san: r.san, from: r.from, to: r.to, promotion: r.promotion, color: r.color, piece: r.piece, captured: r.captured }); });
      if (o.pre == null) G.pre = pl.length - 1;
      v = pl.length - 1; bd.flip(G.side); save(); closeIns();
      say({ t: c.turn() === G.side ? `You're ${COL[G.side]}. Your move.` : "I'll start", b: (G.title ? `We start from ${G.title}. ` : "") + "Play naturally. I'll speak up if a move costs you something, explain each of mine, and now and then ask you a question." + (pref.ask ? "" : " (Questions and stops are off.)") });
      draw(); if (ended()) over(); else if (c.turn() !== G.side) coachMove(); else ev(v);
    }
    const ev = k => A[k] || (A[k] = MP.engine.go(pl[k].fen, { depth: 13 }).then(r => { if (r.stopped || !r.lines[0]) { delete A[k]; return null; } if (k === pl.length - 1) bar(r.lines[0]); return r.lines[0]; }));
    function bar(l) {
      const e = $("#eb"); if (!e || !l) return; const w = MP.win(l), fl = bd.side === "b";
      e.firstChild.style.height = w + "%"; e.classList.toggle("fl", fl);
      const lead = w >= 50 ? "w" : "b", n = $("#ebn"); n.textContent = MP.score(l).replace(/^[+−]/, ""); n.className = (lead === "w") !== fl ? "lo" : "hi"; n.classList.add(lead);
      e.setAttribute("aria-label", verdict(l) + " (" + MP.score(l) + ")"); e.title = MP.score(l);
    }
    /* "You are a little better", always about you and me */
    function verdict(l) {
      if (l.mate != null) return `${(l.mate > 0 ? "w" : "b") === G.side ? "You have" : "I have"} a forced mate in ${Math.abs(l.mate)}`;
      const a = Math.abs(l.cp), s = l.cp > 0 ? "w" : "b";
      if (a < 35) return "The position is about equal";
      return `${s === G.side ? "You are" : "I am"} ${a < 90 ? "a little better" : a < 200 ? "clearly better" : a < 450 ? "much better" : "winning"}`;
    }
    function say(m) { msg = m; panel(); }
    function panel() {
      const m = msg, el = $("#say"); if (!el || !m) return;
      el.innerHTML = `<div class="sc-h"><span>COACH</span><span class="kind c-${m.col || "gray"}">${m.tag || (thinking ? "THINKING" : "READY")}</span></div><h2>${esc(m.t)}</h2><div class="sc-b">${m.pre ? `<p class="yours">${m.pre}</p>` : ""}${m.b ? `<p>${esc(m.b)}</p>` : ""}${m.html || ""}</div>${m.btn ? `<div class="row">${m.btn}</div>` : ""}${quizHtml()}${thinking ? `<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>` : ""}`;
    }
    function caps() {
      const n = count(pl[v].fen), start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, out = {};
      for (const s of ["w", "b"]) { const o = ot(s); out[s] = "qrbnp".split("").map(t => MP.piece(t, o).repeat(Math.max(0, start[t] - n[o][t]))).join(""); }
      const d = matOf(n, "w") - matOf(n, "b");
      return { w: out.w + (d > 0 ? `<em>+${d}</em>` : ""), b: out.b + (d < 0 ? `<em>+${-d}</em>` : "") };
    }
    function status() {
      const live = v === pl.length - 1;
      if (G.done === "resign") return "You resigned. The coach wins.";
      if (c.isCheckmate()) return c.turn() === G.side ? "Checkmate. The coach wins." : "Checkmate! You win.";
      if (c.isGameOver()) return "The game is a draw.";
      if (!live) return `Looking back at move ${v ? MP.num(pl[v - 1].fen) + pl[v].san : "0"}`;
      if (hold) return "Hold on. The coach stopped you.";
      if (c.turn() !== G.side) return "The coach is thinking…";
      return (c.inCheck() ? "Check! " : "Your turn. ") + `You're ${COL[G.side]}.`;
    }
    function draw() {
      if (mode !== "game") return;
      const x = pl[v], live = v === pl.length - 1;
      bd.set(x.fen, { last: MP.last(x), check: MP.chk(x.san), arrows: live ? arrows : [], marks: live ? marks : {} });
      const mk = {}; for (const k in G.kept) mk[k] = G.kept[k] >= 18 ? "warn" : "sac";
      $("#mv").innerHTML = pl.length > 1 ? MP.moveList(pl, v, mk) + (live ? "" : `<button class="btn sm backg" data-a="live">Back to the game</button>`) : `<p class="empty">No moves yet.</p>`; MP.keepInView($("#mv"));
      const nm = MP.lineName(pl.map(p => p.fen)), co = $("#copn"); co.hidden = !nm; co.textContent = nm ? nm[1] : "";
      $("#clv").textContent = `Coach: ${LV[G.lv][0]} ${LV[G.lv][3]}`; $("#st").textContent = status();
      const cp = caps(), top = bd.side === "w" ? "b" : "w", who = s => `<i class="cdot ${s}"></i>${s === G.side ? "You" : "Coach"}<small>${s === G.side ? COL[s] : "Stockfish · " + LV[G.lv][0]}</small>${!ended() && live && c.turn() === s ? '<span class="tomove" aria-label="to move"></span>' : ""}`;
      $("#pt").innerHTML = who(top); $("#pb").innerHTML = who(bd.side); $("#ct").innerHTML = cp[top]; $("#cb").innerHTML = cp[bd.side];
      $(".bwrap").classList.toggle("nobar", !pref.bar); const bb = $("[data-a=bar]"); bb.classList.toggle("on", pref.bar); bb.setAttribute("aria-pressed", pref.bar);
      const sb = $("[data-a=sound]"), so = MP.get("sound", true); sb.classList.toggle("on", so); sb.setAttribute("aria-pressed", so);
      $$(".cb").forEach(b => { b.disabled = ended() && b.dataset.a !== "better" && b.dataset.a !== "danger"; b.classList.toggle("on", !!ins && ins.k === b.dataset.a); });
      const rs = $("[data-a=resign]"); rs.disabled = ended(); rs.lastChild.textContent = resignArm ? "Sure? Resign" : "Resign"; rs.classList.toggle("on", !!resignArm);
    }
    const noEngine = e => { console.error(e); thinking = false; if (!dead) say({ t: "The engine did not start", b: "Your browser may block WebAssembly or web workers. Reading games and openings still works.", tag: "ERROR", col: "red", btn: `<button class="btn sm" data-a="retry">Try again</button>` }); };

    /* ---------------- quizzes ---------------- */
    function quizHtml() {
      if (!quiz) return ""; const z = quiz;
      return `<div class="qz${z.done ? " done" : ""}"><b class="qh">${i("coach", 12)} QUESTION</b><p>${esc(z.q)}</p><div class="row">${z.opts.map((o, n) => `<button class="btn sm${z.done && n === z.ok ? " right" : ""}${z.done && n === z.picked && n !== z.ok ? " wrong" : ""}" data-q="${n}"${z.done ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div>${z.done ? `<p class="qa">${z.picked === z.ok ? "Right. " : "Not quite. "}${esc(z.why)}</p>` : ""}</div>`;
    }
    function answer(n) {
      const z = quiz; if (!z || z.done) return; z.done = true; z.picked = n;
      if (n === z.ok) { beep(SFX.good); G.score = (G.score || 0) + 1; } else beep(SFX.bad);
      if (z.mark) { marks = Object.assign({}, marks, z.mark); arrows = z.arrows || arrows; draw(); }
      panel();
    }
    /* after the coach moves: if the move makes a threat, ask what it is */
    function threatQuiz(fenBefore, r) {
      if (!pref.ask || c.isGameOver() || c.inCheck()) return null;
      const why = MP.reasons(fenBefore, { from: r.from, to: r.to, promotion: r.promotion }).join(" ");
      const me = G.side, f = flipC(c.fen()); if (!f) return null;
      const mate = f.moves({ verbose: true }).find(m => m.san.endsWith("#"));
      if (mate) {
        const others = f.moves({ verbose: true }).filter(m => m.san !== mate.san && !m.san.endsWith("#")); if (others.length < 2) return null;
        const opts = [mate.san, pick(others.filter(m => m.captured || m.san.includes("+")).concat(others)).san]; let o3; do { o3 = pick(others).san; } while (opts.includes(o3) && others.length > 2); opts.push(o3);
        const sh = opts.slice().sort(() => Math.random() - .5);
        return { q: `My ${PN[r.piece]} move sets up a threat. If you ignore it, what do I play next?`, opts: sh, ok: sh.indexOf(mate.san), why: `I threaten ${mate.san}, checkmate. Find a move that stops it.`, mark: { [mate.to]: "warn" }, arrows: [{ m: mate.from + mate.to, c: "r" }] };
      }
      if (!/threatens|attacks/.test(why)) return null;
      const lz = loose(f), sqs = Object.keys(lz).filter(s => why.includes(s)); if (!sqs.length) return null;
      const t = sqs.sort((a, b) => lz[b].g - lz[a].g)[0], name = s => `${PN[c.get(s).type]} on ${s}`;
      const pool = c.board().flat().filter(p => p && p.color === me && p.type !== "k" && !sqs.includes(p.square)).sort((a, b) => V[b.type] - V[a.type] + Math.random() * 2 - 1).slice(0, 2);
      if (pool.length < 2) return null;
      const sh = [t, ...pool.map(p => p.square)].sort(() => Math.random() - .5), att = cheapest(f, t, ot(me));
      return { q: `My ${PN[r.piece]} on ${r.to} is eyeing one of your pieces. Which one?`, opts: sh.map(name), ok: sh.indexOf(t), why: `I threaten to win your ${name(t)}${lz[t].g < V[c.get(t).type] ? " (it's worth more than what defends it)" : ""}. Move it, defend it, or make a bigger threat.`, mark: { [t]: "warn" }, arrows: att ? [{ m: att + t, c: "r" }] : [] };
    }
    /* on your turn: is there one clearly best move that wins something? */
    async function shotQuiz(t) {
      if (!pref.ask || ended() || c.turn() !== G.side) return;
      const f = c.fen(), r = await MP.engine.go(f, { depth: 12, multi: 2 }); if (t !== tk || dead || r.stopped || r.lines.length < 2) return;
      const [a, b] = r.lines, gap = mine(a) - mine(b), m = MP.line(f, a.pv, 1)[0]; if (!m) return;
      if (mine(a) >= 60 && gap >= 18 && (m.captured || m.san.includes("+") || a.mate != null)) {
        G.shot = m.san; quiz = null;
        const ask = a.mate != null && a.mate * sgn() > 0 ? "You have a forced mate. Can you find the first move?" : "One move here is much better than the rest. Can you find it? Look at checks, captures and threats first.";
        say(Object.assign({}, msg, { tag: "QUESTION", col: "purple", html: `<div class="qz"><b class="qh">${i("coach", 12)} QUESTION</b><p>${esc(ask)}</p><div class="row"><button class="btn sm" data-a="hint">${i("bulb", 13)}Give me a hint</button></div></div>` }));
      }
    }

    /* ---------------- moves ---------------- */
    async function userMove(m) {
      const t = ++tk, k = pl.length - 1, f = pl[k].fen; let r; try { r = c.move(Object.assign({ promotion: "q" }, m)); } catch (e) { draw(); return MP.toast("That move is not legal here"); }
      push(r); v = pl.length - 1; thinking = true; arrows = []; marks = {}; hintN = 0; resignArm = 0; const shot = G.shot; G.shot = null; quiz = null; closeIns(); draw(); say({ t: "Let me look at " + r.san, tag: "THINKING" });
      if (shot && shot === r.san) { beep(SFX.good); confetti(); }
      if (c.isGameOver()) return over();
      try {
        let a = await ev(k), b = await ev(k + 1); if (t !== tk || dead) return; if (!a || !b) return coachMove("");
        let drop = mine(a) - mine(b); const best = MP.line(f, a.pv, 1)[0];
        const bk = MP.book(f), bm = bk.find(x => x.san === r.san), known = bm && bm.n >= 5 && bm.n / bk.reduce((s, x) => s + x.n, 0) > .02;
        if (known) drop = Math.min(drop, 4); /* masters play it regularly */
        if (drop >= 10) { /* look twice before interrupting */
          const a2 = await MP.engine.go(f, { depth: 16 }), b2 = await MP.engine.go(pl[k + 1].fen, { depth: 16 }); if (t !== tk || dead) return;
          if (a2.lines[0] && b2.lines[0]) { a = a2.lines[0]; b = b2.lines[0]; A[k] = Promise.resolve(a); A[k + 1] = Promise.resolve(b); drop = mine(a) - mine(b); }
        }
        if (drop >= 10) {
          const e = MP.mistake(f, { from: r.from, to: r.to, promotion: r.promotion }, a, b);
          if (pref.ask && drop >= STOP_AT) {
            thinking = false; hold = { k, e, drop, best: a }; arrows = e.line[0] ? [{ m: e.line[0].from + e.line[0].to, c: "r" }] : []; beep(SFX.bad); draw();
            return say({ t: drop >= 18 ? "Hold on. That one hurts." : "Wait a moment.", b: e.text, tag: "STOP", col: "red", btn: `<button class="btn pri" data-a="back"><span>Take it back</span>${i("undo")}</button>${e.line.length ? `<button class="btn sm" data-a="show">${i("eye", 13)}Show me</button>` : ""}<button class="btn sm" data-a="keep">Play it anyway</button>` });
          }
          G.kept[k + 1] = Math.round(drop);
        }
        const why = MP.reasons(f, { from: r.from, to: r.to, promotion: r.promotion })[0], nm = MP.name(c.fen());
        const pre = shot && shot === r.san ? `<b>${esc(r.san)}</b>! You found it. It ${esc(why)}.`
          : known ? `<b>${esc(r.san)}</b> is a known opening move${nm ? `: this is the ${esc(nm[1])}` : ""}.`
            : shot ? `You played <b>${esc(r.san)}</b>. The strong move was <b>${esc(shot)}</b>.`
              : drop < 2 ? `<b>${esc(r.san)}</b>: ${best && best.san === r.san ? "the move I would have played" : "a good move"}. It ${esc(why)}.` : drop < 5 ? `<b>${esc(r.san)}</b> is fine. It ${esc(why)}.` : drop < 10 ? `<b>${esc(r.san)}</b> is playable, but ${best ? "I had <b>" + esc(best.san) + "</b> in mind" : "there was better"}.` : `<b>${esc(r.san)}</b> was a mistake. We can look at it in the review.`;
        coachMove(pre);
      } catch (e) { noEngine(e); }
    }
    async function coachMove(pre) {
      const t = ++tk; hold = null; thinking = true; v = pl.length - 1; arrows = []; quiz = null; draw(); if (pre != null) say({ t: "My turn", pre, tag: "THINKING" }); else panel();
      const f = c.fen(), L = LV[G.lv]; let mv, bk = null;
      try {
        const t0 = performance.now(), book = MP.book(f).filter(x => x.n >= 15);
        if (book.length && pl.length < 18) { bk = rnd(book); mv = bk.san; await MP.engine.boot(); }
        else { const r = await MP.engine.go(f, { skill: L[1], depth: L[2] }); if (t !== tk || dead || r.stopped) return; mv = MP.uci(r.best); }
        const w = 550 - (performance.now() - t0); if (w > 0) await wait(w); if (t !== tk || dead) return;
        const r = c.move(mv); push(r); v = pl.length - 1; thinking = false; save(); draw();
        if (c.isGameOver()) return over(pre);
        quiz = threatQuiz(f, r);
        say({ t: "I play " + r.san, pre, b: MP.plan(f, { from: r.from, to: r.to, promotion: r.promotion }).text, tag: quiz ? "QUESTION" : "YOUR MOVE", col: quiz ? "purple" : "yellow" });
        const l = await ev(v); if (t !== tk || dead || !l) return;
        const p = MP.plan(f, { from: r.from, to: r.to, promotion: r.promotion }, l.pv), tot = bk && MP.book(f).reduce((s, x) => s + x.n, 0);
        say({ t: "I play " + r.san, pre, b: p.text + (bk ? ` Masters chose this in ${Math.max(1, Math.round(bk.n / tot * 100))}% of the games in this library.` : ""), tag: quiz ? "QUESTION" : "YOUR MOVE", col: quiz ? "purple" : "yellow" });
        if (!quiz) shotQuiz(t);
      } catch (e) { noEngine(e); }
    }
    function over(pre) {
      thinking = false; hold = null; quiz = null; let t, b, won = false;
      if (G.done === "resign") { t = "You resigned"; b = "No shame in that. The review shows where the game turned."; }
      else if (c.isCheckmate()) { won = c.turn() !== G.side; t = won ? "Checkmate. You win!" : "Checkmate."; b = won ? "Well played. Have a look at the review, then try me one level higher." : "The review shows where the game turned. Those moves are worth more than the result."; }
      else { t = "It's a draw"; b = c.isStalemate() ? "Stalemate: the side to move has no legal move and is not in check." : c.isInsufficientMaterial() ? "Neither side has enough pieces left to give mate." : c.isThreefoldRepetition() ? "The same position came up three times." : "Fifty moves passed without a capture or a pawn move."; }
      G.done = G.done || "over"; save(); draw();
      if (won) { beep(SFX.end); confetti(); } else if (G.done === "resign" || c.isCheckmate()) beep(SFX.bad);
      say({ t, pre, b: b + (G.score ? ` You answered ${G.score} question${G.score > 1 ? "s" : ""} right.` : ""), tag: "GAME OVER", col: won ? "green" : "gray", btn: `<button class="btn pri" data-a="review"><span>Review my moves</span>${i("eye")}</button><button class="btn sm" data-a="setup">New game</button>` });
    }
    function unwind(n) { tk++; an++; MP.engine.stop(); thinking = false; hold = null; arrows = []; marks = {}; hintN = 0; quiz = null; G.shot = null; G.done = null; while (n-- && pl.length > 1) { delete A[pl.length - 1]; delete G.kept[pl.length - 1]; pl.pop(); c.undo(); } v = pl.length - 1; closeIns(); save(); draw(); if (!A[v]) ev(v).catch(noEngine); }

    /* ---------------- the four questions ---------------- */
    const liveOnly = () => { if (thinking) { MP.toast("One moment, I am thinking"); return false; } if (v !== pl.length - 1) { v = pl.length - 1; draw(); } return true; };
    function openIns(k, h, x, body) { ins = { k }; if (k !== "danger") { marks = {}; arrows = []; } const e = $("#ins"); e.hidden = false; e.innerHTML = `<div class="sc-h"><span>${esc(h)}</span><button class="tb sm" data-a="closeins" aria-label="Close">${i("x", 13)}</button></div>${x ? `<h2>${esc(x)}</h2>` : ""}<div class="sc-b">${body}</div>`; draw(); }
    function closeIns() { ins = null; const e = $("#ins"); if (e) { e.hidden = true; e.innerHTML = ""; } }
    const skel = `<div class="skel"><i style="width:90%"></i><i style="width:70%"></i><i style="width:80%"></i></div>`;

    async function hint() {
      if (hold || ended() || !liveOnly()) return; if (c.turn() !== G.side) return MP.toast("It is my move");
      const t = tk, k = v, l = await ev(k).catch(noEngine); if (t !== tk || !l || dead) return; const m = MP.line(pl[k].fen, l.pv, 1)[0], why = MP.reasons(pl[k].fen, { from: m.from, to: m.to, promotion: "q" });
      hintN = Math.min(3, hintN + 1); marks = {}; arrows = []; G.hints = (G.hints || 0) + 1;
      if (hintN === 1) say({ t: "Hint 1: the idea", b: `Look for a move that ${MP.joinList(why).replace(/ on [a-h][1-8]/g, "").replace(/threatens \S+#/, "threatens mate")}.`, tag: "HINT", col: "blue", btn: `<button class="btn sm" data-a="hint">Which piece?</button>` });
      if (hintN === 2) { marks = { [m.from]: "hint" }; say({ t: "Hint 2: the piece", b: `Move the ${PN[m.piece]} on ${m.from}.`, tag: "HINT", col: "blue", btn: `<button class="btn sm" data-a="hint">Show the move</button>` }); }
      if (hintN === 3) { arrows = [{ m: m.from + m.to, c: "g" }]; say({ t: "I would play " + m.san, b: `It ${MP.joinList(why)}.`, tag: "HINT", col: "blue" }); }
      beep(SFX.tick); draw();
    }

    function danger() {
      if (ins && ins.k === "danger") { closeIns(); marks = {}; arrows = []; return draw(); }
      if (!liveOnly()) return;
      const x = new Chess(pl[v].fen), me = G.side, op = ot(me), myTurn = x.turn() === me, fl = flipC(x.fen());
      const mineL = myTurn ? loose(fl) : loose(x), theirs = myTurn ? loose(x) : loose(fl);
      const mk = {}, ar = [], rows = [], name = (s, b) => `${b.get(s).color === me ? "your" : "my"} ${PN[b.get(s).type]} on ${s}`;
      if (x.inCheck() && myTurn) rows.push(["w", "warn", `<b>You are in check.</b> Capture the checking piece, block it, or move the king.`]);
      const opMover = myTurn ? fl : x;
      if (opMover && !opMover.inCheck()) { const mt = opMover.moves({ verbose: true }).find(m => m.san.endsWith("#")); if (mt) { rows.push(["w", "warn", `<b>Mate threat:</b> I threaten ${esc(mt.san)}. Stop it before anything else.`]); ar.push({ m: mt.from + mt.to, c: "r" }); mk[mt.to] = "warn"; } }
      Object.keys(mineL).sort((a, b) => mineL[b].g - mineL[a].g).forEach(s => { const a = cheapest(x, s, op); mk[s] = "warn"; if (a) ar.push({ m: a + s, c: "r" }); rows.push(["w", "warn", `<b>Your ${PN[mineL[s].t]} on ${s}</b> can be won${a ? ` by my ${PN[x.get(a).type]} on ${a}` : ""}. You'd lose ${pts(mineL[s].g)}.`]); });
      Object.keys(theirs).sort((a, b) => theirs[b].g - theirs[a].g).forEach(s => { const a = cheapest(x, s, me); mk[s] = "win"; if (a) ar.push({ m: a + s, c: "g" }); rows.push(["g", "target", `<b>My ${PN[theirs[s].t]} on ${s}</b> is ${myTurn ? "yours to win" : "loose"}${a ? ` with your ${PN[x.get(a).type]} on ${a}` : ""}: +${pts(theirs[s].g)}.`]); });
      const HOME = { n: ["b", "g"], b: ["c", "f"], r: ["a", "h"], q: ["d"] }, unmoved = p => p.square[1] === (me === "w" ? "1" : "8") && HOME[p.type].includes(p.square[0]);
      x.board().flat().filter(p => p && p.color === me && "nbrq".includes(p.type) && !unmoved(p) && !mk[p.square] && !x.attackers(p.square, me).length).forEach(p => { mk[p.square] = "loose"; rows.push(["y", "eye", `<b>Your ${PN[p.type]} on ${p.square}</b> has no defender. Safe for now, but loose pieces drop off.`]); });
      marks = mk; arrows = ar.slice(0, 6); beep(SFX.tick);
      const nothing = !rows.length;
      openIns("danger", "WHAT'S IN DANGER?", nothing ? "Nothing is hanging" : `${Object.keys(mineL).length ? "Careful" : "Here is the picture"}`, nothing ? `<p>None of your pieces can be won right now, mine are all covered too, and every one of your pieces has a defender. Good time to improve your worst piece.</p>` : `<ul class="dl">${rows.map(r => `<li class="${r[0]}">${i(r[1], 14)}<span>${r[2]}</span></li>`).join("")}</ul><p class="keys"><span class="sw warn"></span>you can lose · <span class="sw win"></span>you can win · <span class="sw loose"></span>no defender</p>`);
    }

    function plans() {
      if (ins && ins.k === "plans") { closeIns(); marks = {}; arrows = []; return draw(); }
      if (!liveOnly()) return;
      const x = new Chess(pl[v].fen), me = G.side, home = me === "w" ? "1" : "8", ply = pl.length - 1;
      /* the opening, if the game is still on a known line */
      let op = null;
      if (G.fen === MP.START) { const sans = pl.slice(1).map(p => p.san); let best = 0; for (const o of MP.openings) { const os = o.pgn.split(" "); let k = 0; while (k < os.length && k < sans.length && os[k] === sans[k]) k++; if (k >= 2 && k === Math.min(os.length, sans.length) && k > best) { best = k; op = o; } } }
      const nm = MP.lineName(pl.map(p => p.fen));
      /* development checklist */
      const items = [], tgt = { b: me === "w" ? "c3" : "c6", g: me === "w" ? "f3" : "f6" };
      if (ply < 50) {
        for (const fl of ["b", "g"]) { const p = x.get(fl + home); const done = !(p && p.type === "n" && p.color === me); items.push([done, done ? `Knight from ${fl}${home} is in play` : `Knight on ${fl}${home} belongs on ${tgt[fl]}`, done ? null : fl + home + tgt[fl]]); }
        for (const fl of ["c", "f"]) { const p = x.get(fl + home); const done = !(p && p.type === "b" && p.color === me); let a = null; if (!done) { const pref = (fl === "f" ? ["c4", "b5", "d3", "e2", "g2"] : ["f4", "g5", "e3", "d2", "b2"]).map(q => me === "w" ? q : q[0] + (9 - q[1])), ms = x.turn() === me ? x.moves({ square: fl + home, verbose: true }) : []; a = pref.map(q => ms.find(m => m.to === q)).find(Boolean) || null; } items.push([done, done ? `Bishop from ${fl}${home} is in play` : `Bishop on ${fl}${home} wants an open diagonal${a ? `, e.g. ${a.to}` : ""}`, a ? a.from + a.to : null]); }
        const k = x.findPiece({ type: "k", color: me })[0], castled = k && "gcb".includes(k[0]) && k[1] === home && !x.getCastlingRights(me).k && !x.getCastlingRights(me).q, rights = x.getCastlingRights(me);
        items.push([castled, castled ? "King is tucked away" : rights.k || rights.q ? "King should castle" : "King has lost the right to castle: keep it covered", !castled && rights.k ? `${k}${me === "w" ? "g1" : "g8"}` : null]);
        const rooks = x.findPiece({ type: "r", color: me }).filter(s => s[1] === home).sort(); let conn = rooks.length === 2; if (conn) for (let f = rooks[0].charCodeAt(0) + 1; f < rooks[1].charCodeAt(0); f++) if (x.get(String.fromCharCode(f) + home)) conn = false;
        items.push([conn, conn ? "Rooks are connected" : "Connect the rooks: clear the back rank between them", null]);
      }
      const body = () => `${op ? `<div class="opn"><span class="chip c-blue">${esc(op.g)}</span>${esc(op.name)}</div><p class="sub">${esc(op.sum)}</p><div class="lt" style="margin-top:12px">YOUR PLAN AS ${COL[me].toUpperCase()}</div><ul class="pls">${op[me].map((p, n) => `<li><button data-plan="${n}">${i("arrow", 13)}<span>${esc(p[0])}</span></button></li>`).join("")}</ul><div class="tip">${i("warn")}<div><b>Watch out</b>${esc(op.watch)}</div></div>` : nm ? `<div class="opn"><span class="chip c-blue">${esc(nm[0])}</span>${esc(nm[1])}</div>` : ""}
        ${items.length ? `<div class="lt" style="margin-top:14px">DEVELOPMENT CHECKLIST · ${items.filter(x => x[0]).length}/${items.length}</div><ul class="dl">${items.map((it, n) => `<li class="${it[0] ? "ok" : "y"}">${i(it[0] ? "check" : "arrow", 14)}${it[2] ? `<button data-dev="${it[2]}">${esc(it[1])}</button>` : `<span>${esc(it[1])}</span>`}</li>`).join("")}</ul>` : ""}
        <div class="lt" style="margin-top:14px">STOCKFISH'S PLAN FOR YOU</div><div id="eplan">${skel}</div>`;
      openIns("plans", "SHOW ME PLANS", op ? `Your plan in the ${op.name}` : "Your plan from here", body());
      ins.plans = op ? op[me] : []; beep(SFX.tick);
      const t = tk, fen = pl[v].fen;
      MP.engine.go(fen, { depth: 13, first: true }).then(r => {
        if (t !== tk || dead || !ins || ins.k !== "plans" || !r.lines[0]) return;
        const L = MP.line(fen, r.lines[0].pv, 8), off = x.turn() === me ? 0 : 1, steps = [];
        for (let n = off; n < L.length && steps.length < 3; n += 2) { const before = n ? L[n - 1].fen : fen, m = L[n]; steps.push([m, MP.reasons(before, { from: m.from, to: m.to, promotion: "q" })]); }
        ins.line = { fen, L };
        $("#eplan").innerHTML = steps.length ? `<div class="cand">${steps.map(([m, w]) => `<div><b>${esc(m.num.replace("...", "…") + m.san)}</b><p>${esc(w.length ? w[0][0].toUpperCase() + MP.joinList(w).slice(1) : "Improves the position")}.</p></div>`).join("")}</div><div class="row"><button class="btn sm" data-a="playout">${i("play", 13)}Play it out</button></div>` : `<p class="empty">No moves left to plan.</p>`;
      }).catch(noEngine);
    }

    async function better() {
      if (ins && ins.k === "better") { closeIns(); arrows = []; return draw(); }
      if (!liveOnly()) return;
      const fen = pl[v].fen, x = new Chess(fen), me = G.side, F = factors(fen);
      const rows = [["Material", "mat", "Points: pawn 1, knight and bishop 3, rook 5, queen 9"], ["Development", "dev", "Minor pieces off the back rank, plus castling"], ["King safety", "king", "Castled, pawn shield, enemy pieces near the king"], ["Centre", "ctr", "Control and occupation of d4, e4, d5, e5"], ["Activity", "mob", "Number of legal moves"], ["Pawns", "pawn", "Passed pawns and the bishop pair, minus doubled or isolated pawns"]];
      const fmt = n => Math.round(n * 10) / 10;
      const tbl = `<table class="ft"><thead><tr><th></th><th>You</th><th></th><th>Coach</th></tr></thead><tbody>${rows.map(([lab, k, tip]) => { const a = F[me][k], b = F[ot(me)][k], lo = Math.min(0, a, b), tot = (a - lo) + (b - lo) || 1, share = Math.round((a - lo) / tot * 100); return `<tr title="${esc(tip)}"><td>${lab}</td><td class="n${a > b ? " up" : ""}">${fmt(a)}</td><td><div class="fbar"><i style="flex:${share}"></i><u style="flex:${100 - share}"></u></div></td><td class="n${b > a ? " up" : ""}">${fmt(b)}</td></tr>`; }).join("")}</tbody></table>`;
      openIns("better", "WHO'S BETTER?", "Who is better, and why?", `<p id="bv" class="bv">Asking Stockfish…</p>${tbl}<div class="lt" style="margin-top:14px">BEST MOVES ${x.turn() === me ? "FOR YOU" : "FOR ME"} HERE</div><div id="bm">${ended() ? `<p class="empty">The game is over.</p>` : skel}</div>`);
      beep(SFX.tick);
      const t = tk; let r; try { r = await MP.engine.go(fen, { depth: 13, multi: 3, first: true }); } catch (e) { return noEngine(e); }
      if (t !== tk || dead || !ins || ins.k !== "better" || !r.lines[0]) { if (ins && ins.k === "better" && !r.lines[0] && $("#bv")) $("#bv").textContent = ended() ? "The game is over." : "No score available."; return; }
      const l = r.lines[0], d = F[me].mat - F[ot(me)].mat, big = rows.slice(1).map(([lab, k]) => [lab, F[me][k] - F[ot(me)][k], k]).filter(z => Math.abs(z[1]) >= (z[2] === "mob" ? 6 : z[2] === "ctr" ? 2 : 1)).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 2);
      $("#bv").innerHTML = `<b>${esc(verdict(l))}</b> <span class="chip c-gray">${MP.score(l)}</span><br>${d ? `You are ${d > 0 ? "up" : "down"} ${pts(Math.abs(d))} of material. ` : "Material is level. "}${big.map(z => `${z[1] > 0 ? "You" : "I"} lead in ${z[0].toLowerCase()}.`).join(" ")}`;
      ins.cands = r.lines.map(z => ({ fen, L: MP.line(fen, z.pv, 6) }));
      arrows = r.lines.slice(0, 3).map((z, n) => { const m = MP.line(fen, z.pv, 1)[0]; return m ? { m: m.from + m.to, c: n ? "b" : "g" } : null; }).filter(Boolean); draw();
      $("#bm").innerHTML = `<div class="cand">${r.lines.map((z, n) => { const L = MP.line(fen, z.pv, 1), m = L[0]; if (!m) return ""; const w = MP.reasons(fen, { from: m.from, to: m.to, promotion: "q" }); return `<div><b>${esc(m.san)}</b><p>${esc(w.length ? w[0][0].toUpperCase() + MP.joinList(w).slice(1) : "Keeps the balance")}.</p><span class="ev">${MP.score(z)}</span><button class="tb" data-cand="${n}" aria-label="Play out ${esc(m.san)}">${i("play", 13)}</button></div>`; }).join("")}</div>`;
    }

    /* animate a line on the board, then come back */
    async function playOut(fen, L) {
      const t = ++an; bd.set(fen, { last: MP.last(pl[v]) }); beep(SFX.tick);
      for (const m of L.slice(0, 6)) { await wait(800); if (t !== an || dead) return; bd.set(m.fen, { last: [m.from, m.to], check: MP.chk(m.san) }); beep(m.captured ? SFX.take : SFX.move); }
      await wait(1500); if (t === an && !dead) draw();
    }
    async function showLine() { if (hold) playOut(pl[v].fen, hold.e.line); }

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
      rows.sort((x, y) => y.d - x.d); G.rev = rows; const acc = Math.round(good / ks.length * 100);
      say({ t: `${good} of ${ks.length} moves were sound (${acc}%)`, b: rows.length ? "These are the moments worth another look, biggest first:" : "I have nothing to correct. Try a higher level.", tag: "REVIEW", col: "blue", html: `<div class="acc"><i style="width:${acc}%"></i></div><div class="revs">${rows.slice(0, 5).map((r, n) => `<button data-rev="${n}"><b>${esc(MP.num(pl[r.k].fen) + pl[r.k + 1].san)}</b><span class="chip c-${r.d >= 18 ? "red" : r.d >= 10 ? "orange" : "yellow"}">${r.d >= 18 ? "big mistake" : r.d >= 10 ? "mistake" : "inaccuracy"}</span></button>`).join("")}</div>` });
      ev(pl.length - 1).catch(() => { });
    }
    function revAt(n) {
      const r = G.rev[n], x = pl[r.k + 1], b = MP.line(pl[r.k].fen, r.a.pv, 1)[0], e = r.b ? MP.mistake(pl[r.k].fen, { from: x.from, to: x.to, promotion: x.promotion }, r.a, r.b) : { text: "The game ended in a draw here." };
      v = r.k; draw(); bd.arrows([{ m: x.from + x.to, c: "r" }, { m: b.from + b.to, c: "g" }]);
      say({ t: `${MP.num(pl[r.k].fen)}${x.san}`, b: `${e.text} Better was ${b.san}: it ${MP.joinList(MP.reasons(pl[r.k].fen, { from: b.from, to: b.to, promotion: "q" }))}.`, tag: "REVIEW", col: "blue", btn: `<button class="btn sm" data-a="review">${i("back", 13)}All moments</button><button class="btn sm" data-a="live">Back to the game</button>` });
    }

    const act = {
      hint, danger, plans, better, review, show: showLine, setup,
      flip() { bd.flip(); draw(); if (A[pl.length - 1]) A[pl.length - 1].then(bar); },
      prev() { an++; v = Math.max(0, v - 1); draw(); }, next() { an++; v = Math.min(pl.length - 1, v + 1); draw(); },
      closeins() { closeIns(); marks = {}; arrows = []; draw(); },
      playout() { if (ins && ins.line) playOut(ins.line.fen, ins.line.L); },
      pgn() { MP.copyPgn(pl, { White: G.side === "w" ? "You" : "Coach", Black: G.side === "b" ? "You" : "Coach", Event: "Royal Gambit" }); },
      bar() { pref.bar = !pref.bar; savePref(); draw(); if (pref.bar && A[pl.length - 1]) A[pl.length - 1].then(bar); },
      sound() { MP.set("sound", !MP.get("sound", true)); draw(); beep(SFX.good); },
      back() { unwind(1); say({ t: "Try again", b: "Same position. Before you move, check what your opponent can capture.", tag: "YOUR MOVE", col: "yellow", btn: `<button class="btn sm" data-a="hint">${i("bulb", 13)}Give me a hint</button><button class="btn sm" data-a="danger">${i("warn", 13)}What's in danger?</button>` }); },
      keep() { const x = pl[v]; G.kept[v] = Math.round(hold.drop); coachMove(`<b>${esc(x.san)}</b> it is. I will not go easy on you.`); },
      live() { an++; v = pl.length - 1; draw(); if (msg.tag === "REVIEW") ended() ? over() : say({ t: c.turn() === G.side ? "Your move" : "My move", b: "Back to the game.", tag: "YOUR MOVE", col: "yellow" }); },
      undo() { if (hold) return act.back(); if (pl.length - 1 <= G.pre) return MP.toast("Nothing to take back"); let n = pl[pl.length - 1].color === G.side ? 1 : 2; if (pl.length - 1 - n < G.pre) return MP.toast("Nothing to take back"); unwind(n); say({ t: "Your move", b: "Taken back.", tag: "YOUR MOVE", col: "yellow" }); },
      resign() { if (ended()) return; if (!resignArm) { resignArm = setTimeout(() => { resignArm = 0; draw(); }, 3000); return draw(); } clearTimeout(resignArm); resignArm = 0; tk++; MP.engine.stop(); G.done = "resign"; over(); },
      retry() { A = {}; if (c.turn() === G.side) { ev(pl.length - 1).then(() => say({ t: "Your move", b: "The engine is running.", tag: "YOUR MOVE", col: "yellow" })).catch(noEngine); } else coachMove(); }
    };
    function click(e) {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.a) act[d.a](); else if (d.rev) revAt(+d.rev); else if (d.q) answer(+d.q);
      else if (d.ply) { an++; v = +d.ply; draw(); }
      else if (d.plan != null && ins && ins.plans) { $$(".pls button").forEach(x => x.classList.toggle("on", x === b)); arrows = ins.plans[+d.plan][1].map(m => ({ m, c: "b" })); marks = {}; draw(); }
      else if (d.dev) { arrows = [{ m: d.dev, c: "b" }]; marks = {}; draw(); }
      else if (d.cand && ins && ins.cands) { const z = ins.cands[+d.cand]; playOut(z.fen, z.L); }
    }
    function typed(e) {
      e.preventDefault(); const s = $("#ti").value.trim(); if (!s) return; if (hold || thinking || v !== pl.length - 1 || c.turn() !== G.side || ended()) return MP.toast("It is not your move right now");
      let m; try { const x = new Chess(c.fen()); const r = x.move(s, { strict: false }); m = { from: r.from, to: r.to, promotion: r.promotion }; } catch (_) { return MP.toast("“" + s + "” is not a legal move here"); } $("#ti").value = ""; userMove(m);
    }

    /* where to start: a link with a position goes straight to the board, otherwise the setup screen */
    const f = q.get("fen");
    if (f) { try { const o = { side: q.get("side") === "b" ? "b" : "w", lv: pref.lv, title: q.get("title") || "a chosen position", fen: f }; new Chess(f); if (q.get("line")) { o.fen = MP.START; o.mv = MP.replay(MP.decode(q.get("line"))).slice(1).map(x => x.san); } history.replaceState(null, "", "#/play"); game(); begin(o); } catch (e) { console.warn(e); setup(); } }
    else setup();
    return {
      keys: e => {
        if (mode !== "game") return;
        const k = { ArrowLeft: "prev", ArrowRight: "next", h: "hint", d: "danger", p: "plans", b: "better", f: "flip", Escape: "closeins" }[e.key];
        if (k) { e.preventDefault(); act[k](); }
      },
      leave() { dead = true; tk++; an++; MP.engine.stop(); }
    };
  };
})();
