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

})();
