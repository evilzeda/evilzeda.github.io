/* Attack Surface kit:
   1. CS: small, real models used by the lessons and the Lab, so every number on screen is computed, not typed in.
      sha256() · caesar()/xorBytes()/freq() · modpow() · entropy()/crack() · firewall() · reach()/outbreak() · alerts() · miniSQL()
   2. SVG helpers on ML.g: tables, waterfalls, timelines, hosts, code blocks, sequence diagrams.
   3. CS.add(): a lesson is a list of views `v` (one per step) plus optional moving dots `a`.
   The running example is Kopi Nusa, a coffee company with an online shop. All domains end in .example and nothing here touches a real system. */
(function(){'use strict';
const U=ML.U,g=ML.g;
const F={
  n(v,dp=0){if(v==null||!isFinite(v))return '—';const a=Math.abs(v).toFixed(dp).split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (v<0?'−':'')+a.join('.')},
  p(v,dp=0){return (v*100).toFixed(dp)+'%'},
  /* big counts in words */
  big(v){if(v<1e4)return F.n(v);const N=[[1e18,'quintillion'],[1e15,'quadrillion'],[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']];if(v>=1e21)return '10^'+Math.floor(Math.log10(v));for(const [m,w] of N)if(v>=m)return (v/m).toFixed(v/m<10?1:0)+' '+w},
  /* seconds in human units */
  t(s){if(s<.001)return 'instantly';if(s<1)return Math.round(s*1000)+' ms';const N=[[31557600,'year'],[86400,'day'],[3600,'hour'],[60,'minute'],[1,'second']];for(const [m,w] of N)if(s>=m){const q=s/m;return (q<10?q.toFixed(1):F.big(Math.round(q)))+' '+w+'s'}}
};
/* ------------------------------------------------------------------ bytes */
const bytes=s=>[...new TextEncoder().encode(s)];
const hex=a=>a.map(b=>b.toString(16).padStart(2,'0')).join('');
const bin=b=>b.toString(2).padStart(8,'0');
/* ------------------------------------------------------------------ SHA-256 (FIPS 180-4), plain JS */
const isP=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const PR=[];for(let n=2;PR.length<64;n++)if(isP(n))PR.push(n);
const fr=x=>Math.floor((x-Math.floor(x))*4294967296)|0;
const K=PR.map(p=>fr(Math.cbrt(p))),H0=PR.slice(0,8).map(p=>fr(Math.sqrt(p)));
function sha256(msg){
  const m=typeof msg==='string'?bytes(msg):msg.slice(),L=m.length*8;m.push(128);while(m.length%64!==56)m.push(0);
  for(let i=7;i>=0;i--)m.push(Math.floor(L/Math.pow(2,8*i))&255);
  const H=H0.slice(),r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<m.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=(m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3];
    for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(b,17)^r(b,19)^(b>>>10)))|0}
    let [a,b,c,d,e,f,gg,h]=H;
    for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&gg))+K[i]+w[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;h=gg;gg=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
    [a,b,c,d,e,f,gg,h].forEach((v,i)=>{H[i]=(H[i]+v)|0})}
  return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')}
const hexBits=h=>[...h].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('');
const bitDiff=(a,b)=>{const x=hexBits(a),y=hexBits(b);let n=0;for(let i=0;i<x.length;i++)if(x[i]!==y[i])n++;return n};
/* ------------------------------------------------------------------ classic ciphers */
const caesar=(s,k)=>s.replace(/[a-z]/gi,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+k%26+26)%26+b)});
const xorBytes=(a,k)=>a.map((b,i)=>b^k[i%k.length]);
const EN=[8.2,1.5,2.8,4.3,12.7,2.2,2,6.1,7,.15,.77,4,2.4,6.7,7.5,1.9,.1,6,6.3,9.1,2.8,1,2.4,.15,2,.07];
function freq(s){const c=Array(26).fill(0);let n=0;for(const ch of s.toLowerCase()){const i=ch.charCodeAt(0)-97;if(i>=0&&i<26){c[i]++;n++}}return c.map(v=>n?v/n*100:0)}
/* best Caesar key by comparing letter frequencies with English (chi-squared) */
function guessShift(s){let best=0,bv=1e18;for(let k=0;k<26;k++){const f=freq(caesar(s,-k));let x=0;f.forEach((v,i)=>x+=(v-EN[i])*(v-EN[i])/EN[i]);if(x<bv){bv=x;best=k}}return best}
/* ------------------------------------------------------------------ number theory (toy sizes) */
const modpow=(b,e,m)=>{let r=1n;b=BigInt(b)%BigInt(m);e=BigInt(e);m=BigInt(m);while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return Number(r)};
/* ------------------------------------------------------------------ passwords
   Guess rates: rounded from published hashcat benchmarks for one RTX 4090 (MD5 ~164 GH/s, SHA-256 ~22 GH/s, bcrypt cost 5 ~184 kH/s; cost 12 is 2^7 times slower) */
