/* 03 · Futures, Commodities & Fixed Income */
(function(){const U=ML.U,E=ML.MK,F=E.F;

/* ======================================================= futures */
const SETTLE=[4.00,4.06,3.98,3.91,3.95,4.12];
ML.add({id:'futures',title:'Futures Contracts',min:10,lvl:'Beginner',
sub:'A standardized promise to buy or sell later at a price fixed today, guaranteed by a clearinghouse and settled daily.',
keys:'futures contract forward hedging speculation clearinghouse standardized contract specification mark to market daily settlement delivery',
learn:['Locking in a price today for later','Linear payoff for long and short','Standardization and the clearinghouse','Daily mark-to-market'],
cheat:['A <b>futures contract</b> obliges the buyer (long) to buy and the seller (short) to sell a set quantity at a set price on a future date.','Unlike options, both sides are obligated: payoff is linear, gains for one side are losses for the other.','Exchange-traded and <b>standardized</b> (size, quality, dates); a <b>clearinghouse</b> stands between buyer and seller.','Positions are <b>marked to market daily</b>: gains and losses move through margin accounts every day.'],
met:[['f','Futures price','trend'],['pnl','Daily P&L','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(150,180,'Pak Budi','green',{sub:'coffee farmer'}),g.actor(710,180,'Kopi Nusa','orange',{sub:'roaster'}));
    s.push(g.box(430,180,280,90,'Coffee futures, June','yellow',{hot:1,sub:'10,000 kg @ $4.00/kg'}));
    s.push(g.A(185,180,285,180,{c:'green',l:'SELLS (short)',lt:'green',ly:-14}),g.A(675,180,575,180,{c:'orange',l:'BUYS (long)',lt:'orange',ly:-14}));
    s.push(g.panel(110,290,'Budi’s worry',['coffee prices fall','before harvest'],'green',{w:220}),g.panel(530,290,'Kopi Nusa’s worry',['coffee prices rise','before it needs beans'],'orange',{w:240}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[3,5],yr:[-10000,10000],nx:8,ny:4,xl:'coffee price in June ($/kg)',title:'P&L on one contract (10,000 kg) agreed at $4.00'});
    s.push(P.svg,P.line([[3,0],[5,0]],'gray',{cls:'dash thin'}),P.line([[3,-10000],[5,10000]],'orange',{w:3}),P.line([[3,10000],[5,-10000]],'green',{w:3}),g.yt(P,[-10000,-5000,0,5000,10000],v=>F.sd(v,0)),g.xt(P,[3,3.5,4,4.5,5],v=>'$'+v.toFixed(2)));
    s.push(g.pill(P.sx(4.75),P.sy(7500)-16,'long (Kopi Nusa)','orange'),g.pill(P.sx(4.75),P.sy(-7500)+18,'short (Budi)','green'),g.pill(P.sx(4),P.sy(0)+22,'zero-sum: one side’s gain = other’s loss','yellow'));
  }else if(si===2){
    s.push(g.table(70,60,[{t:'NSX Coffee (KC) contract',w:220,a:'l'},{t:'',w:170}],[{c:['Size','10,000 kg']},{c:['Quality','Grade A arabica']},{c:['Tick','$0.0005/kg = $5']},{c:['Months','Mar, Jun, Sep, Dec']},{c:['Settlement','physical delivery']}],{rh:30}));
    s.push(g.box(640,110,180,60,'Buyer','orange',{flat:1}),g.box(640,330,180,60,'Seller','green',{flat:1}),g.box(640,220,220,70,'Clearinghouse','purple',{hot:1,sub:'buyer to every seller'}));
    s.push(g.A(640,140,640,183,{c:'purple'}),g.A(640,300,640,257,{c:'purple'}));
    s.push(g.panel(70,280,'Why standardize?',['every contract is identical','so anyone can trade with anyone','and close out before delivery'],'yellow',{w:390}));
  }else{
    let cum=0;const rows=SETTLE.map((p,i)=>{const d=i?(p-SETTLE[i-1])*10000:0;cum+=d;return {c:['Day '+i,'$'+p.toFixed(2),i?F.sd(d,0):'—',F.sd(cum,0)],cc:[null,null,d>0?'green':d<0?'red':null,cum>=0?'green':'red'],hi:i===SETTLE.length-1}});
    s.push(g.table(110,60,[{t:'Kopi Nusa (long 1 contract)',w:250,a:'l'},{t:'Settle',w:110},{t:'Variation margin',w:170},{t:'Cumulative',w:120}],rows,{rh:36}));
    s.push(g.panel(110,330,'Cash moves every day',['losses are paid in before the next open','no one can build up a large unpaid debt'],'purple',{w:400}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Fix the price today',short:'The deal',m:{f:'$4.00/kg'},
  b:'Pak Budi grows coffee and fears prices will fall before his June harvest. Kopi Nusa roasts coffee and fears prices will rise. A <b>futures contract</b> lets them agree today on $4.00/kg for June. Budi is <b>short</b> (will sell), Kopi Nusa is <b>long</b> (will buy). Both are now hedged.'},
 {k:'math',t:'A straight-line payoff',short:'Payoff',
  b:'If coffee is $4.50 in June, the long gains $0.50 × 10,000 = $5,000 and the short loses the same. Unlike an option there is no premium and no kink: both sides are obligated. For hedgers that is the point: Budi gives up the upside in exchange for certainty.',
  ch:['+ Hedgers lock in prices','+ Speculators take the other side for profit','! Every dollar won is a dollar lost by someone']},
 {k:'technique',t:'Standardized and cleared',short:'Exchange',
  b:'Exchange futures are <b>standardized</b>: same size, quality and dates, so they are interchangeable and liquid. A <b>clearinghouse</b> becomes the buyer to every seller and the seller to every buyer, so neither side has to trust the other. Most positions are closed before delivery.'},
 {k:'math',t:'Marked to market daily',short:'Daily settle',m:{pnl:'+$1,200 total'},
  b:'Every evening the exchange sets a settlement price and moves cash between accounts: winners are credited, losers debited (<b>variation margin</b>). Losses never pile up unpaid. That daily cash flow is why futures need margin, next lesson.'}
]});

/* ======================================================= margin & leverage */
const MP=[4.00,3.96,3.88,3.80,3.74,3.66,3.70];
ML.add({id:'margin-leverage',title:'Margin & Leverage',min:9,lvl:'Beginner',
sub:'A small deposit controls a large position. Gains and losses are magnified, and margin calls enforce discipline.',
keys:'margin initial margin maintenance margin margin call leverage notional value liquidation collateral Reg T',
learn:['Notional value vs margin','How leverage magnifies returns','Maintenance margin and the margin call','Liquidation'],
cheat:['<b>Margin</b> is collateral posted with the broker/clearinghouse to cover possible losses; it is not a down payment.','<b>Leverage</b> = notional value ÷ margin. 10× leverage turns a 1% price move into a 10% gain or loss on capital.','If equity falls below <b>maintenance margin</b>, a <b>margin call</b> demands top-up back to initial margin.','Fail to meet it and the position is <b>liquidated</b>, often at the worst moment.'],
met:[['not','Notional','scale'],['mg','Margin','lock'],['lev','Leverage','bolt']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(170,70,140,330,[['Margin $4,000',4000,'purple'],['Controlled with no cash',36000,'gray']],{fmt:v=>F.d(v,0),title:'1 coffee contract: $40,000 notional'}));
    s.push(g.panel(470,100,'Leverage',['notional  10,000 kg × $4 = $40,000','initial margin           $4,000','= 10× leverage'],'purple',{w:330}));
    s.push(g.panel(470,250,'Margin is a good-faith deposit',['you still owe every dollar of loss','it just has to be posted up front'],'yellow',{w:330}));
  }else if(si===1){
    s.push(g.T(430,40,'Coffee moves 5%. Return on the $4,000 posted:',{a:'middle',cls:'b'}));
    s.push(g.bars(130,90,600,260,[.05,.5,-.05,-.5].map(Math.abs),{labels:['unlevered +5%','10× +5% move','unlevered −5%','10× −5% move'],c:['green','green','red','red'],fmt:false,gap:40}));
    [['+5%',0],['+50%',1],['−5%',2],['−50%',3]].forEach(([t,i])=>{const bw=(600-120)/4,x=130+i*(bw+40)+bw/2;s.push(g.T(x,i%2?80:312,t,{a:'middle',cls:'b'}))});
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,6],yr:[0,5000],nx:6,ny:5,xl:'trading days',title:'Account equity, long 1 contract from $4.00'});
    const eq=MP.map((p,i)=>[i,4000+(p-4)*10000]);
    s.push(P.svg,P.line([[0,3000],[6,3000]],'red',{cls:'dash',w:2}),P.line([[0,4000],[6,4000]],'purple',{cls:'dot',w:1.6}),P.line(eq.slice(0,si===2?4:7),'blue',{w:3}),g.yt(P,[0,1000,2000,3000,4000,5000],v=>F.d(v,0)),g.T(P.x+P.w-6,P.sy(3000)-5,'maintenance $3,000',{a:'end',cls:'m'}),g.T(P.x+P.w-6,P.sy(4000)-5,'initial $4,000',{a:'end',cls:'m'}));
    if(si===2){s.push(g.C(P.sx(3),P.sy(2000),7,'red',{cls:'big'}),g.panel(560,90,'Margin call, day 3',['coffee $3.80: equity $2,000','below $3,000 maintenance','→ deposit $2,000 by tomorrow','  (back to initial $4,000)'],'red',{w:260}))}
    else{s.push(g.panel(560,90,'No cash arrived',['broker closes the position','at $3.74 on day 4','loss locked in: −$2,600','= 65% of the margin'],'red',{w:260}),g.T(P.sx(5),P.sy(2600),'too late: price recovers',{a:'middle',cls:'m'}))}
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Notional vs margin',short:'Notional',m:{not:'$40,000',mg:'$4,000',lev:'10×'},
  b:'One coffee contract controls 10,000 kg, about <b>$40,000</b> of coffee. The exchange only asks for <b>$4,000</b> of initial margin. That is 10× leverage. Margin is not a down payment on the coffee: it is collateral against the daily losses you might owe.'},
 {k:'math',t:'Leverage cuts both ways',short:'Magnifies',m:{lev:'±5% → ±50%'},
  b:'A 5% move in coffee is a $2,000 gain or loss on the contract, which is <b>50%</b> of the $4,000 posted. Leverage turns small price moves into big returns on capital in both directions.'},
 {k:'risk',t:'The margin call',short:'Margin call',
  b:'Every day losses come out of the account. The exchange sets a <b>maintenance margin</b> ($3,000). When coffee drops to $3.80, equity is $2,000: below the line, so the broker issues a <b>margin call</b> to top back up to $4,000. Stocks work the same way (in the US, Reg T lets you borrow up to 50% to buy shares).'},
 {k:'tradeoff',t:'Liquidation',short:'Liquidation',
  b:'If the cash does not arrive, the broker closes the position at whatever the market pays. The loss is locked in, and when many leveraged traders are liquidated at once, their forced selling pushes prices further: a liquidation cascade (see perps, lesson 4.2).'}
]});

