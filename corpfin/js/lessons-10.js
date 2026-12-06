/* 10 · Case Study: How an Insurer Works. CupGuard Insurance (fictional) insures coffee shops against fire, flood,
   theft and business interruption. All figures are fictional and rounded; $M unless stated. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F;
const M=v=>F.n(v,1),M0=v=>F.n(v,0),$=v=>'$'+v.toFixed(2),P=v=>F.p(v,1);
/* ---------- the insurer ---------- */
const I={pol:50000,prem:6000,freq:.05,sev:70000,comm:.18,admin:.14,margin:.05,yield:.04,tax:.25,equity:300,ke:.10,g:.03,lagYrs:1.5,uprShare:.5};
const GWP=I.pol*I.prem/1e6,EL=I.freq*I.sev,claims=I.pol*EL/1e6,lossR=claims/GWP,expR=I.comm+I.admin,combR=lossR+expR,uw=GWP*(1-combR);
const lossRes=claims*I.lagYrs,upr=GWP*I.uprShare,flt=lossRes+upr,invInc=(flt+I.equity)*I.yield,pbt=uw+invInc,ni=pbt*(1-I.tax),roe=ni/I.equity,pb=(roe-I.g)/(I.ke-I.g);
const techPrem=EL/(1-expR-I.margin);
/* law of large numbers: CV of aggregate claims with Poisson frequency and lognormal severity (sigma s) */
const S=1.0,cv=n=>Math.sqrt(Math.exp(S*S)/(I.freq*n));
/* ---------- claims triangle (cumulative paid, $M) ---------- */
const AY=[2021,2022,2023,2024,2025],ULT=[160,165,172,175,180],PAT=[.40,.70,.85,.95,1],NOISE=[[1,1,1,1,1],[1.03,1.02,1.01,1.0],[.97,.99,1.0],[1.02,1.01],[.99]];
const TRI=AY.map((_,i)=>PAT.slice(0,5-i).map((p,j)=>ULT[i]*p*NOISE[i][j]));
const LDF=[0,1,2,3].map(j=>{let a=0,b=0;TRI.forEach(r=>{if(r.length>j+1){a+=r[j+1];b+=r[j]}});return a/b});
const CDF=[0,1,2,3,4].map(j=>LDF.slice(j).reduce((a,b)=>a*b,1));
const ULTe=TRI.map(r=>r[r.length-1]*CDF[r.length-1]),PAID=TRI.map(r=>r[r.length-1]),RES=ULTe.map((u,i)=>u-PAID[i]),resTot=RES.reduce((a,b)=>a+b,0);
/* ---------- reinsurance ---------- */
const QS=.30,XL={ret:15,lim:30,cost:6},CAT=60,xlRec=Math.min(Math.max(CAT-XL.ret,0),XL.lim);
/* ---------- capital (simplified, illustrative factors) ---------- */
const inv=flt+I.equity,risk=[['Premium & catastrophe risk',.20*GWP,'orange'],['Reserve risk',.15*lossRes,'purple'],['Market risk (investments)',.08*inv,'blue']],div=.20;
const scrRaw=risk.reduce((a,r)=>a+r[1],0),scr=scrRaw*(1-div),solv=I.equity/scr;
const scrRe=(risk[0][1]*.6+risk[1][1]+risk[2][1])*(1-div),solvRe=I.equity/scrRe;
const bars2=(g,x,y,w,h,vals,o2={})=>g.bars(x,y,w,h,vals,o2);

