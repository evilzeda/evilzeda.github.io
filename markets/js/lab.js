/* Order Flow Lab: hands-on simulations built on the same models as the lessons (js/kit.js).
   #/lab/mm       Make a market: quote KOPI, earn the spread, survive inventory and informed traders
   #/lab/options  Option payoff builder: combine calls, puts and stock; see payoff, value today and the Greeks
   #/lab/amm      AMM vs order book: price impact of the same trade on x·y=k and on a limit order book
   #/lab/lmsr     Run a prediction market: an LMSR market maker, its prices and its worst-case loss
   #/lab/exec     Execute a big order: slice 600k KOPI over the day and see impact vs risk
   #/lab/loan     Crypto leverage: a BTC-backed loan, a looped position or a perp, against a random BTC path
   #/lab/pmm      Make a prediction market: quote YES around a moving probability, survive news jumps and resolution
   #/lab/bond     Bond calculator: price, yield, duration, convexity, DV01, and a yield shock */
(function(){'use strict';
const g=ML.g,U=ML.U,E=ML.MK,F=E.F,icon=ML.icon,esc=ML.esc;
const $=(s,r=document)=>r.querySelector(s);
let timer=null;
ML.labStop=()=>{if(timer){clearInterval(timer);timer=null}};

const TABS=[['mm','scale','Make a market'],['options','layers','Option payoff builder'],['amm','db','AMM vs order book'],['lmsr','target','Run a prediction market'],['exec','brief','Execute a big order'],['loan','lock','Crypto leverage'],['pmm','target','Make a prediction market'],['bond','doc','Bond calculator']];
const svg=inner=>`<svg viewBox="0 0 ${g.VW} ${g.VH}" preserveAspectRatio="xMidYMid meet"><defs><pattern id="dotl" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" style="fill:var(--grid)"/></pattern></defs><rect x="0" y="0" width="${g.VW}" height="${g.VH}" fill="url(#dotl)"/><g class="sx">${inner}</g></svg>`;
const slider=(id,label,min,max,step,val,help,fmt)=>`<div class="sl"><label for="${id}">${esc(label)}<b id="${id}V">${fmt?fmt(val):val}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">${help?`<small>${help}</small>`:''}</div>`;
const bind=(id,fmt,fn)=>{const el=$('#'+id);el.oninput=e=>{const v=+e.target.value;$('#'+id+'V').textContent=fmt?fmt(v):v;fn(v)}};

ML.lab=function(el,tab){
  ML.labStop();
  if(!TABS.find(t=>t[0]===tab))tab='mm';
  el.innerHTML=`<section class="card lhead"><div class="crumbs">Lab <span>/</span> hands-on simulations</div><h1>The Trading Lab</h1>
    <p class="sub">The same small models the lessons use, but now you set the prices. Nothing here is a forecast or trading advice: these are toy markets that behave the way the lessons describe, so you can feel the trade-offs.</p>
    <div class="lab-tabs">${TABS.map(([id,ic,l])=>`<a href="#/lab/${id}" class="${id===tab?'on':''}">${icon(ic,14)}${l}</a>`).join('')}</div></section>
    <div class="lab-grid"><section class="card lab-stage" id="labStage"></section><section class="card lab-ctl" id="labCtl"></section></div>`;
  ({mm:mmLab,options:optLab,amm:ammLab,lmsr:lmsrLab,exec:execLab,loan:loanLab,pmm:pmmLab,bond:bondLab})[tab]($('#labStage'),$('#labCtl'));
};

/* ================================================================== 1. make a market */
function mmLab(st,ctl){
  const N=200;let s,running,p={half:3,skew:0,auto:false,info:true};
  function reset(){const seed=(Date.now()%9973)+1;s={t:0,fv:40,inv:0,cash:0,rnd:U.rng(seed),hist:[{t:0,fv:40,bid:40-.03,ask:40+.03,inv:0,pnl:0}],trades:0,spread:0,news:[]};running=false;stop();draw();sync()}
  function quotes(){const sk=(p.auto?-s.inv*.0002:0)+p.skew/100,h=p.half/100;return {bid:+(s.fv-h+sk).toFixed(2),ask:+(s.fv+h+sk).toFixed(2)}}
  function tick(){
    if(s.t>=N){stop();return}
    const r=s.rnd;let jump=0;if(r()<.03){jump=(r()<.5?-1:1)*(.25+r()*.35);s.news.push([s.t+1,jump])}
    const next=s.fv+jump+U.gauss(r)*.03,q=quotes();
    for(let k=0;k<3;k++){
      const informed=p.info&&jump!==0&&r()<.8;
      let side=null;
      if(informed)side=next>q.ask?'buy':next<q.bid?'sell':null;
      else{const sd=r()<.5?'buy':'sell',cost=sd==='buy'?q.ask-s.fv:s.fv-q.bid;if(r()<Math.exp(-Math.max(0,cost)*22))side=sd}
      if(side==='buy'){s.inv-=100;s.cash+=q.ask*100;s.trades++;s.spread+=(q.ask-s.fv)*100}
      else if(side==='sell'){s.inv+=100;s.cash-=q.bid*100;s.trades++;s.spread+=(s.fv-q.bid)*100}
    }
    s.fv=next;s.t++;const q2=quotes();s.hist.push({t:s.t,fv:s.fv,bid:q2.bid,ask:q2.ask,inv:s.inv,pnl:s.cash+s.inv*s.fv});draw();sync();
  }
  function play(){if(running)return;running=true;timer=setInterval(tick,90);sync()}
  function stop(){running=false;ML.labStop();if($('#mmPlay'))sync()}
  function draw(){
    const H=s.hist,lo=Math.min(...H.map(h=>h.bid))-.1,hi=Math.max(...H.map(h=>h.ask))+.1;
    const P1=g.plot({x:70,y:34,w:740,h:170,xr:[0,N],yr:[lo,hi],nx:10,ny:3,title:'Fair value (blue) and your bid / ask'});
    const ilo=Math.min(-500,...H.map(h=>h.inv)),ihi=Math.max(500,...H.map(h=>h.inv));
    const P2=g.plot({x:70,y:252,w:340,h:170,xr:[0,N],yr:[ilo,ihi],nx:5,ny:2,title:'Inventory (shares)'});
    const plo=Math.min(-50,...H.map(h=>h.pnl)),phi=Math.max(50,...H.map(h=>h.pnl));
    const P3=g.plot({x:470,y:252,w:340,h:170,xr:[0,N],yr:[plo,phi],nx:5,ny:2,title:'P&L ($)'});
    let o=P1.svg+P2.svg+P3.svg;
    s.news.forEach(([t,j])=>{o+=g.R(P1.sx(t)-1,P1.y,2,P1.h,{fill:`var(--${j>0?'green':'red'})`,op:.5})});
    o+=P1.clip(P1.line(H.map(h=>[h.t,h.ask]),'red',{w:1.4})+P1.line(H.map(h=>[h.t,h.bid]),'green',{w:1.4})+P1.line(H.map(h=>[h.t,h.fv]),'blue',{w:2.4}));
    o+=P2.line([[0,0],[N,0]],'gray',{cls:'dash thin'})+P2.clip(P2.line(H.map(h=>[h.t,h.inv]),'purple',{w:2.4}));
    o+=P3.line([[0,0],[N,0]],'gray',{cls:'dash thin'})+P3.clip(P3.line(H.map(h=>[h.t,h.pnl]),'orange',{w:2.4}));
    o+=g.yt(P1,[lo,hi],v=>'$'+v.toFixed(2))+g.yt(P2,[ilo,0,ihi],v=>F.n(v))+g.yt(P3,[plo,0,phi],v=>F.d(v,0));
    o+=g.T(430,465,`Tick ${s.t} of ${N}`+(s.t>=N?' · finished':'')+' · green/red bars = news jumps',{a:'middle',cls:'m'});
    st.innerHTML=svg(o);
  }
  function sync(){
    const L=s.hist[s.hist.length-1];
    $('#mmPlay').innerHTML=running?`${icon('timer',13)}Pause`:`${icon('play',13)}${s.t?'Resume':'Start'}`;
    $('#mmAuto').classList.toggle('on',p.auto);$('#mmInfo').classList.toggle('on',p.info);
    $('#kpi').innerHTML=`<div><small>Trades</small><b>${s.trades}</b></div><div><small>Spread captured</small><b>${F.d(s.spread,0)}</b></div><div><small>Inventory</small><b>${F.n(s.inv)}</b></div><div><small>P&amp;L (marked)</small><b>${F.d(L.pnl,0)}</b></div>`;
  }
  ctl.innerHTML=`<h3>${icon('scale',15)} Make a market in KOPI</h3><p>You are Pasar Market Making. Every tick up to three traders arrive. Most are uninformed and trade more often when your quotes are tight. When news hits, informed traders pick you off first.</p>
    ${slider('mmHalf','Half-spread',1,15,1,p.half,'Distance from fair value to each quote. Tight = more trades, less per trade.',v=>v+'¢')}
    ${slider('mmSkew','Skew',-10,10,1,p.skew,'Shift both quotes. Negative = lower quotes, to sell inventory.',v=>(v>0?'+':'')+v+'¢')}
    <div class="lab-btns"><button class="btn pri" id="mmPlay"></button><button class="btn" id="mmReset">${icon('repeat',13)}Reset</button></div>
    <div class="lab-btns"><button class="btn" id="mmAuto">Auto-skew by inventory</button><button class="btn" id="mmInfo">Informed traders</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> run with a 1¢ half-spread and informed traders on, then with 6¢. Then turn on auto-skew and watch inventory stay near zero.</p>`;
  bind('mmHalf',v=>v+'¢',v=>{p.half=v});bind('mmSkew',v=>(v>0?'+':'')+v+'¢',v=>{p.skew=v});
  $('#mmPlay').onclick=()=>running?stop():play();$('#mmReset').onclick=reset;
  $('#mmAuto').onclick=()=>{p.auto=!p.auto;sync()};$('#mmInfo').onclick=()=>{p.info=!p.info;sync()};
  reset();
}

/* ================================================================== 2. option payoff builder */
const PRESETS={
  'Long call':[{t:'call',K:40,q:1}],'Long put':[{t:'put',K:40,q:1}],'Covered call':[{t:'stock',K:40,q:1},{t:'call',K:45,q:-1}],'Protective put':[{t:'stock',K:40,q:1},{t:'put',K:36,q:1}],
  'Collar':[{t:'stock',K:40,q:1},{t:'put',K:36,q:1},{t:'call',K:44,q:-1}],'Bull call spread':[{t:'call',K:40,q:1},{t:'call',K:45,q:-1}],'Straddle':[{t:'call',K:40,q:1},{t:'put',K:40,q:1}],'Iron condor':[{t:'put',K:32,q:1},{t:'put',K:35,q:-1},{t:'call',K:45,q:-1},{t:'call',K:48,q:1}]};
function optLab(st,ctl){
  let legs=JSON.parse(JSON.stringify(PRESETS['Covered call'])),S=40,iv=30,days=30,name='Covered call';const r=.04;
  const priced=()=>legs.map(l=>({...l,prem:l.t==='stock'?0:E.bs(40,l.K,days/365,r,iv/100,l.t)}));
  function draw(){
    const L=priced(),pay=x=>E.payoff(L,x),now=x=>E.legsValue(L,x,days/365*.5,r,iv/100);
    const xs=U.range(241).map(i=>20+i*.1667),ys=xs.map(pay).concat(xs.map(now));const lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.12+.5;
    const P=g.plot({x:80,y:40,w:720,h:360,xr:[20,60],yr:[lo-pad,hi+pad],nx:8,ny:5,xl:'KOPI price ($)',title:`${name}: profit per share at expiry (solid) and halfway to expiry (dashed)`});
    let o=P.svg+P.line([[20,0],[60,0]],'gray',{cls:'thin'})+P.line([[S,lo-pad],[S,hi+pad]],'yellow',{w:2,cls:'dash'});
    o+=P.fn(now,'blue',{w:2,cls:'dash',n:200})+P.fn(pay,'purple',{w:3.2,n:240});
    o+=g.yt(P,[lo-pad,0,hi+pad],v=>(v>=0?'+':'')+v.toFixed(2))+g.xt(P,[20,30,40,50,60],v=>'$'+v);
    const be=[];for(let i=1;i<xs.length;i++){const a=pay(xs[i-1]),b=pay(xs[i]);if(a*b<0||(a!==0&&b===0))be.push(xs[i])}
    be.forEach(x=>o+=g.C(P.sx(x),P.sy(0),5,'yellow',{cls:'big'}));
    o+=g.pill(P.sx(S),P.y+14,'spot $'+S,'yellow');
    st.innerHTML=svg(o);
    const net=L.reduce((a,l)=>a+l.q*l.prem,0),gk=L.reduce((a,l)=>{if(l.t==='stock'){a.d+=l.q;return a}const k=E.greeks(S,l.K,days/365,r,iv/100,l.t);a.d+=l.q*k.delta;a.g+=l.q*k.gamma;a.th+=l.q*k.theta;a.v+=l.q*k.vega;return a},{d:0,g:0,th:0,v:0});
    const pv=xs.map(pay),mx=Math.max(...pv),mn=Math.min(...pv);
    $('#kpi').innerHTML=`<div><small>Net premium (per share)</small><b>${net>=0?'pay ':'receive '}$${Math.abs(net).toFixed(2)}</b></div><div><small>Break-even(s)</small><b>${be.length?be.map(x=>'$'+x.toFixed(1)).join(', '):'—'}</b></div><div><small>Max profit ($20–60)</small><b>${mx>40?'unlimited':'$'+mx.toFixed(2)}</b></div><div><small>Max loss ($20–60)</small><b>$${mn.toFixed(2)}</b></div><div><small>Delta / Gamma</small><b>${gk.d.toFixed(2)} / ${gk.g.toFixed(3)}</b></div><div><small>Theta/day / Vega</small><b>${gk.th.toFixed(3)} / ${gk.v.toFixed(3)}</b></div>`;
    $('#legs').innerHTML=L.map((l,i)=>`<div style="display:flex;gap:6px;align-items:center;font-size:12px"><button class="btn" style="height:26px;padding:0 8px" data-q="${i}">${l.q>0?'Long':'Short'}</button><b style="width:48px">${l.t}</b>${l.t==='stock'?'<span style="flex:1;color:var(--mute)">@ $40</span>':`<input type="range" min="25" max="55" step="1" value="${l.K}" data-k="${i}" style="flex:1;accent-color:var(--orange)"><span style="width:34px">${l.K}</span>`}<button class="btn" style="height:26px;padding:0 8px" data-x="${i}">${icon('x',11)}</button></div>`).join('');
    $('#legs').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{legs[+b.dataset.q].q*=-1;name='Custom';draw()});
    $('#legs').querySelectorAll('[data-k]').forEach(b=>b.oninput=()=>{legs[+b.dataset.k].K=+b.value;name='Custom';draw()});
    $('#legs').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{legs.splice(+b.dataset.x,1);if(!legs.length)legs=[{t:'call',K:40,q:1}];name='Custom';draw()});
  }
  ctl.innerHTML=`<h3>${icon('layers',15)} Option payoff builder</h3><p>KOPI options, priced with Black-Scholes at today’s $40 spot. Pick a strategy or build your own; then move the spot, volatility and time.</p>
    <div class="lab-btns">${Object.keys(PRESETS).map(k=>`<button class="btn" data-p="${esc(k)}">${esc(k)}</button>`).join('')}</div>
    <div id="legs" style="display:flex;flex-direction:column;gap:6px"></div>
    <div class="lab-btns"><button class="btn" data-add="call">+ call</button><button class="btn" data-add="put">+ put</button><button class="btn" data-add="stock">+ stock</button></div>
    ${slider('oS','Spot (for the Greeks)',25,55,.5,S,'Where KOPI trades now: the yellow line.',v=>'$'+v)}
    ${slider('oIV','Implied volatility',10,90,1,iv,'Higher IV makes every option more expensive.',v=>v+'%')}
    ${slider('oD','Days to expiry',1,120,1,days,'Fewer days: less time value, more gamma.',v=>v+'d')}
    <div class="lab-kpis" id="kpi"></div>`;
  ctl.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{name=b.dataset.p;legs=JSON.parse(JSON.stringify(PRESETS[name]));draw()});
  ctl.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(legs.length<6){legs.push({t:b.dataset.add,K:40,q:1});name='Custom';draw()}});
  bind('oS',v=>'$'+v,v=>{S=v;draw()});bind('oIV',v=>v+'%',v=>{iv=v;draw()});bind('oD',v=>v+'d',v=>{days=v;draw()});
  draw();
}