const RATE={online:[10,'online login, rate limited'],bcrypt:[184000/128,'bcrypt cost 12, one GPU'],sha256:[22e9,'plain SHA-256, one GPU'],md5:[164e9,'plain MD5, one GPU']};
const COMMON=['password','123456','12345678','123456789','qwerty','indonesia','bismillah','sayang','admin','letmein','iloveyou','welcome','dragon','monkey','football','kopi','rahasia','jakarta','garuda','summer','winter'];
/* returns {bits, how}: a rough estimate that knows about common words, digits on the end and l33t swaps */
function entropy(pw){
  if(!pw)return {bits:0,how:'empty'};
  const low=pw.toLowerCase(),un=low.replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/[4@]/g,'a').replace(/[5$]/g,'s').replace(/7/g,'t');
  if(COMMON.includes(low))return {bits:Math.log2(COMMON.indexOf(low)+2),how:'on every attacker’s first list'};
  for(const w of COMMON.slice().sort((a,b)=>b.length-a.length))for(const s of [low,un])if(w.length>3&&s.startsWith(w)){const rest=pw.slice(w.length);const b=10+(pw!==low?1:0)+(s!==low?2:0)+rest.length*3.3;return {bits:b,how:`common word “${w}” + ${rest.length} extra`}}
  if(/^(.)\1+$/.test(pw))return {bits:7+Math.log2(pw.length),how:'one character repeated'};
  const words=pw.trim().split(/[\s\-_.]+/).filter(Boolean);
  if(words.length>=3&&words.every(w=>/^[a-z]+$/i.test(w)))return {bits:words.length*Math.log2(7776),how:`${words.length} words, counted as if picked at random from 7,776`};
  let n=0;if(/[a-z]/.test(pw))n+=26;if(/[A-Z]/.test(pw))n+=26;if(/\d/.test(pw))n+=10;if(/[^a-zA-Z0-9]/.test(pw))n+=33;
  return {bits:pw.length*Math.log2(n),how:`${pw.length} characters from ${n}, if truly random`}}
const crack=(bits,rate)=>Math.pow(2,bits-1)/rate;
/* ------------------------------------------------------------------ firewall: first match wins, default deny. rule/packet = {src,port}, 'any' matches all */
function firewall(rules,p){for(let i=0;i<rules.length;i++){const r=rules[i];if((r.src==='any'||r.src===p.src)&&(r.port==='any'||String(r.port)===String(p.port)))return {act:r.act,i}}return {act:'deny',i:-1}}
/* ------------------------------------------------------------------ office network: 24 machines in 4 zones */
const ZONES=['Office','Shop web','Finance','Factory'];
function reach(seg,start=0){const zone=i=>Math.floor(i/6);return U.range(24).filter(i=>seg?zone(i)===zone(start):true)}
/* one time step of a toy worm: every infected host tries `tries` random targets */
function outbreak(o){o=Object.assign({patched:.3,seg:false,detect:0,seed:4,steps:20,tries:2},o||{});const r=U.rng(o.seed*7919+13);for(let i=0;i<9;i++)r();
  const st=U.range(24).map(()=>r()<o.patched?'safe':'vuln');st[0]='inf';const hist=[st.slice()];
  for(let t=0;t<o.steps;t++){const now=hist[t].slice();hist[t].forEach((s,i)=>{if(s!=='inf')return;
      if(r()<o.detect){now[i]='iso';return}
      for(let k=0;k<o.tries;k++){const j=Math.floor(r()*24);if(o.seg&&Math.floor(j/6)!==Math.floor(i/6)&&r()>.04)continue;if(now[j]==='vuln')now[j]='inf'}});hist.push(now)}
  return hist}
