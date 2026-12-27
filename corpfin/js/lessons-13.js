/* 13 · Hedging FX, Interest-Rate & Commodity Risk. Kopi Kita Corp buys espresso machines from Italy, borrows at floating
   rates and buys green coffee. All market rates are illustrative, not current quotes. $M unless stated. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F,S=CF.S,o=S.o;
const P=v=>F.p(v,1),P0=v=>F.p(v,0),M=v=>F.m(v),M1=v=>F.m(v,1),M2=v=>F.m(v,2),R4=v=>v.toFixed(4),X=v=>F.x(v,1);
/* ---------- FX ---------- */
const EUR=40,SPOT=1.10,RUSD=.045,REUR=.025,T=.5,FWD=SPOT*(1+RUSD*T)/(1+REUR*T),FCOST=EUR*FWD;
const K=1.12,PREM=.025,OPC=EUR*PREM,KC=1.14,KP=1.06;
const unh=s=>EUR*s,fwd=()=>FCOST,opt=s=>EUR*Math.min(s,K)+OPC,col=s=>EUR*Math.min(Math.max(s,KP),KC);
const SR=[.95,1.25];
/* ---------- interest rates ---------- */
const TL=200,SPR=.02,SWR=.038,CAP=.05,CAPP=.006;
const flt=r=>TL*(r+SPR),swp=()=>TL*(SWR+SPR),cap=r=>TL*(Math.min(r,CAP)+SPR)+TL*CAPP;
/* ---------- coffee ---------- */
const LB=20,FUT=2.50,HR=.7,BASIS=.10;
const cof=p=>LB*(p+BASIS),cofH=p=>LB*(p+BASIS)-HR*LB*(p-FUT);
const SCN=[['Coffee falls',1.80,'green'],['Flat',2.50,'gray'],['Frost in Brazil',3.50,'red']];
/* ---------- layered hedging simulation ---------- */
const QN=12,r0=U.rng(7),PATH=[2.5];for(let i=1;i<=QN+4;i++)PATH.push(Math.max(1.4,PATH[i-1]*(1+U.gauss(r0)*.12)));
const LAY=[.8,.6,.4,.2];
/* hedge in place for quarter t: 20% locked in each of the four prior quarters, the last 20% bought at spot */
const layCost=U.range(QN).map(q=>{const t=q+4;return .2*[1,2,3,4].reduce((a,k)=>a+PATH[t-k],0)+.2*PATH[t]});
const spotQ=U.range(QN).map(q=>PATH[q+4]);
const sd=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)};

