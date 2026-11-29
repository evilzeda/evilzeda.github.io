/* 06 · Valuation Toolkit: NPV & capital budgeting, equity-side DCFs, APV, SOTP, asset-based, revenue multiples, real options */
(function(){const U=ML.U,CF=ML.CF,F=CF.F,C=CF.S,o=C.o;
const M=v=>F.n(v,1),M0=v=>F.n(v,0),perSh=ML.perSh,$=v=>'$'+v.toFixed(2);
const npv=(r,cf)=>cf.reduce((a,c,t)=>a+c/Math.pow(1+r,t),0);
const irr=cf=>{let lo=-.9,hi=3;for(let i=0;i<100;i++){const m=(lo+hi)/2;if(npv(m,cf)>0)lo=m;else hi=m}return (lo+hi)/2};
const W=C.wacc,KE=C.ke,G=C.tg,ys=C.yrs.slice(1);
/* pos/neg cash-flow bars with optional PV overlay. cf[0] is year 0 */
function cfBars(g,x,y,w,h,cf,o2={}){
  const n=cf.length,gap=o2.gap||10,bw=(w-gap*(n-1))/n,pm=Math.max(0,...cf),nm=Math.max(0,...cf.map(v=>-v)),sc=(h-28)/((pm+nm)||1),z=y+14+pm*sc;let s=`<line x1="${x}" y1="${z}" x2="${x+w}" y2="${z}" style="stroke:var(--edge);stroke-width:1.3"/>`;
  cf.forEach((v,i)=>{const bx=x+i*(bw+gap),bh=Math.abs(v)*sc,hot=o2.hi===i;
    s+=g.R(bx,v>=0?z-bh:z,bw,bh,{fill:`color-mix(in srgb,var(--${v>=0?(o2.c||'blue'):'red'}) ${o2.pv?25:50}%,var(--mixbase))`,stroke:'var(--edge)',sw:hot?2.2:1.2,dash:o2.pv&&i?'4 3':null});
    if(o2.pv&&i){const p=o2.pv[i],ph=Math.abs(p)*sc;s+=g.R(bx+bw*.18,p>=0?z-ph:z,bw*.64,ph,{fill:'color-mix(in srgb,var(--green) 60%,var(--mixbase))',stroke:'var(--edge)',sw:1.2})}
    s+=g.T(bx+bw/2,v>=0?z-bh-6:z+bh+14,F.n(v,0),{a:'middle',cls:'b'})+g.T(bx+bw/2,y+h+18,o2.labels?o2.labels[i]:'Y'+i,{a:'middle',cls:'m'})});
  return s;
}

/* ======================================================= NPV */
const PA=[-120,18,22,26,26,26,26,26,26],PB=[-60,30,25,15,8,4];
const pvA=PA.map((c,t)=>c/Math.pow(1+W,t)),npvA=npv(W,PA),irrA=irr(PA),inflA=npvA-PA[0];
ML.add({id:'npv',title:'Net Present Value (NPV)',min:10,lvl:'Beginner',
sub:'Should we invest? Add up every cash flow in today’s money. If the total is positive, the project creates value.',
keys:'npv net present value capital budgeting discount rate hurdle rate project appraisal investment decision',
learn:['Discounting a project’s cash flows','The NPV rule: accept if NPV > 0','The NPV profile and why the discount rate matters','How NPV moves the share price'],
cheat:['NPV = Σ CFₜ ÷ (1 + r)ᵗ, including the (negative) investment at t = 0.','Accept projects with NPV > 0; among mutually exclusive ones, pick the highest NPV.','r = the project’s cost of capital (company WACC if it has the same risk).','A DCF of a company is an NPV with no upfront investment.'],
met:[['inv','Investment','dollar'],['pv','PV of inflows','layers'],['npv','NPV','target'],['ps','NPV per share','user']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0||si===1){
    s.push(g.T(60,50,si===0?'Roastery project: cash flows by year ($M)':`Discounted at WACC ${F.p(W)} (green = today’s value)`,{cls:'b'}));
    s.push(cfBars(g,60,90,740,300,PA,{pv:si===1?pvA:null}));
  }else if(si===2){
    s.push(g.wf(120,70,460,300,[['PV of\ninflows',inflA,'t'],['Investment',PA[0]],['NPV',npvA,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(620,90,'Decision',[`NPV = ${F.m(npvA,1)}`,npvA>0?'> 0 → invest':'< 0 → reject','','the project earns more','than the 9.3% investors','require'],npvA>0?'green':'red',{w:210}));
  }else if(si===3){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[0,.2],yr:[-60,100],nx:5,ny:8,ticks:1,xl:'discount rate',yl:'NPV ($M)'});
    s.push(P.svg,P.line([[0,0],[.2,0]],'gray',{w:1.5}),P.fn(r=>npv(r,PA),'blue',{w:3}));
    s.push(g.C(P.sx(W),P.sy(npvA),7,'green',{cls:'big'}),g.T(P.sx(W)+10,P.sy(npvA)-10,`at WACC: ${F.m(npvA,1)}`,{cls:'b',c:'green'}));
    s.push(g.C(P.sx(irrA),P.sy(0),7,'orange',{cls:'big'}),g.T(P.sx(irrA)+8,P.sy(0)-12,`IRR ${F.p(irrA)}: NPV = 0`,{cls:'b',c:'orange'}));
    s.push(g.panel(670,70,'NPV profile',['higher rate →','lower NPV','','crosses zero','at the IRR'],'blue',{w:175}));
  }else{
    s.push(g.box(190,180,220,80,'Project NPV','green',{sub:F.m(npvA,1),hot:1}),g.box(430,180,50,40,'÷','gray',{flat:1}),g.box(640,180,220,80,'Diluted shares','gray',{sub:F.n(C.dil,1)+'M'}));
    s.push(g.pill(430,300,`≈ +${$(npvA/C.dil)} per share of value created`,'green',{fs:14}));
    s.push(g.T(430,350,'In an efficient market the share price should rise by about that much when investors believe the plan.',{a:'middle',cls:'m'}));
  }
  return s.join('');
},
anim(si,t,g,ord){if(si===1&&ord>=0){const n=PA.length,bw=(740-10*(n-1))/n,i=ord+1;return g.R(60+i*(bw+10)-4,80,bw+8,330,{rx:6,stroke:'var(--edge)',dash:'4 4',sw:1.5})}return ''},
steps:[
 {k:'setup',t:'An investment decision',short:'The project',m:{inv:F.m(-PA[0])},
  b:`${o.name} could build its own coffee roastery: <b>${F.m(-PA[0])}</b> today, then cash savings of $18M rising to $26M a year for eight years. Is it worth it?\n\nAdding up the cash ($${PA.slice(1).reduce((a,b)=>a+b,0)}M back for $120M out) is wrong: money in year 8 is worth much less than money today.`},
 {k:'math',t:'Discount every year',short:'Discount',m:{pv:F.m(inflA,1)},
  b:`Divide each year’s cash by (1 + r)ᵗ, using the return investors require for this kind of risk. A roastery is as risky as the rest of the business, so we use the company’s WACC of ${F.p(W)}.\n\nIn today’s money the eight years of savings are worth <b>${F.m(inflA,1)}</b>.`,
  n:['Year 1','Year 2','Year 3','Year 4','Year 5','Year 6','Year 7','Year 8']},
 {k:'solution',t:'The NPV rule',short:'Rule',m:{npv:F.m(npvA,1)},
  b:`NPV = present value of inflows − investment = <b>${F.m(npvA,1)}</b>. Positive NPV means the project returns more than the cost of the capital it uses, so it <b>creates value</b>: accept.\n\nNegative NPV destroys value, even if the project is profitable in accounting terms.`,
  ch:['+ Uses all cash flows and the time value of money','+ Adds up: NPV(A + B) = NPV(A) + NPV(B)']},
 {k:'insight',t:'The rate matters',short:'Profile',
  b:`Plot NPV against the discount rate and you get the <b>NPV profile</b>. The higher the rate, the less future cash is worth. This project’s NPV turns negative above <b>${F.p(irrA)}</b>: that crossing point is its IRR (next lesson).\n\nA riskier project needs a higher rate, so choosing r is as important as forecasting the cash.`},
 {k:'recap',t:'NPV and the share price',short:'Per share',m:{ps:$(npvA/C.dil)},
  b:`Value created belongs to shareholders: about <b>${$(npvA/C.dil)}</b> per share here. That is why the DCF of a whole company is just an NPV without the upfront investment, and why “maximise NPV” is the core rule of corporate finance.`}
]});

/* ======================================================= capital budgeting: IRR, payback, PI */
const prj=[['A: Roastery',PA,'blue'],['B: Delivery app',PB,'orange']].map(([n,cf,c])=>{const pv=npv(W,cf),pi=(pv-cf[0])/-cf[0];const pb=(arr)=>{let cum=0,r=null;arr.forEach((v,t)=>{const p=cum;cum+=v;if(r==null&&t>0&&cum>=0)r=t-1+(-p)/v});return r};return {n,cf,c,npv:pv,irr:irr(cf),pi,pb:pb(cf),dpb:pb(cf.map((v,t)=>v/Math.pow(1+W,t)))}});
const cross=(()=>{let lo=0,hi=.3;const d=r=>npv(r,PA)-npv(r,PB);for(let i=0;i<80;i++){const m=(lo+hi)/2;if(d(m)>0)lo=m;else hi=m}return (lo+hi)/2})();
ML.add({id:'capital-budgeting',title:'IRR, Payback & Profitability Index',min:12,lvl:'Intermediate',
sub:'The other yardsticks managers use to rank projects, and when they disagree with NPV.',
keys:'irr internal rate of return payback period discounted payback profitability index capital budgeting ranking mutually exclusive capital rationing',
learn:['IRR: the break-even discount rate','Payback and discounted payback','The profitability index for limited budgets','Why NPV wins when the rules disagree'],
cheat:['IRR: the rate where NPV = 0. Accept if IRR > cost of capital.','Payback: years until cumulative cash turns positive (ignores time value & later cash). Discounted payback fixes the first flaw only.','PI = PV of inflows ÷ investment. Use it to rank when capital is rationed.','Mutually exclusive projects: choose the highest NPV, not the highest IRR.'],
met:[['ia','IRR A / B','trend'],['pb','Payback A / B','clock'],['pi','PI A / B','scale']],
draw(si,g){
  const s=[];const [A,B]=prj;
  if(si===0){
    s.push(g.T(60,50,'Two projects, cash flows ($M)',{cls:'b'}));
    s.push(g.T(60,80,A.n,{cls:'b',c:'blue'}),cfBars(g,60,90,520,130,A.cf,{}));
    s.push(g.T(60,270,B.n,{cls:'b',c:'orange'}),cfBars(g,60,280,520,130,B.cf,{c:'orange'}));
    s.push(g.table(620,90,[{t:'',w:90,a:'l'},{t:'A',w:60},{t:'B',w:60}],[{c:['Invest',M0(-A.cf[0]),M0(-B.cf[0])]},{c:['Life','8 yrs','5 yrs']},{c:['NPV',M(A.npv),M(B.npv)],b:1,hi:1}],{rh:30}));
  }else if(si===1){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[0,.25],yr:[-50,110],nx:5,ny:8,ticks:1,xl:'discount rate',yl:'NPV ($M)'});
    s.push(P.svg,P.line([[0,0],[.25,0]],'gray',{w:1.5}),P.fn(r=>npv(r,A.cf),'blue',{w:3}),P.fn(r=>npv(r,B.cf),'orange',{w:3}),P.line([[W,-50],[W,110]],'gray',{cls:'dash thin'}));
    [A,B].forEach(p=>s.push(g.C(P.sx(p.irr),P.sy(0),7,p.c,{cls:'big'}),g.T(P.sx(p.irr),P.sy(0)+22,`IRR ${F.p(p.irr)}`,{a:'middle',cls:'b',c:p.c})));
    s.push(g.C(P.sx(cross),P.sy(npv(cross,A.cf)),6,'purple'),g.T(P.sx(cross)+8,P.sy(npv(cross,A.cf))-10,`cross-over ${F.p(cross)}`,{cls:'b',c:'purple'}),g.T(P.sx(W)+4,P.sy(105),'WACC',{cls:'m'}));
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[0,8],yr:[-150,100],nx:8,ny:5,ticks:1,xl:'year',yl:'cumulative cash ($M)'});
    s.push(P.svg,P.line([[0,0],[8,0]],'gray',{w:1.5}));
    [A,B].forEach(p=>{let c=0,d=0;const cum=p.cf.map((v,t)=>[t,c+=v]),dc=p.cf.map((v,t)=>[t,d+=v/Math.pow(1+W,t)]);s.push(P.line(cum,p.c,{w:3}),P.line(dc,p.c,{cls:'dash'}),g.C(P.sx(p.pb),P.sy(0),6,p.c),g.T(P.sx(p.pb),P.sy(0)-12,`${p.pb.toFixed(1)}y`,{a:'middle',cls:'b',c:p.c}));if(p.dpb)s.push(g.C(P.sx(p.dpb),P.sy(0),5,p.c,{cls:'hollow'}))});
    s.push(g.panel(670,60,'Payback',['solid: payback','dashed: discounted','','ignores cash after','the payback year'],'yellow',{w:175}));
  }else if(si===3){
    s.push(g.table(90,80,[{t:'',w:220,a:'l'},{t:A.n,w:170},{t:B.n,w:170}],[{c:['PV of inflows',M(A.npv-A.cf[0]),M(B.npv-B.cf[0])]},{c:['Investment',M(-A.cf[0]),M(-B.cf[0])]},{c:['Profitability index',A.pi.toFixed(2),B.pi.toFixed(2)],b:1,hi:1}],{rh:36}));
    s.push(g.panel(90,250,'Use PI when the budget is capped',['$120M budget: A alone, or B twice?','rank by value per dollar invested','PI > 1 ⇔ NPV > 0'],'purple',{w:400}));
  }else if(si===4){
    const win=(a,b,hi)=>hi?(a>b?'A':'B'):(a<b?'A':'B');
    s.push(g.table(60,70,[{t:'Rule',w:220,a:'l'},{t:'A',w:110},{t:'B',w:110},{t:'Prefers',w:110}],[{c:['NPV',M(A.npv),M(B.npv),win(A.npv,B.npv,1)],b:1,hi:1},{c:['IRR',F.p(A.irr),F.p(B.irr),win(A.irr,B.irr,1)]},{c:['Payback',A.pb.toFixed(1)+'y',B.pb.toFixed(1)+'y',win(A.pb,B.pb)]},{c:['Discounted payback',A.dpb.toFixed(1)+'y',B.dpb.toFixed(1)+'y',win(A.dpb,B.dpb)]},{c:['Profitability index',A.pi.toFixed(2),B.pi.toFixed(2),win(A.pi,B.pi,1)]}],{rh:36}));
    s.push(g.T(60,310,'If you can only do one, pick A: it adds the most value. B only wins on speed and per-dollar measures.',{cls:'b'}));
  }else{
    s.push(g.panel(70,80,'IRR traps',['ranks small, quick projects too high','assumes reinvestment at the IRR','several IRRs if cash flows change','  sign more than once'],'red',{w:340}),g.panel(450,80,'Still useful',['easy to communicate','a “safety margin” vs cost of capital','payback: liquidity & risk check','PI: rationed budgets'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two projects',short:'Projects',
  b:`Alongside the roastery (A), managers propose a delivery app (B): ${F.m(-PB[0])} now, fast payback, short life. Both have positive NPV. If only one can be done, which one?`},
 {k:'math',t:'Internal rate of return',short:'IRR',m:{ia:`${F.p(prj[0].irr)} / ${F.p(prj[1].irr)}`},
  b:`The <b>IRR</b> is the discount rate that makes NPV exactly zero: where each NPV profile crosses the axis. Both clear the ${F.p(W)} WACC. B’s IRR is higher, but A’s NPV is higher at any rate below the <b>cross-over</b> of ${F.p(cross)}.\n\nAt our real cost of capital, A creates more value.`},
 {k:'technique',t:'Payback and discounted payback',short:'Payback',m:{pb:`${prj[0].pb.toFixed(1)}y / ${prj[1].pb.toFixed(1)}y`},
  b:'<b>Payback</b> counts years until the cash put in comes back. It is simple and tells you how long your money is at risk, but ignores the time value of money and everything after the payback date. <b>Discounted payback</b> fixes the first flaw, not the second.'},
 {k:'technique',t:'Profitability index',short:'PI',m:{pi:`${prj[0].pi.toFixed(2)} / ${prj[1].pi.toFixed(2)}`},
  b:'PI = present value of inflows ÷ investment: value per dollar invested. When capital is limited, ranking by PI gets the most NPV out of the budget.'},
 {k:'insight',t:'When the rules disagree',short:'Scorecard',
  b:'IRR, payback and PI all prefer B; NPV prefers A. For mutually exclusive choices, follow <b>NPV</b>: shareholders care about total value created, not speed or percentages.',
  ch:['+ NPV is the decision rule; the others are diagnostics']},
 {k:'recap',t:'Use each for what it is good at',short:'Recap',
  b:'NPV to decide, IRR to communicate, payback to sense risk and liquidity, PI to allocate a fixed budget.'}
]});

/* ======================================================= shared equity-side model (used by DDM, levered DCF, residual income) */
const bu=o.beta/(1+(1-o.tax)*o.debt/C.eqv),KU=o.rf+bu*o.erp,reinv=1-C.ufcf[5]/C.nopat[5];
function eqm(ke=KE,pay=.4){
  let debt=o.debt;const ni=[],fc=[],dps=[],bal=[];
  for(let t=1;t<=5;t++){const I=debt*o.rate,n=(C.ebit[t]-I)*(1-o.tax);ni.push(n);fc.push(n+C.da[t]-C.capex[t]-C.dnwc[t]-o.amort);dps.push(n*pay);debt-=o.amort;bal.push(debt)}
  const ni6=(C.ebit[5]*(1+G)-debt*o.rate)*(1-o.tax),fc6=ni6-C.nopat[5]*(1+G)*reinv+debt*G;
  let keT=ke,tv=0;for(let i=0;i<5;i++){tv=fc6/(keT-G);const bl=bu*(1+(1-o.tax)*debt/tv);keT=o.rf+bl*o.erp+(ke-KE)}
  const df=t=>1/Math.pow(1+ke,t),pvF=fc.reduce((a,v,i)=>a+v*df(i+1),0),pvD=dps.reduce((a,v,i)=>a+v*df(i+1),0),pvTV=tv*df(5);
  let bv=C.bs0.eq;const ri=[],roe=[],bvs=[bv];ni.forEach((n,i)=>{ri.push(n-ke*bv);roe.push(n/bv);bv+=n-dps[i];bvs.push(bv)});
  const pvRI=ri.reduce((a,v,i)=>a+v*df(i+1),0),tvRI=tv-bv,pvTvRI=tvRI*df(5);
  return {ke,keT,ni,fc,dps,bal,ni6,fc6,tv,pvF,pvD,pvTV,fcfeEq:pvF+pvTV,ddmEq:pvD+pvTV,ri,roe,bvs,pvRI,pvTvRI,riEq:C.bs0.eq+pvRI+pvTvRI,debt5:debt};
}
const E=eqm(),EL=eqm(KE+.005),EH=eqm(KE-.005);
const px=v=>v/C.dil;

/* ======================================================= DDM */
const roe1=E.ni[0]/C.bs0.eq,sg=roe1*(1-.4);
ML.add({id:'ddm',title:'Dividend Discount Model',min:11,lvl:'Intermediate',
sub:'A share is worth the dividends it will pay, forever, discounted at the cost of equity.',
keys:'dividend discount model ddm gordon growth sustainable growth payout ratio two-stage cost of equity',
learn:['Why dividends are what a shareholder ultimately gets','The Gordon growth formula','Sustainable growth = ROE × retention','A two-stage DDM for Kopi Kita'],
cheat:['Gordon: P₀ = D₁ ÷ (Ke − g), only if g < Ke and growth is stable.','Sustainable growth g = ROE × (1 − payout).','Two-stage: PV of explicit dividends + PV of a Gordon terminal value.','Best for stable payers (utilities, banks, consumer staples); poor for non-payers.'],
met:[['d1','DPS FY26','dollar'],['g','Sustainable g','trend'],['px','DDM value','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,230,170,70,'1 KOPI share','green',{hot:1}));
    ys.concat(['… forever']).forEach((y,i)=>{const x=330+i*90;s.push(g.box(x+30,230,72,46,y.replace('E',''),'yellow',{flat:1,fs:10,sub:i<5?$(E.dps[i]/C.dil):''}),g.A(235,230,x-6,230,{c:'faint',head:false,dash:1}))});
    s.push(g.T(430,340,'Cash you can actually receive as a shareholder: dividends (and the sale price, which is itself future dividends).',{a:'middle',cls:'m'}));
  }else if(si===1){
    const D1=.5,P=g.plot({x:90,y:50,w:540,h:320,xr:[0,.12],yr:[0,40],nx:6,ny:4,ticks:1,xl:'dividend growth g',yl:'share value ($)'});
    s.push(P.svg,P.fn(x=>D1/(KE-x),'green',{w:3,to:KE-.013}),P.line([[KE,0],[KE,40]],'red',{cls:'dash'}),g.T(P.sx(.06),P.sy(D1/(KE-.06))-10,'P = D₁ ÷ (Ke − g)',{cls:'b',c:'green',a:'end'}),g.T(P.sx(KE)+4,P.sy(36),'g = Ke',{cls:'b',c:'red'}));
    s.push(g.panel(650,60,'Example',['D₁ = $0.50',`Ke = ${F.p(KE,2)}`,'g = 3%',`P = 0.50 ÷ ${(KE-.03).toFixed(4)}`,`= $${(D1/(KE-.03)).toFixed(2)}`],'green',{w:190}));
  }else if(si===2){
    s.push(g.box(160,180,180,70,'ROE','blue',{sub:F.p(roe1)}),g.box(305,180,36,36,'×','gray',{flat:1}),g.box(450,180,190,70,'Retention','blue',{sub:'60% (pay out 40%)'}),g.box(595,180,36,36,'=','gray',{flat:1}),g.box(730,180,170,70,'Growth g','orange',{sub:F.p(sg),hot:1}));
    s.push(g.T(430,310,`${F.p(sg)} a year cannot last forever: it is above the cost of equity (${F.p(KE,2)}) and the economy.`,{a:'middle',cls:'b',c:'red'}),g.T(430,330,'So we use two stages: a growth phase, then a stable phase with a lower g and a higher payout.',{a:'middle',cls:'m'}));
  }else if(si===3){
    s.push(g.wf(60,60,520,320,[['PV dividends\nFY26–30',px(E.pvD),'t'],['PV terminal\nvalue',px(E.pvTV)],['Value per\nshare',px(E.ddmEq),'t']],{fmt:v=>'$'+v.toFixed(2),gap:50}));
    s.push(g.panel(620,70,'Inputs',[`payout 40% → DPS ${$(E.dps[0]/C.dil)} … ${$(E.dps[4]/C.dil)}`,`Ke ${F.p(KE,2)}`,`stable g ${F.p(G)}`,'after FY30: pays out all','  its free cash to equity','',`DDM: ${$(px(E.ddmEq))}`,`market: ${$(o.price)}`],'green',{w:230}));
  }else{
    s.push(g.panel(70,80,'Works well for',['utilities, banks, insurers,','consumer staples, REITs','stable payout policy','regulated returns'],'green',{w:330}),g.panel(450,80,'Breaks down for',['companies that pay no dividend','buybacks instead of dividends','fast growers that retain cash','(cash piles up but is not counted)'],'red',{w:330}));
    s.push(g.T(430,300,`Here DDM (${$(px(E.ddmEq))}) < levered DCF (${$(px(E.fcfeEq))}): the 60% of profit retained in FY26–30 is not paid out, so the DDM never counts it.`,{a:'middle',cls:'b'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'What a shareholder actually receives',short:'Idea',m:{d1:$(E.dps[0]/C.dil)},
  b:`A minority shareholder cannot touch the company’s cash; they receive <b>dividends</b>. So a share is worth the present value of all future dividends, discounted at the cost of equity.\n\nAssume ${o.name} pays out 40% of net income: <b>${$(E.dps[0]/C.dil)}</b> per share in FY26.`},
 {k:'math',t:'The Gordon growth model',short:'Gordon',
  b:'If dividends grow at a constant rate g forever, the infinite sum collapses to one formula: <b>P₀ = D₁ ÷ (Ke − g)</b>. It is the same perpetuity as the terminal value lesson, applied to dividends. It explodes as g approaches Ke, so g must be modest.'},
 {k:'insight',t:'Sustainable growth',short:'Growth',m:{g:F.p(sg)},
  b:`Growth has to be funded. A company that earns ROE on reinvested profit grows at <b>ROE × retention</b>: ${F.p(roe1)} × 60% = ${F.p(sg)}. That is too fast to last, so we model two stages.`},
 {k:'solution',t:'Two-stage DDM for Kopi Kita',short:'Two-stage',m:{px:$(px(E.ddmEq))},
  b:`Discount five years of dividends, then add a Gordon terminal value in which, at stable ${F.p(G)} growth, the company pays out the cash it no longer needs to reinvest. Value: <b>${$(px(E.ddmEq))}</b> per share.`},
 {k:'tradeoff',t:'When DDM fits',short:'Fit',
  b:'DDM is the standard for banks and mature dividend payers. For companies that retain cash or buy back shares instead, it understates value unless you count those payouts too, which is what the levered DCF does.'}
]});

/* ======================================================= levered DCF (FCFE) */
ML.add({id:'levered-dcf',title:'Levered DCF (FCFE)',min:12,lvl:'Advanced',
sub:'Value the equity directly: free cash flow to equity, discounted at the cost of equity.',
keys:'levered dcf fcfe free cash flow to equity cost of equity net borrowing equity valuation',
learn:['Building free cash flow to equity','Discounting at the cost of equity','Why leverage changes Ke over time','Comparing with the unlevered DCF'],
cheat:['FCFE = Net income + D&A − Capex − ΔNWC − debt repaid + new borrowing.','Discount at Ke → equity value directly (no EV bridge needed).','If leverage changes, Ke changes too: relever beta for the terminal period.','Preferred for banks and financials, where debt is operating, not financing.'],
met:[['fe','FCFE FY26','dollar'],['ke','Cost of equity','trend'],['px','Value / share','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.wf(40,60,780,320,[['Net\nincome',E.ni[0],'t'],['+ D&A',C.da[1]],['− Capex',-C.capex[1]],['− ΔNWC',-C.dnwc[1]],['− Debt\nrepaid',-o.amort],['FCFE',E.fc[0],'t']],{fmt:v=>F.n(v,1),gap:22}));
  }else if(si===1){
    const cols=[{t:'$M',w:200,a:'l'},...ys.map(y=>({t:y,w:110}))];
    const r=(l,a,o2={})=>({c:[l,...a.map(M)],...o2});
    s.push(g.table(40,60,cols,[r('Net income',E.ni),r('+ D&A',C.da.slice(1)),r('− Capex',C.capex.slice(1).map(v=>-v)),r('− ΔNWC',C.dnwc.slice(1).map(v=>-v)),r('− Debt repaid',ys.map(()=>-o.amort)),r('FCFE',E.fc,{b:1,hi:1,top:1}),r('Debt outstanding',E.bal,{dim:1})],{rh:32}));
  }else if(si===2){
    s.push(g.wf(60,60,520,320,[['PV FCFE\nFY26–30',E.pvF,'t'],['PV terminal\nvalue',E.pvTV],['Equity\nvalue',E.fcfeEq,'t']],{fmt:v=>F.n(v,0),gap:50}));
    s.push(g.panel(620,70,'Cost of equity',[`FY26–30: ${F.p(KE,2)}`,`after FY30: ${F.p(E.keT,2)}`,`(debt down to ${F.m(E.debt5)}:`,' less leverage, lower beta)','',`${F.m(E.fcfeEq)} ÷ ${F.n(C.dil,1)}M`,`= ${$(px(E.fcfeEq))} / share`],'blue',{w:220}));
  }else if(si===3){
    s.push(g.bars(140,90,420,280,[px(E.fcfeEq),C.dcfPx,o.price],{labels:['levered DCF','unlevered DCF','market'],c:['blue','green','gray'],fmt:v=>$(v),gap:60,max:20}));
    s.push(g.panel(600,100,'Why not identical?',['different cash flows and','rates must assume the same','leverage path; here WACC','assumes constant leverage','while debt actually falls'],'yellow',{w:240}));
  }else{
    s.push(g.panel(70,80,'Use FCFE when…',['debt is part of operations','  (banks, insurers, lessors)','the capital structure is stable','you value a minority stake'],'blue',{w:330}),g.panel(450,80,'Use unlevered (FCFF) when…',['leverage will change (M&A, LBO)','comparing companies with','  different debt','you need an EV for multiples'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Cash flow to shareholders',short:'FCFE',m:{fe:F.m(E.fc[0],1)},
  b:`Start from <b>net income</b> (already after interest), add back D&A, subtract capex and working capital, then subtract debt repaid (or add new borrowing). What is left, <b>${F.m(E.fc[0],1)}</b> in FY26, is free cash flow to equity: cash that could be paid to shareholders.`},
 {k:'technique',t:'Five-year FCFE',short:'Forecast',
  b:`${o.name} repays ${F.m(o.amort)} of debt a year, so interest falls and net income rises faster than EBIT. Debt drops from ${F.m(o.debt)} to ${F.m(E.debt5)} by FY30.`},
 {k:'math',t:'Discount at the cost of equity',short:'Discount',m:{ke:F.p(KE,2),px:$(px(E.fcfeEq))},
  b:`Discount FCFE at <b>Ke</b>, not WACC: these cash flows belong to shareholders only. With less debt after FY30, equity is less risky, so the terminal period uses a relevered Ke of ${F.p(E.keT,2)}.\n\nThe result is equity value directly: <b>${$(px(E.fcfeEq))}</b> per share, no EV bridge needed.`},
 {k:'insight',t:'Levered vs unlevered',short:'Compare',
  b:`The unlevered DCF says ${$(C.dcfPx)}. In theory the two agree if every assumption is consistent; in practice a constant WACC quietly assumes leverage stays at today’s ${F.p(C.wD)} while the company is actually paying debt down. Differences like this are why analysts cross-check methods.`},
 {k:'recap',t:'When to use which',short:'Choice',
  b:'Bankers default to unlevered DCF for operating companies. Equity analysts covering banks and insurers use FCFE or the dividend model, because for them debt is raw material, not financing.'}
]});

/* ======================================================= residual income */
const ic0=C.bs0.ca-C.bs0.ap+C.bs0.ppe+C.bs0.gw;
const icPath=[ic0];for(let t=1;t<=5;t++)icPath.push(icPath[t-1]+C.capex[t]-C.da[t]+C.dnwc[t]);
const evaV=ys.map((_,i)=>C.nopat[i+1]-W*icPath[i]);
ML.add({id:'residual-income',title:'Residual Income & EVA',min:11,lvl:'Advanced',
sub:'Value = book value today + the profits earned above the cost of the capital tied up.',
keys:'residual income economic profit eva economic value added book value roe cost of equity clean surplus',
learn:['Charging profit for the equity it uses','ROE vs cost of equity','Value = book value + PV of residual income','EVA: the same idea for the whole firm'],
cheat:['RI = Net income − Ke × beginning book equity = (ROE − Ke) × book equity.','Equity value = BV₀ + Σ PV(RIₜ) + PV(terminal RI).','Gives the same answer as a DDM with consistent (clean-surplus) assumptions.','EVA = NOPAT − WACC × invested capital.'],
met:[['roe','ROE FY26','trend'],['ri','RI FY26','dollar'],['px','Value / share','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(160,200,180,70,'Net income','green',{sub:F.m(E.ni[0],1)}),g.box(310,200,36,36,'−','gray',{flat:1}),g.box(470,200,220,70,'Equity charge','red',{sub:`${F.p(KE,2)} × ${F.m(C.bs0.eq)} book`}),g.box(625,200,36,36,'=','gray',{flat:1}),g.box(760,200,170,70,'Residual income','purple',{sub:F.m(E.ri[0],1),hot:1}));
    s.push(g.T(430,320,'Accounting profit is free money only after shareholders get their required return on what they put in.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.T(60,60,'Return on equity vs cost of equity',{cls:'b'}),g.bars(80,90,520,280,E.roe,{labels:ys,c:'green',fmt:v=>F.p(v,1),gap:24,max:.3}));
    const y=90+280-KE/.3*280;s.push(g.L([[80,y],[600,y]],'red',{w:2.5,cls:'dash'}),g.T(605,y+4,`Ke ${F.p(KE,1)}`,{cls:'b',c:'red'}));
    s.push(g.T(80,430,'Book equity grows as profit is retained, so ROE drifts down.',{cls:'m'}));
  }else if(si===2){
    s.push(g.T(60,60,'Residual income by year ($M)',{cls:'b'}),g.bars(80,90,520,280,E.ri,{labels:ys,c:'purple',fmt:v=>F.n(v,1),gap:24}));
    s.push(g.panel(640,100,'Spread × capital',['RI = (ROE − Ke)','     × book equity','','positive = value','created each year'],'purple',{w:200}));
  }else if(si===3){
    s.push(g.wf(60,60,560,320,[['Book value\nFY25',px(C.bs0.eq),'t'],['PV RI\nFY26–30',px(E.pvRI)],['PV terminal\nRI',px(E.pvTvRI)],['Value per\nshare',px(E.riEq),'t']],{fmt:v=>'$'+v.toFixed(2),gap:30}));
    s.push(g.panel(650,90,'Cross-check',[`RI      ${$(px(E.riEq))}`,`DDM     ${$(px(E.ddmEq))}`,'identical: same','assumptions, different','arithmetic'],'green',{w:190}));
  }else if(si===4){
    s.push(g.T(60,60,`EVA = NOPAT − WACC (${F.p(W)}) × invested capital ($M)`,{cls:'b'}),g.bars(80,90,520,280,evaV,{labels:ys,c:'blue',fmt:v=>F.n(v,1),gap:24}));
    s.push(g.panel(640,100,'Invested capital',[`FY25: ${F.m(ic0)}`,'= NWC + PP&E','  + goodwill',`FY29: ${F.m(icPath[4])}`],'blue',{w:200}));
  }else{
    s.push(g.panel(70,80,'Strengths',['most value is in book value,','  less in a far-off terminal','works for non-payers','ties to management targets (EVA)'],'green',{w:330}),g.panel(450,80,'Watch out',['book value must be reliable','  (write-offs, buybacks distort)','intangibles often not on the','  balance sheet'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Profit after the cost of equity',short:'Idea',m:{ri:F.m(E.ri[0],1)},
  b:`Net income ignores the cost of shareholders’ money. <b>Residual income</b> charges for it: net income minus the cost of equity × the book equity used. For ${o.name} in FY26: ${F.m(E.ni[0],1)} − ${F.p(KE,2)} × ${F.m(C.bs0.eq)} = <b>${F.m(E.ri[0],1)}</b>.`},
 {k:'insight',t:'ROE vs cost of equity',short:'Spread',m:{roe:F.p(E.roe[0])},
  b:`The company creates value when ROE exceeds Ke. ${o.name} earns about ${F.p(E.roe[0])} on book equity against a ${F.p(KE,2)} cost: a wide spread.`},
 {k:'technique',t:'Residual income each year',short:'RI',
  b:'Residual income is the spread times the capital. It grows as equity grows, then levels off as ROE drifts down towards a long-run level.'},
 {k:'math',t:'Value = book + PV of residual income',short:'Value',m:{px:$(px(E.riEq))},
  b:`Start from book value (${$(px(C.bs0.eq))} per share) and add the present value of every future residual income. Result: <b>${$(px(E.riEq))}</b>, exactly the DDM answer, because with “clean surplus” accounting the two are the same formula rearranged.`},
 {k:'technique',t:'EVA for the whole firm',short:'EVA',
  b:'<b>Economic Value Added</b> applies the idea to all capital: NOPAT minus WACC × invested capital (working capital, PP&E, goodwill). Many companies pay managers on EVA because it punishes growth that earns less than its cost of capital.'},
 {k:'recap',t:'Where it shines',short:'Recap',
  b:'Residual income models are popular for banks and for checking DCFs: more of the value is anchored in today’s balance sheet and less in a distant terminal value.'}
]});

/* ======================================================= APV */
const UV=CF.run({wacc:KU});
const tsY=(()=>{let d=o.debt;const a=[];for(let t=1;t<=5;t++){a.push(d*o.rate*o.tax);d-=o.amort}return {a,d5:d}})();
const pvTS=tsY.a.reduce((s,v,i)=>s+v/Math.pow(1+o.kd,i+1),0),pvTST=(tsY.d5*o.rate*o.tax*(1+G))/(o.kd-G)/Math.pow(1+o.kd,5);
const apvEV=UV.dcfEV+pvTS+pvTST;
const LB=CF.lbo(),lboTS=LB.rows.map(r=>r.I*o.tax),pvLboTS=lboTS.reduce((s,v,i)=>s+v/Math.pow(1+.085,i+1),0),pDist=.08,costDist=.20,distress=pDist*costDist*UV.dcfEV;
ML.add({id:'apv',title:'Adjusted Present Value (APV)',min:12,lvl:'Advanced',
sub:'Value the business as if it had no debt, then add what the debt is worth separately.',
keys:'apv adjusted present value unlevered cost of equity tax shield distress costs lbo modigliani miller',
learn:['Why WACC struggles when debt changes','Unlevered value at the unlevered cost of equity','Valuing interest tax shields separately','APV for an LBO'],
cheat:['APV = Unlevered value (FCF at Ku) + PV(interest tax shields) − expected distress costs.','Ku = Rf + βᵤ × ERP, with βᵤ = βL ÷ [1 + (1 − t) D/E].','Discount tax shields at Kd (or Ku if debt moves with value).','Best when the debt schedule is known and changing: LBOs, project finance.'],
met:[['ku','Ku','trend'],['uv','Unlevered value','brief'],['ts','PV tax shields','dollar'],['apv','APV','target']],
draw(si,g){
  const s=[];
  if(si===0){
    const lev=[LB.rows[0].lev*0+LB.debt0/LB.e0,...LB.rows.map(r=>r.lev)];
    s.push(g.T(60,60,'LBO leverage changes every year, so one WACC does not fit',{cls:'b'}),g.bars(80,90,520,280,lev,{labels:['Entry',...ys],c:'orange',fmt:v=>F.x(v),gap:20}));
    s.push(g.panel(640,100,'APV idea',['1. value with no debt','2. + value the debt adds','3. − cost of possible','   financial distress'],'blue',{w:200}));
  }else if(si===1){
    s.push(g.box(160,150,180,70,'Levered β','gray',{sub:o.beta.toFixed(2)}),g.A(252,150,330,150),g.box(430,150,180,70,'Unlevered βᵤ','blue',{sub:bu.toFixed(3)}),g.A(522,150,600,150),g.box(700,150,180,70,'Ku','blue',{sub:F.p(KU,2),hot:1}));
    s.push(g.T(430,250,`βᵤ = ${o.beta} ÷ [1 + 0.75 × ${(o.debt/C.eqv).toFixed(3)}]  ·  Ku = ${F.p(o.rf)} + ${bu.toFixed(3)} × ${F.p(o.erp)}`,{a:'middle',cls:'m'}));
    s.push(g.pill(430,320,`Unlevered value: UFCF discounted at ${F.p(KU,2)} = ${F.m(UV.dcfEV)}`,'blue',{fs:13}));
  }else if(si===2){
    s.push(g.T(60,60,`Kopi Kita’s interest tax shields: interest × ${F.p(o.tax,0)} ($M)`,{cls:'b'}),g.bars(80,90,460,280,tsY.a,{labels:ys,c:'green',fmt:v=>F.n(v,1),gap:24}));
    s.push(g.panel(590,100,'PV at Kd',[`FY26–30  ${F.m(pvTS,1)}`,`after FY30 ${F.m(pvTST,1)}`,`  (debt held at ${F.m(tsY.d5)})`,`total    ${F.m(pvTS+pvTST,1)}`],'green',{w:240}));
  }else if(si===3){
    s.push(g.wf(60,60,520,320,[['Unlevered\nvalue',UV.dcfEV,'t'],['PV tax\nshields',pvTS+pvTST],['APV',apvEV,'t']],{fmt:v=>F.n(v,0),gap:50,min:1500}));
    s.push(g.panel(620,90,'vs WACC DCF',[`APV       ${F.m(apvEV)}`,`WACC DCF  ${F.m(C.dcfEV)}`,`gap       ${F.p(apvEV/C.dcfEV-1)}`,'','close: debt is modest','and fairly stable'],'blue',{w:220}));
  }else if(si===4){
    s.push(g.T(60,60,'In the LBO: interest tax shields per year ($M)',{cls:'b'}),g.bars(80,90,420,260,lboTS,{labels:ys,c:'orange',fmt:v=>F.n(v,1),gap:20}));
    s.push(g.panel(540,90,'LBO APV (5-yr hold)',[`unlevered value ${F.m(UV.dcfEV)}`,`+ PV shields     ${F.m(pvLboTS)}`,`− distress (${F.p(pDist,0)}×${F.p(costDist,0)})  ${F.m(distress)}`,`= ${F.m(UV.dcfEV+pvLboTS-distress)}`,'',`price paid ${F.m(LB.ev0)}`],'orange',{w:290}));
  }else{
    s.push(g.panel(70,80,'Why practitioners like it',['each source of value is visible','handles changing debt cleanly','no circular WACC'],'green',{w:330}),g.panel(450,80,'Hard parts',['the right rate for tax shields','estimating distress costs','still needs a terminal value'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'When leverage keeps changing',short:'Problem',
  b:`WACC blends debt and equity at fixed weights. In an LBO, debt falls from ${F.x(LB.debt0/LB.e0)} to ${F.x(LB.rows[4].lev)} EBITDA in five years, so the right WACC changes every year. <b>Adjusted present value</b> avoids the problem by valuing the pieces separately.`},
 {k:'technique',t:'Value the business with no debt',short:'Unlevered',m:{ku:F.p(KU,2),uv:F.m(UV.dcfEV)},
  b:`Strip leverage out of beta to get the risk of the business alone, then compute the <b>unlevered cost of equity</b> Ku = ${F.p(KU,2)}. Discount the same unlevered free cash flows at Ku: <b>${F.m(UV.dcfEV)}</b>.`},
 {k:'math',t:'Add the tax shields',short:'Tax shields',m:{ts:F.m(pvTS+pvTST,1)},
  b:`Interest is tax-deductible, so debt saves ${F.p(o.tax,0)} of every interest dollar. Discount those savings at the cost of debt (they are about as risky as the debt): <b>${F.m(pvTS+pvTST,1)}</b>.`},
 {k:'solution',t:'APV vs WACC',short:'Compare',m:{apv:F.m(apvEV)},
  b:`APV = ${F.m(UV.dcfEV)} + ${F.m(pvTS+pvTST,1)} = <b>${F.m(apvEV)}</b>, within ${F.p(Math.abs(apvEV/C.dcfEV-1))} of the WACC DCF. For a company with modest, stable debt the two methods agree; the payoff from APV comes when debt moves a lot.`},
 {k:'insight',t:'APV in an LBO',short:'LBO',
  b:`With ${F.m(LB.debt0)} of LBO debt, tax shields are much larger, but so is the chance of financial distress. APV makes both explicit: the shields add ${F.m(pvLboTS)}, an assumed ${F.p(pDist,0)} chance of losing ${F.p(costDist,0)} of value costs ${F.m(distress)}.`},
 {k:'recap',t:'The APV mindset',short:'Recap',
  b:'Value = operations + financing side effects. It is the Modigliani–Miller idea turned into a spreadsheet, and a good way to see how much of a deal’s value comes from the debt itself.'}
]});

/* ======================================================= SOTP */
const SEG=[['Cafés','Kopi Kita stores',145,9.0,'green','café chains'],['Packaged coffee','pods & beans in grocery',40,14.0,'blue','packaged-food peers'],['Roastery (80% owned)','supplies cafés & others',25,8.0,'orange','food processors']],corp=-10,corpX=9.6;
const segEV=SEG.map(s=>s[2]*s[3]),sotpEV=segEV.reduce((a,b)=>a+b,0)+corp*corpX,sotpPx=perSh(sotpEV);
const sotpAt=x=>perSh(SEG[0][2]*SEG[0][3]+SEG[1][2]*x+SEG[2][2]*SEG[2][3]+corp*corpX);
ML.add({id:'sotp',title:'Sum-of-the-Parts (SOTP)',min:10,lvl:'Intermediate',
sub:'Value each business line on its own terms, then add them up.',
keys:'sum of the parts sotp segment valuation conglomerate discount spin-off break-up value',
learn:['Splitting a company into segments','Valuing each with its own peers','Corporate costs and the EV bridge','The conglomerate discount'],
cheat:['SOTP EV = Σ (segment metric × segment multiple) − capitalised corporate costs.','Use each segment’s own peer group (and method).','Bridge to equity as usual; minority stakes count only for the share owned.','If SOTP > market value: a “conglomerate discount”, sometimes closed by spin-offs.'],
met:[['ev','SOTP EV','brief'],['px','Per share','target'],['gap','vs market','scale']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,90,240,56,o.name,'gray',{hot:1}));
    SEG.forEach(([n,d,e,x,c],i)=>{const X=170+i*260;s.push(g.box(X,260,230,70,n,c,{sub:`EBITDA ${F.m(e)}`}),g.T(X,318,d,{a:'middle',cls:'m'}),g.A(430,120,X,222,{c}))});
    s.push(g.T(430,400,'One stock price, three businesses that investors would value very differently.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(40,70,[{t:'Segment',w:200,a:'l'},{t:'EBITDA',w:100},{t:'Peer group',w:190,a:'l'},{t:'Multiple',w:100},{t:'Value',w:110}],[...SEG.map((sg,i)=>({c:[sg[0],F.n(sg[2]),sg[5],F.x(sg[3]),F.n(segEV[i])],cc:[sg[4],null,null,null,null]})),{c:['Corporate costs',F.n(corp),'blended',F.x(corpX),F.n(corp*corpX)],cc:[null,'red',null,null,'red']},{c:['SOTP enterprise value',F.n(SEG.reduce((a,s)=>a+s[2],0)+corp),'','',F.n(sotpEV)],b:1,hi:1,top:1}],{rh:36}));
  }else if(si===2){
    s.push(g.wf(40,60,780,320,[['Cafés',segEV[0],'t'],['Packaged\ncoffee',segEV[1]],['Roastery',segEV[2]],['Corporate\ncosts',corp*corpX],['SOTP\nEV',sotpEV,'t'],['Net debt\n& claims',-(o.debt+o.pref+o.nci-o.cash)],['Equity\nvalue',sotpEV-(o.debt+o.pref+o.nci-o.cash),'t']],{fmt:v=>F.n(v,0),gap:20}));
  }else if(si===3){
    s.push(g.bars(150,90,400,280,[o.price,sotpPx],{labels:['market price','SOTP value'],c:['gray','blue'],fmt:v=>$(v),gap:90,max:18}));
    s.push(g.panel(600,100,'Conglomerate discount',[`${F.p(1-o.price/sotpPx)} below SOTP`,'','fix it by spinning off','packaged coffee so the','market can value it at','packaged-food multiples'],'yellow',{w:240}));
  }else{
    s.push(g.panel(70,80,'Careful with…',['corporate costs: who pays them','  after a split?','tax leakage on a break-up','lost synergies between units','minority stakes (80% roastery)'],'red',{w:330}),g.panel(450,80,'Common in',['conglomerates & holding cos','activist campaigns','spin-off / carve-out analysis','companies with mixed segments'],'green',{w:330}));
  }
  return s.join('');
},
anim(si,t,g){if(si===0){const p=(t%2.4)/2.4;return SEG.map((_,i)=>g.dot(430,120,170+i*260,215,p,SEG[i][4],{r:4})).join('')}return ''},
steps:[
 {k:'setup',t:'One company, several businesses',short:'Segments',
  b:`${o.name} is really three businesses: the cafés, a fast-growing packaged-coffee line sold in supermarkets, and a roastery it owns 80% of. A single EV/EBITDA multiple treats them as one.`},
 {k:'technique',t:'Value each part with its own peers',short:'Segments',m:{ev:F.m(sotpEV)},
  b:`Each segment gets the multiple of companies like it: cafés at café-chain multiples, packaged coffee at packaged-food multiples (higher: brands, steady margins), the roastery at food-processor multiples. Head-office costs no segment carries are subtracted at a blended multiple.\n\nSOTP enterprise value: <b>${F.m(sotpEV)}</b>.`},
 {k:'math',t:'Bridge to equity',short:'Bridge',m:{px:$(sotpPx)},
  b:`From there it is the usual EV bridge. The minority interest line removes the 20% of the roastery owned by others. Value: <b>${$(sotpPx)}</b> per share.`},
 {k:'insight',t:'The conglomerate discount',short:'Discount',m:{gap:F.p(1-o.price/sotpPx)},
  b:`The market price is ${F.p(1-o.price/sotpPx)} below the sum of the parts. Mixed companies often trade at such a discount; activists push for spin-offs to close it.`},
 {k:'tradeoff',t:'Break-ups are not free',short:'Caveats',
  b:'A SOTP is a theoretical break-up value. Real separations cost tax, duplicate head offices and lose shared buying power, so the discount is often partly deserved.'}
]});

/* ======================================================= asset-based */
const bv=C.bs0.eq,bvps=bv/C.dil,stepPPE=60,brand=200,dtl=(stepPPE+brand)*o.tax,adjNA=bv-o.gw0+stepPPE+brand-dtl,adjPS=adjNA/C.dil;
const LQ=[['Cash',o.cash,1],['Receivables',50,.85],['Inventory',100,.5],['PP&E (store fit-outs, machines)',o.ppe0,.3],['Brand',brand,.1],['Goodwill',o.gw0,0]];
const lqA=LQ.reduce((a,r)=>a+r[1]*r[2],0),lqCost=40,lqClaims=o.ap0+o.debt+o.pref+o.nci,lqEq=lqA-lqCost-lqClaims;
ML.add({id:'asset-based',title:'Asset-Based Valuation',min:10,lvl:'Beginner',
sub:'Book value, adjusted net assets and liquidation value: what the company’s assets are worth on their own.',
keys:'asset based valuation book value price to book net asset value adjusted nav liquidation value floor distressed',
learn:['Book value per share and P/B','Adjusted net asset value','Liquidation value with recovery rates','Why asset values are a floor, not the answer, for Kopi Kita'],
cheat:['Book value = assets − liabilities at accounting values. P/B = price ÷ book value per share.','Adjusted NAV restates assets and liabilities to fair value (incl. unbooked intangibles).','Liquidation value = assets × recovery rates − liabilities − wind-down costs.','Best for holding companies, real estate, banks, distressed firms; weak for asset-light businesses.'],
met:[['bv','Book / share','db'],['pb','P/B','scale'],['an','Adjusted NAV / share','layers'],['lq','Liquidation / share','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(180,60,140,360,[['Cash',o.cash,'gray'],['Receivables + inventory',o.ca0,'blue'],['PP&E',o.ppe0,'blue'],['Goodwill',o.gw0,'purple']].reverse(),{title:'Assets (book)',side:'l',fmt:v=>F.n(v,0)}));
    s.push(g.stack(520,60,140,360,[['Common equity',bv,'green'],['Minority + preferred',o.nci+o.pref,'pink'],['Debt',o.debt,'orange'],['Payables',o.ap0,'gray']].reverse(),{title:'Claims',fmt:v=>F.n(v,0)}));
  }else if(si===1){
    s.push(g.bars(150,90,400,280,[o.price,bvps],{labels:['share price','book value / share'],c:['gray','green'],fmt:v=>$(v),gap:90,max:18}));
    s.push(g.panel(600,100,'Price-to-book',[`${$(o.price)} ÷ ${$(bvps)}`,`= ${F.x(o.price/bvps)}`,'','investors pay for','earning power, not','the stuff on the books'],'green',{w:230}));
  }else if(si===2){
    s.push(g.wf(40,60,620,320,[['Book\nequity',bv,'t'],['− Old\ngoodwill',-o.gw0],['PP&E at\nfair value',stepPPE],['Brand &\ncustomers',brand],['Deferred\ntax',-dtl],['Adjusted\nNAV',adjNA,'t']],{fmt:v=>F.n(v,0),gap:20}));
    s.push(g.panel(690,90,'Per share',[`${$(adjPS)}`,'','same numbers as','the goodwill lesson'],'blue',{w:160}));
  }else if(si===3){
    s.push(g.table(40,50,[{t:'Liquidation',w:260,a:'l'},{t:'Book',w:90},{t:'Recovery',w:100},{t:'Cash',w:90}],[...LQ.map(r=>({c:[r[0],F.n(r[1]),F.p(r[2],0),F.n(r[1]*r[2])]})),{c:['Cash raised','','',F.n(lqA)],b:1,top:1},{c:['− Wind-down costs','','',F.n(-lqCost)]},{c:['− Payables, debt, preferred, minority','','',F.n(-lqClaims)]},{c:['Left for common shareholders','','',lqEq>0?F.n(lqEq):'0 (short by '+F.n(-lqEq)+')'],b:1,hi:1,tone:'red'}],{rh:30}));
  }else{
    const rows=[['Liquidation',Math.max(0,lqEq)/C.dil,'red'],['Book value',bvps,'green'],['Adjusted NAV',adjPS,'blue'],['Market',o.price,'gray'],['DCF',C.dcfPx,'purple']];
    s.push(g.bars(80,90,560,280,rows.map(r=>r[1]),{labels:rows.map(r=>r[0]),c:rows.map(r=>r[2]),fmt:v=>$(v),gap:24,max:18}));
    s.push(g.panel(660,100,'Gap = intangibles',['brand loyalty, store','locations, know-how','are worth more as a','going concern'],'yellow',{w:190}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Value from the balance sheet',short:'Idea',
  b:`Instead of forecasting cash flows, add up what the company owns and subtract what it owes. On ${o.name}’s books, assets of ${F.m(C.bs0.A)} less all other claims leave <b>${F.m(bv)}</b> for common shareholders.`},
 {k:'technique',t:'Book value and P/B',short:'Book value',m:{bv:$(bvps),pb:F.x(o.price/bvps)},
  b:`Book value per share is ${$(bvps)}, but the shares trade at ${$(o.price)}: <b>${F.x(o.price/bvps)}</b> book. P/B is the go-to multiple for banks and insurers, where assets are mostly financial and carried near fair value.`},
 {k:'technique',t:'Adjusted net asset value',short:'Adjusted NAV',m:{an:$(adjPS)},
  b:`Restate everything at fair value: remove old goodwill, write PP&E up to market, add the brand and customer relationships that were never booked, and record deferred tax on the step-ups. Adjusted NAV: <b>${$(adjPS)}</b> per share. Holding companies and property firms are valued this way.`},
 {k:'problem',t:'Liquidation value',short:'Liquidation',m:{lq:$(Math.max(0,lqEq)/C.dil)},
  b:`If the stores closed tomorrow, assets would fetch fire-sale prices: used espresso machines and fit-outs recover little. After paying creditors and wind-down costs, ${lqEq>0?'only '+F.m(lqEq):'<b>nothing</b>'} is left for common shareholders.\n\nThis is the floor a distressed-debt investor or a restructuring adviser starts from.`},
 {k:'insight',t:'Floor, not answer',short:'Compare',
  b:'For an asset-light chain, asset values sit far below market and DCF values: most of the worth is in the brand and the network, which only exist as a going concern. Asset-based methods matter most when the assets <b>are</b> the business, or when the business may not survive.'}
]});

/* ======================================================= revenue multiples & PEG */
const APPS=[['DashCup',1200,300,.45],['BrewRun',900,150,.70],['QuickBean',500,160,.25],['SipNow',2100,350,.55],['CaffeExpress',400,200,.15]].map(([n,ev,r,gr])=>({n,ev,r,gr,x:ev/r}));
const reg=(()=>{const n=APPS.length,mx=APPS.reduce((a,p)=>a+p.gr,0)/n,my=APPS.reduce((a,p)=>a+p.x,0)/n;const b=APPS.reduce((a,p)=>a+(p.gr-mx)*(p.x-my),0)/APPS.reduce((a,p)=>a+(p.gr-mx)**2,0);return {b,a:my-b*mx}})();
const KG={rev:80,gr:.60,eb:-15},kgX=reg.a+reg.b*KG.gr,kgEV=kgX*KG.rev;
const PEERS2=[['BeanHouse',17,.06],['Daily Grind',15.5,.05],['Roastly',19,.09],['CupCo',13.5,.03],['Java Nation',18,.07],['Leaf & Bean',18.5,.08]];
const kPE=o.price/(C.ni0/C.dil),kGr=Math.pow(E.ni[4]/C.ni0,1/5)-1,kPEG=kPE/(kGr*100);
ML.add({id:'revenue-multiples',title:'Revenue Multiples & PEG',min:10,lvl:'Intermediate',
sub:'How to value companies with no profits yet, and how to adjust P/E for growth.',
keys:'ev revenue ev sales multiple unprofitable high growth regression peg ratio rule of 40',
learn:['Why EBITDA multiples fail for loss-makers','EV/Revenue and growth-adjusted multiples','The PEG ratio','Rule of 40 and other sanity checks'],
cheat:['EV/Revenue for companies with negative or tiny EBITDA; pick peers with similar growth & target margins.','Regress multiple on growth to price growth explicitly.','PEG = (P/E) ÷ (EPS growth in %). Below ~1 looks cheap for its growth.','Rule of 40 (software-style): growth % + EBITDA margin % ≥ 40.'],
met:[['x','Implied EV/Revenue','chart'],['ev','KopiGo EV','dollar'],['peg','KOPI PEG','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.bars(150,90,300,280,[KG.rev,KG.eb],{labels:['revenue','EBITDA'],c:['blue','red'],fmt:v=>F.m(v),gap:60,max:90}));
    s.push(g.panel(510,100,'KopiGo (delivery app)',[`revenue ${F.m(KG.rev)}, +${F.p(KG.gr,0)} a year`,`EBITDA ${F.m(KG.eb)}`,'',`EV / EBITDA = negative`,'P/E = meaningless','→ value on revenue'],'red',{w:300}));
  }else if(si===1){
    s.push(g.table(80,80,[{t:'Delivery peers',w:200,a:'l'},{t:'EV $M',w:110},{t:'Revenue',w:110},{t:'Growth',w:110},{t:'EV/Revenue',w:130}],APPS.map(p=>({c:[p.n,F.n(p.ev),F.n(p.r),F.p(p.gr,0),F.x(p.x)]})),{rh:36}));
    s.push(g.T(80,330,'Fictional peers. Multiples spread from 2x to 6x: growth explains most of the gap.',{cls:'m'}));
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[0,.8],yr:[0,8],nx:8,ny:8,ticks:1,xl:'revenue growth',yl:'EV / revenue'});
    s.push(P.svg,P.fn(x=>reg.a+reg.b*x,'blue',{cls:'dash'}),P.pts(APPS.map(p=>({x:p.gr,y:p.x,c:'blue'})),6));
    APPS.forEach(p=>s.push(g.T(P.sx(p.gr)+8,P.sy(p.x)+4,p.n,{cls:'m'})));
    s.push(g.C(P.sx(KG.gr),P.sy(kgX),8,'orange',{cls:'big'}),g.T(P.sx(KG.gr),P.sy(kgX)+26,`KopiGo ${F.x(kgX)} → ${F.m(kgEV)}`,{cls:'b',c:'orange',a:'middle'}));
  }else if(si===3){
    const rows=[...PEERS2.map(([n,pe,gr])=>[n,pe/(gr*100)]),['KOPI',kPEG]];
    s.push(g.T(60,60,'PEG = P/E ÷ EPS growth (%)',{cls:'b'}),g.hbars(60,90,620,rows,{lw:150,rh:42,c:rows.map(r=>r[0]==='KOPI'?'green':'gray'),fmt:v=>v.toFixed(2),hi:rows.length-1}));
    s.push(g.panel(690,100,'KOPI',[`P/E ${kPE.toFixed(1)}x`,`growth ${F.p(kGr)}`,`PEG ${kPEG.toFixed(2)}`],'green',{w:150}));
  }else{
    s.push(g.panel(70,80,'Rule of 40',[`KopiGo: ${F.p(KG.gr,0)} growth`,`  + ${F.p(KG.eb/KG.rev,0)} margin`,`  = ${((KG.gr+KG.eb/KG.rev)*100).toFixed(0)} → ${KG.gr+KG.eb/KG.rev>=.4?'passes':'fails'}`],'blue',{w:300}),g.panel(420,80,'Pitfalls',['revenue quality: one-off,','  low-margin or discounted?','path to profit must exist','2021: revenue multiples','  collapsed by 50–80%'],'red',{w:360}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'No profits to multiply',short:'Problem',
  b:`${o.name}’s delivery start-up, <b>KopiGo</b>, grows ${F.p(KG.gr,0)} a year but still loses money. EV/EBITDA is negative and P/E undefined. Investors value such companies on <b>revenue</b>, betting margins will come later.`},
 {k:'technique',t:'EV / Revenue',short:'Peers',
  b:'Compare with listed delivery peers. Their EV/Revenue multiples vary widely, and the fastest growers carry the highest multiples.'},
 {k:'math',t:'Price the growth explicitly',short:'Regression',m:{x:F.x(kgX),ev:F.m(kgEV)},
  b:`Fit a line of multiple against growth across peers, then read off KopiGo’s growth: about <b>${F.x(kgX)}</b> revenue, an EV of <b>${F.m(kgEV)}</b>. That is more defensible than a plain median when peers grow at very different speeds.`},
 {k:'technique',t:'The PEG ratio',short:'PEG',m:{peg:kPEG.toFixed(2)},
  b:`For profitable companies, a high P/E may simply reflect high growth. <b>PEG</b> divides P/E by expected EPS growth. ${o.name}: ${kPE.toFixed(1)}x ÷ ${(kGr*100).toFixed(1)} = <b>${kPEG.toFixed(2)}</b>, cheaper per unit of growth than its peers.`},
 {k:'tradeoff',t:'Sanity checks',short:'Checks',
  b:'Revenue multiples ignore costs entirely, so pair them with a path-to-profit check such as the <b>Rule of 40</b>, and remember how fast they can fall when markets turn.'}
]});

/* ======================================================= real options */
const RO={inv:20,pvPilot:15,p:.5,up:160,dn:60,K:100,t:2},roStatic=RO.pvPilot-RO.inv,roOpt=(RO.p*Math.max(RO.up-RO.K,0)+(1-RO.p)*Math.max(RO.dn-RO.K,0))/Math.pow(1+W,RO.t),roCommit=(RO.p*(RO.up-RO.K)+(1-RO.p)*(RO.dn-RO.K))/Math.pow(1+W,RO.t);
ML.add({id:'real-options',title:'Real Options',min:10,lvl:'Advanced',
sub:'The value of being able to wait, expand or walk away, which a static NPV misses.',
keys:'real options decision tree option to expand abandon delay flexibility black scholes strategic npv',
learn:['Why static NPV undervalues flexibility','A decision tree for a pilot project','Expanded NPV = static NPV + option value','Types of real options'],
cheat:['Expanded NPV = static NPV + value of managerial options.','Option value comes from acting only in good states: max(V − K, 0).','Types: expand, delay (wait), abandon, switch, stage.','More uncertainty → more option value (unlike in NPV).'],
met:[['st','Static NPV','alert'],['op','Option value','sparkle'],['xn','Expanded NPV','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(cfBars(g,120,100,360,240,[-RO.inv,RO.pvPilot],{labels:['invest now','PV of pilot']}));
    s.push(g.panel(540,110,'Vietnam pilot',[`10 stores: invest ${F.m(RO.inv)}`,`PV of their cash ${F.m(RO.pvPilot)}`,`static NPV ${F.m(roStatic)}`,'→ reject?'],'red',{w:260}));
  }else if(si===1||si===2){
    s.push(g.box(110,240,140,60,'Pilot','gray',{sub:`−${F.m(RO.inv)} now`}));
    s.push(g.box(400,130,170,60,'Success (50%)','green',{sub:`national PV ${F.m(RO.up)}`}),g.box(400,350,170,60,'Failure (50%)','red',{sub:`national PV ${F.m(RO.dn)}`}));
    s.push(g.A(182,225,312,140),g.A(182,255,312,345));
    s.push(g.box(700,130,220,60,'Expand: pay $100M',si===2?'green':'gray',{sub:`gain ${F.m(RO.up-RO.K)}`,hot:si===2}),g.box(700,350,220,60,'Do not expand',si===2?'green':'gray',{sub:`gain $0 (not −${F.n(RO.K-RO.dn,0)})`,hot:si===2}));
    s.push(g.A(488,130,586,130),g.A(488,350,586,350));
    s.push(g.T(430,40,'Year 2 decision: expand to 100 stores only if the pilot works',{a:'middle',cls:'b'}));
  }else if(si===3){
    s.push(g.wf(80,70,500,300,[['Static\nNPV',roStatic,'t'],['Option to\nexpand',roOpt],['Expanded\nNPV',roStatic+roOpt,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(620,90,'vs committing now',['promise to expand',`regardless: ${F.m(roCommit,1)}`,'','flexibility is worth',`${F.m(roOpt-Math.max(roCommit,0),1)} more`],'purple',{w:220}));
  }else if(si===4){
    s.push(g.table(80,70,[{t:'Option',w:180,a:'l'},{t:'Coffee-chain example',w:330,a:'l'},{t:'Financial analogue',w:180,a:'l'}],[{c:['Expand','scale up a successful pilot','call option']},{c:['Delay','wait for lease prices to fall','call (American)']},{c:['Abandon','close and sell machines','put option']},{c:['Switch','turn stores into dark kitchens','swap / exchange']},{c:['Stage','fund in phases','compound option']}],{rh:38}));
    s.push(g.T(80,320,'Option-pricing models (binomial, Black–Scholes) can value these with volatility as an input.',{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Use it for',['pilots and test markets','R&D, mining, energy, biotech','staged venture investments'],'green',{w:330}),g.panel(450,80,'Be careful',['inputs (volatility, probabilities)','  are hard to estimate','easy to justify any project','options must be real & exercisable'],'red',{w:330}));
  }
  return s.join('');
},
anim(si,t,g){if(si===2){const p=(t%2.4)/2.4;return g.dot(488,130,586,130,p,'green')}return ''},
steps:[
 {k:'problem',t:'A negative NPV pilot',short:'Static NPV',m:{st:F.m(roStatic)},
  b:`${o.name} could open 10 test stores in Vietnam for ${F.m(RO.inv)}. On their own they are worth only ${F.m(RO.pvPilot)} today: static NPV <b>${F.m(roStatic)}</b>. A pure NPV rule says no.`},
 {k:'technique',t:'Map the decision',short:'Tree',
  b:'But the pilot buys information. In two years management will know whether Vietnamese customers love the brand, and can then decide whether to roll out 100 stores for $100M.'},
 {k:'insight',t:'Only act in the good state',short:'Option',
  b:`If the pilot works, expanding gains ${F.m(RO.up-RO.K)}. If it fails, management simply does not expand: payoff zero, not a loss. That asymmetry, <b>max(value − cost, 0)</b>, is exactly an option payoff.`},
 {k:'math',t:'Expanded NPV',short:'Value',m:{op:F.m(roOpt,1),xn:F.m(roStatic+roOpt,1)},
  b:`Expected option payoff ${F.m(RO.p*(RO.up-RO.K))}, discounted two years: <b>${F.m(roOpt,1)}</b>. Expanded NPV = ${F.m(roStatic)} + ${F.m(roOpt,1)} = <b>${F.m(roStatic+roOpt,1)}</b>: do the pilot.\n\n(Simplified: discounted at WACC; option-pricing methods use risk-neutral probabilities.)`},
 {k:'technique',t:'Kinds of real options',short:'Types',
  b:'Every flexible decision is an option: to expand, wait, abandon, switch use or invest in stages. Unlike in NPV, more uncertainty makes these options <b>more</b> valuable.'},
 {k:'tradeoff',t:'Use with discipline',short:'Caveats',
  b:'Real options explain why companies run pilots and why some “negative NPV” strategic bets are rational. They are also easy to abuse: any project looks good with enough imagined options.'}
]});

/* ======================================================= choosing a method: grand football field */
const lboPx=t=>perSh(CF.maxEntry(t)*C.ebitda[0]);
const apvAt=ku=>perSh(CF.run({wacc:ku}).dcfEV+pvTS+pvTST);
const ALL=[['Asset-based','liquidation → adjusted NAV',Math.max(0,lqEq)/C.dil,adjPS,'red'],['DDM / residual income','Ke ± 0.5%',px(EL.ddmEq),px(EH.ddmEq),'pink'],['Levered DCF (FCFE)','Ke ± 0.5%',px(EL.fcfeEq),px(EH.fcfeEq),'blue'],['Unlevered DCF','WACC ± 0.5%, g ± 0.5%',ML.DCFR.lo,ML.DCFR.hi,'green'],['APV','Ku ± 0.5%',apvAt(KU+.005),apvAt(KU-.005),'green'],['Sum-of-the-parts','packaged 12x–16x',sotpAt(12),sotpAt(16),'blue'],['Trading comps','25th–75th pct',ML.COMPS.lo,ML.COMPS.hi,'gray'],['Precedents','25th–75th pct',ML.PREC.lo,ML.PREC.hi,'orange'],['LBO','IRR 22% → 18%',lboPx(.22),lboPx(.18),'purple']];
ML.add({id:'choosing-method',title:'Choosing a Valuation Method',min:9,lvl:'Intermediate',
sub:'Every method on one football field, and which ones to trust for which kind of company.',
keys:'valuation methods comparison intrinsic relative asset based triangulation football field which method',
learn:['The three families of valuation','All methods for Kopi Kita side by side','Matching methods to company types','Triangulating to a conclusion'],
cheat:['Intrinsic (DCF, FCFE, APV, DDM, RI): what cash flows justify.','Relative (comps, precedents, revenue multiples, PEG): what the market pays.','Asset-based (book, NAV, liquidation): what the assets fetch.','Use 2–3 methods suited to the company; explain the gaps.'],
met:[['n','Methods','list'],['mk','Market','target']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    const fam=[['Intrinsic','green',['Unlevered DCF','Levered DCF (FCFE)','APV','DDM','Residual income']],['Relative','blue',['Trading comps','Precedents','Revenue multiples','PEG']],['Asset-based','red',['Book value','Adjusted NAV','Liquidation']],['Special cases','purple',['Sum-of-the-parts','LBO analysis','Real options']]];
    fam.forEach(([t,c,l],i)=>{const x=125+i*205;s.push(g.box(x,90,180,50,t,c,{hot:1}));l.forEach((q,j)=>s.push(g.box(x,160+j*54,180,42,q,c,{flat:1,fs:11})))});
  }else if(si===1){
    s.push(g.ranges(20,40,820,ALL.map(r=>[r[0],r[2],r[3],r[4],r[1]]),{ax:[0,24],step:2,fmt:v=>'$'+v.toFixed(0),rh:44,lw:210,mark:o.price,markL:`market $${o.price.toFixed(2)}`}));
  }else if(si===2){
    s.push(g.table(40,60,[{t:'Company type',w:240,a:'l'},{t:'Lead methods',w:300,a:'l'},{t:'Avoid / careful',w:240,a:'l'}],[{c:['Mature, steady cash flow','DCF, comps, precedents','asset-based']},{c:['Bank / insurer','DDM, residual income, P/B','unlevered DCF, EV/EBITDA']},{c:['High-growth, loss-making','EV/Revenue, DCF w/ scenarios','P/E, EV/EBITDA']},{c:['Conglomerate','sum-of-the-parts','single multiple']},{c:['Real estate / holding co','adjusted NAV','EV/EBITDA']},{c:['Distressed','liquidation, APV','Gordon terminal value']},{c:['LBO target','LBO, APV, DCF','—']},{c:['Early-stage / R&D bets','real options, scenarios','static NPV only']}],{rh:36}));
  }else{
    s.push(g.panel(160,90,'Triangulate',['1. pick 2–3 methods that fit the company','2. run each with honest ranges','3. look for overlap; explain every gap','4. weight by reliability, not by convenience','5. state the conclusion as a range'],'green',{w:540}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Three families, plus special cases',short:'Families',m:{n:String(ALL.length)},
  b:'Every method answers one of three questions: what cash flows justify (<b>intrinsic</b>), what the market pays for similar things (<b>relative</b>), or what the assets would fetch (<b>asset-based</b>). Sum-of-the-parts, LBO analysis and real options are specialised tools built from these.'},
 {k:'insight',t:'Kopi Kita, every method',short:'All methods',m:{mk:$(o.price)},
  b:`Most methods cluster between roughly $12 and $19. Asset-based values sit far below, because Kopi Kita’s value is in its brand and stores as a going concern. The equity methods are a little lower than the unlevered DCF for the leverage reasons we saw.\n\nThe overlap of the cash-flow and market methods is where a banker would anchor a recommendation.`},
 {k:'technique',t:'Match the method to the company',short:'Which one',
  b:'There is no best method in general, only the best one for a given company. Banks are valued on book and dividends, start-ups on revenue, conglomerates by parts, distressed firms by what creditors recover.'},
 {k:'recap',t:'Triangulate',short:'Recap',
  b:'Good valuation work never relies on one number. Use the methods that fit, show the ranges, explain the gaps, and conclude with a range you can defend.'}
]});
})();
