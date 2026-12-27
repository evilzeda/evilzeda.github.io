/* 11 · Financial Restructuring & Distressed M&A. BeanBox Roasters (fictional) was bought in a leveraged buyout in 2021,
   then coffee costs jumped and supermarket contracts were lost. All figures are fictional and rounded; $M unless stated.
   Legal procedures differ by country; the court process here is described generically. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F;
const P=v=>F.p(v,1),P0=v=>F.p(v,0),M=v=>F.m(v),M1=v=>F.m(v,1),X=v=>F.x(v,1);
/* ---------- the distressed company ---------- */
const YR=['FY21','FY22','FY23','FY24','FY25'],EB=[120,115,100,82,70];
const D={rev:80,revR:.08,tlb:320,tlbR:.09,sn:150,snR:.10,sub:100,subR:.12,cash:15,capex:20,covLev:6.0,covCov:2.0};
const debt=D.rev+D.tlb+D.sn+D.sub,intr=D.rev*D.revR+D.tlb*D.tlbR+D.sn*D.snR+D.sub*D.subR,eb=EB[4];
const lev=debt/eb,cov=eb/intr,burn=eb-D.capex-intr,runway=D.cash/-burn;
const MAT=[['2026','Revolver',D.rev,'blue'],['2027','Term loan B',D.tlb,'blue'],['2028','Senior notes',D.sn,'orange'],['2029','Sub notes',D.sub,'purple']];
/* ---------- going concern vs liquidation ---------- */
const NORM=80,REX=6.0,EVgc=NORM*REX;
const LIQ=[['Cash',15,1],['Receivables',60,.80],['Inventory (beans, packs)',90,.50],['Roasting plant & equipment',300,.35],['Brands & customer lists',150,.10]];
const liqGross=LIQ.reduce((s,r)=>s+r[1]*r[2],0),windDown=20,EVliq=liqGross-windDown;
/* ---------- priority of claims ---------- */
const CL=[['DIP loan & admin costs',40,'gray'],['First-lien debt',D.rev+D.tlb,'blue'],['Senior unsecured notes',D.sn,'orange'],['Subordinated notes',D.sub,'purple'],['Old shareholders',0,'green']];
const recov=V=>{let left=V;return CL.map(([n,c])=>{if(!c)return {n,c,got:Math.max(0,left),pct:null};const g=Math.min(c,Math.max(0,left));left-=g;return {n,c,got:g,pct:g/c}})};
const R0=recov(EVgc),fulc=R0.findIndex(r=>r.pct!=null&&r.pct<1);
/* ---------- the plan: debt-for-equity ---------- */
const exitLoan=40,takeBack=260,newDebt=exitLoan+takeBack,newEq=EVgc-newDebt;
const eq1L=R0[1].got-takeBack,eqSN=R0[2].got,sh1L=eq1L/newEq,shSN=eqSN/newEq;
const newInt=newDebt*.09,newLev=newDebt/NORM;
/* ---------- 13-week cash flow ---------- */
const WK=13,RC=[5.6,5.9,6.1,5.8,5.7,6.0,6.2,5.9,5.8,6.1,6.3,6.0,6.2],OP=[6.3,6.0,6.4,6.6,6.2,6.1,6.5,6.3,6.2,6.4,6.6,6.3,6.4];
const INTW=U.range(WK).map(w=>w===3?D.tlb*D.tlbR/4+D.rev*D.revR/4:w===8?D.sn*D.snR/2:0);
const FILE=4,FEES=1.2,DIPD=[[4,15],[8,15]];
const path=(filed)=>{let c=D.cash;const a=[[0,c]];for(let w=0;w<WK;w++){c+=RC[w]-OP[w];if(!filed||w<FILE)c-=INTW[w];if(filed&&w>=FILE)c-=FEES;if(filed)DIPD.forEach(([k,v])=>{if(k===w)c+=v});a.push([w+1,c])}return a};
const P0p=path(false),P1p=path(true),minC=10,negWk=P0p.findIndex(p=>p[1]<0);
/* ---------- distressed investing ---------- */
const exitEB=100,exitX=7.0,debt3=220,eq3=exitEB*exitX-debt3,snUp=eq3*shSN/D.sn;
const SC=[['Liquidation',0,.2,'red'],['Plan value',eqSN/D.sn,.4,'orange'],['Turnaround',snUp,.4,'green']];
const expRec=SC.reduce((s,r)=>s+r[1]*r[2],0),PR=[.10,.15,.20,.30,.40];

