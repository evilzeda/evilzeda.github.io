/* Money Machine Lab: three hands-on simulations built on the same models as the lessons (js/kit.js).
   #/lab/cb     Be the central bank: steer a quarterly economy with the policy rate
   #/lab/bank   Run a bank: set rates and growth for Bank Nusa, survive recessions and runs
   #/lab/delev  Deleveraging mixer: blend austerity, defaults, redistribution and money printing
   #/lab/cycle  Long-cycle builder: change how much people borrow and see when rates hit zero */
(function(){'use strict';
const g=ML.g,U=ML.U,E=ML.EC,F=E.F,icon=ML.icon,esc=ML.esc;
const $=(s,r=document)=>r.querySelector(s);
let timer=null;
ML.labStop=()=>{if(timer){clearInterval(timer);timer=null}};

const TABS=[['cb','bank','Be the central bank'],['bank','lock','Run a bank'],['accel','trend','Financial accelerator'],['sell','dollar','Sell the loan?'],['curve','trend','Yield curve'],['delev','scale','Deleveraging mixer'],['cycle','repeat','Long-cycle builder']];
const svg=inner=>`<svg viewBox="0 0 ${g.VW} ${g.VH}" preserveAspectRatio="xMidYMid meet"><defs><pattern id="dotl" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" style="fill:var(--grid)"/></pattern></defs><rect x="0" y="0" width="${g.VW}" height="${g.VH}" fill="url(#dotl)"/><g class="sx">${inner}</g></svg>`;
const slider=(id,label,min,max,step,val,help,fmt)=>`<div class="sl"><label for="${id}">${esc(label)}<b id="${id}V">${fmt?fmt(val):val}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">${help?`<small>${help}</small>`:''}</div>`;

ML.lab=function(el,tab){
  ML.labStop();
  if(!TABS.find(t=>t[0]===tab))tab='cb';
  el.innerHTML=`<section class="card lhead"><div class="crumbs">Lab <span>/</span> hands-on simulations</div><h1>The Machine Lab</h1>
    <p class="sub">The same small models the lessons use, but now you pull the levers. Nothing here is a forecast of a real economy: it is a toy machine that behaves the way the lessons describe, so you can feel the trade-offs.</p>
    <div class="lab-tabs">${TABS.map(([id,ic,l])=>`<a href="#/lab/${id}" class="${id===tab?'on':''}">${icon(ic,14)}${l}</a>`).join('')}</div></section>
    <div class="lab-grid"><section class="card lab-stage" id="labStage"></section><section class="card lab-ctl" id="labCtl"></section></div>`;
  ({cb:cbLab,bank:bankLab,accel:accelLab,sell:sellLab,curve:curveLab,delev:delevLab,cycle:cycleLab})[tab]($('#labStage'),$('#labCtl'));
};

/* ================================================================== 1. be the central bank */
function cbLab(st,ctl){
  let s,hist,rate,auto,seed,rnd,events,running;
  const N=60;
  function reset(){s=E.cbInit();hist=[s];rate=.04;auto=false;seed=(Date.now()%9973)+1;rnd=U.rng(seed);events=[];running=false;draw();sync()}
  function shockNow(kind){
    const S={boom:{dshock:.014,txt:'Credit boom: lenders get excited'},bust:{dshock:-.022,txt:'Confidence crash: spending freezes'},oil:{sshock:.012,txt:'Oil price shock: prices jump'},house:{shock:.05,txt:'House prices soar, people borrow more'}}[kind];
    const {txt,...sh}=S;Object.assign(s,sh);events.push([s.q+1,txt]);
  }
  function tick(){
    if(s.q>=N){stop();return}
    if(!events.find(e=>e[0]===s.q+1)&&rnd()<.07){const ks=['boom','bust','oil','house'];shockNow(ks[Math.floor(rnd()*ks.length)])}
    if(auto)rate=Math.round(E.taylor(s)*400)/400;
    s=E.cbStep(s,rate);hist.push(s);draw();sync();
    if(s.q>=N)stop();
  }
  function play(){if(running)return;running=true;timer=setInterval(tick,550);sync()}
  function stop(){running=false;ML.labStop();sync()}
  function score(){const h=hist.slice(1);if(!h.length)return null;const pi=h.reduce((a,x)=>a+Math.abs(x.pi-.02),0)/h.length,gp=h.reduce((a,x)=>a+Math.abs(x.gap),0)/h.length;const m=(pi+gp)*100;return {pi,gp,m,grade:m<1?'A':m<1.6?'B':m<2.4?'C':m<3.5?'D':'F'}}
  function draw(){
    const w=360,h=150,xs=[0,N];
    const P1=g.plot({x:70,y:40,w:w,h:h,xr:xs,yr:[-.06,.06],nx:6,ny:4,title:'Output gap (spending vs capacity)'});
    const P2=g.plot({x:70,y:270,w:w,h:h,xr:xs,yr:[-.04,.12],nx:6,ny:4,title:'Inflation vs the 2% target'});
    const P3=g.plot({x:500,y:40,w:300,h:h,xr:xs,yr:[0,.12],nx:6,ny:4,title:'Policy rate (you)'});
    const P4=g.plot({x:500,y:270,w:300,h:h,xr:xs,yr:[0,.16],nx:6,ny:4,title:'Unemployment'});
    const pts=k=>hist.map(x=>[x.q,x[k]]);
    let o=P1.svg+P2.svg+P3.svg+P4.svg;
    o+=P1.line([[0,0],[N,0]],'gray',{cls:'dash thin'})+P1.clip(P1.line(pts('gap'),'blue',{w:2.6}));
    o+=g.R(P2.x,P2.sy(.03),P2.w,P2.sy(.01)-P2.sy(.03),{fill:'var(--green-bg)',op:.9})+P2.line([[0,.02],[N,.02]],'green',{cls:'dash thin'})+P2.clip(P2.line(pts('pi'),'red',{w:2.6}));
    o+=P3.clip(P3.line(pts('rate'),'orange',{w:2.6}))+P4.clip(P4.line(pts('u'),'purple',{w:2.6}));
    [[P1,-.06,.06,v=>F.p(v,0)],[P2,-.04,.12,v=>F.p(v,0)],[P3,0,.12,v=>F.p(v,0)],[P4,0,.16,v=>F.p(v,0)]].forEach(([P,a,b,f])=>{for(let i=0;i<=4;i++){const v=a+(b-a)*i/4;o+=g.T(P.x-6,P.sy(v)+3,f(v),{a:'end',cls:'m',size:9.5})}});
    [0,20,40,60].forEach(q=>{[P2,P4].forEach(P=>o+=g.T(P.sx(q),P.y+P.h+14,'Y'+(q/4),{a:'middle',cls:'m',size:9.5}))});
    events.forEach(([q,t])=>{[P1,P2,P3,P4].forEach(P=>o+=g.R(P.sx(q)-1,P.y,2,P.h,{fill:'var(--yellow)',op:.6}))});
    const L=hist[hist.length-1];
    o+=g.pill(P1.x+P1.w-50,P1.y+16,F.p(L.gap,1),'blue')+g.pill(P2.x+P2.w-50,P2.y+16,F.p(L.pi,1),'red')+g.pill(P3.x+P3.w-46,P3.y+16,F.p(rate,2),'orange')+g.pill(P4.x+P4.w-46,P4.y+16,F.p(L.u,1),'purple');
    o+=g.T(430,462,`Quarter ${s.q} of ${N}`+(s.q>=N?' · finished':''),{a:'middle',cls:'b'});
    st.innerHTML=svg(o);
  }
  function sync(){
    const sc=score();
    $('#rate').value=rate*100;$('#rateV').textContent=F.p(rate,2);$('#rate').disabled=auto;
    $('#playB').innerHTML=running?`${icon('timer',13)}Pause`:`${icon('play',13)}${s.q?'Resume':'Start'}`;
    $('#autoB').classList.toggle('on',auto);
    $('#kpi').innerHTML=`<div><small>Inflation</small><b>${F.p(s.pi,1)}</b></div><div><small>Output gap</small><b>${F.p(s.gap,1)}</b></div><div><small>Real rate (rate − expected inflation)</small><b>${F.p(rate-s.pe,1)}</b></div><div><small>Score so far</small><b>${sc?sc.grade:'—'}</b></div>`;
    $('#log').innerHTML=events.slice().reverse().map(([q,t])=>`<div>Q${q}: ${esc(t)}</div>`).join('')||'<div>No shocks yet. They arrive at random.</div>';
  }
  ctl.innerHTML=`<h3>${icon('bank',15)} You run the Central Bank of Nusa</h3>
    <p>Keep inflation near 2% and spending near capacity for 15 years (60 quarters). Raise the rate to cool a boom, cut it to fight a recession. Shocks hit at random. The economy reacts with a lag, just like the real one.</p>
    ${slider('rate','Policy rate',0,12,.25,4,'Higher rate → borrowing is more expensive → less credit → less spending → lower inflation, a few quarters later.',v=>F.p(v/100,2))}
    <div class="lab-btns"><button class="btn" id="playB"></button><button class="btn" id="stepB">${icon('arrow',13)}1 quarter</button><button class="btn" id="autoB" title="Let a Taylor rule set the rate">${icon('gear',13)}Autopilot</button><button class="btn" id="resetB">${icon('repeat',13)}Reset</button></div>
    <div class="lab-btns"><button class="btn" data-sh="boom">+ Credit boom</button><button class="btn" data-sh="bust">− Confidence crash</button><button class="btn" data-sh="oil">Oil shock</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <div class="lab-log" id="log"></div>
    <p><b>Try:</b> leave the rate fixed at 4% and hit “Credit boom”. Inflation keeps climbing, because rising inflation lowers the <i>real</i> rate and feeds more borrowing. Then switch on Autopilot (the Taylor rule from lesson 4.5) and compare.</p>`;
  $('#rate').oninput=e=>{rate=+e.target.value/100;$('#rateV').textContent=F.p(rate,2)};
  $('#playB').onclick=()=>running?stop():(s.q>=N?(reset(),play()):play());
  $('#stepB').onclick=()=>{stop();tick()};
  $('#autoB').onclick=()=>{auto=!auto;sync()};
  $('#resetB').onclick=()=>{stop();reset()};
  ctl.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{shockNow(b.dataset.sh);sync()});
  reset();
}


/* ================================================================== 1b. run a bank */
function bankLab(st,ctl){
  const p={rL:9,rD:3.5,g:7,lolr:true};let b,hist,events;
  const P=()=>({rL:p.rL/100,rD:p.rD/100,g:p.g/100,lolr:p.lolr});
  function reset(){b=E.bankInit();hist=[{y:0,...E.bankRatios(b),np:0}];events=[];draw()}
  function step(shock){if(b.failed||b.y>=12)return;b=E.bankStep(b,P(),shock);const r=E.bankRatios(b);hist.push({y:b.y,...r,np:b.np});b.log.forEach(t=>events.push([b.y,t]));if(!b.failed)events.push([b.y,`Profit ${F.d(b.np,1)}M · capital ${F.p(r.cet1,1)}`]);draw()}
  function draw(){
    const r=E.bankRatios(b);
    const P1=g.plot({x:480,y:40,w:320,h:160,xr:[0,12],yr:[0,.2],nx:6,ny:4,title:'Capital ratio (CET1 ÷ RWA)'});
    const P2=g.plot({x:480,y:270,w:320,h:150,xr:[0,12],yr:[-.3,.3],nx:6,ny:4,title:'Return on equity'});
    let o=P1.svg+P2.svg+P1.line([[0,.045],[12,.045]],'red',{cls:'dash'})+P1.line([[0,.07],[12,.07]],'orange',{cls:'dash thin'})+P1.line(hist.map(h=>[h.y,h.cet1]),'green',{w:2.8})+P1.pts(hist.map(h=>({x:h.y,y:U.clamp(h.cet1,0,.2),c:'green'})),3);
    o+=P2.line([[0,0],[12,0]],'gray',{cls:'dash thin'})+P2.clip(P2.line(hist.slice(1).map(h=>[h.y,h.roe]),'blue',{w:2.8}));
    [0,.05,.1,.15,.2].forEach(v=>o+=g.T(P1.x-6,P1.sy(v)+3,F.p(v,0),{a:'end',cls:'m',size:9.5}));[-.3,-.15,0,.15,.3].forEach(v=>o+=g.T(P2.x-6,P2.sy(v)+3,F.p(v,0),{a:'end',cls:'m',size:9.5}));
    [0,4,8,12].forEach(y=>o+=g.T(P2.sx(y),P2.y+P2.h+14,'yr '+y,{a:'middle',cls:'m',size:9.5}));
    o+=g.T(P1.x+4,P1.sy(.045)-5,'4.5% minimum',{cls:'m',c:'red',size:9.5});
    const tot=Math.max(r.A,b.D+b.B+Math.max(0,b.K)),sc=v=>Math.max(0,v)/tot*330;
    o+=g.T(210,40,`Bank Nusa · year ${b.y}`,{a:'middle',cls:'b'});
    let y=70;[['Reserves',b.R,'blue'],['Bonds',b.S,'purple'],['Loans',b.L,'green'],['Other',b.O,'gray']].forEach(([l,v,c])=>{const h=sc(v);o+=g.R(60,y,120,h,{fill:`color-mix(in srgb,var(--${c}) 35%,var(--mixbase))`,stroke:'var(--edge)',sw:1.2});if(h>14)o+=g.T(120,y+h/2+4,`${l} ${F.n(v)}`,{a:'middle',cls:'b',size:10});y+=h});
    y=70;[['Deposits',b.D,'orange'],['Borrowed',b.B,'pink'],['Equity',b.K,'red']].forEach(([l,v,c])=>{const h=sc(v);o+=g.R(240,y,120,h,{fill:`color-mix(in srgb,var(--${c}) 35%,var(--mixbase))`,stroke:'var(--edge)',sw:1.2});if(h>14)o+=g.T(300,y+h/2+4,`${l} ${F.n(v)}`,{a:'middle',cls:'b',size:10});y+=h});
    o+=g.T(120,420,'assets',{a:'middle',cls:'m'})+g.T(300,420,'liabilities + equity',{a:'middle',cls:'m'});
    if(b.failed)o+=g.pill(210,250,b.failed==='illiquid'?'FAILED: out of cash':'FAILED: out of capital','red');
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Capital ratio</small><b>${F.p(r.cet1,1)}</b></div><div><small>Net interest margin</small><b>${b.y?F.p(r.nim,2):'—'}</b></div><div><small>Profit (last yr)</small><b>${b.y?F.d(b.np,1)+'M':'—'}</b></div><div><small>Liquid assets ÷ stressed outflows</small><b>${r.liq.toFixed(2)}×</b></div>`;
    $('#log').innerHTML=events.slice().reverse().map(([y,t])=>`<div>Yr ${y}: ${esc(t)}</div>`).join('')||'<div>Press “Next year” to start.</div>';
    ctl.querySelectorAll('[data-act]').forEach(x=>x.disabled=!!b.failed||b.y>=12);
  }
  const defs=[['rL','Loan rate',5,15,.25,'What borrowers pay. Higher → more income, but riskier borrowers and fewer of them.'],['rD','Deposit rate',0,8,.25,'What you pay savers. Below what rivals pay (≈ policy rate − 2.5%) and deposits leak away.'],['g','Loan growth per year',0,30,1,'Above ~12% you start lending to weaker borrowers: losses rise later.']];
  ctl.innerHTML=`<h3>${icon('lock',15)} Run Bank Nusa</h3><p>You manage a $1 billion bank for up to 12 years. The policy rate is 6%. Earn a good return for shareholders without breaking the 4.5% capital minimum or running out of cash.</p>
    ${defs.map(([k,l,a,bb,s2,h])=>slider('k_'+k,l,a,bb,s2,p[k],h,v=>v+'%')).join('')}
    <label style="display:flex;gap:8px;align-items:center;font-size:12px;font-weight:600"><input type="checkbox" id="k_lolr" checked> Central bank lends in a panic (lender of last resort)</label>
    <div class="lab-btns"><button class="btn" data-act="1" id="nextB">${icon('arrow',13)}Next year</button><button class="btn" id="resetB">${icon('repeat',13)}Reset</button></div>
    <div class="lab-btns"><button class="btn" data-act="1" data-sh="recession">Recession</button><button class="btn" data-act="1" data-sh="run">Bank run</button><button class="btn" data-act="1" data-sh="rates">Rates spike</button></div>
    <div class="lab-kpis" id="kpi"></div><div class="lab-log" id="log"></div>
    <p><b>Try:</b> set loan growth to 25% and press Next year a few times. Then reset, untick the lender of last resort and trigger a bank run.</p>`;
  defs.forEach(([k])=>$('#k_'+k).oninput=e=>{p[k]=+e.target.value;$('#k_'+k+'V').textContent=p[k]+'%'});
  $('#k_lolr').onchange=e=>{p.lolr=e.target.checked};
  $('#nextB').onclick=()=>step(null);$('#resetB').onclick=reset;
  ctl.querySelectorAll('[data-sh]').forEach(x=>x.onclick=()=>step(x.dataset.sh));
  reset();
}


/* ================================================================== 1c. financial accelerator */
function accelLab(st,ctl){
  const p={nu:10,shock:'rate',size:1,cp:0,phi:10,loss:2,bcp:0};
  function draw(){
    const on=E.accel({nu:p.nu/100,shock:p.shock,size:p.size,cp:p.cp/100}),off=E.accel({nu:0,shock:p.shock,size:p.size});
    const neg=p.shock==='networth',yr=neg?[-1,.2]:[0,1],ir=neg?[-3,.5]:[0,3];
    const P1=g.plot({x:70,y:40,w:330,h:150,xr:[0,16],yr,nx:4,ny:4,title:'Output (%)'}),P2=g.plot({x:70,y:265,w:330,h:150,xr:[0,16],yr:ir,nx:4,ny:4,title:'Investment (%)'});
    let o=P1.svg+P2.svg;
    [[off,'gray','dash'],[on,'green','']].forEach(([S,c,cls])=>{o+=P1.clip(P1.line(S.map(x=>[x.t,x.y]),c,{w:2.6,cls}))+P2.clip(P2.line(S.map(x=>[x.t,x.inv]),c,{w:2.6,cls}))});
    o+=g.T(P1.x+P1.w-4,P1.y+14,'— with frictions',{a:'end',cls:'b',c:'green',size:10})+g.T(P1.x+P1.w-4,P1.y+28,'- - without',{a:'end',cls:'b',c:'gray',size:10});
    [[P1,yr],[P2,ir]].forEach(([P,r])=>{for(let i=0;i<=4;i++){const v=r[0]+(r[1]-r[0])*i/4;o+=g.T(P.x-6,P.sy(v)+3,v.toFixed(1),{a:'end',cls:'m',size:9.5})}});[0,4,8,12,16].forEach(q=>o+=g.T(P2.sx(q),P2.y+P2.h+14,'Q'+q,{a:'middle',cls:'m',size:9.5}));
    const S=E.bankSpiral({phi:p.phi,loss:p.loss/100,cp:p.bcp/100});
    const P3=g.plot({x:500,y:40,w:300,h:150,xr:[0,8],yr:[0,1.05],nx:4,ny:4,title:'Bank capital after a loss'}),P4=g.plot({x:500,y:265,w:300,h:150,xr:[0,8],yr:[0,p.phi*1.1],nx:4,ny:4,title:'Credit to the economy'});
    o+=P3.svg+P4.svg+P3.line(S.map(r=>[r.r,r.N]),'red',{w:2.6})+P4.line(S.map(r=>[r.r,r.credit]),'blue',{w:2.6});
    [0,.5,1].forEach(v=>o+=g.T(P3.x-6,P3.sy(v)+3,v.toFixed(1),{a:'end',cls:'m',size:9.5}));[0,p.phi/2,p.phi].forEach(v=>o+=g.T(P4.x-6,P4.sy(v)+3,v.toFixed(0),{a:'end',cls:'m',size:9.5}));[0,4,8].forEach(q=>o+=g.T(P4.sx(q),P4.y+P4.h+14,'round '+q,{a:'middle',cls:'m',size:9.5}));
    const last=S[S.length-1];if(last.N<=.001)o+=g.pill(650,120,'banking system wiped out','red');
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Output on impact</small><b>${on[0].y.toFixed(2)}% vs ${off[0].y.toFixed(2)}%</b></div><div><small>Amplification</small><b>${Math.abs(off[0].y)>1e-6?(on[0].y/off[0].y).toFixed(1)+'×':'∞ (no effect without)'}</b></div><div><small>Bank capital left</small><b>${F.p(last.N,0)}</b></div><div><small>Credit lost</small><b>${F.p(1-last.credit/p.phi,0)}</b></div>`;
  }
  const L=[['nu','Accelerator strength (premium sensitivity ν)',0,20,1,v=>(v/100).toFixed(2),'0 = no financial frictions (borrowers’ net worth doesn’t matter).'],['size','Shock size',.5,3,.5,v=>v+'×','1× = a 25 bp rate cut, or a 2% hit to borrowers’ net worth.'],['cp','Credit policy (dampens the premium)',0,80,10,v=>v+'%','Central bank lends directly, so spreads move less (Gertler–Karadi).'],['phi','Bank leverage limit φ',4,20,1,v=>v+'×','Assets ≤ φ × bank capital (Gertler–Kiyotaki).'],['loss','Initial bank loss',.5,6,.5,v=>v+'% of assets',''],['bcp','Central bank buys fire-sold assets',0,90,10,v=>v+'%','']];
  ctl.innerHTML=`<h3>${icon('trend',15)} Financial accelerator</h3><p>Left: a BGG-style economy hit by a shock, with and without financial frictions. Right: a Gertler–Kiyotaki banking sector hit by a loss. Toy models, research mechanisms.</p>
    <div class="lab-btns"><button class="btn" data-s="rate">Rate cut</button><button class="btn" data-s="networth">Hit to net worth</button></div>
    ${L.map(([k,l,a,b2,s2,f,h])=>slider('a_'+k,l,a,b2,s2,p[k],h,f)).join('')}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> pick “Hit to net worth”, then set the accelerator to 0: the shock disappears. Then push bank leverage to 20× with a 3% loss and watch the spiral.</p>`;
  const sync=()=>ctl.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===p.shock));
  ctl.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{p.shock=b.dataset.s;sync();draw()});
  L.forEach(([k,,,,,f])=>$('#a_'+k).oninput=e=>{p[k]=+e.target.value;$('#a_'+k+'V').textContent=f(p[k]);draw()});
  sync();draw();
}