/* ------------------------------------------------------------------ alerts: the base-rate problem */
function alerts(o){const {events,bad,tpr,fpr}=o;const tp=bad*tpr,fp=(events-bad)*fpr;return {tp,fp,miss:bad-tp,total:tp+fp,prec:tp+fp?tp/(tp+fp):0}}
/* ------------------------------------------------------------------ miniSQL: just enough SQL to run a WHERE clause over an in-memory table */
function lex(s){const out=[];let i=0;while(i<s.length){const c=s[i];
    if(/\s/.test(c)){i++;continue}
    if(s.startsWith('--',i)){out.push({k:'cmt',t:s.slice(i)});break}
    if(c==="'"){let j=i+1,v='';for(;;){if(j>=s.length)return {out,err:'unterminated string'};if(s[j]==="'"){if(s[j+1]==="'"){v+="'";j+=2;continue}break}v+=s[j++]}out.push({k:'str',t:s.slice(i,j+1),v});i=j+1;continue}
    const m=/^(\w+|[=();*,])/.exec(s.slice(i));if(!m)return {out,err:`unexpected “${c}”`};out.push({k:/^\d+$/.test(m[0])?'num':/^\w/.test(m[0])?'id':'op',t:m[0],v:m[0]});i+=m[0].length}
  return {out}}
function where(sql,rows){const L=lex(sql);if(L.err)return {err:L.err};const t=L.out.filter(x=>x.k!=='cmt');let p=t.findIndex(x=>/^where$/i.test(x.t))+1;
  const is=w=>t[p]&&t[p].k==='id'&&t[p].t.toLowerCase()===w;
  const val=()=>{const x=t[p++];if(!x)throw Error('unexpected end');if(x.k==='str'||x.k==='num')return ()=>x.v;if(x.k==='id')return r=>{if(!(x.t in r))throw Error('no such column: '+x.t);return r[x.t]};throw Error(`near “${x.t}”`)};
  const cmp=()=>{if(t[p]&&t[p].t==='('){p++;const e=or();if(!t[p]||t[p++].t!==')')throw Error('missing )');return e}const a=val();if(!t[p]||t[p].t!=='=')throw Error(t[p]?`near “${t[p].t}”`:'incomplete query');p++;const b=val();return r=>String(a(r))===String(b(r))};
  const and=()=>{let a=cmp();while(is('and')){p++;const l=a,b=cmp();a=r=>l(r)&&b(r)}return a};
  const or=()=>{let a=and();while(is('or')){p++;const l=a,b=and();a=r=>l(r)||b(r)}return a};
  try{const e=or();if(t[p])throw Error(`near “${t[p].t}”`);return {rows:rows.filter(e)}}catch(x){return {err:x.message}}}
const USERS=[{id:1,name:'sari',pass:'k0pi-Tubruk!',role:'admin'},{id:2,name:'dewi',pass:'h7-Lantern-9',role:'staff'},{id:3,name:'budi',pass:'arabica77',role:'staff'}];
ML.CS={F,bytes,hex,bin,sha256,hexBits,bitDiff,caesar,xorBytes,EN,freq,guessShift,modpow,RATE,entropy,crack,firewall,ZONES,reach,outbreak,alerts,lex,where,USERS};