/* ======================================================= the business model */
ML.add({id:'ins-model',title:'The Case: How an Insurer Makes Money',min:9,lvl:'Beginner',
sub:'CupGuard collects premiums today and pays claims later. Two engines: underwriting and investing the money in between.',
keys:'insurance business model premium claims float underwriting investment income property casualty life insurance policyholders',
learn:['The flow of money through an insurer','Property & casualty vs life insurance','The two profit engines','Why insurers are different from other companies'],
cheat:['Customers pay premiums upfront; claims are paid months or years later.','Profit = underwriting result (premiums − claims − expenses) + investment income on the money held meanwhile (“float”).','P&C insurers cover events (fire, flood, liability); life insurers cover lives and savings over decades.','Most of an insurer’s balance sheet is policyholders’ money, which changes how it is analysed and valued.'],
met:[['gwp','Premiums a year','dollar'],['pol','Policies','users'],['flt','Float','bank']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,220,190,70,'50,000 cafés','green',{sub:'pay premiums'}),g.box(430,220,200,80,'CupGuard','blue',{sub:'pools the risk',hot:1}),g.box(720,140,200,60,'Claims','red',{sub:'the unlucky few'}),g.box(720,310,200,60,'Investments','purple',{sub:'bonds, deposits'}));
    s.push(g.A(247,220,328,220,{c:'green',l:'premiums',lt:'green'}),g.A(532,200,618,150,{c:'red'}),g.A(532,240,618,300,{c:'purple'}),g.A(618,320,532,255,{c:'purple',dash:1,curve:30}));
    s.push(g.T(430,420,'Premiums arrive now; claims are paid later. The money in between is invested.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(80,70,[{t:'',w:200,a:'l'},{t:'Property & casualty (P&C)',w:270,a:'l'},{t:'Life & health',w:240,a:'l'}],[{c:['Covers','fire, flood, theft, liability','death, illness, savings, pensions']},{c:['Contract length','usually 1 year','10–40 years']},{c:['Claims timing','months to a few years','decades']},{c:['Key risk','catastrophes, claim inflation','interest rates, longevity']},{c:['CupGuard','✓ insures coffee shops','—']}],{rh:38}));
  }else if(si===2){
    s.push(g.wf(80,60,520,320,[['Under-\nwriting',uw,'t'],['Investment\nincome',invInc],['Pre-tax\nprofit',pbt,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(640,80,'Two engines',['1. price risk well','   (premiums > claims','    + expenses)','2. invest the float','   prudently'],'blue',{w:200}));
  }else{
    s.push(g.panel(70,80,'Unusual features',['costs (claims) known only later','liabilities are mostly estimates','debt-like money from customers','regulated capital requirements'],'yellow',{w:330}),g.panel(450,80,'So analysts use',['combined ratio, not gross margin','reserve development','solvency ratio, not leverage','P/B and ROE, not EV/EBITDA'],'green',{w:330}));
  }
  return s.join('');
},
anim(si,t,g){if(si===0){const p=(t%2.4)/2.4;return g.dot(247,220,328,220,p,'green')+g.dot(532,240,618,300,p,'purple')}return ''},
steps:[
 {k:'setup',t:'Meet CupGuard',short:'The insurer',m:{gwp:F.m(GWP),pol:F.n(I.pol)},
  b:`<b>CupGuard Insurance</b> (fictional) covers ${F.n(I.pol)} coffee shops against fire, flood, theft and the income lost while a café is closed for repairs. Each pays about $${F.n(I.prem)} a year: <b>${F.m(GWP)}</b> of premiums.\n\nEvery year a few hundred cafés suffer a loss; the premiums of the many pay for the claims of the few.`},
 {k:'technique',t:'Two kinds of insurer',short:'P&C vs life',
  b:'<b>Property & casualty</b> insurers like CupGuard sell short contracts against events. <b>Life</b> insurers make promises lasting decades, so they look more like asset managers. This case follows a P&C insurer; the life differences are noted along the way.'},
 {k:'insight',t:'Two profit engines',short:'Engines',m:{flt:F.m(flt)},
  b:`CupGuard earns money twice: from <b>underwriting</b> (charging more than claims and costs) and from <b>investing</b> the premiums it holds before claims are paid. That pool of policyholders’ money, about ${F.m(flt)}, is called the <b>float</b>.`},
 {k:'recap',t:'Why insurers need their own toolkit',short:'Different',
  b:'An insurer’s costs are known only after the fact and its biggest liabilities are estimates. The next lessons build the tools: pricing, the combined ratio, float, reserves, reinsurance, capital and valuation.'}
]});

/* ======================================================= underwriting & pricing */
ML.add({id:'ins-pricing',title:'Pricing a Policy & the Law of Large Numbers',min:11,lvl:'Intermediate',
sub:'Expected loss = frequency × severity, plus expenses and a margin. Pooling many policies makes the total predictable.',
keys:'insurance pricing premium expected loss frequency severity loading technical premium law of large numbers pooling diversification adverse selection',
learn:['Expected loss: frequency × severity','Loading for expenses and profit','Why pooling makes losses predictable','Adverse selection and moral hazard'],
cheat:['Expected loss per policy = claim frequency × average claim size.','Technical premium = expected loss ÷ (1 − expense ratio − target margin).','The variability of the pool’s total loss shrinks with √N (law of large numbers).','Adverse selection: high-risk customers buy more; moral hazard: insured customers take less care.'],
met:[['el','Expected loss / café','alert'],['tp','Technical premium','dollar'],['cv','Volatility (50k policies)','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,200,190,70,'Frequency','orange',{sub:`${P(I.freq)} of cafés claim`}),g.box(300,200,36,36,'×','gray',{flat:1}),g.box(450,200,190,70,'Severity','red',{sub:`$${F.n(I.sev)} average`}),g.box(600,200,36,36,'=','gray',{flat:1}),g.box(740,200,190,70,'Expected loss','purple',{sub:`$${F.n(EL)} per café`,hot:1}));
    s.push(g.T(430,320,'Estimated from years of claims data on similar cafés: location, kitchen type, sprinklers, flood zone.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.stack(330,50,160,370,[['Expected loss',EL,'purple'],['Broker commission',techPrem*I.comm,'orange'],['Admin costs',techPrem*I.admin,'yellow'],['Profit margin',techPrem*I.margin,'green']],{title:`Technical premium $${F.n(techPrem)}`,fmt:v=>'$'+F.n(v)}));
    s.push(g.panel(600,100,'Pricing formula',['premium = expected loss','  ÷ (1 − expenses − margin)',`= ${F.n(EL)} ÷ (1 − ${P(expR)} − ${P(I.margin)})`,`= $${F.n(techPrem)}`,'',`charged: $${F.n(I.prem)}`],'blue',{w:240}));
  }else if(si===2){
    const ns=[100,1000,10000,I.pol];
    s.push(g.T(60,50,'How much can the pool’s total claims swing from year to year? (±1 standard deviation)',{cls:'b'}));
    s.push(g.bars(80,90,560,280,ns.map(cv),{labels:ns.map(n=>F.n(n)+' policies'),c:['red','orange','yellow','green'],fmt:v=>'±'+F.p(v,0),gap:30,max:.8}));
    s.push(g.panel(670,100,'√N rule',['4x more policies','→ swings halve','','CupGuard: ±'+F.p(cv(I.pol),1)],'green',{w:170}));
  }else if(si===3){
    s.push(g.T(430,40,'Simulated loss ratio, 20 years: small pool vs CupGuard',{a:'middle',cls:'b'}));
  }else{
    s.push(g.panel(70,80,'Adverse selection',['riskiest cafés are keenest to','buy cover; if priced at the','average, CupGuard attracts the','worst risks and loses money','→ rate by risk, inspect'],'red',{w:330}),g.panel(450,80,'Moral hazard',['insured owners may take less','care (no fire drills)','→ deductibles, sprinkler','  discounts, exclusions'],'orange',{w:330}));
  }
  return s.join('');
},
setup(){const r=U.rng(11);this.sim=[100,I.pol].map(n=>U.range(20).map(()=>Math.max(0,lossR*(1+U.gauss(r)*cv(n)))));},
anim(si,t,g){
  if(si!==3)return '';
  const Pl=g.plot({x:90,y:60,w:600,h:320,xr:[0,20],yr:[0,2],nx:10,ny:4,xl:'year',yl:'loss ratio'});
  const k=Math.min(20,Math.floor(t*3)+1);let s=Pl.svg+Pl.line([[0,1],[20,1]],'red',{cls:'dash thin'})+g.T(Pl.sx(19.5),Pl.sy(1)-6,'100%: losing money',{a:'end',cls:'m',c:'red'});
  [0,.5,1,1.5,2].forEach(v=>s+=g.T(Pl.x-8,Pl.sy(v)+4,F.p(v,0),{a:'end',cls:'m'}));
  [['red',this.sim[0],'100 policies'],['green',this.sim[1],'50,000 policies']].forEach(([c,a,l])=>{const pts=a.slice(0,k).map((v,i)=>[i+.5,Math.min(v,2)]);s+=Pl.line(pts,c,{w:2.5})+Pl.pts(pts.map(([x,y])=>({x,y,c})),4)+g.T(700,c==='red'?120:160,l,{cls:'b',c})});
  return s;
},
steps:[
 {k:'math',t:'Expected loss',short:'Expected loss',m:{el:'$'+F.n(EL)},
  b:`If ${P(I.freq)} of cafés claim each year and the average claim is $${F.n(I.sev)}, each policy costs CupGuard <b>$${F.n(EL)}</b> in expected claims. Actuaries estimate both numbers from claims history, adjusted for each café’s risk features.`},
 {k:'math',t:'Loading for costs and profit',short:'Premium',m:{tp:'$'+F.n(techPrem)},
  b:`On top of expected claims the premium must cover broker commission (${P(I.comm)}), administration (${P(I.admin)}) and a profit margin. Dividing by what is left gives the <b>technical premium</b>: $${F.n(techPrem)}. CupGuard charges $${F.n(I.prem)}, close to it.`},
 {k:'insight',t:'The law of large numbers',short:'Pooling',m:{cv:'±'+F.p(cv(I.pol),1)},
  b:`One café’s loss is unpredictable; the total of many is not. Total claims swing by about ±${F.p(cv(100),0)} a year with 100 policies, but only ±${F.p(cv(I.pol),1)} with ${F.n(I.pol)}. Pooling is the product an insurer sells.`},
 {k:'insight',t:'See it',short:'Simulation',
  b:'Each line is 20 simulated years. The small insurer swings from profit to ruin; CupGuard’s loss ratio barely moves. Correlated risks break this: one storm can hit many cafés at once, which is why reinsurance exists (lesson 10.6).'},
 {k:'problem',t:'When pooling fails',short:'Selection',
  b:'Pooling assumes the insurer knows who it is insuring. If the riskiest customers buy most (<b>adverse selection</b>) or insured customers become careless (<b>moral hazard</b>), losses exceed the price. Underwriting rules, inspections, deductibles and exclusions defend against both.'}
]});

/* ======================================================= combined ratio */
const YRS=[['2021',.62,.32],['2022',.66,.33],['2023',.57,.32],['2024',.71,.31],['2025',lossR,expR]];
ML.add({id:'combined-ratio',title:'Loss Ratio, Expense Ratio & Combined Ratio',min:10,lvl:'Beginner',
sub:'The single number that tells you whether an insurer makes money from insurance itself.',
keys:'combined ratio loss ratio expense ratio underwriting profit earned premium written premium unearned premium',
learn:['Written vs earned premium','Loss ratio and expense ratio','The combined ratio and underwriting profit','Reading a five-year trend'],
cheat:['Loss ratio = claims incurred ÷ earned premium. Expense ratio = expenses ÷ premium.','Combined ratio = loss ratio + expense ratio. Below 100% = underwriting profit.','Earned premium = the part of written premium for cover already provided; the rest is the unearned premium reserve.','An insurer with a combined ratio above 100% can still be profitable thanks to investment income.'],
met:[['lr','Loss ratio','alert'],['er','Expense ratio','dollar'],['cr','Combined ratio','scale'],['uw','Underwriting profit','check']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){
    const Pl=g.plot({x:90,y:60,w:600,h:300,xr:[0,24],yr:[0,7000],nx:8,ny:7,xl:'months after the café buys a 12-month policy on 1 July',yl:'$'});
    s.push(Pl.svg,Pl.line([[0,I.prem],[12,I.prem],[12,0]],'gray',{cls:'dash'}),Pl.line([[0,0],[12,I.prem]],'green',{w:3}),Pl.line([[0,I.prem],[12,0]],'orange',{w:3}));
    s.push(g.T(Pl.sx(6),Pl.sy(I.prem*.5)-30,'earned',{cls:'b',c:'green'}),g.T(Pl.sx(2),Pl.sy(I.prem*.85),'unearned (still owed as cover)',{cls:'b',c:'orange'}),g.T(Pl.sx(6),Pl.sy(I.prem)-8,'written: $6,000 on day 1',{a:'middle',cls:'m'}),g.L([[Pl.sx(6),Pl.y],[Pl.sx(6),Pl.y+Pl.h]],'blue',{cls:'dot'}),g.T(Pl.sx(6)+4,Pl.y+Pl.h-8,'31 Dec: half earned',{cls:'b',c:'blue'}));
  }else if(si===1){
    s.push(g.wf(60,60,560,320,[['Earned\npremium',GWP,'t'],['Claims',-claims],['Commission',-GWP*I.comm],['Admin',-GWP*I.admin],['Underwriting\nprofit',uw,'t']],{fmt:v=>F.n(v,1),gap:24}));
    s.push(g.panel(650,80,'Ratios',[`loss     ${P(lossR)}`,`expense  ${P(expR)}`,`combined ${P(combR)}`],'blue',{w:190}));
  }else if(si===2){
    const x0=90,bw=90,gp=40,h=300,y0=60,mx=1.1;
    YRS.forEach(([y,l,e],i)=>{const x=x0+i*(bw+gp);s.push(g.R(x,y0+h-l/mx*h,bw,l/mx*h,{fill:'color-mix(in srgb,var(--red) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.2}),g.R(x,y0+h-(l+e)/mx*h,bw,e/mx*h,{fill:'color-mix(in srgb,var(--yellow) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.2}),g.T(x+bw/2,y0+h-(l+e)/mx*h-6,P(l+e),{a:'middle',cls:'b',c:l+e>1?'red':null}),g.T(x+bw/2,y0+h+16,y,{a:'middle',cls:'m'}))});
    const y100=y0+h-1/mx*h;s.push(g.L([[x0-10,y100],[x0+5*(bw+gp)-30,y100]],'red',{w:2,cls:'dash'}),g.T(x0+5*(bw+gp)-26,y100+4,'100%',{cls:'b',c:'red'}));
    s.push(g.R(90,30,12,12,{fill:'var(--red)'}),g.T(108,40,'loss ratio',{cls:'m'}),g.R(200,30,12,12,{fill:'var(--yellow)'}),g.T(218,40,'expense ratio',{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Reading it',['< 95%: strong underwriting','95–100%: thin margin','> 100%: paying to write business;','  relies on investment income','compare within the same line'],'blue',{w:340}),g.panel(450,80,'Why it moves',['catastrophe years (2024 storm)','claim inflation (repair costs)','price cycles: soft vs hard','  markets','reserve releases (lesson 10.5)'],'orange',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Written vs earned premium',short:'Earned',
  b:'A café that buys a one-year policy on 1 July pays $6,000 upfront: that is <b>written</b> premium. By 31 December CupGuard has provided only half a year of cover, so only half is <b>earned</b>; the rest sits on the balance sheet as an <b>unearned premium reserve</b>, owed as future cover.'},
 {k:'math',t:'From premium to underwriting profit',short:'Ratios',m:{lr:P(lossR),er:P(expR),cr:P(combR),uw:F.m(uw,1)},
  b:`Of ${F.m(GWP)} of earned premium, claims take ${F.m(claims,1)} (<b>loss ratio</b> ${P(lossR)}) and commissions and admin take ${P(expR)} (<b>expense ratio</b>). Together: a <b>combined ratio</b> of ${P(combR)}, leaving ${F.m(uw,1)} of underwriting profit.`},
 {k:'insight',t:'Five years of combined ratios',short:'Trend',
  b:'In 2024 a storm pushed CupGuard above 100%: it paid out more than it earned from insurance. Analysts look at the trend and the average across the cycle, not one year.'},
 {k:'recap',t:'The insurer’s gross margin',short:'Recap',
  b:'The combined ratio plays the role gross margin plays elsewhere. Below 100% the insurance itself is profitable; above 100% the insurer is relying on investment income to make up the difference.'}
]});

/* ======================================================= float & investment income */
ML.add({id:'ins-float',title:'Float & Investment Income',min:10,lvl:'Intermediate',
sub:'Policyholders’ money held between premium and claim: a liability that works like cheap funding.',
keys:'float investment income insurance reserves cost of float duration matching asset liability management buffett',
learn:['Where float comes from','Investment income on float and capital','The cost of float','Matching investments to liabilities'],
cheat:['Float = unearned premium reserve + claims reserves (money held for policyholders).','Cost of float = underwriting loss ÷ float; an underwriting profit means negative-cost funding.','Insurers invest mostly in high-quality bonds matched to when claims fall due.','Life insurers have much longer float and much bigger interest-rate exposure.'],
met:[['fl','Float','bank'],['ii','Investment income','trend'],['cf','Cost of float','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(320,60,170,360,[['Claims reserves (owed, not yet paid)',lossRes,'purple'],['Unearned premium reserve',upr,'orange']],{title:`Float ${F.m(flt)}`,fmt:v=>F.m(v)}));
    s.push(g.panel(560,110,'Why it exists',['claims are paid on average',`~${I.lagYrs} years after the event`,'premiums are paid upfront','','the money waits on','CupGuard’s balance sheet'],'blue',{w:260}));
  }else if(si===1){
    s.push(g.wf(80,60,520,320,[['Float',flt*I.yield,'t'],['Own capital',I.equity*I.yield],['Investment\nincome',invInc,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(640,80,'Portfolio',[`invested ${F.m(inv)}`,`yield ${P(I.yield)}`,'mostly government &','high-grade bonds'],'purple',{w:200}));
  }else if(si===2){
    const rows=[['CupGuard 2025',-(uw/flt)],['2024 (storm)',(.71+.31-1)*GWP/flt],['Bank deposit rate',.035],['Kopi Kita debt',.06]];
    s.push(g.T(60,60,'What does each source of funding cost per year?',{cls:'b'}),g.hbars(60,90,700,rows.map(r=>[r[0],Math.abs(r[1])]),{lw:200,rh:52,c:['green','red','gray','gray'],fmt:(v)=>F.p(v,1)}));
    s.push(g.T(60,330,`2025: an underwriting profit means CupGuard is <i>paid</i> ${P(uw/flt)} to hold the float, a negative cost.`.replace(/<\/?i>/g,''),{cls:'b',c:'green'}),g.T(60,350,`2024: a ${P(.71+.31)} combined ratio made the float cost ${P((.71+.31-1)*GWP/flt)}.`,{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Asset–liability matching',['claims due in 1–3 years →','short and medium bonds','life insurers: 20–30 year','  promises → long bonds','mismatch = interest-rate risk'],'blue',{w:340}),g.panel(450,80,'Risk limits',['regulators charge capital for','  risky assets (lesson 10.7)','equities, property, credit','  allowed in moderation'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Where the float comes from',short:'Float',m:{fl:F.m(flt)},
  b:`Premiums arrive upfront and claims are paid on average ${I.lagYrs} years later. Meanwhile CupGuard holds the money: unearned premiums plus reserves for claims that have happened but are not yet paid. That <b>float</b> is ${F.m(flt)}, more than its own capital of ${F.m(I.equity)}.`},
 {k:'math',t:'Investment income',short:'Investing',m:{ii:F.m(invInc,1)},
  b:`CupGuard invests the float and its own capital, mostly in bonds, at about ${P(I.yield)}: <b>${F.m(invInc,1)}</b> a year. Together with ${F.m(uw,1)} of underwriting profit, pre-tax profit is ${F.m(pbt,1)}.`},
 {k:'insight',t:'The cost of float',short:'Cost',m:{cf:P(-uw/flt)},
  b:'Float is a liability: the money belongs to policyholders. Its cost is the underwriting result. When the combined ratio is below 100%, the float costs less than nothing: customers effectively pay CupGuard to hold their money. Warren Buffett built Berkshire Hathaway on exactly this.'},
 {k:'tradeoff',t:'Invest to match the promises',short:'Matching',
  b:'Because the float must pay claims, investments are matched to when claims fall due and kept mostly in safe bonds. Reaching for yield with risky assets can sink an insurer just when claims spike.'}
]});

/* ======================================================= reserves & the claims triangle */
ML.add({id:'ins-reserves',title:'Claims Reserves & the Loss Triangle',min:12,lvl:'Advanced',
sub:'An insurer’s biggest liability is an estimate. The chain-ladder method projects what past years will finally cost.',
keys:'claims reserves ibnr incurred but not reported loss triangle chain ladder development factors reserve releases reserve strengthening actuary',
learn:['Why reserves are estimates','Reading a claims development triangle','The chain-ladder method','How reserve changes hit profit'],
cheat:['Reserves = expected future payments on claims already incurred, including IBNR (incurred but not reported).','Triangle: each accident year’s cumulative claims by development year.','Chain ladder: average age-to-age factors → project each year to ultimate → reserve = ultimate − paid so far.','Releasing reserves boosts profit; strengthening cuts it. Persistent releases or additions say a lot about management.'],
met:[['rs','Indicated reserves','bank'],['f1','Year 1→2 factor','scale']],
draw(si,g){
  const s=[];const cols=[{t:'Accident year',w:130,a:'l'},...[1,2,3,4,5].map(d=>({t:'Dev '+d,w:100}))];
  if(si===0){
    s.push(g.timeline(110,190,640,[['Storm hits','accident date'],['Reported','weeks later'],['Assessed','repair quotes'],['Paid in parts','over 1–3 years'],['Closed','final cost known']],{on:3,done:3,c:'purple',alt:1}));
    s.push(g.T(430,320,'Until the last claim closes, an accident year’s true cost is an estimate.',{a:'middle',cls:'m'}));
  }else if(si===1||si===2){
    const rows=TRI.map((r,i)=>({c:[String(AY[i]),...[0,1,2,3,4].map(j=>r[j]!=null?M(r[j]):(si===2?M(PAID[i]*CDF[r.length-1]/CDF[j]*1):''))],cc:[null,...[0,1,2,3,4].map(j=>r[j]==null&&si===2?'blue':null)]}));
    s.push(g.table(40,50,cols,rows,{rh:34}));
    s.push(g.table(40,260,[{t:'Age-to-age factor',w:130,a:'l'},{t:'1→2',w:100},{t:'2→3',w:100},{t:'3→4',w:100},{t:'4→5',w:100},{t:'',w:100}],[{c:['weighted average',...LDF.map(f=>f.toFixed(3)),''],b:1}],{rh:34}));
    s.push(g.T(40,350,si===1?'Cumulative claims paid ($M). Each row is one year’s claims, maturing to the right.':'Blue: projected by multiplying the latest value by the remaining factors.',{cls:'m'}));
  }else if(si===3){
    s.push(g.table(60,60,[{t:'Accident year',w:150,a:'l'},{t:'Paid to date',w:140},{t:'Projected ultimate',w:170},{t:'Reserve needed',w:150}],[...AY.map((y,i)=>({c:[String(y),M(PAID[i]),M(ULTe[i]),M(RES[i])]})),{c:['Total','','',M(resTot)],b:1,hi:1,top:1}],{rh:34}));
    s.push(g.T(60,320,'Recent years carry most of the reserve: most of their claims are still to be paid.',{cls:'m'}));
  }else{
    s.push(g.bars(130,90,440,280,[resTot*1.05,resTot,resTot*.95],{labels:['booked +5%','indicated','booked −5%'],c:['orange','blue','green'],fmt:v=>F.m(v,0),gap:50}));
    s.push(g.panel(610,100,'Profit swing',[`±5% of reserves`,`= ±${F.m(resTot*.05,1)}`,`vs pre-tax profit`,`of ${F.m(pbt,1)}`,'','small estimate, big effect'],'red',{w:220}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Costs known only later',short:'Timing',
  b:'When a storm floods cafés in December, claims arrive over the following weeks, repairs take months and some claims end in disputes. CupGuard must book the expected cost now. Part of it is for claims not even reported yet: <b>IBNR</b>, “incurred but not reported”.'},
 {k:'technique',t:'The loss triangle',short:'Triangle',m:{f1:LDF[0].toFixed(3)},
  b:`Arrange claims paid by <b>accident year</b> (rows) and <b>development year</b> (columns). Older years are complete; recent ones have only a year or two of history, which is why the table is a triangle. The ratio between columns, here ${LDF[0].toFixed(2)} from year 1 to year 2, shows how claims grow as a year matures.`},
 {k:'math',t:'Chain ladder: fill the triangle',short:'Chain ladder',
  b:'Assume each young year will develop like the older ones did: multiply its latest figure by the average factors still ahead. This fills in the blue part of the triangle with projected payments.'},
 {k:'solution',t:'Reserves needed',short:'Reserves',m:{rs:F.m(resTot,1)},
  b:`Projected ultimate cost minus what has been paid so far gives the reserve for each year: <b>${F.m(resTot,1)}</b> in total. Actuaries cross-check with other methods (such as Bornhuetter–Ferguson) and add judgement.`},
 {k:'tradeoff',t:'A small estimate, a big swing',short:'Sensitivity',
  b:`Booking reserves just 5% higher or lower moves profit by ${F.m(resTot*.05,1)}, a quarter of pre-tax profit. Later <b>releases</b> (reserves were too high) flatter profit; <b>strengthening</b> hurts it. Analysts watch reserve development as closely as the combined ratio.`}
]});

/* ======================================================= reinsurance */
ML.add({id:'reinsurance',title:'Reinsurance',min:10,lvl:'Intermediate',
sub:'Insurance for insurers: sharing big or correlated risks so one storm cannot sink the company.',
keys:'reinsurance quota share excess of loss catastrophe retention limit ceding commission cat bond gross net',
learn:['Why insurers buy insurance','Quota share: share every policy','Excess of loss: cap big losses','The cost of reinsurance vs capital saved'],
cheat:['Quota share: cede a fixed % of premiums and claims (often with a ceding commission back).','Excess of loss: reinsurer pays losses above a retention, up to a limit, per risk or per event.','Gross = before reinsurance; net = after.','Reinsurance costs margin but reduces volatility and the capital an insurer must hold.'],
met:[['ev','Storm loss (gross)','alert'],['nt','Net after XoL','check'],['ct','XoL cost / yr','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(170,220,190,70,'Cafés','green',{sub:'many small risks'}),g.box(430,220,190,70,'CupGuard','blue',{sub:'primary insurer',hot:1}),g.box(700,220,200,70,'Reinsurer','purple',{sub:'global, diversified'}));
    s.push(g.A(267,220,333,220,{c:'green'}),g.A(527,220,598,220,{c:'blue',l:'cedes part of the risk',lt:'blue'}));
    s.push(g.T(430,340,'One storm can damage hundreds of cafés in the same city: the risks are correlated.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(80,70,[{t:`Quota share ${F.p(QS,0)}`,w:240,a:'l'},{t:'Gross',w:130},{t:'Ceded',w:130},{t:'Net',w:130}],[{c:['Premiums',M(GWP),M(-GWP*QS),M(GWP*(1-QS))]},{c:['Claims',M(-claims),M(claims*QS),M(-claims*(1-QS))]},{c:['Ceding commission (25% of ceded)','',M(GWP*QS*.25),'']},{c:['Storm year: claims +$60M',M(-claims-CAT),M((claims+CAT)*QS),M(-(claims+CAT)*(1-QS))],tone:'red'}],{rh:38}));
    s.push(g.T(80,270,'Every policy is shared: smaller, steadier, but CupGuard gives up 30% of the profit too.',{cls:'b'}));
  }else if(si===2){
    const sx=v=>100+v/70*620;
    s.push(g.R(sx(0),180,sx(XL.ret)-sx(0),60,{fill:'color-mix(in srgb,var(--blue) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.3}),g.T((sx(0)+sx(XL.ret))/2,215,`CupGuard ${F.m(XL.ret)}`,{a:'middle',cls:'b'}));
    s.push(g.R(sx(XL.ret),180,sx(XL.ret+XL.lim)-sx(XL.ret),60,{fill:'color-mix(in srgb,var(--purple) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.3}),g.T((sx(XL.ret)+sx(XL.ret+XL.lim))/2,215,`reinsurer pays next ${F.m(XL.lim)}`,{a:'middle',cls:'b'}));
    s.push(g.R(sx(XL.ret+XL.lim),180,sx(CAT)-sx(XL.ret+XL.lim),60,{fill:'color-mix(in srgb,var(--blue) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.3}),g.T((sx(XL.ret+XL.lim)+sx(CAT))/2,215,'above limit: CupGuard',{a:'middle',cls:'b'}));
    [0,15,30,45,60].forEach(v=>s.push(g.T(sx(v),262,'$'+v+'M',{a:'middle',cls:'m'})));
    s.push(g.T(100,150,`Catastrophe excess of loss: ${F.m(XL.lim)} xs ${F.m(XL.ret)} per event. A ${F.m(CAT)} storm:`,{cls:'b'}));
    s.push(g.pill(430,320,`gross ${F.m(CAT)} → reinsurer ${F.m(xlRec)} → net ${F.m(CAT-xlRec)}`,'purple',{fs:13}));
  }else if(si===3){
    const nNo=pbt-CAT,nX=pbt-XL.cost-(CAT-xlRec);
    s.push(g.table(80,70,[{t:'Pre-tax profit, $M',w:260,a:'l'},{t:'No reinsurance',w:170},{t:'With cat XoL',w:170}],[{c:['Normal year',M(pbt),M(pbt-XL.cost)]},{c:['Storm year',M(nNo),M(nX)],tone:'red'},{c:['Swing',M(CAT),M(CAT-xlRec)],b:1}],{rh:40}));
    s.push(g.T(80,240,`CupGuard pays ${F.m(XL.cost)} a year to halve the worst-year hit: profit becomes far steadier.`,{cls:'b'}));
  }else{
    s.push(g.panel(70,80,'Benefits',['caps catastrophe losses','smooths profit','frees capital (lesson 10.7)','reinsurer’s expertise & data'],'green',{w:330}),g.panel(450,80,'Costs & risks',['reinsurers need a margin too','counterparty risk: will the','  reinsurer pay?','prices spike after big cat years'],'red',{w:330}));
  }
  return s.join('');
},
anim(si,t,g){if(si===0){const p=(t%2.4)/2.4;return g.dot(527,220,598,220,p,'blue')+g.dot(267,220,333,220,p,'green')}return ''},
steps:[
 {k:'problem',t:'Correlated risk',short:'Why',
  b:'Pooling works when losses are independent. A single storm or earthquake hits many cafés at once, and no amount of pooling within one city fixes that. Insurers therefore pass part of their risk to <b>reinsurers</b>, which pool catastrophes across the whole world.'},
 {k:'technique',t:'Quota share',short:'Quota share',
  b:`In a <b>quota share</b> CupGuard cedes ${F.p(QS,0)} of every policy: ${F.p(QS,0)} of premiums and ${F.p(QS,0)} of claims, and receives a ceding commission to cover its costs. Results become smaller and steadier, but so does the profit.`},
 {k:'technique',t:'Excess of loss',short:'Excess of loss',m:{ev:F.m(CAT),nt:F.m(CAT-xlRec)},
  b:`A <b>catastrophe excess of loss</b> treaty pays only for big events: here losses above ${F.m(XL.ret)} per event, up to ${F.m(XL.lim)} more. A ${F.m(CAT)} storm costs CupGuard ${F.m(CAT-xlRec)} instead of ${F.m(CAT)}.`},
 {k:'math',t:'Worth the cost?',short:'Effect',m:{ct:F.m(XL.cost)},
  b:`The cover costs ${F.m(XL.cost)} a year, lowering normal-year profit. In return a storm year no longer wipes out most of the year’s earnings. Steadier profit, less capital needed and better sleep: that is what the premium buys.`},
 {k:'recap',t:'Reinsurance in practice',short:'Recap',
  b:'Most insurers buy a programme of several layers. When catastrophe years pile up, reinsurance prices rise sharply, which flows through to what cafés pay for their own cover.'}
]});

/* ======================================================= capital & solvency */
ML.add({id:'ins-capital',title:'Capital & Solvency',min:11,lvl:'Advanced',
sub:'How regulators decide how much capital an insurer must hold, and how to read a solvency ratio.',
keys:'insurance capital solvency ratio solvency ii scr risk based capital rbc own funds regulatory capital diversification',
learn:['Why insurers must hold capital','Risk-based capital requirements','The solvency ratio','How reinsurance and investments change it'],
cheat:['Required capital is set by risk: premium & catastrophe, reserve, market, credit, operational risks, with diversification credit.','Solvency ratio = available capital (own funds) ÷ required capital; regulators intervene below 100%, firms target well above.','Examples of regimes: Solvency II in the EU (calibrated to a 1-in-200-year loss over one year), risk-based capital (RBC) in the US; others differ.','Reinsurance and safer investments lower required capital.'],
met:[['rq','Required capital','alert'],['sr','Solvency ratio','scale'],['sr2','With quota share','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.panel(160,100,'Why capital?',['premiums are priced for the average year','capital must absorb the bad years','so claims are paid even after a','1-in-200-year disaster'],'yellow',{w:540}));
  }else if(si===1){
    s.push(g.wf(40,60,620,320,[...risk.map(([l,v])=>[l.replace(' (investments)','').replace(' & ','\n& ').replace(' risk',' risk'),v]),['Diversi-\nfication',-scrRaw*div],['Required\ncapital',scr,'t']].map((r,i)=>i===0?[r[0],r[1],'t']:r),{fmt:v=>F.n(v,0),gap:20}));
    s.push(g.panel(680,80,'Illustrative factors',['20% × premiums','15% × reserves','8% × investments','− 20% diversification'],'gray',{w:170}));
  }else if(si===2){
    s.push(g.bars(150,90,400,280,[I.equity,scr],{labels:['own funds (capital)','required capital'],c:['green','red'],fmt:v=>F.m(v,0),gap:90}));
    s.push(g.panel(600,100,'Solvency ratio',[`${F.m(I.equity)} ÷ ${F.m(scr)}`,`= ${F.p(solv,0)}`,'','< 100%: regulator steps in','typical target 150–200%+'],'blue',{w:240}));
  }else if(si===3){
    s.push(g.bars(150,90,400,280,[solv,solvRe],{labels:['today','with reinsurance'],c:['blue','green'],fmt:v=>F.p(v,0),gap:90,max:4}));
    s.push(g.panel(600,100,'Levers',['buy reinsurance','safer investments','write less business','raise or retain capital'],'green',{w:220}));
  }else{
    s.push(g.panel(70,80,'Regimes differ',['EU & UK: Solvency II / UK regime','US: NAIC risk-based capital','many others: own versions','details change: check current','  local rules'],'blue',{w:340}),g.panel(450,80,'Return on equity',[`net income ${F.m(ni,1)}`,`÷ capital ${F.m(I.equity)}`,`= ROE ${P(roe)}`,'more capital = safer,','  but lower ROE'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Why insurers hold capital',short:'Why',
  b:'Prices cover the average year. Capital covers the bad ones: a catastrophe, reserves that prove too low, a market crash in the investment portfolio. Regulators require enough capital that claims can be paid even after a very rare disaster.'},
 {k:'technique',t:'Risk-based requirement',short:'Required',m:{rq:F.m(scr)},
  b:`Required capital is built up from risk charges: how volatile the premiums and catastrophes are, how uncertain the reserves are, how risky the investments are. Risks do not all hit at once, so a diversification credit is subtracted. With illustrative factors CupGuard needs about <b>${F.m(scr)}</b>.`},
 {k:'math',t:'The solvency ratio',short:'Solvency',m:{sr:F.p(solv,0)},
  b:`Available capital ÷ required capital = <b>${F.p(solv,0)}</b>. Below 100% a regulator would intervene; most insurers aim for a comfortable buffer above it, and investors watch this ratio the way lenders watch leverage.`},
 {k:'insight',t:'Managing the ratio',short:'Levers',m:{sr2:F.p(solvRe,0)},
  b:`Buying reinsurance that removes 40% of premium and catastrophe risk lifts the ratio to ${F.p(solvRe,0)}. Insurers juggle reinsurance, investment risk, growth and dividends to keep the ratio where they want it.`},
 {k:'tradeoff',t:'Safety vs return',short:'ROE',
  b:`Every extra dollar of capital makes CupGuard safer but lowers return on equity (${P(roe)} today). The regulatory regime, such as Solvency II in Europe or risk-based capital in the US, sets the floor; management and shareholders argue about the buffer.`}
]});

/* ======================================================= valuing an insurer */
const pbAt=r=>(r-I.g)/(I.ke-I.g);
const PEERI=[['Steady Mutual',.08,.95],['ShieldCo',.13,1.45],['NorthRisk',.10,1.10],['Prime Cover',.16,1.9],['Atlas Re',.06,.75]];
ML.add({id:'ins-valuation',title:'Valuing an Insurer',min:10,lvl:'Advanced',
sub:'Why EV/EBITDA and unlevered DCF do not fit, and why price-to-book and ROE do.',
keys:'insurance valuation price to book roe justified p/b dividend discount residual income embedded value why not ev ebitda',
learn:['Why insurer “debt” is operating, not financing','Justified P/B = (ROE − g) ÷ (Ke − g)','Peers: P/B against ROE','DDM, residual income and embedded value'],
cheat:['Float and reserves are operating liabilities, so EV and unlevered DCF are not meaningful.','Value equity directly: P/B vs ROE, dividend discount, residual income (lessons 06.3, 06.5).','Justified P/B = (ROE − g) ÷ (Ke − g): an insurer earning its cost of equity is worth book value.','Life insurers are often valued on embedded value (present value of in-force business + net worth).'],
met:[['roe','ROE','trend'],['pb','Justified P/B','scale'],['val','Equity value','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(200,60,150,360,[['Investments & cash',inv,'blue']],{title:'Assets',side:'l',fmt:v=>F.m(v)}));
    s.push(g.stack(530,60,150,360,[['Equity',I.equity,'green'],['Claims reserves',lossRes,'purple'],['Unearned premium',upr,'orange']],{title:'Liabilities & equity',fmt:v=>F.m(v)}));
    s.push(g.T(430,450,'Most liabilities are owed to policyholders: they are the business, not its financing.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.box(160,180,180,70,'ROE − g','green',{sub:`${P(roe)} − ${P(I.g)}`}),g.box(310,180,36,36,'÷','gray',{flat:1}),g.box(460,180,180,70,'Ke − g','red',{sub:`${P(I.ke)} − ${P(I.g)}`}),g.box(610,180,36,36,'=','gray',{flat:1}),g.box(750,180,170,70,'Justified P/B','blue',{sub:F.x(pb,2),hot:1}));
    s.push(g.T(430,300,`Equity value = ${F.x(pb,2)} × book ${F.m(I.equity)} = ${F.m(pb*I.equity)}`,{a:'middle',cls:'b'}),g.T(430,322,'Earn exactly the cost of equity and the business is worth its book value (P/B = 1).',{a:'middle',cls:'m'}));
  }else if(si===2){
    const Pl=g.plot({x:90,y:50,w:560,h:320,xr:[.04,.18],yr:[.4,2.2],nx:7,ny:6,ticks:1,xl:'return on equity',yl:'price / book'});
    s.push(Pl.svg,Pl.fn(pbAt,'blue',{cls:'dash'}),Pl.pts(PEERI.map(p=>({x:p[1],y:p[2],c:'gray'})),6));
    PEERI.forEach(p=>s.push(g.T(Pl.sx(p[1])+8,Pl.sy(p[2])+4,p[0],{cls:'m'})));
    s.push(g.C(Pl.sx(roe),Pl.sy(pb),8,'green',{cls:'big'}),g.T(Pl.sx(roe)-10,Pl.sy(pb)-12,`CupGuard ${F.x(pb,2)}`,{a:'end',cls:'b',c:'green'}),g.T(Pl.sx(.175),Pl.sy(pbAt(.175))+30,'justified P/B line',{a:'end',cls:'b',c:'blue'}));
  }else{
    s.push(g.table(60,70,[{t:'Method',w:290,a:'l'},{t:'Use for',w:240,a:'l'},{t:'Avoid',w:210,a:'l'}],[{c:['P/B vs ROE','P&C and life, quick screen','—']},{c:['Dividend discount / residual income','steady payers (06.3, 06.5)','—']},{c:['Embedded value','life insurers','P&C']},{c:['EV/EBITDA, unlevered DCF','—','all insurers (and banks)'],cc:[null,null,'red']}],{rh:40}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'Where is the debt?',short:'Balance sheet',
  b:`${F.m(lossRes+upr)} of CupGuard’s ${F.m(inv)} balance sheet is owed to policyholders. That money is the raw material of the business, not financing chosen by the CFO. An EV bridge that treated it as debt would make no sense, and neither does EBITDA.`},
 {k:'math',t:'Price-to-book and ROE',short:'Justified P/B',m:{roe:P(roe),pb:F.x(pb,2),val:F.m(pb*I.equity)},
  b:`Value the equity directly. With steady growth, the justified price-to-book = (ROE − g) ÷ (Ke − g). CupGuard earns ${P(roe)} on equity against a ${P(I.ke)} cost: <b>${F.x(pb,2)}</b> book, about ${F.m(pb*I.equity)}.`},
 {k:'insight',t:'Peers line up on ROE',short:'Peers',
  b:'Across listed insurers, higher ROE goes with higher P/B. Insurers above the line look expensive for their returns; those below look cheap, unless the market doubts their reserves or capital.'},
 {k:'recap',t:'Which methods to use',short:'Recap',
  b:'For insurers (and banks), use equity-based methods: P/B against ROE, dividend discount and residual income from module 06, and embedded value for life insurers. Leave EV/EBITDA and unlevered DCF for operating companies like Kopi Kita.'}
]});
})();