/* ================================================================== sell the loan? (data-center case study, lesson 9.9) */
function sellLab(st,ctl){
  const p={delay:2,h:3,rec:60,y:10,face:300,cap:12};
  const ls=(o)=>E.loanSale(Object.assign({delay:p.delay,h:p.h/100,rec:p.rec/100,y:p.y/100},o)).price;
  function draw(){
    const px=ls({}),hold=ls({y:.075}),P1=g.plot({x:70,y:40,w:330,h:330,xr:[0,3],yr:[60,105],nx:6,ny:9,title:'Price vs delay (cents per $1)'}),P2=g.plot({x:480,y:40,w:330,h:330,xr:[0,10],yr:[60,105],nx:5,ny:9,title:'Price vs yearly failure risk'});
    let o=P1.svg+P2.svg;
    [[P1,U.range(31).map(i=>[i/10,ls({delay:i/10})]),[p.delay,px]],[P2,U.range(41).map(i=>[i/4,ls({h:i/400})]),[p.h,px]]].forEach(([P,pts,dot])=>{
      o+=P.line([[0,100],[P===P1?3:10,100]],'gray',{cls:'dash thin'})+P.line([[0,90],[P===P1?3:10,90]],'green',{cls:'dash thin'})+P.line([[0,85],[P===P1?3:10,85]],'red',{cls:'dash thin'})+P.clip(P.line(pts,'blue',{w:3}))+P.pts([{x:dot[0],y:U.clamp(dot[1],60,105),c:'orange'}],7);
      for(let v=60;v<=105;v+=10)o+=g.T(P.x-6,P.sy(v)+3,v,{a:'end',cls:'m',size:9.5});});
    [0,1,2,3].forEach(d=>o+=g.T(P1.sx(d),P1.y+P1.h+14,d+' yr',{a:'middle',cls:'m',size:9.5}));[0,2,4,6,8,10].forEach(h=>o+=g.T(P2.sx(h),P2.y+P2.h+14,h+'%',{a:'middle',cls:'m',size:9.5}));
    o+=g.T(P1.sx(3)-4,P1.sy(90)-5,'90: SocGen’s loans',{a:'end',cls:'b',c:'green',size:10})+g.T(P1.sx(3)-4,P1.sy(85)+14,'85: HSBC’s Jupiter slice',{a:'end',cls:'b',c:'red',size:10});
    st.innerHTML=svg(o);
    const cash=p.face*px/100,loss=p.face-cash,capF=p.face*p.cap/100;
    $('#kpi').innerHTML=`<div><small>Market price</small><b>${px.toFixed(1)}¢</b></div><div><small>Cash for $${p.face}M</small><b>$${cash.toFixed(0)}M</b></div><div><small>Loss vs face</small><b>${loss>=0?'−':'+'}$${Math.abs(loss).toFixed(0)}M</b></div><div><small>Capital freed</small><b>$${capF.toFixed(0)}M</b></div><div><small>Value if held (bank’s 7.5%)</small><b>${hold.toFixed(1)}¢</b></div><div><small>Paid to get out</small><b>${(hold-px).toFixed(1)}¢</b></div>`;
  }
  const L=[['delay','Construction delay',0,3,.25,v=>v+' yr','Rent (and repayment) starts this much later.'],['h','Yearly risk the project fails',0,10,.5,v=>v+'%','Chance per year the campus is never finished or rented.'],['rec','Recovery if it fails',30,90,5,v=>v+'%','What lenders get back from land, buildings and equipment.'],['y','Yield buyers demand',7,14,.5,v=>v+'%','The loan pays 7.5%. Buyers of a hard-to-judge loan want more.'],['face','Slice sold',25,500,25,v=>'$'+v+'M',''],['cap','Capital held per $ of loan',4,20,1,v=>v+'%','Equity the bank must keep against the loan (lesson 9.5).']];
  ctl.innerHTML=`<h3>${icon('dollar',15)} Sell the loan?</h3><p>A 3-year, 7.5% construction loan for an AI data center. Its market price is the cash buyers expect, discounted at the yield they demand. Toy model based on the November 2026 sales (lesson 9.9).</p>
    <div class="lab-btns"><button class="btn" data-p="ok">On schedule</button><button class="btn" data-p="fm">After force majeure</button></div>
    ${L.map(([k,l,a,b2,s2,f,h])=>slider('s_'+k,l,a,b2,s2,p[k],h,f)).join('')}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> “On schedule” prices above 90 like SocGen’s loans. Switch to “After force majeure” and the price falls to the mid-80s. Then set the yield buyers demand to 7.5%: most of the discount disappears. That gap is the price of getting out <i>now</i>, not the expected loss.</p>`;
  const PRE={ok:{delay:0,h:2,rec:60,y:9},fm:{delay:2,h:3,rec:60,y:10}};
  const setAll=()=>L.forEach(([k,,,,,f])=>{$('#s_'+k).value=p[k];$('#s_'+k+'V').textContent=f(p[k])});
  ctl.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{Object.assign(p,PRE[b.dataset.p]);setAll();draw()});
  L.forEach(([k,,,,,f])=>$('#s_'+k).oninput=e=>{p[k]=+e.target.value;$('#s_'+k+'V').textContent=f(p[k]);draw()});
  draw();
}