const f1=v=>(+v).toFixed(1),esc=g.esc;
/* table: cols [{t,w,a}], rows [{c:[cells],b,hi,tone,sep,dim,top,cc}] */
g.table=function(x,y,cols,rows,o={}){
  const rh=o.rh||21,W=cols.reduce((s,c)=>s+c.w,0);let s=`<g class="tbl">`;
  if(o.frame!==false)s+=`<rect x="${x}" y="${y}" width="${W}" height="${rh*(rows.length+(o.head===false?0:1))+6}" rx="8" style="fill:var(--bg);stroke:var(--edge);stroke-width:1.4"/>`;
  let yy=y+3;
  if(o.head!==false){let xx=x;s+=`<rect x="${x+1}" y="${y+1}" width="${W-2}" height="${rh}" rx="7" style="fill:var(--${o.hc||'gray'}-bg)"/>`;cols.forEach(c=>{s+=`<text x="${f1(c.a==='l'?xx+9:xx+c.w-9)}" y="${f1(yy+rh/2+3)}" text-anchor="${c.a==='l'?'start':'end'}" style="font:700 10.5px var(--font);fill:var(--ink)">${esc(c.t)}</text>`;xx+=c.w});yy+=rh}
  rows.forEach(r=>{
    if(r.hi||r.tone)s+=`<rect x="${x+3}" y="${f1(yy+1)}" width="${W-6}" height="${rh-2}" rx="5" style="fill:var(--${r.tone||'yellow'}-bg)${r.hi?';stroke:var(--edge);stroke-width:1.3':''}"/>`;
    if(r.sep||r.top)s+=`<line x1="${x+8}" y1="${f1(yy)}" x2="${x+W-8}" y2="${f1(yy)}" style="stroke:var(--${r.top?'edge':'line2'});stroke-width:${r.top?1.2:1}"/>`;
    let xx=x;cols.forEach((c,ci)=>{const v=r.c[ci];if(v!=null&&v!==''){const cc=r.cc&&r.cc[ci];s+=`<text x="${f1(c.a==='l'?xx+9:xx+c.w-9)}" y="${f1(yy+rh/2+3.5)}" text-anchor="${c.a==='l'?'start':'end'}" style="font:${r.b?700:500} 11px var(--font);fill:${cc?`var(--${cc})`:r.dim?'var(--faint)':ci===0&&!r.b?'var(--mute)':'var(--ink)'}">${esc(v)}</text>`}xx+=c.w});
    yy+=rh});
  return s+'</g>';
};
/* waterfall: items [[label,value,kind]] kind 't' = total bar from 0 */
g.wf=function(x,y,w,h,items,o={}){
  const n=items.length,gap=o.gap==null?10:o.gap,bw=(w-gap*(n-1))/n;let run=0;const segs=[];
  items.forEach(([l,v,k])=>{if(k==='t'){segs.push({l,a:0,b:v,k,v});run=v}else{segs.push({l,a:run,b:run+v,k,v});run+=v}});
  const mx=o.max||Math.max(...segs.map(s=>Math.max(s.a,s.b))),mn=o.min!=null?o.min:Math.min(0,...segs.map(s=>Math.min(s.a,s.b)));
  const sy=v=>y+h-U.clamp((v-mn)/(mx-mn),0,1)*h;const fmt=o.fmt||(v=>F.n(v,o.dp||0));
  let s=`<g class="br"><line x1="${x}" y1="${f1(sy(0))}" x2="${x+w}" y2="${f1(sy(0))}" style="stroke:var(--edge);stroke-width:1.3"/>`;
  segs.forEach((sg,i)=>{const bx=x+i*(bw+gap),top=sy(Math.max(sg.a,sg.b)),bh=Math.max(1.5,Math.abs(sy(sg.a)-sy(sg.b)));
    const c=sg.k==='t'?(o.tc||'blue'):sg.v>=0?(o.uc||'green'):(o.dc||'red');const show=o.upto==null||i<=o.upto;
    if(i&&o.conn!==false&&show)s+=`<line x1="${f1(bx-gap)}" y1="${f1(sy(segs[i-1].b))}" x2="${f1(bx)}" y2="${f1(sy(segs[i-1].b))}" style="stroke:var(--faint);stroke-dasharray:3 3"/>`;
    s+=`<rect class="bar${o.hi===i?' hot':''}" x="${f1(bx)}" y="${f1(top)}" width="${f1(bw)}" height="${f1(bh)}" rx="3" style="--c:var(--${c})${show?'':';opacity:.12'}"/>`;
    if(show)s+=`<text class="v" x="${f1(bx+bw/2)}" y="${f1(top-5)}" text-anchor="middle">${sg.k==='t'?fmt(sg.v):(sg.v>=0?'+':'−')+fmt(Math.abs(sg.v))}</text>`;
    String(sg.l).split('\n').forEach((ln,j)=>{s+=`<text x="${f1(bx+bw/2)}" y="${f1(y+h+14+j*12)}" text-anchor="middle"${show?'':' opacity=".4"'}>${esc(ln)}</text>`})});
  return s+'</g>';
};
/* vertical stacked bar: parts [[label,value,colour]] bottom-up */
g.stack=function(x,y,w,h,parts,o={}){
  const tot=o.total||parts.reduce((s,p)=>s+p[1],0);let yy=y+h,s='<g>';
  parts.forEach(([l,v,c],i)=>{const ph=v/tot*h;yy-=ph;const hot=o.hi===i;
    s+=`<rect x="${f1(x)}" y="${f1(yy)}" width="${w}" height="${f1(Math.max(0,ph))}" style="fill:color-mix(in srgb,var(--${c}) ${hot?70:38}%,var(--mixbase));stroke:var(--edge);stroke-width:${hot?2.2:1.3}"/>`;
    if(ph>13&&o.inner!==false)s+=`<text x="${f1(x+w/2)}" y="${f1(yy+ph/2+4)}" text-anchor="middle" style="font:700 11px var(--font);fill:var(--ink)">${esc(o.fmt?o.fmt(v):F.n(v))}</text>`;
    if(o.labels!==false){const lx=o.side==='l'?x-10:x+w+10;s+=`<text x="${f1(lx)}" y="${f1(yy+ph/2+4)}" text-anchor="${o.side==='l'?'end':'start'}" style="font:${hot?700:500} 11px var(--font);fill:var(--${hot?'ink':'mute'})">${esc(l)}</text>`}});
  if(o.title)s+=`<text x="${f1(x+w/2)}" y="${f1(y-10)}" text-anchor="middle" style="font:700 11.5px var(--font);fill:var(--ink)">${esc(o.title)}</text>`;
  return s+'</g>';
};
/* horizontal timeline: items [[label, sub]] */
g.timeline=function(x,y,w,items,o={}){
  const n=items.length,sp=w/(n-1||1);let s=`<g><line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" style="stroke:var(--line2);stroke-width:3"/>`;
  if(o.done!=null)s+=`<line x1="${x}" y1="${y}" x2="${f1(x+sp*Math.min(n-1,o.done))}" y2="${y}" style="stroke:var(--${o.c||'green'});stroke-width:3"/>`;
  items.forEach(([l,sub],i)=>{const X=x+i*sp,on=o.on===i,dn=o.done!=null&&i<=o.done;
    s+=`<circle cx="${f1(X)}" cy="${y}" r="${on?11:8}" style="fill:${on?'var(--yellow-bg)':dn?`var(--${o.c||'green'}-bg)`:'var(--bg)'};stroke:var(--edge);stroke-width:${on?2.2:1.4}"/>`;
    s+=`<text x="${f1(X)}" y="${y+3.5}" text-anchor="middle" style="font:700 9.5px var(--font);fill:var(--ink)">${i+1}</text>`;
    const ls=String(l).split('\n');ls.forEach((ln,j)=>{s+=`<text x="${f1(X)}" y="${f1(y+28+j*13)}" text-anchor="middle" style="font:${on?800:600} 11px var(--font);fill:var(--ink)">${esc(ln)}</text>`});
    if(sub)String(sub).split('\n').forEach((sl,k)=>{s+=`<text x="${f1(X)}" y="${f1(y+28+ls.length*13+k*12)}" text-anchor="middle" style="font:500 10px var(--font);fill:var(--mute)">${esc(sl)}</text>`})});
  return s+'</g>';
};
/* multi-series line chart in a plot frame: series [{pts:[[x,y]],c,l,w,dash}] */
g.lines=function(P,series){return series.map(sr=>P.line(sr.pts,sr.c||'blue',{w:sr.w||2.6,cls:sr.dash?'dash':''})+(sr.l?g.T(P.sx(sr.pts[sr.pts.length-1][0])+(sr.lx||6),P.sy(sr.pts[sr.pts.length-1][1])+(sr.ly||4),sr.l,{cls:'b',c:sr.c}):'')).join('')};
/* shaded vertical band in a plot */
g.band=function(P,a,b,c,l,o={}){const X1=P.sx(Math.max(P.xr[0],a)),X2=P.sx(Math.min(P.xr[1],b));return g.R(X1,P.y,X2-X1,P.h,{fill:`var(--${c}-bg)`,op:o.op||.8})+(l?g.T((X1+X2)/2,P.y+(o.ly||14),l,{a:'middle',cls:'m'}):'')};
/* a person / actor: little circle head + body, with a label */
g.actor=function(x,y,label,c='blue',o={}){const s=o.s||1;return `<g style="${o.op!=null?'opacity:'+o.op:''}"><circle cx="${f1(x)}" cy="${f1(y-14*s)}" r="${9*s}" style="fill:color-mix(in srgb,var(--${c}) 30%,var(--mixbase));stroke:var(--edge);stroke-width:1.5"/><path d="M${f1(x-15*s)},${f1(y+14*s)} q0,-19 ${f1(15*s)},-19 q${f1(15*s)},0 ${f1(15*s)},19 z" style="fill:color-mix(in srgb,var(--${c}) 30%,var(--mixbase));stroke:var(--edge);stroke-width:1.5"/>${label?g.T(x,y+30*s,label,{a:'middle',cls:'b'}):''}${o.sub?g.T(x,y+30*s+13,o.sub,{a:'middle',cls:'m'}):''}</g>`};
/* coin */
g.coin=function(x,y,t='$',c='yellow',r=11){return `<g><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:color-mix(in srgb,var(--${c}) 45%,var(--mixbase));stroke:var(--edge);stroke-width:1.4"/><text x="${f1(x)}" y="${f1(y+4)}" text-anchor="middle" style="font:800 ${r}px var(--font);fill:var(--ink)">${esc(t)}</text></g>`};
/* gauge: value 0..1 on a semicircle */
g.gauge=function(x,y,r,v,label,c='blue',txt){const a=Math.PI*(1-U.clamp(v,0,1));const ex=x+r*Math.cos(a),ey=y-r*Math.sin(a);
  return `<g><path d="M${x-r},${y} A${r},${r} 0 0 1 ${x+r},${y}" style="fill:none;stroke:var(--line2);stroke-width:12;stroke-linecap:round"/><path d="M${x-r},${y} A${r},${r} 0 0 1 ${f1(ex)},${f1(ey)}" style="fill:none;stroke:var(--${c});stroke-width:12;stroke-linecap:round"/><line x1="${x}" y1="${y}" x2="${f1(x+(r-18)*Math.cos(a))}" y2="${f1(y-(r-18)*Math.sin(a))}" style="stroke:var(--edge);stroke-width:2.5;stroke-linecap:round"/><circle cx="${x}" cy="${y}" r="5" style="fill:var(--edge)"/>${g.T(x,y+22,txt||'',{a:'middle',cls:'b'})}${g.T(x,y+38,label,{a:'middle',cls:'m'})}</g>`};