/* ======================================================= exposures */
ML.add({id:'risk-exposures',title:'Which Risks to Hedge, and Why',min:9,lvl:'Beginner',
sub:'Kopi Kita faces currency, interest-rate and coffee-price risk. Hedging trades away upside for predictability.',
keys:'hedging risk management transaction exposure translation exposure economic exposure interest rate risk commodity risk financial distress why hedge',
learn:['Types of financial risk','Transaction, translation and economic FX exposure','Why companies hedge','What hedging cannot do'],
cheat:['Transaction exposure: a known foreign-currency payment or receipt. Translation: converting foreign subsidiaries’ accounts. Economic: competitiveness shifts with rates.','Companies hedge to protect cash flows, plans, covenants and against financial distress, not to make money.','Shareholders can diversify on their own (Miller–Modigliani), so hedging adds value only through frictions: distress costs, taxes, planning.','A hedge locks in a price: it removes the downside and the upside.'],
met:[['eur','€ payment due','dollar'],['tl','Floating-rate loan','bank'],['cf','Coffee bought a year','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,60,[{t:'Exposure',w:180,a:'l'},{t:'Kopi Kita example',w:340,a:'l'},{t:'Risk',w:220,a:'l'}],[
      {c:['Currency (transaction)',`€${EUR}M for espresso machines, due in 6 months`,'euro rises → costs more']},
      {c:['Currency (translation)','results of a future overseas subsidiary','reported profit swings']},
      {c:['Interest rate',`${M(TL)} floating-rate term loan`,'rates rise → interest up']},
      {c:['Commodity',`${LB}M lb of green coffee a year`,'frost or drought → beans up']},
      {c:['Economic','a rival roasting abroad gets cheaper','lost competitiveness']}],{rh:42}));
  }else if(si===1){
    s.push(g.panel(70,80,'Good reasons to hedge',['avoid financial distress','protect covenants (module 04)','reliable budgets and prices','debt capacity → tax shield','focus on running cafés'],'green',{w:330}),g.panel(450,80,'Bad reasons',['“we think the euro will fall”','  (that is speculation)','to make earnings look smooth','  while hiding risk','hedging what does not exist'],'red',{w:330}));
  }else{
    const Pl=g.plot({x:110,y:60,w:520,h:300,xr:[SR[0],SR[1]],yr:[36,52],nx:6,ny:8,title:`$ cost of the €${EUR}M payment`});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'$ per € in 6 months →',{a:'end',cls:'m'}));
    s.push(Pl.svg,Pl.line([[SR[0],unh(SR[0])],[SR[1],unh(SR[1])]],'red',{w:2.5}),Pl.line([[SR[0],FCOST],[SR[1],FCOST]],'green',{w:2.5}));
    [36,40,44,48,52].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,'$'+v+'M',{a:'end',cls:'m'})));[.95,1.05,1.15,1.25].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,v.toFixed(2),{a:'middle',cls:'m'})));
    s.push(g.T(Pl.sx(1.24),Pl.sy(unh(1.24))+16,'unhedged',{a:'end',cls:'b',c:'red'}),g.T(Pl.sx(1.24),Pl.sy(FCOST)-8,'hedged',{a:'end',cls:'b',c:'green'}),g.panel(660,120,'A hedge',['gives up gains','if the euro falls','to remove losses','if it rises'],'blue',{w:170}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Mapping the exposures',short:'Exposures',m:{eur:'€'+EUR+'M',tl:M(TL),cf:LB+'M lb'},
  b:`Kopi Kita owes an Italian supplier <b>€${EUR}M</b> in six months, pays floating interest on a ${M(TL)} term loan and buys ${LB}M lb of coffee beans a year. Each is a price it does not control. The first step in risk management is listing them and their size.`},
 {k:'tradeoff',t:'Why hedge at all?',short:'Why',
  b:'Investors can diversify currency or coffee risk themselves, so hedging adds value only through real frictions: avoiding a cash crunch or covenant breach, pricing the menu with confidence, carrying more debt. Hedging is insurance, not a profit centre; a treasury that “bets” on currencies is speculating.'},
 {k:'insight',t:'What a hedge does',short:'Payoff',
  b:'Unhedged, the dollar cost of the machines moves one-for-one with the exchange rate. A hedge flattens the line: the cost is known today, whatever happens. The price is giving up the gain if the euro falls.'}
]});

