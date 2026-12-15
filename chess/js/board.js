/* Royal Gambit · the board: hand-drawn SVG pieces, drag or tap to move, arrows, highlights */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  /* Every piece is drawn on a 100 × 100 square. .f = body fill, .d = detail line, .o = detail fill */
  const ART = {
    p: '<path class="f" d="M50 17a13 13 0 0 1 8.6 22.8c4.6 1 7.4 2.7 7.4 5.2 0 2.6-3.2 4.4-8 5.3 1.5 10.5 6 17.5 13.5 23.700H28.500C36 67.8 40.5 60.8 42 50.300c-4.8-.9-8-2.7-8-5.3 0-2.5 2.8-4.2 7.4-5.200A13 13 0 0 1 50 17z"/><path class="f" d="M27 74h46c4 0 6 3 6 7v4H21v-4c0-4 2-7 6-7z"/>',
    r: '<path class="f" d="M26 18h11v8h8v-8h10v8h8v-8h11v20l-7 7H33l-7-7z"/><path class="f" d="M34 45h32l3 25H31z"/><path class="f" d="M27 70h46c4 0 7 4 7 9v6H20v-6c0-5 3-9 7-9z"/><path class="d" d="M34 45h32"/>',
    b: '<circle class="f" cx="50" cy="15.5" r="5.5"/><path class="f" d="M50 21c10 7 18 16 18 27 0 7-4 12-9 15H41c-5-3-9-8-9-15 0-11 8-20 18-27z"/><path class="f" d="M38 63h24l4 10H34z"/><path class="f" d="M27 73h46c4 0 6 3 6 7v5H21v-5c0-4 2-7 6-7z"/><path class="d" d="m56 34-9 11"/>',
    n: '<path class="f" d="M34 73c0-12 6-18 12-24 2-2 2-4 1-6-4 5-10 7-15 8-3 5-9 6-12 3-3-2-3-6-1-9l11-17c1-4 4-7 8-9l1-9 8 6c17 1 29 14 29 33 0 10-2 17-3 24z"/><path class="f" d="M28 73h47c4 0 6 3 6 7v5H22v-5c0-4 2-7 6-7z"/><circle class="o" cx="38.5" cy="31" r="3.2"/><path class="d" d="M58 26c8 6 11 15 10 27"/>',
    q: '<path class="f" d="m22 32 12 16 3-24 13 21 13-21 3 24 12-16-8 34H30z"/><circle class="f" cx="20" cy="28" r="5.5"/><circle class="f" cx="36" cy="19" r="5.5"/><circle class="f" cx="64" cy="19" r="5.5"/><circle class="f" cx="80" cy="28" r="5.5"/><path class="f" d="M30 66h40l2 8H28z"/><path class="f" d="M27 74h46c4 0 6 3 6 6v5H21v-5c0-3 2-6 6-6z"/>',
    k: '<path class="f" d="M46 10h8v7h7v8h-7v9h-8v-9h-7v-8h7z"/><path class="f" d="M50 40c5-8 13-10 20-8 10 3 13 14 7 23l-8 11H31l-8-11c-6-9-3-20 7-23 7-2 15 0 20 8z"/><path class="f" d="M31 66h38l2 8H29z"/><path class="f" d="M27 74h46c4 0 6 3 6 6v5H21v-5c0-3 2-6 6-6z"/><path class="d" d="M50 41v24"/>'
  };
  MP.piece = (t, c) => `<svg class="pc ${c}" viewBox="0 0 100 100" aria-hidden="true">${ART[t]}</svg>`;
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const NAMES = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
  MP.PN = NAMES;
  const parse = fen => { const m = {}; let r = 8, f = 0; for (const c of fen.split(" ")[0]) { if (c === "/") { r--; f = 0; } else if (c > "0" && c < "9") f += +c; else { m["abcdefgh"[f] + r] = { t: c.toLowerCase(), c: c < "a" ? "w" : "b" }; f++; } } return m; };
  MP.parse = parse;

  MP.Board = class {
    /* opts: side, coords, onMove({from,to,promotion}), movable(color|null), still */
    constructor(host, o) {
      this.o = Object.assign({ side: "w", coords: true }, o);
      this.side = this.o.side; this.pcs = []; this.host = host;
      host.classList.add("board");
      const s = this.svg = el("svg", { viewBox: "0 0 800 800", class: "bsvg", role: "img" });
      host.appendChild(s);
      this.gS = el("g", {}, s); this.gH = el("g", {}, s); this.gC = el("g", { class: "co" }, s); this.gP = el("g", {}, s); this.gD = el("g", {}, s); this.gA = el("g", { class: "arrs" }, s);
      for (let i = 0; i < 64; i++) el("rect", { x: (i & 7) * 100, y: (i >> 3) * 100, width: 100, height: 100, class: ((i & 7) + (i >> 3)) & 1 ? "sqd" : "sql" }, this.gS);
      this.coords(); this.marks = {}; this.arr = [];
      if (this.o.onMove) this.bind();
    }
    xy(q) { let f = "abcdefgh".indexOf(q[0]), r = q[1] - 1; return this.side === "w" ? [f * 100, (7 - r) * 100] : [(7 - f) * 100, r * 100]; }
    at(x, y) { const f = Math.floor(x / 100), r = Math.floor(y / 100); if (f < 0 || r < 0 || f > 7 || r > 7) return null; return this.side === "w" ? "abcdefgh"[f] + (8 - r) : "abcdefgh"[7 - f] + (r + 1); }
    coords() {
      this.gC.innerHTML = ""; if (!this.o.coords) return;
      for (let i = 0; i < 8; i++) {
        const f = this.side === "w" ? i : 7 - i, r = this.side === "w" ? 8 - i : i + 1;
        el("text", { x: i * 100 + 93, y: 792, "text-anchor": "end", class: i & 1 ? "cd" : "cl" }, this.gC).textContent = "abcdefgh"[f];
        el("text", { x: 6, y: i * 100 + 22, class: i & 1 ? "cl" : "cd" }, this.gC).textContent = r;
      }
    }
    flip(side) { this.side = side || (this.side === "w" ? "b" : "w"); this.coords(); this.pcs.forEach(p => this.place(p)); this.paint(); this.arrows(this.arr); }
    place(p) { const [x, y] = this.xy(p.q); p.g.style.transform = `translate(${x}px,${y}px)`; }
    set(fen, opt) {
      opt = opt || {};
      const want = parse(fen), keep = [], free = []; this.fen = fen;
      for (const p of this.pcs) { const w = want[p.q]; if (w && w.t === p.t && w.c === p.c && !w.u) { w.u = 1; keep.push(p); } else free.push(p); }
      for (const q in want) {
        const w = want[q]; if (w.u) continue;
        let best = -1, bd = 99;
        free.forEach((p, i) => { if (p.c === w.c && p.t === w.t) { const d = Math.abs(p.q.charCodeAt(0) - q.charCodeAt(0)) + Math.abs(p.q[1] - q[1]); if (d < bd) { bd = d; best = i; } } });
        if (best >= 0) { const p = free.splice(best, 1)[0]; p.q = q; this.gP.appendChild(p.g); this.place(p); keep.push(p); }
        else { const g = el("g", { class: "pc " + w.c }, this.gP); g.innerHTML = ART[w.t]; const p = { g, t: w.t, c: w.c, q }; this.place(p); keep.push(p); }
      }
      free.forEach(p => p.g.remove());
      this.pcs = keep;
      this.last = opt.last || null; this.sel = null; this.marks = opt.marks || {};
      const k = { w: "", b: "" }; keep.forEach(p => { if (p.t === "k") k[p.c] = p.q; });
      this.check = opt.check ? k[fen.split(" ")[1]] : null;
      this.arrows(opt.arrows || []); this.paint();
      this.svg.setAttribute("aria-label", MP.describe(fen));
    }
    paint() {
      this.gH.innerHTML = ""; this.gD.innerHTML = "";
      const sq = (q, c) => { const [x, y] = this.xy(q); el("rect", { x, y, width: 100, height: 100, class: c }, this.gH); };
      if (this.last) { sq(this.last[0], "h-last"); sq(this.last[1], "h-last"); }
      for (const q in this.marks) sq(q, "h-" + this.marks[q]);
      if (this.check) sq(this.check, "h-check");
      if (this.sel) {
        sq(this.sel, "h-sel");
        for (const m of this.legal(this.sel)) { const [x, y] = this.xy(m.to), occ = this.pcs.some(p => p.q === m.to); el("circle", { cx: x + 50, cy: y + 50, r: occ ? 44 : 14, class: occ ? "ring" : "dotm" }, this.gD); }
      }
    }
    arrows(list) {
      this.arr = list; this.gA.innerHTML = "";
      for (const a of list) {
        const s = typeof a === "string" ? a : a.m, c = a.c || "g", [x1, y1] = this.xy(s.slice(0, 2)), [x2, y2] = this.xy(s.slice(2, 4));
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (!L) continue;
        const ux = dx / L, uy = dy / L, sx = x1 + 50 + ux * 26, sy = y1 + 50 + uy * 26, ex = x2 + 50 - ux * 14, ey = y2 + 50 - uy * 14, bx = ex - ux * 34, by = ey - uy * 34;
        const pt = (x, y, k) => `${(x - uy * k).toFixed(1)} ${(y + ux * k).toFixed(1)}`;
        el("path", { class: "arw a-" + c, d: `M${pt(sx, sy, 7)}L${pt(bx, by, 7)}L${pt(bx, by, 21)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${pt(bx, by, -21)}L${pt(bx, by, -7)}L${pt(sx, sy, -7)}Z` }, this.gA);
      }
    }
    legal(q) { try { return new Chess(this.fen).moves({ square: q, verbose: true }); } catch (e) { return []; } }
    can(q) { const p = this.pcs.find(p => p.q === q), m = this.o.movable ? this.o.movable() : null; return p && m && (m === "both" ? p.c === this.fen.split(" ")[1] : p.c === m && this.fen.split(" ")[1] === m) ? p : null; }
    bind() {
      const pos = e => { const r = this.svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 800]; };
      let d = null;
      this.svg.addEventListener("pointerdown", e => {
        if (e.button) return;
        if (this.promo) return this.closePromo();
        const [x, y] = pos(e), q = this.at(x, y); if (!q) return;
        if (this.sel && this.sel !== q && this.legal(this.sel).some(m => m.to === q)) { const f = this.sel; this.sel = null; this.paint(); e.preventDefault(); return this.go(f, q); }
        const p = this.can(q);
        if (!p) { this.sel = null; return this.paint(); }
        e.preventDefault();
        const was = this.sel === q; this.sel = q; this.paint();
        d = { p, was, q, x, y, mv: false }; try { this.svg.setPointerCapture(e.pointerId); } catch (_) { /* synthetic events */ }
      });
      this.svg.addEventListener("pointermove", e => {
        if (!d) return; const [x, y] = pos(e);
        if (!d.mv && Math.hypot(x - d.x, y - d.y) < 12) return;
        if (!d.mv) { d.mv = true; this.gP.appendChild(d.p.g); d.p.g.classList.add("drag"); }
        d.p.g.style.transform = `translate(${x - 50}px,${y - 55}px)`;
      });
      const up = e => {
        if (!d) return; const c = d; d = null; c.p.g.classList.remove("drag");
        if (!c.mv) { if (c.was) { this.sel = null; this.paint(); } return; }
        const [x, y] = pos(e), q = e.type === "pointerup" ? this.at(x, y) : null;
        if (q && q !== c.q && this.legal(c.q).some(m => m.to === q)) { this.sel = null; this.paint(); c.p.q = q; this.place(c.p); c.p.q = c.q; this.go(c.q, q); }
        else { this.place(c.p); this.paint(); }
      };
      this.svg.addEventListener("pointerup", up); this.svg.addEventListener("pointercancel", up);
    }
    go(from, to) {
      const ms = this.legal(from).filter(m => m.to === to);
      if (ms.length && ms[0].promotion) return this.askPromo(from, to);
      this.o.onMove({ from, to });
    }
    askPromo(from, to) {
      const c = this.fen.split(" ")[1], d = this.promo = document.createElement("div"); d.className = "promo"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Promote to");
      for (const t of ["q", "r", "b", "n"]) { const b = document.createElement("button"); b.innerHTML = MP.piece(t, c); b.setAttribute("aria-label", NAMES[t]); b.onclick = () => { this.closePromo(true); this.o.onMove({ from, to, promotion: t }); }; d.appendChild(b); }
      this.host.appendChild(d); d.firstChild.focus();
    }
    closePromo(done) { if (this.promo) this.promo.remove(); this.promo = null; if (!done) { this.pcs.forEach(p => this.place(p)); this.paint(); } }
  };
  MP.describe = fen => {
    const m = parse(fen), L = { w: [], b: [] };
    for (const q in m) L[m[q].c].push(NAMES[m[q].t] + " " + q);
    return `Chess board, ${fen.split(" ")[1] === "w" ? "White" : "Black"} to move. White: ${L.w.join(", ")}. Black: ${L.b.join(", ")}.`;
  };
  /* static mini board as a string, for cards */
  MP.mini = (fen, side) => {
    const m = parse(fen); let s = '<svg class="bsvg mini" viewBox="0 0 800 800" aria-hidden="true">';
    for (let i = 0; i < 64; i++) s += `<rect x="${(i & 7) * 100}" y="${(i >> 3) * 100}" width="100" height="100" class="${((i & 7) + (i >> 3)) & 1 ? "sqd" : "sql"}"/>`;
    for (const q in m) { const f = "abcdefgh".indexOf(q[0]), r = q[1] - 1, x = side === "b" ? 7 - f : f, y = side === "b" ? r : 7 - r; s += `<g class="pc ${m[q].c}" transform="translate(${x * 100} ${y * 100})">${ART[m[q].t]}</g>`; }
    return s + "</svg>";
  };
})();
