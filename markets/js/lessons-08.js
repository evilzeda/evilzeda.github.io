/* 08 · Credit, Rates & FX */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const TSY=t=>E.ns(t,.045,-.005,.005);

/* ======================================================= credit spreads */
const RT=[['AAA',.004,'green'],['AA',.006,'green'],['A',.009,'blue'],['BBB',.014,'blue'],['BB',.028,'orange'],['B',.042,'orange'],['CCC',.095,'red']];
ML.add({id:'credit-spreads',title:'Corporate Bonds & Credit Spreads',min:10,lvl:'Intermediate',
sub:'Companies pay more than the government to borrow. That extra yield, the credit spread, prices default risk and fear.',
keys:'corporate bond credit spread credit rating investment grade high yield junk default probability recovery rate spread widening',
learn:['Yield = risk-free rate + credit spread','Ratings and the investment-grade line','Spread ≈ default probability × loss','Spreads widen in crises'],
cheat:['<b>Credit spread</b> = corporate bond yield − government yield of the same maturity.','Ratings (AAA … CCC): BBB− and above is <b>investment grade</b>; below is <b>high yield</b> (“junk”).','Rough rule: spread ≈ annual default probability × (1 − recovery rate), plus a premium for liquidity and fear.','Spreads blow out in recessions and crises, often well beyond what later defaults justify.'],
met:[['y','Yield','percent'],['sp','Spread','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(180,60,170,340,[['Government 5y',.042,'blue'],['Credit spread',.014,'orange']],{fmt:v=>F.p(v,1),title:'Kopi Nusa 5-year bond: 5.6%'}));
    s.push(g.panel(470,100,'Why the extra 1.4%?',['Kopi Nusa could default','its bonds trade less often','investors demand a premium'],'orange',{w:320}),g.panel(470,270,'Rated BBB',['the lowest investment-grade rung'],'blue',{w:320}));
  }else if(si===1){
    s.push(g.T(430,40,'Typical 5-year spreads by rating (stylised, calm market)',{a:'middle',cls:'b'}),g.bars(110,80,640,280,RT.map(r=>r[1]),{labels:RT.map(r=>r[0]),c:RT.map(r=>r[2]),fmt:v=>Math.round(v*1e4)+'bp',gap:18}));
    s.push(g.R(110+4*(640-6*18)/7+3.5*18,70,2,300,{fill:'var(--red)'}),g.T(110+4*(640-6*18)/7+3.5*18+6,74,'investment grade | high yield',{cls:'b',c:'red'}));
  }else if(si===2){
    s.push(g.box(430,90,540,70,'spread  ≈  P(default per year)  ×  (1 − recovery)','purple',{hot:1,fs:13}));
    s.push(g.table(150,190,[{t:'Kopi Nusa (BBB)',w:300,a:'l'},{t:'',w:220}],[{c:['historical BBB default rate','~0.3% a year']},{c:['expected recovery','40%']},{c:['expected loss','0.3% × 60% ≈ 0.18%']},{c:['actual spread','1.40%'],b:1,tone:'yellow'},{c:['the rest','liquidity + risk premium']}],{rh:38}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2005,2024],yr:[0,.2],nx:19,ny:4,xl:'year',title:'High-yield spread over Treasuries (stylised path)'});
    const pts=[[2005,.035],[2007,.03],[2008,.09],[2008.9,.195],[2009.5,.09],[2011,.06],[2014,.035],[2016,.08],[2018,.035],[2020.2,.1],[2021,.035],[2022.8,.055],[2024,.033]];
    s.push(P.svg,P.line(pts,'red',{w:3}),g.yt(P,[0,.05,.1,.15,.2],v=>F.p(v,0)),g.xt(P,[2005,2008,2012,2016,2020,2024]),g.pill(P.sx(2008.9),P.sy(.195)+20,'2008: ~20%','red'),g.pill(P.sx(2020.2),P.sy(.1)-16,'Mar 2020','red'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Risk-free plus a spread',short:'Spread',m:{y:'5.6%',sp:'1.4%'},
  b:'The Nusa government can borrow for five years at 4.2%. Kopi Nusa, a solid but not bulletproof company, pays 5.6% on its 5-year bonds. The 1.4-point difference is its <b>credit spread</b>: the extra pay investors demand for lending to a company that could default.'},
 {k:'insight',t:'Ratings ladder',short:'Ratings',
  b:'Rating agencies grade borrowers from AAA down to CCC. Spreads widen as ratings fall, and there is a cliff at the line between <b>BBB</b> (investment grade) and <b>BB</b> (high yield, or “junk”): many funds may only hold investment grade, so a downgrade across the line forces selling.'},
 {k:'math',t:'What the spread pays for',short:'Expected loss',m:{sp:'1.4% vs 0.18% expected loss'},
  b:'A simple decomposition: spread ≈ default probability × loss given default. BBB companies have historically defaulted around 0.3% a year with about 40% recovered, an expected loss near 0.18%. The rest of the 1.4% compensates for illiquidity and for defaults arriving in clusters, in recessions, when investors can least afford them.'},
 {k:'risk',t:'Spreads blow out in crises',short:'Crises',
  b:'Credit spreads are a fear gauge. High-yield spreads approached 20% in late 2008 and jumped again in March 2020, far beyond the default losses that followed. Wide spreads make borrowing expensive exactly when companies need cash, which is why central banks intervened directly in credit markets in 2020.'}
]});

/* ======================================================= CDS */
ML.add({id:'cds',title:'Credit Default Swaps',min:10,lvl:'Advanced',
sub:'Insurance on a borrower’s default, traded like a derivative. Hedge a bond, or bet on a company failing.',
keys:'credit default swap CDS protection buyer seller premium leg default leg credit event AIG 2008 CDX iTraxx basis',
learn:['Protection buyer and seller','The two legs of the swap','Credit events and payout','2008 and AIG'],
cheat:['A <b>CDS</b> buyer pays a regular premium (the CDS spread, e.g. 140bp a year on the notional).','If the reference entity has a <b>credit event</b> (default, failure to pay, restructuring), the seller pays notional × (1 − recovery).','You can buy protection without owning the bond: a pure bet on default (“naked CDS”).','Index CDS (CDX, iTraxx) let investors hedge or trade whole credit markets; AIG’s huge sold-protection book needed a government rescue in 2008.'],
met:[['prem','Premium','dollar'],['pay','Payout','alert']],
draw(si,g){
  const s=[];
  if(si<=1){
    s.push(g.box(170,200,240,80,'Protection buyer','blue',{hot:1,sub:'Ombak Capital'}),g.box(690,200,240,80,'Protection seller','purple',{hot:1,sub:'an insurer / bank'}),g.box(430,370,260,60,'Reference: Kopi Nusa','orange',{flat:1}));
    s.push(g.A(290,180,570,180,{c:'blue',l:'140bp a year × $10M = $140k',lt:'blue',ly:-14}));
    if(si===1)s.push(g.A(570,225,290,225,{c:'red',dash:1,l:'if default: $10M × (1 − 40%) = $6M',lt:'red',ly:18}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,5],yr:[-1,7],nx:5,ny:4,xl:'years',title:'Protection buyer’s cash flows on $10M (default in year 3.5)'});
    s.push(P.svg,P.line([[0,0],[5,0]],'gray',{cls:'thin'}));[.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5].forEach(t=>s.push(g.R(P.sx(t)-4,P.sy(0),8,14,{fill:'var(--blue)',stroke:'var(--edge)',sw:1})));
    s.push(g.R(P.sx(3.5)-10,P.sy(6),20,P.sy(0)-P.sy(6),{fill:'var(--red)',stroke:'var(--edge)',sw:1.4}),g.yt(P,[0,2,4,6],v=>'$'+v+'M'),g.pill(P.sx(3.5),P.sy(6)-14,'+$6M default payout','red'),g.pill(P.sx(1.5),P.sy(0)+30,'quarterly premiums −$35k (not to scale)','blue'));
  }else{
    s.push(g.panel(70,70,'Uses',['hedge a bond you own','bet on a company’s decline','trade credit without buying bonds'],'green',{w:340}),g.panel(470,70,'2008: AIG',['sold protection on hundreds of','billions of mortgage-linked debt','couldn’t post collateral → bailout'],'red',{w:330}),g.box(430,310,560,80,'After 2008','blue',{hot:1,sub:'standardised contracts, central clearing, trade reporting'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Insurance on default',short:'The contract',m:{prem:'140bp/yr'},
  b:'Ombak Capital owns $10M of Kopi Nusa bonds and wants protection against default. It buys a <b>credit default swap</b> from an insurer: Ombak pays 140bp a year ($140,000) for five years. That premium, the CDS spread, moves with the market’s view of Kopi Nusa’s credit, like the bond spread in the last lesson.'},
 {k:'math',t:'The default leg',short:'Payout',m:{pay:'$6M'},
  b:'If Kopi Nusa has a <b>credit event</b> (it fails to pay, goes bankrupt, or restructures its debt), the seller pays the notional minus the recovery value. With 40% recovered, that is $6M, covering Ombak’s loss on the bonds. Premiums stop.'},
 {k:'technique',t:'Cash flows over time',short:'Cash flows',
  b:'For the buyer it is a stream of small quarterly payments and, maybe, one large payout. Nothing requires owning the bond: a fund can buy protection just to bet that Kopi Nusa will weaken, then sell it back at a higher spread before any default. CDS indexes (CDX, iTraxx) do the same for baskets of 100+ companies.'},
 {k:'history',t:'Uses and 2008',short:'2008',
  b:'CDS make credit risk tradable, which is useful. They also concentrate it: AIG sold protection on hundreds of billions of mortgage-linked securities, and when their value fell it could not meet collateral calls, requiring a government rescue in 2008. Reforms since then pushed CDS into standard contracts and central clearing.'}
]});

/* ======================================================= interest-rate swaps */
ML.add({id:'irs',title:'Interest-Rate Swaps',min:11,lvl:'Advanced',
sub:'Swap a floating rate for a fixed one. The biggest derivatives market in the world by notional.',
keys:'interest rate swap fixed floating SOFR swap rate notional payer receiver hedging DV01 swap spread',
learn:['Fixed vs floating','The net payment each period','Why companies and banks swap','The swap curve'],
cheat:['In a plain <b>interest-rate swap</b>, one side pays a fixed rate, the other a floating rate (e.g. SOFR) on the same notional; only the difference changes hands.','The fixed rate that makes the swap worth zero today is the <b>swap rate</b>; it reflects expected future floating rates.','Used to turn floating-rate debt into fixed (and vice versa) and to hedge bond portfolios.','The <b>payer</b> (pays fixed) gains when rates rise; the <b>receiver</b> gains when they fall.'],
met:[['fix','Fixed','lock'],['flt','Floating','repeat'],['net','Net','dollar']],
draw(si,g){
  const s=[];const fl=[.043,.047,.051,.049,.044,.039,.036,.034];
  if(si===0){
    s.push(g.box(190,220,240,90,'Kopi Nusa','orange',{hot:1,sub:'has a $100M floating loan'}),g.box(670,220,240,90,'Bank Nusa','blue',{hot:1,sub:'swap dealer'}));
    s.push(g.A(310,195,550,195,{c:'orange',l:'pays FIXED 4.3%',lt:'orange',ly:-14}),g.A(550,245,310,245,{c:'blue',l:'pays FLOATING (SOFR)',lt:'blue',ly:18}));
    s.push(g.panel(110,340,'Result',['SOFR in from the swap cancels SOFR','out on the loan → Kopi Nusa pays a fixed 4.3%'],'green',{w:440}));
  }else if(si===1){
    s.push(g.table(80,50,[{t:'Year',w:80,a:'l'},{t:'SOFR',w:110},{t:'Fixed',w:110},{t:'Kopi Nusa net ($100M)',w:220}],fl.slice(0,6).map((f,i)=>{const n=(f-.043)*1e8;return {c:[String(i+1),F.p(f,1),'4.3%',(n>=0?'receives ':'pays ')+F.d(Math.abs(n),0)],cc:[null,null,null,n>=0?'green':'red']}}),{rh:38}));
    s.push(g.panel(620,80,'Only the net moves',['principal never','changes hands'],'yellow',{w:200}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,8],yr:[.02,.06],nx:8,ny:4,xl:'years',title:'Floating rate path vs the 4.3% fixed rate'});
    s.push(P.svg,g.poly([[P.sx(0),P.sy(.043)],...fl.map((f,i)=>[P.sx(i+.5),P.sy(f)]),[P.sx(8),P.sy(.043)]],'blue',.12),P.line([[0,.043],[8,.043]],'orange',{w:2.6}),P.line(fl.map((f,i)=>[i+.5,f]),'blue',{w:3}),g.yt(P,[.02,.03,.04,.05,.06],v=>F.p(v,0)),g.T(P.sx(8)-6,P.sy(.043)-6,'swap rate 4.3% = average expected SOFR',{a:'end',cls:'b',c:'orange'}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,30],yr:[.03,.055],nx:6,ny:5,xl:'maturity',title:'Government yield curve vs swap curve (stylised)'});
    s.push(P.svg,P.fn(TSY,'blue',{w:3,from:.5}),P.fn(t=>TSY(t)+.001-.00007*t,'purple',{w:3,cls:'dash',from:.5}),g.yt(P,[.03,.04,.05],v=>F.p(v,0)),g.xt(P,[0,5,10,20,30],v=>v+'y'),g.pill(P.sx(26),P.sy(TSY(26))-14,'Treasuries','blue'),g.pill(P.sx(26),P.sy(TSY(26)+.001-.00182)+16,'swaps (can sit below!)','purple'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Fixed for floating',short:'The swap',m:{fix:'4.3%',flt:'SOFR'},
  b:'Kopi Nusa has a $100M loan at a floating rate (SOFR) and fears rates will rise. It enters an <b>interest-rate swap</b> with Bank Nusa: it pays a fixed 4.3% and receives SOFR. The SOFR it receives cancels the SOFR it owes on the loan, so its borrowing cost is now fixed.'},
 {k:'math',t:'Only the difference is paid',short:'Net flows',m:{net:'varies by year'},
  b:'Neither side exchanges the $100M; only the net interest moves. When SOFR is 5.1%, the bank pays Kopi Nusa the 0.8% difference ($800,000); when SOFR falls to 3.6%, Kopi Nusa pays the bank 0.7%. Kopi Nusa’s total cost stays at 4.3% either way.'},
 {k:'insight',t:'What the swap rate means',short:'Swap rate',
  b:'The fixed rate is set so the swap is worth zero on day one: it is roughly the average SOFR the market expects over the life of the swap. If rates later rise above expectations, the fixed payer gains; if they fall, the receiver gains. Banks and pension funds use swaps to add or remove interest-rate exposure without buying bonds.'},
 {k:'insight',t:'The swap curve',short:'Swap curve',
  b:'Swap rates for each maturity form their own curve, closely tied to government yields. The gap is the <b>swap spread</b>. At long maturities US swap rates have sat below Treasury yields for years, a sign of how expensive it has become for dealers to hold government bonds on their balance sheets.'}
]});

/* ======================================================= repo & SOFR */
ML.add({id:'repo-sofr',title:'Repo & SOFR',min:10,lvl:'Intermediate',
sub:'The overnight market where Treasuries are lent against cash, and the benchmark rate built from it.',
keys:'repo repurchase agreement reverse repo SOFR secured overnight financing rate haircut collateral LIBOR transition September 2019 repo spike',
learn:['A repo is a collateralised loan','Haircuts','SOFR replaced LIBOR','When repo breaks: September 2019'],
cheat:['<b>Repo</b>: sell a security today and agree to buy it back tomorrow at a slightly higher price; economically a collateralised loan.','The lender applies a <b>haircut</b> (e.g. lend $98 against $100 of bonds) to protect against price falls.','<b>SOFR</b>, the Secured Overnight Financing Rate, is computed from overnight Treasury repo trades; it replaced USD LIBOR (fully by mid-2023).','When reserves got scarce in September 2019, repo rates spiked far above the policy range and the Fed injected liquidity.'],
met:[['rate','Repo rate','percent'],['hc','Haircut','lock']],
draw(si,g){
  const s=[];
  if(si<=1){
    s.push(g.box(180,200,240,80,'Hedge fund','purple',{hot:1,sub:'owns $100M Treasuries'}),g.box(680,200,240,80,'Money-market fund','green',{hot:1,sub:'has cash to park'}));
    s.push(g.A(300,180,560,180,{c:'blue',l:'Day 1: Treasuries →',lt:'blue',ly:-14}),g.A(560,220,300,220,{c:'green',l:'← $98M cash',lt:'green',ly:18}));
    if(si===1)s.push(g.panel(250,320,'Day 2',['fund repays $98,013,000','gets its Treasuries back','= 4.85% annualised, overnight'],'yellow',{w:380}),g.T(430,300,'haircut: $100M bonds support only $98M of cash',{a:'middle',cls:'m'}));
  }else if(si===2){
    s.push(g.timeline(110,170,640,[['LIBOR','banks estimate\ntheir rates'],['2012','rigging\nscandal'],['SOFR','actual repo\ntrades, ~$2T/day'],['Mid-2023','USD LIBOR\nends']],{on:2,done:3,c:'blue'}));
    s.push(g.panel(110,300,'Why SOFR',['based on real transactions, not surveys','huge volume, hard to manipulate','secured → nearly risk-free'],'green',{w:440}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,20],yr:[.015,.06],nx:10,ny:3,xl:'business days, September 2019',title:'Overnight repo vs the Fed’s target range (stylised)'});
    const pts=U.range(21).map(d=>[d,d===11?.0525:d===12?.035:.0215+(d>9?.001:0)]);
    s.push(P.svg,g.poly([[P.sx(0),P.sy(.0225)],[P.sx(20),P.sy(.0225)],[P.sx(20),P.sy(.02)],[P.sx(0),P.sy(.02)]],'green',.25),P.line(pts,'red',{w:3}),g.yt(P,[.02,.03,.04,.05],v=>F.p(v,0)),g.pill(P.sx(11),P.sy(.0525)-16,'SOFR 5.25%, intraday repo higher still','red'),g.pill(P.sx(4),P.sy(.0225)-14,'target range 2.00–2.25%','green'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A collateralised overnight loan',short:'Repo',m:{hc:'2%'},
  b:'A hedge fund owns $100M of Treasuries but needs cash overnight. It “sells” them to a money-market fund and agrees to buy them back tomorrow. That is a <b>repurchase agreement</b>. The lender gives only $98M: the 2% <b>haircut</b> protects it if bond prices fall and the borrower disappears.'},
 {k:'math',t:'The repo rate',short:'Rate',m:{rate:'4.85%'},
  b:'Next day the hedge fund pays back slightly more than it borrowed, here $98,013,000. That gap, annualised, is the <b>repo rate</b>. Trillions of dollars roll in repo every night; it funds the basis trade (lesson 3.7), dealer inventories and much of the financial system.'},
 {k:'history',t:'SOFR replaces LIBOR',short:'SOFR',
  b:'For decades, trillions of loans and swaps referenced LIBOR, an estimate submitted by banks, which some banks manipulated. Its replacement, <b>SOFR</b>, is calculated from actual overnight Treasury repo trades, around two trillion dollars a day. USD LIBOR stopped being published in mid-2023.'},
 {k:'risk',t:'When repo breaks',short:'Sept 2019',m:{rate:'spiked to 5%+'},
  b:'On 17 September 2019 corporate tax payments and a Treasury settlement drained cash from the system just as bank reserves were scarce. Overnight repo rates jumped far above the Fed’s 2.00–2.25% range, with SOFR printing 5.25%. The Fed injected cash through repo operations within a day, a reminder that this plumbing sits under everything.'}
]});

/* ======================================================= FX forwards */
const S0=15600,iID=.06,iUS=.045;
ML.add({id:'fx-forwards',title:'FX Spot, Forwards & Interest Parity',min:10,lvl:'Intermediate',
sub:'The forward exchange rate is set by the interest-rate gap between two currencies, not by a forecast.',
keys:'foreign exchange FX spot forward covered interest parity forward points hedging currency risk USD IDR NDF',
learn:['Spot quotes and currency pairs','Hedging with a forward','Covered interest parity','Forward points'],
cheat:['FX is quoted in pairs: USD/IDR 15,600 means 1 dollar costs 15,600 rupiah.','A <b>forward</b> locks in an exchange rate for a future date; importers and exporters use them to hedge.','<b>Covered interest parity</b>: F = S × (1 + i_quote) ÷ (1 + i_base). Higher-interest currencies trade at a forward discount.','The forward is not a forecast; it is the price that removes arbitrage between borrowing in one currency and lending in the other.'],
met:[['spot','Spot','dollar'],['fwd','1y forward','clock']],
draw(si,g){
  const s=[];const Fw=S0*(1+iID)/(1+iUS);
  if(si===0){
    s.push(g.box(430,110,420,80,'USD/IDR  15,600','blue',{hot:1,sub:'1 US dollar = 15,600 rupiah'}));
    s.push(g.table(220,220,[{t:'Pair',w:180,a:'l'},{t:'Meaning',w:260,a:'l'}],[{c:['base / quote','price of 1 base in quote']},{c:['USD/IDR ↑','dollar stronger, rupiah weaker']},{c:['bid / ask','15,595 / 15,605']}],{rh:38}));
  }else if(si===1){
    s.push(g.box(200,190,260,90,'Kopi Nusa exports','orange',{hot:1,sub:'paid $1M in 12 months'}),g.box(660,190,260,90,'Bank Nusa','blue',{hot:1,sub:'sells it a 1-year forward'}));
    s.push(g.A(330,190,530,190,{c:'edge',l:'lock USD/IDR '+F.n(Fw,0)+' today',lt:'yellow',ly:-14}));
    s.push(g.table(200,310,[{t:'Rupiah received in 12 months',w:300,a:'l'},{t:'',w:160}],[{c:['unhedged, spot falls to 14,500','14.5B']},{c:['unhedged, spot rises to 16,800','16.8B']},{c:['hedged with the forward',F.n(Fw/1000,2)+'B (certain)'],b:1,tone:'green'}],{rh:32}));
  }else if(si===2){
    s.push(g.box(430,70,560,60,'F = S × (1 + i_IDR) ÷ (1 + i_USD)','purple',{hot:1,fs:14}));
    s.push(g.table(150,160,[{t:'Two ways to hold dollars in a year',w:340,a:'l'},{t:'',w:220}],[{c:['A: keep $1, earn 4.5% in USD','$1.045']},{c:['B: convert to 15,600 IDR, earn 6%','16,536 IDR']},{c:['   …and sell IDR forward at F','16,536 ÷ F']},{c:['no arbitrage: A = B  →  F =',F.n(Fw,0)],b:1,tone:'yellow'}],{rh:40}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,12],yr:[15500,15900],nx:12,ny:4,xl:'months forward',title:'USD/IDR forward curve: rupiah at a forward discount'});
    s.push(P.svg,P.fn(m=>S0*Math.pow((1+iID)/(1+iUS),m/12),'blue',{w:3}),g.yt(P,[15500,15600,15700,15800,15900],v=>F.n(v)),g.xt(P,[0,3,6,9,12],v=>v+'m'),g.pill(P.sx(12)-50,P.sy(Fw)-16,'+'+F.n(Fw-S0,0)+' forward points','blue'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Reading a currency pair',short:'Spot',m:{spot:'15,600'},
  b:'Foreign exchange is quoted in pairs. USD/IDR at 15,600 means one US dollar (the <b>base</b>) costs 15,600 rupiah (the <b>quote</b>). If the number rises, the dollar has strengthened. Spot trades settle in two business days.'},
 {k:'technique',t:'Hedging with a forward',short:'Forward',m:{fwd:F.n(S0*(1+iID)/(1+iUS),0)},
  b:'Kopi Nusa will be paid $1M for an export shipment in a year, but its costs are in rupiah. If the rupiah strengthens, it earns less. A <b>forward</b> with Bank Nusa locks today’s 1-year rate, so whatever happens to spot, Kopi Nusa knows exactly how many rupiah it will receive.'},
 {k:'math',t:'Covered interest parity',short:'Parity',
  b:`Why is the forward ${F.n(S0*(1+iID)/(1+iUS),0)} and not 15,600? Because rupiah earn 6% and dollars 4.5%. Converting to rupiah, earning 6%, and selling forward must give the same dollars as just earning 4.5% in dollars, or there would be free money. That pins F = S × (1 + i_IDR) ÷ (1 + i_USD). The forward is arithmetic, not a forecast.`},
 {k:'insight',t:'Forward points',short:'Points',
  b:'Dealers quote forwards as <b>forward points</b> added to spot. The higher-yielding currency trades at a forward discount, so USD/IDR forwards sit above spot and rise with maturity. Where currencies can’t be delivered offshore, the same maths is used in cash-settled non-deliverable forwards (NDFs).'}
]});

/* ======================================================= carry trade */
ML.add({id:'carry-trade',title:'The Carry Trade',min:10,lvl:'Intermediate',
sub:'Borrow in a low-rate currency, invest in a high-rate one, and collect the gap, until the exchange rate snaps back.',
keys:'carry trade yen carry trade funding currency high yielding currency forward premium puzzle uncovered interest parity crash risk August 2024',
learn:['Borrow low, lend high','Why it usually works','Up the stairs, down the elevator','August 2024: the yen unwind'],
cheat:['<b>Carry trade</b>: borrow a low-interest (funding) currency, convert, and invest in a high-interest currency.','If exchange rates stayed put, profit = the rate differential. Uncovered interest parity says the high-yielder should depreciate to offset it; in practice it often doesn’t (the forward premium puzzle).','Returns are steady most of the time with occasional sharp crashes when funding currencies rally: “up the stairs, down the elevator”.','Japan’s yen has long been the classic funding currency; a rapid unwind in August 2024 hit global markets.'],
met:[['dif','Rate gap','percent'],['pnl','Return','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(180,200,240,80,'Borrow ¥ at 0.1%','blue',{hot:1}),g.box(680,200,240,80,'Invest in MXN at 10%','green',{hot:1}));
    s.push(g.A(300,200,560,200,{c:'edge',l:'convert',lt:'yellow',ly:-14}),g.panel(270,300,'If FX stays still',['earn ≈ 10% − 0.1% ≈ 9.9% a year','× leverage, as funds use it'],'green',{w:320}));
  }else if(si===1){
    s.push(g.box(430,90,560,60,'Theory (UIP): high-yielder falls by the rate gap','gray',{flat:1}),g.box(430,170,560,60,'Practice: often it doesn’t, for years','green',{hot:1}));
    s.push(g.panel(150,260,'Why it persists',['investors are paid for crash risk','central banks keep rate gaps for years','many players run the same trade'],'yellow',{w:540}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[80,150],nx:6,ny:7,xl:'months',title:'A stylised carry portfolio: up the stairs, down the elevator'});
    const r=U.rng(4);let v=100;const pts=[[0,100]];for(let m=1;m<=60;m++){v*=m===38?.84:m===39?.94:1+.008+U.gauss(r)*.012;pts.push([m,v])}
    s.push(P.svg,P.line(pts,'green',{w:3}),g.yt(P,[80,100,120,140],v=>v),g.band(P,37,39.5,'red','crash'));
  }else{
    s.push(g.timeline(110,160,640,[['Jul 31, 2024','Bank of Japan\nraises rates'],['Aug 2','weak US jobs data'],['Aug 5','Nikkei −12%\nin one day'],['Days later','markets recover\nmost losses']],{on:2,done:2,c:'red'}));
    s.push(g.panel(110,290,'The mechanism',['yen jumps → carry positions lose','everyone exits the same trade at once','forced selling spreads to stocks worldwide'],'red',{w:440}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Borrow low, lend high',short:'The trade',m:{dif:'≈ 9.9%'},
  b:'Japanese yen can be borrowed at almost zero interest; Mexican pesos earn around 10%. Borrow yen, convert to pesos, invest at 10%. If the exchange rate doesn’t move, you pocket the difference every year. Leveraged, that is very attractive. This is the <b>carry trade</b>.'},
 {k:'insight',t:'Why it isn’t free money',short:'Puzzle',
  b:'Theory says it shouldn’t work: under uncovered interest parity, high-yield currencies should weaken by exactly the rate gap. In practice they often don’t, for long periods, and carry has earned positive average returns. Economists call this the <b>forward premium puzzle</b>; the usual answer is that carry investors are being paid to bear crash risk.'},
 {k:'risk',t:'Up the stairs, down the elevator',short:'Crashes',m:{pnl:'−20% in weeks'},
  b:'Carry returns accumulate slowly, then crash. When fear rises, investors unwind together: they sell the high-yielder and buy back the funding currency to repay loans, which makes the funding currency jump and forces more unwinding. Years of gains can vanish in weeks.'},
 {k:'history',t:'August 2024',short:'Aug 2024',
  b:'In late July 2024 the Bank of Japan raised rates and the yen strengthened; then weak US jobs data hit risk appetite. Yen-funded carry positions were unwound at once, and on 5 August Japan’s Nikkei fell about 12% in a single day, its worst since 1987, with ripples across global markets before most of the losses were recovered.'}
]});

/* ======================================================= FX market structure */
ML.add({id:'fx-structure',title:'How the FX Market Is Traded',min:11,lvl:'Intermediate',
sub:'The world’s biggest market has no exchange: it runs through dealer banks, electronic platforms and a handful of benchmark minutes.',
keys:'foreign exchange market structure OTC interdealer EBS Matching ECN last look WM/Reuters 4pm fix forex scandal Herstatt settlement risk CLS BIS triennial survey',
learn:['$9.6 trillion a day, no exchange','Dealers, platforms and tiers','Last look','The 4pm fix and the rigging scandal','Settlement risk: Herstatt and CLS'],
cheat:['FX trades over the counter, around the clock from Sunday evening to Friday; the BIS counted about $9.6 trillion a day in April 2025.','FX swaps are the biggest instrument (about 42%), then spot (about 31%) and outright forwards.','Dealers quote to clients and trade with each other on interdealer platforms; non-bank market makers now compete on the same screens.','<b>Last look</b>: a short window in which a liquidity provider can reject a trade at the quoted price after the client clicks.','The <b>WM/Reuters 4pm fix</b> values trillions of dollars of portfolios; traders colluded to push it, leading to roughly $10 billion of fines in 2014–15.','<b>Herstatt risk</b>: paying one currency and never receiving the other. CLS settles both legs together (payment versus payment) since 2002.'],
met:[['vol','Daily turnover','scale'],['risk','Key risk','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(80,62,'Average daily FX turnover, April 2025 ($ trillion)',{cls:'b'}));
    s.push(g.bars(90,90,420,270,[4.0,3.0,1.8,0.8],{labels:['FX swaps','Spot','Outright fwds','Options & other'],c:['purple','blue','green','orange'],hi:0,fmt:v=>'$'+v.toFixed(1)+'T'}));
    s.push(g.panel(570,110,'Total ≈ $9.6 trillion a day',['up 28% from 2022','no central exchange','24 hours, Sunday → Friday','London ≈ half of all trading'],'yellow',{w:240}));
    s.push(g.pill(300,418,'Source: BIS Triennial Survey 2025 (rounded)','ink'));
  }else if(si===1){
    s.push(g.box(430,80,380,56,'Interdealer platforms','purple',{hot:1,sub:'EBS, LSEG Matching: banks trade with banks'}));
    s.push(g.box(200,220,220,70,'Dealer banks','blue',{sub:'quote two-way prices'}),g.box(660,220,220,70,'Non-bank market makers','orange',{sub:'XTX, Citadel Securities…'}));
    s.push(g.box(160,380,200,60,'Corporates','green',{sub:'Kopi Nusa hedging'}),g.box(430,380,200,60,'Asset managers','green',{sub:'funds, pensions'}),g.box(700,380,200,60,'Retail brokers','gray',{sub:'apps & CFDs'}));
    s.push(g.A(200,185,350,110,{c:'edge'}),g.A(660,185,510,110,{c:'edge'}),g.A(180,348,195,257,{c:'blue'}),g.A(410,348,240,257,{c:'blue'}),g.A(450,348,620,257,{c:'orange'}),g.A(700,348,670,257,{c:'orange'}));
    s.push(g.pill(430,455,'multi-dealer platforms (FXall, 360T…) let clients compare quotes','ink'));
  }else if(si===2){
    s.push(g.timeline(120,150,620,[['0 ms','client clicks\n“buy at 1.0852”'],['~5 ms','LP checks\nwhere price is now'],['accept','fill at 1.0852'],['or reject','client re-quotes\nat a worse price']],{on:1,done:1,c:'yellow'}));
    s.push(g.panel(120,270,'Why LPs want it',['quotes go stale in milliseconds','protects against faster traders','lets them show tighter spreads'],'blue',{w:300}),g.panel(450,270,'Why clients worry',['rejections cluster when price moves','LP sees the order before deciding','FX Global Code: disclose how it works'],'red',{w:300}));
  }else if(si===3){
    const P=g.plot({x:80,y:50,w:460,h:300,xr:[-4,4],yr:[1.0840,1.0866],nx:8,ny:4,xl:'minutes around 4:00 pm London',title:'Stylised: pushing EUR/USD into the fix'});
    const pts=[];for(let m=-4;m<=4;m+=.1){let v=1.0848+Math.sin(m*3)*.00012;if(m>-1&&m<=0.5)v+=(m+1)/1.5*.0011;else if(m>0.5)v+=.0011*Math.exp(-(m-.5)*.8);pts.push([m,v])}
    s.push(P.svg,g.band(P,-0.5,0.5,'red','fix window'),P.line(pts,'blue',{w:3}),g.yt(P,[1.0840,1.0850,1.0860],v=>v.toFixed(4)),g.xt(P,[-4,-2,0,2,4],v=>(v>0?'+':'')+v));
    s.push(g.table(558,60,[{t:'The scandal',w:288,a:'l'}],[{c:['traders shared client orders in chats']},{c:['bunched buying just before the fix']},{c:['Nov 2014: ~$4.3B in fines']},{c:['May 2015: ~$5.7B, guilty pleas'],b:1,tone:'red'},{c:['fix window widened to 5 minutes']}],{rh:34}));
  }else{
    s.push(g.box(150,120,220,70,'Bank A pays DEM','blue',{hot:1,sub:'Frankfurt morning'}),g.box(710,120,240,70,'Herstatt should pay USD','red',{hot:1,sub:'New York afternoon'}));
    s.push(g.A(262,120,588,120,{c:'blue'}),g.pill(425,70,'26 Jun 1974: Herstatt closed in between','red'));
    s.push(g.box(430,310,300,80,'CLS Bank (since 2002)','green',{hot:1,sub:'pays both legs together or neither'}));
    s.push(g.A(220,240,310,300,{c:'green'}),g.A(640,240,550,300,{c:'green'}),g.T(170,230,'EUR leg in',{a:'middle',cls:'m'}),g.T(690,230,'USD leg in',{a:'middle',cls:'m'}));
    s.push(g.pill(430,410,'payment versus payment: no gap, no Herstatt risk','green'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The biggest market with no exchange',short:'Size',m:{vol:'$9.6T / day'},
  b:'The BIS Triennial Survey found about <b>$9.6 trillion</b> of currencies changed hands each day in April 2025. There is no single exchange: trades are bilateral, over the counter, and the market runs around the clock from Sunday evening in Asia to Friday evening in New York. The biggest instrument is not spot but <b>FX swaps</b>, mostly used for funding and rolling hedges.'},
 {k:'technique',t:'Dealers, platforms and tiers',short:'Tiers',
  b:'At the centre, big banks quote two-way prices and trade with each other on interdealer platforms such as EBS and LSEG Matching. Clients (corporates like Kopi Nusa, asset managers, retail brokers) trade with those dealers directly or through multi-dealer platforms that collect several quotes. Over the past decade, <b>non-bank market makers</b> using algorithms have taken a large share of liquidity provision.'},
 {k:'insight',t:'Last look',short:'Last look',m:{risk:'rejections'},
  b:'Unlike a stock exchange, where a hit order is filled, many FX liquidity providers keep a <b>last look</b>: a few milliseconds after the client clicks to accept or reject. It protects them from being picked off by faster traders, and it lets them quote tighter. The cost is that rejections tend to happen when the market moves against the provider. The industry’s FX Global Code asks providers to disclose how they use it.'},
 {k:'history',t:'The 4pm fix and the rigging scandal',short:'The fix',m:{risk:'manipulation'},
  b:'Index funds, custodians and corporates value or trade huge amounts at the <b>WM/Reuters 4pm London fix</b>, a benchmark taken from trading in a short window. Traders at several banks shared client orders in chat rooms and bunched their trades just before the window to push the rate. Regulators fined banks about $4.3 billion in November 2014, and in May 2015 four banks pleaded guilty in the US with about $5.7 billion more in penalties. The fix window was then widened to five minutes.'},
 {k:'risk',t:'Settlement risk: Herstatt and CLS',short:'Herstatt',m:{risk:'settlement'},
  b:'An FX trade has two payments, often in different time zones. On <b>26 June 1974</b> German regulators closed Bankhaus Herstatt after its counterparties had paid it Deutsche marks but before it paid out dollars in New York, so they lost the full amount. This became known as <b>Herstatt risk</b>. Since 2002, <b>CLS Bank</b> settles both legs of a trade together, payment versus payment, for most major currencies.'}
]});

/* ======================================================= FX swaps & cross-currency basis */
const BAS=[[2006,-2],[2007,-6],[2008,-60],[2008.75,-190],[2009.2,-40],[2010,-25],[2011.8,-110],[2012.5,-45],[2013.5,-20],[2014.5,-35],[2015.5,-60],[2016.75,-85],[2017.5,-55],[2018.5,-40],[2019.5,-30],[2020.2,-95],[2020.5,-25],[2021.5,-18],[2022.8,-40],[2023.5,-25],[2024.5,-18],[2025.5,-15]];
ML.add({id:'fx-swaps-basis',title:'FX Swaps & the Cross-Currency Basis',min:11,lvl:'Advanced',
sub:'The most traded FX instrument is really a loan, and since 2008 its price has broken covered interest parity.',
keys:'FX swap near leg far leg synthetic dollar funding cross-currency basis covered interest parity deviation CIP dollar shortage Fed swap lines quarter end balance sheet',
learn:['An FX swap is a collateralised loan','The synthetic dollar rate','The basis since 2008','Why arbitrage doesn’t close it'],
cheat:['<b>FX swap</b>: exchange currencies now (near leg) and reverse at the forward rate later (far leg). Economically, a loan of one currency against the other as collateral.','<b>Synthetic dollar rate</b> = what it costs to borrow dollars by swapping another currency. CIP says it equals the direct dollar rate.','<b>Cross-currency basis</b> = the gap. Negative basis: dollars cost more through the swap than directly.','The basis has been persistently negative for EUR and JPY since 2008, widening at quarter-ends and in crises such as March 2020.','Banks can’t arbitrage it away freely because balance sheet is costly under post-crisis rules; Fed swap lines cap it in emergencies.'],
met:[['basis','3m USD/JPY basis','percent'],['cost','Synthetic USD','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(150,180,'Nusa Life (Japan)','blue'),g.actor(710,180,'US dealer bank','orange'));
    s.push(g.A(220,140,640,140,{c:'blue',l:'near leg: ¥15B now',lt:'blue',ly:-14}),g.A(640,190,220,190,{c:'orange',l:'$100M now',lt:'orange',ly:14}));
    s.push(g.A(640,290,220,290,{c:'blue',dash:1,l:'far leg (3m): ¥ back at forward',lt:'blue',ly:-14}),g.A(220,340,640,340,{c:'orange',dash:1,l:'$100M back',lt:'orange',ly:14}));
    s.push(g.pill(430,410,'= a 3-month dollar loan, with yen as collateral','yellow'));
  }else if(si===1){
    s.push(g.table(140,60,[{t:'Two ways to borrow $ for 3 months',w:380,a:'l'},{t:'annual rate',w:200}],[{c:['direct: borrow USD in the money market','4.50%']},{c:['synthetic: borrow ¥ at 0.50%, swap into $','?']},{c:['   CIP says the forward makes them equal','4.50%'],dim:1},{c:['   actual swap price implies','4.80%'],tone:'red'},{c:['cross-currency basis','−30 bp'],b:1,tone:'yellow'}],{rh:40}));
    s.push(g.pill(430,345,'negative basis: dollars cost more through the swap than directly','red'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:660,h:320,xr:[2006,2026],yr:[-200,20],nx:10,ny:11,xl:'year',title:'Stylised 3-month USD/JPY cross-currency basis (bp)'});
    s.push(P.svg,g.band(P,2008.3,2009.3,'red','GFC'),g.band(P,2011.4,2012.2,'orange','euro crisis'),g.band(P,2020.1,2020.4,'red','Mar 2020'),P.line([[2006,0],[2026,0]],'gray',{w:1.5,cls:'dash'}),P.line(BAS,'purple',{w:3}),g.yt(P,[0,-50,-100,-150,-200],v=>v),g.xt(P,[2006,2010,2014,2018,2022,2026],v=>v));
    s.push(g.pill(P.sx(2016.75),P.sy(-85)+22,'negative rates + hedging demand','purple'));
  }else{
    s.push(g.panel(100,70,'Why it persists',['banks need balance sheet to arbitrage','leverage ratio makes that costly','worse at quarter-ends (reporting dates)','Japanese & European investors must hedge $'],'yellow',{w:330}));
    s.push(g.panel(470,70,'What caps it',['Fed dollar swap lines to central banks','expanded in 2008 and March 2020','central banks lend $ on to local banks'],'green',{w:300}));
    s.push(g.box(430,330,520,70,'The basis is a price of dollar scarcity','purple',{hot:1,sub:'watch it widen when global dollar funding gets tight'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'An FX swap is a loan',short:'Swap',
  b:'Nusa Life, a Japanese insurer, wants to buy US bonds but has yen. It does an <b>FX swap</b>: it hands a US bank ¥15 billion today and receives $100 million (the <b>near leg</b>), then agrees to reverse the exchange in three months at the forward rate (the <b>far leg</b>). Economically it has borrowed dollars and posted yen as collateral. FX swaps are about $4 trillion of the market’s daily turnover.'},
 {k:'math',t:'The synthetic dollar rate',short:'Synthetic',m:{cost:'4.80%',basis:'−30 bp'},
  b:'Nusa Life’s effective dollar borrowing cost is set by the forward points: borrowing yen at 0.5% and swapping gives a <b>synthetic</b> dollar rate. Covered interest parity says this should equal the 4.5% direct dollar rate. Here the swap implies 4.8%. The 30bp gap is the <b>cross-currency basis</b>, quoted as −30bp because dollars are dearer through the swap.'},
 {k:'history',t:'Parity broke in 2008',short:'History',m:{basis:'−190 bp peak'},
  b:'Before 2007 the basis was close to zero: any gap was arbitraged away. In the 2008 crisis foreign banks scrambled for dollars and the basis blew out. Since then it has stayed negative for yen and euros, widening in the euro crisis, in 2015–16 when negative rates pushed investors abroad, at quarter-ends, and in March 2020. <i>The chart is a stylised shape, not exact data.</i>'},
 {k:'insight',t:'Why arbitrage doesn’t close it',short:'Why',
  b:'In theory a US bank could lend dollars through the swap and pocket the basis. But that uses balance sheet, and post-crisis leverage rules make balance sheet expensive, especially at quarter-end reporting dates. Meanwhile Japanese and European investors keep needing to hedge dollar assets. In emergencies the Fed’s <b>swap lines</b> let other central banks lend dollars on, which pulled the basis back in 2008 and March 2020.'}
]});

/* ======================================================= NDFs */
const NDF={N:1e6,K:16000,fix:16400};NDF.pay=(NDF.fix-NDF.K)/NDF.fix*NDF.N;
ML.add({id:'ndf',title:'Non-Deliverable Forwards (NDFs)',min:10,lvl:'Intermediate',
sub:'How investors hedge currencies they can’t hold offshore: settle only the difference, in dollars.',
keys:'non-deliverable forward NDF fixing JISDOR cash settled offshore onshore IDR INR KRW TWD DNDF domestic NDF Bank Indonesia triple intervention',
learn:['Why NDFs exist','Settling the difference','Onshore vs offshore prices','Indonesia’s DNDF'],
cheat:['An <b>NDF</b> is a forward that never exchanges the principal: at maturity only the difference between the contract rate and an official <b>fixing</b> is paid, usually in USD.','Used for currencies with capital controls or limits on offshore trading: IDR, INR, KRW, TWD, BRL and others.','Settlement (USD) = (fixing − contract rate) ÷ fixing × notional, paid to the dollar buyer if the fixing is higher.','Offshore NDF prices can drift away from onshore forwards when stress hits.','Indonesia launched the <b>DNDF</b> in November 2018: an onshore NDF settled in rupiah against the JISDOR fixing, which needs an underlying transaction.'],
met:[['set','Settlement','dollar'],['fix','Fixing','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,130,280,80,'Fund in Singapore','blue',{hot:1,sub:'owns Indonesian bonds'}),g.box(660,130,280,80,'Rupiah','red',{sub:'can’t freely be held offshore'}));
    s.push(g.A(340,130,520,130,{c:'red',dash:1,l:'deliverable forward? ✗',lt:'red',ly:-14}));
    s.push(g.box(430,290,420,70,'NDF: settle only the difference, in USD','green',{hot:1,sub:'no rupiah ever changes hands'}));
    s.push(g.A(200,170,340,255,{c:'green'}));
    s.push(g.pill(430,400,'NDF currencies include IDR, INR, KRW, TWD, BRL, PHP','ink'));
  }else if(si===1){
    s.push(g.timeline(150,95,560,[['Trade date','fund buys $1M\nat 16,000'],['Fixing date','JISDOR prints\n16,400'],['Settlement','pay the\ndifference in $']],{on:1,done:1,c:'blue'}));
    s.push(g.table(150,210,[{t:'NDF on $1M notional',w:360,a:'l'},{t:'',w:200}],[{c:['contract rate','16,000']},{c:['fixing (JISDOR)',F.n(NDF.fix)]},{c:['difference in rupiah per $','+400']},{c:['× $1M ÷ fixing  →  paid to the dollar buyer','$'+F.n(NDF.pay,0)],b:1,tone:'green'}],{rh:36}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:320,xr:[0,24],yr:[4,12],nx:12,ny:8,xl:'months',title:'Stylised: rupiah yield implied by forwards, onshore vs offshore NDF'});
    const on=[],off=[];for(let m=0;m<=24;m+=.25){const st=Math.exp(-Math.pow((m-14)/1.6,2));on.push([m,6.2+st*1.4+Math.sin(m*.7)*.12]);off.push([m,6.4+st*4.2+Math.sin(m*.7)*.15])}
    s.push(P.svg,g.band(P,12,16,'red','stress'),g.lines(P,[{pts:on,c:'blue',l:'onshore',ly:-6},{pts:off,c:'orange',l:'offshore NDF',ly:14}]),g.yt(P,[4,6,8,10,12],v=>v+'%'),g.xt(P,[0,6,12,18,24],v=>v));
    s.push(g.pill(P.sx(14),P.sy(11.2),'offshore sellers rush in, gap widens','orange'));
  }else{
    s.push(g.table(110,60,[{t:'Indonesia’s domestic NDF (DNDF)',w:440,a:'l'}],[{c:['rule: Bank Indonesia regulation 20/10/PBI/2018']},{c:['trading began 1 November 2018']},{c:['settled in rupiah, onshore']},{c:['fixing: JISDOR reference rate']},{c:['needs an underlying trade or investment']},{c:['Indonesian banks barred from offshore IDR NDFs'],b:1,tone:'yellow'}],{rh:32}));
    s.push(g.panel(590,70,'BI “triple intervention”',['1 · spot FX market','2 · DNDF market','3 · government bonds'],'blue',{w:210}));
    s.push(g.pill(430,330,'goal: give hedgers an onshore option, cut the pull of offshore NDF moves','green'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Why NDFs exist',short:'Why',
  b:'A Singapore fund holds Indonesian government bonds and wants to hedge the rupiah. An ordinary forward would mean receiving or delivering rupiah offshore, which Indonesia restricts. The workaround is a <b>non-deliverable forward</b>: the two sides agree a rate, then settle only the gain or loss in US dollars. The same structure is used for the Indian rupee, Korean won, Taiwan dollar, Brazilian real and other restricted currencies.'},
 {k:'math',t:'Settling the difference',short:'Settle',m:{fix:'16,400',set:'$'+F.n(NDF.pay,0)},
  b:`The fund buys $1 million against rupiah at 16,000 for three months. On the fixing date the official <b>JISDOR</b> rate prints 16,400: the rupiah weakened. The difference is 400 rupiah per dollar, worth 400 × 1,000,000 ÷ 16,400 ≈ <b>$${F.n(NDF.pay,0)}</b>, which the seller pays the fund in dollars. That gain offsets the loss on its rupiah bonds.`},
 {k:'insight',t:'Onshore vs offshore',short:'Two prices',
  b:'Because offshore investors can’t easily trade onshore, the offshore NDF and onshore forward are two partly separate markets. In calm times they track each other. In stress, foreign funds rush to hedge offshore and the NDF can price much more rupiah weakness than onshore. Moves offshore can then feed back into the onshore market. <i>The chart is stylised.</i>'},
 {k:'history',t:'Indonesia’s DNDF',short:'DNDF',
  b:'In 2018 Bank Indonesia created the <b>domestic NDF (DNDF)</b> under regulation 20/10/PBI/2018, with trading starting on 1 November 2018. It works like an NDF but is traded onshore, settled in rupiah against JISDOR, and needs an underlying transaction such as trade or investment. BI also trades DNDF itself as part of its “triple intervention”, alongside the spot market and government bonds.'}
]});

/* ======================================================= FX options */
const FXO={S:15600,T:.25,rd:.06,rf:.045,atm:.07,rr:.016,bf:.005};
FXO.F=FXO.S*Math.exp((FXO.rd-FXO.rf)*FXO.T);FXO.c25=FXO.atm+FXO.bf+FXO.rr/2;FXO.p25=FXO.atm+FXO.bf-FXO.rr/2;
const gk=(K,v,call=true)=>{const sq=v*Math.sqrt(FXO.T),d1=(Math.log(FXO.F/K)+sq*sq/2)/sq,d2=d1-sq,df=Math.exp(-FXO.rd*FXO.T);return call?df*(FXO.F*E.N(d1)-K*E.N(d2)):df*(K*E.N(-d2)-FXO.F*E.N(-d1))};
ML.add({id:'fx-options',title:'FX Options: Risk Reversals & Butterflies',min:11,lvl:'Advanced',
sub:'FX options trade in volatility and delta, and three numbers describe the whole smile.',
keys:'FX options Garman Kohlhagen delta quoting ATM 25 delta risk reversal butterfly volatility smile skew USD/IDR USD/JPY vanilla',
learn:['Options on a currency','Quoting by delta and vol','Rebuilding the smile','What the risk reversal says'],
cheat:['An FX call on USD/IDR is also a put on IDR: the right to buy dollars with rupiah at strike K.','<b>Garman–Kohlhagen</b>: Black–Scholes with the foreign interest rate in place of a dividend yield.','Dealers quote <b>volatility</b>, not price, at strikes set by <b>delta</b>: ATM, 25-delta and 10-delta calls and puts.','<b>Risk reversal (RR)</b> = vol(25Δ call) − vol(25Δ put): the skew. <b>Butterfly (BF)</b> = average of the two wings − ATM: the curvature.','25Δ call vol = ATM + BF + RR÷2; 25Δ put vol = ATM + BF − RR÷2.'],
met:[['atm','ATM vol','percent'],['rr','25Δ RR','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    const K=Math.round(FXO.F/10)*10,pr=gk(K,FXO.atm);
    const P=g.plot({x:80,y:50,w:440,h:320,xr:[14600,17000],yr:[-400,1400],nx:6,ny:9,xl:'USD/IDR at expiry',title:'Kopi Nusa’s 3-month USD call (IDR put)'});
    s.push(P.svg,P.line([[14600,0],[17000,0]],'gray',{w:1.2}),P.fn(x=>Math.max(0,x-K)-pr,'blue',{w:3}),g.yt(P,[-400,0,400,800,1200],v=>v),g.xt(P,[14600,15400,16200,17000],v=>F.n(v)));
    s.push(g.table(560,70,[{t:'Garman–Kohlhagen',w:170,a:'l'},{t:'',w:90}],[{c:['spot',F.n(FXO.S)]},{c:['3m forward',F.n(FXO.F,0)]},{c:['strike (ATM fwd)',F.n(K)]},{c:['IDR rate / USD rate','6% / 4.5%']},{c:['vol','7.0%']},{c:['premium (IDR per $)',F.n(pr,0)],b:1,tone:'yellow'}],{rh:30}));
  }else if(si===1){
    s.push(g.table(150,60,[{t:'3-month USD/IDR quote',w:300,a:'l'},{t:'vol',w:120}],[{c:['ATM','7.0%']},{c:['25Δ risk reversal','+1.6%']},{c:['25Δ butterfly','0.5%']}],{rh:38}));
    s.push(g.table(150,230,[{t:'Rebuilt',w:300,a:'l'},{t:'vol',w:120}],[{c:['25Δ USD call = 7.0 + 0.5 + 1.6÷2',(FXO.c25*100).toFixed(1)+'%'],tone:'green'},{c:['ATM','7.0%']},{c:['25Δ USD put = 7.0 + 0.5 − 1.6÷2',(FXO.p25*100).toFixed(1)+'%'],tone:'red'}],{rh:38}));
    s.push(g.panel(605,90,'Delta as a strike',['25Δ: strike where delta = 0.25','puts below the forward,','calls above it','ATM: zero-delta straddle'],'yellow',{w:235}));
  }else if(si===2){
    const xs=[-1,0,1],ys=[FXO.p25,FXO.atm,FXO.c25].map(v=>v*100);
    const a=(ys[2]+ys[0]-2*ys[1])/2,b=(ys[2]-ys[0])/2,c=ys[1],q=x=>a*x*x+b*x+c;
    const P=g.plot({x:80,y:50,w:600,h:320,xr:[-2,2],yr:[5,12],nx:4,ny:7,xl:'strike by delta',title:'The USD/IDR smile rebuilt from three quotes'});
    s.push(P.svg,P.fn(q,'purple',{w:3}),P.pts(xs.map((x,i)=>({x,y:ys[i],c:['red','blue','green'][i],r:7}))),g.yt(P,[5,6,7,8,9,10,11,12],v=>v+'%'));
    ['10Δ put','25Δ put','ATM','25Δ call','10Δ call'].forEach((l,i)=>s.push(g.T(P.sx(i-2),P.y+P.h+16,l,{a:'middle',cls:'m'})));
    s.push(g.pill(P.sx(1.4),P.sy(q(1.4))-22,'USD calls cost more: skew','purple'));
  }else{
    s.push(g.table(110,70,[{t:'Pair',w:150,a:'l'},{t:'typical 25Δ RR',w:170},{t:'what the market fears',w:300,a:'l'}],[{c:['USD/IDR','USD calls','rupiah sell-off in risk-off']},{c:['USD/MXN','USD calls','peso crash']},{c:['USD/JPY','USD puts (yen calls)','yen spike as carry unwinds'],tone:'yellow'},{c:['EUR/USD','near zero','no strong one-way fear']}],{rh:40}));
    s.push(g.panel(110,290,'Reading it',['RR > 0 on USD/EM: paying up for EM-crash insurance','RR widening fast = stress building','BF rising = big moves either way'],'blue',{w:420}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'An option on a currency',short:'Option',m:{atm:'7.0%'},
  b:`Kopi Nusa imports coffee machines and must pay dollars in three months. A forward locks a rate; a <b>USD call / IDR put</b> instead caps the cost while keeping the upside if the rupiah strengthens. FX options are priced with <b>Garman–Kohlhagen</b>, which is Black–Scholes with the foreign (here USD) interest rate playing the role of a dividend yield. At-the-money forward, 7% volatility, the premium is about ${F.n(gk(Math.round(FXO.F/10)*10,FXO.atm),0)} rupiah per dollar.`},
 {k:'technique',t:'Quoting by delta and volatility',short:'Quotes',m:{rr:'+1.6%'},
  b:`FX dealers don’t quote prices or strikes. They quote <b>volatilities</b> at strikes defined by <b>delta</b>: at-the-money, 25-delta and 10-delta. Three numbers summarise each expiry: the ATM vol, the <b>risk reversal</b> (25Δ call vol minus 25Δ put vol) and the <b>butterfly</b> (average wing vol minus ATM). From 7.0%, +1.6% and 0.5% you get a 25Δ USD call at ${(FXO.c25*100).toFixed(1)}% and a 25Δ USD put at ${(FXO.p25*100).toFixed(1)}%.`},
 {k:'math',t:'Rebuilding the smile',short:'Smile',
  b:'Join the three points and you have the <b>smile</b>. The butterfly lifts both wings above ATM: big moves either way are more likely than a normal distribution says. The risk reversal tilts it: here USD calls are dearer than USD puts, so the market pays more to insure against a rupiah sell-off than a rally. Dealers interpolate 10-delta and other strikes from the same handful of quotes.'},
 {k:'insight',t:'What the risk reversal tells you',short:'Signals',
  b:'In emerging-market pairs the risk reversal usually favours USD calls, because those currencies tend to crash in risk-off episodes. USD/JPY is the opposite: yen calls are often dearer, because the yen jumps when carry trades unwind. Traders watch risk reversals as a fear gauge: a fast widening often shows stress building before spot moves much.'}
]});

/* ======================================================= pegs & crises */
const IDRH=[[1997.0,2380],[1997.5,2430],[1997.62,2600],[1997.75,3200],[1997.9,3900],[1998.0,5400],[1998.03,10000],[1998.07,15500],[1998.15,9500],[1998.3,8000],[1998.4,10500],[1998.47,16000],[1998.55,14500],[1998.7,11000],[1998.8,8000],[1998.95,8000],[1999.2,8800],[1999.5,7000],[1999.9,7100]];
ML.add({id:'fx-pegs',title:'Pegs, Intervention & Currency Crises',min:12,lvl:'Intermediate',
sub:'A fixed exchange rate is a promise backed by reserves. When markets test it, the promise can break in a day.',
keys:'currency peg impossible trinity trilemma intervention FX reserves speculative attack Black Wednesday ERM Soros Asian financial crisis 1997 baht rupiah Swiss franc floor 2015 SNB',
learn:['The impossible trinity','How a peg is defended and attacked','Black Wednesday, 1992','Asia, 1997–98','The Swiss franc floor, 2015'],
cheat:['<b>Impossible trinity</b>: a country can have only two of a fixed exchange rate, free capital flows and an independent monetary policy.','A central bank defends a peg by selling reserves, raising rates or restricting capital. Reserves are finite.','Attacking a weak peg is a near one-way bet: small loss if it holds, big gain if it breaks.','<b>16 Sep 1992</b>: the UK left the ERM despite raising rates; the Treasury later put the cost at about £3.3 billion.','<b>1997–98</b>: Thailand floated the baht in July 1997; the rupiah fell from about 2,400 per dollar to around 16,000 by mid-1998.','<b>15 Jan 2015</b>: the Swiss National Bank dropped its 1.20 floor; the franc jumped about 30% within minutes.'],
met:[['res','Reserves','scale'],['move','Currency move','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    const A=[430,70],B=[200,370],C=[660,370];
    s.push(g.L([A,B,C,A],'edge',{w:2.5}),g.poly([A,B,C],'yellow',.15));
    s.push(g.box(A[0],A[1],230,50,'Fixed exchange rate','blue',{hot:1}),g.box(B[0],B[1],230,50,'Free capital flows','green',{hot:1}),g.box(C[0],C[1],250,50,'Own monetary policy','orange',{hot:1}));
    s.push(g.pill(285,215,'Hong Kong: peg + open','blue'),g.pill(585,215,'China: managed + controls','orange'),g.pill(430,400,'US, Indonesia: float','green'));
    s.push(g.T(430,270,'pick two',{a:'middle',cls:'b',size:16}));
  }else if(si===1){
    s.push(g.box(200,100,280,70,'Central bank defends','blue',{hot:1,sub:'buys its own currency'}),g.box(660,100,280,70,'Speculators attack','red',{hot:1,sub:'borrow it, sell it'}));
    s.push(g.gauge(200,300,90,.25,'FX reserves left','red','draining'));
    s.push(g.table(470,200,[{t:'Short the weak currency',w:220,a:'l'},{t:'',w:110}],[{c:['peg holds','small loss'],cc:[null,'green']},{c:['peg breaks','big gain'],cc:[null,'red'],b:1}],{rh:36}));
    s.push(g.pill(580,330,'a near one-way bet, so attacks snowball','yellow'));
  }else if(si===2){
    s.push(g.timeline(100,140,660,[['Morning','pound at ERM floor'],['10:30','rates 10% → 12%'],['14:15','15% announced'],['19:40','UK leaves the ERM']],{on:3,done:3,c:'red'}));
    s.push(g.panel(100,250,'16 September 1992',['Bank of England buys pounds all day','rate rises fail to stop the selling','Treasury later: cost ≈ £3.3 billion','Soros fund: profit ≈ $1 billion'],'red',{w:330}));
    s.push(g.panel(470,250,'Why it broke',['UK in recession, rates hurting','German rates high after reunification','markets judged the peg too strong'],'yellow',{w:300}));
  }else if(si===3){
    const P=g.plot({x:80,y:50,w:640,h:320,xr:[1997,2000],yr:[0,18000],nx:6,ny:6,xl:'year',title:'Stylised: rupiah per US dollar, 1997–99'});
    s.push(P.svg,P.line(IDRH,'red',{w:3}),g.yt(P,[0,3000,6000,9000,12000,15000,18000],v=>F.n(v)),g.xt(P,[1997,1997.5,1998,1998.5,1999,1999.5,2000],v=>Number.isInteger(v)?v:'mid-'+Math.floor(v)));
    s.push(g.pill(P.sx(1997.5)+20,P.sy(2430)-24,'Jul ’97: baht floated','ink'),g.pill(P.sx(1998.47),P.sy(16000)-18,'≈16,000: Jan and Jun 1998','red'));
  }else{
    const P=g.plot({x:80,y:50,w:460,h:320,xr:[-30,90],yr:[0.8,1.25],nx:6,ny:9,xl:'minutes after 10:30 CET, 15 Jan 2015',title:'Stylised: EUR/CHF on the day the floor went'});
    const pts=[[-30,1.201],[0,1.2005],[1,1.10],[3,.92],[6,.86],[10,.98],[20,1.04],[40,1.02],[60,1.03],[90,1.025]];
    s.push(P.svg,P.line([[-30,1.2],[90,1.2]],'gray',{w:1.5,cls:'dash'}),P.line(pts,'red',{w:3}),g.yt(P,[0.8,0.9,1.0,1.1,1.2],v=>v.toFixed(2)),g.xt(P,[-30,0,30,60,90],v=>v));
    s.push(g.T(P.sx(60),P.sy(1.2)-6,'old 1.20 floor',{a:'middle',cls:'m'}));
    s.push(g.panel(570,80,'Fallout',['floor held since Sep 2011','franc up ~30% within minutes','Swiss stocks fell over 10%','retail FX brokers wiped out'],'red',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The impossible trinity',short:'Trinity',
  b:'A country would like a stable exchange rate, open capital markets and interest rates set for its own economy. It can have only two. Hong Kong pegs to the dollar with open capital flows, so its interest rates follow the US. China manages its currency and keeps capital controls. The US and Indonesia let their currencies float so their central banks can set rates freely.'},
 {k:'technique',t:'Defending and attacking a peg',short:'Defence',m:{res:'draining'},
  b:'To hold a peg, the central bank sells foreign reserves and buys its own currency, raises interest rates to make holding it attractive, or restricts capital flows. Speculators who think the peg is too strong borrow the currency and sell it. If the peg holds they lose a little interest; if it breaks they win big. That near one-way bet is why attacks snowball once reserves look thin.'},
 {k:'history',t:'Black Wednesday, 1992',short:'1992',m:{move:'£ out of ERM'},
  b:'Sterling was held in Europe’s Exchange Rate Mechanism while the UK was in recession. On <b>16 September 1992</b> heavy selling hit the pound; the government raised rates from 10% to 12% and announced 15%, and the Bank of England bought pounds all day. In the evening the UK left the ERM. The Treasury later estimated the cost at about £3.3 billion; George Soros’s fund reportedly made about $1 billion.'},
 {k:'history',t:'Asia, 1997–98',short:'1997',m:{move:'rupiah −85%'},
  b:'Thailand floated the baht on 2 July 1997 after running out of reserves defending it. Investors questioned other Asian currencies with dollar debts. Indonesia let the rupiah float in August; it fell from about 2,400 per dollar to around 16,000 in January 1998 and again in June, turning dollar debts into crushing burdens and helping bring down the Suharto government. <i>The chart is stylised.</i>'},
 {k:'risk',t:'The Swiss franc floor, 2015',short:'2015',m:{move:'CHF +30%'},
  b:'From September 2011 the Swiss National Bank capped the franc at 1.20 per euro, buying euros without limit. On <b>15 January 2015</b> it dropped the floor without warning and cut rates to −0.75%. The franc jumped about 30% within minutes before settling roughly 15% stronger on the day. Swiss stocks fell over 10%, and several retail FX brokers whose clients had leveraged bets on the floor were wiped out. <i>The chart is stylised.</i>'}
]});

/* ======================================================= hedging for investors */
ML.add({id:'fx-hedging',title:'Currency Hedging for Investors',min:10,lvl:'Intermediate',
sub:'Owning foreign assets means owning their currency too. Hedging removes it, at a cost or a gain set by interest rates.',
keys:'currency hedging hedge ratio hedged return forward points hedge cost rolling forwards foreign bonds foreign equities FX volatility correlation Japanese investors',
learn:['Unhedged = asset + currency','Hedging with rolling forwards','Who pays to hedge','How much to hedge'],
cheat:['Unhedged return in home currency ≈ (1 + asset return) × (1 + currency return) − 1.','Hedge by selling the foreign currency forward and rolling it, usually monthly or quarterly.','Hedged return ≈ asset return + (home rate − foreign rate). Investors from high-rate countries earn by hedging; low-rate ones pay.','Currency volatility swamps bond returns, so foreign bonds are usually hedged. For equities, currency can even reduce risk, so hedge ratios vary.'],
met:[['ret','Return in IDR','trend'],['hc','Hedge carry','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(80,62,'Rini, in Jakarta, buys a US stock fund for a year',{cls:'b'}));
    s.push(g.wf(110,90,520,260,[['stocks in $',10,'u'],['dollar −5%',-5.5,'u'],['return in IDR',4.5,'t']],{fmt:v=>v.toFixed(1)+'%',max:12,min:-1}));
    s.push(g.panel(660,110,'(1.10 × 0.95) − 1',['= +4.5% in rupiah','currency took half','of the gain'],'yellow',{w:170}));
  }else if(si===1){
    s.push(g.box(200,110,260,70,'Rini’s fund holds $','blue',{hot:1,sub:'$10,000 of US stocks'}),g.box(660,110,260,70,'Bank','green',{hot:1,sub:'buys the $ forward'}));
    s.push(g.A(330,110,530,110,{c:'edge',l:'sell $10,000 forward, 1m',lt:'yellow',ly:-14}));
    s.push(g.A(660,150,660,210,{c:'green'}),g.A(200,150,200,210,{c:'blue'}));
    s.push(g.table(150,230,[{t:'Hedged return in IDR',w:380,a:'l'},{t:'',w:170}],[{c:['US stock return','+10.0%']},{c:['currency move','removed']},{c:['forward points: IDR 6% − USD 4.5%','+1.5%'],tone:'green'},{c:['≈ hedged return','+11.5%'],b:1,tone:'yellow'}],{rh:34}));
  }else if(si===2){
    s.push(g.table(90,70,[{t:'Investor',w:230,a:'l'},{t:'holds',w:170,a:'l'},{t:'rate gap',w:120},{t:'hedging',w:150}],[{c:['Indonesian (IDR 6%)','US assets','+1.5%','earns'],cc:[null,null,'green','green']},{c:['American (USD 4.5%)','Indonesian bonds','−1.5%','costs'],cc:[null,null,'red','red']},{c:['Japanese (JPY 0.5%)','US Treasuries','−4.0%','costs a lot'],cc:[null,null,'red','red'],tone:'yellow'},{c:['European (EUR 2%)','US Treasuries','−2.5%','costs'],cc:[null,null,'red','red']}],{rh:40}));
    s.push(g.panel(90,300,'The catch',['hedged yield ≈ your own rates + the spread','hedging gives back the rate gap','that is covered interest parity again'],'blue',{w:380}));
  }else{
    const bv=5,ev=16,fx=8,rho=-.3,bu=Math.sqrt(bv*bv+fx*fx),eu=Math.sqrt(ev*ev+fx*fx+2*rho*ev*fx);
    s.push(g.T(80,62,'Annual volatility, hedged vs unhedged (illustrative)',{cls:'b'}));
    s.push(g.bars(100,90,460,270,[bv,bu,ev,eu],{labels:['bonds hedged','bonds unhedged','stocks hedged','stocks unhedged'],c:['blue','red','blue','green'],hi:1,fmt:v=>v.toFixed(1)+'%'}));
    s.push(g.panel(600,100,'Rules of thumb',['foreign bonds: hedge most','FX nearly doubles their risk','foreign stocks: partial','FX can offset falls'],'yellow',{w:220}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Unhedged = asset + currency',short:'Unhedged',m:{ret:'+4.5%'},
  b:'Rini in Jakarta buys a US stock fund. Over a year the stocks rise 10% in dollars, but the dollar falls 5% against the rupiah. In rupiah her return is 1.10 × 0.95 − 1 ≈ <b>+4.5%</b>. When you buy a foreign asset you also buy its currency, and the currency can add or subtract as much as the asset itself.'},
 {k:'technique',t:'Hedging with rolling forwards',short:'Hedge',m:{hc:'+1.5%',ret:'+11.5%'},
  b:'To remove the currency, Rini’s fund sells the dollar value of its holdings forward, typically one month at a time, and rolls the hedge. The currency move is now offset. Because rupiah rates (6%) are above dollar rates (4.5%), USD/IDR forwards sit above spot, and selling dollars forward earns that gap: hedged return ≈ 10% + 1.5% = <b>11.5%</b>.'},
 {k:'insight',t:'Who pays to hedge',short:'Cost',m:{hc:'−4.0% (Japan)'},
  b:'The forward points cut both ways. An American buying Indonesian bonds and hedging back to dollars gives up the 1.5% rate gap. A Japanese investor hedging US Treasuries gives up about 4%, which can wipe out the extra yield entirely. In effect, a hedged foreign bond earns roughly your own interest rate plus the bond’s spread: covered interest parity again. That cost is why hedging demand drives the cross-currency basis.'},
 {k:'risk',t:'How much to hedge',short:'Ratio',
  b:'For bonds, currency volatility is larger than the bond’s own, so an unhedged foreign bond fund behaves like a currency bet; most bond investors hedge most of it. For equities the picture is different: currencies like the dollar often rise when stocks fall, so currency exposure can slightly <i>reduce</i> risk. Many investors therefore hedge only part of their foreign equities. The bar chart assumes 5% bond, 16% stock and 8% currency volatility, with a −0.3 stock–currency correlation.'}
]});

/* ======================================================= what moves FX */
const PPP={local:50000,us:5.5};PPP.impl=PPP.local/PPP.us;PPP.under=1-PPP.impl/S0;
ML.add({id:'fx-drivers',title:'What Moves Exchange Rates',min:11,lvl:'Intermediate',
sub:'Prices, trade and capital flows pull on a currency over different horizons: decades, years and days.',
keys:'purchasing power parity PPP Big Mac index real exchange rate REER inflation differential balance of payments current account financial account capital flows hot money foreign ownership government bonds SBN',
learn:['Purchasing power parity','The real exchange rate','The balance of payments','Capital flows and foreign bond holders'],
cheat:['<b>PPP</b>: in the long run the same basket should cost the same everywhere once converted. It drifts back over years or decades, not days.','The Big Mac index compares one burger’s price across countries as a light-hearted PPP test.','<b>Real exchange rate</b> = nominal rate adjusted for inflation. A currency that weakens only as fast as its extra inflation hasn’t lost competitiveness.','<b>Balance of payments</b>: current account (trade, income) + financial account (FDI, portfolio flows) + reserve changes = 0.','A current-account deficit must be funded by capital inflows; when “hot money” leaves, the currency takes the strain.','Foreign investors held close to 40% of Indonesian government bonds around 2014, but only about 13% in 2025–26.'],
met:[['ppp','PPP rate','scale'],['drv','Main driver','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,60,[{t:'One burger (illustrative prices)',w:320,a:'l'},{t:'',w:140}],[{c:['price in Jakarta','Rp '+F.n(PPP.local)]},{c:['price in the US','$'+PPP.us.toFixed(2)]},{c:['implied PPP rate  (Rp ÷ $)',F.n(PPP.impl,0)],b:1,tone:'blue'},{c:['market rate USD/IDR',F.n(S0)]},{c:['rupiah “undervalued” by',Math.round(PPP.under*100)+'%'],b:1,tone:'yellow'}],{rh:38}));
    s.push(g.panel(570,70,'Why the gap persists',['haircuts and rent aren’t traded','poorer countries have cheaper','  services (Balassa–Samuelson)','PPP pulls over decades'],'yellow',{w:255}));
  }else if(si===1){
    s.push(g.table(110,60,[{t:'Over one year',w:380,a:'l'},{t:'',w:130}],[{c:['rupiah weakens vs dollar (nominal)','−3.0%']},{c:['Indonesian inflation','3.0%']},{c:['US inflation','2.5%']},{c:['inflation gap offsets','+0.5%']},{c:['real depreciation','−2.5%'],b:1,tone:'yellow'}],{rh:38}));
    s.push(g.panel(110,320,'Real effective exchange rate (REER)',['real rate vs a basket of trading partners','weighted by trade','what exporters actually feel'],'blue',{w:380}));
  }else if(si===2){
    s.push(g.wf(100,80,560,260,[['exports',22,'u'],['imports',-20,'u'],['income &\ntransfers',-3,'u'],['current\naccount',-1,'t'],['FDI',1.5,'u'],['portfolio\nflows',0.3,'u'],['reserves',-0.8,'u']],{fmt:v=>v.toFixed(1),max:24,min:-4,tc:'orange'}));
    s.push(g.T(100,62,'Stylised balance of payments (% of GDP). Everything nets to zero.',{cls:'b'}));
    s.push(g.panel(690,100,'Reading it',['deficit funded','by capital inflows','reserves absorb','the rest'],'yellow',{w:150}));
  }else{
    const P=g.plot({x:80,y:50,w:460,h:320,xr:[2014,2026],yr:[0,45],nx:6,ny:9,xl:'year',title:'Foreign share of tradable Indonesian govt bonds (stylised, %)'});
    const pts=[[2014,38],[2015,38.5],[2016,38],[2017,39.5],[2018,37.5],[2019,38.6],[2020,25.2],[2021,19],[2022,14.4],[2023,14.9],[2024,14.2],[2025,13.4],[2026,13]];
    s.push(P.svg,P.line(pts,'red',{w:3}),P.pts(pts.map(p=>({x:p[0],y:p[1],r:3.5,c:'red'}))),g.yt(P,[0,10,20,30,40],v=>v+'%'),g.xt(P,[2014,2017,2020,2023,2026],v=>v));
    s.push(g.panel(575,70,'What pulls hot money',['rate gap vs US Treasuries','global risk appetite','fiscal credibility','hedging costs'],'blue',{w:240}),g.panel(575,220,'Why less foreign = steadier',['fewer sellers in a panic','domestic banks & BI hold more','but less outside funding'],'green',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Purchasing power parity',short:'PPP',m:{ppp:F.n(PPP.impl,0),drv:'prices'},
  b:`If a burger costs Rp ${F.n(PPP.local)} in Jakarta and $${PPP.us.toFixed(2)} in the US, the rate that makes them equal is about ${F.n(PPP.impl,0)} rupiah per dollar. With the market at ${F.n(S0)}, the rupiah looks about ${Math.round(PPP.under*100)}% “cheap”. That is the idea behind <b>purchasing power parity</b> and The Economist’s Big Mac index. <i>The burger prices here are illustrative.</i> In practice the gap persists, because services and rent aren’t traded and poorer countries have cheaper services. PPP is a pull over decades, not a trading signal for this week.`},
 {k:'math',t:'The real exchange rate',short:'Real rate',m:{drv:'inflation gap'},
  b:'If Indonesian prices rise 3% a year and US prices 2.5%, the rupiah can weaken 0.5% a year without Indonesian exporters becoming more competitive. The <b>real exchange rate</b> strips out that inflation gap. Here a 3% nominal fall is only a 2.5% real depreciation. Against a trade-weighted basket of partners, it becomes the <b>real effective exchange rate (REER)</b>, which central banks watch.'},
 {k:'technique',t:'The balance of payments',short:'BoP',m:{drv:'flows'},
  b:'Every rupiah that leaves must be matched by one coming in. The <b>current account</b> covers trade in goods and services plus income and transfers. The <b>financial account</b> covers foreign direct investment and portfolio flows into stocks and bonds. If a country runs a current-account deficit, capital must flow in to fund it, or the central bank spends reserves. <i>The figures are stylised.</i>'},
 {k:'insight',t:'Capital flows and foreign bond holders',short:'Hot money',m:{drv:'capital flows'},
  b:'Day to day, portfolio flows dominate. Foreign funds buy local bonds for the yield gap over US Treasuries and leave when risk appetite fades or fiscal worries rise. Foreign investors held close to 40% of tradable Indonesian government bonds around 2014; by 2025–26 it was about 13%, with domestic banks and Bank Indonesia holding more. That makes the rupiah less exposed to foreign selling, but also less supported by foreign money. <i>The chart is stylised.</i>'}
]});

/* ======================================================= dollar system */
const DXYW=[['EUR',57.6,'blue'],['JPY',13.6,'red'],['GBP',11.9,'purple'],['CAD',9.1,'orange'],['SEK',4.2,'green'],['CHF',3.6,'gray']];
ML.add({id:'dollar-system',title:'The Dollar System & the DXY',min:10,lvl:'Intermediate',
sub:'Most of the world’s reserves, debts and FX trades run through one currency. That shapes every other exchange rate.',
keys:'US dollar reserve currency COFER dollar dominance dollar funding invoicing DXY dollar index weights dollar smile safe haven Bretton Woods',
learn:['What central banks hold','Why the dollar dominates','The DXY dollar index','The dollar smile'],
cheat:['IMF COFER data: the dollar was about 56.7% of allocated FX reserves in Q2 2026, the euro about 20.6%, the renminbi about 2%.','The dollar is used to invoice trade, issue global debt and fund banks, and sits on one side of almost nine in ten FX trades.','<b>DXY</b>: the dollar against six currencies, fixed weights since the euro’s launch: euro 57.6%, yen 13.6%, pound 11.9%, Canadian dollar 9.1%, krona 4.2%, franc 3.6%.','DXY has no renminbi, peso or Asian EM currencies; trade-weighted indices from the Fed are broader.','<b>Dollar smile</b>: the dollar tends to rise both when the US outgrows the world and when the world panics, and to fall in between.'],
met:[['usd','USD share of reserves','pie'],['dxy','DXY','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(80,62,'Currency share of allocated FX reserves, Q2 2026 (%)',{cls:'b'}));
    s.push(g.bars(100,90,460,270,[56.7,20.6,14.5,2.1,6.1],{labels:['USD','EUR','JPY, GBP, AUD…','RMB','other'],c:['green','blue','purple','red','gray'],hi:0,fmt:v=>v.toFixed(1)}));
    s.push(g.panel(600,100,'COFER, IMF',['total reserves ≈ $13.2T','USD share: over 70% in','  the late 1990s, ~57% now','“JPY, GBP…” and “other”','  rounded from the release'],'yellow',{w:230}));
  }else if(si===1){
    s.push(g.box(430,210,200,70,'US dollar','green',{hot:1,sub:'the hub'}));
    [['trade invoicing',150,90],['global bonds & loans',710,90],['FX trading: on one side\nof ~9 in 10 trades',150,340],['bank funding &\nFX swaps',710,340]].forEach(([l,x,y])=>{s.push(g.box(x,y,220,56,l,'blue'),g.A(x+(x<430?110:-110),y+(y<200?28:-28),430+(x<430?-100:100),210+(y<200?-35:35),{c:'green'}))});
    s.push(g.pill(430,135,'deep Treasury market = safe asset','ink'));
  }else if(si===2){
    s.push(g.stack(120,70,90,300,DXYW.map(d=>[d[0]+' '+d[1]+'%',d[1],d[2]]),{fmt:v=>v+'%',title:'DXY weights'}));
    const P=g.plot({x:390,y:60,w:420,h:300,xr:[1973,2026],yr:[60,170],nx:5,ny:11,xl:'year',title:'DXY, stylised (March 1973 = 100)'});
    const pts=[[1973,100],[1978,85],[1985,160],[1988,90],[1995,82],[2001.5,120],[2008,72],[2015,98],[2020,103],[2022.8,113],[2024,104],[2025,109],[2025.5,97],[2026,98]];
    s.push(P.svg,P.line(pts,'green',{w:3}),g.yt(P,[60,80,100,120,140,160],v=>v),g.xt(P,[1973,1985,1995,2008,2020],v=>v),g.pill(P.sx(1985),P.sy(160)+20,'1985 peak → Plaza Accord','ink'));
  }else{
    const P=g.plot({x:80,y:50,w:560,h:320,xr:[0,10],yr:[0,10],nx:5,ny:5,grid:false,title:'The dollar smile'});
    s.push(P.svg,P.fn(x=>2.2+.16*Math.pow(x-5,2)*1.25,'green',{w:3.5}),g.T(P.sx(1.8),P.sy(9.4),'world in panic',{a:'middle',cls:'b'}),g.T(P.sx(1.8),P.sy(8.6),'safe-haven demand',{a:'middle',cls:'m'}),g.T(P.sx(5),P.sy(1.3),'steady global growth',{a:'middle',cls:'b'}),g.T(P.sx(5),P.sy(.5),'money flows to EM',{a:'middle',cls:'m'}),g.T(P.sx(8.2),P.sy(9.4),'US outgrowing world',{a:'middle',cls:'b'}),g.T(P.sx(8.2),P.sy(8.6),'higher US rates',{a:'middle',cls:'m'}));
    s.push(g.T(P.x-10,P.y+P.h/2,'dollar strength',{a:'middle',cls:'m',rot:-90}));
    s.push(g.panel(655,90,'For the rupiah',['both ends of the smile','tend to hurt EM','currencies; the middle','helps them'],'yellow',{w:190}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'What central banks hold',short:'Reserves',m:{usd:'56.7%'},
  b:'The IMF’s COFER survey shows what currencies central banks keep in reserve. In the second quarter of 2026 the dollar was about <b>56.7%</b> of allocated reserves, the euro about 20.6% and the renminbi about 2%, out of roughly $13.2 trillion. The dollar’s share has drifted down from over 70% in the late 1990s, but no rival has come close.'},
 {k:'insight',t:'Why the dollar dominates',short:'Why',
  b:'Much of world trade is invoiced in dollars even when no American is involved. Governments and companies borrow in dollars, and banks fund dollar assets through FX swaps. The US Treasury market is the deepest safe asset in the world. Together these make the dollar a hub: the dollar sits on one side of almost nine in ten FX trades, and most cross pairs are really two trades through the dollar.'},
 {k:'technique',t:'The DXY dollar index',short:'DXY',m:{dxy:'≈ 98 (stylised)'},
  b:'The <b>DXY</b> measures the dollar against six currencies with weights fixed since the euro replaced its predecessors: euro 57.6%, yen 13.6%, pound 11.9%, Canadian dollar 9.1%, Swedish krona 4.2% and Swiss franc 3.6%. It is really a euro index with extras, and it ignores China, Mexico and emerging Asia, so broader trade-weighted indices are often better. DXY fell more than 10% in the first half of 2025. <i>The line is stylised.</i>'},
 {k:'insight',t:'The dollar smile',short:'Smile',
  b:'Traders describe the dollar’s behaviour as a <b>smile</b>. When the world panics, investors run to dollars and Treasuries, and the dollar rises. When the US economy outgrows everyone else, higher US rates pull money in and the dollar rises too. In between, with steady global growth, money flows out to emerging markets and the dollar weakens. Both ends of the smile tend to be bad for the rupiah.'}
]});

/* ======================================================= rupiah market */
const TT=[[2013.3,9700],[2013.38,9760],[2013.5,9930],[2013.6,10300],[2013.7,11300],[2013.8,11200],[2013.9,11600],[2014,12170],[2014.1,12100],[2014.3,11500],[2014.5,11800]];
ML.add({id:'idr-market',title:'The Rupiah Market: JISDOR, LCT & the Taper Tantrum',min:11,lvl:'Intermediate',
sub:'How the rupiah’s reference rate is set, the rules around trading it, and what happened when US money left in 2013.',
keys:'rupiah USD/IDR JISDOR SISMONTAVAR Bank Indonesia onshore market underlying transaction local currency settlement LCS LCT ringgit baht yen yuan taper tantrum 2013 fragile five',
learn:['JISDOR, the reference rate','Rules of the onshore market','Local currency transactions','The 2013 taper tantrum'],
cheat:['<b>JISDOR</b> (Jakarta Interbank Spot Dollar Rate): Bank Indonesia’s USD/IDR reference, built from actual interbank spot trades reported to its SISMONTAVAR system; published since 20 May 2013.','It is the fixing for DNDF contracts and a common reference in contracts and accounts.','Onshore rules: transactions inside Indonesia must use rupiah; larger FX purchases need an underlying transaction; banks can’t trade offshore IDR NDFs.','<b>Local currency transactions (LCT)</b>: settle trade directly in rupiah and the partner’s currency, skipping the dollar. Malaysia and Thailand from 2018, then Japan, China, South Korea, the UAE and others.','<b>Taper tantrum</b>, 2013: a Fed hint about slowing QE pulled money out of the “Fragile Five”, Indonesia included. The rupiah fell from about 9,700 to over 12,000 per dollar.'],
met:[['ref','Reference','target'],['fx','USD/IDR','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(160,120,240,70,'Interbank spot trades','blue',{hot:1,sub:'banks report in real time'}),g.box(430,120,200,70,'SISMONTAVAR','gray',{sub:'BI monitoring system'}),g.box(700,120,220,70,'JISDOR','green',{hot:1,sub:'weighted average rate'}));
    s.push(g.A(280,120,330,120,{c:'edge'}),g.A(530,120,590,120,{c:'edge'}));
    s.push(g.table(160,230,[{t:'JISDOR',w:330,a:'l'},{t:'',w:230}],[{c:['first published','20 May 2013 (Rp 9,760)']},{c:['original window','08:00–09:45 WIB']},{c:['since 2021','most of the trading day']},{c:['used for','DNDF fixing, contracts']}],{rh:34}));
  }else if(si===1){
    s.push(g.table(120,70,[{t:'Onshore rupiah rules (simplified)',w:560,a:'l'}],[{c:['payments inside Indonesia must be made in rupiah']},{c:['buying FX above a monthly threshold needs an underlying transaction']},{c:['resource exporters must keep proceeds onshore']},{c:['banks may not trade IDR NDFs offshore']},{c:['BI intervenes in spot, DNDF and bond markets'],b:1,tone:'blue'}],{rh:36}));
    s.push(g.pill(400,325,'goal: stop speculation from swamping a thin market','yellow'));
  }else if(si===2){
    s.push(g.box(160,90,200,60,'Kopi Nusa (Jakarta)','blue',{hot:1}),g.box(700,90,220,60,'Supplier (Kuala Lumpur)','orange',{hot:1}));
    s.push(g.A(260,90,590,90,{c:'gray',dash:1,l:'old: IDR → USD → MYR (two spreads)',lt:'ink',ly:-14}));
    s.push(g.A(260,150,590,150,{c:'green',l:'LCT: IDR → MYR directly',lt:'green',ly:14}));
    s.push(g.timeline(120,270,620,[['2018','Malaysia,\nThailand'],['Aug 2020','Japan'],['Sep 2021','China'],['Sep 2024','South Korea'],['Jan 2025','UAE']],{on:4,done:4,c:'green'}));
  }else{
    const P=g.plot({x:80,y:50,w:560,h:320,xr:[2013.25,2014.5],yr:[9000,13000],nx:5,ny:8,xl:'date',title:'Stylised: USD/IDR around the 2013 taper tantrum'});
    s.push(P.svg,g.band(P,2013.39,2013.5,'red','Fed hint'),P.line(TT,'red',{w:3}),g.yt(P,[9000,10000,11000,12000,13000],v=>F.n(v)),g.xt(P,[2013.5,2014,2014.5],v=>v===2014?'Jan 2014':v===2013.5?'Jul 2013':'Jul 2014'));
    s.push(g.panel(655,70,'“Fragile Five”',['Brazil · India · Indonesia','South Africa · Turkey','current-account deficits','reliant on foreign money'],'red',{w:195}),g.panel(655,210,'BI’s response',['rates 5.75% → 7.5%','in 2013','FX intervention'],'blue',{w:195}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'JISDOR, the reference rate',short:'JISDOR',m:{ref:'JISDOR'},
  b:'Banks in Indonesia report their USD/IDR spot trades in real time to Bank Indonesia’s monitoring system, SISMONTAVAR. BI turns them into a weighted average: the <b>Jakarta Interbank Spot Dollar Rate (JISDOR)</b>. It was first published on 20 May 2013 at Rp 9,760, from trades between 08:00 and 09:45; since 2021 it uses most of the trading day. JISDOR is the fixing for DNDF contracts and a common reference in commercial contracts.'},
 {k:'technique',t:'Rules of the onshore market',short:'Rules',
  b:'The rupiah market is thinner than the big currencies, so Indonesia keeps rules on how it trades. Payments within Indonesia must be in rupiah. Buying foreign currency above a monthly threshold requires an underlying transaction such as imports, debt payments or investment. Natural-resource exporters must keep export proceeds onshore for a period, and banks may not trade rupiah NDFs offshore. BI also intervenes through its “triple intervention”: spot, DNDF and government bonds.'},
 {k:'technique',t:'Local currency transactions',short:'LCT',
  b:'When Kopi Nusa pays a Malaysian supplier, the payment traditionally went rupiah → dollar → ringgit, paying two spreads and adding to dollar demand. Under Bank Indonesia’s <b>local currency settlement</b> framework, now called <b>local currency transactions (LCT)</b>, appointed banks quote rupiah–ringgit directly. It started with Malaysia and Thailand in 2018, then added Japan (August 2020), China (September 2021), South Korea (September 2024), the UAE (January 2025) and others.'},
 {k:'history',t:'The 2013 taper tantrum',short:'2013',m:{fx:'9,700 → 12,000+'},
  b:'In May 2013 the Fed signalled it might slow its bond buying. Investors pulled money from emerging markets with current-account deficits, which Morgan Stanley dubbed the <b>Fragile Five</b>: Brazil, India, Indonesia, South Africa and Turkey. The rupiah fell from about 9,700 per dollar to over 12,000 by the end of the year. BI raised its policy rate from 5.75% to 7.5% and intervened, and flows returned in 2014. <i>The chart is stylised.</i>'}
]});

/* ======================================================= listed FX */
const FUT={sz:125000,F0:1.0850};const VM=[[0,1.0850],[1,1.0872],[2,1.0861],[3,1.0835],[4,1.0820],[5,1.0844],[6,1.0866],[7,1.0890]];
ML.add({id:'fx-listed',title:'Exchange-Traded FX: Futures, Options & ETFs',min:9,lvl:'Beginner',
sub:'Most FX trades over the counter, but currencies also trade on exchanges in standard sizes with a clearing house in the middle.',
keys:'currency futures CME International Monetary Market IMM 1972 euro FX futures contract size 125000 quarterly IMM dates variation margin options on futures currency ETF OTC vs listed',
learn:['Where currency futures came from','A standard contract','Daily margining','Options on futures and ETFs'],
cheat:['Currency futures started at the CME’s International Monetary Market in 1972, after the Bretton Woods fixed-rate system broke down.','A CME euro FX future is €125,000, quoted in dollars per euro, expiring on quarterly IMM dates (third Wednesday of March, June, September, December).','Futures are cleared: a clearing house stands between buyer and seller, and gains and losses are settled daily through variation margin.','Futures prices follow covered interest parity, just like OTC forwards.','Listed options on futures and currency ETFs give small investors transparent prices, but listed FX is a small slice of total FX turnover.'],
met:[['pos','Position','layers'],['vm','Variation margin','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.timeline(120,150,620,[['1944','Bretton Woods:\nfixed rates'],['1971','US ends dollar–\ngold link'],['1972','CME launches\ncurrency futures'],['today','futures & options\non dozens of pairs']],{on:2,done:2,c:'blue'}));
    s.push(g.panel(120,270,'Why a futures exchange?',['floating rates created hedging demand','banks dealt only with big clients','exchange: standard contracts, anyone with margin'],'yellow',{w:400}));
  }else if(si===1){
    s.push(g.table(90,60,[{t:'',w:220,a:'l'},{t:'OTC forward',w:220,a:'l'},{t:'CME euro FX future',w:240,a:'l'}],[{c:['size','any amount','€125,000 per contract']},{c:['date','any date','quarterly IMM dates']},{c:['counterparty','your bank','clearing house']},{c:['collateral','credit line / CSA','initial + daily margin']},{c:['price','dealer quote','public order book']},{c:['who uses it','corporates, funds','traders, smaller hedgers'],tone:'blue'}],{rh:38}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:440,h:300,xr:[0,7],yr:[1.0800,1.0900],nx:7,ny:5,xl:'trading day',title:'Long 1 euro FX future: daily settlement prices'});
    s.push(P.svg,P.line(VM,'blue',{w:3}),P.pts(VM.map(p=>({x:p[0],y:p[1],r:4.5,c:'blue'}))),g.yt(P,[1.08,1.082,1.084,1.086,1.088,1.09],v=>v.toFixed(3)),g.xt(P,[0,1,2,3,4,5,6,7],v=>v));
    const rows=VM.slice(1,6).map((p,i)=>{const d=(p[1]-VM[i][1])*FUT.sz;return {c:['day '+p[0],(d>=0?'+$':'−$')+F.n(Math.abs(d),0)],cc:[null,d>=0?'green':'red']}});
    s.push(g.table(560,60,[{t:'Variation margin',w:160,a:'l'},{t:'',w:110}],rows,{rh:32}));
    s.push(g.pill(690,290,'1 pip = $12.50 per contract','yellow'));
  }else{
    s.push(g.box(200,120,280,80,'Options on futures','purple',{hot:1,sub:'calls/puts on the euro FX future'}),g.box(660,120,280,80,'Currency ETFs','green',{hot:1,sub:'hold deposits or futures'}));
    s.push(g.panel(80,240,'Pros',['transparent prices','cleared: no bank credit line','small sizes for individuals'],'green',{w:330}),g.panel(450,240,'Limits',['fixed sizes & dates','ETFs: fees, tracking gaps','tiny vs ~$9.6T OTC market'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'history',t:'Where currency futures came from',short:'1972',
  b:'Under the Bretton Woods system, major exchange rates were fixed to the dollar, which was tied to gold. When the US ended that link in 1971, rates began to float and businesses needed hedges. In 1972 the Chicago Mercantile Exchange opened the <b>International Monetary Market</b> to trade currency futures, letting anyone with margin trade currencies, not just banks’ biggest clients.'},
 {k:'technique',t:'A standard contract',short:'Contract',m:{pos:'1 × €125,000'},
  b:'A CME euro FX future is €125,000, quoted in dollars per euro, and expires on fixed quarterly <b>IMM dates</b>: the third Wednesday of March, June, September and December. Unlike an OTC forward you can’t pick the size or date, but you trade on a public order book and face a clearing house, not a bank. Its price follows the same covered interest parity as a forward.'},
 {k:'math',t:'Daily margining',short:'Margin',m:{vm:'+$'+F.n((VM[1][1]-VM[0][1])*FUT.sz,0)+' day 1'},
  b:`You post initial margin, then every day the clearing house settles gains and losses at the closing price: <b>variation margin</b>. Long one contract at ${FUT.F0.toFixed(4)}, a rise to ${VM[1][1].toFixed(4)} pays you $${F.n((VM[1][1]-VM[0][1])*FUT.sz,0)} that evening; a fall takes money out. Each pip (0.0001) is worth $12.50 per contract. Daily settlement means losses can’t pile up unpaid, so counterparty risk is small.`},
 {k:'insight',t:'Options on futures and ETFs',short:'ETFs',
  b:'Exchanges also list <b>options on currency futures</b>, and fund managers offer <b>currency ETFs</b> that hold foreign deposits or futures, including dollar-index funds. They give small investors clear prices and no bank credit line. The trade-offs are fixed sizes and dates, fund fees, and tracking gaps. Listed FX remains a small slice of a market that is overwhelmingly over the counter.'}
]});

/* ======================================================= exotics & KIKO */
const KK={K:950,KO:900,KI:1050,lev:2};
const kiko=(x,ki)=>x<=KK.KO?0:(ki&&x>KK.K?-(x-KK.K)*KK.lev:Math.max(0,KK.K-x));
ML.add({id:'fx-exotics',title:'Exotic FX Options: Barriers, TARFs & KIKO',min:12,lvl:'Advanced',
sub:'“Zero-cost” hedges built from barrier options can protect a company in calm markets and ruin it in a crash.',
keys:'exotic options barrier option knock-in knock-out KIKO TARF target redemption forward Korea 2008 won small exporters structured FX hedge volatility swap variance swap realised volatility',
learn:['Barrier options','The “zero-cost” KIKO hedge','Korea, 2008','Trading volatility directly'],
cheat:['<b>Barrier options</b> switch on (knock-in) or off (knock-out) if spot touches a level. They are cheaper than vanillas because they pay in fewer scenarios.','<b>KIKO</b> (knock-in, knock-out): an exporter buys a put that knocks out if the currency strengthens a lot and sells calls, often on double the amount, that knock in if it weakens past a barrier. No upfront cost.','<b>TARF</b> (target redemption forward): a leveraged forward that ends once the client’s gains hit a target, while losses keep running.','Korea 2008: the won fell from about 935 to over 1,500 per dollar; the government estimated KIKO losses at about 3.2 trillion won.','A <b>volatility swap</b> pays the difference between realised and strike volatility × a notional per vol point.'],
met:[['pnl','Exporter P&L','alert'],['vol','Realised vol','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:520,h:320,xr:[14800,17200],yr:[-100,1700],nx:6,ny:6,xl:'USD/IDR at expiry',title:'USD call, strike 15,600: vanilla vs up-and-out at 16,400'});
    s.push(P.svg,P.fn(x=>Math.max(0,x-15600),'blue',{w:3}),P.fn(x=>x<16400?Math.max(0,x-15600):0,'orange',{w:3,n:400}),P.line([[16400,-100],[16400,1700]],'red',{w:1.5,cls:'dash'}),g.yt(P,[0,400,800,1200,1600],v=>v),g.xt(P,[14800,15600,16400,17200],v=>F.n(v)));
    s.push(g.T(P.sx(16400)+6,P.sy(1580),'barrier',{c:'red',cls:'b'}));
    s.push(g.panel(630,80,'Barrier options',['vanilla premium: higher','knock-out premium: lower','but protection vanishes','in the biggest moves'],'yellow',{w:210}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:520,h:320,xr:[850,1200],yr:[-500,100],nx:7,ny:6,xl:'won per dollar at expiry',title:'Stylised KIKO for an exporter, per $1 of notional (won)'});
    s.push(P.svg,P.line([[850,0],[1200,0]],'gray',{w:1.2}),g.band(P,KK.KO,KK.KI,'green','protected range'),P.fn(x=>kiko(x,false),'green',{w:3,to:KK.KI,n:300}),P.fn(x=>kiko(x,true),'red',{w:3,from:KK.KI,n:200}),g.yt(P,[-500,-400,-300,-200,-100,0,100],v=>v),g.xt(P,[850,900,950,1050,1200],v=>v));
    s.push(g.T(P.sx(KK.KO),P.sy(-470),'knock-out',{a:'middle',cls:'m'}),g.T(P.sx(KK.KI),P.sy(-470),'knock-in',{a:'middle',cls:'m'}));
    s.push(g.panel(630,70,'The structure',['buy USD put, strike 950','  dies below 900','sell 2× USD calls, strike 950','  live above 1,050','upfront cost: zero'],'red',{w:220}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:460,h:300,xr:[2007.5,2009.25],yr:[800,1600],nx:7,ny:8,xl:'year',title:'Stylised: won per dollar, 2007–09'});
    const pts=[[2007.5,920],[2007.75,915],[2008,935],[2008.25,990],[2008.5,1040],[2008.7,1170],[2008.8,1400],[2008.9,1525],[2009,1260],[2009.2,1550],[2009.25,1380]];
    s.push(P.svg,g.band(P,2007.5,2008.05,'green','KIKO sold'),P.line([[2007.5,KK.KI],[2009.25,KK.KI]],'red',{w:1.5,cls:'dash'}),P.line(pts,'red',{w:3}),g.yt(P,[800,1000,1200,1400,1600],v=>F.n(v)),g.xt(P,[2008,2008.5,2009],v=>v===2008.5?'mid-2008':v));
    s.push(g.table(570,60,[{t:'Korea’s KIKO losses',w:270,a:'l'}],[{c:['won: ~935 (end 2007) → 1,525']},{c:['480 of 519 buyers were SMEs']},{c:['govt estimate: ~3.2T won']},{c:['   (about $2.8 billion)'],b:1,tone:'red'},{c:['courts, regulators: mis-selling']},{c:['TARFs: similar risks today']}],{rh:32}));
  }else{
    const N=100000,Kv=8,Rv=11;
    s.push(g.table(120,70,[{t:'Volatility swap on USD/JPY, 1 year',w:420,a:'l'},{t:'',w:150}],[{c:['notional per vol point','$'+F.n(N)]},{c:['strike volatility',Kv+'%']},{c:['realised volatility over the year',Rv+'%']},{c:['payoff to the vol buyer = (11 − 8) × $100,000','+$'+F.n((Rv-Kv)*N)],b:1,tone:'green'}],{rh:40}));
    s.push(g.panel(120,290,'Why trade vol directly',['no need to delta-hedge options','pure bet on how much FX moves','variance swaps: same idea, squared'],'blue',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Barrier options',short:'Barriers',
  b:'A <b>barrier option</b> switches on or off if spot touches a level during its life. An up-and-out USD call struck at 15,600 with a barrier at 16,400 pays like a normal call until the rupiah weakens past 16,400; then it disappears. Because it pays in fewer scenarios it is much cheaper. But it fails in exactly the big moves an importer most wants to hedge.'},
 {k:'risk',t:'The “zero-cost” KIKO hedge',short:'KIKO',m:{pnl:'unlimited loss'},
  b:'Banks sold exporters a hedge with no upfront premium. The exporter buys a USD put (the right to sell dollars at 950 won) that <b>knocks out</b> if the dollar falls below 900, and pays for it by selling USD calls, often on twice the amount, that <b>knock in</b> if the dollar rises above 1,050. In a calm market it locks a good rate. In a crash the exporter must sell double its dollars far below market: the loss has no limit. <i>Strikes are illustrative.</i>'},
 {k:'history',t:'Korea, 2008',short:'2008',m:{pnl:'≈ 3.2T won'},
  b:'In 2007 most forecasts said the won would keep strengthening, and hundreds of Korean firms, mostly small exporters, bought KIKO contracts. In 2008 the global crisis hit and the won fell from about 935 per dollar at the end of 2007 to about 1,525 by late November. The government estimated losses at about 3.2 trillion won, roughly $2.8 billion; some firms went bankrupt. Courts and regulators later found some banks had failed to explain the risks. Similar leveraged structures, such as <b>TARFs</b>, are still sold today.'},
 {k:'technique',t:'Trading volatility directly',short:'Vol swaps',m:{vol:'11% vs 8%'},
  b:'Professionals who want to bet on how much a currency moves, not which way, can use a <b>volatility swap</b>. The buyer receives (realised vol − strike vol) × a notional per vol point. With $100,000 per point, an 8% strike and 11% realised, the buyer collects $300,000. <b>Variance swaps</b> do the same with squared volatility. Unlike a straddle, there is no need to keep delta-hedging.'}
]});

/* ======================================================= retail FX */
const RF={dep:1000,lev:30};RF.pos=RF.dep*RF.lev;
const rfSim=(()=>{const r=U.rng(11),acc=[];for(let i=0;i<400;i++){let e=RF.dep,dead=0;for(let t=0;t<200&&!dead;t++){e+=RF.pos*.004*U.gauss(r)-RF.pos*.00012;if(e<RF.dep*.5)dead=1}acc.push(dead?-RF.dep*.5:e-RF.dep)}const b=[0,0,0,0,0,0];acc.forEach(v=>{const k=v<=-450?0:v<-250?1:v<0?2:v<250?3:v<500?4:5;b[k]++});return {b,lose:acc.filter(v=>v<0).length/acc.length}})();
ML.add({id:'retail-fx',title:'Retail FX & CFD Brokers',min:10,lvl:'Beginner',
sub:'Phone apps sell currency trading with 30× leverage. Who is on the other side, and why most accounts lose.',
keys:'retail forex CFD broker leverage pip lot margin call stop out A-book B-book market maker broker ESMA leverage limits 30:1 negative balance protection retail clients lose money',
learn:['Pips, lots and leverage','Who takes the other side','The rules','Why most accounts lose'],
cheat:['A standard lot is 100,000 units of the base currency; on EUR/USD one pip (0.0001) is $10 per standard lot.','With 30:1 leverage, $1,000 controls a $30,000 position: a 1% move is 30% of the account.','<b>A-book</b>: broker passes trades to the market and earns spreads or commissions. <b>B-book</b>: broker takes the other side and gains when clients lose.','EU rules since 2018: leverage capped at 30:1 on major pairs, 20:1 on others; positions closed at 50% margin; no negative balances; a risk warning showing the share of accounts that lose.','EU regulators found 74–89% of retail CFD accounts typically lose money.'],
met:[['pos','Position','layers'],['lose','Accounts losing','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(120,60,[{t:'Rini opens a retail FX account',w:400,a:'l'},{t:'',w:150}],[{c:['deposit','$'+F.n(RF.dep)]},{c:['leverage','30 : 1']},{c:['position in EUR/USD','$'+F.n(RF.pos)]},{c:['1 pip (0.0001) on this position','$'+(RF.pos*.0001).toFixed(2)]},{c:['1% move against her','−$'+F.n(RF.pos*.01)],tone:'red'},{c:['= share of her deposit lost',Math.round(RF.pos*.01/RF.dep*100)+'%'],b:1,tone:'red'}],{rh:36}));
    s.push(g.pill(395,348,'standard lot = 100,000 units → $10 a pip on EUR/USD','ink'));
  }else if(si===1){
    s.push(g.actor(150,200,'Retail clients','blue'));s.push(g.box(430,200,180,70,'Broker','gray',{hot:1}));
    s.push(g.box(720,110,230,64,'A-book: to the market','green',{sub:'earns spread / commission'}),g.box(720,300,230,64,'B-book: keeps the trade','red',{sub:'gains when clients lose'}));
    s.push(g.A(185,200,335,200,{c:'blue'}),g.A(520,180,600,125,{c:'green'}),g.A(520,220,600,290,{c:'red'}));
    s.push(g.pill(430,400,'hybrid: winners routed to A-book, the rest kept in-house','yellow'));
  }else if(si===2){
    s.push(g.table(100,60,[{t:'EU retail CFD rules (from Aug 2018)',w:470,a:'l'},{t:'',w:140}],[{c:['max leverage, major currency pairs','30 : 1']},{c:['non-major pairs, gold, major indices','20 : 1']},{c:['commodities, minor indices','10 : 1']},{c:['individual shares','5 : 1']},{c:['crypto','2 : 1']},{c:['close-out when margin falls to','50%']},{c:['negative balance protection','yes'],tone:'green'},{c:['risk warning: % of accounts that lose','required'],b:1,tone:'yellow'}],{rh:32}));
  }else{
    s.push(g.T(80,62,'Simulated: 400 accounts, 30× leverage, after 200 trades (illustrative)',{cls:'b'}));
    s.push(g.bars(100,90,480,260,rfSim.b,{labels:['stopped out','−$450…−250','−$250…0','0…+$250','+$250…500','> +$500'],c:['red','red','red','green','green','green'],fmt:v=>v}));
    s.push(g.panel(620,100,'Why most lose',['spread paid on every trade','30× leverage: normal moves','  trigger stop-outs','a few lucky big winners'],'red',{w:220}),g.pill(730,250,Math.round(rfSim.lose*100)+'% of simulated accounts lose','red'));
    s.push(g.pill(730,290,'EU regulators: 74–89% lose','ink'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Pips, lots and leverage',short:'Leverage',m:{pos:'$'+F.n(RF.pos)},
  b:`Retail FX apps let individuals trade currencies on margin, usually as <b>CFDs</b> (contracts for difference). Rini deposits $${F.n(RF.dep)} and uses 30:1 leverage to control a $${F.n(RF.pos)} EUR/USD position. A <b>pip</b> (0.0001) is worth $${(RF.pos*.0001).toFixed(2)} to her; a standard lot of 100,000 euros is $10 a pip. A 1% move against her wipes out ${Math.round(RF.pos*.01/RF.dep*100)}% of her deposit.`},
 {k:'insight',t:'Who takes the other side',short:'B-book',
  b:'A broker can pass client orders to banks and market makers, the <b>A-book</b>, earning the spread or a commission. Or it can take the other side itself, the <b>B-book</b>, profiting when clients lose. Many brokers run a hybrid: consistently profitable clients are routed to the market, the rest are kept in-house. That is a conflict of interest worth knowing about before you trade.'},
 {k:'technique',t:'The rules',short:'Rules',
  b:'After finding widespread losses, EU regulators restricted retail CFDs from August 2018. Leverage is capped at 30:1 on major currency pairs, 20:1 on other pairs, gold and major indices, and lower for commodities, shares and crypto. Positions must be closed when margin falls to 50% of the requirement, clients can’t lose more than their deposit, and brokers must show the percentage of their accounts that lose money. Rules differ by country, so check who licenses a broker.'},
 {k:'risk',t:'Why most accounts lose',short:'Losses',m:{lose:Math.round(rfSim.lose*100)+'% (sim)'},
  b:`EU regulators found that <b>74–89%</b> of retail CFD accounts typically lose money. The simulation shows why even with no skill difference: every trade pays the spread, and high leverage means ordinary volatility triggers stop-outs before winners can recover. In this run ${Math.round(rfSim.lose*100)}% of accounts lose. <i>The simulation is illustrative.</i>`}
]});

})();