/* ======================================================= contango & backwardation */
const MO=[0,1,2,3,4,5,6,7,8,9,10,11,12],MN=['spot','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
ML.add({id:'contango',title:'Contango & Backwardation',min:10,lvl:'Intermediate',
sub:'The shape of the futures curve: higher for later months when storage costs dominate, lower when the commodity is scarce now.',
keys:'contango backwardation forward curve futures curve cost of carry storage convenience yield roll yield oil 2020',
learn:['Reading the futures curve','Contango and the cost of carry','Backwardation and convenience yield','Roll yield for long-only funds'],
cheat:['The <b>forward curve</b> plots futures prices against delivery date.','<b>Contango</b>: later futures above spot. Driven by carry: F ≈ S × e^{(r + storage − convenience)·T}.','<b>Backwardation</b>: later futures below spot, when holding the physical good now is valuable (shortage).','Rolling long futures in contango loses money even if spot is flat (<b>negative roll yield</b>); backwardation pays.'],
met:[['sh','Curve','trend'],['carry','Carry','percent']],
draw(si,g){
  const s=[];const P=g.plot({x:80,y:50,w:si===3?440:640,h:330,xr:si===3?[0,12]:[0,12],yr:si===3?[60,105]:[60,90],nx:12,ny:si===3?9:6,xl:si===3?'months held':'delivery month',title:si===3?'Spot flat at $75 vs a fund rolling long futures':'Oil futures curve ($/barrel)'});
  s.push(P.svg);
  const curve=(r,c,y)=>MO.map(m=>[m,E.fwd(75,r,c,y,m/12)]);
  if(si<=1){s.push(P.line(curve(.04,.08,0),'orange',{w:3}),...MO.map(m=>g.C(P.sx(m),P.sy(E.fwd(75,.04,.08,0,m/12)),4,'orange')),g.yt(P,[60,70,80,90],v=>'$'+v),g.xt(P,MO,m=>MN[m]));
    if(si===1)s.push(g.panel(110,80,'Cost of carry, per year',['financing (interest)  4%','storage + insurance   8%','convenience yield     0%','→ futures ≈ spot × e^(12% × T)'],'yellow',{w:300}));}
  else if(si===2){s.push(P.line(curve(.04,.02,.22),'blue',{w:3}),P.line(curve(.04,.08,0),'orange',{w:1.6,cls:'dash'}),...MO.map(m=>g.C(P.sx(m),P.sy(E.fwd(75,.04,.02,.22,m/12)),4,'blue')),g.yt(P,[60,70,80,90],v=>'$'+v),g.xt(P,MO,m=>MN[m]),g.pill(P.sx(10),P.sy(E.fwd(75,.04,.02,.22,10/12))+18,'backwardation','blue'),g.pill(P.sx(10),P.sy(E.fwd(75,.04,.08,0,10/12))-16,'contango','orange'))}
  else{let v=100;const fund=[[0,100]];for(let m=1;m<=12;m++){v*=75/E.fwd(75,.04,.08,0,1/12);fund.push([m,v])}
    s.push(P.line([[0,100],[12,100]],'gray',{w:2,cls:'dash'}),P.line(fund,'red',{w:3}),g.yt(P,[60,75,90,105],v=>v),g.xt(P,[0,3,6,9,12]),g.pill(P.sx(10),P.sy(fund[10][1])+18,'fund: '+F.pp(fund[12][1]/100-1,0),'red'),g.pill(P.sx(10),P.sy(100)-14,'spot unchanged','gray'));
    s.push(g.panel(560,80,'Each month the fund',['sells the expiring contract at ~spot','buys next month, ~1% higher','→ loses ~1% a month in contango'],'red',{w:260}),g.panel(560,250,'April 2020',['storage ran out, May oil futures','settled below zero (−$37)','long ETFs rolling oil were crushed'],'yellow',{w:260}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'The futures curve',short:'Curve',m:{sh:'upward (contango)'},
  b:'Each delivery month has its own futures price. Plot them and you get the <b>forward curve</b>. Here, with oil at $75 spot, December oil trades near $85: later delivery costs more. That upward shape is called <b>contango</b>.'},
 {k:'math',t:'Why: the cost of carry',short:'Carry',m:{carry:'≈12%/yr'},
  b:'Why pay more for later oil? Because the alternative, buying oil today and holding it, costs money: you tie up cash (interest) and must store and insure the barrels. Arbitrage keeps the futures price close to <b>spot + carry costs</b>. In normal, well-supplied markets that gives contango.'},
 {k:'insight',t:'Backwardation: scarcity now',short:'Backwardation',m:{sh:'downward'},
  b:'When oil is scarce today, refiners will pay a premium to have barrels <i>now</i> rather than later. That benefit of holding the physical good is the <b>convenience yield</b>. If it exceeds carry costs, near months trade above later months: <b>backwardation</b>, a sign of a tight market.'},
 {k:'tradeoff',t:'Roll yield',short:'Roll yield',m:{carry:'−1%/month'},
  b:'Funds that hold commodities through futures must keep <b>rolling</b>: sell the expiring contract, buy the next one. In steep contango, each roll sells low and buys high, bleeding value even if spot never moves. In backwardation the roll earns money. This is why commodity ETFs often lag the spot price.'}
]});

/* ======================================================= open interest */
ML.add({id:'open-interest',title:'Open Interest',min:8,lvl:'Intermediate',
sub:'How many contracts are still open. Volume counts trades; open interest counts positions.',
keys:'open interest OI volume derivatives futures options new positions short covering liquidation positioning',
learn:['How open interest changes with each trade','Volume vs open interest','Reading price and OI together','Open interest by strike'],
cheat:['<b>Open interest</b> = number of derivative contracts outstanding (not yet closed, settled or delivered).','OI rises only when a trade opens a <b>new</b> long and a new short; it falls when both sides close.','<b>Volume</b> counts every trade; OI counts the positions left at the end of the day.','Price up + OI up = new buying; price up + OI down = short covering; price down + OI up = new selling; price down + OI down = long liquidation.'],
met:[['oi','Open interest','layers'],['vol','Volume','chart']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,60,[{t:'Trade',w:340,a:'l'},{t:'Buyer',w:110},{t:'Seller',w:110},{t:'OI after',w:120}],[{c:['Day starts','','','0']},{c:['Ana buys 5 from Ben (both new)','opens','opens','5'],cc:[null,'green','green',null]},{c:['Cici buys 3 from Ana (Ana exits 3)','opens','closes','5']},{c:['Dodi buys 2 from Eka (both new)','opens','opens','7'],cc:[null,'green','green',null]},{c:['Ben buys 3 from Cici (both exit)','closes','closes','4'],cc:[null,'red','red',null],hi:1}],{rh:40}));
    s.push(g.panel(80,320,'Volume today = 5 + 3 + 2 + 3 = 13 contracts',['open interest at the close = 4'],'yellow',{w:430}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,20],yr:[0,60],nx:10,ny:6,xl:'trading days',title:'Coffee futures: daily volume (bars) and open interest (line), thousands'});
    const r=U.rng(4);let oi=20;const vol=[],ois=[];for(let d=0;d<=20;d++){const v=8+r()*10+(d>12&&d<16?18:0);vol.push(v);oi+=d<14?1.6:-2.8;ois.push([d,oi])}
    s.push(P.svg,...vol.map((v,d)=>g.R(P.sx(d)-8,P.sy(v),16,P.sy(0)-P.sy(v),{fill:'var(--gray-bg)',stroke:'var(--edge)',sw:1})),P.line(ois,'purple',{w:3}),g.yt(P,[0,20,40,60]),g.pill(P.sx(14),P.sy(ois[14][1])-16,'big volume, falling OI: positions closing','purple'));
  }else if(si===2){
    const C=[['Price ↑ OI ↑','New longs entering','strong rally','green'],['Price ↑ OI ↓','Shorts covering','rally may fade','yellow'],['Price ↓ OI ↑','New shorts entering','strong decline','red'],['Price ↓ OI ↓','Longs liquidating','selling may exhaust','blue']];
    C.forEach(([h,a,b,c],i)=>s.push(g.box(250+(i%2)*360,130+Math.floor(i/2)*170,320,130,h,c,{hot:1,sub:a+' · '+b})));
  }else{
    s.push(g.T(430,40,'KOPI option open interest by strike, this month’s expiry',{a:'middle',cls:'b'}));
    s.push(g.bars(120,80,640,280,[2,4,9,14,11,22,8,6,3],{labels:['30','32','35','38','40','42','45','48','50'],c:['red','red','red','red','gray','green','green','green','green'],fmt:v=>v+'k',gap:14}));
    s.push(g.T(220,395,'puts',{a:'middle',cls:'b',c:'red'}),g.T(620,395,'calls',{a:'middle',cls:'b',c:'green'}),g.pill(570,70,'42 call: biggest OI = possible pin / squeeze level','yellow'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Counting open positions',short:'Counting',m:{oi:'4',vol:'13'},
  b:'Every futures or options contract has a long and a short. <b>Open interest</b> goes up only when a trade creates a brand-new long and a new short, and down only when both sides close. A trade that just passes a position from one trader to another leaves it unchanged.',
  n:['Two new traders: OI +5','A position changes hands: no change','Two more new traders: OI +2','Two exits meet: OI −3']},
 {k:'insight',t:'Volume vs open interest',short:'Volume vs OI',
  b:'Volume is activity: every trade counts. Open interest is commitment: how much money is still positioned. A day of huge volume can leave OI unchanged (day traders) or falling (people closing out).'},
 {k:'technique',t:'Reading price and OI together',short:'Signals',
  b:'Traders combine price direction with the change in OI. A rally with rising OI suggests fresh money betting on it; a rally with falling OI is often just shorts buying back. These are heuristics, not laws, but they help separate conviction from covering.'},
 {k:'insight',t:'Open interest by strike',short:'By strike',
  b:'For options, OI by strike shows where positions are concentrated. Big call open interest above the market is where dealers may be short gamma (lesson 2.5); big OI at one strike near expiry can “pin” the price as hedges are adjusted around it.'}
]});

/* ======================================================= yield curve */
ML.add({id:'yield-curve',title:'The Yield Curve',min:10,lvl:'Intermediate',
sub:'Yields on government bonds from 3 months to 30 years. Its shape is the market’s view of rates, growth and risk.',
keys:'yield curve treasury yields term structure normal inverted flat steepening flattening 2s10s recession indicator',
learn:['Plotting yield by maturity','Normal, flat, inverted, humped','Why inversion warns of recession','Steepening and flattening'],
cheat:['The <b>yield curve</b> plots yields of bonds with the same credit quality (usually government) against maturity.','<b>Normal</b>: upward-sloping, investors want more yield for locking up money longer (term premium).','<b>Inverted</b>: short yields above long yields; the central bank is tight and markets expect future cuts. Watched as a recession signal (e.g. 10y − 2y spread &lt; 0).','<b>Bear steepener</b>: long yields rise faster; <b>bull steepener</b>: short yields fall faster (often as cuts begin).'],
met:[['sh','Shape','trend'],['s','10y − 2y','scale']],
draw(si,g){
  const s=[];const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,30],yr:[.01,.07],nx:6,ny:6,xl:'maturity (years)',title:'Nusa government bond yields by maturity'});
  s.push(P.svg,g.yt(P,[.01,.03,.05,.07],v=>F.p(v,0)),g.xt(P,[0,5,10,15,20,25,30],v=>v+'y'));
  const crv=(k,c,o={})=>{const [a,b,cc]=E.CURVES[k];return P.line(U.range(121).map(i=>{const t=.25+i*.2475;return [t,E.ns(t,a,b,cc)]}),c,{w:o.w||3,cls:o.dash?'dash':''})};
  if(si===0){s.push(crv('normal','blue'));E.TENORS.forEach(([t,l])=>{const [a,b,c]=E.CURVES.normal,y=E.ns(t,a,b,c);s.push(g.C(P.sx(t),P.sy(y),4.5,'blue'));if([.25,2,10,30].includes(t))s.push(g.pill(P.sx(t)+(t===30?-24:16),P.sy(y)-16,l+' '+F.p(y,2),'blue'))})}
  else if(si===1){[['normal','blue'],['flat','gray'],['inverted','red'],['humped','purple']].forEach(([k,c])=>{s.push(crv(k,c));const [a,b,cc]=E.CURVES[k];s.push(g.T(P.sx(30)+6,P.sy(E.ns(30,a,b,cc))+4,E.CURVES[k][3],{cls:'b',c}))})}
  else if(si===2){s.push(crv('inverted','red'));const [a,b,c]=E.CURVES.inverted;s.push(g.pill(P.sx(2),P.sy(E.ns(2,a,b,c))-18,'2y '+F.p(E.ns(2,a,b,c),2),'red'),g.pill(P.sx(10),P.sy(E.ns(10,a,b,c))+20,'10y '+F.p(E.ns(10,a,b,c),2),'red'));
    s.push(g.panel(420,80,'Why inversion matters',['CB holds short rates high','markets expect cuts later','banks borrow short, lend long:','margins squeezed → less credit'],'red',{w:290}))}
  else{s.push(crv('inverted','red',{w:1.6,dash:1}),crv('normal','green'));s.push(g.A(P.sx(1),P.sy(.052),P.sx(1),P.sy(.033),{c:'green',l:'short rates fall',lt:'green',lx:60}),g.panel(420,250,'Bull steepener',['central bank starts cutting','2y yields drop fastest','curve un-inverts'],'green',{w:260}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Yield by maturity',short:'The curve',m:{sh:'normal',s:'+1.2 pts'},
  b:'Line up the government’s bonds from 3 months to 30 years and plot each one’s yield. Usually longer bonds yield more: lending for 30 years ties up money and exposes you to inflation and rate risk, so investors demand a <b>term premium</b>.'},
 {k:'insight',t:'Four shapes',short:'Shapes',
  b:'<b>Normal</b> (upward), <b>flat</b> (no reward for going longer), <b>inverted</b> (short yields above long), and <b>humped</b> (middle maturities highest). The shape compresses the market’s view of future central-bank rates, growth, inflation and risk into one picture.'},
 {k:'insight',t:'Inversion as a warning',short:'Inversion',m:{sh:'inverted',s:'negative'},
  b:'Short yields track the central bank’s policy rate; long yields track where markets think rates will average. When the bank is hiking hard to fight inflation, short yields can rise above long ones: the market expects it to cut later because the economy will weaken. In the US, a negative 10-year minus 2-year spread has preceded most recessions since the 1970s, though timing varies widely.',
  tip:['Data','You can watch the US 10y − 2y spread live on FRED (series T10Y2Y), linked below.']},
 {k:'technique',t:'Steepening and flattening',short:'Moves',m:{sh:'re-steepening'},
  b:'Traders describe curve moves by which end leads. A <b>bull steepener</b> (short yields fall faster) typically comes as the central bank starts cutting. A <b>bear steepener</b> (long yields rise faster) can signal inflation or fiscal worries. Curve trades bet on these shapes rather than on the level of rates.'}
]});

