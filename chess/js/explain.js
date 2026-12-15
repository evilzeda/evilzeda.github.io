/* Royal Gambit · turns engine lines into plain sentences. No language model: board facts and rules only. */
(function () {
  const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, N = MP.PN, ot = c => c === "w" ? "b" : "w";
  const load = f => new Chess(f);
  const uci = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  MP.uci = uci;
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const join = a => a.length === 2 ? a[0] + (/ and |,/.test(a[0] + a[1]) ? ", and it " : " and ") + a[1] : list(a);
  const pts = n => n === 1 ? "a pawn" : n === 2 ? "about two pawns’ worth" : n === 3 ? "a piece" : n === 4 ? "a piece and a pawn" : n === 5 ? "a rook" : n >= 9 ? "a queen’s worth of material" : "a lot of material";
  /* same position, other side to move; null when that would be illegal */
  const flip = f => { const a = f.split(" "); a[1] = ot(a[1]); a[3] = "-"; try { const c = load(a.join(" ")); const k = c.findPiece({ type: "k", color: ot(a[1]) })[0]; return c.isAttacked(k, a[1]) ? null : c; } catch (e) { return null; } };
  /* static exchange: best gain for the side to move by capturing on sq */
  function take(c, sq, d) {
    const p = c.get(sq); if (!p) return 0;
    const ms = c.moves({ verbose: true }).filter(m => m.to === sq && m.captured).sort((a, b) => (V[a.piece] || 99) - (V[b.piece] || 99));
    if (!ms.length) return 0;
    const m = ms[0]; c.move(m); const r = (d || 0) > 8 ? 0 : take(c, sq, (d || 0) + 1); c.undo();
    return Math.max(0, V[m.captured] + (m.promotion ? V[m.promotion] - 1 : 0) - r);
  }
  /* pieces of the side NOT to move that can be won */
  const loose = c => { if (!c) return {}; const o = {}; for (const row of c.board()) for (const p of row) if (p && p.color !== c.turn() && p.type !== "k") { const g = take(c, p.square); if (g > 0) o[p.square] = { g, t: p.type }; } return o; };
  const mat = c => { let s = 0; for (const r of c.board()) for (const p of r) if (p) s += p.color === "w" ? V[p.type] : -V[p.type]; return s; };
  const file = (c, f) => { const o = { w: 0, b: 0 }; for (let r = 1; r < 9; r++) { const p = c.get(f + r); if (p && p.type === "p") o[p.color]++; } return o; };
  const passed = (c, sq, col) => { const f = sq.charCodeAt(0); for (let x = f - 1; x <= f + 1; x++) { if (x < 97 || x > 104) continue; for (let r = +sq[1] + (col === "w" ? 1 : -1); r > 0 && r < 9; r += col === "w" ? 1 : -1) { const p = c.get(String.fromCharCode(x) + r); if (p && p.type === "p" && p.color !== col) return false; } } return true; };
  const safeFromPawns = (c, sq, col) => { const f = sq.charCodeAt(0); for (const x of [f - 1, f + 1]) { if (x < 97 || x > 104) continue; for (let r = +sq[1] + (col === "w" ? 1 : -1); r > 0 && r < 9; r += col === "w" ? 1 : -1) { const p = c.get(String.fromCharCode(x) + r); if (p && p.type === "p" && p.color !== col) return false; } } return true; };

  /* what a move does, as verb phrases, most important first */
  function reasons(fen, mv) {
    const a = load(fen), m = a.move(mv), c = a, col = m.color, op = ot(col), out = [], add = (w, t) => out.push([w, t]);
    const ply = (+fen.split(" ")[5] - 1) * 2, pieces = c.board().flat().filter(p => p && "nbrq".includes(p.type)).length;
    if (c.isCheckmate()) return ["gives checkmate"];
    const back = take(c, m.to), own = m.promotion ? V[m.promotion] : V[m.piece];
    if (m.san.startsWith("O-O")) add(90, "puts the king in safety and brings the rook into play");
    if (m.promotion) add(95, "promotes the pawn to a " + N[m.promotion]);
    if (m.captured) {
      const net = V[m.captured] - back;
      if (net >= 1 && back === 0) add(92, "wins the " + N[m.captured] + " on " + m.to);
      else if (net >= 1) add(92, "wins material by taking the " + N[m.captured] + " on " + m.to);
      else if (net === 0) add(78, m.piece === m.captured ? "trades " + N[m.piece] + "s" : "trades the " + N[m.piece] + " for the " + N[m.captured]);
      else add(80, "gives up the " + N[m.piece] + " for the " + N[m.captured]);
    } else if (back >= 2) add(80, "offers the " + N[m.piece]);
    /* threats made by this move */
    const before = loose(m.color === fen.split(" ")[1] ? load(fen) : null);
    if (!c.inCheck()) {
      const mine = flip(c.fen());
      if (mine) {
        const now = loose(mine), hit = Object.keys(now).filter(s => (!before[s] || now[s].g > before[s].g) && s !== m.to && now[s].g >= 1).sort((x, y) => now[y].g - now[x].g).slice(0, 2);
        const mate = mine.moves().find(s => s.endsWith("#"));
        if (mate) add(93, "threatens " + mate);
        if (hit.length) add(hit.length > 1 ? 84 : 74, (hit.length > 1 ? "attacks " : "threatens ") + list(hit.map(s => "the " + N[now[s].t] + " on " + s)));
      }
    } else {
      const ks = c.findPiece({ type: "k", color: op })[0], at = c.attackers(ks, col);
      add(at.length > 1 ? 88 : at[0] !== m.to ? 86 : 60, at.length > 1 ? "gives a double check" : at[0] !== m.to ? "uncovers a check" : "gives check");
    }
    /* own pieces that were in danger */
    const fb = flip(fen);
    if (fb) {
      const was = loose(fb), still = loose(c);
      const worst = Object.keys(was).sort((x, y) => was[y].g - was[x].g)[0];
      if (worst && was[worst].g >= 1) {
        if (worst === m.from && !back) add(76, "moves the " + N[m.piece] + " out of danger");
        else if (worst !== m.from && !still[worst] && c.get(worst)) add(75, "protects the " + N[was[worst].t] + " on " + worst);
      }
    }
    if (load(fen).inCheck() && !m.captured) add(55, m.piece === "k" ? "steps out of check" : "blocks the check");
    const home = col === "w" ? "1" : "8", ctr = ["d4", "e4", "d5", "e5"], rel = col === "w" ? +m.to[1] : 9 - m.to[1];
    if ("nb".includes(m.piece) && m.from[1] === home && ply < 40) {
      const eye = ctr.filter(s => c.attackers(s, col).includes(m.to));
      add(50, "develops the " + N[m.piece] + (eye.length ? (m.piece === "b" ? ", aiming at " : ", covering ") + list(eye.slice(0, 2)) : ""));
    } else if (m.piece === "n" && rel >= 4 && rel <= 6 && safeFromPawns(c, m.to, col) && c.attackers(m.to, col).some(s => c.get(s).type === "p")) add(58, "settles the knight on " + m.to + ", where no pawn can chase it");
    else if (m.piece === "n" && "cdef".includes(m.to[0]) && !"cdef".includes(m.from[0])) add(40, "brings the knight toward the centre");
    if (m.piece === "p") {
      if (passed(c, m.to, col) && rel >= 4) add(64, rel >= 6 ? "pushes the passed pawn close to promotion" : "advances a passed pawn");
      else if (ctr.includes(m.to)) add(52, ply < 12 ? "takes space in the centre" : "fights for the centre");
      else if ("cf".includes(m.to[0]) && rel === 4 && ply < 24) add(45, "challenges the centre from the side");
      else if ("gh".includes(m.to[0]) && rel >= 4) add(35, "gains space on the kingside");
      else if ("abc".includes(m.to[0]) && rel >= 4) add(35, "gains space on the queenside");
      else if (rel === 3 && "ah".includes(m.to[0])) add(25, "takes the " + (m.to[0] === "a" ? "b" : "g") + (col === "w" ? 4 : 5) + "-square away from enemy pieces");
      else if (rel === 3 && ply < 24 && m.to[0] !== "h" && m.to[0] !== "a") { const g = (m.to[0] === "g" || m.to[0] === "b"); add(30, g ? "makes room for the bishop on the long diagonal" : "supports the centre"); }
    }
    if (m.piece === "r" && !m.captured) {
      const f = file(c, m.to[0]);
      if (rel === 7) add(60, "puts the rook on the seventh rank");
      else if (!f.w && !f.b && m.to[0] !== m.from[0]) add(54, "takes the open " + m.to[0] + "-file");
      else if (!f[col] && m.to[0] !== m.from[0]) add(48, "puts the rook on the half-open " + m.to[0] + "-file");
      else if (rel === 3 && m.from[1] === home) add(46, "lifts the rook to the third rank, ready to swing across");
    }
    if (m.piece === "k" && !m.san.startsWith("O-O") && pieces <= 6) { const d = s => Math.max(Math.abs(s.charCodeAt(0) - 100.5), Math.abs(s[1] - 4.5)); if (d(m.to) < d(m.from)) add(50, "brings the king toward the centre, where it belongs in an endgame"); }
    out.sort((x, y) => y[0] - x[0]);
    if (!out.length) {
      const cnt = q => { const f = flip(q); return f ? f.moves({ square: m.to }).length : 0; };
      const n1 = load(fen).moves({ square: m.from }).length, n2 = cnt(c.fen());
      out.push([1, n2 > n1 ? "gives the " + N[m.piece] + " more squares (" + n2 + " instead of " + n1 + ")" : m.piece === "p" ? "is a useful waiting move that keeps the structure sound" : "repositions the " + N[m.piece]]);
    }
    const seen = new Set(); return out.filter(x => !seen.has(x[1]) && seen.add(x[1])).slice(0, 2).map(x => x[1]);
  }
  MP.reasons = (fen, mv) => { try { return reasons(fen, mv); } catch (e) { console.warn(e); return []; } };

  /* SAN line from a UCI line */
  MP.line = (fen, pv, n) => { const c = load(fen), o = []; for (const u of pv.slice(0, n || 6)) { try { const t = MP.num(c.fen()), m = c.move(uci(u)); o.push({ san: m.san, num: t, fen: c.fen(), from: m.from, to: m.to, color: m.color, captured: m.captured, piece: m.piece }); } catch (e) { break; } } return o; };
  MP.lineText = l => l.map((m, i) => (m.num.endsWith("...") ? (i ? "" : m.num) : m.num) + m.san).join(" ");

  /* why the move just played is a mistake. before/after: engine lines */
  MP.mistake = (fen, mv, before, after) => {
    const c = load(fen), m = c.move(mv), me = m.color, sg = me === "w" ? 1 : -1, af = c.fen(), L = MP.line(af, after.pv, 7), r = L[0];
    if (!r) return { text: "The position gets worse after this move.", line: [] };
    if (after.mate != null && after.mate * sg < 0) { const n = Math.abs(after.mate); return { text: n === 1 ? `${m.san} allows mate on the next move: ${r.san}.` : `${m.san} allows a forced mate in ${n}, starting with ${r.san}.`, line: L }; }
    if (before.mate != null && before.mate * sg > 0) return { text: `You had a forced mate in ${before.mate * sg} here. ${m.san} lets it go.`, line: L, missed: true };
    /* material swing along the refutation, measured when the captures stop */
    const m0 = mat(load(fen)) * sg; const q = [];
    L.forEach((x, i) => { const nx = L[i + 1]; if (i === L.length - 1 ? x.captured && i : nx.captured) return; q.push([mat(load(x.fen)) * sg, i + 1]); });
    const end = q.length ? q[q.length - 1][0] : m0, hit = q.find(x => x[0] <= end + 1 && m0 - x[0] >= 1), upto = hit ? hit[1] : 0;
    const lost = hit ? m0 - hit[0] : 0, why = MP.reasons(af, { from: r.from, to: r.to, promotion: uci(after.pv[0])[ "promotion"] });
    if (upto && (lost >= 2 || (lost >= 1 && r.captured))) {
      const direct = r.captured && r.to === m.to ? `The ${N[m.piece]} on ${m.to} can be taken` : r.captured ? `${r.san} takes the ${N[r.captured]} on ${r.to}` : `${r.san} ${join(why) || "is strong"}`;
      return { text: `${direct}. After ${MP.lineText(L.slice(0, upto))} you are down ${pts(lost)} compared with now.`, line: L.slice(0, upto) };
    }
    const b = MP.line(fen, before.pv, 5), bm = b.length ? b.reduce((s, x, i) => i % 2 === 0 || !b[i + 1] ? Math.max(s, mat(load(x.fen)) * sg) : s, -99) : -99;
    if (b[0] && bm - m0 >= 2 && b[0].captured) return { text: `Nothing falls at once, but you had a chance to win material here, and after ${r.san} it is gone.`, line: L.slice(0, 3), missed: true };
    return { text: `You do not lose material at once, but ${r.san} is a strong answer${why.length ? ": it " + join(why) : ""}.`, line: L.slice(0, 3) };
  };

  /* the coach explains its own move, with the follow-up taken from the engine line */
  MP.plan = (fen, mv, pv) => {
    const c = load(fen), m = c.move(mv), w = MP.reasons(fen, mv);
    let s = `${m.san} ${join(w) || "keeps the position together"}.`;
    const L = pv ? MP.line(c.fen(), pv, 4) : [], nx = L[1];
    if (nx && !c.isGameOver()) { const r = MP.reasons(L[0].fen, { from: nx.from, to: nx.to, promotion: "q" }); s += ` My idea for the next move is ${nx.san}` + (r.length ? `, which ${r[0]}.` : "."); }
    return { text: s, arrows: nx ? [{ m: nx.from + nx.to, c: "b" }] : [] };
  };
  MP.joinList = join;
})();