/* ======================================================= FX forward */
ML.add({id:'fx-forward',title:'Currency Forwards & Interest-Rate Parity',min:10,lvl:'Intermediate',
sub:'Lock today the exchange rate for a future payment. The forward rate comes from the two countries’ interest rates.',
keys:'fx forward contract covered interest rate parity forward points spot rate hedge transaction exposure euro dollar',
learn:['How a forward contract works','Pricing: covered interest-rate parity','Hedged vs unhedged outcomes','Costs and limits of forwards'],
cheat:['Forward: agree today to exchange a fixed amount at a fixed rate on a future date. No upfront payment.','Covered interest parity: F = S × (1 + r_domestic × t) ÷ (1 + r_foreign × t).','The higher-interest currency trades at a forward discount, not because the market predicts it will fall.','Forwards are binding: if the payment is cancelled, the contract still has to be settled.'],
met:[['sp','Spot $/€','globe'],['fw','6-month forward','clock'],['co','Locked cost','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(160,200,190,70,'Kopi Kita','blue',{sub:'needs €40M in 6 months'}),g.box(700,200,190,70,'Bank','gray',{sub:'forward counterparty'}));
    s.push(g.A(258,185,602,185,{c:'blue',l:`pays $${F.n(FCOST,2)}M in 6 months`,lt:'blue'}),g.A(602,225,258,225,{c:'green',l:'delivers €40M in 6 months',lt:'green'}));
    s.push(g.T(430,320,'Agreed today, settled later. No money changes hands today.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.box(150,150,200,70,'Spot','gray',{sub:SPOT.toFixed(4)+' $/€'}),g.box(430,150,240,70,'× (1 + 4.5% × ½)','blue',{sub:'dollar interest'}),g.box(720,150,220,70,'÷ (1 + 2.5% × ½)','orange',{sub:'euro interest'}));
    s.push(g.box(430,300,260,70,'Forward rate','green',{sub:R4(FWD)+' $/€',hot:1}),g.A(430,190,430,262,{c:'green'}));
    s.push(g.T(430,410,'If the forward were cheaper, you could borrow dollars, buy euros, deposit them and lock a riskless profit.',{a:'middle',cls:'m'}));
  }else{
    const Pl=g.plot({x:110,y:60,w:560,h:300,xr:[SR[0],SR[1]],yr:[36,52],nx:6,ny:8,title:'$ cost of the €40M payment'});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'$ per € in 6 months →',{a:'end',cls:'m'}));
    s.push(Pl.svg,Pl.line([[SR[0],unh(SR[0])],[SR[1],unh(SR[1])]],'red',{w:2.5}),Pl.line([[SR[0],FCOST],[SR[1],FCOST]],'green',{w:2.5}),Pl.line([[FWD,36],[FWD,52]],'gray',{cls:'dash'}));
    [36,40,44,48,52].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,'$'+v+'M',{a:'end',cls:'m'})));[.95,1.05,1.15,1.25].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,v.toFixed(2),{a:'middle',cls:'m'})));
    s.push(g.T(Pl.sx(1.24),Pl.sy(unh(1.24))+16,'unhedged',{a:'end',cls:'b',c:'red'}),g.T(Pl.sx(.96),Pl.sy(FCOST)-8,`forward: $${F.n(FCOST,2)}M`,{cls:'b',c:'green'}),g.poly([[Pl.sx(FWD),Pl.sy(FCOST)],[Pl.sx(1.25),Pl.sy(FCOST)],[Pl.sx(1.25),Pl.sy(unh(1.25))]],'green',.15),g.poly([[Pl.sx(.95),Pl.sy(unh(.95))],[Pl.sx(.95),Pl.sy(FCOST)],[Pl.sx(FWD),Pl.sy(FCOST)]],'red',.12));
    s.push(g.panel(690,90,'Shaded areas',['green: losses','  avoided','red: gains','  given up'],'blue',{w:150}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'The forward contract',short:'Forward',m:{sp:SPOT.toFixed(4),fw:R4(FWD),co:'$'+F.n(FCOST,2)+'M'},
  b:`Kopi Kita agrees with its bank today to buy €${EUR}M in six months at a fixed rate. The cost is known now: <b>$${F.n(FCOST,2)}M</b>. Nothing is paid upfront; the bank simply needs to trust Kopi Kita to settle.`},
 {k:'math',t:'Where the forward rate comes from',short:'Parity',
  b:`The bank can create the euros itself: borrow dollars at ${P(RUSD)}, convert at spot ${SPOT.toFixed(2)} and deposit euros at ${P(REUR)}. That fixes the forward at <b>${R4(FWD)}</b> (<b>covered interest-rate parity</b>). The euro is dearer forward only because its interest rate is lower, not because anyone forecasts it.`},
 {k:'tradeoff',t:'Locked in, both ways',short:'Outcome',
  b:'If the euro climbs to 1.20, the forward saves Kopi Kita almost $3.6M. If it drops to 1.00, Kopi Kita still pays the forward rate and misses a $4.4M saving. Forwards suit certain payments; if the order might be cancelled, an option fits better.'}
]});

