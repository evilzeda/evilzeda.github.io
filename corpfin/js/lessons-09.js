/* 09 · Debt Financing & Collateral: collateral, advance rates & borrowing base, loan structures, amortisation & DSCR,
   debt vs equity, recovery in default, debt capacity. Uses Kopi Kita's balance sheet and the roastery project from 06.1. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F,C=CF.S,o=C.o;
const M=v=>F.n(v,1),M0=v=>F.n(v,0),$=v=>'$'+v.toFixed(2);
const ann=(L,r,n)=>L*r/(1-Math.pow(1+r,-n));
const PROJ=[18,22,26,26,26,26,26,26]; /* roastery project cash flows from lesson 06.1 */

/* ======================================================= collateral */
const PD=.03,LGDu=.60,LGDs=.25;
ML.add({id:'collateral',title:'Collateral & Secured Lending',min:10,lvl:'Beginner',
sub:'Assets pledged to a lender, who can take and sell them if the loan is not repaid.',
keys:'collateral security interest secured loan unsecured lien pledge mortgage negative pledge guarantee expected loss pd lgd',
learn:['Secured vs unsecured lending','What can serve as collateral','How security is created and protected','Why collateral lowers the interest rate'],
cheat:['Collateral = assets a borrower pledges; if it defaults, the lender can enforce on them.','Common collateral: receivables, inventory, equipment, real estate, IP, shares of subsidiaries; plus guarantees.','Security is created by a pledge, lien or mortgage and usually must be registered (“perfected”) to rank first.','Expected loss = PD × LGD × exposure. Collateral cuts LGD, so secured loans are cheaper.'],
met:[['pd','Default probability','alert'],['lu','Loss if unsecured','dollar'],['ls','Loss if secured','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,150,220,70,'Unsecured lender','red',{sub:'claim on the company in general'}),g.box(660,150,220,70,'Secured lender','green',{sub:'claim on specific assets first',hot:1}));
    s.push(g.box(430,320,220,70,o.name,'gray',{sub:'borrower'}),g.A(430,285,240,190,{c:'red',dash:1}),g.A(430,285,620,190,{c:'green'}));
    s.push(g.T(430,440,'If the borrower fails, the secured lender can take and sell the pledged assets.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(40,60,[{t:'Collateral type',w:200,a:'l'},{t:'Kopi Kita example',w:270,a:'l'},{t:'Book value',w:110},{t:'Easy to sell?',w:150,a:'l'}],[{c:['Cash & deposits','bank balances',M0(o.cash),'very'],cc:[null,null,null,'green']},{c:['Receivables','corporate catering invoices','50','yes'],cc:[null,null,null,'green']},{c:['Inventory','green & roasted beans','100','fairly (perishable)'],cc:[null,null,null,'yellow']},{c:['Equipment','roasters, espresso machines',M0(o.ppe0),'slowly, at a discount'],cc:[null,null,null,'orange']},{c:['Intangibles / IP','brand, recipes','not booked','hard'],cc:[null,null,null,'red']},{c:['Shares & guarantees','80% of the roastery; parent guarantee','—','depends'],cc:[null,null,null,'gray']}],{rh:36}));
  }else if(si===2){
    s.push(g.timeline(90,190,680,[['Loan agreement','+ security docs'],['Register','“perfect” the lien'],['Monitor','reports & audits'],['Default?','enforce'],['Sell assets','repay lender']],{on:1,done:1,c:'green'}));
    s.push(g.panel(150,290,'Also in loan documents',['negative pledge: no security for other lenders','guarantees from subsidiaries','cross-default clauses'],'yellow',{w:560}));
  }else if(si===3){
    s.push(g.bars(150,90,400,280,[PD*LGDu,PD*LGDs],{labels:['unsecured','secured'],c:['red','green'],fmt:v=>F.p(v,2)+' a year',gap:90,max:.025}));
    s.push(g.panel(600,100,'Expected loss',['= PD × LGD',`PD ${F.p(PD,0)} (same borrower)`,`LGD ${F.p(LGDu,0)} vs ${F.p(LGDs,0)}`,'','lower expected loss','→ lower interest margin'],'blue',{w:240}));
  }else{
    s.push(g.panel(70,80,'Collateral helps',['cheaper borrowing','access for companies with','  weak or volatile cash flow','more debt for the same risk'],'green',{w:330}),g.panel(450,80,'Collateral costs',['assets are tied up: harder to sell','  or re-finance','reporting & legal costs','lenders gain control in distress'],'red',{w:330}));
  }
  return s.join('');
},
anim(si,t,g){if(si===0){const p=(t%2.4)/2.4;return g.dot(430,285,620,190,p,'green')}return ''},
steps:[
 {k:'setup',t:'Secured vs unsecured',short:'Idea',
  b:'An <b>unsecured</b> lender has a general claim on the borrower. A <b>secured</b> lender also holds a claim on specific assets, the <b>collateral</b>, and can take and sell them if the loan is not repaid. It is the business version of a mortgage on a house.'},
 {k:'technique',t:'What can be pledged',short:'Types',
  b:`Almost any asset that can be identified and sold. ${o.name} could pledge receivables, its bean inventory, its roasting and coffee equipment, and the shares of its roastery subsidiary. Lenders like assets that are easy to value and quick to sell; brands and recipes are much harder.`},
 {k:'technique',t:'Creating and protecting security',short:'Process',
  b:'Security is created in the loan documents (a pledge, lien, charge or mortgage) and usually registered so it ranks ahead of later creditors. Lenders then monitor the collateral and add protections such as a <b>negative pledge</b> (no security for anyone else) and guarantees from subsidiaries.'},
 {k:'math',t:'Why secured loans are cheaper',short:'Pricing',m:{pd:F.p(PD,0),lu:F.p(PD*LGDu,2),ls:F.p(PD*LGDs,2)},
  b:`A lender’s expected loss = probability of default × loss given default. Collateral does not make default less likely, but it cuts the loss: here from ${F.p(LGDu,0)} to ${F.p(LGDs,0)}. Expected loss falls from ${F.p(PD*LGDu,2)} to ${F.p(PD*LGDs,2)} a year, so the lender can charge a smaller margin.`},
 {k:'tradeoff',t:'The trade-off',short:'Trade-off',
  b:'Collateral buys cheaper and larger loans, at the price of flexibility: pledged assets cannot be freely sold or pledged again, and secured lenders hold the strongest hand if things go wrong.'}
]});

/* ======================================================= advance rates, LTV, borrowing base */
const COL=[['Receivables',50,1,.85,'blue'],['Inventory',100,1,.50,'green'],['Equipment (orderly liquidation value)',o.ppe0,.40,.80,'orange'],['Brand',200,1,0,'gray']];
const capRows=COL.map(([n,b,v,a,c])=>({n,b,val:b*v,a,cap:b*v*a,c})),capTot=capRows.reduce((s,r)=>s+r.cap,0);
const res=10,bbase=capRows[0].cap+capRows[1].cap-res;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],seas=[.85,.8,.85,.9,.95,1,1,1.05,1.1,1.2,1.3,1.15];
const bbM=seas.map(k=>50*k*.85+100*k*.5-res),drawM=seas.map(k=>Math.max(0,(k-.8)*180));
ML.add({id:'borrowing-base',title:'Advance Rates, LTV & the Borrowing Base',min:12,lvl:'Intermediate',
sub:'How much a lender will lend against each asset, and how an asset-based revolver moves with the business.',
keys:'advance rate loan to value ltv haircut borrowing base asset based lending abl orderly liquidation value reserves availability',
learn:['Loan-to-value and haircuts','Advance rates by asset type','Kopi Kita’s collateral capacity','The borrowing base of an asset-based revolver'],
cheat:['LTV = loan ÷ collateral value; advance rate = the maximum LTV a lender accepts for an asset.','Typical advance rates: eligible receivables 80–90%, inventory 50–65% (of cost or net orderly liquidation value), equipment 70–80% of orderly liquidation value, real estate 50–75%.','Borrowing base = Σ eligible collateral × advance rate − reserves. Availability rises and falls with receivables and inventory.','Cash-flow lending sizes debt on EBITDA instead; LBO term loans are cash-flow loans.'],
met:[['ltv','House LTV','scale'],['cc','Collateral capacity','layers'],['bb','Borrowing base','bank']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(200,70,150,340,[['Mortgage $400k',400,'orange'],['Your equity $100k',100,'green']],{title:'House worth $500k',fmt:v=>'$'+v+'k'}));
    s.push(g.panel(470,90,'Loan-to-value',['LTV = $400k ÷ $500k = 80%','','the bank’s cushion is the 20%','the house could fall in value','before its loan is at risk','','the lower the LTV, the safer'],'yellow',{w:330}));
  }else if(si===1){
    s.push(g.table(30,60,[{t:'Asset',w:270,a:'l'},{t:'Book',w:80},{t:'Value used',w:110},{t:'Advance rate',w:120},{t:'Can borrow',w:120}],[...capRows.map(r=>({c:[r.n,M0(r.b),M0(r.val),F.p(r.a,0),M(r.cap)],cc:[r.c,null,null,null,null]})),{c:['Collateral capacity','','','',M(capTot)],b:1,hi:1,top:1}],{rh:38}));
    s.push(g.T(30,300,'Equipment is valued at what it would fetch in an orderly sale (40% of book), then advanced at 80%.',{cls:'m'}),g.T(30,318,'Brands are usually not lendable at all in this kind of facility.',{cls:'m'}));
  }else if(si===2){
    s.push(g.wf(60,60,560,320,[['Receivables\n× 85%',capRows[0].cap,'t'],['Inventory\n× 50%',capRows[1].cap],['Reserves',-res],['Borrowing\nbase',bbase,'t']],{fmt:v=>F.n(v,1),gap:40}));
    s.push(g.panel(650,80,'ABL revolver',['lends only against','receivables & inventory','',`limit ${F.m(bbase,1)} today`,'updated monthly or','weekly by a report'],'blue',{w:200}));
  }else if(si===3){
    const P=g.plot({x:90,y:50,w:600,h:320,xr:[0,11],yr:[0,140],nx:11,ny:7,yl:'$M'});
    [0,20,40,60,80,100,120,140].forEach(v=>s.push(g.T(P.x-8,P.sy(v)+4,v,{a:'end',cls:'m'})));
    s.push(P.svg,P.line(bbM.map((v,i)=>[i,v]),'blue',{w:3}),P.line(drawM.map((v,i)=>[i,v]),'orange',{w:3}));
    months.forEach((m,i)=>s.push(g.T(P.sx(i),P.y+P.h+15,m,{a:'middle',cls:'m'})));
    s.push(g.T(P.sx(.2),P.sy(bbM[0])-10,'borrowing base (limit)',{cls:'b',c:'blue'}),g.T(P.sx(3),P.sy(drawM[3])+22,'amount drawn',{cls:'b',c:'orange'}));
    const gap=bbM.map((b,i)=>b-drawM[i]),mi=gap.indexOf(Math.min(...gap));s.push(g.C(P.sx(mi),P.sy(drawM[mi]),7,'red',{cls:'big'}),g.T(P.sx(mi),P.sy(bbM[mi])-16,`tightest month: ${F.m(gap[mi],1)} headroom`,{a:'end',cls:'b',c:'red'}));
  }else{
    s.push(g.table(80,80,[{t:'',w:220,a:'l'},{t:'Asset-based loan',w:240,a:'l'},{t:'Cash-flow loan',w:240,a:'l'}],[{c:['Sized on','collateral × advance rates','a multiple of EBITDA']},{c:['KOPI capacity',F.m(capTot,0)+' (all assets)','3.0x × $200M = $600M']},{c:['Monitoring','borrowing base reports, field exams','financial covenants']},{c:['Typical user','retailers, distributors, cyclicals','stable earners, LBOs']}],{rh:40}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Loan-to-value',short:'LTV',m:{ltv:'80%'},
  b:'Lenders rarely lend 100% of an asset’s value. The ratio loan ÷ collateral value is the <b>loan-to-value</b> (LTV). The gap to 100% is the lender’s cushion against the asset losing value or selling at a discount.'},
 {k:'technique',t:'Advance rates by asset',short:'Advance rates',m:{cc:F.m(capTot,1)},
  b:`Each asset gets its own maximum LTV, the <b>advance rate</b>, reflecting how reliably it converts to cash. Receivables are close to cash; inventory less so; equipment sells slowly and cheaply. Applied to ${o.name}’s balance sheet, its assets could support about <b>${F.m(capTot,1)}</b> of secured borrowing.`},
 {k:'math',t:'The borrowing base',short:'Borrowing base',m:{bb:F.m(bbase,1)},
  b:`An <b>asset-based lending</b> (ABL) revolver lends only against receivables and inventory. The limit, the <b>borrowing base</b>, is eligible collateral × advance rates minus reserves the lender holds back (for example for rent or taxes owed): <b>${F.m(bbase,1)}</b> today.`},
 {k:'insight',t:'It moves with the business',short:'Seasonality',
  b:'Because the limit follows receivables and inventory, it breathes with the seasons. Before the holiday rush Kopi Kita stocks up on beans: inventory rises, so the borrowing base rises just when it needs to borrow more. The danger month is when borrowing peaks before collateral catches up.'},
 {k:'tradeoff',t:'Asset-based vs cash-flow lending',short:'ABL vs cash-flow',
  b:'Asset-based lenders ask “what can we sell?”; cash-flow lenders ask “what can the business repay?”. Kopi Kita’s earnings support far more debt than its collateral does, which is why the LBO in module 04 used a cash-flow term loan.'}
]});

/* ======================================================= loan structures */
const rv={commit:150,drawn:60,base:.045,margin:.025,fee:.005},rvCost=rv.drawn*(rv.base+rv.margin)+(rv.commit-rv.drawn)*rv.fee;
ML.add({id:'loan-structures',title:'Term Loans, Bullets & Revolvers',min:10,lvl:'Beginner',
sub:'The main shapes of a business loan, how each is repaid, and how banks price them.',
keys:'term loan amortizing bullet balloon revolver revolving credit facility commitment fee undrawn base rate margin sofr spread pricing',
learn:['Amortising term loans vs bullet loans','Revolving credit facilities','Commitment fees on undrawn amounts','How loan pricing is built'],
cheat:['Amortising term loan: repaid in instalments. Bullet: interest only, principal at maturity. Balloon: partly amortising, big final payment.','Revolver: borrow, repay, borrow again up to a limit; pay interest on drawn amounts and a commitment fee on the undrawn part.','Price = floating base rate (e.g. SOFR, EURIBOR) + credit margin; secured and shorter loans get lower margins.'],
met:[['rc','Revolver cost / yr','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:90,y:50,w:600,h:320,xr:[0,7],yr:[0,110],nx:7,ny:5,ticks:1,xl:'year',yl:'balance outstanding (% of loan)'});
    s.push(P.svg,P.line([[0,100],[7,0]],'blue',{w:3}),P.line([[0,100],[6.99,100],[7,0]],'orange',{w:3}),P.line([[0,100],[7,40],[7,0]],'purple',{w:2.5,cls:'dash'}));
    s.push(g.T(P.sx(3.5),P.sy(50)+18,'amortising',{cls:'b',c:'blue'}),g.T(P.sx(3.5),P.sy(100)-8,'bullet',{cls:'b',c:'orange'}),g.T(P.sx(5),P.sy(57)-10,'balloon',{cls:'b',c:'purple'}));
  }else if(si===1){
    const P=g.plot({x:90,y:50,w:600,h:320,xr:[0,11],yr:[0,160],nx:11,ny:8,xl:'month',yl:'$M'});
    const dr=[20,10,25,40,55,60,70,80,95,120,140,60];
    s.push(P.svg,P.line([[0,rv.commit],[11,rv.commit]],'red',{w:2.5,cls:'dash'}),g.T(P.sx(.2),P.sy(rv.commit)-8,`commitment ${F.m(rv.commit)}`,{cls:'b',c:'red'}));
    dr.forEach((v,i)=>s.push(g.R(P.sx(i)-14,P.sy(v),28,P.sy(0)-P.sy(v),{fill:'color-mix(in srgb,var(--blue) 50%,var(--mixbase))',stroke:'var(--edge)',sw:1})));
    s.push(g.T(P.sx(9),P.sy(140)-10,'drawn before the holidays, repaid after',{a:'middle',cls:'m'}));
  }else if(si===2){
    s.push(g.wf(60,60,560,320,[['Interest on\ndrawn',rv.drawn*(rv.base+rv.margin),'t'],['Fee on\nundrawn',(rv.commit-rv.drawn)*rv.fee],['Annual\ncost',rvCost,'t']],{fmt:v=>F.n(v,2),gap:50}));
    s.push(g.panel(650,80,'Revolver',[`limit ${F.m(rv.commit)}`,`avg drawn ${F.m(rv.drawn)}`,`rate ${F.p(rv.base)} + ${F.p(rv.margin)}`,`unused fee ${F.p(rv.fee)}`],'blue',{w:200}));
  }else if(si===3){
    s.push(g.table(60,70,[{t:'Loan',w:260,a:'l'},{t:'Base rate',w:120},{t:'Margin',w:120},{t:'All-in',w:120}],[['Secured ABL revolver',.045,.020],['Secured term loan (bank)',.045,.030],['Term loan B (institutional)',.045,.035],['Unsecured senior notes (fixed)',null,null,.10],['Mezzanine / subordinated',null,null,.13]].map(([n,b,m,f])=>({c:[n,b==null?'—':F.p(b),m==null?'—':F.p(m),F.p(f!=null?f:b+m)]})),{rh:36}));
    s.push(g.T(60,300,'Illustrative. Floating loans reset with the base rate; bonds are often fixed.',{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Match the loan to the need',['seasonal working capital → revolver','equipment & stores → amortising','  term loan over asset life','acquisitions / LBO → term loan B','  & bonds (bullet)'],'green',{w:340}),g.panel(450,80,'Watch out',['refinancing risk on bullets','revolvers can be cut or','  frozen in a crisis','floating rates can rise'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Three repayment shapes',short:'Shapes',
  b:'An <b>amortising</b> term loan is repaid in instalments over its life. A <b>bullet</b> loan pays only interest until maturity, then the whole principal. A <b>balloon</b> sits in between: some instalments, then a large final payment. Bullets keep cash in the business but leave a big refinancing need at the end.'},
 {k:'technique',t:'The revolving credit facility',short:'Revolver',
  b:'A <b>revolver</b> works like a company credit card: borrow up to a limit, repay, borrow again. It funds seasonal swings in working capital. Kopi Kita draws before the holiday season, when it stocks up on beans, and repays in January.'},
 {k:'math',t:'Paying for a revolver',short:'Fees',m:{rc:F.m(rvCost,2)},
  b:`Interest is charged only on what is drawn. But the bank must keep the rest available, so it charges a <b>commitment fee</b> on the undrawn amount. With ${F.m(rv.drawn)} drawn on average out of ${F.m(rv.commit)}, the facility costs about <b>${F.m(rvCost,2)}</b> a year.`},
 {k:'technique',t:'How loans are priced',short:'Pricing',
  b:'Bank loans usually float: a <b>base rate</b> (such as SOFR or EURIBOR) plus a credit <b>margin</b> that reflects the borrower’s risk, the collateral and the tenor. Bonds are more often fixed. Lower in the capital structure, higher the rate.'},
 {k:'recap',t:'Match funding to use',short:'Matching',
  b:'Fund short-term needs with short-term, flexible debt and long-lived assets with long-term, amortising debt. Mismatches are a classic cause of liquidity crises.'}
]});

/* ======================================================= amortisation schedules & DSCR */
const LN={L:90,r:.07,n:8},pmt=ann(LN.L,LN.r,LN.n);
function sched(kind){let b=LN.L;const rows=[];for(let t=1;t<=LN.n;t++){const i=b*LN.r;let p;if(kind==='ann')p=pmt-i;else if(kind==='eq')p=LN.L/LN.n;else if(kind==='bul')p=t===LN.n?b:0;else{p=t===1?0:ann(LN.L,LN.r,LN.n-1)-i}b-=p;rows.push({t,i,p,ds:i+p,bal:b})}return rows}
const SA=sched('ann'),SE=sched('eq'),SB=sched('bul'),SG=sched('grace');
const tot=S=>S.reduce((a,r)=>a+r.i,0),dscr=S=>S.map((r,i)=>PROJ[i]/r.ds);
ML.add({id:'loan-amortization',title:'Amortisation Schedules & DSCR',min:12,lvl:'Intermediate',
sub:'Interest vs principal over a loan’s life, and whether the project’s cash can cover each payment.',
keys:'amortization schedule annuity equal principal bullet interest principal debt service coverage ratio dscr cfads grace period sculpting',
learn:['The annuity (level payment) schedule','Equal-principal and bullet alternatives','Total interest paid under each','DSCR: can the cash cover debt service?'],
cheat:['Annuity payment = L × r ÷ (1 − (1 + r)⁻ⁿ); interest falls and principal rises each year.','Equal principal: falling payments. Bullet: lowest payments, biggest total interest and refinancing risk.','DSCR = cash flow available for debt service ÷ (interest + principal). Lenders often require ≥ 1.2–1.3x.','Grace periods or sculpted repayments match debt service to the project’s cash ramp-up.'],
met:[['pm','Annual payment','dollar'],['ti','Total interest','bank'],['ds','Min DSCR','alert']],
draw(si,g){
  const s=[];const ys=SA.map(r=>'Y'+r.t);
  if(si===0){
    s.push(g.table(40,50,[{t:'Year',w:90,a:'l'},{t:'Opening',w:110},{t:'Interest',w:110},{t:'Principal',w:110},{t:'Payment',w:110},{t:'Closing',w:110}],SA.map(r=>({c:['Y'+r.t,M(r.bal+r.p),M(r.i),M(r.p),M(r.ds),M(Math.max(0,r.bal))]})),{rh:32}));
  }else if(si===1){
    const x0=90,bw=60,gp=26,h=300,y0=70,mx=pmt*1.15;
    SA.forEach((r,i)=>{const x=x0+i*(bw+gp);const hi=r.i/mx*h,hp=r.p/mx*h;s.push(g.R(x,y0+h-hp,bw,hp,{fill:'color-mix(in srgb,var(--blue) 50%,var(--mixbase))',stroke:'var(--edge)',sw:1.1}),g.R(x,y0+h-hp-hi,bw,hi,{fill:'color-mix(in srgb,var(--red) 45%,var(--mixbase))',stroke:'var(--edge)',sw:1.1}),g.T(x+bw/2,y0+h+16,ys[i],{a:'middle',cls:'m'}))});
    s.push(g.R(620,40,12,12,{fill:'var(--red)'}),g.T(638,50,'interest',{cls:'m'}),g.R(720,40,12,12,{fill:'var(--blue)'}),g.T(738,50,'principal',{cls:'m'}),g.T(x0,50,`Same payment every year: ${F.m(pmt,2)}`,{cls:'b'}));
  }else if(si===2){
    s.push(g.table(80,70,[{t:'Profile',w:200,a:'l'},{t:'Year-1 payment',w:150},{t:'Last payment',w:150},{t:'Total interest',w:150}],[['Annuity',SA],['Equal principal',SE],['Bullet',SB],['1-yr grace, then annuity',SG]].map(([n,S])=>({c:[n,M(S[0].ds),M(S[S.length-1].ds),M(tot(S))]})),{rh:38}));
    s.push(g.T(80,290,'Paying principal later costs more interest, but eases cash flow early on.',{cls:'b'}));
  }else if(si===3){
    const P=g.plot({x:90,y:50,w:580,h:320,xr:[.5,8.5],yr:[0,3],nx:8,ny:6,ticks:0,xl:'year',yl:'DSCR (x)'});
    s.push(P.svg,P.line([[.5,1.25],[8.5,1.25]],'red',{w:2.5,cls:'dash'}),g.T(P.sx(.6),P.sy(1.25)-8,'lender minimum 1.25x',{cls:'b',c:'red'}),P.line([[.5,1],[8.5,1]],'gray',{cls:'dot thin'}));
    const da=dscr(SA),dg=dscr(SG);
    s.push(P.line(da.map((v,i)=>[i+1,v]),'blue',{w:3}),P.pts(da.map((v,i)=>({x:i+1,y:v,c:v<1.25?'red':'blue'})),6),P.line(dg.map((v,i)=>[i+1,Math.min(v,3)]),'green',{w:3,cls:'dash'}));
    [1,2,3,4,5,6,7,8].forEach(v=>s.push(g.T(P.sx(v),P.y+P.h+15,'Y'+v,{a:'middle',cls:'m'})));[0,1,2,3].forEach(v=>s.push(g.T(P.x-8,P.sy(v)+4,v+'x',{a:'end',cls:'m'})));
    s.push(g.panel(690,60,'DSCR',['project cash','÷ debt service','','blue: annuity','green: 1-yr grace'],'blue',{w:150}));
  }else{
    s.push(g.panel(70,80,'Lenders look at',['minimum DSCR (worst year)','average DSCR','loan life coverage ratio','cash sweep if DSCR is high'],'blue',{w:330}),g.panel(450,80,'Fixes when DSCR is low',['longer tenor','grace period at the start','sculpt repayments to cash flow','more equity, smaller loan'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'An annuity schedule',short:'Schedule',m:{pm:F.m(pmt,2)},
  b:`The roastery from lesson 06.1 costs $120M. Kopi Kita funds ${F.m(LN.L)} (75%) with an ${LN.n}-year loan at ${F.p(LN.r,0)}. A level <b>annuity</b> payment of ${F.m(pmt,2)} a year repays it exactly: L × r ÷ (1 − (1 + r)⁻ⁿ).`},
 {k:'insight',t:'Interest falls, principal rises',short:'Split',
  b:'Each payment is the same, but its make-up shifts: early payments are mostly interest, because the balance is high; later ones are mostly principal. That is why paying extra early saves so much interest.'},
 {k:'tradeoff',t:'Other profiles',short:'Compare',m:{ti:F.m(tot(SA),1)},
  b:`<b>Equal principal</b> repays the same amount each year, so payments start high and fall. A <b>bullet</b> pays only interest until the end. Total interest ranges from ${F.m(tot(SE),1)} to ${F.m(tot(SB),1)}: slower repayment costs more but eases the early years.`},
 {k:'math',t:'Debt service coverage',short:'DSCR',m:{ds:F.x(Math.min(...dscr(SA)),2)},
  b:`<b>DSCR</b> = cash available for debt service ÷ (interest + principal). The roastery ramps up from $18M, so in year 1 the annuity is covered only ${F.x(dscr(SA)[0],2)}, below a typical 1.25x minimum. A <b>one-year grace period</b> (interest only), then a seven-year annuity, lifts the minimum to ${F.x(Math.min(...dscr(SG)),2)}.`},
 {k:'recap',t:'Shape the debt to the cash',short:'Recap',
  b:'Lenders size and shape loans so that every year’s payment is covered with room to spare. When cash flows ramp up, use grace periods or sculpted repayments; when they are uncertain, borrow less.'}
]});

/* ======================================================= debt vs equity funding */
const DE={cap:120,ebit:20,r:.07,px:o.price},newSh=DE.cap/DE.px,I0=o.debt*o.rate;
const nB=C.ni1,epsB=nB/C.dil,nD=nB+(DE.ebit-DE.cap*DE.r)*(1-o.tax),epsD=nD/C.dil,nE=nB+DE.ebit*(1-o.tax),epsE=nE/(C.dil+newSh);
const indiff=(()=>{/* EBIT where EPS equal */const a=C.dil,b=C.dil+newSh;return (b*(I0+DE.cap*DE.r)-a*I0)/(b-a)})();
const eps=(E,plan)=>plan==='d'?(E-I0-DE.cap*DE.r)*(1-o.tax)/C.dil:(E-I0)*(1-o.tax)/(C.dil+newSh);
const ebitNew=C.ebit[1]+DE.ebit;
ML.add({id:'debt-vs-equity',title:'Funding a Project: Debt vs Equity',min:12,lvl:'Intermediate',
sub:'Borrow or issue shares? Earnings per share, risk, control and flexibility.',
keys:'debt vs equity financing decision eps ebit indifference point financial leverage roe dilution pecking order control',
learn:['EPS under a loan vs a share issue','The EBIT–EPS indifference point','What leverage does to risk','Control, flexibility and the pecking order'],
cheat:['Debt: interest cost (tax-deductible), no new shares, more fixed charges. Equity: no interest, more shares (dilution).','EBIT–EPS indifference point: above it debt gives higher EPS, below it equity does.','Leverage magnifies both good and bad years.','Pecking order: firms prefer internal cash, then debt, then equity.'],
met:[['ed','EPS with debt','trend'],['ee','EPS with equity','users'],['ix','Indifference EBIT','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,90,260,60,'Roastery: $120M','gray',{sub:'adds ~$20M EBIT a year',hot:1}));
    s.push(g.box(220,260,260,80,'Plan D: borrow','orange',{sub:`${F.m(DE.cap)} loan at ${F.p(DE.r,0)}`}),g.box(640,260,260,80,'Plan E: issue shares','blue',{sub:`${F.n(newSh,1)}M new shares at $${DE.px}`}));
    s.push(g.A(400,125,250,215,{c:'orange'}),g.A(460,125,610,215,{c:'blue'}));
  }else if(si===1){
    s.push(g.table(60,60,[{t:'FY26E, $M',w:240,a:'l'},{t:'No project',w:120},{t:'Plan D (debt)',w:140},{t:'Plan E (equity)',w:150}],[{c:['EBIT',M(C.ebit[1]),M(ebitNew),M(ebitNew)]},{c:['− Interest',M(-I0),M(-I0-DE.cap*DE.r),M(-I0)]},{c:['Net income (25% tax)',M(nB),M(nD),M(nE)],b:1,top:1},{c:['Shares (M)',F.n(C.dil,1),F.n(C.dil,1),F.n(C.dil+newSh,1)]},{c:['EPS',$(epsB),$(epsD),$(epsE)],b:1,hi:1}],{rh:36}));
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:580,h:320,xr:[0,250],yr:[-.3,1.6],nx:5,ny:5,ticks:1,xl:'EBIT ($M)',yl:'EPS ($)'});
    s.push(P.svg,P.line([[0,0],[250,0]],'gray',{w:1.2}),P.fn(E=>eps(E,'d'),'orange',{w:3}),P.fn(E=>eps(E,'e'),'blue',{w:3}));
    s.push(g.C(P.sx(indiff),P.sy(eps(indiff,'e')),7,'purple',{cls:'big'}),g.T(P.sx(indiff)+8,P.sy(eps(indiff,'e'))+18,`indifference EBIT ${F.m(indiff)}`,{cls:'b',c:'purple'}));
    s.push(P.line([[ebitNew,-.3],[ebitNew,1.6]],'green',{cls:'dash'}),g.T(P.sx(ebitNew)-4,P.sy(1.5),`expected ${F.m(ebitNew)}`,{a:'end',cls:'b',c:'green'}),g.T(P.sx(240),P.sy(eps(240,'d'))-10,'debt',{a:'end',cls:'b',c:'orange'}),g.T(P.sx(240),P.sy(eps(240,'e'))+18,'equity',{a:'end',cls:'b',c:'blue'}));
  }else if(si===3){
    const lev=[(o.debt)/C.ebitda[1],(o.debt+DE.cap)/(C.ebitda[1]+DE.ebit)],cov=[C.ebitda[1]/I0,(C.ebitda[1]+DE.ebit)/(I0+DE.cap*DE.r)];
    s.push(g.table(80,70,[{t:'After the project',w:250,a:'l'},{t:'Plan D (debt)',w:180},{t:'Plan E (equity)',w:180}],[{c:['Debt / EBITDA',F.x(lev[1]),F.x(o.debt/(C.ebitda[1]+DE.ebit))]},{c:['Interest cover',F.x(cov[1]),F.x((C.ebitda[1]+DE.ebit)/I0)]},{c:['EPS if EBIT falls 40%',$(eps(ebitNew*.6,'d')),$(eps(ebitNew*.6,'e'))]},{c:['Existing owners’ stake','100%',F.p(C.dil/(C.dil+newSh))]}],{rh:38}));
    s.push(g.T(80,270,'Debt wins in good years, hurts more in bad ones, and keeps control with existing owners.',{cls:'b'}));
  }else{
    s.push(g.panel(70,80,'Pecking order',['1. retained cash (no fees, no signal)','2. debt (cheap, keeps control)','3. new equity last (dilutive,','   signals shares may be rich)'],'purple',{w:340}),g.panel(450,80,'But check capacity',['covenants & ratings limits','collateral available','DSCR in a downside','→ next lessons size it'],'orange',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two ways to pay for the roastery',short:'Choice',
  b:`The $${DE.cap}M roastery should add about $${DE.ebit}M of EBIT a year. ${o.name} can <b>borrow</b> the money at ${F.p(DE.r,0)} or <b>issue</b> ${F.n(newSh,1)}M new shares at today’s $${DE.px}.`},
 {k:'math',t:'Effect on EPS',short:'EPS',m:{ed:$(epsD),ee:$(epsE)},
  b:`Debt adds interest but no shares: EPS rises to <b>${$(epsD)}</b>. Equity adds no interest but spreads profit over more shares: <b>${$(epsE)}</b>. At expected earnings, debt gives the higher EPS.`},
 {k:'insight',t:'The indifference point',short:'Indifference',m:{ix:F.m(indiff)},
  b:`Plot EPS against EBIT for both plans. The debt line is steeper: it starts lower (fixed interest) but rises faster (fewer shares). They cross at EBIT of <b>${F.m(indiff)}</b>. Above it debt wins; below it equity wins. Kopi Kita expects ${F.m(ebitNew)}, comfortably above.`},
 {k:'tradeoff',t:'Leverage cuts both ways',short:'Risk',
  b:'Debt raises leverage and lowers interest cover, so EPS falls faster in a bad year. Equity keeps the balance sheet strong but permanently gives new shareholders a slice of the company.'},
 {k:'recap',t:'The pecking order',short:'Recap',
  b:'In practice companies use internal cash first, then debt, and issue shares last. Whether debt is possible depends on how much more the lenders will allow: the subject of the last lesson.'}
]});

/* ======================================================= recovery in default */
const RD={colSale:260,other:120,sec:300,bonds:250,trade:50,cost:20};
const secGet=Math.min(RD.sec,RD.colSale-RD.cost/2),defi=RD.sec-secGet,pool=RD.other-RD.cost/2,unsClaims=RD.bonds+RD.trade+defi,unsPct=Math.min(1,pool/unsClaims);
const recS=(secGet+defi*unsPct)/RD.sec,recU=unsPct;
ML.add({id:'secured-recovery',title:'Default, Enforcement & Recovery',min:11,lvl:'Intermediate',
sub:'What collateral is worth when a borrower actually fails: who gets paid, from what, and how much.',
keys:'default enforcement recovery rate secured unsecured deficiency claim absolute priority restructuring bankruptcy lgd',
learn:['What happens after a default','Secured lenders are paid from their collateral','Deficiency claims and the unsecured pool','Why recovery rates differ so much'],
cheat:['Default → acceleration → enforcement or a court-supervised restructuring.','Secured lenders recover from their collateral first; any shortfall becomes an unsecured “deficiency” claim.','Unsecured creditors share what is left pro rata.','Recovery = 1 − LGD; secured debt typically recovers far more than unsecured bonds.'],
met:[['rs','Secured recovery','check'],['ru','Unsecured recovery','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.timeline(90,190,680,[['Missed payment','or covenant breach'],['Acceleration','all debt due'],['Standstill','or court process'],['Enforce / sell','collateral'],['Distribute','by priority']],{on:3,done:3,c:'red',alt:1}));
    s.push(g.T(430,330,'A stressed coffee chain: same company, but EBITDA has collapsed in a price war.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.stack(170,60,150,340,[['Pledged equipment & stock',RD.colSale,'green'],['Unpledged assets',RD.other,'gray']],{title:'Assets sold for',side:'l',fmt:v=>F.m(v)}));
    s.push(g.stack(560,60,150,340,[['Secured loan',RD.sec,'blue'],['Bonds (unsecured)',RD.bonds,'purple'],['Suppliers',RD.trade,'orange']],{title:'Claims',fmt:v=>F.m(v)}));
    s.push(g.T(430,440,`Sale costs ${F.m(RD.cost)} come off the top.`,{a:'middle',cls:'m'}));
  }else if(si===2){
    s.push(g.wf(40,60,560,320,[['Collateral\nproceeds',RD.colSale-RD.cost/2,'t'],['To secured\nlender',-secGet],['Left over',RD.colSale-RD.cost/2-secGet,'t']],{fmt:v=>F.n(v,0),gap:40,min:0}));
    s.push(g.panel(630,80,'Secured lender',[`claim ${F.m(RD.sec)}`,`from collateral ${F.m(secGet)}`,`shortfall ${F.m(defi)}`,'→ joins the unsecured','  pool as a deficiency','  claim'],'blue',{w:210}));
  }else if(si===3){
    s.push(g.table(60,70,[{t:'Unsecured pool',w:260,a:'l'},{t:'Claim',w:110},{t:'Share',w:110},{t:'Receives',w:120}],[{c:['Bonds',M0(RD.bonds),F.p(RD.bonds/unsClaims),M(RD.bonds*unsPct)]},{c:['Suppliers',M0(RD.trade),F.p(RD.trade/unsClaims),M(RD.trade*unsPct)]},{c:['Secured lender’s deficiency',M0(defi),F.p(defi/unsClaims),M(defi*unsPct)]},{c:['Total',M0(unsClaims),'100%',M(pool)],b:1,top:1}],{rh:36}));
    s.push(g.T(60,280,`${F.m(pool)} of unpledged assets (after costs) covers ${F.p(unsPct,0)} of unsecured claims.`,{cls:'b'}));
  }else{
    s.push(g.bars(150,90,400,280,[recS,recU,0],{labels:['secured loan','bonds','shareholders'],c:['green','purple','red'],fmt:v=>F.p(v,0),gap:50,max:1}));
    s.push(g.panel(600,100,'Ties back',['recovery = 1 − LGD','this gap is why secured','loans pay lower margins','(lesson 09.1)'],'blue',{w:230}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'When the loan goes bad',short:'Default',
  b:'After a missed payment or an unfixed covenant breach, lenders can <b>accelerate</b> the debt: everything becomes due at once. Then come negotiations, a standstill, or a court process in which the assets are sold or the company is restructured.'},
 {k:'technique',t:'Assets vs claims',short:'The picture',
  b:`In this stressed scenario the pledged equipment and stock fetch ${F.m(RD.colSale)} and other assets ${F.m(RD.other)}. Claims are a ${F.m(RD.sec)} secured loan, ${F.m(RD.bonds)} of unsecured bonds and ${F.m(RD.trade)} owed to suppliers.`},
 {k:'math',t:'Secured lender goes first',short:'Collateral',m:{rs:F.p(recS,0)},
  b:`The secured lender is paid from the sale of its own collateral: ${F.m(secGet)} after costs. It is still ${F.m(defi)} short, so that shortfall becomes an <b>unsecured deficiency claim</b> alongside everyone else.`},
 {k:'math',t:'Unsecured creditors share the rest',short:'Pool',m:{ru:F.p(recU,0)},
  b:`Unpledged assets are split pro rata among unsecured claims, including the secured lender’s deficiency. Each gets ${F.p(unsPct,0)} of its claim. Shareholders, last in line, get nothing.`},
 {k:'insight',t:'Recovery rates',short:'Recovery',
  b:`The secured lender recovers about ${F.p(recS,0)}, bondholders ${F.p(recU,0)}. That gap in loss given default is exactly why secured debt is cheaper, and why unsecured creditors care so much about what collateral the company has already given away.`}
]});

/* ======================================================= debt capacity */
const DC={lev:3.0,cov:4.0,rate:.065,dscr:1.25,yrs:7};
const cfads=C.ebitda[0]-C.capex[0]-C.ebit[0]*o.tax,annF=(1-Math.pow(1+DC.rate,-DC.yrs))/DC.rate;
const tests=[['Leverage ≤ 3.0x EBITDA',DC.lev*C.ebitda[0],'blue'],['Interest cover ≥ 4.0x',C.ebitda[0]/DC.cov/DC.rate,'green'],['DSCR ≥ 1.25x (7-yr amortising)',cfads/DC.dscr*annF,'orange']];
const capMax=Math.min(...tests.map(t=>t[1])),bind=tests.find(t=>t[1]===capMax),head=capMax-o.debt;
ML.add({id:'debt-capacity',title:'How Much Can Kopi Kita Borrow?',min:11,lvl:'Advanced',
sub:'Putting it together: leverage, coverage, DSCR and collateral tests, and the one that binds.',
keys:'debt capacity sizing leverage test interest coverage dscr collateral binding constraint headroom rating',
learn:['Sizing debt with several tests','Which constraint binds','Secured vs total capacity','Combining debt and equity for the roastery'],
cheat:['Debt capacity = the minimum across leverage, coverage, DSCR and (for secured debt) collateral tests.','Headroom = capacity − existing debt.','The binding test tells you what to improve: earnings, rates, tenor or collateral.','Most projects end up funded with a mix of debt and equity.'],
met:[['cap','Total capacity','bank'],['hd','Headroom','scale'],['bd','Binding test','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.hbars(60,80,720,tests.map(t=>[t[0],t[1]]),{lw:280,rh:60,c:tests.map(t=>t[2]),fmt:v=>F.m(v)}));
    s.push(g.T(60,300,`Lenders apply every test; the lowest one sets the limit: ${F.m(capMax)} (${bind[0].split(' ')[0]} test).`,{cls:'b'}));
  }else if(si===1){
    s.push(g.wf(60,60,560,320,[['Debt\ncapacity',capMax,'t'],['Existing\ndebt',-o.debt],['Headroom',head,'t']],{fmt:v=>F.n(v,0),gap:50}));
    s.push(g.panel(650,80,'CFADS',[`EBITDA ${F.m(C.ebitda[0])}`,`− capex ${F.m(C.capex[0])}`,`− tax ${F.m(C.ebit[0]*o.tax,1)}`,`= ${F.m(cfads,1)}`],'orange',{w:190}));
  }else if(si===2){
    s.push(g.bars(150,90,420,280,[capTot,capMax],{labels:['secured: collateral','total: cash-flow tests'],c:['green','blue'],fmt:v=>F.m(v),gap:90}));
    s.push(g.panel(620,100,'Two limits',['secured debt cannot exceed','what collateral supports;','total debt cannot exceed','what cash flow supports'],'yellow',{w:220}));
  }else{
    const debtPart=Math.max(0,Math.min(head,120)),eqPart=120-debtPart;
    s.push(g.stack(330,60,160,360,[['Loan within headroom',debtPart,'orange'],['New equity / retained cash',eqPart,'blue']],{title:'Funding the $120M roastery',fmt:v=>F.m(v)}));
    s.push(g.panel(600,100,'Result',[`debt ${F.m(debtPart)} (headroom)`,`equity ${F.m(eqPart)}`,'','EPS said: borrow it all','capacity says: you can’t'],'green',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Three cash-flow tests',short:'Tests',m:{cap:F.m(capMax)},
  b:`Lenders size total debt with several tests at once: a maximum leverage multiple, a minimum interest cover and a minimum DSCR on an amortising loan. For ${o.name}: ${tests.map(t=>`${t[0].split(' ')[0]} ${F.m(t[1])}`).join(', ')}. The <b>lowest</b> one binds: ${F.m(capMax)}.`},
 {k:'math',t:'Headroom',short:'Headroom',m:{hd:F.m(head),bd:bind[0].split(' ')[0]},
  b:`Kopi Kita already owes ${F.m(o.debt)}. Headroom = capacity − existing debt = <b>${F.m(head)}</b>. The binding test is ${bind[0].toLowerCase()}: to borrow more, Kopi Kita would need more cash flow, a longer tenor or lower rates.`},
 {k:'insight',t:'Secured vs total',short:'Secured',
  b:`Collateral sets a second, separate limit: about ${F.m(capTot)} of <b>secured</b> borrowing (lesson 09.2). Any new secured loan must fit inside both limits, and the existing lenders’ negative pledge may block it entirely.`},
 {k:'solution',t:'Funding the roastery',short:'Mix',
  b:`The EPS lesson said borrowing is better; capacity says only ${F.m(Math.max(0,Math.min(head,120)))} of debt fits. The rest comes from retained cash or new equity. Most real projects end up with exactly this kind of mix.`,
  tip:['Rule of thumb','Decide the funding mix last: first what the project is worth (NPV), then what the balance sheet can carry.']}
]});
})();