/* ======================================================= warning signs */
ML.add({id:'distress-signs',title:'When a Company Gets Into Trouble',min:9,lvl:'Intermediate',
sub:'BeanBox Roasters took on too much debt in a buyout. Falling EBITDA turns a heavy load into an impossible one.',
keys:'financial distress warning signs liquidity solvency cash burn runway maturity wall covenant breach interest coverage leverage going concern',
learn:['Liquidity vs solvency','Cash burn and runway','The maturity wall','Warning signs lenders watch'],
cheat:['Liquidity problem: not enough cash to pay bills now. Solvency problem: debts exceed what the business is worth.','Cash burn = EBITDA − capex − interest − tax; runway = cash ÷ burn.','A maturity wall is a cluster of debt falling due that cannot be refinanced.','Red flags: leverage far above covenants, coverage near 1x, bonds trading below 50 cents, a going-concern warning from the auditor.'],
met:[['lev','Debt / EBITDA','scale'],['cov','EBITDA / interest','alert'],['run','Cash runway','clock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(70,50,'EBITDA ($M)',{cls:'b'}),g.bars(70,70,330,280,EB,{labels:YR,c:EB.map((_,i)=>i<2?'green':i<4?'orange':'red'),fmt:v=>F.n(v),gap:16,max:140}));
    const L=EB.map(e=>debt/e);
    s.push(g.T(460,50,'Debt / EBITDA (debt ~$650M throughout)',{cls:'b'}),g.bars(460,70,300,280,L,{labels:YR,c:L.map(v=>v>D.covLev?'red':'blue'),fmt:v=>X(v),gap:16,max:10}));
    const yc=70+280-D.covLev/10*280;s.push(g.L([[452,yc],[768,yc]],'red',{cls:'dash',w:2}),g.T(774,yc-4,'covenant',{cls:'b',c:'red'}),g.T(774,yc+10,'6.0x',{cls:'b',c:'red'}));
    s.push(g.T(430,420,'The debt never grew. The business shrank underneath it.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.panel(60,70,'Liquidity: can we pay this month?',['cash, revolver headroom','supplier terms tighten','  (cash on delivery)','fix: new money, sell assets,','  delay payments'],'orange',{w:350}),g.panel(450,70,'Solvency: is the debt too big?',['debt vs value of the business',`debt ${M(debt)} vs value ~${M(EVgc)}`,'fix: cut the debt itself','  (swap it for equity,','   write it down)'],'red',{w:350}));
    s.push(g.wf(160,270,520,150,[['EBITDA',eb,'t'],['Capex',-D.capex],['Interest',-intr],['Cash flow',burn,'t']],{fmt:v=>F.n(v,1),gap:30,min:-20}));
  }else if(si===2){
    const mx=350,x0=110,bw=120,gp=50,h=280,y0=70;
    MAT.forEach(([y,n,v,c],i)=>{const x=x0+i*(bw+gp),bh=v/mx*h;s.push(g.R(x,y0+h-bh,bw,bh,{fill:`color-mix(in srgb,var(--${c}) 40%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3,rx:3}),g.T(x+bw/2,y0+h-bh-6,M(v),{a:'middle',cls:'b'}),g.T(x+bw/2,y0+h+16,y,{a:'middle',cls:'b'}),g.T(x+bw/2,y0+h+30,n,{a:'middle',cls:'m'}))});
    s.push(g.L([[x0-10,y0+h],[x0+4*(bw+gp)-40,y0+h]],'ink',{w:1.3}),g.pill(x0+2.5*(bw+gp)+bw/2,y0+60,'no lender will refinance at 9.3x','red'));
  }else{
    s.push(g.table(80,60,[{t:'Signal',w:280,a:'l'},{t:'BeanBox',w:160},{t:'Healthy',w:160},{t:'',w:90}],[
      {c:['Debt / EBITDA',X(lev),'< 4.0x','✗'],cc:[null,'red',null,'red']},
      {c:['EBITDA / interest',X(cov),'> 3.0x','✗'],cc:[null,'red',null,'red']},
      {c:['Free cash flow after interest',M1(burn),'positive','✗'],cc:[null,'red',null,'red']},
      {c:['Senior notes trading price','15 cents','~100 cents','✗'],cc:[null,'red',null,'red']},
      {c:['Credit rating','CCC','BB or better','✗'],cc:[null,'red',null,'red']},
      {c:['Auditor','going-concern warning','clean opinion','✗'],cc:[null,'red',null,'red']}],{rh:38}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Meet BeanBox Roasters',short:'The company',m:{lev:X(lev)},
  b:`<b>BeanBox Roasters</b> (fictional) supplies coffee to supermarkets. A sponsor bought it in 2021 with about ${M(debt)} of debt when EBITDA was $120M. Then green-coffee prices jumped and two big supermarket contracts were lost: EBITDA fell to <b>${M(eb)}</b> and leverage rose to <b>${X(lev)}</b>, far above the ${X(D.covLev)} covenant.`},
 {k:'problem',t:'Two different problems',short:'Liquidity vs solvency',m:{cov:X(cov),run:F.n(runway*12,0)+' months'},
  b:`Interest alone costs ${M1(intr)} a year against ${M(eb)} of EBITDA (coverage ${X(cov)}). After capex BeanBox loses ${M1(-burn)} a year and has only ${M(D.cash)} of cash: about <b>${F.n(runway*12,0)} months</b> of runway on paper, and less once suppliers demand cash upfront. That is a <b>liquidity</b> problem. Worse, its debt exceeds what the business is worth: a <b>solvency</b> problem, which only cutting the debt can fix.`},
 {k:'problem',t:'The maturity wall',short:'Maturities',
  b:'Debt is usually repaid by borrowing again (refinancing). BeanBox’s revolver is due in 2026 and the term loan in 2027. At 9.3x leverage no lender will refinance, so the company faces a wall of repayments it cannot climb.'},
 {k:'recap',t:'The warning signs',short:'Red flags',
  b:'Lenders and investors watch these signals long before a default. BeanBox shows all of them. The next lessons cover what can be done: the restructuring options, how value is shared between creditors, and how investors make money from distressed debt.'}
]});

/* ======================================================= options */
const HOLD=[.6,.8,.95];
ML.add({id:'restructuring-options',title:'Restructuring Options: Out of Court, In Court, or Liquidate',min:11,lvl:'Intermediate',
sub:'Amend and extend, exchange offers, court-supervised reorganisation, prepacks and liquidation.',
keys:'restructuring options amend and extend exchange offer holdout problem chapter 11 reorganisation scheme of arrangement restructuring plan prepack automatic stay cramdown liquidation chapter 7',
learn:['The menu of options','Out-of-court deals and the holdout problem','What a court process adds','Prepacks and liquidation'],
cheat:['Out of court: amend & extend (more time), exchange offers (swap old debt for new), new equity, asset sales. Cheap and fast but needs nearly every creditor to agree.','Holdouts: creditors who refuse a deal and still get paid in full free-ride on those who accept.','Court process (e.g. US Chapter 11, UK restructuring plan): a stay on enforcement, new super-senior financing, and a vote that can bind dissenting creditors.','Prepack: the deal is agreed before filing, so the court stage takes weeks, not months.','Liquidation: sell the assets and pay creditors in order of priority; the business stops.'],
met:[['acc','Holders who accept','users'],['sav','Debt removed','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(110,240,160,70,'BeanBox','red',{sub:'in distress',hot:1}));
    s.push(g.box(400,110,220,60,'Out of court','green',{sub:'negotiate privately'}),g.box(400,240,220,60,'Court-supervised','blue',{sub:'reorganise under a judge'}),g.box(400,370,220,60,'Liquidation','gray',{sub:'sell assets, close'}));
    s.push(g.A(190,225,288,120,{c:'green'}),g.A(190,240,288,240,{c:'blue'}),g.A(190,255,288,360,{c:'gray'}));
    s.push(g.panel(560,70,'Tools',['amend & extend','exchange offer','debt-for-equity swap','asset sale','new equity'],'green',{w:180}),g.panel(560,215,'Adds',['stay on creditor action','new “DIP” loan','binding vote'],'blue',{w:180}),g.panel(560,345,'Outcome',['business ends','creditors paid in order'],'gray',{w:180}));
  }else if(si===1){
    s.push(g.T(60,50,'Exchange offer on the $150M senior notes: swap 100 face for 60 of new secured notes',{cls:'b'}));
    HOLD.forEach((a,i)=>{const x=100+i*250,acc=D.sn*a,hold=D.sn-acc,after=acc*.6+hold,h=260,sc=h/D.sn;
      s.push(g.R(x,90+h-hold*sc,70,hold*sc,{fill:'color-mix(in srgb,var(--red) 40%,var(--mixbase))',stroke:'var(--edge)',sw:1.2}),g.R(x,90+h-(hold+acc*.6)*sc,70,acc*.6*sc,{fill:'color-mix(in srgb,var(--green) 40%,var(--mixbase))',stroke:'var(--edge)',sw:1.2}));
      s.push(g.R(x+80,90+h-D.sn*sc,70,D.sn*sc,{fill:'none',stroke:'var(--edge)',sw:1.2,dash:'4 3'}),g.T(x+115,90+h-D.sn*sc-6,'before 150',{a:'middle',cls:'m'}),g.T(x+35,90+h-after*sc-6,M(after),{a:'middle',cls:'b'}));
      s.push(g.T(x+75,380,P0(a)+' accept',{a:'middle',cls:'b'}),g.T(x+75,396,`saves ${M(D.sn-after)}`,{a:'middle',cls:'m'}))});
    s.push(g.R(100,420,12,12,{fill:'var(--green)'}),g.T(118,430,'new notes (accepting holders)',{cls:'m'}),g.R(330,420,12,12,{fill:'var(--red)'}),g.T(348,430,'holdouts keep full claim',{cls:'m'}));
  }else if(si===2){
    s.push(g.table(70,60,[{t:'',w:220,a:'l'},{t:'Out of court',w:250,a:'l'},{t:'Court-supervised',w:250,a:'l'}],[
      {c:['Creditors can enforce?','yes, any time','no: automatic stay']},
      {c:['Who must agree?','usually all affected','a voting majority per class']},
      {c:['Dissenters','free-ride (holdouts)','can be bound (“cramdown”)']},
      {c:['New money','hard to raise','DIP loan ranks first']},
      {c:['Cost & time','low, weeks','high, months to years']},
      {c:['Stigma','low','customers & suppliers nervous']}],{rh:38}));
    s.push(g.T(430,350,'Example vote rule (US Chapter 11): a class accepts if ≥ 2/3 by amount and > 1/2 by number vote yes.',{a:'middle',cls:'m'}),g.T(430,368,'Rules and thresholds differ by country.',{a:'middle',cls:'m'}));
  }else{
    s.push(g.timeline(110,170,640,[['Negotiate','lock-up agreement'],['File','with plan agreed'],['Vote','creditor classes'],['Confirm','court approves'],['Emerge','new balance sheet']],{done:4,c:'blue'}));
    s.push(g.T(110,90,'Prepack: most of the work happens before filing, so the court stage can take weeks',{cls:'b'}));
    s.push(g.panel(110,290,'Liquidation instead?',['only when the business is worth','more dead than alive (lesson 11.3)'],'gray',{w:300}),g.panel(450,290,'BeanBox’s choice',['prepack: first-lien lenders and','most noteholders sign a lock-up'],'blue',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'The menu',short:'Options',
  b:'A distressed company has three paths. <b>Out of court</b>: negotiate privately (extend maturities, swap debt for new debt or shares, sell assets). <b>Court-supervised reorganisation</b>: fix the balance sheet under a judge and keep operating. <b>Liquidation</b>: sell everything and stop.'},
 {k:'problem',t:'The holdout problem',short:'Holdouts',m:{acc:P0(HOLD[1]),sav:M(D.sn*HOLD[1]*.4)},
  b:`BeanBox offers noteholders 60 of new secured notes for every 100 of old notes. If ${P0(HOLD[1])} accept, debt falls by ${M(D.sn*HOLD[1]*.4)}. But each holder is better off refusing while others accept: <b>holdouts</b> keep their full claim and get paid out of the savings others gave up. Out-of-court deals often need 90%+ acceptance to work.`},
 {k:'technique',t:'What a court adds',short:'Court',
  b:'A court process stops creditors from seizing assets (the <b>stay</b>), lets the company borrow new money that ranks ahead of old debt (<b>DIP financing</b>), and lets a majority of each class bind the dissenters, which kills the holdout problem. The price: cost, time and nervous customers.'},
 {k:'deal',t:'Prepacks, and BeanBox’s path',short:'Prepack',
  b:'A <b>prepackaged</b> filing combines both: creditors agree the plan first (in a lock-up agreement), then the court process binds the rest quickly. BeanBox’s lenders agree to a prepack. The next lesson asks the question behind every plan: is the business worth more alive or dead?'}
]});

/* ======================================================= going concern vs liquidation */
ML.add({id:'gc-vs-liquidation',title:'Going-Concern Value vs Liquidation Value',min:9,lvl:'Intermediate',
sub:'Reorganise if the business is worth more alive. Liquidation values the assets one by one at fire-sale prices.',
keys:'going concern value liquidation value recovery rates fire sale distressed valuation reorganisation value best interests test',
learn:['Valuing the business as a going concern','Liquidation recovery rates by asset','Why creditors prefer to reorganise','The “best interests” test'],
cheat:['Going-concern value: normalised EBITDA × a distressed-sector multiple (or a DCF).','Liquidation value: each asset × a recovery rate, minus wind-down costs. Specialised equipment and intangibles recover little.','If going-concern value > liquidation value, creditors as a group are better off reorganising.','Many regimes require each creditor to get at least what it would in liquidation (“best interests” or “no creditor worse off” test).'],
met:[['gc','Going-concern value','trend'],['liq','Liquidation value','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,200,180,70,'Normalised EBITDA','blue',{sub:M(NORM)+' (new contracts)'}),g.box(310,200,36,36,'×','gray',{flat:1}),g.box(460,200,180,70,'Distressed multiple','orange',{sub:X(REX)+' (peers 8x)'}),g.box(610,200,36,36,'=','gray',{flat:1}),g.box(750,200,170,70,'Going-concern EV','green',{sub:M(EVgc),hot:1}));
    s.push(g.T(430,310,'Normalised: after cutting losses on unprofitable supermarket lines, not this year’s trough.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(70,50,[{t:'Asset',w:240,a:'l'},{t:'Book',w:90},{t:'Recovery',w:100},{t:'Cash raised',w:110}],[...LIQ.map(([n,v,r])=>({c:[n,M(v),P0(r),M(v*r)]})),{c:['Wind-down costs (staff, fees)','','',M(-windDown)],cc:[null,null,null,'red']},{c:['Liquidation value','','',M(EVliq)],b:1,top:1,tone:'red'}],{rh:32}));
    s.push(g.panel(640,70,'Why so low?',['buyers know you','  must sell','custom roasters','  fit few buyers','brands fade once','  shelves empty'],'orange',{w:190}));
  }else if(si===2){
    s.push(g.bars(150,80,360,300,[EVgc,EVliq],{labels:['Reorganise','Liquidate'],c:['green','red'],fmt:v=>M(v),gap:80,max:560}));
    const lr=recov(EVliq);
    s.push(g.panel(570,90,'First-lien lenders get',[`reorganise: ${P0(R0[1].pct)}`,`liquidate:  ${P0(lr[1].pct)}`,'','→ they back the plan'],'blue',{w:220}));
  }else{
    s.push(g.panel(80,90,'Best-interests test',['every creditor who votes no','must still get at least its','liquidation recovery'],'blue',{w:330}),g.panel(450,90,'Fights are about value',['junior creditors argue value','  is high (they get more)','seniors argue it is low','  (they get the equity)'],'orange',{w:330}));
    s.push(g.T(430,320,'Valuation in a restructuring is a negotiation as much as a calculation.',{a:'middle',cls:'b'}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Worth as a going concern',short:'Going concern',m:{gc:M(EVgc)},
  b:`Advisers value the reorganised business on <b>normalised</b> EBITDA of ${M(NORM)} (after exiting loss-making contracts) at ${X(REX)}, a discount to healthy peers. Going-concern value: <b>${M(EVgc)}</b>. A DCF on the business plan is the cross-check.`},
 {k:'math',t:'Worth in pieces',short:'Liquidation',m:{liq:M(EVliq)},
  b:`In a liquidation each asset is sold separately, quickly, to buyers who know the seller is desperate. Cash and receivables hold up; a custom roasting plant and brands fetch little. After wind-down costs: <b>${M(EVliq)}</b>, less than half the going-concern value.`},
 {k:'insight',t:'Alive beats dead',short:'Decision',
  b:`The ${M(EVgc-EVliq)} gap is value destroyed by liquidating. Even the most senior lenders recover more in a reorganisation (${P0(R0[1].pct)} vs ${P0(recov(EVliq)[1].pct)}), so they support restructuring the balance sheet rather than selling the parts.`},
 {k:'tradeoff',t:'Value is negotiated',short:'Recap',
  b:'Each class has a reason to push the valuation up or down: the value decides who gets paid and who ends up owning the company. That split follows the priority waterfall in the next lesson.'}
]});

/* ======================================================= waterfall */
const EVS=[[380,'Low case'],[EVgc,'Plan value'],[620,'High case']];
ML.add({id:'priority-waterfall',title:'The Priority Waterfall & the Fulcrum Security',min:11,lvl:'Advanced',
sub:'Value is paid out from the top of the capital structure down. Where it runs out is the fulcrum: the class that ends up owning the company.',
keys:'absolute priority rule waterfall recovery fulcrum security secured unsecured subordinated equity wiped out distribution plan value',
learn:['Absolute priority: seniors first','Recovery by class','The fulcrum security','How the fulcrum moves with value'],
cheat:['Absolute priority: each class is paid in full before the next one gets anything (in practice small deviations are negotiated).','Recovery % = value received ÷ claim.','Fulcrum security: the most senior class that is not paid in full. It typically receives the new equity.','Classes above the fulcrum are “in the money”; classes below are usually wiped out.'],
met:[['ev','Value to share','dollar'],['fu','Fulcrum','target'],['rc','Fulcrum recovery','pie']],
draw(si,g){
  const s=[];
  if(si<=1){
    const tot=CL.reduce((a,c)=>a+c[1],0),h=380,y0=50,sc=h/tot,x=250;let yy=y0;
    CL.filter(c=>c[1]).forEach(([n,c,col],i)=>{const bh=c*sc;s.push(g.R(x,yy,170,bh,{fill:`color-mix(in srgb,var(--${col}) 30%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3}),g.T(x-10,yy+bh/2+4,n,{a:'end',cls:'m'}),g.T(x+85,yy+bh/2+4,M(c),{a:'middle',cls:'b'}));yy+=bh});
    s.push(g.T(x+85,y0-10,'Claims (senior at top)',{a:'middle',cls:'b'}));
    if(si===1){const vh=EVgc*sc;s.push(g.R(x+200,y0,60,vh,{fill:'color-mix(in srgb,var(--green) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.5}),g.T(x+230,y0+vh+16,'value '+M(EVgc),{a:'middle',cls:'b',c:'green'}),g.L([[x-4,y0+vh],[x+270,y0+vh]],'red',{w:2.2,cls:'dash'}),g.pill(x+380,y0+vh,'value runs out here','red'));}
  }else if(si===2){
    s.push(g.table(80,60,[{t:'Class',w:270,a:'l'},{t:'Claim',w:100},{t:'Receives',w:110},{t:'Recovery',w:110},{t:'',w:120,a:'l'}],R0.map((r,i)=>({c:[r.n,r.c?M(r.c):'—',M(r.got),r.pct==null?'—':P0(r.pct),i<fulc?'paid in full':i===fulc?'fulcrum':'wiped out'],cc:[null,null,null,null,i<fulc?'green':i===fulc?'orange':'red'],hi:i===fulc})),{rh:40}));
  }else{
    s.push(g.T(60,45,'Recovery by class under three valuations',{cls:'b'}));
    EVS.forEach(([v,l],k)=>{const r=recov(v),x=70+k*265;s.push(g.T(x+110,75,`${l}: ${M(v)}`,{a:'middle',cls:'b'}));
      r.slice(1,4).forEach((c,j)=>{const y=95+j*90,w=200*c.pct;s.push(g.R(x,y,200,48,{fill:'var(--bg)',stroke:'var(--edge)',sw:1.2,rx:4}),g.R(x,y,w,48,{fill:`color-mix(in srgb,var(--${CL[j+1][2]}) 45%,var(--mixbase))`,rx:4}),g.T(x+6,y+18,['First lien','Senior notes','Sub notes'][j],{cls:'b'}),g.T(x+6,y+36,P0(c.pct),{cls:'m'}));
        if(c.pct>0&&c.pct<1)s.push(g.pill(x+170,y+24,'fulcrum','orange'))})});
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Line up the claims',short:'Claims',
  b:`Stack every claim in order of seniority: the new DIP loan and court costs first, then first-lien debt secured on the assets, then unsecured senior notes, then subordinated notes, and old shareholders last. Total claims: ${M(CL.reduce((a,c)=>a+c[1],0))}.`},
 {k:'technique',t:'Pour the value in from the top',short:'Waterfall',m:{ev:M(EVgc)},
  b:`Fill the claims with the ${M(EVgc)} going-concern value from the top down. Each class is paid in full before the one below gets anything: the <b>absolute priority rule</b>.`},
 {k:'insight',t:'The fulcrum security',short:'Fulcrum',m:{fu:'Senior notes',rc:P(R0[fulc].pct)},
  b:`First-lien debt is paid in full. Value runs out inside the senior notes, which recover <b>${P(R0[fulc].pct)}</b>: they are the <b>fulcrum security</b>. Sub notes and old shareholders get nothing. The fulcrum class usually receives most of the new company’s shares, so its holders become the new owners.`},
 {k:'tradeoff',t:'The fulcrum moves with value',short:'Sensitivity',
  b:'At a lower valuation the first-lien lenders become the fulcrum and take the company; at a higher one the sub notes get a recovery. That is why each class hires its own valuation adviser.'}
]});

/* ======================================================= debt for equity */
ML.add({id:'debt-for-equity',title:'Debt-for-Equity Swaps: The New Balance Sheet',min:10,lvl:'Advanced',
sub:'Cancel debt the business cannot carry and hand the creditors shares instead. Old shareholders are usually wiped out.',
keys:'debt for equity swap reorganisation plan take-back debt exit financing new equity emergence deleveraging cancellation of debt',
learn:['Sizing debt the business can carry','Take-back debt and exit financing','Who owns the new company','Old vs new capital structure'],
cheat:['Size new debt to sustainable leverage (e.g. 3.5–4x normalised EBITDA) and interest the cash flow can cover.','Creditors get a mix: new “take-back” debt plus shares in the reorganised company.','New equity = plan value − new debt; it is split among the classes that are not paid in full in cash or debt.','Cancelled debt can create taxable income or reduce tax losses, depending on the country.'],
met:[['nd','New debt','bank'],['nl','New leverage','scale'],['ni','Interest a year','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(170,60,150,360,[['Sub notes',D.sub,'purple'],['Senior notes',D.sn,'orange'],['First-lien debt',D.rev+D.tlb,'blue']].reverse(),{title:`Before: ${M(debt)} debt`,side:'l',total:debt,fmt:v=>M(v)}));
    s.push(g.stack(540,60+360*(1-EVgc/debt),150,360*EVgc/debt,[['New debt (3.75x)',newDebt,'blue'],['New equity',newEq,'green']],{title:`After: value ${M(EVgc)}`,total:EVgc,fmt:v=>M(v)}));
    s.push(g.A(345,240,515,240,{c:'green',l:'swap'}));
  }else if(si===1){
    s.push(g.table(70,60,[{t:'Old claim',w:220,a:'l'},{t:'Gets cash',w:110},{t:'Gets new debt',w:130},{t:'Gets equity',w:120},{t:'Equity %',w:110}],[
      {c:['DIP & admin',M(40),'—','—','—']},{c:['First-lien debt','—',M(takeBack),M(eq1L),P(sh1L)],cc:[null,null,null,null,'blue']},{c:['Senior notes (fulcrum)','—','—',M(eqSN),P(shSN)],cc:[null,null,null,null,'orange'],hi:1},{c:['Sub notes','—','—','—','0%'],dim:1},{c:['Old shareholders','—','—','—','0%'],dim:1}],{rh:38}));
    s.push(g.T(70,320,`DIP and costs are paid in cash from a new ${M(exitLoan)} exit loan; total new debt ${M(newDebt)}.`,{cls:'m'}));
  }else if(si===2){
    s.push(g.bars(110,80,280,280,[debt/eb,newLev],{labels:['Before','After'],c:['red','green'],fmt:v=>F.x(v,2),gap:60,max:10}),g.T(250,60,'Debt / EBITDA',{a:'middle',cls:'b'}));
    s.push(g.bars(480,80,280,280,[intr,newInt],{labels:['Before','After'],c:['red','green'],fmt:v=>M1(v),gap:60,max:70}),g.T(620,60,'Interest a year',{a:'middle',cls:'b'}));
  }else{
    s.push(g.panel(70,80,'Who wins, who loses',['first lien: whole claim, partly','  in shares','senior notes: 27% recovery,','  now the minority owners','sub notes, old equity: zero'],'blue',{w:340}),g.panel(450,80,'Watch out for',['tax on cancelled debt','  (country-specific)','losing tax losses on a','  change of ownership','management incentives (new','  share plan)'],'orange',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'Cut the debt to fit the business',short:'Resize',m:{nd:M(newDebt),nl:F.x(newLev,2)},
  b:`BeanBox can carry about <b>${F.x(newLev,2)}</b> of normalised EBITDA, so new debt is sized at ${M(newDebt)}. The rest of the ${M(EVgc)} value, <b>${M(newEq)}</b>, becomes equity in the reorganised company. Creditors swap claims the business could never repay for shares that rise if it recovers.`},
 {k:'deal',t:'Handing out the new securities',short:'Distribution',
  b:`First-lien lenders take ${M(takeBack)} of new “take-back” debt plus ${M(eq1L)} of shares (${P(sh1L)}). The senior notes, the fulcrum, get the remaining ${P(shSN)} of the shares. Sub notes and the old shareholders, including the sponsor, receive nothing.`},
 {k:'insight',t:'A business that can breathe',short:'Before/after',m:{ni:M1(newInt)},
  b:`Leverage falls from ${X(debt/eb)} to ${F.x(newLev,2)} and interest from ${M1(intr)} to ${M1(newInt)} a year. The same coffee business now produces free cash flow and can invest again.`},
 {k:'recap',t:'Winners, losers and fine print',short:'Recap',
  b:'The sponsor’s equity, worth hundreds of millions at the buyout, is gone: the downside of leverage from module 04. Check the tax side early: cancelled debt can be taxable or wipe out tax losses, and rules vary by country.'}
]});

/* ======================================================= 13-week cash flow & DIP */
ML.add({id:'dip-cash-flow',title:'The 13-Week Cash Flow & DIP Financing',min:10,lvl:'Advanced',
sub:'In distress, cash is managed week by week. New super-senior money bridges the company through the process.',
keys:'13-week cash flow forecast liquidity DIP financing debtor in possession super-priority priming lien milestones rescue financing minimum cash',
learn:['Building a 13-week cash flow','When the cash runs out','How DIP financing works','Why DIP lenders get paid first'],
cheat:['The 13-week cash flow forecasts receipts and payments week by week; it is the main tool in a restructuring.','Filing stops interest on old debt but adds professional fees.','DIP (debtor-in-possession) loans rank ahead of existing debt (super-priority), often with a priming lien on assets.','DIP terms: high rates and fees, tight budgets, and milestones for the plan.'],
met:[['neg','Cash runs out','alert'],['dip','DIP loan','bank']],
draw(si,g){
  const s=[];
  if(si===0){
    const rows=[['Customer receipts',RC],['Suppliers & payroll',OP.map(v=>-v)],['Interest on old debt',INTW.map(v=>-v)]];
    const cols=[{t:'$M',w:160,a:'l'},...U.range(7).map(i=>({t:'W'+(i+1),w:64}))];
    s.push(g.table(60,60,cols,[...rows.map(([n,a])=>({c:[n,...a.slice(0,7).map(v=>v?F.n(v,1):'–')]})),{c:['Closing cash',...P0p.slice(1,8).map(p=>F.n(p[1],1))],b:1,top:1,cc:[null,...P0p.slice(1,8).map(p=>p[1]<minC?'red':null)]}],{rh:34}));
    s.push(g.T(60,250,'Weeks 8–13 continue the same way. Suppliers now demand cash on delivery.',{cls:'m'}));
  }else{
    const Pl=g.plot({x:80,y:60,w:520,h:320,xr:[0,13],yr:[-25,35],nx:13,ny:6,xl:'week',title:'cash balance ($M)'});
    s.push(Pl.svg,Pl.line([[0,0],[13,0]],'ink',{w:1.2}),Pl.line([[0,minC],[13,minC]],'orange',{cls:'dash'}),g.T(Pl.sx(13)-4,Pl.sy(minC)-6,'minimum cash $10M',{a:'end',cls:'m',c:'orange'}));
    [-20,-10,0,10,20,30].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,F.n(v),{a:'end',cls:'m'})));
    s.push(Pl.line(P0p,'red',{w:2.5}),g.T(Pl.sx(13)+6,Pl.sy(P0p[13][1])+4,'no action',{cls:'b',c:'red'}));
    if(si>=1)s.push(Pl.line(P1p,'green',{w:2.5}),g.T(Pl.sx(13)+6,Pl.sy(P1p[13][1])+4,'file + DIP',{cls:'b',c:'green'}),...DIPD.map(([w,v])=>g.pill(Pl.sx(w+1),Pl.sy(P1p[w+1][1])-18,'DIP +'+v,'green')));
    if(si===2)s.push(g.panel(690,60,'DIP terms',['ranks first','priming lien on','  plant & stock','rate SOFR + 7%','2% fees','milestones:','  plan in 60 days'],'blue',{w:170}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'Week by week',short:'13 weeks',
  b:'Annual budgets are useless when cash may run out next month. Advisers build a <b>13-week cash flow</b>: every expected receipt and payment, week by week, updated every Friday and compared with what actually happened.'},
 {k:'problem',t:'When the money runs out',short:'Shortfall',m:{neg:'week '+negWk},
  b:`Operating cash flow is slightly negative each week and interest payments land in weeks 4 and 9. Without action BeanBox drops below its ${M(minC)} minimum almost at once and runs out of cash in <b>week ${negWk}</b>.`},
 {k:'solution',t:'File and draw a DIP loan',short:'DIP',m:{dip:M(DIPD.reduce((a,b)=>a+b[1],0))},
  b:`Filing in week 5 stops interest on the old debt (professional fees of ${M1(FEES)} a week start instead). A <b>${M(DIPD.reduce((a,b)=>a+b[1],0))} DIP loan</b>, drawn in two parts, keeps cash above the minimum. Because it ranks ahead of all existing debt, lenders will provide it even to a bankrupt company, at a high price and with strict milestones.`}
]});

/* ======================================================= distressed investing */
ML.add({id:'distressed-investing',title:'Distressed Debt Investing & Loan-to-Own',min:11,lvl:'Advanced',
sub:'Buy the fulcrum bonds cheap, end up with the company’s shares, and profit from the turnaround.',
keys:'distressed debt investing loan to own fulcrum buying bonds at a discount vulture fund recovery scenarios expected return hedge fund',
learn:['Why bonds trade at deep discounts','Scenario-weighted recovery','Returns by purchase price','Loan-to-own strategies and risks'],
cheat:['Distressed debt trades at a price that implies the market’s expected recovery and required return.','Value each scenario (liquidation, plan, turnaround), weight by probability, compare with the price.','Buying the fulcrum security means owning the new equity after the restructuring: “loan-to-own”.','Risks: valuation fights, time in court, being crammed down, and illiquidity.'],
met:[['px','Purchase price','dollar'],['er','Expected recovery','pie'],['mo','Expected MOIC','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,70,[{t:'Scenario',w:200,a:'l'},{t:'What happens',w:300,a:'l'},{t:'Recovery',w:110},{t:'Probability',w:110}],SC.map(([n,r,p,c],i)=>({c:[n,['assets sold, notes get nothing','plan at $480M; notes own 22%',`EBITDA $100M, sold at 7x in 3 years`][i],F.n(r*100,0)+'c',P0(p)],cc:[c,null,null,null]})).concat([{c:['Expected recovery','',F.n(expRec*100,0)+'c',''],b:1,top:1}]),{rh:40}));
    s.push(g.T(80,330,'Recovery in cents per 100 of face value.',{cls:'m'}));
  }else if(si===1){
    const cols=[{t:'Price paid',w:140,a:'l'},...SC.map(x=>({t:x[0],w:130})),{t:'Expected',w:130}];
    s.push(g.table(80,60,cols,PR.map(p=>({c:[F.n(p*100,0)+'c',...SC.map(x=>X(x[1]/p)),X(expRec/p)],cc:[null,...SC.map(x=>x[1]/p>=1?'green':'red'),expRec/p>=1.5?'green':expRec/p>=1?null:'red'],hi:p===.15})),{rh:38}));
    s.push(g.T(80,320,'MOIC = recovery ÷ price paid. Highlighted: buying at 15 cents.',{cls:'m'}));
  }else{
    s.push(g.timeline(110,150,640,[['Buy notes','at 15c'],['Join the','ad hoc group'],['Negotiate','the plan'],['Receive','22% of shares'],['Exit','sale or IPO']],{done:4,c:'orange'}));
    s.push(g.panel(110,260,'Edge comes from',['legal knowledge of the','  documents','valuation skill','patience: 1–3 years'],'green',{w:300}),g.panel(450,260,'Risks',['value lower than thought','priming by new money','years in court','hard to sell the position'],'red',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Price the scenarios',short:'Scenarios',m:{er:F.n(expRec*100,0)+'c'},
  b:`BeanBox’s senior notes trade at about 15 cents on the dollar. A distressed investor values three outcomes: liquidation (nothing), the plan (${F.n(SC[1][1]*100,0)}c of shares) and a turnaround where the shares rise (${F.n(snUp*100,0)}c). Weighted by probability, expected recovery is about <b>${F.n(expRec*100,0)} cents</b>.`},
 {k:'math',t:'Returns depend on the price',short:'Returns',m:{px:'15c',mo:X(expRec/.15)},
  b:`Bought at 15c, the expected multiple is <b>${X(expRec/.15)}</b>, with a 20% chance of losing everything. At 40c the same bet barely makes money. Distressed investing is buying a wide range of outcomes cheaply enough.`},
 {k:'deal',t:'Loan-to-own',short:'Loan-to-own',
  b:'Funds that buy the <b>fulcrum</b> class on purpose aim to own the company after the restructuring. They form an ad hoc group, negotiate the plan and may provide the DIP loan as well. The returns come from patience and from reading the documents better than anyone else.'}
]});
})();