/* ======================================================= options & collars */
ML.add({id:'fx-options',title:'Currency Options & Zero-Cost Collars',min:10,lvl:'Intermediate',
sub:'Pay a premium for protection that still lets you benefit if the rate moves your way. A collar trades upside for a zero premium.',
keys:'fx option call option premium strike protection upside collar zero cost collar cap floor hedge comparison',
learn:['Buying a currency call option','Premium vs protection','Comparing forward, option and unhedged','Zero-cost collars'],
cheat:['A call on € gives the right, not the obligation, to buy € at the strike rate.','Cost with a call = € amount × min(spot, strike) + premium.','Options suit uncertain exposures (a bid that may not be won).','Collar: buy a call and sell a put so the premiums offset; the cost stays inside a band.'],
met:[['k','Call strike','target'],['pr','Premium','dollar'],['band','Collar band','scale']],
draw(si,g){
  const s=[];
  const Pl=g.plot({x:110,y:60,w:540,h:300,xr:[SR[0],SR[1]],yr:[36,52],nx:6,ny:8,title:'$ cost of the €40M payment'});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'$ per € in 6 months →',{a:'end',cls:'m'}));
  s.push(Pl.svg);[36,40,44,48,52].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,'$'+v+'M',{a:'end',cls:'m'})));[.95,1.05,1.15,1.25].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,v.toFixed(2),{a:'middle',cls:'m'})));
  s.push(Pl.line([[SR[0],unh(SR[0])],[SR[1],unh(SR[1])]],'red',{w:si===0?2.5:1.5,op:si===0?1:.5}));
  const lab=[];
  if(si>=0)s.push(Pl.fn(opt,'blue',{w:2.5})),lab.push(['call option','blue',opt(1.25)]);
  if(si>=1)s.push(Pl.line([[SR[0],FCOST],[SR[1],FCOST]],'green',{w:2,op:.8})),lab.push(['forward','green',FCOST]);
  if(si>=2)s.push(Pl.fn(col,'purple',{w:2.5})),lab.push(['collar','purple',col(1.25)]);
  lab.push(['unhedged','red',unh(1.25)]);
  let ly=-1e9;lab.sort((a,b)=>b[2]-a[2]).forEach(([l,c,v])=>{ly=Math.max(Pl.sy(v)+4,ly+14);s.push(g.T(Pl.sx(1.25)+8,ly,l,{cls:'b',c}))});
  if(si===0)s.push(g.panel(700,300,'Call on €',[`strike ${K.toFixed(2)}`,`premium ${M1(OPC)}`],'blue',{w:150}));
  if(si===2)s.push(g.panel(700,300,'Collar',[`buy call ${KC.toFixed(2)}`,`sell put ${KP.toFixed(2)}`,'premium ≈ 0'],'purple',{w:150}));
  return s.join('');
},
steps:[
 {k:'technique',t:'Insurance with upside',short:'Option',m:{k:K.toFixed(2),pr:M1(OPC)},
  b:`A <b>call option</b> on euros at a strike of ${K.toFixed(2)} costs about ${M1(OPC)} upfront. If the euro rises above ${K.toFixed(2)}, Kopi Kita buys at the strike; if it falls, it lets the option lapse and buys cheaply in the market. The cost line is capped above but still falls on the left.`},
 {k:'tradeoff',t:'Forward or option?',short:'Compare',
  b:'The forward is cheapest when the euro rises a little; the option wins when the euro falls; unhedged wins only when it falls a lot. Options suit payments that may never happen, like a contract Kopi Kita is still bidding for.'},
 {k:'solution',t:'The zero-cost collar',short:'Collar',m:{band:`${KP.toFixed(2)}–${KC.toFixed(2)}`},
  b:`To avoid paying a premium, Kopi Kita buys a call at ${KC.toFixed(2)} and pays for it by <b>selling</b> a put at ${KP.toFixed(2)}. Its cost now stays between $${F.n(col(.95),1)}M and $${F.n(col(1.25),1)}M: protection above, a floor on the benefit below.`}
]});

