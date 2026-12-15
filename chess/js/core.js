/* Royal Gambit · shared helpers: data loading, position keys, storage, icons, theme */
window.MP = (function () {
  const MP = {};
  /* ---------- tiny DOM helpers ---------- */
  MP.$ = (s, r) => (r || document).querySelector(s);
  MP.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  MP.esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    coach: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 11h.01M13 11h.01M17 11h.01"/>',
    games: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M4 17.5A2 2 0 0 1 6 16h13"/>',
    open: '<path d="M6 3v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', flip: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
    first: '<path d="M18 5 9 12l9 7zM6 5v14"/>', prev: '<path d="m15 5-8 7 8 7"/>', next: '<path d="m9 5 8 7-8 7"/>', last: '<path d="m6 5 9 7-9 7zM18 5v14"/>',
    play: '<path d="M7 4v16l13-8z"/>', pause: '<path d="M8 4v16M16 4v16"/>', undo: '<path d="M4 9h11a5 5 0 0 1 0 10h-4"/><path d="M8 5 4 9l4 4"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10c1 1 1.5 2 1.5 3h5c0-1 .5-2 1.5-3a6 6 0 0 0-4-10z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-5 3 3 5-7"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    flag: '<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>', warn: '<path d="M12 4 2 20h20zM12 10v4M12 17h.01"/>', plus: '<path d="M12 5v14M5 12h14"/>'
  };
  MP.i = (n, s) => `<svg class="i" width="${s || 15}" height="${s || 15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- storage (never throws) ---------- */
  MP.get = (k, d) => { try { const v = JSON.parse(localStorage.getItem("mp." + k)); return v == null ? d : v; } catch (e) { return d; } };
  MP.set = (k, v) => { try { localStorage.setItem("mp." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  MP.del = k => { try { localStorage.removeItem("mp." + k); } catch (e) { /* private mode */ } };

  /* ---------- lazy data files, loaded with <script> so file:// works too ---------- */
  const loading = {};
  MP.load = src => loading[src] || (loading[src] = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok;
    s.onerror = () => { delete loading[src]; s.remove(); no(new Error("Could not load " + src)); };
    document.head.appendChild(s);
  }));
  MP.libs = {};
  MP.index = d => { MP.idx = d; };
  MP.lib = (id, txt) => {
    MP.libs[id] = txt.split("\n").map((l, n) => {
      const a = l.split("|");
      return { id, n, w: a[0], b: a[1], y: +a[2], e: a[3], rd: a[4], r: a[5], c: a[6], m: a[7] };
    });
  };
  MP.getLib = id => MP.libs[id] ? Promise.resolve(MP.libs[id]) : MP.load("data/" + id + ".js").then(() => MP.libs[id]);
  MP.tree = txt => { const t = MP._tree = new Map(); for (const l of txt.split("\n")) t.set(l.slice(0, 9), l.slice(10)); };
  MP.names = txt => { const t = MP._names = new Map(); for (const l of txt.split("\n")) t.set(l.slice(0, 9), [l.slice(9, 12), l.slice(12)]); };
  MP.loadBook = () => Promise.all([MP.load("data/explorer.js"), MP.load("data/names.js")]);

  /* ---------- move codec: two characters per half-move, base64 squares ---------- */
  const B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const sq = n => "abcdefgh"[n & 7] + ((n >> 3) + 1);
  const un = s => "abcdefgh".indexOf(s[0]) + 8 * (s[1] - 1);
  const PR = { "!": "q", "$": "r", "%": "b", "&": "n" };
  MP.decode = s => {
    const out = [];
    for (let i = 0; i < s.length;) {
      const m = { from: sq(B.indexOf(s[i])), to: sq(B.indexOf(s[i + 1])) }; i += 2;
      if (PR[s[i]]) m.promotion = PR[s[i++]];
      out.push(m);
    }
    return out;
  };
  MP.encode = ms => ms.map(m => B[un(m.from)] + B[un(m.to)] + (m.promotion ? { q: "!", r: "$", b: "%", n: "&" }[m.promotion] : "")).join("");

  /* ---------- position key: 54 bits of two small hashes over the first four FEN fields ---------- */
  MP.key = fen => {
    const e = fen.split(" ").slice(0, 4).join(" ");
    let a = 0x811c9dc5, b = 0x1000193;
    for (let i = 0; i < e.length; i++) {
      const c = e.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193) >>> 0;
      b = (Math.imul(b, 31) + c) >>> 0;
    }
    let s = "";
    for (let i = 0; i < 9; i++) { s += B[b & 63]; b = ((b >>> 6) | ((a & 63) << 26)) >>> 0; a >>>= 6; if (i === 8) break; }
    return s;
  };
  MP.name = fen => MP._names && MP._names.get(MP.key(fen));
  MP.book = fen => {
    const r = MP._tree && MP._tree.get(MP.key(fen));
    if (!r) return [];
    return r.split(" ").map(x => { const a = x.split(","); return { san: a[0], w: +a[1], d: +a[2], l: +a[3], n: +a[1] + +a[2] + +a[3] }; });
  };
  /* name of the last named position along a line of FENs */
  MP.lineName = fens => { for (let i = fens.length - 1; i >= 0; i--) { const n = MP.name(fens[i]); if (n) return n; } return null; };

  /* ---------- replay a game into plies ---------- */
  MP.replay = (moves, start) => {
    const g = start ? new Chess(start) : new Chess(), out = [{ fen: g.fen() }];
    for (const m of moves) { const r = g.move(m); out.push({ fen: g.fen(), san: r.san, from: r.from, to: r.to, promotion: r.promotion, color: r.color, piece: r.piece, captured: r.captured }); }
    return out;
  };
  MP.num = (fen) => { const a = fen.split(" "); return a[5] + (a[1] === "w" ? "." : "..."); };
  MP.res = r => ({ "1": "1–0", "0": "0–1", "=": "½–½" }[r]);

  /* ---------- theme ---------- */
  MP.theme = t => { document.documentElement.dataset.theme = t; MP.set("theme", t); };
  let t0 = MP.get("theme", null);
  if (!t0) t0 = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = t0;

  let tt;
  MP.toast = m => { let e = MP.$("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; e.setAttribute("role", "status"); document.body.appendChild(e); } e.textContent = m; e.className = "on"; clearTimeout(tt); tt = setTimeout(() => e.className = "", 2400); };
  MP.reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return MP;
})();
