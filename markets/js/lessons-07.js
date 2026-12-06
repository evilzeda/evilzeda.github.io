/* 07 · Market Plumbing: order types, auctions, venues, order flow, HFT, clearing, index rebalancing */
(function(){const U=ML.U,E=ML.MK,F=E.F;

/* ======================================================= order types */
ML.add({id:'order-types',title:'Order Types',min:9,lvl:'Beginner',
sub:'Market, limit, stop, stop-limit, IOC, FOK: each one trades certainty of execution against certainty of price.',
keys:'order types market order limit order stop loss stop limit IOC FOK immediate or cancel fill or kill time in force GTC day order',
learn:['Market vs limit: execution vs price','Stop and stop-limit orders','Time in force: day, GTC, IOC, FOK','Picking the right order'],
cheat:['<b>Market</b>: fill now at any price. <b>Limit</b>: fill only at your price or better.','<b>Stop</b>: becomes a market order once the price touches the stop; <b>stop-limit</b> becomes a limit order (may not fill in a gap).','Time in force: <b>Day</b>, <b>GTC</b> (good till cancelled), <b>IOC</b> (fill what you can now, cancel the rest), <b>FOK</b> (all now or nothing).','Rule of thumb: the more certain the fill, the less certain the price, and vice versa.'],
met:[['ot','Order','list'],['fill','Result','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(250,110,300,80,'Market order','red',{hot:1,sub:'certain fill, uncertain price'}),g.box(620,110,300,80,'Limit order','green',{hot:1,sub:'certain price, uncertain fill'}));
    s.push(g.table(120,200,[{t:'Buy 1,000 KOPI',w:220,a:'l'},{t:'Market',w:150},{t:'Limit @ 39.98',w:170}],[{c:['calm market','fills ~40.01','may wait / miss']},{c:['price jumps to 41','fills ~41.00','does not fill']},{c:['thin book','slippage','no slippage']}],{rh:38}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,30],yr:[30,42],nx:6,ny:4,xl:'minutes',title:'Sari owns KOPI at $40 and sets a stop at $37'});
    const pts=[[0,40],[6,39.5],[10,38.4],[12,37.6],[12.5,34.2],[16,34.8],[22,35.6],[30,36.2]];
    s.push(P.svg,P.line([[0,37],[30,37]],'red',{cls:'dash',w:2}),P.line([[0,36.5],[30,36.5]],'orange',{cls:'dot',w:1.6}),P.line(pts,'blue',{w:3}),g.yt(P,[30,34,37,40,42],v=>'$'+v));
    s.push(g.pill(P.sx(22),P.sy(37)-14,'stop $37 → market sell','red'),g.pill(P.sx(22),P.sy(36.5)+16,'stop-limit $37 / limit $36.50','orange'),g.C(P.sx(12.5),P.sy(34.2),7,'red',{cls:'big'}),g.pill(P.sx(12.5)+70,P.sy(34.2)+18,'news gap: stop fills ~$34.20','red'));
  }else if(si===2){
    s.push(g.table(70,60,[{t:'Time in force',w:160,a:'l'},{t:'Meaning',w:340,a:'l'},{t:'Used for',w:220,a:'l'}],[{c:['Day','expires at the close','default for most orders']},{c:['GTC','good till cancelled (weeks)','resting limit entries']},{c:['IOC','fill what you can now, cancel rest','sweeping liquidity']},{c:['FOK','all of it now, or nothing','block-size, all-or-none']},{c:['MOC / LOC','market / limit on close','closing auction (7.2)']}],{rh:40}));
  }else{
    s.push(g.panel(70,70,'Need it done now?',['market or IOC limit a few ticks','through the ask (“marketable limit”)'],'red',{w:360}),g.panel(470,70,'Care about price?',['limit order, be patient','join the queue (1.3)'],'green',{w:330}),g.panel(70,240,'Protect a position?',['stop-limit avoids the gap fill','but may not fill at all'],'orange',{w:360}),g.panel(470,240,'Benchmark to the close?',['MOC / LOC orders','into the closing auction'],'blue',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Market vs limit',short:'Basics',m:{ot:'market / limit'},
  b:'Every order type is a trade-off between two certainties. A <b>market order</b> is guaranteed to fill but not at a known price; it takes whatever the book offers (lesson 1.3). A <b>limit order</b> guarantees the price but not the fill; if the market runs away, you are left behind.'},
 {k:'risk',t:'Stop and stop-limit',short:'Stops',m:{ot:'stop $37',fill:'filled at ~$34.20'},
  b:'Sari owns KOPI at $40 and wants out if it falls to $37. A <b>stop order</b> sits dormant until KOPI trades at $37, then becomes a market sell. On bad overnight news, KOPI opens at $34, so her stop fills near $34.20, not $37. A <b>stop-limit</b> at $37 / $36.50 would avoid that fill, but would not fill at all.',
  ch:['! A stop limits losses only if the market trades through it smoothly']},
 {k:'technique',t:'Time in force',short:'TIF',
  b:'Orders also say how long they live. <b>Day</b> orders expire at the close, <b>GTC</b> orders rest for weeks, <b>IOC</b> (immediate-or-cancel) takes what is available right now and cancels the rest, <b>FOK</b> (fill-or-kill) demands the whole size at once or nothing. <b>On-close</b> orders go into the closing auction.'},
 {k:'recap',t:'Choosing',short:'Choosing',
  b:'Professionals rarely send naked market orders: a “marketable limit” a few ticks through the ask gets the speed of a market order with a cap on the damage. The right choice depends on whether being filled or the price matters more today.'}
]});

/* ======================================================= auctions */
ML.add({id:'auctions',title:'Opening & Closing Auctions',min:9,lvl:'Intermediate',
sub:'At the open and close, exchanges stop matching continuously and run a single-price auction instead.',
keys:'opening auction closing auction call auction single price imbalance MOC LOC uncross price discovery index funds',
learn:['Continuous trading vs a call auction','How the uncross price is found','Why the close matters so much','Imbalance messages'],
cheat:['In a <b>call auction</b>, orders accumulate and then all trade at one price: the one that maximises matched volume.','Exchanges run auctions at the open (after overnight news) and the close.','The closing price is the benchmark for index funds, NAVs and derivatives, so a large and growing share of volume trades in the closing auction.','Exchanges publish <b>imbalance</b> information before the uncross so traders can offset it.'],
met:[['px','Auction price','target'],['vol','Matched','layers']],
draw(si,g){
  const s=[];const P0=[39.8,39.9,40,40.1,40.2],BUY=[9e5,7e5,5.5e5,3e5,1.5e5],SELL=[1e5,3e5,5e5,7.5e5,9.5e5];
  if(si===0){
    s.push(g.box(230,140,320,90,'Continuous trading','blue',{hot:1,sub:'09:30–16:00, each order matched on arrival'}),g.box(630,140,320,90,'Call auction','orange',{hot:1,sub:'collect orders, then one price for all'}));
    s.push(g.timeline(110,320,640,[['Pre-open','orders queue'],['Opening\nauction','09:30'],['Continuous','all day'],['Closing\nauction','16:00']],{on:3,done:3,c:'orange'}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[39.75,40.25],yr:[0,1e6],nx:5,ny:4,xl:'auction price',title:'Closing auction book: cumulative buy and sell interest'});
    s.push(P.svg,P.line(P0.map((p,i)=>[p,BUY[i]]),'green',{w:3}),P.line(P0.map((p,i)=>[p,SELL[i]]),'red',{w:3}),g.yt(P,[0,5e5,1e6],v=>F.n(v/1000)+'k'),g.xt(P,P0,v=>'$'+v.toFixed(2)));
    s.push(g.C(P.sx(40),P.sy(5e5),7,'yellow',{cls:'big'}),g.pill(P.sx(40),P.sy(5e5)-22,'uncross $40.00: 500k matched','yellow'),g.pill(P.sx(39.85),P.sy(8.4e5),'buy ≥ price','green'),g.pill(P.sx(40.15),P.sy(8.4e5),'sell ≤ price','red'));
  }else if(si===2){
    s.push(g.stack(170,60,170,340,[['Continuous trading',85,'blue'],['Opening auction',3,'gray'],['Closing auction',12,'orange']],{fmt:v=>v+'%',title:'Stylised share of a day’s volume'}));
    s.push(g.panel(470,80,'Why the close matters',['index funds rebalance at the close','fund NAVs use closing prices','options and futures settle on them'],'orange',{w:330}),g.panel(470,250,'Consequence',['volume keeps migrating to the close','a crowded, important single price'],'yellow',{w:330}));
  }else{
    s.push(g.table(110,70,[{t:'NSX imbalance feed, 15:50',w:280,a:'l'},{t:'KOPI',w:160}],[{c:['paired shares','420,000']},{c:['imbalance','BUY 180,000'],b:1,tone:'green'},{c:['indicative price','$40.06']},{c:['near / far price','$40.06 / $40.12']}],{rh:38}));
    s.push(g.panel(110,290,'What happens next',['liquidity providers send sell-on-close','orders to offset the imbalance','the final uncross lands closer to $40.02'],'blue',{w:420}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Continuous vs call',short:'Two modes',
  b:'Most of the day the exchange matches each order as it arrives. But at the open, after a night of news, and at the close, when everyone wants the same price, it switches to a <b>call auction</b>: orders pile up, and at one instant they all trade at a single price.'},
 {k:'math',t:'Finding the uncross price',short:'Uncross',m:{px:'$40.00',vol:'500,000'},
  b:'For each candidate price, add up buyers willing to pay at least that much and sellers willing to accept at most that much. The <b>uncross price</b> is where matched volume is largest, here $40.00 with 500,000 shares crossing. Every matched order gets the same price, so nobody pays a spread.'},
 {k:'insight',t:'Why the close is huge',short:'The close',
  b:'Index funds must trade at the close to match their benchmark, mutual-fund NAVs are struck at closing prices, and many derivatives settle on them. So the closing auction has become one of the biggest single trading events of the day, often around a tenth of volume or more in large US stocks.'},
 {k:'technique',t:'Imbalance information',short:'Imbalance',m:{px:'$40.06 → $40.02'},
  b:'Before the uncross the exchange publishes the <b>imbalance</b>: how many more shares want to buy than sell at the indicative price. That is an invitation: traders who are happy to take the other side send offsetting orders, which shrinks the imbalance and pulls the final price back toward fair value.'}
]});

/* ======================================================= NBBO & fragmentation */
ML.add({id:'nbbo-fragmentation',title:'Fragmentation & the NBBO',min:10,lvl:'Intermediate',
sub:'One stock trades on many venues at once. A consolidated best price and routing rules hold it together.',
keys:'NBBO national best bid and offer market fragmentation Reg NMS order protection rule smart order router SIP direct feeds trade through',
learn:['One stock, many venues','The consolidated best price (NBBO)','Order protection: no trade-throughs','Smart order routers'],
cheat:['US stocks trade on more than a dozen exchanges plus dark pools and wholesalers.','The <b>NBBO</b> is the best bid and best offer across all exchanges, published by the consolidated feed (SIP).','Reg NMS (2005) requires brokers not to <b>trade through</b> a better protected quote on another exchange.','<b>Smart order routers</b> split orders across venues by price, size, fees and fill probability.'],
met:[['nbbo','NBBO','target']],
draw(si,g){
  const s=[];const V=[['NSX',39.98,40.02,'blue'],['Nusa Arca',39.99,40.03,'purple'],['EdgeX',39.97,40.01,'orange'],['Lintas',39.98,40.04,'green']];
  if(si<=1){
    s.push(g.table(110,70,[{t:'Venue',w:180,a:'l'},{t:'Bid',w:120},{t:'Ask',w:120}],V.map(([n,b,a])=>({c:[n,b.toFixed(2),a.toFixed(2)],cc:[null,si&&b===39.99?'green':null,si&&a===40.01?'red':null]})),{rh:40}));
    if(si===1)s.push(g.box(650,140,260,100,'NBBO','yellow',{hot:1,sub:'bid 39.99 (Arca) · ask 40.01 (EdgeX)'}),g.panel(530,280,'Published by the SIP',['the consolidated tape','fast traders also buy direct','feeds that arrive sooner'],'gray',{w:260}));
    else s.push(g.panel(560,100,'Fragmented',['same shares, four order books','and more off-exchange'],'blue',{w:240}));
  }else if(si===2){
    s.push(g.box(150,230,200,80,'Buy 1,000','green',{hot:1,sub:'at NSX'}),g.box(560,140,260,70,'NSX ask 40.02','gray',{dim:1}),g.box(560,320,260,70,'EdgeX ask 40.01','red',{hot:1,sub:'better: must be taken first'}));
    s.push(g.A(255,215,425,150,{c:'gray',dash:1,l:'trade-through ✗',lt:'red'}),g.A(255,245,425,315,{c:'green',l:'route ✓',lt:'green'}),g.T(430,440,'Reg NMS order protection rule: no executing at a worse price than a displayed protected quote',{a:'middle',cls:'m'}));
  }else{
    s.push(g.box(140,230,170,80,'Smart order\nrouter','purple',{hot:1}));
    [['EdgeX 40.01 × 300',80],['Arca 40.02 × 900',180],['dark pool @ mid',280],['NSX 40.02 × 500',380]].forEach(([l,y],i)=>s.push(g.box(560,y,280,56,l,['orange','purple','gray','blue'][i],{flat:1}),g.A(230,230,415,y,{c:'edge',w:1.4})));
    s.push(g.panel(70,360,'Weighs',['price, size, fees/rebates','fill odds, speed, leakage'],'yellow',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'One stock, many venues',short:'Venues',
  b:'KOPI does not trade in one place. It is quoted on four exchanges, plus dark pools and broker wholesalers. Each venue has its own order book and its own best bid and ask. This is market <b>fragmentation</b>, the result of competition between trading venues.'},
 {k:'technique',t:'The national best bid and offer',short:'NBBO',m:{nbbo:'39.99 / 40.01'},
  b:'Take the highest bid and lowest ask across every exchange and you get the <b>NBBO</b>: here 39.99 on Arca and 40.01 on EdgeX, a 2¢ spread even though no single venue is that tight. A consolidated feed (the SIP) publishes it; the fastest firms buy direct feeds that arrive microseconds earlier (lesson 7.5).'},
 {k:'insight',t:'No trading through',short:'Order protection',
  b:'US rules adopted in 2005 (Reg NMS) say a venue cannot execute your buy at 40.02 when 40.01 is displayed elsewhere: it must route to the better price first. This “order protection rule” knits the fragmented venues into one virtual market.'},
 {k:'technique',t:'Smart order routers',short:'Routers',
  b:'Brokers use <b>smart order routers</b> to split each order across venues, weighing price, displayed size, fees and rebates, the odds of a fill, and how much each venue might leak the order’s intent. Routing quality is a big part of the execution cost you never see on a statement.'}
]});

/* ======================================================= PFOF */
ML.add({id:'pfof',title:'Payment for Order Flow',min:9,lvl:'Intermediate',
sub:'How “zero-commission” brokers get paid: wholesalers pay to fill retail orders, often at slightly better than the quote.',
keys:'payment for order flow PFOF retail order flow wholesaler internalization price improvement zero commission Robinhood conflict of interest',
learn:['Where retail orders actually go','Why wholesalers pay for them','Price improvement','The conflict-of-interest debate'],
cheat:['Many retail brokers route orders to <b>wholesale market makers</b> who pay them per share: <b>payment for order flow</b>.','Retail flow is mostly uninformed, so filling it carries little adverse selection (lesson 1.4) and is profitable.','Wholesalers usually fill inside the NBBO: <b>price improvement</b>.','Critics: brokers may route to whoever pays most rather than who executes best. The UK has banned PFOF; the EU is phasing it out.'],
met:[['pi','Price improvement','dollar'],['pay','PFOF','brief']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(110,230,'Sari','green',{sub:'buys 100 KOPI'}),g.box(320,230,180,70,'Zero-fee app','blue',{hot:1}),g.box(580,230,190,80,'Wholesaler','purple',{hot:1,sub:'fills it internally'}),g.box(790,120,120,50,'Exchange','gray',{dim:1}));
    s.push(g.A(140,230,225,230,{c:'green'}),g.A(415,230,480,230,{c:'blue',l:'order',lt:'blue'}),g.A(480,260,415,260,{c:'purple',dash:1,l:'pays ~0.2¢/sh',lt:'purple',ly:18}),g.A(680,200,740,140,{c:'gray',dash:1}));
  }else if(si===1){
    s.push(g.bars(170,80,500,260,[.2,1.4],{labels:['retail flow','fast/informed flow'],c:['green','red'],fmt:false,gap:120}));
    s.push(g.T(255,70,'low adverse selection',{a:'middle',cls:'b',c:'green'}),g.T(580,70,'high adverse selection',{a:'middle',cls:'b',c:'red'}),g.T(420,400,'price moves against the market maker after the trade (stylised)',{a:'middle',cls:'m'}));
  }else if(si===2){
    s.push(g.table(150,80,[{t:'Sari buys 100 KOPI',w:300,a:'l'},{t:'',w:150}],[{c:['NBBO ask','$40.0100']},{c:['wholesaler fills at','$40.0085'],b:1,tone:'green'},{c:['price improvement','0.15¢ × 100 = $0.15']},{c:['wholesaler pays the broker','~$0.20']},{c:['wholesaler keeps (spread − both)','small, at huge volume']}],{rh:40}));
  }else{
    s.push(g.panel(70,70,'For PFOF',['zero commissions','fills better than the quote','fast, reliable execution'],'green',{w:340}),g.panel(470,70,'Against PFOF',['routing to the highest payer','retail flow kept off exchanges','→ lit quotes may be wider'],'red',{w:330}),g.box(430,320,540,70,'Regulation differs','yellow',{hot:1,sub:'UK: banned · EU: being phased out · US: allowed, with disclosure'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Where your order goes',short:'Routing',
  b:'When Sari taps “buy” in a zero-commission app, her order usually never reaches the exchange. The broker sends it to a <b>wholesale market maker</b>, which fills it from its own inventory and pays the broker a fraction of a cent per share for the privilege. That payment is <b>PFOF</b>.'},
 {k:'insight',t:'Why it is worth paying for',short:'Why pay',
  b:'Retail orders are small and mostly uninformed: the price rarely moves against the market maker afterwards. That makes them far safer to trade with than anonymous exchange flow, where fast or informed traders lurk (adverse selection, lesson 1.4). The wholesaler pays for the privilege of trading with the low-risk side of the market.'},
 {k:'math',t:'Price improvement',short:'Improvement',m:{pi:'0.15¢/share',pay:'~0.2¢/share'},
  b:'Competition among wholesalers means they typically fill a little <b>inside</b> the NBBO: Sari pays $40.0085 instead of the $40.01 ask. She saves 15¢ on 100 shares, the broker earns about 20¢, and the wholesaler keeps a sliver of the spread on enormous volume.'},
 {k:'tradeoff',t:'The debate',short:'Debate',
  b:'Supporters credit PFOF for zero commissions and real price improvement. Critics say brokers may route to whoever pays most, and that keeping retail flow off exchanges leaves public quotes worse for everyone. The UK banned it, the EU is phasing it out, and the US allows it with disclosure.'}
]});

/* ======================================================= HFT & latency */
ML.add({id:'hft-latency',title:'High-Frequency Trading & Latency',min:10,lvl:'Advanced',
sub:'Trading measured in microseconds: market making, latency arbitrage, and the arms race for speed.',
keys:'high frequency trading HFT latency arbitrage colocation microwave speed bump IEX microseconds stale quote sniping',
learn:['What HFT firms actually do','Latency arbitrage: sniping stale quotes','The speed arms race','Speed bumps and batch auctions'],
cheat:['Most <b>HFT</b> is electronic market making: posting and updating quotes thousands of times a second.','<b>Latency arbitrage</b>: when the price moves on one venue, the fastest trader picks off stale quotes on another before they update.','Firms pay for colocation, direct feeds and microwave links to shave microseconds.','Responses: <b>speed bumps</b> (e.g. IEX’s 350 μs delay) and proposals for frequent batch auctions.'],
met:[['lat','Latency','clock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.hbars(140,90,620,[['market making',55],['arbitrage (venues/ETFs/futures)',30],['directional / momentum',15]],{lw:250,rh:60,c:['green','purple','orange'],fmt:v=>v+'%'}));
    s.push(g.T(430,60,'Stylised split of HFT activity',{a:'middle',cls:'b'}));
  }else if(si===1){
    s.push(g.box(160,130,220,70,'Futures jump','red',{hot:1,sub:'t = 0 μs'}),g.box(160,330,220,70,'KOPI on EdgeX','gray',{sub:'ask 40.01 still showing'}));
    s.push(g.box(620,130,240,70,'Fast trader sees it','purple',{hot:1,sub:'t = 5 μs'}),g.box(620,330,240,70,'Buys the stale 40.01','purple',{hot:1,sub:'t = 9 μs'}));
    s.push(g.A(270,130,500,130,{c:'red'}),g.A(620,165,620,295,{c:'purple'}),g.A(500,330,270,330,{c:'purple'}),g.panel(300,210,'Slower maker updates at t = 40 μs',['too late: it sold below the new value'],'red',{w:280}));
  }else if(si===2){
    s.push(g.table(120,70,[{t:'Chicago → New Jersey (one way)',w:330,a:'l'},{t:'Latency',w:160}],[{c:['standard fibre route','~7–8 ms']},{c:['straightened dark fibre (2010)','~6.5 ms']},{c:['microwave towers','~4 ms'],b:1,tone:'yellow'},{c:['speed of light, straight line','~3.9 ms']}],{rh:40}));
    s.push(g.panel(120,290,'Colocation',['servers in the exchange data centre','cables cut to equal length'],'gray',{w:420}));
  }else{
    s.push(g.box(250,170,320,90,'Speed bump','green',{hot:1,sub:'delay incoming orders ~350 μs'}),g.box(630,170,320,90,'Batch auctions','blue',{hot:1,sub:'match every 100 ms at one price'}));
    s.push(g.panel(110,300,'Idea',['quotes get time to update','speed matters less than price'],'green',{w:280}),g.panel(470,300,'Debate',['HFT narrowed spreads for most','but taxes slower liquidity providers'],'yellow',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'What HFT firms do',short:'What',
  b:'High-frequency traders are mostly automated market makers (lesson 1.4) that update quotes thousands of times a second across many venues, plus arbitrageurs who keep related prices aligned: the same stock on two exchanges, an ETF and its basket, futures and the underlying.'},
 {k:'problem',t:'Latency arbitrage',short:'Sniping',m:{lat:'microseconds'},
  b:'Index futures jump in Chicago. For a few microseconds, KOPI quotes in New Jersey still reflect the old world. The fastest trader buys the stale 40.01 offer before the market maker can cancel it. Research from the UK found these speed races happen constantly and act like a small tax on liquidity provision.',
  n:['Futures move','Fast trader detects it','Snipes the stale quote','Slow maker updates too late']},
 {k:'insight',t:'The arms race',short:'Speed',m:{lat:'~4 ms by microwave'},
  b:'Firms spent hundreds of millions on straighter fibre, then microwave towers between Chicago and New Jersey, getting within a few percent of the speed of light. They rent rack space inside exchange data centres (colocation) and buy direct data feeds that beat the public SIP.'},
 {k:'solution',t:'Speed bumps and batches',short:'Responses',
  b:'Some venues push back. IEX delays incoming orders by 350 microseconds so its own prices update before snipers arrive. Economists have proposed frequent batch auctions that match orders at one price every fraction of a second, making price, not speed, the way to compete.'}
]});

/* ======================================================= clearing & settlement */
ML.add({id:'clearing-settlement',title:'Clearing & Settlement',min:10,lvl:'Intermediate',
sub:'What happens after you click buy: the trade is novated to a clearinghouse, netted, and settled a day later.',
keys:'clearing settlement T+1 CCP central counterparty netting DTCC NSCC novation collateral margin GameStop Robinhood',
learn:['Trade, clear, settle','The central counterparty and netting','T+1 settlement','When clearing margin bites (January 2021)'],
cheat:['<b>Trade</b> (agree price) → <b>clear</b> (confirm, net, guarantee) → <b>settle</b> (cash and securities actually move).','A <b>central counterparty</b> (CCP) becomes buyer to every seller and seller to every buyer, then <b>nets</b> obligations.','US equities moved from T+2 to <b>T+1</b> settlement in May 2024.','CCPs require collateral from brokers; in volatile markets those calls can be huge (January 2021).'],
met:[['st','Stage','layers'],['net','Netting','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.timeline(110,200,640,[['Trade','T, 10:03'],['Clear','T: match, net,\nguarantee'],['Settle','T+1: cash ↔\nshares']],{on:1,done:1,c:'blue'}));
    s.push(g.panel(110,300,'Until settlement',['you own the trade, not yet the shares','the system carries the risk that','someone fails to deliver or pay'],'yellow',{w:420}));
  }else if(si===1){
    const B=[['Broker A',150,120],['Broker B',150,330],['Broker C',710,120],['Broker D',710,330]];
    B.forEach(([n,x,y])=>s.push(g.box(x,y,170,56,n,'gray',{flat:1})));
    s.push(g.box(430,225,200,80,'CCP','purple',{hot:1,sub:'novation'}),...B.map(([n,x,y])=>g.A(x+(x<430?85:-85),y,x<430?330:530,y<225?205:245,{c:'purple',w:1.6})));
    s.push(g.panel(560,390,'Netting',['10,000 gross trades → 4 net transfers'],'green',{w:270}));
  }else if(si===2){
    s.push(g.table(120,70,[{t:'Broker A, KOPI today',w:300,a:'l'},{t:'Shares',w:140}],[{c:['bought (1,240 trades)','+820,000']},{c:['sold (1,310 trades)','−790,000']},{c:['net to receive tomorrow','+30,000'],b:1,tone:'green'},{c:['reduction','≈ 98% less to move']}],{rh:40}));
    s.push(g.bars(560,90,240,220,[2,1],{labels:['T+2 (to 2024)','T+1 (since May 2024)'],c:['gray','blue'],fmt:v=>v+' day'+(v>1?'s':''),gap:40}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,10],yr:[0,4],nx:5,ny:4,xl:'days',title:'Clearing deposit a broker must post (stylised, $B)'});
    s.push(P.svg,P.line([[0,.7],[5,.75],[6,1.4],[7,3.7],[8,1.6],[10,.9]],'red',{w:3}),g.yt(P,[0,1,2,3,4],v=>'$'+v+'B'));
    s.push(g.panel(560,80,'January 2021',['GameStop volume and volatility','sent clearing deposits soaring','brokers raised cash overnight;','some restricted buying'],'red',{w:270}),g.panel(560,260,'Why it exists',['covers two days of price risk','if a broker fails mid-settlement'],'yellow',{w:270}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Trade, clear, settle',short:'Lifecycle',m:{st:'trade → clear → settle'},
  b:'Clicking buy is only the start. The trade is agreed in microseconds, but the shares and cash actually change hands later. In between, the trade is <b>cleared</b>: matched, confirmed, netted and guaranteed. Then it <b>settles</b>, today one business day after the trade in the US (<b>T+1</b>).'},
 {k:'technique',t:'The central counterparty',short:'CCP',
  b:'A <b>central counterparty</b> steps into every trade: it becomes the buyer to every seller and the seller to every buyer (novation, the same idea as the futures clearinghouse in lesson 3.1). If one broker fails, the CCP still makes everyone else whole, using the collateral it collected.'},
 {k:'math',t:'Netting and T+1',short:'Netting',m:{net:'≈98% less to move'},
  b:'Broker A’s clients bought 820,000 KOPI and sold 790,000 today across thousands of trades. After <b>netting</b>, A only has to receive 30,000 shares tomorrow. Netting is why the plumbing works at all. In May 2024 the US cut the settlement cycle from two days to one, shrinking the risk window.'},
 {k:'risk',t:'When margin calls bite',short:'Jan 2021',m:{st:'collateral call'},
  b:'CCPs collect collateral from brokers based on the risk in their unsettled trades. When GameStop’s price and volume exploded in January 2021, the deposits some brokers had to post jumped by billions overnight. Several restricted customers from buying the stock, not by choice of the exchange but because they could not fund the clearing call in time.'}
]});

/* ======================================================= index rebalancing */
ML.add({id:'index-rebalancing',title:'Index Inclusion & Rebalancing',min:9,lvl:'Intermediate',
sub:'When a stock joins an index, passive funds must buy it on a known date. Everyone knows, and prices it in.',
keys:'index inclusion index rebalancing S&P 500 addition passive investing index funds forced buying reconstitution front running Tesla 2020',
learn:['How passive funds track an index','The inclusion announcement','Trading into the effective date','Why the effect has shrunk'],
cheat:['Index funds must hold each member at its index weight, so additions and deletions force trades.','Announcements come days before the <b>effective date</b>; funds trade at that date’s close to minimise tracking error.','Prices tend to jump on announcement and drift into the effective date; part reverses afterwards.','Arbitrageurs pre-position, so much of the move happens before the passive funds trade.'],
met:[['buy','Forced buying','layers']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(220,130,280,80,'NUSA100 index','blue',{hot:1,sub:'KOPI added at 0.8% weight'}),g.box(640,130,280,80,'Funds tracking it','green',{hot:1,sub:'$300B passive assets'}));
    s.push(g.A(360,130,500,130,{c:'edge'}),g.table(220,260,[{t:'Required KOPI purchases',w:300,a:'l'},{t:'',w:160}],[{c:['$300B × 0.8%','$2.4B']},{c:['÷ $40 per share','60M shares']},{c:['vs daily volume (6M)','10 days of volume'],b:1,tone:'red'}],{rh:36}));
  }else if(si===1||si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-5,15],yr:[38,48],nx:10,ny:5,xl:'trading days from announcement',title:'KOPI around its index inclusion (stylised)'});
    const pts=U.range(21).map(i=>{const d=i-5;return [d,d<0?40:d===0?43:d<=7?43+2.4*d/7:45.4-1.6*(1-Math.exp(-(d-7)/2))]});
    s.push(P.svg,P.line(pts,'green',{w:3}),g.band(P,-.2,.2,'yellow','announce'),g.band(P,6.8,7.2,'purple','effective'),g.yt(P,[38,40,42,44,46,48],v=>'$'+v));
    if(si===2)s.push(g.panel(540,250,'Effective-date close',['passive funds buy in the auction','arbitrageurs sell to them','price drifts back after'],'purple',{w:260}));
  }else{
    s.push(g.panel(70,70,'Then',['inclusion jumps were large','and largely permanent'],'gray',{w:340}),g.panel(470,70,'Now',['smaller, faster, partly reversed','hedge funds pre-position','index providers announce earlier'],'green',{w:330}),g.box(430,320,560,70,'Tesla joined the S&P 500 in December 2020','yellow',{hot:1,sub:'one of the largest index trades ever, executed in the closing auction'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Forced, predictable buying',short:'Setup',m:{buy:'60M shares'},
  b:'The NUSA100 index adds KOPI at a 0.8% weight. Funds tracking it hold $300 billion, so they must buy about $2.4 billion of KOPI, around ten days of normal volume. They don’t buy because KOPI is cheap; they buy because the index says so, on a date everyone knows.'},
 {k:'insight',t:'Announcement jump',short:'Announcement',
  b:'The price jumps on the announcement day: traders know a wall of buying is coming and buy first, expecting to sell to the index funds later. KOPI then drifts higher as arbitrageurs build positions ahead of the effective date.'},
 {k:'technique',t:'The effective date',short:'Effective date',
  b:'Passive funds want to match the index exactly, so they buy at the <b>effective-date close</b>, in the closing auction (lesson 7.2). Arbitrageurs sell them the shares they accumulated. Afterwards, with the forced buying over, part of the move fades.'},
 {k:'recap',t:'A shrinking edge',short:'Today',
  b:'As this trade became famous, more money pre-positioned for it and the excess return shrank. The mechanics still matter: Tesla’s addition to the S&P 500 in December 2020 required one of the largest index trades ever, and it was absorbed largely in a single closing auction.'}
]});

})();