/* ======================================================= interest-rate swap */
ML.add({id:'interest-rate-swap',title:'Interest-Rate Swaps & Caps',min:10,lvl:'Intermediate',
sub:'Turn floating-rate debt into fixed with a swap, or buy a cap that limits how high the rate can go.',
keys:'interest rate swap pay fixed receive floating sofr term loan cap floor notional hedge floating rate debt',
learn:['How a pay-fixed swap works','All-in fixed cost of debt','Swap vs cap','Why lenders often require hedging'],
cheat:['Swap: exchange floating-rate payments for fixed-rate payments on a notional amount; only the net difference is paid.','Floating loan (SOFR + spread) + pay-fixed swap = fixed all-in rate (swap rate + spread).','Cap: an option that pays when the floating rate exceeds the cap level; costs an upfront premium.','LBO lenders often require 50–75% of floating debt to be hedged.'],
met:[['sw','Swap rate','lock'],['ai','All-in fixed rate','dollar'],['fi','Fixed interest a year','bank']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(130,220,170,70,'Lenders','orange'),g.box(430,220,190,70,'Kopi Kita','blue',{hot:1}),g.box(730,220,170,70,'Swap bank','gray'));
    s.push(g.A(338,220,218,220,{c:'orange',l:'SOFR + 2%',lt:'orange'}),g.A(528,200,642,200,{c:'blue',l:`fixed ${P(SWR)}`,lt:'blue'}),g.A(642,245,528,245,{c:'green',l:'SOFR',lt:'green'}));
    s.push(g.T(430,340,`Net: SOFR + 2% − SOFR + ${P(SWR)} = ${P(SWR+SPR)} fixed`,{a:'middle',cls:'b'}),g.T(430,362,`on a ${M(TL)} notional; only the net difference is paid each quarter`,{a:'middle',cls:'m'}));
  }else{
    const Pl=g.plot({x:110,y:60,w:520,h:300,xr:[.01,.07],yr:[4,20],nx:6,ny:8,title:'interest a year on the $200M loan ($M)'});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'SOFR →',{a:'end',cls:'m'}));
    s.push(Pl.svg,Pl.fn(flt,'red',{w:2.5}),Pl.line([[.01,swp()],[.07,swp()]],'green',{w:2.5}));
    [4,8,12,16,20].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,F.n(v),{a:'end',cls:'m'})));[.01,.03,.05,.07].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,P0(v),{a:'middle',cls:'m'})));
    s.push(g.T(Pl.sx(.07)+8,Pl.sy(flt(.07))+4,'floating',{cls:'b',c:'red'}),g.T(Pl.sx(.07)+8,Pl.sy(swp())+4,'swapped',{cls:'b',c:'green'}));
    if(si===2)s.push(Pl.fn(cap,'purple',{w:2.5}),g.T(Pl.sx(.07)+8,Pl.sy(cap(.07))-8,'capped',{cls:'b',c:'purple'}),g.panel(700,250,'5% cap',[`premium ${P(CAPP)}/yr`,'pays above 5%'],'purple',{w:140}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'Swapping floating for fixed',short:'Swap',m:{sw:P(SWR),ai:P(SWR+SPR)},
  b:`Kopi Kita pays SOFR + 2% on a ${M(TL)} term loan. In a <b>pay-fixed swap</b> it pays a bank ${P(SWR)} fixed and receives SOFR. The SOFR legs cancel, leaving an all-in fixed cost of <b>${P(SWR+SPR)}</b>.`},
 {k:'insight',t:'Interest cost becomes a flat line',short:'Effect',m:{fi:M1(swp())},
  b:`Unhedged, interest rises ${M(TL*.01)} for every 1% move in SOFR. Swapped, it is <b>${M1(swp())}</b> a year whatever happens. If rates fall, Kopi Kita pays more than it would have, which is the price of certainty.`},
 {k:'tradeoff',t:'Caps: protection with a premium',short:'Cap',
  b:`A <b>cap</b> at 5% costs about ${P(CAPP)} a year upfront and pays out only if SOFR goes above 5%. Kopi Kita keeps the benefit of low rates and is protected from extreme ones. Buyout lenders often require 50–75% of floating debt to be swapped or capped.`}
]});