/* ======================================================= duration & convexity */
const D10=E.dur(100,.05,.05,10),C10=E.cvx(100,.05,.05,10);
ML.add({id:'duration',title:'Duration & Convexity',min:11,lvl:'Advanced',
sub:'How much a bond’s price moves when yields move: duration is the slope, convexity the curve.',
keys:'duration modified duration macaulay duration convexity interest rate risk bond price yield sensitivity DV01',
learn:['Bond prices fall when yields rise','Duration as the linear approximation','Convexity corrects the curve','Duration across bonds'],
cheat:['Bond price and yield move in opposite directions along a convex curve.','<b>Modified duration</b> ≈ % price change for a 1-point change in yield: ΔP/P ≈ −D × Δy.','<b>Convexity</b> adds the curvature: ΔP/P ≈ −D·Δy + ½·C·(Δy)². Positive convexity helps the holder both ways.','Longer maturity and lower coupon → higher duration. A 30-year zero has duration ≈ 30.'],
met:[['d','Mod. duration','scale'],['c','Convexity','repeat']],
hero:1,
draw(si,g){
  const s=[];const px=y=>E.bondPx(100,.05,y,10);
  if(si<=2){
    const P=g.plot({x:80,y:50,w:si===2?440:640,h:330,xr:[.01,.09],yr:[70,140],nx:8,ny:7,xl:'yield',title:'10-year 5% coupon bond: price vs yield'});
    s.push(P.svg,P.fn(px,'blue',{w:3}),g.yt(P,[70,90,110,130],v=>'$'+v),g.xt(P,[.01,.03,.05,.07,.09],v=>F.p(v,0)),g.C(P.sx(.05),P.sy(100),6,'blue',{cls:'big'}));
    if(si>=1)s.push(P.fn(y=>100*(1-D10.mod*(y-.05)),'red',{w:2,cls:'dash'}),g.pill(P.sx(.075),P.sy(100*(1-D10.mod*.025))+18,'duration line','red'));
    if(si===0)s.push(g.pill(P.sx(.05)+50,P.sy(100)-14,'yield 5% → price $100','blue'),g.pill(P.sx(.07),P.sy(px(.07))-16,'yield 7% → $'+px(.07).toFixed(2),'blue'));
    if(si===2){const rows=[-.02,-.01,.01,.02].map(dy=>{const tr=px(.05+dy)/100-1,dl=-D10.mod*dy,cv=dl+.5*C10*dy*dy;return {c:[F.pp(dy,0),F.pp(tr,2),F.pp(dl,2),F.pp(cv,2)]}});
      s.push(g.table(550,70,[{t:'Δ yield',w:70,a:'l'},{t:'actual',w:70},{t:'duration',w:80},{t:'+ convex',w:80}],rows,{rh:34}),g.panel(550,270,'Convexity',['the curve is always above','the duration line: price rises','more than it falls'],'green',{w:290}))}
  }else{
    const B=[['2y note',2,.04],['5y note',5,.04],['10y bond',10,.045],['30y bond',30,.05],['30y zero',30,0]];
    s.push(g.T(430,40,'Modified duration: % price drop if yields rise 1 point',{a:'middle',cls:'b'}),g.hbars(130,80,620,B.map(([l,n,c])=>[l,c?E.dur(100,c,.045,n).mod:n/1.045]),{lw:120,rh:56,c:['green','blue','purple','orange','red'],fmt:v=>v.toFixed(1)+'%'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Prices fall when yields rise',short:'Price vs yield',m:{d:D10.mod.toFixed(2)},
  b:'A 10-year bond paying a 5% coupon is worth exactly $100 when market yields are 5%. If yields rise to 7%, new bonds pay more, so this one must get cheaper (about $86) to offer the same return. Price and yield move in opposite directions along a curve.'},
 {k:'math',t:'Duration: the slope',short:'Duration',m:{d:D10.mod.toFixed(2)},
  b:`The tangent to that curve at 5% is <b>duration</b>. Modified duration here is ${D10.mod.toFixed(2)}: a 1-point rise in yield cuts the price by about ${D10.mod.toFixed(1)}%. It is the single most important risk number in fixed income. (Macaulay duration, ${D10.mac.toFixed(2)} years, is the weighted-average time to the cash flows.)`},
 {k:'math',t:'Convexity: the curve',short:'Convexity',m:{c:C10.toFixed(1)},
  b:`The straight line is only an approximation. The real curve bends away from it: prices rise a bit more than duration predicts when yields fall and fall a bit less when they rise. That bend is <b>convexity</b> (${C10.toFixed(1)} here). Adding ½·C·Δy² fixes most of the error.`},
 {k:'insight',t:'Duration across bonds',short:'Compare',
  b:'Longer maturities and lower coupons mean more duration. A 2-year note barely moves; a 30-year zero-coupon bond drops about 29% for a 1-point rise in yields. In 2022, as rates jumped, long bonds fell more than many stocks, which is the lesson of duration in practice (and part of why SVB failed in 2023).'}
]});

/* ======================================================= basis trade */
ML.add({id:'basis-trade',title:'The Basis Trade',min:11,lvl:'Advanced',
sub:'Buy the cash asset, sell its future, and wait for the gap to close. Small, near-certain profits, multiplied by leverage.',
keys:'basis trade cash futures basis convergence repo treasury basis bitcoin basis cash and carry hedge funds leverage',
learn:['What the basis is','Cash-and-carry: long cash, short futures','Repo financing and leverage','The Bitcoin version'],
cheat:['<b>Basis</b> = futures price − spot (cash) price. It shrinks to zero as the future approaches delivery.','<b>Cash-and-carry</b>: buy the cash asset, sell the future, hold to convergence; profit ≈ basis − financing cost.','Treasury basis trades are financed in the <b>repo</b> market at high leverage, so tiny spreads become big returns and big risks.','Crypto version: hold spot BTC (or a spot ETF) and short CME futures to earn the annualised basis.'],
met:[['b','Basis','scale'],['ret','Return','percent']],
draw(si,g){
  const s=[];
  if(si===0||si===1){
    const P=g.plot({x:80,y:50,w:si===1?440:640,h:330,xr:[0,90],yr:[97.5,99.5],nx:9,ny:4,xl:'days to delivery',title:'Treasury: cash bond price vs futures-implied price'});
    const r=U.rng(9);let c=98;const cash=[],fut=[];for(let d=0;d<=90;d++){c+=U.gauss(r)*.04;cash.push([d,c]);fut.push([d,c+.6*(1-d/90)])}
    s.push(P.svg,g.lines(P,[{pts:fut,c:'orange',l:'futures'},{pts:cash,c:'blue',l:'cash',ly:14}]),g.yt(P,[97.5,98.5,99.5],v=>'$'+v.toFixed(1)),g.xt(P,[0,30,60,90],v=>(90-v)+'d'));
    s.push(g.A(P.sx(5),P.sy(cash[5][1]),P.sx(5),P.sy(fut[5][1]),{c:'red',l:'basis 60¢',lt:'red',lx:45}));
    if(si===1)s.push(g.panel(560,70,'Cash-and-carry',['buy the cash bond   (long)','sell the futures    (short)','hold to delivery: they meet','profit ≈ basis − repo cost','direction of rates irrelevant'],'green',{w:270}));
  }else if(si===2){
    s.push(g.wf(90,70,440,300,[['Own\ncapital',2,'t'],['Repo\nborrowing',98],['Bond\nposition',100,'t']],{fmt:v=>'$'+v+'M',max:110,uc:'purple'}));
    s.push(g.table(570,70,[{t:'Per $100M bond',w:170,a:'l'},{t:'',w:80}],[{c:['basis captured','+$600k']},{c:['repo cost over 90d','−$480k']},{c:['net','+$120k'],b:1,top:1},{c:['on $2M capital','6% / qtr'],b:1,tone:'green'}],{rh:30}));
    s.push(g.panel(570,240,'March 2020',['repo and futures margins jumped','funds forced to unwind at once','→ Treasuries sold in a panic','central bank stepped in'],'red',{w:260}));
  }else{
    s.push(g.table(110,70,[{t:'BTC cash-and-carry (example)',w:330,a:'l'},{t:'',w:150}],[{c:['Spot BTC (or spot ETF)','$60,000']},{c:['CME futures, 3 months out','$61,500']},{c:['Basis','$1,500 = 2.5%']},{c:['Annualised','≈ 10%'],b:1,tone:'green'},{c:['Risk','margin calls if BTC spikes'],tone:'red'}],{rh:38}));
    s.push(g.panel(110,310,'Why it exists',['crypto longs pay up for leverage via futures','arbitrageurs supply the short side'],'yellow',{w:480}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The basis',short:'Basis',m:{b:'60¢'},
  b:'A Treasury bond trades in the cash market; its futures contract trades on the exchange. Their prices are linked but not identical: the gap is the <b>basis</b>. At delivery the futures must equal the cash bond, so the basis is forced to zero.'},
 {k:'technique',t:'Cash-and-carry',short:'The trade',m:{b:'60¢ → 0'},
  b:'If the futures look rich, a fund buys the cash bond and sells the futures. Whatever happens to interest rates, the two legs offset; at delivery the gap closes and the fund pockets the basis minus its financing cost. It is close to an arbitrage.'},
 {k:'risk',t:'Repo and leverage',short:'Leverage',m:{ret:'≈6% a quarter on capital'},
  b:'The margin is tiny, so funds borrow almost all of the bond’s value in the <b>repo</b> market, using the bond as collateral: 50× leverage is common. A small spread becomes a big return, but when funding or margins jump, everyone must unwind at once. That happened in March 2020 and regulators still watch the trade closely.'},
 {k:'insight',t:'The crypto basis',short:'Bitcoin basis',m:{b:'2.5%',ret:'≈10%/yr'},
  b:'The same trade runs in Bitcoin: hold spot BTC (often via a spot ETF) and short CME futures, which usually trade at a premium because speculators want leveraged long exposure. The annualised basis has at times been 10% or more. Next module: Bitcoin, ETFs and perps.'}
]});

})();
