/* Royal Gambit · Stockfish in a Web Worker. Scores are always from White's point of view. */
(function () {
  let w, ready, cur = null, q = [];
  function boot() {
    return ready || (ready = MP.load("js/vendor/stockfish.js").then(() => new Promise((ok, no) => {
      const src = 'var __WB__=Uint8Array.from(atob("' + MP_SF.wasm + '"),function(c){return c.charCodeAt(0)});\n' + MP_SF.js;
      w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      window.MP_SF = null;
      const t = setTimeout(() => no(new Error("engine timeout")), 20000);
      w.onerror = e => { clearTimeout(t); no(new Error(e.message || "engine failed")); };
      w.onmessage = e => { if (e.data === "readyok") { clearTimeout(t); w.onmessage = on; ok(); } };
      w.postMessage("uci"); w.postMessage("setoption name Hash value 16"); w.postMessage("setoption name Contempt value 0"); w.postMessage("setoption name Analysis Contempt value Off"); w.postMessage("isready");
    })).catch(e => { ready = null; throw e; }));
  }
  function on(e) {
    const s = e.data; if (!cur || typeof s !== "string") return;
    if (s.startsWith("info") && s.includes(" pv ") && !/(upper|lower)bound/.test(s)) {
      const d = +/ depth (\d+)/.exec(s)[1], k = +(/ multipv (\d+)/.exec(s) || [0, 1])[1], sc = / score (cp|mate) (-?\d+)/.exec(s), sg = cur.fen.split(" ")[1] === "w" ? 1 : -1;
      const l = { depth: d, pv: s.split(" pv ")[1].trim().split(" ") };
      if (sc[1] === "cp") l.cp = sc[2] * sg; else l.mate = sc[2] * sg;
      cur.lines[k - 1] = l;
    } else if (s.startsWith("bestmove")) { const c = cur; cur = null; c.ok({ lines: c.lines.filter(Boolean), best: s.split(" ")[1], stopped: c.stopped }); next(); }
  }
  function next() {
    if (cur || !q.length) return;
    cur = q.shift(); cur.lines = [];
    const o = cur.o;
    w.postMessage("setoption name Skill Level value " + (o.skill == null ? 20 : o.skill));
    w.postMessage("setoption name MultiPV value " + (o.multi || 1));
    w.postMessage("position fen " + cur.fen);
    w.postMessage("go depth " + (o.depth || 12) + (o.time ? " movetime " + o.time : ""));
  }
  MP.engine = {
    boot,
    /* search a position; jobs run one after another */
    go(fen, o) { return boot().then(() => new Promise(ok => { const j = { fen, o: o || {}, ok }; if (o && o.first) q.unshift(j); else q.push(j); next(); })); },
    /* drop waiting jobs and cut the running one short */
    stop() { const d = q; q = []; d.forEach(j => j.ok({ lines: [], stopped: true })); if (cur) { cur.stopped = true; w.postMessage("stop"); } }
  };
  /* win chance for White, 0..100, from a score (the logistic curve lichess publishes) */
  MP.win = l => l.mate != null ? (l.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, l.cp))));
  MP.score = l => l.mate != null ? (l.mate < 0 ? "−" : "") + "M" + Math.abs(l.mate) : (l.cp > 0 ? "+" : l.cp < 0 ? "−" : "") + (Math.abs(l.cp) / 100).toFixed(1);
})();
