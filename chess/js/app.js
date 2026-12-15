/* Royal Gambit · router and pages */
(function () {
  const { $, $$, esc, i } = MP, app = () => $("#app");
  let page = null; /* { keys(e), leave() } of the page on screen */
  const KIND = { plan: ["PLAN", "blue"], idea: ["IDEA", "gray"], sac: ["SACRIFICE", "orange"], tactic: ["TACTIC", "purple"], warn: ["CAREFUL", "red"], win: ["FINISH", "green"] };
  const kind = k => `<span class="kind c-${KIND[k][1]}">${KIND[k][0]}</span>`;
  const last = p => p && p.from ? [p.from, p.to] : null;
  const chk = s => !!s && /[+#]$/.test(s);
  const START = new Chess().fen();

  /* ---------------- shared widgets ---------------- */
  const navBtns = () => `<div class="bnav"><button class="tb" data-go="first" aria-label="First move">${i("first")}</button><button class="tb" data-go="prev" aria-label="Previous move">${i("prev")}</button><button class="tb wide" data-go="play" aria-label="Play through">${i("play")}</button><button class="tb" data-go="next" aria-label="Next move">${i("next")}</button><button class="tb" data-go="last" aria-label="Last move">${i("last")}</button><span class="sp"></span><button class="tb" data-go="flip" aria-label="Flip the board">${i("flip")}<span class="hidem">Flip</span></button></div>`;
  function moveList(pl, cur, marks) {
    let s = "";
    for (let k = 1; k < pl.length; k++) {
      const n = MP.num(pl[k - 1].fen), w = !n.endsWith("...");
      if (w || k === 1) s += `<span class="mn">${w ? n : n}</span>`;
      s += `<button class="mv${k === cur ? " on" : ""}${marks && marks[k] ? " mk mk-" + marks[k] : ""}" data-ply="${k}">${esc(pl[k].san)}</button>`;
    }
    return s;
  }
  function keepInView(box) { const e = box && $(".on", box); if (e) { const t = e.offsetTop - box.clientHeight / 2; box.scrollTo ? box.scrollTo({ top: t }) : 0; } }
  /* stats table of what masters played here */
  function bookTable(fen, next) {
    const b = MP.book(fen); if (!b.length) return `<p class="empty">No more master games from here in this library.</p>`;
    const tot = b.reduce((s, x) => s + x.n, 0);
    return `<table class="book"><thead><tr><th>Move</th><th>Games</th><th>White wins · draw · Black wins</th></tr></thead><tbody>` + b.map(x => {
      const p = k => Math.round(x[k] / x.n * 100);
      return `<tr class="${x.san === next ? "on" : ""}"><td><button class="bk" data-san="${esc(x.san)}">${esc(x.san)}</button></td><td>${x.n.toLocaleString("en")}<small>${Math.round(x.n / tot * 100)}%</small></td><td><div class="wdl" role="img" aria-label="${p("w")}% White, ${p("d")}% draw, ${p("l")}% Black"><i class="w" style="flex:${x.w}">${p("w") > 14 ? p("w") + "%" : ""}</i><i class="d" style="flex:${x.d}">${p("d") > 14 ? p("d") + "%" : ""}</i><i class="l" style="flex:${x.l}">${p("l") > 14 ? p("l") + "%" : ""}</i></div></td></tr>`;
    }).join("") + `</tbody></table>`;
  }
  const featured = id => MP.games.find(g => g.id === id);
  const gPlies = g => { if (!g._p) { const c = new Chess(); g.pgn.split(" ").forEach(s => c.move(s)); g._p = MP.replay(c.history()); g._at = {}; g._p.forEach((x, k) => { if (k) g._at[MP.num(g._p[k - 1].fen) + x.san] = k; }); } return g._p; };
  const gCard = g => {
    const p = gPlies(g), k = g._at[g.from] - 1;
    return `<a class="gcard" href="#/game/${g.id}">${MP.mini(p[k].fen, g.side)}<span class="gt"><em>${g.y} · ${esc(g.e)}</em><b>${esc(g.w)} – ${esc(g.b)}</b><small>${esc(g.sum)}</small><span class="chip c-green">${esc(g.plan)}</span></span></a>`;
  };
  const playLink = (fen, side, title, pgn) => `#/play?fen=${encodeURIComponent(fen)}&side=${side}&title=${encodeURIComponent(title || "")}` + (pgn ? "&line=" + pgn : "");
  const foot = () => `<footer class="foot card"><div><b>Royal Gambit</b><p>Explanations come from board rules, Stockfish and hand-written notes. No language model is running here, and nothing leaves your browser.</p></div><nav><a href="#/play">Play the coach</a><a href="#/games">Master games</a><a href="#/openings">Openings</a><a href="../">evilzeda</a></nav><p class="cred">Games: <a href="https://www.pgnmentor.com/files.html" target="_blank" rel="noopener">PGN Mentor</a>, with the 2023 and 2024 title matches from <a href="https://theweekinchess.com/" target="_blank" rel="noopener">The Week in Chess</a>. Engine: <a href="https://github.com/niklasf/stockfish.js" target="_blank" rel="noopener">Stockfish.js 10</a> (GPL-3.0). Rules: <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a> (BSD-2). Opening names: <a href="https://github.com/lichess-org/chess-openings" target="_blank" rel="noopener">lichess-org/chess-openings</a> (CC0).</p></footer>`;

  /* ---------------- home ---------------- */
  function home() {
    const g = featured("rubinstein-1907"), p = gPlies(g), at = s => g._at[s];
    const S = [
      { k: at("22.g3") },
      { k: at("22.g3"), t: "Black to move.", b: "Material is level and the black queen is under attack. Moving her looks forced. Akiba Rubinstein has counted the pieces aimed at White’s king, and there are five.", a: ["b6g1", "b7e4"] },
      { k: at("22...Rxc3"), t: "Leave the queen.", b: "The bishop on e4 is the piece that holds White’s king together, and the knight on c3 protected it. The knight is gone. The queen can be taken.", a: ["b7e4"] },
      { k: at("23...Rd2"), t: "Pull the last guard away.", b: "White took the queen. Only White’s own queen still covers e4, so the second rook offers itself on d2. She cannot do both jobs.", a: ["d2e2"] },
      { k: at("24...Bxe4+"), t: "Take the diagonal.", b: "White took the rook too. Now the bishop gets to e4 with check, and the king in the corner has nowhere to go.", a: ["e4h1"] },
      { k: at("25...Rh3"), t: "One quiet move.", b: "White’s queen is pinned to the king. Rxh2 mate is next and nothing can stop it. White resigned here.", a: ["h3h2"], end: 1 }
    ];
    document.title = "Royal Gambit · learn chess plans from master games · evilzeda";
    app().innerHTML = `<section class="story" id="story" style="--n:${S.length}"><div class="stick">
      <div class="panes">
        <div class="pane hero on" data-s="0"><div class="h-bar">${["orange", "yellow", "green", "blue", "purple"].map((c, n) => `<i style="background:var(--${c}-bg);animation-delay:${n * .08}s"></i>`).join("")}</div><h1 class="h-title">Royal <mark>Gambit</mark></h1><p class="h-sub">Learn the plan behind the move.</p><p class="h-tag">See how champions won their best games, then try the same ideas against a coach who stops you when you slip and tells you why.</p><div class="h-btns"><a class="btn pri" href="#/play"><span>Play your coach</span>${i("arrow")}</a><a class="btn" href="#/games">Open a master game</a></div><p class="h-cue">Scroll to play through a game from 1907</p></div>
        ${S.slice(1).map((s, n) => `<div class="pane" data-s="${n + 1}" aria-hidden="true"><p class="crumbs">Rotlewi vs Rubinstein, Łódź 1907${n ? ` · <b>${esc(MP.num(p[s.k - 1].fen) + p[s.k].san)}</b>` : ""}</p><h2>${s.t}</h2><p>${s.b}</p>${s.end ? `<div class="h-btns"><a class="btn pri" href="#/game/rubinstein-1907?drill=1"><span>Find these moves yourself</span>${i("arrow")}</a></div>` : ""}</div>`).join("")}
      </div>
      <div class="hb"><div id="hb"></div></div>
      <div class="pips" aria-hidden="true">${S.map(() => "<i></i>").join("")}</div>
    </div></section>
    <div class="wrap">
      <section class="sec two"><div><h2>A coach that says why</h2><p class="lead">Make a move that loses something and the coach stops the game, shows what your opponent would do, and lets you take it back. When the coach moves, you read the reason and the follow-up.</p><p class="lead">Pick your colour and one of five levels, start from any opening or a famous position, and press a button any time: <b>Give me a hint</b>, <b>What's in danger?</b>, <b>Show me plans</b> or <b>Who's better?</b> The coach also quizzes you on its threats and asks you to find the strong move when there is one.</p><a class="btn pri fit" href="#/play"><span>Play your coach</span>${i("arrow")}</a></div>
      <div class="demo card"><div id="demo"></div><div class="stop"><div class="sc-h"><span>COACH</span><span class="kind c-red">STOP</span></div><b>Hold on. 4.Ng5 loses a piece.</b><p>The knight on g5 can be taken. After 4...Qxg5 you are down a piece compared with now.</p><div class="row"><span class="btn sm">${i("undo", 13)}Take it back</span><span class="btn sm">${i("eye", 13)}Show me</span></div></div></div></section>
      <section class="sec"><h2>${MP.idx.total.toLocaleString("en")} games by the players worth copying</h2><p class="lead">${MP.games.length} of them have notes on the plan and a drill where you find the winning moves. Start here:</p><div class="ggrid">${["morphy-1858", "kasparov-1985", "petrosian-1966", "carlsen-2016"].map(x => gCard(featured(x))).join("")}</div><a class="btn fit" href="#/games">All annotated games ${i("arrow")}</a></section>
      <section class="sec"><h2>Follow one player</h2><p class="lead">Reading many games by one person is the fastest way to pick up how they think.</p><div class="pl">${MP.idx.players.slice().reverse().map(x => `<a href="#/games/${x[0]}"><b>${esc(x[1])}</b><small>${x[3].toLocaleString("en")} games</small></a>`).join("")}<a class="wc" href="#/games/matches"><b>World title matches</b><small>1886–2024 · ${MP.idx.matches} games</small></a></div></section>
      <section class="sec"><h2>Openings as plans, not memory work</h2><p class="lead">${MP.openings.length} openings with the reason for each move and what both sides want next. The explorer shows what masters played from any position.</p><div class="ogrid sm">${["italian", "najdorf", "kings-indian", "qgd"].map(x => oCard(MP.openings.find(o => o.id === x))).join("")}</div><a class="btn fit" href="#/openings">All openings ${i("arrow")}</a></section>
      ${foot()}</div>`;
    const bd = new MP.Board($("#hb"), { side: "b", coords: false });
    const demo = new MP.Board($("#demo"), { side: "w", coords: false }), dc = new Chess(); "e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5".split(" ").forEach(s => dc.move(s));
    demo.set(dc.fen(), { last: ["f3", "g5"], arrows: [{ m: "d8g5", c: "r" }] });
    let cur = -1; const st = $("#story"), panes = $$(".pane", st), pips = $$(".pips i", st), hb = $("#hb");
    const upd = () => {
      if (!st.isConnected) return;
      const r = st.getBoundingClientRect(), span = r.height - innerHeight + 52, y = Math.max(0, Math.min(1, (52 - r.top) / span)), f = y * (S.length - 1), s = Math.round(f);
      const t = MP.reduced() ? 0 : Math.max(0, 1 - f * 2.2); hb.style.transform = t ? `perspective(1500px) rotateX(${t * 48}deg) rotateZ(${t * -14}deg) scale(${1 - t * .2})` : "none"; hb.classList.toggle("tilt", t > 0);
      if (s !== cur) { cur = s; bd.set(p[S[s].k].fen, { last: last(p[S[s].k]), arrows: S[s].a || [], check: chk(p[S[s].k].san) }); panes.forEach((e, n) => { e.classList.toggle("on", n === s); e.setAttribute("aria-hidden", n !== s); e.inert = n !== s; }); pips.forEach((e, n) => e.classList.toggle("on", n === s)); }
    };
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    page = { leave() { removeEventListener("scroll", upd); removeEventListener("resize", upd); } };
  }

  /* ---------------- games index ---------------- */
  function games() {
    document.title = "Master games · Royal Gambit";
    const dr = MP.get("drill", {});
    app().innerHTML = `<div class="wrap pg"><header class="ph"><h1>Master games</h1><p class="lead">Each annotated game teaches one plan. Read it first, then press <b>Find the moves</b> and play the winner’s side.</p></header>
      <div class="ggrid">${MP.games.slice().sort((a, b) => a.y - b.y).map(g => gCard(g).replace("</em>", dr[g.id] ? ` · drill ${dr[g.id][0]}/${dr[g.id][1]}</em>` : "</em>")).join("")}</div>
      <section class="sec"><h2>Player libraries</h2><p class="lead">Serious over-the-board games. Rapid, blitz, online and simultaneous games are left out as far as the event name shows it.</p>
      <div class="tblw"><table class="lib"><thead><tr><th>Player</th><th>Years</th><th>Games</th><th>Result</th></tr></thead><tbody>${MP.idx.players.map(x => `<tr><td><a href="#/games/${x[0]}">${esc(x[1])}</a></td><td>${x[7]}–${x[8]}</td><td>${x[3].toLocaleString("en")}</td><td><div class="wdl" role="img" aria-label="${x[4]} wins, ${x[5]} draws, ${x[6]} losses"><i class="g" style="flex:${x[4]}">${Math.round(x[4] / x[3] * 100)}% won</i><i class="d" style="flex:${x[5]}">${Math.round(x[5] / x[3] * 100)}%</i><i class="r" style="flex:${x[6]}">${x[6] / x[3] > .09 ? Math.round(x[6] / x[3] * 100) + "%" : ""}</i></div></td></tr>`).join("")}</tbody></table></div>
      <a class="btn pri fit" href="#/games/matches"><span>World championship matches, 1886–2024</span>${i("arrow")}</a></section>${foot()}</div>`;
  }

  /* ---------------- one library ---------------- */
  function library(id, q) {
    const P = MP.idx.players.find(x => x[0] === id), M = id === "matches"; if (!P && !M) return lost();
    const title = M ? "World championship matches" : P[1]; document.title = title + " · Royal Gambit";
    app().innerHTML = `<div class="wrap pg"><header class="ph"><p class="crumbs"><a href="#/games">Master games</a><span>/</span>${esc(title)}</p><h1>${esc(title)}</h1></header><div id="lb" class="card pad"><p class="empty">Loading games…</p></div>${foot()}</div>`;
    MP.getLib(id).then(L => {
      if (!$("#lb")) return;
      const sn = M ? null : P[2], mine = g => g.w.startsWith(sn), F = { q: "", side: "", res: "", first: "", y: "", sort: "new", line: q.get("line") || "", n: 40 };
      const FM = { e4: "Mc", d4: "Lb", c4: "Ka", Nf3: "GV" }, years = M ? [...new Set(L.map(g => g.e.slice(-4)))] : [];
      $("#lb").innerHTML = `<form class="filt" onsubmit="return false"><label class="search">${i("search")}<input type="search" name="q" placeholder="${M ? "Player" : "Opponent, event or year"}" aria-label="Search games"></label>
        ${M ? `<select name="y" aria-label="Match"><option value="">All matches</option>${years.map(y => `<option>${y}</option>`).join("")}</select>` : `<select name="side" aria-label="Colour"><option value="">White or Black</option><option value="w">${esc(sn)} as White</option><option value="b">${esc(sn)} as Black</option></select>`}
        <select name="res" aria-label="Result"><option value="">Any result</option>${M ? `<option value="1">White won</option><option value="0">Black won</option>` : `<option value="W">${esc(sn)} won</option><option value="L">${esc(sn)} lost</option>`}<option value="=">Draw</option></select>
        <select name="first" aria-label="First move"><option value="">Any first move</option>${Object.keys(FM).map(k => `<option value="${k}">1.${k}</option>`).join("")}<option value="x">Other</option></select>
        <select name="sort" aria-label="Order"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="short">Shortest first</option></select></form>
        ${F.line ? `<p class="tip2">Only games that start with <b id="ln"></b>. <a href="#/games/${id}">Show all</a></p>` : ""}<p class="cnt" id="cnt" role="status"></p><div class="tblw"><table class="lib games"><thead><tr><th>White</th><th>Black</th><th></th><th>Event</th><th>Opening</th><th>Moves</th></tr></thead><tbody id="rows"></tbody></table></div><button class="btn" id="more">Show more</button>`;
      if (F.line) $("#ln").textContent = MP.lineText(MP.line(START, MP.decode(F.line).map(m => m.from + m.to + (m.promotion || "")), 30));
      const fm = m => { const k = Object.keys(FM).find(k => m.startsWith(FM[k])); return k || "x"; };
      const draw = () => {
        const t = F.q.toLowerCase().split(/\s+/).filter(Boolean);
        let R = L.filter(g => (!F.line || g.m.startsWith(F.line)) && (!F.side || mine(g) === (F.side === "w")) && (!F.y || g.e.endsWith(F.y)) && (!F.first || fm(g.m) === F.first) && (!F.res || (F.res === "W" ? g.r !== "=" && (g.r === "1") === mine(g) : F.res === "L" ? g.r !== "=" && (g.r === "1") !== mine(g) : g.r === F.res)) && t.every(w => (g.w + " " + g.b + " " + g.e + " " + g.y + " " + g.c).toLowerCase().includes(w)));
        if (F.sort === "new") R = R.slice().reverse(); if (F.sort === "short") R = R.slice().sort((a, b) => a.m.length - b.m.length);
        $("#cnt").textContent = R.length.toLocaleString("en") + (R.length === 1 ? " game" : " games");
        $("#rows").innerHTML = R.slice(0, F.n).map(g => `<tr><td><a href="#/game/${id}/${g.n}">${esc(g.w)}</a></td><td><a href="#/game/${id}/${g.n}">${esc(g.b)}</a></td><td class="rs">${MP.res(g.r)}</td><td>${esc(g.e)}${g.e.includes(g.y) ? "" : ", " + g.y}${g.rd ? `<small>round ${esc(g.rd)}</small>` : ""}</td><td>${esc(opName(g))}</td><td>${Math.ceil(MP.decode(g.m).length / 2)}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">No games match. Clear a filter to see more.</td></tr>`;
        $("#more").hidden = R.length <= F.n;
      };
      $(".filt").oninput = e => { F[e.target.name] = e.target.value; F.n = 40; draw(); };
      $("#more").onclick = () => { F.n += 60; draw(); }; draw();
    }).catch(fail);
  }
  function opName(g) { if (g._o == null) { const f = MP.replay(MP.decode(g.m).slice(0, 20)).map(x => x.fen), n = MP.lineName(f); g._o = n ? n[1].split(",")[0] : g.c; } return g._o; }
  const fail = e => { console.error(e); const b = $("#lb") || app(); b.innerHTML = `<p class="empty">This file could not be loaded. Check the connection and reload the page.</p>`; };
  const lost = () => { document.title = "Not found · Royal Gambit"; app().innerHTML = `<div class="wrap pg"><h1>Nothing on this square</h1><p class="lead">That page does not exist. <a class="u" href="#/games">Go to master games</a>.</p></div>`; };

  /* ---------------- game viewer and drill ---------------- */
  function game(id, n, q) {
    if (n == null) { const g = featured(id); if (!g) return lost(); return viewer({ id, pl: gPlies(g), w: g.w, b: g.b, res: g.r, y: g.y, ev: g.e, side: g.side, plan: g.plan, sum: g.sum, notes: g.notes.map(x => ({ k: g._at[x[0]], mv: x[0], kind: x[1], t: x[2], b: x[3], a: x[4] || [] })), from: g._at[g.from], evals: MP.evals[id], back: ["#/games", "Master games"] }, q); }
    app().innerHTML = `<div class="wrap pg"><div id="lb" class="card pad"><p class="empty">Loading game…</p></div></div>`;
    MP.getLib(id).then(L => {
      const g = L[+n]; if (!g) return lost(); if (!$("#lb")) return;
      const pl = MP.replay(MP.decode(g.m)), T = id === "matches" ? "World championship matches" : MP.idx.players.find(x => x[0] === id)[1];
      viewer({ id: id + "/" + n, pl, w: g.w, b: g.b, res: g.r, y: g.y, ev: g.e, side: g.r === "0" || (g.r === "=" && id !== "matches" && !g.w.startsWith(MP.idx.players.find(x => x[0] === id)[2])) ? "b" : "w", notes: [], from: Math.min(17, Math.max(1, pl.length - 10)), back: ["#/games/" + id, T], opening: opName(g) }, q);
    }).catch(fail);
  }
  function viewer(G, q) {
    document.title = `${G.w} – ${G.b}, ${G.y} · Royal Gambit`;
    const N = G.pl.length - 1, marks = {}; G.notes.forEach(x => marks[x.k] = x.kind);
    let cur = 0, timer = null, eng = false, D = null, token = 0;
    const at = {}; G.notes.forEach((x, k) => at[x.k] = k);
    app().innerHTML = `<div class="app two"><main class="center">
      <header class="card lhead"><p class="crumbs"><a href="${G.back[0]}">${esc(G.back[1])}</a><span>/</span>${esc(G.ev)}${String(G.ev).includes(G.y) ? "" : ", " + G.y}</p><div class="lh-row"><h1>${esc(G.w)} – ${esc(G.b)}</h1><div class="chips"><span class="chip c-yellow">${MP.res(G.res)}</span>${G.plan ? `<span class="chip c-green">${esc(G.plan)}</span>` : G.opening ? `<span class="chip c-blue">${esc(G.opening)}</span>` : ""}</div></div>${G.sum ? `<p class="sub">${esc(G.sum)}</p>` : ""}</header>
      <section class="card bcard"><div class="seg" role="tablist"><button role="tab" data-m="read" class="on">Read the game</button><button role="tab" data-m="drill">Find the moves</button><span class="sp"></span><button data-m="eng" aria-pressed="false">${i("chart", 13)} Engine</button></div><div class="bwrap"><div id="bd"></div></div>${navBtns()}<div id="ev"></div></section>
      ${G.notes.length ? `<section class="card stepper"><div class="sp-h"><b>KEY MOMENTS</b><span id="spc"></span></div><div class="sp-row">${G.notes.map((x, k) => `<button data-note="${k}" title="${esc(x.t)}"><span class="n">${k + 1}</span><span class="t">${esc(x.mv)}</span></button>`).join("")}</div></section>` : ""}</main>
      <aside class="right"><section class="card stepcard" id="note" aria-live="polite"></section><section class="card pad"><div class="lt">MOVES</div><div class="moves" id="mv"></div><div class="row"><a class="btn sm" id="pf">${i("coach", 13)}Play on against the coach</a><button class="btn sm" id="cp">${i("copy", 13)}Copy PGN</button></div></section></aside></div>`;
    const bd = new MP.Board($("#bd"), { side: G.side, movable: () => D && !D.wait && !D.done ? D.side : null, onMove: guess });
    function show(k, o) {
      cur = Math.max(0, Math.min(D ? D.k : N, k)); const x = G.pl[cur], nt = at[cur] != null ? G.notes[at[cur]] : null;
      bd.set(x.fen, { last: last(x), check: chk(x.san), arrows: (!D && nt ? nt.a : []).concat(o && o.arrows || []), marks: o && o.marks });
      const pl = D ? G.pl.slice(0, D.k + 1) : G.pl; $("#mv").innerHTML = moveList(pl, cur, D ? null : marks); keepInView($("#mv"));
      $("#pf").href = playLink(x.fen, x.fen.split(" ")[1], `${G.w} – ${G.b}, ${G.y}`);
      if (!D) note(nt); graph(); if (eng) think();
      $$(".sp-row button").forEach((b, n) => { const c = G.notes[n].k; b.className = c === cur ? "on" : c < cur ? "done" : ""; });
      const r = $(".sp-row"); if (r) { const d = G.notes.filter(x => x.k <= cur).length; r.style.setProperty("--p", (d > 1 ? (d - 1) / (G.notes.length - 1) * 100 : 0) + "%"); $("#spc").textContent = d ? `${d} of ${G.notes.length}` : `${G.notes.length} moments`; }
    }
    function note(nt) {
      const nx = G.notes.find(x => x.k > cur), el = $("#note");
      const head = cur ? MP.num(G.pl[cur - 1].fen) + G.pl[cur].san : "Start";
      let body;
      if (nt) body = `<h2>${esc(nt.t)}</h2><div class="sc-b"><p>${esc(nt.b)}</p></div>`;
      else if (!cur) body = `<h2>${G.plan ? "The plan: " + esc(G.plan.toLowerCase()) : "Step through the game"}</h2><div class="sc-b"><p>${G.notes.length ? `This game has ${G.notes.length} key moments. Jump from one to the next, or use the arrow keys to see every move.` : "Use the arrow keys to see every move. The line below each move says what it does. Turn on the engine for a second opinion."}</p></div>`;
      else { const r = MP.reasons(G.pl[cur - 1].fen, { from: G.pl[cur].from, to: G.pl[cur].to, promotion: G.pl[cur].promotion }); body = `<h2>${esc(head)}</h2><div class="sc-b"><p>This move ${esc(MP.joinList(r))}.</p></div>`; }
      el.innerHTML = `<div class="sc-h"><span>${esc(head)}</span>${nt ? kind(nt.kind) : ""}</div>${body}<div class="sc-nav">${cur ? `<button class="btn" data-go="prev" aria-label="Back one move">${i("back")}</button>` : ""}${nx ? `<button class="btn pri" data-note="${G.notes.indexOf(nx)}"><span>Next: ${esc(nx.t)}</span>${i("arrow")}</button>` : cur < N ? `<button class="btn pri" data-go="next"><span>Next move</span>${i("arrow")}</button>` : `<button class="btn pri" data-m="drill"><span>Find the moves yourself</span>${i("target")}</button>`}</div><p class="keys"><kbd>←</kbd><kbd>→</kbd> move · <kbd>Space</kbd> play · <kbd>F</kbd> flip</p>`;
    }
    function graph() {
      const b = $("#ev"); if (!eng || D) { b.innerHTML = ""; return; }
      if (!b.firstChild) b.innerHTML = `<div class="evl"><b id="evs">…</b><span id="evp"></span></div>${G.evals ? `<svg id="evg" class="evg" viewBox="0 0 600 90" preserveAspectRatio="none" role="img" aria-label="Engine evaluation over the game"></svg>` : ""}`;
      if (G.evals) { const E = G.evals, y = v => 45 - (MP.win({ cp: v }) - 50) * .84, X = k => k / (E.length - 1) * 600; $("#evg").innerHTML = `<path class="ea" d="M0 90L${E.map((v, k) => X(k).toFixed(1) + " " + y(v).toFixed(1)).join("L")}L600 90Z"/><path class="el" d="M${E.map((v, k) => X(k).toFixed(1) + " " + y(v).toFixed(1)).join("L")}"/><path class="e0" d="M0 45H600"/><path class="ec" d="M${X(cur)} 0V90"/>`; $("#evg").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); show(Math.round((e.clientX - r.left) / r.width * N)); }; }
    }
    function think() {
      const t = ++token, f = G.pl[cur].fen; MP.engine.stop();
      if (new Chess(f).isGameOver()) { $("#evs").textContent = MP.res(G.res); $("#evp").textContent = "Game over"; return; }
      $("#evs").textContent = "…"; $("#evp").textContent = "Thinking";
      MP.engine.go(f, { depth: 16 }).then(r => { if (t !== token || !$("#evs") || !r.lines[0]) return; $("#evs").textContent = MP.score(r.lines[0]); $("#evp").textContent = "Best: " + MP.lineText(MP.line(f, r.lines[0].pv, 6)); }).catch(() => { if ($("#evp")) $("#evp").textContent = "The engine could not start in this browser."; });
    }
    /* drill: the reader plays the winner's side */
    function drill(on) {
      stop(); token++; MP.engine.stop();
      $$("[role=tab]").forEach(b => { const s = (b.dataset.m === "drill") === on; b.classList.toggle("on", s); b.setAttribute("aria-selected", s); });
      if (!on) { const k = D ? D.k : cur; D = null; return show(k); }
      let k = G.from - 1; D = { side: G.side, k, ok: 0, tot: 0, tries: 0 };
      if (G.pl[k].fen.split(" ")[1] !== G.side) D.k = ++k;
      bd.flip(G.side); MP.engine.boot().catch(() => { }); ask();
    }
    function ask(msg) {
      show(D.k); D.tries = 0; D.wait = false;
      if (D.k >= N) return finish();
      panel(msg || `<p>You are ${G.side === "w" ? "White" : "Black"}. What did ${esc((G.side === "w" ? G.w : G.b).split(",")[0])} play here?</p>`, "YOUR MOVE", "yellow");
    }
    function panel(html, tag, col, extra) {
      $("#note").innerHTML = `<div class="sc-h"><span>FIND THE MOVES</span><span class="kind c-${col}">${tag}</span></div><div class="sc-b">${html}</div><div class="row">${extra || `<button class="btn sm" data-d="hint">${i("bulb", 13)}Hint</button><button class="btn sm" data-d="tell">${i("eye", 13)}Show the move</button>`}</div><div class="score"><span>First-try moves</span><b>${D.ok} / ${D.tot}</b></div>`;
    }
    const noteAt = k => { const x = G.notes.find(x => x.k === k); if (x) return `<h2>${esc(x.t)}</h2><p>${esc(x.b)}</p>`; const p = G.pl[k]; return `<p>${esc(p.san)} ${esc(MP.joinList(MP.reasons(G.pl[k - 1].fen, { from: p.from, to: p.to, promotion: p.promotion })))}.</p>`; };
    function right(tell) {
      const k = D.k + 1; D.tot++; if (!D.tries && !tell && !D.hint) D.ok++; D.hint = false; D.k = k; D.wait = true; show(k);
      const m = G.pl[k].san, more = k < N;
      panel((tell ? `<p>The game move was <b>${esc(m)}</b>.</p>` : `<p><b>${esc(m)}</b> is right.</p>`) + noteAt(k) + (more && G.notes.some(x => x.k === k + 1) ? noteAt(k + 1) : ""), tell ? "SHOWN" : "FOUND", tell ? "gray" : "green", `<button class="btn pri" data-d="go"><span>${more ? "Continue" : "Finish"}</span>${i("arrow")}</button>`);
      $("[data-d=go]").focus({ preventScroll: true });
    }
    function goOn() { const t = ++token; if (D.k >= N) return finish(); D.k++; show(D.k); const rep = G.pl[D.k].san; if (D.k >= N) return finish(); ask(`<p>${G.side === "w" ? "Black" : "White"} answered <b>${esc(rep)}</b>. Your move.</p>`); }
    function finish() {
      D.done = true; const all = MP.get("drill", {}), old = all[G.id]; if (!old || D.ok / Math.max(1, D.tot) >= old[0] / Math.max(1, old[1])) { all[G.id] = [D.ok, D.tot]; MP.set("drill", all); }
      panel(`<h2>You found ${D.ok} of ${D.tot}</h2><p>${D.ok === D.tot ? "Every move on the first try. Choose a harder game." : "Go again in a few days. Moves you had to look up stick best on the second visit."}</p>`, "DONE", "green", `<button class="btn sm" data-m="drill">Try again</button><button class="btn sm" data-m="read">Read the game</button>`);
    }
    async function guess(m) {
      const x = G.pl[D.k + 1], f = G.pl[D.k].fen;
      const c = new Chess(f), r = c.move(Object.assign({ promotion: "q" }, m));
      if (r.san === x.san) return right();
      D.tries++; D.wait = true; const t = ++token;
      bd.set(c.fen(), { last: [r.from, r.to], check: chk(r.san) });
      const back = `<button class="btn pri" data-d="retry"><span>Try again</span>${i("undo")}</button><button class="btn" data-d="tell">Show</button>`;
      if (c.isCheckmate()) return panel(`<p><b>${esc(r.san)}</b> is mate as well. The game went ${esc(x.san)}, but nobody will complain.</p>`, "ALSO WINS", "green", `<button class="btn pri" data-d="also"><span>Continue</span>${i("arrow")}</button>`);
      panel(`<p>You played <b>${esc(r.san)}</b>. Checking it…</p>`, "CHECKING", "gray", " ");
      try {
        const A = await MP.engine.go(c.fen(), { depth: 12 }), g2 = new Chess(x.fen), B = g2.isGameOver() ? null : await MP.engine.go(x.fen, { depth: 12 });
        if (t !== token || !D) return; const sg = D.side === "w" ? 1 : -1, w = l => sg > 0 ? MP.win(l) : 100 - MP.win(l);
        const a = A.lines[0] ? w(A.lines[0]) : 50, b = B ? w(B.lines[0]) : 100;
        if (a >= b - 4) return panel(`<p><b>${esc(r.san)}</b> is just as strong, says the engine. The game took another road. See if you can find it.</p>`, "GOOD MOVE", "blue", back);
        const base = await MP.engine.go(f, { depth: 12 }); if (t !== token || !D) return;
        const e = MP.mistake(f, { from: r.from, to: r.to, promotion: r.promotion }, base.lines[0], A.lines[0]);
        if (e.line[0]) bd.arrows([{ m: e.line[0].from + e.line[0].to, c: "r" }]);
        panel(`<p>Not <b>${esc(r.san)}</b>. ${esc(e.text)}</p>`, "NOT YET", "orange", back);
      } catch (e) { if (t === token && D) panel(`<p><b>${esc(r.san)}</b> is not the game move. Try again.</p>`, "NOT YET", "orange", back); }
    }
    const stop = () => { clearInterval(timer); timer = null; const b = $(".bnav [data-go=play]"); if (b) { b.innerHTML = i("play"); b.setAttribute("aria-label", "Play through"); } };
    const go = a => {
      if (a === "flip") return bd.flip(); if (D && D.wait && a !== "first" && a !== "prev") return;
      if (a === "play") { if (timer) return stop(); if (D) return; if (cur >= N) show(0); $(".bnav [data-go=play]").innerHTML = i("pause"); $(".bnav [data-go=play]").setAttribute("aria-label", "Pause"); timer = setInterval(() => { if (cur >= N) return stop(); show(cur + 1); }, 1300); return; }
      stop(); show({ first: 0, prev: cur - 1, next: cur + 1, last: D ? D.k : N }[a]);
    };
    app().onclick = e => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.go) go(d.go); else if (d.ply) { stop(); show(+d.ply); } else if (d.note) { stop(); show(G.notes[+d.note].k); }
      else if (d.m === "eng") { eng = !eng; b.classList.toggle("on", eng); b.setAttribute("aria-pressed", eng); if (!eng) { token++; MP.engine.stop(); } graph(); if (eng && !D) think(); }
      else if (d.m) drill(d.m === "drill");
      else if (d.d === "go") goOn(); else if (d.d === "also") { D.tries = 0; right(); } else if (d.d === "tell") right(true); else if (d.d === "retry") { const k = D.tries; show(D.k); D.wait = false; panel(`<p>Same position. Look for a move that ${esc(MP.reasons(G.pl[D.k].fen, { from: G.pl[D.k + 1].from, to: G.pl[D.k + 1].to, promotion: G.pl[D.k + 1].promotion })[0].replace(/ on [a-h][1-8]/g, ""))}.</p>`, "YOUR MOVE", "yellow"); D.tries = k; }
      else if (d.d === "hint") { D.hint = true; show(D.k, { marks: { [G.pl[D.k + 1].from]: "hint" } }); MP.toast("Move the " + MP.PN[G.pl[D.k + 1].piece] + " on " + G.pl[D.k + 1].from); }
      else if (b.id === "cp") copyPgn(G.pl, { White: G.w, Black: G.b, Event: G.ev, Date: G.y + ".??.??", Result: { "1": "1-0", "0": "0-1", "=": "1/2-1/2" }[G.res] });
    };
    page = { keys: e => { const a = { ArrowLeft: "prev", ArrowRight: "next", Home: "first", End: "last", " ": "play", f: "flip" }[e.key]; if (a) { e.preventDefault(); go(a); } }, leave() { clearInterval(timer); token++; MP.engine.stop(); } };
    show(+q.get("p") || 0); if (q.get("drill")) drill(true);
  }
  function copyPgn(pl, h) {
    const c = new Chess(pl[0].fen); for (const k in h) c.setHeader(k, String(h[k])); pl.slice(1).forEach(x => c.move(x.san));
    const t = c.pgn(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => MP.toast("PGN copied"), () => { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* old API */ } a.remove(); MP.toast(ok ? "PGN copied" : "Your browser blocked copying"); });
  }
  MP.copyPgn = copyPgn;

  /* ---------------- openings ---------------- */
  const oPlies = o => { if (!o._p) { const c = new Chess(); o.pgn.split(" ").forEach(s => c.move(s)); o._p = MP.replay(c.history()); o._at = {}; o._p.forEach((x, k) => { if (k) o._at[MP.num(o._p[k - 1].fen) + x.san] = k; }); } return o._p; };
  function oCard(o) { const p = oPlies(o); return `<a class="gcard" href="#/opening/${o.id}">${MP.mini(p[Math.min(p.length - 1, 10)].fen)}<span class="gt"><b>${esc(o.name)}</b><small>${esc(o.sum)}</small></span></a>`; }
  function openings() {
    document.title = "Openings · Royal Gambit"; const gs = [...new Set(MP.openings.map(o => o.g))];
    app().innerHTML = `<div class="wrap pg"><header class="ph row sb"><div><h1>Openings</h1><p class="lead">What each move is for, and what both sides want once the opening is over.</p></div><a class="btn pri fit" href="#/explorer"><span>Open the explorer</span>${i("open")}</a></header>${gs.map(g => `<section class="sec tight"><h2>${esc(g)}</h2><div class="ogrid">${MP.openings.filter(o => o.g === g).map(oCard).join("")}</div></section>`).join("")}${foot()}</div>`;
  }
  function explorer(o, q) {
    const base = o ? oPlies(o) : MP.replay(q.get("m") ? MP.decode(q.get("m")) : []);
    let pl = base.slice(), cur = o ? 0 : pl.length - 1, hl = null;
    document.title = (o ? o.name : "Opening explorer") + " · Royal Gambit";
    app().innerHTML = `<div class="app two"><main class="center"><header class="card lhead"><p class="crumbs"><a href="#/openings">Openings</a><span>/</span>${o ? esc(o.g) : "Explorer"}</p><h1>${o ? esc(o.name) : "Opening explorer"}</h1><p class="sub">${o ? esc(o.sum) : `Play any move. The table shows what happened next in ${MP.idx.total.toLocaleString("en")} master games.`}</p></header>
      <section class="card bcard"><div class="opn" id="on" role="status"></div><div class="bwrap"><div id="bd"></div></div>${navBtns().replace(/<button class="tb wide".*?<\/button>/, "")}</section></main>
      <aside class="right"><section class="card stepcard" id="why" aria-live="polite"></section>${o ? `<section class="card pad plans"><div class="lt">WHITE WANTS</div>${plans(o.w, "w")}<div class="lt">BLACK WANTS</div>${plans(o.b, "b")}<div class="tip">${i("warn")}<div><b>Watch out</b>${esc(o.watch)}</div></div></section>` : ""}<section class="card pad"><div class="lt">MASTERS PLAYED</div><div id="bk"></div></section><section class="card pad"><div class="lt">LINE</div><div class="moves short" id="mv"></div><div class="row"><a class="btn sm" id="pf">${i("coach", 13)}Play it against the coach</a>${o ? `<button class="btn sm" data-x="reset">${i("undo", 13)}Main line</button>` : ""}</div><label class="ffl">See games with this line by <select id="who"><option value="">choose a player</option><option value="matches">World title matches</option>${MP.idx.players.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join("")}</select></label></section></aside></div>`;
    function plans(a, s) { return `<ul class="pls">${a.map((x, k) => `<li><button data-plan="${s}${k}">${i("arrow", 13)}<span>${esc(x[0])}</span></button></li>`).join("")}</ul>`; }
    const bd = new MP.Board($("#bd"), { side: "w", movable: () => "both", onMove: play });
    const enc = () => MP.encode(pl.slice(1, cur + 1).map(x => ({ from: x.from, to: x.to, promotion: x.promotion })));
    function play(m) {
      const c = new Chess(pl[cur].fen); let r; try { r = c.move(typeof m === "string" ? m : Object.assign({ promotion: "q" }, m)); } catch (e) { return; }
      if (pl[cur + 1] && pl[cur + 1].san === r.san) return show(cur + 1);
      pl = pl.slice(0, cur + 1); pl.push({ fen: c.fen(), san: r.san, from: r.from, to: r.to, promotion: r.promotion, color: r.color, piece: r.piece, captured: r.captured }); show(cur + 1);
    }
    function show(k) {
      cur = Math.max(0, Math.min(pl.length - 1, k)); const x = pl[cur]; hl = null; $$("[data-plan]").forEach(b => b.classList.remove("on"));
      bd.set(x.fen, { last: last(x), check: chk(x.san) });
      const nm = MP.lineName(pl.slice(0, cur + 1).map(x => x.fen)); $("#on").innerHTML = nm ? `<span class="chip c-blue">${nm[0]}</span> ${esc(nm[1])}` : "Starting position";
      $("#mv").innerHTML = pl.length > 1 ? moveList(pl, cur) : `<p class="empty">No moves yet.</p>`;
      $("#bk").innerHTML = bookTable(x.fen, pl[cur + 1] && pl[cur + 1].san);
      const lab = cur ? MP.num(pl[cur - 1].fen) + x.san : "", inMain = o && cur && base[cur] && base[cur].fen === x.fen, w = inMain && o.why[lab];
      const auto = cur ? MP.reasons(pl[cur - 1].fen, { from: x.from, to: x.to, promotion: x.promotion }) : [];
      const end = inMain && cur === base.length - 1;
      $("#why").innerHTML = `<div class="sc-h"><span>${cur ? esc(lab) : "START"}</span>${end ? `<span class="kind c-green">PLANS NOW</span>` : o && cur && !inMain ? `<span class="kind c-orange">YOUR LINE</span>` : ""}</div><div class="sc-b"><p>${cur ? esc(w || `This move ${MP.joinList(auto)}.`) : o ? "Step through the main line to see why each move is played. You can also move the pieces yourself at any point." : "Move a piece, or click a move in the table."}</p>${end ? "<p>The opening is over. Tap a plan below to see it on the board.</p>" : ""}</div><div class="sc-nav">${cur ? `<button class="btn" data-go="prev" aria-label="Back one move">${i("back")}</button>` : ""}${cur < pl.length - 1 ? `<button class="btn pri" data-go="next"><span>Next: ${esc(MP.num(pl[cur].fen) + pl[cur + 1].san)}</span>${i("arrow")}</button>` : ""}</div>`;
      $("#pf").href = playLink(x.fen, bd.side, nm ? nm[1] : "", enc()); keepInView($("#mv"));
      if (!o) history.replaceState(null, "", "#/explorer" + (cur ? "?m=" + enc() : ""));
    }
    const go = a => a === "flip" ? (bd.flip(), show(cur)) : show({ first: 0, prev: cur - 1, next: cur + 1, last: pl.length - 1 }[a]);
    app().onclick = e => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.go) go(d.go); else if (d.ply) show(+d.ply); else if (d.san) play(d.san); else if (d.x) { pl = base.slice(); show(0); }
      else if (d.plan) { const was = hl === d.plan; pl = base.slice(); show(base.length - 1); if (was) return; hl = d.plan; b.classList.add("on"); bd.arrows(o[d.plan[0]][+d.plan[1]][1].map(m => ({ m, c: d.plan[0] === "w" ? "g" : "p" }))); if (innerWidth < 900) $("#bd").scrollIntoView({ block: "center", behavior: "smooth" }); }
    };
    $("#who").onchange = e => { if (e.target.value) location.hash = `#/games/${e.target.value}?line=${enc()}`; };
    page = { keys: e => { const a = { ArrowLeft: "prev", ArrowRight: "next", Home: "first", End: "last", f: "flip" }[e.key]; if (a) { e.preventDefault(); go(a); } } };
    show(cur);
  }

  /* ---------------- router ---------------- */
  const NAV = [["#/play", "coach", "Play your coach"], ["#/games", "games", "Master games"], ["#/openings", "open", "Openings"]];
  function shell() {
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="#app" onclick="event.preventDefault();document.getElementById('app').focus()">Skip to content</a><header class="top"><a class="brand" href="#/" aria-label="Royal Gambit home"><span class="logo">${MP.piece("n", "w")}</span><span>Royal <mark>Gambit</mark></span></a><nav class="tabs" aria-label="Main">${NAV.map(n => `<a href="${n[0]}">${i(n[1])}<span>${n[2]}</span></a>`).join("")}</nav><span class="sp"></span><button class="tb" id="th" aria-label="Switch light and dark theme">${i("moon")}</button><a class="tb back" href="../" aria-label="Back to evilzeda">${i("globe")}<span>evilzeda</span></a></header><main id="app" tabindex="-1"></main>`);
    $("#th").onclick = () => MP.theme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  }
  function route() {
    if (page && page.leave) page.leave(); page = null; app().onclick = null; document.body.className = "";
    const [path, qs] = (location.hash.slice(1) || "/").split("?"), a = path.split("/").filter(Boolean), q = new URLSearchParams(qs || "");
    $$(".tabs a").forEach(e => { const h = e.getAttribute("href").slice(2), on = h === a[0] || (h === "games" && a[0] === "game") || (h === "openings" && ["opening", "explorer"].includes(a[0])); e.classList.toggle("on", on); on ? e.setAttribute("aria-current", "page") : e.removeAttribute("aria-current"); });
    scrollTo(0, 0);
    if (a.length && !MP._names) { app().innerHTML = `<div class="wrap pg"><p class="empty">Setting up the board…</p></div>`; const h = location.hash; return MP.loadBook().then(() => { if (location.hash === h) route(); }).catch(fail); }
    if (!a.length) home();
    else if (a[0] === "play") page = MP.coach(q);
    else if (a[0] === "games") a[1] ? library(a[1], q) : games();
    else if (a[0] === "game") game(a[1], a[2], q);
    else if (a[0] === "openings") openings();
    else if (a[0] === "opening") { const o = MP.openings.find(o => o.id === a[1]); o ? explorer(o, q) : lost(); }
    else if (a[0] === "explorer") explorer(null, q);
    else lost();
  }
  Object.assign(MP, { navBtns, moveList, keepInView, chk, last, START, featured, gPlies, oPlies });
  MP.start = () => {
    shell();
    addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === "t") return MP.theme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      if (e.key === " " && /BUTTON|A/.test(e.target.tagName)) return;
      if (page && page.keys) page.keys(e);
    });
    addEventListener("hashchange", route); route();
  };
})();