/* ======================================================= coffee futures */
ML.add({id:'commodity-hedge',title:'Hedging Coffee with Futures',min:10,lvl:'Intermediate',
sub:'Buy coffee futures so gains offset higher bean prices. Basis risk and margin calls are the catch.',
keys:'commodity hedging futures contract coffee arabica hedge ratio basis risk margin call mark to market liquidity',
learn:['Long futures hedge for a buyer','Hedge ratio','Basis risk','Margin calls and liquidity'],
cheat:['A buyer hedges with long futures: if prices rise, futures gains offset dearer beans.','Hedge ratio = share of expected volume hedged; rarely 100% because volumes are uncertain.','Basis = local price − futures price; it moves, so hedges are imperfect.','Futures are marked to market daily: a falling price triggers cash margin calls even though the hedge is working.'],
met:[['hr','Hedge ratio','pie'],['fu','Futures price','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(60,60,[{t:'Coffee price ($/lb)',w:200,a:'l'},...SCN.map(x=>({t:x[0],w:160}))],[
      {c:['Exchange price',...SCN.map(x=>'$'+x[1].toFixed(2))]},
      {c:['Bean cost (unhedged)',...SCN.map(x=>M1(cof(x[1])))]},
      {c:[`Futures gain/loss (${P0(HR)})`,...SCN.map(x=>F.m(HR*LB*(x[1]-FUT),1))],cc:[null,...SCN.map(x=>x[1]>FUT?'green':x[1]<FUT?'red':null)]},
      {c:['Net cost (hedged)',...SCN.map(x=>M1(cofH(x[1])))],b:1,top:1,tone:'green'}],{rh:40}));
    s.push(g.T(60,290,`${LB}M lb a year, futures bought at $${FUT.toFixed(2)}/lb, plus $${BASIS.toFixed(2)} for quality and freight.`,{cls:'m'}));
  }else if(si===1){
    const Pl=g.plot({x:110,y:60,w:540,h:300,xr:[1.5,4],yr:[30,90],nx:5,ny:6,title:'net coffee cost ($M)'});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'exchange price at purchase ($/lb) →',{a:'end',cls:'m'}));
    s.push(Pl.svg,Pl.fn(cof,'red',{w:2.5}),Pl.fn(cofH,'green',{w:2.5}),Pl.fn(p=>LB*(FUT+BASIS),'gray',{cls:'dash'}));
    [30,50,70,90].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,F.n(v),{a:'end',cls:'m'})));[1.5,2.5,3.5].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,'$'+v.toFixed(2),{a:'middle',cls:'m'})));
    s.push(g.T(Pl.sx(4)+8,Pl.sy(cof(4))+4,'unhedged',{cls:'b',c:'red'}),g.T(Pl.sx(4)+8,Pl.sy(cofH(4))+4,`${P0(HR)} hedged`,{cls:'b',c:'green'}),g.T(Pl.sx(4)+8,Pl.sy(LB*(FUT+BASIS))+4,'100%',{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Basis risk',['futures track exchange-grade','arabica; Kopi Kita buys','specific origins. The gap','(basis) moves on its own,','so the hedge is never exact'],'orange',{w:330}),g.panel(450,80,'Margin calls',['futures are settled daily','if coffee falls $0.50/lb,','Kopi Kita posts $7M cash','now, while savings on beans','come months later'],'red',{w:330}));
    s.push(g.T(430,320,'A hedge can be right and still cause a cash crunch: size it to the liquidity you have.',{a:'middle',cls:'b'}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'A buyer’s hedge',short:'Long futures',m:{hr:P0(HR),fu:'$'+FUT.toFixed(2)+'/lb'},
  b:`Kopi Kita buys coffee futures covering ${P0(HR)} of the next year’s ${LB}M lb at $${FUT.toFixed(2)}/lb. If a frost sends coffee to $3.50, beans cost ${M(cof(3.5)-cof(FUT))} more but futures pay ${M(HR*LB)}. If coffee falls, the futures lose and the beans get cheaper.`},
 {k:'insight',t:'Why not hedge 100%?',short:'Hedge ratio',
  b:'Hedging 100% would flatten the cost completely, but volumes are uncertain: if sales disappoint, Kopi Kita would hold futures on coffee it does not need. A 70% ratio removes most of the risk while leaving room for error.'},
 {k:'problem',t:'Basis risk and margin calls',short:'Catches',
  b:'Futures track a standard grade, not Kopi Kita’s exact beans, so some risk (the <b>basis</b>) remains. And futures are settled in cash every day: falling prices trigger margin calls long before the cheaper beans arrive. Companies have failed with hedges that were economically right but drained their cash.'}
]});

/* ======================================================= policy */
ML.add({id:'hedge-policy',title:'Hedging Policy: Layering & Hedge Accounting',min:10,lvl:'Advanced',
sub:'Hedge future periods in layers so costs move smoothly; use hedge accounting so profits are not distorted.',
keys:'hedging policy layered hedging rolling hedge program hedge accounting ifrs 9 asc 815 cash flow hedge counterparty risk collateral',
learn:['Layered (rolling) hedging','How layering smooths cost','Hedge accounting basics','A good hedging policy'],
cheat:['Layering: hedge e.g. 80% of next quarter, 60% of the one after, 40%, 20%, topping up each quarter.','Result: the cost moves like an average of past prices, slower than spot, so prices can adjust in time.','Hedge accounting (IFRS 9, ASC 815): gains and losses on qualifying hedges wait in equity until the hedged item hits profit.','Policy: what to hedge, ratios, instruments allowed, counterparties, limits, who approves; never speculate.'],
met:[['vs','Cost volatility (spot)','alert'],['vl','Cost volatility (layered)','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(60,50,'Hedge ladder seen from today: share of each future quarter already locked',{cls:'b'}));
    s.push(g.bars(100,80,480,280,LAY,{labels:['Q+1','Q+2','Q+3','Q+4'],c:['blue','blue','blue','blue'],fmt:v=>P0(v),gap:40,max:1}));
    s.push(g.panel(620,90,'Each quarter',['add 20% to every','future quarter','→ each is hedged','  over a full year','  at four prices'],'blue',{w:200}));
  }else if(si===1){
    const Pl=g.plot({x:90,y:60,w:560,h:300,xr:[0,QN-1],yr:[1.4,4],nx:11,ny:5,title:'coffee cost ($/lb)'});s.push(g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'quarter →',{a:'end',cls:'m'}));
    s.push(Pl.svg,Pl.line(spotQ.map((v,i)=>[i,v]),'red',{w:2.5}),Pl.line(layCost.map((v,i)=>[i,v]),'green',{w:3}));
    [1.5,2.5,3.5].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,'$'+v.toFixed(2),{a:'end',cls:'m'})));
    s.push(g.T(Pl.sx(QN-1)+8,Pl.sy(spotQ[QN-1])+4,'spot',{cls:'b',c:'red'}),g.T(Pl.sx(QN-1)+8,Pl.sy(layCost[QN-1])+4,'layered',{cls:'b',c:'green'}));
    s.push(g.T(90,400,'Simulated coffee prices. The layered cost averages the prices locked over the previous year.',{cls:'m'}));
  }else{
    s.push(g.table(60,60,[{t:'',w:240,a:'l'},{t:'Without hedge accounting',w:250,a:'l'},{t:'With (cash flow hedge)',w:250,a:'l'}],[{c:['Q1: coffee futures rise $5M','+$5M in profit now','+$5M parked in equity']},{c:['Q3: dearer beans used','−$5M in cost of sales','−$5M cost, +$5M released']},{c:['Profit pattern','swings, timing mismatch','matches the economics']},{c:['Needs','—','documentation, effectiveness test']}],{rh:42}));
    s.push(g.panel(60,300,'A hedging policy says',['what exposures, which instruments','min/max hedge ratios, horizon','approved banks, limits, collateral','reporting to the board; no speculation'],'green',{w:380}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'Hedge in layers',short:'Ladder',
  b:'Rather than hedging a whole year at once (and betting on that day’s price), Kopi Kita hedges a little more of each future quarter every quarter. Next quarter is 80% hedged, the one after 60%, then 40% and 20%.'},
 {k:'insight',t:'Smoother costs, time to adjust',short:'Smoothing',m:{vs:'$'+sd(spotQ).toFixed(2)+'/lb',vl:'$'+sd(layCost).toFixed(2)+'/lb'},
  b:`Layering turns the cost into a moving average of past prices. In this simulation the quarter-to-quarter swings fall from $${sd(spotQ).toFixed(2)} to $${sd(layCost).toFixed(2)} a pound. Kopi Kita still pays more if coffee stays high, but slowly, giving it time to adjust menu prices.`},
 {k:'recap',t:'Hedge accounting and policy',short:'Accounting',
  b:'Under <b>hedge accounting</b> (IFRS 9, US ASC 815) gains on a qualifying hedge wait in equity until the hedged cost hits profit, so earnings reflect the economics. A written policy sets what may be hedged, with which instruments and banks, within what limits, and rules out speculation.'}
]});
})();