/* y-axis tick labels for a plot */
g.yt=function(P,vals,fmt){return vals.map(v=>g.T(P.x-6,P.sy(v)+3,fmt?fmt(v):String(v),{a:'end',cls:'m',size:9.5})).join('')};
g.xt=function(P,vals,fmt){return vals.map(v=>g.T(P.sx(v),P.y+P.h+14,fmt?fmt(v):String(v),{a:'middle',cls:'m',size:9.5})).join('')};
/* a machine: icon in a square with a label under it */
g.host=function(x,y,ic,label,c='blue',o={}){const s=o.s||54;return `<g${o.op!=null?` opacity="${o.op}"`:''}><rect x="${f1(x-s/2)}" y="${f1(y-s/2)}" width="${s}" height="${s}" rx="10" style="fill:color-mix(in srgb,var(--${c}) ${o.hot?50:22}%,var(--mixbase));stroke:var(--edge);stroke-width:${o.hot?2.4:1.5}"/>${g.icon(ic,x,y,s*.5)}${label?g.T(x,y+s/2+16,label,{a:'middle',cls:'b'}):''}${o.sub?g.T(x,y+s/2+30,o.sub,{a:'middle',cls:'m',size:10}):''}</g>`};
/* code block. hi: {lineIndex: tone} */
g.code=function(x,y,w,title,lines,hi={}){const lh=19,h=34+lines.length*lh;let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" style="fill:var(--bg);stroke:var(--edge);stroke-width:1.5"/><rect x="${x+1}" y="${y+1}" width="${w-2}" height="23" rx="8" style="fill:var(--gray-bg)"/><text x="${x+12}" y="${y+16}" style="font:700 10.5px var(--font);fill:var(--mute)">${esc(title)}</text>`;
  lines.forEach((l,i)=>{const yy=y+42+i*lh;if(hi[i])s+=`<rect x="${x+5}" y="${yy-13}" width="${w-10}" height="${lh-1}" rx="4" style="fill:var(--${hi[i]}-bg)"/>`;s+=`<text x="${x+12}" y="${yy}" style="font:500 11.5px var(--font);fill:var(--ink);white-space:pre">${esc(l)}</text>`});return s+'</g>'};