/* ================================================================== yield curve (Module 13) */
function curveLab(st,ctl){
  const B={b0:5.55,b1:-0.65,b2:-1.5,tau:4},p=Object.assign({},B);
  const PRE={dec:{b0:5.55,b1:-0.65,b2:-1.5},bullst:{b0:5.55,b1:-1.4,b2:-1.5},bearst:{b0:6.05,b1:-1.15,b2:-1.5},bullfl:{b0:5.05,b1:-0.15,b2:-1.5},bearfl:{b0:5.4,b1:0.1,b2:-1.5},par:{b0:6.55,b1:-0.65,b2:-1.5},inv:{b0:4.6,b1:1.0,b2:-1.0}};
  const T=[2,5,10,30];
  function draw(){
    const cur=U.range(60).map(i=>{const t=.25+i*.5;return [t,E.ns(t,p)]}),base=U.range(60).map(i=>{const t=.25+i*.5;return [t,E.ns(t,B)]}),fw=U.range(60).map(i=>{const t=.25+i*.5;return [t,E.nsFwd(t,p)]});
    const all=cur.concat(fw).concat(base).map(d=>d[1]),lo=Math.floor(Math.min(...all)*2)/2-.25,hi=Math.ceil(Math.max(...all)*2)/2+.25;
    const P1=g.plot({x:70,y:40,w:430,h:330,xr:[0,30],yr:[lo,hi],nx:6,ny:6,title:'Yield curve (%) — grey: Dec 2026'}),P2=g.plot({x:580,y:40,w:260,h:330,xr:[0,4],yr:[-1.5,1.5],nx:4,ny:6,title:'Change vs Dec 2026 (pts)'});
    let o=P1.svg+P2.svg+P1.line(base,'gray',{w:2,cls:'dash'})+P1.clip(P1.line(fw,'orange',{w:2,cls:'dash'}))+P1.line(cur,'blue',{w:3});
    for(let i=0;i<=6;i++){const v=lo+(hi-lo)*i/6;o+=g.T(P1.x-6,P1.sy(v)+3,v.toFixed(2),{a:'end',cls:'m',size:9.5})}
    [0,5,10,15,20,25,30].forEach(x=>o+=g.T(P1.sx(x),P1.y+P1.h+14,x+'y',{a:'middle',cls:'m',size:9.5}));
    o+=g.T(P1.sx(29),P1.sy(lo)-28,'— curve',{a:'end',cls:'b',c:'blue',size:10})+g.T(P1.sx(29),P1.sy(lo)-12,'– – forwards',{a:'end',cls:'b',c:'orange',size:10});
    o+=P2.line([[0,0],[4,0]],'gray',{cls:'thin'});
    T.forEach((t,i)=>{const d=U.clamp(E.ns(t,p)-E.ns(t,B),-1.5,1.5),x0=P2.sx(i+.2),x1=P2.sx(i+.8),y0=P2.sy(Math.max(d,0)),y1=P2.sy(Math.min(d,0));
      o+=g.R(x0,y0,x1-x0,Math.max(1,y1-y0),{rx:3,fill:d>=0?'var(--red)':'var(--green)',stroke:'var(--edge)',sw:1})+g.T((x0+x1)/2,P2.y+P2.h+14,t+'y',{a:'middle',cls:'m',size:9.5})+g.T((x0+x1)/2,d>=0?y0-5:y1+13,(d>=0?'+':'')+d.toFixed(2),{a:'middle',cls:'m',size:9.5});});
    [-1.5,-1,-.5,0,.5,1,1.5].forEach(v=>o+=g.T(P2.x-6,P2.sy(v)+3,v,{a:'end',cls:'m',size:9.5}));
    st.innerHTML=svg(o);
    const y2=E.ns(2,p),y10=E.ns(10,p),b2=E.ns(2,B),b10=E.ns(10,B),s=(y10-y2)*100,ds=s-(b10-b2)*100;
    const bs=E.bondStats(4.5,b10,10),act=(E.bondStats(4.5,y10,10).P/bs.P-1)*100,est=-bs.mod*(y10-b10);
    const d2=E.bondStats(4.5,b2,2).dv01*1e5,pnl=ds*d2;
    $('#kpi').innerHTML=`<div><small>2y / 10y</small><b>${y2.toFixed(2)}% / ${y10.toFixed(2)}%</b></div><div><small>2s10s</small><b>${s>=0?'+':''}${s.toFixed(0)} bp</b></div><div><small>5y5y forward</small><b>${E.fwdRate(5,10,p).toFixed(2)}%</b></div><div><small>10y swap rate</small><b>${E.swapRate(10,p).toFixed(2)}%</b></div><div><small>10y bond price</small><b>${act>=0?'+':''}${act.toFixed(2)}%</b></div><div><small>…duration says</small><b>${est>=0?'+':''}${est.toFixed(2)}%</b></div><div><small>Steepener P&L ($10M 2y, DV01-neutral)</small><b>${pnl>=0?'+':'−'}$${Math.abs(pnl).toLocaleString('en-US',{maximumFractionDigits:0})}</b></div>`;
  }
  const L=[['b0','Long-end level',4,7.5,.05,v=>v.toFixed(2)+'%','Where the curve flattens out far in the future.'],['b1','Short end vs long end',-2.5,2,.05,v=>(v>=0?'+':'')+v.toFixed(2),'Negative = short rates below long (normal). Positive = inverted.'],['b2','Belly (2–10 years)',-3,2,.05,v=>(v>=0?'+':'')+v.toFixed(2),'Negative = dip in the middle; positive = hump.']];
  ctl.innerHTML=`<h3>${icon('trend',15)} Yield curve</h3><p>A Nelson–Siegel curve fitted to mid-December 2026 US Treasury yields (grey). Twist it and watch forward rates, a 10-year bond and a 2s10s steepener trade respond (Module 13).</p>
    <div class="lab-btns"><button class="btn" data-p="dec">Dec 2026</button><button class="btn" data-p="bullst">Bull steepener</button><button class="btn" data-p="bearst">Bear steepener</button><button class="btn" data-p="bullfl">Bull flattener</button><button class="btn" data-p="bearfl">Bear flattener</button><button class="btn" data-p="par">All +1 pt</button><button class="btn" data-p="inv">Inverted</button></div>
    ${L.map(([k,l,a,b2,s2,f,h])=>slider('s_'+k,l,a,b2,s2,p[k],h,f)).join('')}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> “All +1 pt”: the 10-year bond falls about 7.5%, a bit less than duration says (convexity), but the steepener makes almost nothing. “Bear steepener” and “Bull steepener” both make it money; the flatteners lose.</p>`;
  const setAll=()=>L.forEach(([k,,,,,f])=>{$('#s_'+k).value=p[k];$('#s_'+k+'V').textContent=f(p[k])});
  ctl.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{Object.assign(p,PRE[b.dataset.p]);setAll();draw()});
  L.forEach(([k,,,,,f])=>$('#s_'+k).oninput=e=>{p[k]=+e.target.value;$('#s_'+k+'V').textContent=f(p[k]);draw()});
  draw();
}

