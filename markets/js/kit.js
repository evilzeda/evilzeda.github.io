/* Order Flow market kit:
   1. MK: small, transparent models used by every lesson so the numbers agree everywhere.
      - path(): a seeded random-walk price path (geometric Brownian motion)
      - book() / walk(): a limit order book and a market order walking it
      - bs() / greeks(): Black-Scholes option prices and the Greeks
      - fwd(): cost-of-carry futures pricing; bondPx() / dur() / cvx(): bond maths; ns(): yield-curve shapes
      - amm(): constant-product pool (x·y = k); lmsr(): Hanson's market scoring rule
      - squeeze(): dealers short calls delta-hedging into a rally
   2. Extra SVG helpers on ML.g: tables, waterfalls, stacked bars, timelines, multi-line charts, order-book ladders.
   The running example is Kopi Nusa (ticker KOPI), a coffee company listed on the Nusa Stock Exchange (NSX), in Nusa dollars ($). */
(function(){'use strict';
const U=ML.U,g=ML.g;

/* ------------------------------------------------------------------ formatting */
const F={
  n(v,dp=0){if(v==null||!isFinite(v))return '—';const neg=v<0,a=Math.abs(v).toFixed(dp).split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (neg?'−':'')+a.join('.')},
  d(v,dp=2){if(v==null||!isFinite(v))return '—';return (v<0?'−':'')+'$'+F.n(Math.abs(v),dp)},
  p(v,dp=1){if(v==null||!isFinite(v))return '—';return (v*100).toFixed(dp)+'%'},
  pp(v,dp=1){return (v>=0?'+':'−')+Math.abs(v*100).toFixed(dp)+'%'},
  x(v,dp=1){return v.toFixed(dp)+'x'},
  s(v,dp=2){return (v>=0?'+':'−')+F.n(Math.abs(v),dp)},
  sd(v,dp=2){return (v>=0?'+':'−')+'$'+F.n(Math.abs(v),dp)},
  c(v){return Math.round(v*100)+'¢'}
};
const KOPI={tk:'KOPI',name:'Kopi Nusa',px:40,shares:250e6,ex:'NSX'};

/* ------------------------------------------------------------------ 1. price path */
function path(n,o){o=Object.assign({s0:100,mu:0,sig:.02,seed:7},o||{});const r=U.rng(o.seed);const a=[o.s0];for(let i=1;i<n;i++)a.push(a[i-1]*Math.exp(o.mu-o.sig*o.sig/2+o.sig*U.gauss(r)));return a}

/* ------------------------------------------------------------------ 2. order book */
function book(mid,o){o=Object.assign({tick:.01,spread:.02,levels:8,seed:3,base:400,grow:180,lot:10},o||{});const r=U.rng(o.seed);const bids=[],asks=[];
  const bb=+(mid-o.spread/2).toFixed(2),ba=+(mid+o.spread/2).toFixed(2);
  for(let i=0;i<o.levels;i++){const q=()=>Math.round((o.base+o.grow*i)*(.6+.8*r())/o.lot)*o.lot;bids.push([+(bb-i*o.tick).toFixed(4),q()]);asks.push([+(ba+i*o.tick).toFixed(4),q()])}
  return {bids,asks,mid,bb,ba,spread:ba-bb}}
/* a market order of `qty` walks the other side of the book */
function walk(bk,side,qty){const lv=side==='buy'?bk.asks:bk.bids;let left=qty,cost=0;const fills=[];
  for(const [px,q] of lv){if(left<=0)break;const t=Math.min(q,left);fills.push([px,t]);cost+=t*px;left-=t}
  const done=qty-left,avg=done?cost/done:NaN;return {fills,avg,worst:fills.length?fills[fills.length-1][0]:NaN,left,cost,slip:side==='buy'?avg-bk.ba:bk.bb-avg}}

/* ------------------------------------------------------------------ 3. options: Black-Scholes */
function N(x){const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p}
const npdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function bs(S,K,T,r,v,type='call'){if(T<=1e-9)return Math.max(0,type==='call'?S-K:K-S);const sq=v*Math.sqrt(T),d1=(Math.log(S/K)+(r+v*v/2)*T)/sq,d2=d1-sq;
  return type==='call'?S*N(d1)-K*Math.exp(-r*T)*N(d2):K*Math.exp(-r*T)*N(-d2)-S*N(-d1)}
function greeks(S,K,T,r,v,type='call'){T=Math.max(T,1e-6);const sq=v*Math.sqrt(T),d1=(Math.log(S/K)+(r+v*v/2)*T)/sq,d2=d1-sq;
  const delta=type==='call'?N(d1):N(d1)-1,gamma=npdf(d1)/(S*sq),vega=S*npdf(d1)*Math.sqrt(T)/100;
  const th=-S*npdf(d1)*v/(2*Math.sqrt(T))-(type==='call'?r*K*Math.exp(-r*T)*N(d2):-r*K*Math.exp(-r*T)*N(-d2));
  return {delta,gamma,vega,theta:th/365,d1,d2}}
/* implied vol by bisection */
function iv(px,S,K,T,r,type='call'){let lo=.001,hi=3;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(bs(S,K,T,r,m,type)>px)hi=m;else lo=m}return (lo+hi)/2}
/* payoff at expiry of a set of legs: {t:'call'|'put'|'stock', K, q (+long/−short), prem} */
function payoff(legs,S){return legs.reduce((a,l)=>a+l.q*((l.t==='stock'?S-l.K:l.t==='call'?Math.max(0,S-l.K):Math.max(0,l.K-S))-(l.prem||0)),0)}
function legsValue(legs,S,T,r,v){return legs.reduce((a,l)=>a+l.q*((l.t==='stock'?S-l.K:bs(S,l.K,T,r,v,l.t))-(l.prem||0)),0)}
/* simple vol smile: higher IV for low strikes (put skew), flatter for long expiries */
function smile(k,T,o){o=Object.assign({atm:.3,skew:.35,curv:.5,term:.04},o||{});const m=Math.log(k);return Math.max(.05,o.atm+o.term*Math.min(1,T)-o.skew*m/Math.sqrt(Math.max(T,.05))*.25+o.curv*m*m/Math.max(T,.1)*.3)}

/* ------------------------------------------------------------------ 4. futures, bonds and curves */
const fwd=(S,r,c,y,T)=>S*Math.exp((r+c-y)*T); // spot, rate, storage cost, convenience yield
function bondPx(face,cpn,y,n){let p=0;for(let t=1;t<=n;t++)p+=face*cpn/Math.pow(1+y,t);return p+face/Math.pow(1+y,n)}
function dur(face,cpn,y,n){const P=bondPx(face,cpn,y,n);let s=0;for(let t=1;t<=n;t++)s+=t*face*cpn/Math.pow(1+y,t);s+=n*face/Math.pow(1+y,n);const mac=s/P;return {mac,mod:mac/(1+y),P}}
function cvx(face,cpn,y,n){const P=bondPx(face,cpn,y,n);let s=0;for(let t=1;t<=n;t++)s+=t*(t+1)*face*cpn/Math.pow(1+y,t+2);s+=n*(n+1)*face/Math.pow(1+y,n+2);return s/P}
/* Nelson-Siegel yield curve: level, slope, curvature */
function ns(t,b0,b1,b2,tau=2){const x=t/tau,f=(1-Math.exp(-x))/x;return b0+b1*f+b2*(f-Math.exp(-x))}
const CURVES={normal:[.045,-.025,.01,'Normal'],flat:[.04,0,0,'Flat'],inverted:[.035,.017,-.005,'Inverted'],humped:[.04,-.01,.03,'Humped']};
const TENORS=[[.25,'3M'],[.5,'6M'],[1,'1Y'],[2,'2Y'],[3,'3Y'],[5,'5Y'],[7,'7Y'],[10,'10Y'],[20,'20Y'],[30,'30Y']];

/* ------------------------------------------------------------------ 5. crypto: AMM and perps */
function amm(x,y,dx,fee=.003){const k=x*y,dxe=dx*(1-fee),y2=k/(x+dxe),dy=y-y2;return {dy,x2:x+dx,y2,px0:y/x,px1:y2/(x+dx),avg:dy/dx,impact:1-(dy/dx)/(y/x)}}
function funding(perp,spot,o){o=Object.assign({cap:.0075,k:1},o||{});return U.clamp(o.k*(perp-spot)/spot,-o.cap,o.cap)}

/* ------------------------------------------------------------------ 6. prediction markets: LMSR */
function lmsrC(q,b){const m=Math.max(...q);return m+b*Math.log(q.reduce((a,x)=>a+Math.exp((x-m)/b),0))}
function lmsrP(q,b){const m=Math.max(...q),e=q.map(x=>Math.exp((x-m)/b)),s=e.reduce((a,x)=>a+x,0);return e.map(x=>x/s)}
function lmsrBuy(q,b,i,n){const q2=q.slice();q2[i]+=n;return {cost:lmsrC(q2,b)-lmsrC(q,b),q:q2,p:lmsrP(q2,b)}}

/* ------------------------------------------------------------------ 7. gamma squeeze
   Dealers are short `oi` call contracts (×100 shares) at several strikes. Each day buyers push the price up a little (`flow`);
   the dealers' hedge (delta × contracts) rises with price, so they buy shares too, which pushes price further (`impact` per share) */
function squeeze(o){o=Object.assign({S0:20,days:20,flow:.012,impact:5e-7,oi:[[25,4000],[30,6000],[35,5000]],v:.9,T0:30/365,hedge:true},o||{});
  let S=o.S0,prevH=0;const out=[];
  for(let d=0;d<=o.days;d++){const T=Math.max(1/365,o.T0-d/365);
    const H=o.oi.reduce((a,[K,n])=>a+n*100*greeks(S,K,T,.04,o.v,'call').delta,0);
    const buy=d?H-prevH:0;out.push({d,S,H,buy});
    const dS=S*o.flow+(o.hedge&&d?buy*o.impact*S:0);prevH=H;S=Math.max(1,S+dS)}
  return out}


/* ------------------------------------------------------------------ 8. liquidity & market impact
   sqrtImpact: the empirical square-root law, impact ≈ Y · σ_daily · √(Q / V)
   acSchedule: Almgren-Chriss optimal holdings x_j = X·sinh(κ(T−t_j))/sinh(κT); κ→0 gives TWAP
   execSim: buy X shares in N slices; permanent impact γ per share, temporary impact η per share in the slice */
const sqrtImpact=(Q,V,sig,Y=.7)=>Y*sig*Math.sqrt(Q/V);
function acSchedule(X,N,k){const xs=[];for(let j=0;j<=N;j++)xs.push(k<1e-4?X*(1-j/N):X*Math.sinh(k*(N-j)/N)/Math.sinh(k));return xs.map((x,j)=>j?xs[j-1]-x:0).slice(1)}
function execSim(sl,o){o=Object.assign({S0:40,sig:.222,gam:2e-7,eta:1e-6,seed:1},o||{});const r=U.rng(o.seed);let S=o.S0,cost=0,q=0;const path=[{k:0,S,fill:null}];
  sl.forEach((n,k)=>{const fill=S+o.eta*n;cost+=n*(fill-o.S0);q+=n;S+=o.gam*n+o.sig*U.gauss(r);path.push({k:k+1,S,fill:n?fill:null,n})});
  return {cost,avg:o.S0+cost/q,path}}
ML.MK={F,sqrtImpact,acSchedule,execSim,KOPI,path,book,walk,N,bs,greeks,iv,payoff,legsValue,smile,fwd,bondPx,dur,cvx,ns,CURVES,TENORS,amm,funding,lmsrC,lmsrP,lmsrBuy,squeeze};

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
/* order-book ladder: asks on top (red), bids below (green). o.n levels, o.hiAsk/o.hiBid sets of level indices, o.take {side, fills} */
g.ladder=function(x,y,bk,o={}){
  const n=o.n||6,rh=o.rh||22,w=o.w||300,mx=o.max||Math.max(...bk.asks.slice(0,n).map(a=>a[1]),...bk.bids.slice(0,n).map(b=>b[1])),bw=w-150;let s='<g>';
  s+=`<text x="${x}" y="${y-8}" style="font:700 10.5px var(--font);fill:var(--mute)">PRICE</text><text x="${x+70}" y="${y-8}" style="font:700 10.5px var(--font);fill:var(--mute)">SIZE</text>`;
  const row=(px,q,i,side,yy)=>{const c=side==='ask'?'red':'green',hot=(side==='ask'?o.hiAsk:o.hiBid)&&(side==='ask'?o.hiAsk:o.hiBid).has(i),dim=o.dimSide===side;
    const fill=o.filled&&o.filled[side]&&o.filled[side][i]||0,bl=q/mx*bw;
    let r=`<g${dim?' opacity=".35"':''}><rect x="${x+68}" y="${f1(yy+2)}" width="${f1(bl)}" height="${rh-4}" rx="3" style="fill:color-mix(in srgb,var(--${c}) ${hot?60:28}%,var(--mixbase));stroke:var(--edge);stroke-width:${hot?1.8:1}"/>`;
    if(fill)r+=`<rect x="${x+68}" y="${f1(yy+2)}" width="${f1(fill/mx*bw)}" height="${rh-4}" rx="3" style="fill:var(--yellow);opacity:.75"/>`;
    r+=`<text x="${x}" y="${f1(yy+rh/2+4)}" style="font:${hot?800:600} 11.5px var(--font);fill:var(--${c})">${bk.dp===0?px:px.toFixed(bk.dp||2)}</text><text x="${f1(x+74+bl)}" y="${f1(yy+rh/2+4)}" style="font:500 10.5px var(--font);fill:var(--ink)">${F.n(q)}</text></g>`;return r};
  for(let i=n-1;i>=0;i--)s+=row(bk.asks[i][0],bk.asks[i][1],i,'ask',y+(n-1-i)*rh);
  const my=y+n*rh;s+=`<line x1="${x}" y1="${my+rh/2}" x2="${x+w}" y2="${my+rh/2}" style="stroke:var(--line2);stroke-dasharray:4 4"/><text x="${x+w}" y="${my+rh/2-4}" text-anchor="end" style="font:600 10px var(--font);fill:var(--mute)">${o.midLabel||'spread '+(bk.ba-bk.bb).toFixed(2)}</text>`;
  for(let i=0;i<n;i++)s+=row(bk.bids[i][0],bk.bids[i][1],i,'bid',my+rh+i*rh);
  return s+'</g>';
};
/* candlesticks from a price path: groups of k ticks */
g.candles=function(P,px,k=5,o={}){let s='';for(let i=0;i+k<=px.length;i+=k){const seg=px.slice(i,i+k+1>px.length?px.length:i+k+1),op=seg[0],cl=seg[seg.length-1],hi=Math.max(...seg),lo=Math.min(...seg),X=P.sx(i/k+.5),w=Math.max(2,(P.sx(1)-P.sx(0))*.6),c=cl>=op?'green':'red';
  s+=`<line x1="${f1(X)}" y1="${f1(P.sy(hi))}" x2="${f1(X)}" y2="${f1(P.sy(lo))}" style="stroke:var(--edge);stroke-width:1"/><rect x="${f1(X-w/2)}" y="${f1(P.sy(Math.max(op,cl)))}" width="${f1(w)}" height="${f1(Math.max(1,Math.abs(P.sy(op)-P.sy(cl))))}" style="fill:color-mix(in srgb,var(--${c}) 60%,var(--mixbase));stroke:var(--edge);stroke-width:1"/>`}return s};
/* y-axis tick labels for a plot */
g.yt=function(P,vals,fmt){return vals.map(v=>g.T(P.x-6,P.sy(v)+3,fmt?fmt(v):String(v),{a:'end',cls:'m',size:9.5})).join('')};
g.xt=function(P,vals,fmt){return vals.map(v=>g.T(P.sx(v),P.y+P.h+14,fmt?fmt(v):String(v),{a:'middle',cls:'m',size:9.5})).join('')};
})();