const CS=ML.CS;
/* sequence diagram: lanes [[label,colour,icon]], msgs [[from,to,label,colour,narration]]. The narration list drives the moving dot. */
CS.seq=function(lanes,msgs,o={}){const x0=o.x0||110,x1=o.x1||750,X=i=>x0+(x1-x0)*i/(lanes.length-1),top=128,gap=Math.min(o.gap||56,(450-top)/msgs.length);
  const Y=i=>top+22+i*gap,off=m=>m[1]>m[0]?[34,-34]:[-34,34];
  return {n:msgs.map(m=>m[4]||m[2]),
    draw:()=>lanes.map(([l,c],i)=>`<line x1="${f1(X(i))}" y1="96" x2="${f1(X(i))}" y2="${f1(Y(msgs.length-1)+24)}" style="stroke:var(--line2);stroke-width:2"/>`+g.host(X(i),44,lanes[i][2]||'laptop',l,c,{s:46})).join('')
      +msgs.map((m,i)=>m[0]===m[1]?g.pill(X(m[0]),Y(i),m[2],m[3]||'yellow'):g.A(X(m[0])+(m[1]>m[0]?4:-4),Y(i),X(m[1])+(m[1]>m[0]?-4:4),Y(i),{c:m[3]||'blue',w:2})+g.T((X(m[0])+X(m[1]))/2,Y(i)-7,m[2],{a:'middle',cls:'b'})).join(''),
    anim:(ord,k)=>{const m=msgs[ord];return !m||m[0]===m[1]?'':g.dot(X(m[0]),Y(ord),X(m[1]),Y(ord),k,m[3]||'orange',{r:6})}}};
/* lesson wrapper: L.v[si] is a function(g)->svg or a CS.seq; L.a[si] is a list of [x1,y1,x2,y2,colour] hops, one per narration line */
CS.add=function(L){
  L.steps.forEach((s,i)=>{if(L.v[i]&&L.v[i].n&&!s.n)s.n=L.v[i].n});
  L.draw=(si)=>{const v=L.v[si];return v.draw?v.draw():[].concat(v(g)).join('')};
  L.anim=(si,t,_,ord,k)=>{const v=L.v[si];if(v.anim)return v.anim(ord,U.ease(k));const h=L.a&&L.a[si]&&L.a[si][ord];return h?g.dot(h[0],h[1],h[2],h[3],U.ease(k),h[4]||'orange',{r:6}):''};
  ML.add(L)};
})();