/* ================================================================== 2. deleveraging mixer */
function delevLab(st,ctl){
  const m=Object.assign({},E.MIX.nothing);
  function draw(){
    const R=E.delev(m),rows=R.rows,yr=[0,12];
    const P1=g.plot({x:70,y:40,w:350,h:160,xr:yr,yr:[0,6],nx:6,ny:6,title:'Private debt ÷ income'});
    const P2=g.plot({x:500,y:40,w:300,h:160,xr:yr,yr:[-.06,.18],nx:6,ny:4,title:'Inflation'});
    const P3=g.plot({x:70,y:275,w:350,h:150,xr:yr,yr:[-.12,.08],nx:6,ny:4,title:'Real growth'});
    const P4=g.plot({x:500,y:275,w:300,h:150,xr:yr,yr:[0,.2],nx:6,ny:4,title:'Unemployment'});
    let o=P1.svg+P2.svg+P3.svg+P4.svg;
    const ln=(P,k,c)=>P.clip(P.line(rows.map(r=>[r.y,r[k]]),c,{w:2.8}))+P.pts(rows.map(r=>({x:r.y,y:U.clamp(r[k],P.yr[0],P.yr[1]),c})),3);
    o+=P1.line([[0,3],[12,3]],'gray',{cls:'dash thin'})+ln(P1,'d','blue');
    o+=g.R(P2.x,P2.sy(.04),P2.w,P2.sy(0)-P2.sy(.04),{fill:'var(--green-bg)',op:.9})+P2.line([[0,0],[12,0]],'gray',{cls:'dash thin'})+ln(P2,'infl','red');
    o+=P3.line([[0,0],[12,0]],'gray',{cls:'dash thin'})+ln(P3,'real','green')+ln(P4,'u','purple');
    [[P1,0,6,v=>(v*100).toFixed(0)+'%',6],[P2,-.06,.18,v=>F.p(v,0),4],[P3,-.12,.08,v=>F.p(v,0),4],[P4,0,.2,v=>F.p(v,0),4]].forEach(([P,a,b,f,n])=>{for(let i=0;i<=n;i++){const v=a+(b-a)*i/n;o+=g.T(P.x-6,P.sy(v)+3,f(v),{a:'end',cls:'m',size:9.5})}});
    [0,4,8,12].forEach(y=>[P3,P4].forEach(P=>o+=g.T(P.sx(y),P.y+P.h+14,'year '+y,{a:'middle',cls:'m',size:9.5})));
    o+=g.pill(P1.x+P1.w-60,P1.y+18,(R.last.d*100).toFixed(0)+'% at year 12','blue');
    st.innerHTML=svg(o);
    const V={beautiful:['Beautiful deleveraging','Debt burdens fall, inflation stays tame and growth comes back. The deflationary levers and the inflationary levers balance.'],painful:['Better, but painful','Moving in the right direction, but either debt is still too high or unemployment got too high on the way.'],deflationary:['Ugly: deflationary','Too much belt-tightening or default and not enough money. Incomes fall faster than debt, so the burden gets worse (think 1930–32).'],inflationary:['Ugly: inflationary','Too much printing. Debt melts away, but so does the currency (think Weimar Germany 1922–23).']}[R.verdict];
    $('#verdict').className='verdict v-'+R.verdict;$('#verdict').innerHTML=`<b>${V[0]}</b>${V[1]}`;
    $('#kpi').innerHTML=`<div><small>Debt ÷ income</small><b>300% → ${(R.last.d*100).toFixed(0)}%</b></div><div><small>Peak inflation</small><b>${F.p(R.mx,1)}</b></div><div><small>Real income after 12 yrs</small><b>${F.pp(R.cumReal,0)}</b></div><div><small>Peak unemployment</small><b>${F.p(R.peakU,0)}</b></div>`;
  }
  const defs=[['cut','Spending cuts (austerity)',0,6,.5,'% of income a year cut to repay debt. Deflationary.'],['write','Defaults & restructuring',0,8,.5,'% of debt written down each year. Deflationary.'],['transfer','Government spending & redistribution',0,8,.5,'Deficit spending, unemployment aid, stimulus, funded by taxing the rich and borrowing. Supports incomes.'],['print','Money printing (bond buying)',0,20,1,'Central bank buys bonds with new money. Inflationary; replaces disappearing credit.']];
  ctl.innerHTML=`<h3>${icon('scale',15)} Deleveraging mixer</h3><p>Nusa’s private debt is 300% of income, rates are already 0% and credit is shrinking. Choose how to bring the burden down over 12 years.</p>
    ${defs.map(([k,l,a,b,s,h])=>slider('m_'+k,l,a,b,s,m[k],h,v=>v+'%')).join('')}
    <div class="lab-btns">${Object.entries(E.MIX).map(([k,v])=>`<button class="btn" data-mix="${k}">${esc(v.label)}</button>`).join('')}</div>
    <div class="verdict" id="verdict"></div><div class="lab-kpis" id="kpi"></div>`;
  const set=()=>{defs.forEach(([k])=>{$('#m_'+k).value=m[k];$('#m_'+k+'V').textContent=m[k]+'%'});draw()};
  defs.forEach(([k])=>$('#m_'+k).oninput=e=>{m[k]=+e.target.value;$('#m_'+k+'V').textContent=m[k]+'%';draw()});
  ctl.querySelectorAll('[data-mix]').forEach(b=>b.onclick=()=>{Object.assign(m,E.MIX[b.dataset.mix]);set()});
  set();
}