/* ================================================================== 3. AMM vs order book */
function ammLab(st,ctl){
  let depth=400,size=50,fee=.3,bookDepth=40;
  function draw(){
    const X=depth*1000,Y=X/4000,dx=size*1000,t=E.amm(X,Y,dx,fee/100),ideal=dx/4000;
    const bk=E.book(4000,{tick:16,spread:2,levels:80,seed:5,base:bookDepth/40,grow:bookDepth/400,lot:.01});bk.dp=0;
    const w=E.walk(bk,'buy',ideal);const bkEth=w.left>0?(ideal-w.left):ideal,bkAvg=w.avg;
    const sizes=U.range(41).map(i=>i*5000);
    const P=g.plot({x:80,y:40,w:440,h:370,xr:[0,200000],yr:[0,.25],nx:4,ny:5,xl:'trade size (USDC)',title:'Price impact vs trade size'});
    const curveA=sizes.map(d=>[d,d?1-E.amm(X,Y,d,fee/100).dy/(d/4000):fee/100]);
    const curveB=sizes.map(d=>{if(!d)return [0,1/4000];const ww=E.walk(bk,'buy',d/4000);return [d,ww.left>0?.25:ww.avg/4000-1]});
    let o=P.svg+P.clip(g.lines(P,[{pts:curveA,c:'purple'},{pts:curveB,c:'blue'}]))+g.T(P.x+P.w-8,P.y+18,'— AMM',{a:'end',cls:'b',c:'purple'})+g.T(P.x+P.w-8,P.y+34,'— order book',{a:'end',cls:'b',c:'blue'})+P.line([[dx,0],[dx,.25]],'yellow',{w:2,cls:'dash'});
    o+=g.yt(P,[0,.05,.1,.15,.2,.25],v=>F.p(v,0))+g.xt(P,[0,50000,100000,150000,200000],v=>'$'+v/1000+'k');
    o+=g.table(560,60,[{t:`Buy with $${F.n(dx)}`,w:150,a:'l'},{t:'AMM',w:60},{t:'Book',w:60}],[{c:['ETH received',t.dy.toFixed(2),w.left>0?'book empty':bkEth.toFixed(2)]},{c:['avg price','$'+F.n(dx/t.dy,0),w.left>0?'—':'$'+F.n(bkAvg,0)]},{c:['impact',F.p(t.impact,1),w.left>0?'—':F.p(bkAvg/4000-1,1)],b:1,tone:'yellow'},{c:['price after','$'+F.n(t.x2/t.y2,0),w.left>0?'—':'$'+F.n(w.worst,0)]}],{rh:30});
    o+=g.panel(560,250,'What you are seeing',['AMM impact rises smoothly with size','the book is cheap until a level','runs out, then jumps'],'purple',{w:270});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Pool</small><b>${F.n(Y,0)} ETH + $${F.n(depth)}k</b></div><div><small>Fee</small><b>${fee}%</b></div><div><small>AMM impact</small><b>${F.p(t.impact,2)}</b></div><div><small>Book impact</small><b>${w.left>0?'not enough':F.p(bkAvg/4000-1,2)}</b></div>`;
  }
  ctl.innerHTML=`<h3>${icon('db',15)} AMM vs order book</h3><p>Buy ETH at a starting price of $4,000, once from a constant-product pool (x·y = k) and once by walking a limit order book.</p>
    ${slider('aD','Pool depth (USDC side)',50,2000,50,depth,'Deeper pools mean less price impact for the same trade.',v=>'$'+v+'k')}
    ${slider('aS','Trade size',1,200,1,size,'Your buy order in thousands of USDC.',v=>'$'+v+'k')}
    ${slider('aF','AMM fee',0,1,.05,fee,'Paid to liquidity providers on every swap.',v=>v+'%')}
    ${slider('aB','Order-book depth',10,200,5,bookDepth,'Roughly ETH resting per price level. More makers, deeper book.',v=>v)}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> make the pool 10× deeper and watch the AMM line flatten; thin out the book and watch it run dry.</p>`;
  bind('aD',v=>'$'+v+'k',v=>{depth=v;draw()});bind('aS',v=>'$'+v+'k',v=>{size=v;draw()});bind('aF',v=>v+'%',v=>{fee=v;draw()});bind('aB',v=>v,v=>{bookDepth=v;draw()});
  draw();
}

/* ================================================================== 4. run a prediction market (LMSR) */
function lmsrLab(st,ctl){
  let b=100,q=[0,0],hist,spent,log;
  function reset(){q=[0,0];hist=[[0,.5]];spent=0;log=[];draw()}
  function trade(i,n){const t=E.lmsrBuy(q,b,i,n);if(q[i]+n<0)return;q=t.q;spent+=t.cost;hist.push([hist.length,t.p[0]]);log.unshift(`${n>0?'Buy':'Sell'} ${Math.abs(n)} ${i?'NO':'YES'} for ${t.cost>=0?'':'−'}$${Math.abs(t.cost).toFixed(2)} → YES ${Math.round(t.p[0]*100)}¢`);draw()}
  function draw(){
    const p=E.lmsrP(q,b),n=Math.max(10,hist.length-1);
    const P=g.plot({x:70,y:40,w:430,h:370,xr:[0,n],yr:[0,1],nx:5,ny:4,xl:'trades',title:'YES price after each trade'});
    let o=P.svg+P.line([[0,.5],[n,.5]],'gray',{cls:'dash thin'})+P.line(hist,'green',{w:3})+P.pts(hist.map(h=>({x:h[0],y:h[1],c:'green'})),3.5)+g.yt(P,[0,.25,.5,.75,1],v=>Math.round(v*100)+'¢');
    const owe=[q[0],q[1]],pnlY=spent-owe[0],pnlN=spent-owe[1];
    o+=g.gauge(680,190,110,p[0],'implied probability of YES','green',Math.round(p[0]*100)+'%');
    o+=g.table(545,280,[{t:'Market maker if…',w:170,a:'l'},{t:'P&L',w:100}],[{c:['YES wins',F.sd(pnlY)],cc:[null,pnlY>=0?'green':'red']},{c:['NO wins',F.sd(pnlN)],cc:[null,pnlN>=0?'green':'red']},{c:['worst case ever','−$'+(b*Math.log(2)).toFixed(2)],tone:'yellow'}],{rh:30});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>YES price</small><b>${Math.round(p[0]*100)}¢</b></div><div><small>NO price</small><b>${Math.round(p[1]*100)}¢</b></div><div><small>YES shares out</small><b>${F.n(q[0])}</b></div><div><small>NO shares out</small><b>${F.n(q[1])}</b></div>`;
    $('#lmLog').innerHTML=log.slice(0,8).map(l=>`<div>${esc(l)}</div>`).join('')||'<div>No trades yet.</div>';
  }
  ctl.innerHTML=`<h3>${icon('target',15)} Run a prediction market</h3><p>“Will the Central Bank of Nusa cut rates in March?” You are the LMSR market maker: you always quote, and you pay $1 per winning share at the end.</p>
    ${slider('lB','Liquidity b',20,400,10,b,'Higher b: prices move less per trade, but your worst-case loss (b·ln2) grows. Resets the market.',v=>v)}
    <div class="lab-btns"><button class="btn" data-t="0,10">Buy 10 YES</button><button class="btn" data-t="0,50">Buy 50 YES</button><button class="btn" data-t="1,10">Buy 10 NO</button><button class="btn" data-t="1,50">Buy 50 NO</button><button class="btn" data-t="0,-10">Sell 10 YES</button></div>
    <div class="lab-btns"><button class="btn" id="lNews">${icon('bolt',13)}News: weak jobs data</button><button class="btn" id="lReset">${icon('repeat',13)}Reset</button></div>
    <div class="lab-kpis" id="kpi"></div><div class="lab-log" id="lmLog"></div>`;
  ctl.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const [i,n]=x.dataset.t.split(',').map(Number);trade(i,n)});
  $('#lNews').onclick=()=>{for(let k=0;k<4;k++)trade(0,15)};$('#lReset').onclick=reset;
  bind('lB',v=>v,v=>{b=v;reset()});
  reset();
}

