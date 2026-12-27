/* 15 · Case Study: How a Bank Works. Lakeside Bank (fictional) takes deposits and lends to homeowners, small businesses such
   as coffee shops, and consumers. All figures are fictional and rounded; $M unless stated. Regulatory figures are simplified
   and illustrative (Basel III-style); actual rules vary by country and bank. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F;
const P=v=>F.p(v,1),P2=v=>F.p(v,2),P0=v=>F.p(v,0),M=v=>F.m(v),M1=v=>F.m(v,1),X=v=>F.x(v,2);
/* ---------- balance sheet ---------- */
const A=[['Cash at central bank',1000,.035,'gray',0],['Government bonds',2000,.030,'blue',0],['Mortgages',3000,.055,'green',.35],['SME loans',2500,.080,'orange',1.0],['Consumer loans',1500,.110,'red',.75]];
const L=[['Insured retail deposits',5000,.020,'green'],['Uninsured deposits',3000,.030,'yellow'],['Wholesale funding',1100,.050,'orange'],['Equity',900,0,'purple']];
const TA=A.reduce((s,a)=>s+a[1],0),LOANS=3000+2500+1500,DEP=8000,EQ=900,INTANG=80,CET1=EQ-INTANG;
/* ---------- income ---------- */
const II=A.reduce((s,a)=>s+a[1]*a[2],0),IE=L.reduce((s,l)=>s+l[1]*l[2],0),NII=II-IE,NIM=NII/TA,FEES=90,OPEX=230,REV=NII+FEES,CIR=OPEX/REV;
/* ---------- credit ---------- */
const CR=[['Mortgages',3000,.005,.20],['SME loans',2500,.025,.45],['Consumer loans',1500,.040,.70]];
const el=c=>c[1]*c[2]*c[3],EL=CR.reduce((s,c)=>s+el(c),0);
const RC=CR.map(c=>[c[0],c[1],c[2]*2.5,c[3]+.10]),ELr=RC.reduce((s,c)=>s+el(c),0);
const PBT=REV-OPEX-EL,TAX=.25,NI=PBT*(1-TAX),ROE=NI/EQ,ROA=NI/TA,ROTE=NI/CET1;
/* ---------- capital ---------- */
const RWAc=A.reduce((s,a)=>s+a[1]*a[4],0),RWAo=.15*REV*12.5,RWA=RWAc+RWAo,CET1R=CET1/RWA,REQ=[.045,.025,.02],REQT=REQ.reduce((a,b)=>a+b,0),LEVR=CET1/TA;
const CET1s=CET1-(ELr-EL)*(1-TAX),CET1Rs=CET1s/RWA;
/* ---------- liquidity ---------- */
const HQLA=1000+2000,OUTF=[['Insured retail deposits',5000,.05],['Uninsured deposits',3000,.40],['Wholesale due within 30 days',440,1.0]],OUT=OUTF.reduce((s,o)=>s+o[1]*o[2],0),INF=200,LCR=HQLA/(OUT-INF);
/* ---------- interest-rate risk ---------- */
const DUR=6,SHOCK=.02,BLOSS=2000*DUR*SHOCK;
const RUN=[['Uninsured & corporate leave',3000*.7],['Insured retail leave',5000*.05]],RUNT=RUN.reduce((s,r)=>s+r[1],0),SELL=RUNT-1000,LOSSR=BLOSS*Math.min(1,SELL/(2000*(1-DUR*SHOCK)));
/* ---------- valuation ---------- */
const KE=.11,G=.03,PTBV=(ROTE-G)/(KE-G),VAL=PTBV*CET1;
const PEERB=[['Steady Savings',.08,.70],['Metro Bank Co',.11,1.05],['Coastal Trust',.135,1.25],['Northgate',.17,1.85],['River Credit',.06,.55]];