/* ================================================================== 3. long-cycle builder */
function cycleLab(st,ctl){
  const p={dUp:5.2,dDn:4,tol:10.5,cut:3.5};
  function draw(){
    const M=E.machine({dUp:p.dUp/100,dDn:p.dDn/100,tol:p.tol/100,cut:p.cut/100,years:160}),Y=M.yrs,end=Y[Y.length-1].t;
    const xr=[0,Math.max(60,Math.ceil(end/10)*10)];
    const P1=g.plot({x:70,y:40,w:730,h:175,xr,yr:[0,4],nx:xr[1]/10,ny:4,title:'Debt ÷ income: each boom adds more than each recession removes'});
    const P2=g.plot({x:70,y:270,w:730,h:150,xr,yr:[0,.16],nx:xr[1]/10,ny:4,title:'Interest rate: each peak is lower, until there is no room left to cut'});
    let o=P1.svg+P2.svg;
    const dl=Y.find(y=>y.phase==='deleveraging');
    if(dl){o+=g.band(P1,dl.t,end,'red','deleveraging',{ly:P1.h-8})+g.band(P2,dl.t,end,'red','')}
    let segs=[],cur=null;Y.forEach(y=>{if(y.phase==='recession'){if(!cur){cur=[y.t,y.t];segs.push(cur)}cur[1]=y.t+.25}else cur=null});
    segs.forEach(([a,b])=>{o+=g.R(P1.sx(a),P1.y,P1.sx(b)-P1.sx(a),P1.h,{fill:'var(--gray-bg)',op:.9})+g.R(P2.sx(a),P2.y,P2.sx(b)-P2.sx(a),P2.h,{fill:'var(--gray-bg)',op:.9})});
    o+=P1.line(Y.map(y=>[y.t,y.d]),'blue',{w:2.8})+P2.line(Y.map(y=>[y.t,y.rate]),'orange',{w:2.6});
    [0,1,2,3,4].forEach(v=>o+=g.T(P1.x-6,P1.sy(v)+3,v*100+'%',{a:'end',cls:'m',size:9.5}));
    [0,.04,.08,.12,.16].forEach(v=>o+=g.T(P2.x-6,P2.sy(v)+3,F.p(v,0),{a:'end',cls:'m',size:9.5}));
    for(let t=0;t<=xr[1];t+=10)o+=g.T(P2.sx(t),P2.y+P2.h+14,'yr '+t,{a:'middle',cls:'m',size:9.5});
    if(M.peakIdx!=null)o+=g.pill(P1.sx(M.peakT),P1.sy(M.peakD)-16,`debt peak: year ${M.peakT}`,'red');
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=`<div><small>Short cycles before the peak</small><b>${M.peakIdx==null?'none yet':M.peakIdx}</b></div><div><small>Year rates hit 0%</small><b>${M.peakIdx==null?'—':M.peakT}</b></div><div><small>Debt ÷ income at peak</small><b>${(M.peakD*100).toFixed(0)}%</b></div><div><small>First rate peak</small><b>${F.p(Math.max(...M.yrs.filter(y=>y.n===0).map(y=>y.rate)),1)}</b></div>`;
  }
  const defs=[['dUp','Borrowing in each boom',2,9,.2,'How fast debt grows relative to income each boom year.'],['dDn','Paying down in each recession',0,9,.2,'How much of it gets repaid in a recession year.'],['tol','Debt-service ceiling',6,16,.5,'Most of their income people will spend servicing debt. Lenders loosen this when memories fade.'],['cut','Rate cut needed to end a recession',1,6,.25,'How many points the central bank must cut to restart borrowing.']];
  ctl.innerHTML=`<h3>${icon('repeat',15)} Long-cycle builder</h3><p>Each 7-year short cycle is a 5-year boom and a 2-year recession. Change the habits of borrowers, lenders and the central bank and see how long it takes to reach the long-term debt peak.</p>
    ${defs.map(([k,l,a,b,s,h])=>slider('c_'+k,l,a,b,s,p[k],h,v=>v+'%')).join('')}
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> set “Paying down” equal to “Borrowing” × 5 ÷ 2 (so a recession undoes a boom). The ratchet disappears and there is no long-term debt cycle. That is Dalio’s first rule of thumb: don’t let debt rise faster than income.</p>`;
  defs.forEach(([k])=>$('#c_'+k).oninput=e=>{p[k]=+e.target.value;$('#c_'+k+'V').textContent=p[k]+'%';draw()});
  draw();
}
})();