/* ================================================================== 5. execute a big order */
function execLab(st,ctl){
  let X=600000,N=13,k=0,seed=1,runs=null;
  const sched=()=>k<0?Array(N).fill(0).map((_,i)=>i===0?X:0):E.acSchedule(X,N,k);
  function draw(){
    const sl=sched(),one=E.execSim(sl,{seed,sig:.8/Math.sqrt(N)});
    const vals=one.path.map(p=>p.S).concat(one.path.filter(p=>p.fill).map(p=>p.fill),[40]),lo=Math.floor(Math.min(...vals)*2-.5)/2,hi=Math.ceil(Math.max(...vals)*2+.5)/2;const P1=g.plot({x:70,y:40,w:440,h:200,xr:[0,N],yr:[lo,hi],nx:N>13?13:N,ny:3,title:`One simulated day (seed ${seed}): KOPI price and your fills`});
    let o=P1.svg+P1.line([[0,40],[N,40]],'gray',{cls:'dash thin'})+P1.clip(P1.line(one.path.map(p=>[p.k,p.S]),'blue',{w:2.4}));
    one.path.filter(p=>p.fill).forEach(p=>o+=g.C(P1.sx(p.k-.5),P1.sy(p.fill),Math.max(3,Math.min(9,Math.sqrt(p.n)/30)),'orange'));
    o+=g.yt(P1,[lo,40,hi],v=>'$'+v.toFixed(1))+g.pill(P1.x+P1.w-70,P1.y+16,'avg $'+one.avg.toFixed(3),'orange');
    o+=g.T(70,280,'Slice sizes',{cls:'b'})+g.bars(70,290,440,130,sl,{c:k<0?'red':k>1.5?'orange':'blue',fmt:false,gap:N>20?1:4,max:Math.max(...sl)});
    if(runs){
      const bins=U.range(16).map(i=>runs.filter(c=>c>=-.04+i*.005&&c<-.035+i*.005).length),mx=Math.max(...bins,1);
      const P2=g.plot({x:560,y:40,w:260,h:200,xr:[-.04,.04],yr:[0,mx*1.15],nx:4,ny:1,xl:'cost vs $40 decision price',title:'200 simulated days'});
      o+=P2.svg+bins.map((b,i)=>g.R(P2.sx(-.04+i*.005)+1,P2.sy(b),P2.sx(.005)-P2.sx(0)-2,P2.sy(0)-P2.sy(b),{fill:'var(--orange-bg)',stroke:'var(--edge)',sw:1})).join('')+g.xt(P2,[-.04,0,.04],v=>F.p(v,0));
      const m=runs.reduce((a,b)=>a+b,0)/runs.length,sd=Math.sqrt(runs.reduce((a,b)=>a+(b-m)**2,0)/runs.length);
      o+=g.table(560,290,[{t:'Over 200 days',w:150,a:'l'},{t:'',w:110}],[{c:['expected cost',(m*1e4).toFixed(1)+' bp']},{c:['risk (1σ)',(sd*1e4).toFixed(0)+' bp']},{c:['worst 5%',(runs.slice().sort((a,b)=>a-b)[189]*1e4).toFixed(0)+' bp'],tone:'red'},{c:['in dollars (avg)',F.d(m*X*40,0)],b:1}],{rh:28});
    }else o+=g.panel(560,60,'Run 200 days',['press “Simulate 200 days”','to see the cost distribution','for this schedule'],'yellow',{w:250});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Order</small><b>${F.n(X)} sh</b></div><div><small>% of daily volume</small><b>${F.p(X/6e6,0)}</b></div><div><small>This day’s cost</small><b>${((one.avg/40-1)*1e4).toFixed(1)} bp</b></div><div><small>Square-root estimate</small><b>${(E.sqrtImpact(X,6e6,.02)*1e4).toFixed(0)} bp peak</b></div>`;
  }
  function sim(){runs=[];const sl=sched();for(let s2=1;s2<=200;s2++)runs.push(E.execSim(sl,{seed:s2*7,sig:.8/Math.sqrt(N)}).cost/X/40);draw()}
  ctl.innerHTML=`<h3>${icon('brief',15)} Execute a big order</h3><p>Buy KOPI from a $40 decision price over one trading day. Each slice pays temporary impact (bigger slices, worse fills) and pushes the price up permanently; meanwhile KOPI drifts randomly.</p>
    ${slider('eX','Order size',100000,2000000,50000,X,'Shares to buy. KOPI trades about 6M a day.',v=>F.n(v))}
    ${slider('eN','Slices',2,26,1,N,'How many child orders across the day.',v=>v)}
    ${slider('eK','Urgency κ',0,4,.25,k,'0 = TWAP (even slices). Higher = front-loaded: less risk, more impact.',v=>v)}
    <div class="lab-btns"><button class="btn" id="eOne">All at once</button><button class="btn" id="eTw">TWAP</button><button class="btn" id="eFr">Front-loaded</button></div>
    <div class="lab-btns"><button class="btn pri" id="eSim">${icon('play',13)}Simulate 200 days</button><button class="btn" id="eNew">${icon('dice',13)}New day</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> compare “All at once” with TWAP: lower risk, much higher cost. Then find the urgency where the worst 5% stops improving.</p>`;
  const set=(kk)=>{k=kk;if(kk>=0){$('#eK').value=kk;$('#eKV').textContent=kk}runs=null;draw()};
  bind('eX',v=>F.n(v),v=>{X=v;runs=null;draw()});bind('eN',v=>v,v=>{N=v;runs=null;draw()});bind('eK',v=>v,v=>set(v));
  $('#eOne').onclick=()=>set(-1);$('#eTw').onclick=()=>set(0);$('#eFr').onclick=()=>set(3);$('#eSim').onclick=sim;$('#eNew').onclick=()=>{seed++;draw()};
  draw();
}
/* ================================================================== 6. crypto leverage */
function loanLab(st,ctl){
  let mode='loan',btc=1,ltv=.5,liqLTV=.85,lev=10,vol=60,seed=1;const P0=60000,D=90;
  const pathOf=()=>E.path(D+1,{s0:P0,sig:vol/100/Math.sqrt(365),seed});
  function liqPrice(){if(mode==='loan')return P0*ltv/liqLTV;if(mode==='loop'){const L=1/(1-ltv);return P0*(1-1/L)/liqLTV}return P0*(1-1/lev+.005)}
  function equity(px){if(mode==='loan')return btc*px-btc*P0*ltv;if(mode==='loop'){const L=1/(1-ltv);return btc*L*px-btc*(L-1)*P0}return btc*P0/lev*(1+lev*(px/P0-1))}
  function draw(){
    const path=pathOf(),lp=liqPrice(),hit=path.findIndex(p=>p<=lp);
    const lo=Math.min(lp*.9,...path)*.97,hi=Math.max(...path)*1.03;
    const P=g.plot({x:70,y:40,w:470,h:250,xr:[0,D],yr:[lo,hi],nx:9,ny:4,xl:'days',title:`BTC path (vol ${vol}%, seed ${seed}) vs your liquidation price`});
    let o=P.svg+P.line([[0,lp],[D,lp]],'red',{cls:'dash',w:2})+P.clip(P.line(path.map((p,i)=>[i,p]),'orange',{w:2.6}))+g.yt(P,[lo,hi],v=>'$'+F.n(v/1000,0)+'k')+g.T(P.x+6,P.sy(lp)-5,'liquidation $'+F.n(lp,0),{cls:'b',c:'red'});
    if(mode==='loan')o+=P.line([[0,P0*ltv/.7],[D,P0*ltv/.7]],'yellow',{cls:'dot',w:1.6});
    if(hit>=0)o+=g.C(P.sx(hit),P.sy(path[hit]),8,'red',{cls:'big'})+g.pill(P.sx(hit),P.sy(path[hit])+22,'liquidated day '+hit,'red');
    const cap=btc*P0*(mode==='perp'?1/lev:mode==='loan'?1:1);
    const eq=path.map((p,i)=>[i,hit>=0&&i>=hit?Math.max(0,equity(path[hit]))*(mode==='loan'?1:.95):equity(p)]);
    const elo=Math.min(0,...eq.map(e=>e[1])),ehi=Math.max(...eq.map(e=>e[1]),cap)*1.05;
    const P2=g.plot({x:600,y:40,w:220,h:250,xr:[0,D],yr:[elo,ehi],nx:3,ny:3,title:'Your equity ($)'});
    o+=P2.svg+P2.line([[0,cap],[D,cap]],'gray',{cls:'dash thin'})+P2.line(eq,hit>=0?'red':'green',{w:2.4})+g.yt(P2,[elo,ehi],v=>'$'+F.n(v/1000,0)+'k');
    const L=mode==='loan'?1:mode==='loop'?1/(1-ltv):lev,drop=lp/P0-1;
    o+=g.table(70,330,[{t:'Position',w:240,a:'l'},{t:'',w:200}],[{c:['mode',{loan:'BTC-backed loan',loop:'looped BTC',perp:'isolated perp long'}[mode]]},{c:['exposure to BTC',L.toFixed(1)+'×']},{c:['drop to liquidation',F.pp(drop,1)],b:1,tone:'red'},{c:['outcome after 90 days',hit>=0?'liquidated on day '+hit:'survived: equity '+F.d(equity(path[D]),0)],tone:hit>=0?'red':'green'}],{rh:28});
    st.innerHTML=svg(o);
    let n=0;for(let s2=1;s2<=200;s2++){const pp=E.path(D+1,{s0:P0,sig:vol/100/Math.sqrt(365),seed:s2*13});if(pp.some(p=>p<=lp))n++}
    $('#kpi').innerHTML=`<div><small>Liquidation price</small><b>$${F.n(lp,0)}</b></div><div><small>Room</small><b>${F.pp(drop,1)}</b></div><div><small>Leverage</small><b>${L.toFixed(1)}×</b></div><div><small>Liquidated in 200 sims</small><b>${F.p(n/200,0)}</b></div>`;
    $('#lLtv').parentElement.style.display=mode==='perp'?'none':'';$('#lLev').parentElement.style.display=mode==='perp'?'':'none';
    ctl.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  }
  ctl.innerHTML=`<h3>${icon('lock',15)} Crypto leverage</h3><p>Start with 1 BTC at $60,000. Borrow against it, loop it, or open a leveraged perp, then run 90 days of random BTC prices and see when liquidation hits.</p>
    <div class="lab-btns"><button class="btn" data-m="loan">BTC-backed loan</button><button class="btn" data-m="loop">Loop</button><button class="btn" data-m="perp">Perp long</button></div>
    ${slider('lLtv','Loan-to-value',.1,.8,.05,ltv,'Loan: how much you borrow. Loop: LTV used each round (leverage = 1 ÷ (1 − LTV)).',v=>F.p(v,0))}
    ${slider('lLev','Perp leverage',1,100,1,lev,'Isolated margin, 0.5% maintenance.',v=>v+'×')}
    ${slider('lVol','BTC volatility (annual)',20,100,5,vol,'BTC has often run 40–70%.',v=>v+'%')}
    <div class="lab-btns"><button class="btn pri" id="lNew">${icon('dice',13)}New 90-day path</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> a 50% loan vs a 70% loan at 60% vol, then a 5× loop, then a 20× perp. Watch how fast the liquidation odds climb.</p>`;
  ctl.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  bind('lLtv',v=>F.p(v,0),v=>{ltv=v;draw()});bind('lLev',v=>v+'×',v=>{lev=v;draw()});bind('lVol',v=>v+'%',v=>{vol=v;draw()});
  $('#lNew').onclick=()=>{seed++;draw()};
  draw();
}
/* ================================================================== 7. make a prediction market */
function pmmLab(st,ctl){
  const N=120;let s,running,p={half:2,skew:0,auto:true,news:true};
  function reset(){const seed=(Date.now()%9973)+1;s={t:0,fv:.5,inv:0,cash:0,rnd:U.rng(seed),hist:[{t:0,fv:.5,bid:.48,ask:.52,inv:0,pnl:0}],trades:0,jumps:[],done:false,res:null};running=false;stop();draw();sync()}
  const clampP=v=>U.clamp(v,.01,.99);
  function quotes(){const sk=(p.auto?-s.inv*.00004:0)+p.skew/100,h=p.half/100;return {bid:clampP(Math.round((s.fv-h+sk)*100)/100),ask:clampP(Math.round((s.fv+h+sk)*100)/100)}}
  function tick(){
    if(s.t>=N){finish();return}
    const r=s.rnd;let jump=0;if(p.news&&r()<.04){jump=(r()<.5?-1:1)*(.1+r()*.2);s.jumps.push([s.t+1,jump])}
    const next=clampP(s.fv+jump+U.gauss(r)*.01),q=quotes();
    for(let k=0;k<3;k++){let side=null;
      if(jump&&r()<.85)side=next>q.ask?'buy':next<q.bid?'sell':null;
      else{const sd=r()<.5?'buy':'sell',cost=sd==='buy'?q.ask-s.fv:s.fv-q.bid;if(r()<Math.exp(-Math.max(0,cost)*60))side=sd}
      if(side==='buy'){s.inv-=100;s.cash+=q.ask*100;s.trades++}else if(side==='sell'){s.inv+=100;s.cash-=q.bid*100;s.trades++}}
    s.fv=next;s.t++;const q2=quotes();s.hist.push({t:s.t,fv:s.fv,bid:q2.bid,ask:q2.ask,inv:s.inv,pnl:s.cash+s.inv*s.fv});draw();sync();
    if(s.t>=N)finish();
  }
  function finish(){stop();if(s.done)return;s.done=true;s.res=s.rnd()<s.fv?1:0;const L=s.hist[s.hist.length-1];s.final=s.cash+s.inv*s.res;draw();sync()}
  function play(){if(running||s.done)return;running=true;timer=setInterval(tick,110);sync()}
  function stop(){running=false;ML.labStop();if($('#pmPlay'))sync()}
  function draw(){
    const H=s.hist;
    const P1=g.plot({x:70,y:34,w:740,h:170,xr:[0,N],yr:[0,1],nx:12,ny:4,title:'Fair probability of YES (blue) and your bid / ask'});
    const ilo=Math.min(-500,...H.map(h=>h.inv)),ihi=Math.max(500,...H.map(h=>h.inv));
    const P2=g.plot({x:70,y:252,w:340,h:170,xr:[0,N],yr:[ilo,ihi],nx:4,ny:2,title:'Inventory (YES contracts)'});
    const pv=H.map(h=>h.pnl).concat(s.done?[s.final]:[]),plo=Math.min(-20,...pv),phi=Math.max(20,...pv);
    const P3=g.plot({x:470,y:252,w:340,h:170,xr:[0,N],yr:[plo,phi],nx:4,ny:2,title:'P&L ($, marked at fair value)'});
    let o=P1.svg+P2.svg+P3.svg;
    s.jumps.forEach(([t,j])=>o+=g.R(P1.sx(t)-1,P1.y,2,P1.h,{fill:`var(--${j>0?'green':'red'})`,op:.5}));
    o+=P1.line(H.map(h=>[h.t,h.ask]),'red',{w:1.3})+P1.line(H.map(h=>[h.t,h.bid]),'green',{w:1.3})+P1.line(H.map(h=>[h.t,h.fv]),'blue',{w:2.4})+g.yt(P1,[0,.5,1],v=>Math.round(v*100)+'¢');
    o+=P2.line([[0,0],[N,0]],'gray',{cls:'dash thin'})+P2.line(H.map(h=>[h.t,h.inv]),'purple',{w:2.4})+g.yt(P2,[ilo,0,ihi],v=>F.n(v));
    o+=P3.line([[0,0],[N,0]],'gray',{cls:'dash thin'})+P3.line(H.map(h=>[h.t,h.pnl]),'orange',{w:2.4})+g.yt(P3,[plo,0,phi],v=>F.d(v,0));
    if(s.done){o+=g.C(P3.sx(N),P3.sy(s.final),7,s.final>=0?'green':'red',{cls:'big'})+g.pill(P1.x+P1.w/2,P1.y+P1.h/2,'Resolved '+(s.res?'YES ($1)':'NO ($0)')+' · final P&L '+F.d(s.final,0),s.final>=0?'green':'red',{fs:13})}
    o+=g.T(430,465,`Tick ${s.t} of ${N}`+(s.done?' · resolved':'')+' · green/red bars = news',{a:'middle',cls:'m'});
    st.innerHTML=svg(o);
  }
  function sync(){const L=s.hist[s.hist.length-1];
    $('#pmPlay').innerHTML=running?`${icon('timer',13)}Pause`:`${icon('play',13)}${s.done?'Finished':s.t?'Resume':'Start'}`;
    $('#pmAuto').classList.toggle('on',p.auto);$('#pmNews').classList.toggle('on',p.news);
    $('#kpi').innerHTML=`<div><small>Trades</small><b>${s.trades}</b></div><div><small>Inventory</small><b>${F.n(s.inv)} YES</b></div><div><small>P&amp;L (marked)</small><b>${F.d(L.pnl,0)}</b></div><div><small>After resolution</small><b>${s.done?F.d(s.final,0):'—'}</b></div>`}
  ctl.innerHTML=`<h3>${icon('target',15)} Make a prediction market</h3><p>Quote YES on “Will the Central Bank of Nusa cut rates in March?” Noise traders trade more when your quotes are tight; when news breaks, informed traders hit your stale quotes. At the end the market resolves to $1 or $0.</p>
    ${slider('pmH','Half-spread',1,10,1,p.half,'Distance from fair value to each quote, in cents.',v=>v+'¢')}
    ${slider('pmS','Skew',-5,5,1,p.skew,'Shift both quotes. Negative = lower, to sell YES inventory.',v=>(v>0?'+':'')+v+'¢')}
    <div class="lab-btns"><button class="btn pri" id="pmPlay"></button><button class="btn" id="pmReset">${icon('repeat',13)}Reset</button></div>
    <div class="lab-btns"><button class="btn" id="pmAuto">Auto-skew by inventory</button><button class="btn" id="pmNews">News jumps</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> a 1¢ spread with news on, then 5¢. Then turn auto-skew off and watch inventory, and the resolution, decide your P&amp;L.</p>`;
  bind('pmH',v=>v+'¢',v=>{p.half=v});bind('pmS',v=>(v>0?'+':'')+v+'¢',v=>{p.skew=v});
  $('#pmPlay').onclick=()=>running?stop():play();$('#pmReset').onclick=reset;
  $('#pmAuto').onclick=()=>{p.auto=!p.auto;sync()};$('#pmNews').onclick=()=>{p.news=!p.news;sync()};
  reset();
}
/* ================================================================== 8. bond calculator */
function bondLab(st,ctl){
  let cpn=5,n=10,y=6,shock=100;
  function draw(){
    const c=cpn/100,yy=y/100,P0=E.bondPx(100,c,yy,n),d=E.dur(100,c,yy,n),cv=E.cvx(100,c,yy,n),dv=(E.bondPx(100,c,yy-.0001,n)-E.bondPx(100,c,yy+.0001,n))/2;
    const dy=shock/1e4,P1=E.bondPx(100,c,yy+dy,n),estD=P0*(1-d.mod*dy),estC=P0*(1-d.mod*dy+.5*cv*dy*dy);
    const cfs=U.range(n).map(t=>(t===n-1?100+cpn:cpn)),pvs=cfs.map((v,t)=>v/Math.pow(1+yy,t+1));
    let o=g.T(70,30,`Cash flows (light) and their present values (dark), per $100 face`,{cls:'b'});
    const mx=Math.max(...cfs);
    o+=g.bars(70,50,740,150,cfs,{c:'blue',fmt:false,gap:n>20?2:6,max:mx,dim:1})+g.bars(70,50,740,150,pvs,{c:'purple',fmt:false,gap:n>20?2:6,max:mx,base:false});
    const Pp=g.plot({x:70,y:260,w:440,h:170,xr:[Math.max(.001,yy-.04),yy+.04],yr:[Math.min(E.bondPx(100,c,yy+.04,n),estD,estC)*.97,Math.max(E.bondPx(100,c,Math.max(.001,yy-.04),n),estD)*1.02],nx:4,ny:3,title:'Price vs yield, with the duration line'});
    o+=Pp.svg+Pp.fn(v=>E.bondPx(100,c,v,n),'blue',{w:2.6})+Pp.fn(v=>P0*(1-d.mod*(v-yy)),'red',{w:1.6,cls:'dash'})+g.C(Pp.sx(yy),Pp.sy(P0),5,'blue')+g.C(Pp.sx(yy+dy),Pp.sy(P1),6,'orange',{cls:'big'})+g.yt(Pp,[Pp.yr[0],Pp.yr[1]],v=>'$'+v.toFixed(0))+g.xt(Pp,[Pp.xr[0],yy,Pp.xr[1]],v=>F.p(v,1));
    o+=g.table(550,260,[{t:`Yield ${shock>=0?'+':''}${shock}bp`,w:170,a:'l'},{t:'Price',w:90}],[{c:['actual','$'+P1.toFixed(2)],b:1},{c:['duration estimate','$'+estD.toFixed(2)]},{c:['+ convexity','$'+estC.toFixed(2)]},{c:['change',F.pp(P1/P0-1,2)],tone:P1>=P0?'green':'red'}],{rh:28});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Price</small><b>$${P0.toFixed(2)}</b></div><div><small>${P0>100.005?'Premium':P0<99.995?'Discount':'Par'}</small><b>${F.p(c/ (P0/100),2)} current yld</b></div><div><small>Mod. duration</small><b>${d.mod.toFixed(2)}</b></div><div><small>Convexity</small><b>${cv.toFixed(1)}</b></div><div><small>DV01 per $100</small><b>$${dv.toFixed(4)}</b></div><div><small>DV01 per $1M</small><b>$${F.n(dv*1e4,0)}</b></div>`;
  }
  ctl.innerHTML=`<h3>${icon('doc',15)} Bond calculator</h3><p>An annual-coupon bond with $100 face. Change the coupon, maturity and market yield, then shock the yield to compare the real price change with the duration and convexity estimates (lessons 3.6 and 13.1).</p>
    ${slider('bC','Coupon',0,10,.25,cpn,'0% = a zero-coupon bond.',v=>v+'%')}
    ${slider('bN','Years to maturity',1,30,1,n,'Longer bonds: more duration and convexity.',v=>v+'y')}
    ${slider('bY','Market yield (YTM)',.5,12,.25,y,'Above the coupon → discount; below → premium.',v=>v+'%')}
    ${slider('bS','Yield shock',-300,300,25,shock,'Instant parallel move in yield.',v=>(v>0?'+':'')+v+'bp')}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> a 30-year zero vs a 30-year 10% coupon bond, then a ±300bp shock to see where duration alone goes wrong.</p>`;
  bind('bC',v=>v+'%',v=>{cpn=v;draw()});bind('bN',v=>v+'y',v=>{n=v;draw()});bind('bY',v=>v+'%',v=>{y=v;draw()});bind('bS',v=>(v>0?'+':'')+v+'bp',v=>{shock=v;draw()});
  draw();
}
})();