/* ======================================================= the business */
ML.add({id:'bank-model',title:'The Case: How a Bank Makes Money',min:9,lvl:'Beginner',
sub:'Lakeside Bank borrows short from depositors and lends long to households and businesses, earning the spread.',
keys:'bank business model deposits loans maturity transformation net interest margin balance sheet leverage fractional reserve',
learn:['A bank’s balance sheet','Maturity transformation','Why banks are highly leveraged','Where profits come from'],
cheat:['Banks take deposits (repayable on demand) and make loans (repaid over years): maturity transformation.','Profit sources: net interest income (loan rates − deposit rates) and fees.','Equity is only ~5–10% of assets, so small losses matter a lot.','Risks: credit (borrowers default), liquidity (depositors leave), interest rate, and operational.'],
met:[['ta','Total assets','bank'],['ln','Loans','dollar'],['eq','Equity / assets','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(170,60,150,370,A.map(a=>[a[0],a[1],a[3]]),{title:'Assets',side:'l',fmt:v=>F.n(v)}));
    s.push(g.stack(500,60,150,370,L.slice().reverse().map(l=>[l[0],l[1],l[3]]).reverse(),{title:'Liabilities & equity',fmt:v=>F.n(v)}));
  }else if(si===1){
    s.push(g.box(110,220,170,70,'Depositors','green',{sub:'withdraw any day'}),g.box(430,220,170,70,'Lakeside Bank','blue',{hot:1}),g.box(750,220,170,70,'Borrowers','orange',{sub:'repay over years'}));
    s.push(g.A(197,200,343,200,{c:'green',l:'deposits @ 2–3%',lt:'green'}),g.A(517,200,663,200,{c:'orange',l:'loans @ 5–11%',lt:'orange'}),g.A(663,245,517,245,{c:'orange',dash:1}),g.A(343,245,197,245,{c:'green',dash:1}));
    s.push(g.T(430,330,'Borrow short, lend long: useful for the economy, and the source of every bank crisis.',{a:'middle',cls:'m'}));
  }else{
    s.push(g.bars(120,80,330,280,[EQ/TA,S_eq()],{labels:['Lakeside Bank','Kopi Kita'],c:['purple','green'],fmt:v=>P0(v),gap:80,max:.6}),g.T(285,60,'Equity ÷ total assets',{a:'middle',cls:'b'}));
    s.push(g.panel(520,90,'What 9% equity means',['a 9% fall in asset value','wipes out shareholders',`loan losses of ${M(EQ)}`,`  = ${P0(EQ/LOANS)} of the loan book`],'red',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Meet Lakeside Bank',short:'Balance sheet',m:{ta:M(TA),ln:M(LOANS)},
  b:`<b>Lakeside Bank</b> (fictional) has ${M(TA)} of assets: ${M(LOANS)} of loans to homeowners, small businesses (many of them cafés) and consumers, plus cash and government bonds. It is funded by ${M(DEP)} of deposits, ${M(1100)} of wholesale borrowing and only ${M(EQ)} of equity.`},
 {k:'technique',t:'Borrow short, lend long',short:'Transformation',
  b:'Depositors can withdraw at any time; borrowers repay over years. Turning short-term savings into long-term loans (<b>maturity transformation</b>) is what makes banks useful, and fragile: it works only while depositors trust the bank.'},
 {k:'insight',t:'Thin equity',short:'Leverage',m:{eq:P0(EQ/TA)},
  b:`Equity is just ${P0(EQ/TA)} of assets, against about half for Kopi Kita. Losses on ${P0(EQ/LOANS)} of the loan book would wipe the shareholders out. That leverage is why banks are regulated so tightly, and why the next lessons focus on credit, capital, liquidity and rates.`}
]});
function S_eq(){const b=CF.S.bs0;return b.eq/b.A}

/* ======================================================= NIM */
ML.add({id:'bank-nim',title:'Net Interest Margin, Costs & ROE',min:10,lvl:'Intermediate',
sub:'Interest earned minus interest paid, plus fees, minus costs and loan losses: the bank income statement.',
keys:'net interest income net interest margin nim cost income ratio provisions roe roa bank income statement fee income',
learn:['Net interest income and NIM','The cost-income ratio','The bank income statement','ROA and ROE'],
cheat:['Net interest income (NII) = interest income − interest expense. NIM = NII ÷ interest-earning assets.','Cost-income ratio = operating costs ÷ (NII + fees); lower is better (40–60% is typical).','Provisions for loan losses sit between operating profit and pre-tax profit.','ROE = ROA × leverage: a 1.25% ROA with 11x leverage gives ~14% ROE.'],
met:[['nii','Net interest income','dollar'],['nim','NIM','scale'],['cir','Cost / income','alert'],['roe','ROE','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,50,[{t:'',w:240,a:'l'},{t:'Balance',w:100},{t:'Rate',w:80},{t:'Interest',w:100}],[
      ...A.map(a=>({c:[a[0],F.n(a[1]),P(a[2]),F.n(a[1]*a[2],1)]})),{c:['Interest income','','',F.n(II,1)],b:1,top:1,tone:'green'},
      ...L.slice(0,3).map(l=>({c:[l[0],F.n(l[1]),P(l[2]),F.n(-l[1]*l[2],1)]})),{c:['Interest expense','','',F.n(-IE,1)],b:1,top:1,tone:'red'}],{rh:30}));
    s.push(g.panel(620,70,'Net interest',[`NII = ${F.n(II,0)} − ${F.n(IE,0)}`,`    = ${M(NII)}`,`NIM = NII ÷ assets`,`    = ${P2(NIM)}`],'blue',{w:210}));
  }else if(si===1){
    s.push(g.wf(50,60,620,300,[['Net interest\nincome',NII,'t'],['Fees',FEES],['Operating\ncosts',-OPEX],['Loan loss\nprovisions',-EL],['Tax',-PBT*TAX],['Net\nincome',NI,'t']],{fmt:v=>F.n(v,0),gap:20}));
    s.push(g.panel(690,80,'Ratios',[`cost/income ${P0(CIR)}`,`ROA ${P2(ROA)}`,`ROE ${P(ROE)}`],'green',{w:150}));
  }else{
    s.push(g.box(150,200,170,70,'ROA','blue',{sub:P2(ROA)}),g.box(300,200,36,36,'×','gray',{flat:1}),g.box(450,200,190,70,'Assets ÷ equity','orange',{sub:F.x(TA/EQ,1)}),g.box(600,200,36,36,'=','gray',{flat:1}),g.box(730,200,160,70,'ROE','green',{sub:P(ROE),hot:1}));
    s.push(g.T(430,310,'Banks earn thin returns on assets; leverage turns them into a normal return on equity.',{a:'middle',cls:'m'}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Net interest income',short:'NII',m:{nii:M(NII),nim:P2(NIM)},
  b:`Lakeside earns ${M(II)} of interest on its assets and pays ${M(IE)} to depositors and wholesale lenders. The difference, <b>net interest income</b>, is ${M(NII)}: a <b>net interest margin</b> of ${P2(NIM)} on assets. Cheap, sticky deposits are a bank’s most valuable raw material.`},
 {k:'math',t:'From NII to net income',short:'P&L',m:{cir:P0(CIR),roe:P(ROE)},
  b:`Add ${M(FEES)} of fees, subtract ${M(OPEX)} of branches, staff and IT (a <b>cost-income ratio</b> of ${P0(CIR)}) and ${M1(EL)} of expected loan losses, then tax: net income is ${M1(NI)}, an ROE of <b>${P(ROE)}</b>.`},
 {k:'insight',t:'Thin margins, lots of leverage',short:'ROA × leverage',
  b:`Lakeside earns only ${P2(ROA)} on its assets. Multiplied by ${F.x(TA/EQ,1)} leverage, that becomes a ${P(ROE)} return on equity. The same leverage multiplies losses, which is why regulators cap it with capital rules.`}
]});

/* ======================================================= credit */
ML.add({id:'bank-credit',title:'Credit Risk & Loan-Loss Provisions',min:10,lvl:'Intermediate',
sub:'Expected loss = probability of default × loss given default × exposure. Recessions multiply both.',
keys:'credit risk expected loss probability of default loss given default exposure at default provisions ifrs 9 ecl cecl stage 1 2 3 recession stress',
learn:['PD × LGD × EAD','Expected loss by loan book','A recession scenario','Provisioning rules (IFRS 9, CECL)'],
cheat:['Expected loss (EL) = PD × LGD × EAD.','Collateral lowers LGD: mortgages lose less than unsecured consumer loans when they default.','In a recession PDs rise several times and collateral values fall, so LGDs rise too.','IFRS 9 and US CECL require banks to provision for expected losses in advance, not only when loans go bad.'],
met:[['el','Expected loss','alert'],['elr','Recession loss','alert'],['ce','CET1 after recession','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,60,[{t:'Book',w:180,a:'l'},{t:'Exposure',w:110},{t:'PD',w:90},{t:'LGD',w:90},{t:'Expected loss',w:140}],[...CR.map(c=>({c:[c[0],M(c[1]),P(c[2]),P0(c[3]),M1(el(c))]})),{c:['Total','','','',M1(EL)],b:1,top:1,tone:'yellow'}],{rh:40}));
    s.push(g.T(60,290,'PD: chance of default in a year. LGD: share lost after selling collateral. Mortgages are secured on homes.',{cls:'m'}));
  }else if(si===1){
    s.push(g.T(60,45,'Loan losses: normal year vs recession ($M)',{cls:'b'}));
    s.push(g.bars(70,70,560,290,[...CR.map(el),...RC.map(el)],{labels:[...CR.map(c=>c[0]),...RC.map(c=>c[0])],c:['green','orange','red','green','orange','red'],fmt:v=>F.n(v,0),gap:16,max:140}));
    s.push(g.T(210,400,'Normal year: '+M1(EL),{a:'middle',cls:'b'}),g.T(500,400,'Recession: '+M1(ELr),{a:'middle',cls:'b',c:'red'}));
    s.push(g.panel(660,80,'Recession',['PD × 2.5','LGD + 10 pts','(house and','business values','fall)'],'red',{w:170}));
  }else{
    s.push(g.timeline(110,160,640,[['Stage 1','performing:\n12-month loss'],['Stage 2','risk up a lot:\nlifetime loss'],['Stage 3','defaulted:\nlifetime loss']],{done:2,c:'orange'}));
    s.push(g.panel(110,280,'Recession hit',[`extra losses ${M1(ELr-EL)}`,`after tax ${M1((ELr-EL)*(1-TAX))}`,`CET1 ${P(CET1R)} → ${P(CET1Rs)}`],'red',{w:280}),g.panel(450,280,'Why it matters',['provisions rise before','defaults, cutting profit','early in a downturn'],'blue',{w:280}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Expected loss by book',short:'EL',m:{el:M1(EL)},
  b:`For each loan book Lakeside estimates the <b>probability of default</b> (PD), the <b>loss given default</b> after selling any collateral (LGD) and the <b>exposure</b>. Mortgages rarely default and are secured on homes; consumer loans default more and recover little. Expected loss: <b>${M1(EL)}</b> a year, priced into the loan rates.`},
 {k:'problem',t:'When a recession hits',short:'Recession',m:{elr:M1(ELr)},
  b:`In a recession default rates might rise 2.5 times and collateral values fall. Losses jump from ${M1(EL)} to <b>${M1(ELr)}</b>, most of them on small-business and consumer loans. Café owners struggle at exactly the moment the bank needs them to repay.`},
 {k:'technique',t:'Provisioning ahead of losses',short:'IFRS 9 / CECL',m:{ce:P(CET1Rs)},
  b:`Under IFRS 9 (and the US CECL standard) banks book expected losses in advance: 12 months of expected loss for healthy loans, lifetime loss once risk rises sharply. The recession’s extra losses would cut Lakeside’s capital ratio from ${P(CET1R)} to ${P(CET1Rs)}: painful, survivable. That cushion is the subject of the next lesson.`}
]});

/* ======================================================= capital */
ML.add({id:'bank-capital',title:'Bank Capital: Risk-Weighted Assets & CET1',min:11,lvl:'Advanced',
sub:'Regulators require equity in proportion to how risky the assets are. The key number is the CET1 ratio.',
keys:'bank capital basel iii risk weighted assets rwa cet1 ratio tier 1 capital buffers leverage ratio stress test capital requirements',
learn:['Risk-weighted assets','CET1 capital and the CET1 ratio','Minimums and buffers','The leverage ratio backstop'],
cheat:['RWA = each exposure × a risk weight (e.g. government bonds 0%, mortgages ~35%, business loans ~100%) + operational and market risk.','CET1 = common equity minus deductions such as goodwill and intangibles.','CET1 ratio = CET1 ÷ RWA. Basel III minimum 4.5% plus a 2.5% conservation buffer, plus bank-specific add-ons.','Leverage ratio = Tier 1 capital ÷ total exposure (minimum 3%), a non-risk-based backstop.'],
met:[['rwa','Risk-weighted assets','scale'],['c1','CET1 ratio','check'],['lr','Leverage ratio','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,50,[{t:'Exposure',w:220,a:'l'},{t:'Amount',w:100},{t:'Risk weight',w:110},{t:'RWA',w:100}],[...A.map(a=>({c:[a[0],F.n(a[1]),P0(a[4]),F.n(a[1]*a[4])]})),{c:['Operational risk (simplified)','','',F.n(RWAo)]},{c:['Total RWA','','',F.n(RWA)],b:1,top:1,tone:'yellow'}],{rh:34}));
    s.push(g.panel(620,70,'Note',['weights are','illustrative,','Basel III-style'],'gray',{w:160}));
  }else if(si===1){
    s.push(g.wf(60,60,360,300,[['Equity',EQ,'t'],['Intangibles',-INTANG],['CET1',CET1,'t']],{fmt:v=>F.n(v),gap:30}));
    const h=300,y0=60,mx=.16,x=520;let acc=0;
    REQ.forEach((r,i)=>{const bh=r/mx*h;s.push(g.R(x,y0+h-(acc+r)/mx*h,90,bh,{fill:`color-mix(in srgb,var(--${['red','orange','yellow'][i]}) 40%,var(--mixbase))`,stroke:'var(--edge)',sw:1.2}),g.T(x-8,y0+h-(acc+r/2)/mx*h+4,['minimum 4.5%','buffer 2.5%','add-ons 2%'][i],{a:'end',cls:'m'}));acc+=r});
    s.push(g.R(650,y0+h-CET1R/mx*h,90,CET1R/mx*h,{fill:'color-mix(in srgb,var(--green) 40%,var(--mixbase))',stroke:'var(--edge)',sw:1.3}),g.T(565,y0+h+16,`required ${P(REQT)}`,{a:'middle',cls:'b'}),g.T(695,y0+h+16,`Lakeside ${P(CET1R)}`,{a:'middle',cls:'b',c:'green'}));
  }else{
    s.push(g.bars(120,80,300,280,[LEVR,.03],{labels:['Lakeside','Minimum'],c:['blue','red'],fmt:v=>P(v),gap:60,max:.1}),g.T(270,60,'Leverage ratio: capital ÷ total assets',{a:'middle',cls:'b'}));
    s.push(g.panel(490,90,'Why two tests?',['risk weights can be wrong','(2008: “safe” AAA assets)','the leverage ratio needs','no model at all'],'blue',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'Risk-weighted assets',short:'RWA',m:{rwa:M(RWA)},
  b:`Regulators weight each asset by risk: cash and government bonds 0%, mortgages 35%, business loans 100%. Adding a charge for operational risk, Lakeside’s ${M(TA)} of assets count as <b>${M(RWA)}</b> of risk-weighted assets.`},
 {k:'math',t:'The CET1 ratio',short:'CET1',m:{c1:P(CET1R)},
  b:`Capital that can absorb losses is common equity minus intangibles: <b>CET1</b> of ${M(CET1)}. Divided by RWA, Lakeside’s <b>CET1 ratio</b> is ${P(CET1R)}, against an illustrative requirement of ${P(REQT)} (4.5% minimum + 2.5% buffer + 2% bank-specific). The excess is a safety margin, and money that could be paid out if regulators agree.`},
 {k:'insight',t:'A simple backstop',short:'Leverage ratio',m:{lr:P(LEVR)},
  b:`Risk weights depend on models that can be wrong. The <b>leverage ratio</b> ignores them: capital ÷ total assets must be at least 3%. Lakeside’s is ${P(LEVR)}.`}
]});

/* ======================================================= liquidity & runs */
ML.add({id:'bank-liquidity',title:'Liquidity, Deposit Runs & the LCR',min:10,lvl:'Advanced',
sub:'A solvent bank can still fail if depositors leave faster than it can raise cash. Uninsured deposits run first.',
keys:'bank liquidity bank run deposit insurance uninsured deposits liquidity coverage ratio lcr hqla net stable funding ratio nsfr central bank lender of last resort',
learn:['Liquidity vs capital','Which deposits run','The liquidity coverage ratio','How a run unfolds today'],
cheat:['LCR = high-quality liquid assets ÷ net cash outflows over a 30-day stress; must be ≥ 100%.','Stress outflow rates differ: insured retail deposits ~5%, uninsured corporate ~25–40%, maturing wholesale 100%.','Deposit insurance makes small savers stay; large uninsured depositors can leave in hours.','Central banks lend against good collateral as lender of last resort.'],
met:[['hq','Liquid assets (HQLA)','bank'],['lcr','LCR','check'],['run','Run outflow','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,50,[{t:'30-day stress outflows',w:280,a:'l'},{t:'Balance',w:100},{t:'Run-off',w:90},{t:'Outflow',w:100}],[...OUTF.map(o=>({c:[o[0],F.n(o[1]),P0(o[2]),F.n(o[1]*o[2])]})),{c:['Less loan repayments in','','',F.n(-INF)]},{c:['Net outflow','','',F.n(OUT-INF)],b:1,top:1},{c:['HQLA (cash + government bonds)','','',F.n(HQLA)],tone:'green'},{c:['LCR','','',P0(LCR)],b:1,tone:'green'}],{rh:34}));
  }else{
    const bw=110,h=300,y0=70,mx=3500;
    const bar=(x,v,c,l,sub)=>{const bh=v/mx*h;s.push(g.R(x,y0+h-bh,bw,bh,{fill:`color-mix(in srgb,var(--${c}) 40%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3,rx:3}),g.T(x+bw/2,y0+h-bh-6,M(v),{a:'middle',cls:'b'}),g.T(x+bw/2,y0+h+16,l,{a:'middle',cls:'b'}),g.T(x+bw/2,y0+h+30,sub,{a:'middle',cls:'m'}))};
    bar(80,RUNT,'red','Withdrawn','in 2 days');bar(240,1000,'gray','Cash','on hand');bar(400,SELL,'blue','Bonds sold','to raise cash');
    if(si===2){s.push(g.panel(570,80,'And the bonds?',['rates have risen 2%',`bonds are worth ${P0(DUR*SHOCK)} less`,`selling ${M(SELL)} realises ~${M(LOSSR)}`,`= ${P0(LOSSR/EQ)} of equity`,'→ see next lesson'],'red',{w:260}))}
    else s.push(g.panel(570,80,'A modern run',['news spreads online','uninsured depositors','move money by app','70% gone in 2 days'],'orange',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'The liquidity coverage ratio',short:'LCR',m:{hq:M(HQLA),lcr:P0(LCR)},
  b:`Regulators ask: could the bank survive 30 days of stress? Lakeside holds ${M(HQLA)} of cash and government bonds and expects net outflows of ${M(OUT-INF)} in a stress, assuming insured savers mostly stay. <b>LCR</b> = ${P0(LCR)}, above the 100% minimum.`},
 {k:'problem',t:'A run that beats the model',short:'Run',m:{run:M(RUNT)},
  b:`Rumours spread online. Within two days 70% of uninsured and corporate deposits and 5% of insured ones leave: <b>${M(RUNT)}</b>, far more than the stress test assumed. Lakeside pays out its ${M(1000)} of cash and must sell ${M(SELL)} of bonds.`},
 {k:'tradeoff',t:'Liquidity becomes solvency',short:'Fire sale',
  b:'Bonds that were safe and liquid have fallen in value because interest rates rose. Selling them turns a paper loss into a real one that eats into capital, which scares more depositors. Central banks lend against good collateral to stop this spiral; deposit insurance keeps small savers calm.'}
]});

/* ======================================================= interest-rate risk */
const RS=[.01,.02,.03];
ML.add({id:'bank-rate-risk',title:'Interest-Rate Risk on the Balance Sheet',min:9,lvl:'Advanced',
sub:'When rates rise, long-dated bonds and fixed-rate loans lose value. Accounting can hide it until a bank must sell.',
keys:'interest rate risk banking book duration unrealised losses held to maturity available for sale economic value of equity eve nii sensitivity repricing gap',
learn:['Duration: price change per 1% rate move','Unrealised losses on bonds','Held-to-maturity accounting','NII vs economic value'],
cheat:['Price change ≈ − duration × rate change. A 6-year duration bond loses ~12% if rates rise 2%.','Bonds labelled held-to-maturity are carried at cost: losses stay off the capital ratio unless sold.','NII sensitivity looks at next year’s income; economic value of equity (EVE) looks at the value of all future cash flows.','Banks hedge with swaps and by matching asset and liability repricing.'],
met:[['du','Bond duration','clock'],['ls','Loss at +2%','alert'],['eq','Share of equity','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.bars(120,80,420,280,RS.map(r=>2000*DUR*r),{labels:RS.map(r=>'rates +'+P0(r)),c:['yellow','orange','red'],fmt:v=>M(v),gap:40,max:420}),g.T(330,60,`Loss on ${M(2000)} of bonds, duration ${DUR} years`,{a:'middle',cls:'b'}));
    s.push(g.panel(600,90,'Rule of thumb',['% price change','≈ − duration','  × rate change'],'blue',{w:200}));
  }else if(si===1){
    s.push(g.table(70,70,[{t:'',w:250,a:'l'},{t:'Held to maturity',w:220,a:'l'},{t:'Available for sale',w:220,a:'l'}],[{c:['Carried at','cost','market value']},{c:['Loss when rates rise','hidden (note only)','hits equity (OCI)']},{c:['If sold early','loss becomes real','already counted']},{c:['Lakeside, +2% rates',`${M(BLOSS)} unseen`,`${M(BLOSS)} visible`]}],{rh:42}));
    s.push(g.T(70,315,`${M(BLOSS)} is ${P0(BLOSS/EQ)} of Lakeside’s equity: invisible in the ratios, very visible in a run.`,{cls:'b'}));
  }else{
    s.push(g.panel(70,80,'Two lenses',['NII: next year’s income','  (deposits reprice slowly,','   so rising rates often help)','EVE: value of all future','  cash flows (often falls)'],'blue',{w:340}),g.panel(450,80,'Managing it',['shorter bonds','interest-rate swaps','  (module 13)','limits on EVE loss per','  1% move'],'green',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Duration and rising rates',short:'Duration',m:{du:DUR+' years',ls:M(BLOSS),eq:P0(BLOSS/EQ)},
  b:`Lakeside’s ${M(2000)} of government bonds have a <b>duration</b> of ${DUR} years: each 1% rise in rates cuts their value about ${DUR}%. If rates rise 2%, they lose about <b>${M(BLOSS)}</b>, ${P0(BLOSS/EQ)} of the bank’s equity, without any borrower defaulting.`},
 {k:'problem',t:'Hidden by accounting',short:'HTM',
  b:'Bonds labelled <b>held to maturity</b> are carried at cost, so the loss never touches the capital ratio, unless the bank is forced to sell. Combined with flighty uninsured deposits, that is the mix behind several bank failures when rates rose sharply.'},
 {k:'recap',t:'Measuring and managing it',short:'Manage',
  b:'Banks track two measures: <b>NII sensitivity</b> (next year’s income) and <b>economic value of equity</b> (the value of everything). They manage the gap with shorter assets, interest-rate swaps from module 13, and limits set by the board and regulators.'}
]});

/* ======================================================= valuation */
ML.add({id:'bank-valuation',title:'Valuing a Bank',min:9,lvl:'Advanced',
sub:'Deposits are raw material, not financing, so value the equity directly: P/TBV against return on tangible equity.',
keys:'bank valuation price to tangible book rotce return on tangible equity justified p/b dividend discount excess capital why not ev ebitda',
learn:['Why EV and EBITDA do not apply','Justified P/TBV from ROTE','Peers on the ROE line','Adjusting for excess capital'],
cheat:['Debt and deposits are operating items for a bank: value equity, not the enterprise.','Justified P/TBV = (ROTE − g) ÷ (Ke − g). A bank earning its cost of equity is worth tangible book.','Excess capital above requirements can be valued separately (it could be paid out).','Same family of methods as insurers (lesson 10.8): P/B vs ROE, dividend discount, residual income.'],
met:[['rt','ROTE','trend'],['pb','Justified P/TBV','scale'],['v','Equity value','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(160,200,180,70,'ROTE − g','green',{sub:`${P(ROTE)} − ${P0(G)}`}),g.box(310,200,36,36,'÷','gray',{flat:1}),g.box(460,200,180,70,'Ke − g','red',{sub:`${P0(KE)} − ${P0(G)}`}),g.box(610,200,36,36,'=','gray',{flat:1}),g.box(745,200,170,70,'Justified P/TBV','blue',{sub:F.x(PTBV,2),hot:1}));
    s.push(g.T(430,320,`Equity value ≈ ${F.x(PTBV,2)} × tangible book ${M(CET1)} = ${M(VAL)}`,{a:'middle',cls:'b'}));
  }else if(si===1){
    const pb=r=>(r-G)/(KE-G);
    const Pl=g.plot({x:90,y:50,w:560,h:320,xr:[.04,.19],yr:[.2,2.2],nx:5,ny:5,ticks:1,title:'price / tangible book, by return on tangible equity'});
    s.push(Pl.svg,Pl.fn(pb,'blue',{cls:'dash'}),Pl.pts(PEERB.map(p=>({x:p[1],y:p[2],c:'gray'})),6));
    PEERB.forEach(p=>s.push(g.T(Pl.sx(p[1])+8,Pl.sy(p[2])+4,p[0],{cls:'m'})));
    s.push(g.C(Pl.sx(ROTE),Pl.sy(PTBV),8,'green',{cls:'big'}),g.T(Pl.sx(ROTE)-10,Pl.sy(PTBV)-12,`Lakeside ${F.x(PTBV,2)}`,{a:'end',cls:'b',c:'green'}));
  }else{
    const exc=CET1-REQT*RWA-0.02*RWA;
    s.push(g.table(80,70,[{t:'',w:300,a:'l'},{t:'$M',w:140}],[{c:['CET1 capital',M(CET1)]},{c:[`Needed at ${P(REQT)} + 2% management buffer`,M((REQT+.02)*RWA)]},{c:['Excess capital',M(exc)],b:1,tone:'green'}],{rh:40}));
    s.push(g.panel(560,80,'Use it to',['grow lending','pay a special dividend','buy back shares','(with regulator approval)'],'blue',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Value the equity directly',short:'P/TBV',m:{rt:P(ROTE),pb:F.x(PTBV,2),v:M(VAL)},
  b:`As with insurers, a bank’s deposits and borrowings are its raw material, so EV/EBITDA and unlevered DCF make no sense. Lakeside earns a <b>${P(ROTE)}</b> return on tangible equity against an ${P0(KE)} cost of equity, so it is worth <b>${F.x(PTBV,2)}</b> tangible book: about ${M(VAL)}.`},
 {k:'insight',t:'Peers line up on returns',short:'Peers',
  b:'Across listed banks, higher returns on tangible equity go with higher price-to-tangible-book. Banks below the line may be cheap, or the market may doubt their loan books, deposits or bond losses.'},
 {k:'recap',t:'Excess capital and the full toolkit',short:'Recap',
  b:'Capital above what regulators and a prudent buffer require could be paid out, so analysts often value it separately. Together with dividend discount and residual income (module 06), these are the tools for banks and insurers alike, and the end of the Deal Room course.'}
]});
})();
