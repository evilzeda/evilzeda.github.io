/* 06 · Liquidity & Market Impact */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const ADV=6e6,SIG=.02; // KOPI: 6M shares a day, 2% daily volatility

/* ======================================================= liquidity vacuum */
const DEEP=E.book(40,{seed:4,levels:12,base:600,grow:150});
const THIN=(()=>{const b=JSON.parse(JSON.stringify(E.book(40,{seed:4,levels:12,base:600,grow:150})));const keep=[1,0,0,1,0,0,0,1,0,0,0,1];b.bids=b.bids.map((x,i)=>[x[0],keep[i]?Math.round(x[1]*.25/10)*10:0]);b.asks=b.asks.map((x,i)=>[x[0],Math.round(x[1]*.5/10)*10]);return b})();
ML.add({id:'liquidity-vacuum',title:'Liquidity Vacuums & Flash Crashes',min:11,lvl:'Intermediate',
sub:'When market makers pull their quotes at once, the book empties and an ordinary order can gap the price.',
keys:'liquidity vacuum flash crash May 6 2010 stub quotes market makers withdraw quotes circuit breaker limit up limit down LULD gap',
learn:['Normal depth absorbs normal orders','Why liquidity providers withdraw together','How a thin book gaps the price','The 2010 Flash Crash','Circuit breakers and LULD bands'],
cheat:['A <b>liquidity vacuum</b> is a sudden collapse in resting orders: the book looks deep until the moment it is needed.','Market makers withdraw when volatility, uncertainty or adverse selection spike, and they tend to do it together.','In a thin book, a sell order that would normally move the price a few cents walks many levels: prices <b>gap</b>.','<b>6 May 2010</b>: US stocks fell about 9% and largely recovered within minutes; some stocks printed at a penny. Afterwards came single-stock circuit breakers and <b>Limit Up-Limit Down</b> bands.'],
met:[['dep','Bid depth (12 lvls)','layers'],['gap','Price after sell','alert']],
hero:2,
draw(si,g){
  const s=[];const tot=b=>b.bids.reduce((a,x)=>a+x[1],0);
  if(si===0){
    const w=E.walk(DEEP,'sell',5000);
    s.push(g.ladder(110,40,DEEP,{n:8,w:320,filled:{bid:w.fills.map(f=>f[1])},hiBid:new Set(w.fills.map((_,i)=>i)),dimSide:'ask',rh:21}));
    s.push(g.panel(510,70,'Normal afternoon',[`${F.n(tot(DEEP))} shares bid in 12 levels`,'market sell 5,000 shares',`fills down to ${w.worst.toFixed(2)}`,`average ${w.avg.toFixed(3)}`],'green',{w:290}));
  }else if(si===1){
    s.push(g.box(150,120,200,60,'Fed headline','red',{hot:1,sub:'14:30'}),g.box(150,240,200,60,'Volatility spikes','orange',{hot:1}),g.box(150,360,200,60,'Data feed lag','gray',{hot:1}));
    s.push(g.A(255,120,420,230,{c:'red'}),g.A(255,240,420,240,{c:'orange'}),g.A(255,360,420,250,{c:'gray'}));
    s.push(g.box(610,240,330,120,'Market makers pull quotes','purple',{hot:1,sub:'can’t price risk → step back'}));
    s.push(g.panel(470,330,'Why all at once?',['same models, same signals','losses on inventory hurt more','no obligation to quote (most firms)'],'yellow',{w:290}));
  }else if(si===2){
    const w=E.walk(THIN,'sell',5000);
    s.push(g.ladder(110,40,THIN,{n:8,w:320,filled:{bid:w.fills.map(f=>f[1])},hiBid:new Set(w.fills.map((_,i)=>i)),dimSide:'ask',rh:21,max:Math.max(...DEEP.bids.slice(0,8).map(x=>x[1]))}));
    s.push(g.panel(510,70,'Same order, empty book',[`${F.n(tot(THIN))} shares bid in 12 levels`,'market sell 5,000 shares',w.left>0?`all bids gone by ${w.worst.toFixed(2)}`:`fills down to ${w.worst.toFixed(2)}`,w.left>0?`${F.n(w.left)} shares left with no buyer`:''],'red',{w:290}));
    s.push(g.panel(510,250,'Gap',['the next trade prints far below','stop-losses trigger → more market sells','→ the vacuum feeds itself'],'red',{w:290}));
  }else if(si===3){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,90],yr:[-.1,.01],nx:9,ny:11,xl:'minutes after 14:00, 6 May 2010 (stylised)',title:'US stock index, intraday: the Flash Crash'});
    const pts=U.range(91).map(m=>[m,m<30?-.03*m/30:m<46?-.03-.06*Math.pow((m-30)/16,1.6):m<70?-.09+.06*Math.pow((m-46)/24,.7):-.03+.004*Math.sin(m)]);
    s.push(P.svg,P.line([[0,0],[90,0]],'gray',{cls:'dash thin'}),P.line(pts,'red',{w:3}),g.yt(P,[-.1,-.05,0],v=>F.p(v,0)),g.xt(P,[0,30,45,60,90],v=>v));
    s.push(g.band(P,30,46,'red','~15 min'),g.pill(P.sx(46),P.sy(-.09)+20,'≈ −9% at the low','red'),g.panel(470,230,'What happened (SEC/CFTC report)',['a large fund sold ~$4.1B of index futures','HFTs passed contracts back and forth','buyers vanished; stub quotes executed','some shares printed at $0.01'],'yellow',{w:300}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,30],yr:[35,45],nx:6,ny:5,xl:'minutes',title:'Limit Up-Limit Down: a 5% band around the reference price'});
    const pts=[[0,40],[5,39.6],[8,38.5],[10,38.02],[15,38.02],[15.1,38.6],[20,39.2],[30,39.5]];
    s.push(P.svg,g.poly([[P.sx(0),P.sy(42)],[P.sx(30),P.sy(42)],[P.sx(30),P.sy(38)],[P.sx(0),P.sy(38)]],'green',.15),P.line([[0,42],[30,42]],'green',{cls:'dash'}),P.line([[0,38],[30,38]],'green',{cls:'dash'}),P.line(pts,'blue',{w:3}),g.band(P,10,15,'yellow','trading pause'),g.yt(P,[35,38,40,42,45],v=>'$'+v));
    s.push(g.panel(560,70,'Defences since 2010',['LULD price bands per stock','market-wide circuit breakers','  (7%, 13%, 20% falls)','stub quotes banned','some exchanges add speed bumps'],'green',{w:270}),g.panel(560,270,'Still happens',['Aug 2015: ETFs at deep discounts','Oct 2014: Treasury “flash rally”','crypto: no circuit breakers at all'],'red',{w:270}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Depth absorbs normal orders',short:'Normal',m:{dep:F.n(DEEP.bids.reduce((a,x)=>a+x[1],0)),gap:E.walk(DEEP,'sell',5000).worst.toFixed(2)},
  b:'On a normal afternoon the KOPI book has thousands of shares bid at every cent. A 5,000-share market sell eats a few levels and moves the price a few cents. Nobody notices.'},
 {k:'problem',t:'Liquidity providers step back together',short:'Withdrawal',
  b:'A surprise headline hits. Volatility spikes, data feeds lag, and every market maker’s risk model says the same thing: you can’t price this right now. Most have no obligation to keep quoting, so they cancel. Liquidity is provided voluntarily, and it is withdrawn at exactly the moment it is most wanted.',
  n:['Shock arrives','Uncertainty and adverse-selection risk jump','Makers widen, then cancel','The visible book empties within seconds']},
 {k:'math',t:'The vacuum: an ordinary order gaps the price',short:'The gap',m:{dep:F.n(THIN.bids.reduce((a,x)=>a+x[1],0)),gap:'gapped'},
  b:'The same 5,000-share sell now finds only scattered bids. It walks straight through empty price levels, so trades print far below the last price. Those prints trigger stop-loss orders, which are market sells too, and the move feeds itself. Same order, very different book.',
  ch:['! Visible depth before the shock tells you little about depth during it']},
 {k:'history',t:'6 May 2010: the Flash Crash',short:'Flash Crash',
  b:'At about 14:32 New York time, a large fund began selling roughly $4.1 billion of S&P 500 futures through an algorithm that only watched volume. High-frequency traders bought and quickly resold contracts to each other, real buyers disappeared, and US stocks fell about 9% within minutes before recovering most of it. Some shares traded at a penny against placeholder “stub quotes”.'},
 {k:'solution',t:'Circuit breakers and price bands',short:'Defences',
  b:'Regulators responded with single-stock circuit breakers, then <b>Limit Up-Limit Down</b>: if a stock tries to trade outside a band around its recent price, trading pauses for a few minutes so liquidity can return. Market-wide halts trigger at 7%, 13% and 20% index falls. Vacuums still happen, but they now hit a wall instead of a penny.'}
]});

/* ======================================================= square-root law */
const MO=(()=>{const r=U.rng(77);return U.range(160).map(()=>{const q=Math.pow(10,-3.5+r()*3.2);return {x:q,y:E.sqrtImpact(q,1,SIG)*Math.exp(U.gauss(r)*.45)}})})();
ML.add({id:'sqrt-impact',title:'The Square-Root Impact Law',min:10,lvl:'Advanced',
sub:'Across stocks, futures and crypto, the price impact of a large order grows with the square root of its size.',
keys:'square root law market impact metaorder participation rate ADV daily volume impact cost concave Almgren',
learn:['Measuring impact of metaorders','The formula: Y · σ · √(Q/V)','Why bigger orders cost more per share','Where the law holds and where it bends'],
cheat:['A <b>metaorder</b> is one big decision executed as many child orders over hours or days.','Empirically, peak impact ≈ <b>Y · σ_daily · √(Q ÷ V)</b>, with Q the order size, V daily volume, Y ≈ 0.5–1.','Concave: 4× the size → 2× the impact per share, but 8× the total cost.','Found across equities, futures, FX, options and Bitcoin; it bends for tiny orders (spread dominates) and huge ones (> ~20–30% of volume).'],
met:[['q','Order','brief'],['imp','Impact','alert'],['cost','Total cost','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-3.5,-.3],yr:[-4.2,-1.2],nx:4,ny:3,xl:'order size ÷ daily volume (log scale)',title:'160 metaorders: impact vs size'});
    s.push(P.svg,P.pts(MO.map(m=>({x:Math.log10(m.x),y:Math.log10(m.y),c:'blue'})),3.5),g.xt(P,[-3,-2,-1],v=>F.p(Math.pow(10,v),v<-2?2:1)),g.yt(P,[-4,-3,-2],v=>Math.pow(10,v)*1e4+'bp'));
    if(si===0)s.push(P.line([[-3.5,Math.log10(E.sqrtImpact(Math.pow(10,-3.5),1,SIG))],[-.3,Math.log10(E.sqrtImpact(Math.pow(10,-.3),1,SIG))]],'red',{w:2.8}),g.pill(P.sx(-1.2),P.sy(Math.log10(E.sqrtImpact(Math.pow(10,-1.2),1,SIG)))-20,'slope ½: square root','red'));
  }else if(si===1){
    s.push(g.box(430,90,560,70,'impact  ≈  Y · σ · √( Q ÷ V )','purple',{hot:1,fs:15}));
    s.push(g.table(150,190,[{t:'KOPI: buy 600,000 shares',w:330,a:'l'},{t:'',w:200}],[{c:['Q ÷ V  (600k ÷ 6M daily)','10% of a day']},{c:['σ  daily volatility','2.0%']},{c:['Y  (fitted constant)','0.7']},{c:['impact ≈ 0.7 × 2% × √0.10',F.p(E.sqrtImpact(6e5,ADV,SIG),2)],b:1,tone:'yellow'},{c:['≈ in dollars per share','$'+(40*E.sqrtImpact(6e5,ADV,SIG)).toFixed(3)]}],{rh:36}));
  }else if(si===2){
    const sz=[6e4,1.5e5,6e5,2.4e6];
    s.push(g.table(90,60,[{t:'Order size',w:150,a:'l'},{t:'% of ADV',w:110},{t:'Impact/share',w:140},{t:'Total cost',w:140},{t:'Cost × vs 60k',w:140}],sz.map(q=>{const i=E.sqrtImpact(q,ADV,SIG),c=q*40*i,c0=6e4*40*E.sqrtImpact(6e4,ADV,SIG);return {c:[F.n(q),F.p(q/ADV,0),F.p(i,2),F.d(c,0),(c/c0).toFixed(1)+'×'],hi:q===6e5}}),{rh:38}));
    s.push(g.panel(90,290,'Concave impact, convex cost',['4× the size → 2× the impact per share','but 8× the total dollars paid'],'yellow',{w:400}),g.panel(530,290,'So funds',['split orders across days','cap size at a % of volume'],'green',{w:270}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,.4],yr:[0,.012],nx:8,ny:4,xl:'order size ÷ daily volume',title:'Square-root vs linear impact models'});
    s.push(P.svg,P.fn(x=>E.sqrtImpact(x,1,SIG),'purple',{w:3}),P.fn(x=>E.sqrtImpact(.1,1,SIG)*x/.1,'gray',{w:2,cls:'dash'}),g.yt(P,[0,.004,.008,.012],v=>F.p(v,1)),g.xt(P,[0,.1,.2,.3,.4],v=>F.p(v,0)));
    s.push(g.band(P,0,.003,'yellow','spread'),g.band(P,.25,.4,'red','law bends'),g.pill(P.sx(.33),P.sy(E.sqrtImpact(.1,1,SIG)*3.3)-16,'linear','gray'),g.pill(P.sx(.1),P.sy(E.sqrtImpact(.1,1,SIG))-18,'square root','purple'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Measure many big orders',short:'The data',
  b:'Researchers took thousands of <b>metaorders</b>, large orders executed as many small child orders, and measured how far the price moved by the time each one finished. Plotted on log scales against size (as a fraction of daily volume), they line up with slope ½. The same shape appears in stocks, futures, FX and Bitcoin.'},
 {k:'math',t:'The formula',short:'Formula',m:{q:'600k KOPI',imp:F.p(E.sqrtImpact(6e5,ADV,SIG),2)},
  b:`Impact ≈ <b>Y · σ · √(Q ÷ V)</b>: proportional to the stock’s daily volatility and to the square root of the order’s share of daily volume, with Y a constant near 0.5–1. Buying 600,000 KOPI, 10% of a day’s volume, should push the price up about ${F.p(E.sqrtImpact(6e5,ADV,SIG),2)}.`},
 {k:'insight',t:'Bigger orders cost more per share',short:'Concave',m:{cost:F.d(6e5*40*E.sqrtImpact(6e5,ADV,SIG),0)},
  b:'Because impact grows with √size, quadrupling an order doubles the impact per share and multiplies the total dollar cost by eight. This is why large funds care about capacity: a strategy that works with $10M can stop working with $1B, purely because of impact.'},
 {k:'tradeoff',t:'Where it bends',short:'Limits',
  b:'For tiny orders the spread dominates and impact is roughly flat; for orders above roughly a quarter of daily volume, the law breaks down and liquidity vacuums take over. In between, the square root beats the older linear models, and it is the starting point for every execution cost estimate (lesson 6.6).'}
]});

/* ======================================================= temporary vs permanent impact */
const MP=(()=>{const r=U.rng(5);const a=[];for(let t=0;t<=120;t++){const peak=E.sqrtImpact(6e5,ADV,SIG);const v=t<=60?peak*Math.sqrt(t/60):peak*(.62+.38*Math.exp(-(t-60)/14));a.push([t,v+(t?U.gauss(r)*.0002:0)])}return a})();
ML.add({id:'temp-perm-impact',title:'Temporary vs Permanent Impact',min:10,lvl:'Advanced',
sub:'Part of a big order’s impact fades once it stops; part stays. And the book refills at its own speed.',
keys:'temporary impact permanent impact market resilience decay propagator information leakage order book refill',
learn:['The impact path of a metaorder','Temporary vs permanent','Resilience: how fast the book refills','What it means for traders'],
cheat:['During execution the price drifts in the order’s direction; after it ends, part of the move reverts.','<b>Temporary impact</b> is the cost of demanding liquidity now; it decays as the book refills.','<b>Permanent impact</b> is what the market learns from the trade (information); empirically about ⅔ of the peak.','<b>Resilience</b> = how quickly depth and price recover after a sweep; trading faster than resilience allows is expensive.'],
met:[['pk','Peak impact','alert'],['pm','Permanent','lock']],
draw(si,g){
  const s=[];const pk=E.sqrtImpact(6e5,ADV,SIG);
  if(si<=1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,120],yr:[0,.006],nx:8,ny:3,xl:'minutes',title:'KOPI price vs start, while buying 600k shares (minutes 0–60) and after'});
    s.push(P.svg,g.band(P,0,60,'blue','buying'),P.line(MP,'purple',{w:3}),g.yt(P,[0,.002,.004,.006],v=>F.p(v,1)));
    if(si===1){s.push(P.line([[0,pk*.62],[120,pk*.62]],'green',{cls:'dash',w:2}),g.A(P.sx(66),P.sy(pk),P.sx(66),P.sy(pk*.62),{c:'orange',l:'temporary: reverts',lt:'orange',lx:75}),g.A(P.sx(110),P.sy(0),P.sx(110),P.sy(pk*.62),{c:'green',l:'permanent',lt:'green',lx:-50}))}
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-10,120],yr:[0,1.1],nx:13,ny:4,xl:'seconds after a sweep',title:'Book depth (share of normal) after a large order sweeps 5 levels'});
    s.push(P.svg,g.lines(P,[{pts:U.range(131).map(i=>{const t=i-10;return [t,t<0?1:1-.85*Math.exp(-t/8)]}),c:'green',l:'resilient (KOPI)',ly:-6},{pts:U.range(131).map(i=>{const t=i-10;return [t,t<0?1:1-.85*Math.exp(-t/45)]}),c:'red',l:'fragile (Ombak)',ly:14}]),g.yt(P,[0,.5,1],v=>F.p(v,0)),g.xt(P,[0,30,60,90,120]));
  }else{
    s.push(g.panel(70,70,'Trade too fast',['you eat the book before it refills','temporary impact piles up'],'red',{w:340}),g.panel(470,70,'Trade too slowly',['the price drifts away (risk)','others detect you and trade ahead'],'red',{w:330}),g.box(430,300,560,80,'The sweet spot depends on resilience','green',{hot:1,sub:'this trade-off is what execution algorithms optimise (lesson 6.6)'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The impact path',short:'Path',m:{pk:F.p(pk_(),2)},
  b:'Follow the KOPI price while a fund buys 600,000 shares over an hour. It drifts up roughly like the square root of the shares bought so far, peaks when the buying stops, then partly falls back over the next half hour.'},
 {k:'insight',t:'Temporary and permanent',short:'Split',m:{pm:F.p(pk_()*.62,2)},
  b:'The part that reverts is <b>temporary impact</b>: the price of demanding liquidity faster than it naturally arrives. The part that stays is <b>permanent impact</b>: the market updates its view because someone big was buying. Studies find the price typically settles around two-thirds of the peak.',
  ch:['+ Temporary: a liquidity cost you can reduce by trading slower','! Permanent: an information effect you mostly can’t avoid']},
 {k:'technique',t:'Resilience: how fast the book refills',short:'Resilience',
  b:'After a big order sweeps several levels, new limit orders gradually refill them. In a liquid stock like KOPI depth comes back within seconds; in a thin micro-cap it can take minutes. This speed is the book’s <b>resilience</b>, and it sets how fast you can trade without paying for it.'},
 {k:'tradeoff',t:'Too fast vs too slow',short:'Trade-off',
  b:'Trade faster than the book refills and temporary impact stacks up. Trade too slowly and the price may drift away from you, or others may spot the pattern and trade ahead. Balancing the two is the core problem of optimal execution.'}
]});
function pk_(){return E.sqrtImpact(6e5,ADV,SIG)}

/* ======================================================= Kyle's lambda */
const KY=(()=>{const r=U.rng(9);return U.range(140).map(()=>{const f=U.gauss(r)*20000;return {x:f,y:f*2.2e-6+U.gauss(r)*.012}})})();
ML.add({id:'kyle-lambda',title:'Kyle’s Lambda',min:10,lvl:'Advanced',
sub:'A market maker who can’t tell informed from noise traders moves the price in proportion to net order flow.',
keys:'kyle lambda price impact coefficient informed trader noise trader market depth amihud illiquidity order flow',
learn:['Insider, noise traders and a market maker','Price moves with net order flow','What sets lambda','Amihud: a practical illiquidity measure'],
cheat:['Kyle (1985): one informed trader, many noise traders, a market maker who sees only the <b>total</b> order flow.','The maker sets price = expected value + <b>λ × net order flow</b>; λ (lambda) is the price impact per share.','λ = σ_v ÷ (2σ_u): more uncertainty about value raises it, more noise trading lowers it. 1/λ is “market depth”.','In practice, <b>Amihud illiquidity</b> = average |daily return| ÷ dollar volume is a common proxy.'],
met:[['lam','λ','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(140,130,'Insider','red',{sub:'knows KOPI is worth more'}),g.actor(140,330,'Noise traders','gray',{sub:'trade for other reasons'}));
    s.push(g.box(460,230,200,90,'Net order flow','yellow',{hot:1,sub:'buys − sells, anonymous'}),g.box(730,230,190,90,'Market maker','blue',{hot:1,sub:'sets the price'}));
    s.push(g.A(180,140,355,215,{c:'red'}),g.A(180,320,355,245,{c:'gray'}),g.A(565,230,630,230,{c:'edge'}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-60000,60000],yr:[-.2,.2],nx:6,ny:4,xl:'net order flow (shares, 5-minute buckets)',title:'KOPI: price change vs net order flow'});
    s.push(P.svg,P.pts(KY.map(k=>({x:k.x,y:k.y,c:'blue'})),3.5),P.line([[-60000,-.132],[60000,.132]],'red',{w:2.8}),g.yt(P,[-.2,-.1,0,.1,.2],v=>(v>0?'+':'')+'$'+v.toFixed(2)),g.xt(P,[-60000,-30000,0,30000,60000],v=>F.n(v/1000)+'k'),g.pill(P.sx(35000),P.sy(.077)-22,'slope λ ≈ $0.22 per 100k shares','red'));
  }else if(si===2){
    s.push(g.box(430,80,440,64,'λ  =  σ_v  ÷  ( 2 · σ_u )','purple',{hot:1,fs:15}));
    s.push(g.bars(150,190,560,180,[2.2,1.1,.55],{labels:['noise flow ×1','×2','×4'],c:['red','orange','green'],fmt:v=>'λ '+v.toFixed(2),gap:70}));
    s.push(g.T(430,440,'more noise trading hides the insider → each share moves the price less',{a:'middle',cls:'m'}));
  }else{
    s.push(g.table(120,70,[{t:'Amihud illiquidity (one month)',w:280,a:'l'},{t:'KOPI',w:140},{t:'Ombak Surf',w:140}],[{c:['avg |daily return|','1.4%','4.0%']},{c:['avg dollar volume','$240M','$0.8M']},{c:['|r| ÷ $volume (per $M)','0.006%','5.0%'],b:1,tone:'yellow'},{c:['→ $1M of buying moves price','~0.01%','~5%']}],{rh:40}));
    s.push(g.panel(120,290,'Why it is used',['only needs daily prices and volume','works for any stock, any decade'],'green',{w:400}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Who is trading?',short:'Setup',
  b:'Albert Kyle’s 1985 model has three players: one <b>insider</b> who knows what KOPI is really worth, many <b>noise traders</b> who buy and sell for unrelated reasons (rebalancing, cash needs), and a <b>market maker</b> who sees only the anonymous total of everyone’s orders.'},
 {k:'math',t:'Price follows net flow',short:'Lambda',m:{lam:'$0.22 / 100k sh'},
  b:'The market maker can’t tell who is who, so it treats every net buy as partly informed and raises the price in proportion: Δprice = <b>λ × net flow</b>. Plot five-minute KOPI price changes against net order flow and you see exactly that: a noisy cloud with a clear slope. That slope is <b>Kyle’s lambda</b>; its inverse is market depth.'},
 {k:'insight',t:'What sets lambda',short:'Drivers',m:{lam:'falls with noise'},
  b:'In equilibrium λ = σ_v ÷ (2σ_u): the more uncertain the true value, the more the maker must react; the more noise trading there is to hide behind, the less any one order reveals. That is why liquid, widely traded stocks have low impact, and why the insider trades gradually so information enters the price slowly.'},
 {k:'technique',t:'Amihud’s practical measure',short:'Amihud',
  b:'Estimating λ needs trade-by-trade data. Yakov Amihud proposed a simple proxy: average absolute daily return divided by dollar volume, the price move per dollar traded. It is crude, but it ranks stocks sensibly and lets researchers study illiquidity over long histories.'}
]});

/* ======================================================= order flow imbalance */
const OF=(()=>{const r=U.rng(31);return U.range(150).map(()=>{const o=U.gauss(r)*900;return {x:o,y:o/2400*.01+U.gauss(r)*.0025}})})();
const OFT=(()=>{const r=U.rng(8);let c=0,p=40;const a=[];for(let t=0;t<=60;t++){const o=(t>20&&t<38?500:0)+U.gauss(r)*350;c+=o;p+=o/2400*.01+U.gauss(r)*.002;a.push({t,c,p})}return a})();
ML.add({id:'order-flow-imbalance',title:'Order Flow Imbalance',min:10,lvl:'Advanced',
sub:'Count what happens at the best bid and ask, and you get a signal that explains most short-term price moves.',
keys:'order flow imbalance OFI best bid best ask queue size short term price prediction high frequency Cont Kukanov Stoikov',
learn:['Scoring events at the best quotes','OFI vs mid-price change','Imbalance leads the price','Who uses it and its limits'],
cheat:['<b>OFI</b> sums signed changes at the top of the book: more bid size or a higher bid (+); less bid size (−); more ask size (−); less ask size or a lower ask (+).','Over short intervals, Δmid ≈ OFI ÷ depth: a near-linear relationship (Cont, Kukanov & Stoikov, 2014).','A simpler version, <b>queue imbalance</b> = (bid size − ask size) ÷ (bid + ask), predicts the next tick.','Signals decay within seconds to minutes and are fought over by high-frequency traders and market makers.'],
met:[['ofi','OFI','trend'],['dm','Δ mid','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,60,[{t:'Event at the top of the book',w:380,a:'l'},{t:'OFI contribution',w:200}],[{c:['new buy order joins the best bid (+500)','+500'],cc:[null,'green']},{c:['bid cancelled or hit (−300)','−300'],cc:[null,'red']},{c:['new sell order joins the best ask (+400)','−400'],cc:[null,'red']},{c:['best ask lifted by a buyer (−700)','+700'],cc:[null,'green']},{c:['net OFI over the interval','+500'],b:1,top:1,tone:'green'}],{rh:40}));
    s.push(g.panel(80,320,'Intuition',['buying pressure = bids growing, asks shrinking','selling pressure = the opposite'],'yellow',{w:440}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-3000,3000],yr:[-.02,.02],nx:6,ny:4,xl:'OFI over 10 seconds (shares)',title:'KOPI: mid-price change vs order flow imbalance'});
    s.push(P.svg,P.pts(OF.map(o=>({x:o.x,y:o.y,c:'purple'})),3.5),P.line([[-3000,-.0125],[3000,.0125]],'red',{w:2.8}),g.yt(P,[-.02,-.01,0,.01,.02],v=>(v>0?'+':'')+(v*100).toFixed(0)+'¢'),g.xt(P,[-3000,-1500,0,1500,3000],v=>F.n(v)),g.pill(P.sx(1700),P.sy(.0071)-22,'slope ≈ 1 ÷ depth at the top','red'));
  }else if(si===2){
    const P1=g.plot({x:80,y:40,w:640,h:170,xr:[0,60],yr:[Math.min(...OFT.map(o=>o.p))-.01,Math.max(...OFT.map(o=>o.p))+.01],nx:6,ny:2,title:'KOPI mid price'});
    const P2=g.plot({x:80,y:260,w:640,h:150,xr:[0,60],yr:[Math.min(...OFT.map(o=>o.c))-500,Math.max(...OFT.map(o=>o.c))+500],nx:6,ny:2,xl:'seconds',title:'Cumulative OFI'});
    s.push(P1.svg,P2.svg,g.band(P1,20,38,'green','buying pressure'),g.band(P2,20,38,'green',''),P1.line(OFT.map(o=>[o.t,o.p]),'blue',{w:2.6}),P2.line(OFT.map(o=>[o.t,o.c]),'purple',{w:2.6}),g.yt(P1,[P1.yr[0],P1.yr[1]],v=>'$'+v.toFixed(2)),g.yt(P2,[0],v=>'0'));
  }else{
    s.push(g.box(250,140,320,80,'Queue imbalance','purple',{hot:1,sub:'(bid size − ask size) ÷ (bid + ask)'}),g.box(650,140,300,80,'+0.6','green',{hot:1,sub:'next move more likely up'}));
    s.push(g.A(410,140,500,140,{c:'edge'}),g.panel(90,270,'Who uses it',['market makers skew quotes on it (1.4)','execution algos time child orders'],'green',{w:340}),g.panel(470,270,'Limits',['decays in seconds to minutes','crowded: everyone fast sees it','spoofing can fake it (6.7)'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Score the top of the book',short:'Definition',m:{ofi:'+500'},
  b:'Watch only the best bid and ask. Every event is scored: a new bid or a growing bid queue counts as buying pressure (+); a cancelled bid or a growing ask queue counts as selling pressure (−); an ask getting lifted counts as buying. Summed over an interval, that is <b>order flow imbalance</b>.'},
 {k:'math',t:'OFI explains short-term moves',short:'Regression',m:{dm:'≈ OFI ÷ depth'},
  b:'Plot ten-second KOPI mid-price changes against OFI and the relationship is close to a straight line: the price moves by OFI divided by the depth at the top of the book. Cont, Kukanov and Stoikov (2014) found this explains a large share of short-term price variance, far more than trade volume alone.'},
 {k:'insight',t:'Imbalance leads the price',short:'Leads',
  b:'When buyers keep adding bids and lifting asks, cumulative OFI climbs and the price follows. Because queues usually change a moment before the price ticks, imbalance carries a little predictive power about the next few ticks.'},
 {k:'tradeoff',t:'Users and limits',short:'Limits',
  b:'The simplest version, <b>queue imbalance</b>, compares bid and ask sizes: a heavy bid queue suggests the next move is up. Market makers use it to skew quotes and execution algorithms use it to time orders. But the signal is short-lived, fiercely competed for, and can be faked by spoofers (lesson 6.7).'}
]});

/* ======================================================= execution algorithms */
const VOL=U.range(13).map(i=>{const x=i/12;return 1.6-2.4*x+2.6*x*x});const VS=VOL.reduce((a,b)=>a+b,0);
const FR=(()=>{const X=6e5,out=[];for(let k=0;k<=3;k+=.25){const sl=E.acSchedule(X,13,k);let c=[];for(let sd=1;sd<=160;sd++)c.push(E.execSim(sl,{seed:sd}).cost/X/40);const m=c.reduce((a,b)=>a+b)/c.length,v=Math.sqrt(c.reduce((a,b)=>a+(b-m)**2,0)/c.length);out.push({k,m,v})}return out})();
ML.add({id:'execution-algos',title:'VWAP, TWAP & Implementation Shortfall',min:12,lvl:'Advanced',
sub:'How large orders are actually traded: sliced over time by algorithms that balance market impact against risk.',
keys:'execution algorithm VWAP TWAP implementation shortfall Almgren Chriss participation rate slicing child orders transaction cost analysis TCA',
learn:['The execution problem','TWAP: equal slices in time','VWAP: follow the volume curve','Implementation shortfall and the efficient frontier','Measuring execution cost (TCA)'],
cheat:['<b>TWAP</b> splits an order into equal slices over a time window.','<b>VWAP</b> slices in proportion to expected volume (heavy at the open and close) to match the day’s volume-weighted price.','<b>Implementation shortfall</b> (Almgren–Chriss) trades off impact cost against price risk: risk-averse schedules front-load.','<b>TCA</b> measures slippage vs the decision price: delay, impact, timing and fees.'],
met:[['ord','Order','brief'],['cost','Exp. cost','dollar'],['risk','Risk (1σ)','alert']],
hero:3,
draw(si,g){
  const s=[];const X=6e5,lab=U.range(13).map(i=>['9:30','','10:30','','11:30','','12:30','','13:30','','14:30','','15:30'][i]);
  if(si===0){
    s.push(g.box(430,80,520,60,'Ombak Capital: buy 600,000 KOPI today (10% of ADV)','orange',{hot:1}));
    s.push(g.panel(80,180,'All at once',['one 600k market order','impact ≈ 1.5% (walks the book)','no risk of the price drifting'],'red',{w:340}),g.panel(450,180,'Spread over the day',['13 slices of ~46k','impact ≈ 0.2%','but KOPI may move ±1.5% meanwhile'],'blue',{w:340}));
    s.push(g.T(430,370,'Faster = more impact, less risk. Slower = less impact, more risk.',{a:'middle',cls:'b'}));
  }else if(si===1||si===2){
    const sl=si===1?U.range(13).map(()=>X/13):VOL.map(v=>X*v/VS);
    s.push(g.T(430,40,si===1?'TWAP: equal child orders every 30 minutes':'VWAP: child orders follow the expected intraday volume curve',{a:'middle',cls:'b'}));
    s.push(g.bars(90,80,680,290,sl,{labels:lab,c:si===1?'blue':'green',fmt:v=>F.n(v/1000)+'k',gap:10}));
    if(si===2)s.push(g.pill(150,95,'open: heavy volume','green'),g.pill(700,95,'close: heavy volume','green'));
  }else if(si===3){
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[.009,.0165],yr:[.0018,.0035],nx:5,ny:4,xl:'risk: std dev of cost (y: expected cost)',title:'Efficient frontier of execution schedules'});
    s.push(P.svg,P.line(FR.map(f=>[f.v,f.m]),'purple',{w:3}),P.pts(FR.filter((_,i)=>i%4===0).map(f=>({x:f.v,y:f.m,c:'purple'})),5),g.xt(P,[.01,.0125,.015],v=>F.p(v,2)),g.yt(P,[.002,.0025,.003,.0035],v=>F.p(v,2)));
    s.push(g.pill(P.sx(FR[0].v)-90,P.sy(FR[0].m)-22,'TWAP: cheapest, riskiest','blue'),g.pill(P.sx(FR[FR.length-1].v)+30,P.sy(FR[FR.length-1].m)-18,'front-loaded','red'));
    const sl0=E.acSchedule(X,13,0),sl3=E.acSchedule(X,13,3);
    s.push(g.T(560,70,'Slice sizes',{cls:'b'}),g.bars(560,90,260,120,sl3,{c:'red',fmt:false,gap:3,max:Math.max(...sl3)}),g.T(560,230,'risk-averse (κ = 3)',{cls:'m'}),g.bars(560,250,260,120,sl0,{c:'blue',fmt:false,gap:3,max:Math.max(...sl3)}),g.T(560,390,'TWAP (κ = 0)',{cls:'m'}));
  }else{
    s.push(g.wf(90,70,560,300,[['Decision\nprice',40,'t'],['Delay',.03],['Spread',.02],['Impact',.09],['Timing\n(drift)',-.04],['Fees',.01],['Avg\npaid',40.11,'t']],{fmt:v=>v>=30?'$'+v.toFixed(2):'$'+v.toFixed(2),min:39.85,max:40.2,uc:'red',dc:'green'}));
    s.push(g.panel(680,90,'Shortfall',['$40.11 − $40.00','= 11¢ = 27.5 bp','× 600k = $66,000'],'yellow',{w:160}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'The execution problem',short:'Problem',m:{ord:'600k KOPI'},
  b:'Ombak Capital has decided to buy 600,000 KOPI, a tenth of a normal day’s volume. Send it all at once and it walks the book for about 1.5% of impact. Spread it across the day and impact falls to about 0.2%, but KOPI might move a percent or two against you while you wait. Every execution choice sits on this trade-off.'},
 {k:'technique',t:'TWAP',short:'TWAP',m:{cost:'≈ 20 bp',risk:'≈ 150 bp'},
  b:'The simplest algorithm: split the order into equal slices at equal time intervals, here 13 slices of about 46,000 shares every half hour. <b>TWAP</b> (time-weighted average price) is predictable and minimises impact if liquidity is even, but it ignores when volume actually arrives.'},
 {k:'technique',t:'VWAP',short:'VWAP',
  b:'Volume is U-shaped: heavy at the open and close, quiet at lunch. A <b>VWAP</b> algorithm trades in proportion to expected volume, so each slice is a similar share of the market at that moment. Its benchmark, the day’s volume-weighted average price, is the most common yardstick for institutional trading.'},
 {k:'math',t:'Implementation shortfall',short:'Shortfall',m:{cost:'20 → 27 bp',risk:'150 → 115 bp'},
  b:'Almgren and Chriss (2000) framed execution as an optimisation: minimise expected cost + risk aversion × variance. The answer is a family of schedules. Zero risk aversion gives TWAP; higher risk aversion <b>front-loads</b>, buying more early to cut exposure to price drift. Plot expected cost against risk and you get an efficient frontier, computed here from 160 simulated days per schedule.',
  tip:['Lab','Run the “Execute a big order” simulation to pick your own point on this frontier.']},
 {k:'recap',t:'Measuring it: TCA',short:'TCA',
  b:'After the fact, <b>transaction cost analysis</b> compares the average price paid with the price when the decision was made, and splits the gap into delay, spread, impact, timing luck and fees. Here Ombak paid 27.5 basis points, $66,000 on a $24M order, about the cost the square-root law predicted.'}
]});

/* ======================================================= hidden liquidity */
ML.add({id:'hidden-liquidity',title:'Icebergs, Spoofing & Phantom Depth',min:10,lvl:'Intermediate',
sub:'Visible depth is not the real depth: some orders hide, some are fake, and many vanish before you can trade.',
keys:'iceberg order hidden order spoofing layering phantom liquidity fleeting orders cancel ratio Navinder Sarao Dodd-Frank',
learn:['Iceberg and hidden orders','Spoofing and layering','Phantom (fleeting) liquidity','What it means for reading the book'],
cheat:['<b>Iceberg</b> orders show a small visible size and refill from a hidden reserve; fully <b>hidden</b> orders show nothing.','<b>Spoofing</b>: placing large orders you intend to cancel, to push the price, then trading the other way. Illegal in the US since the 2010 Dodd-Frank Act.','Many quotes are cancelled within milliseconds: <b>phantom liquidity</b> that disappears when you reach for it.','So visible depth can understate (icebergs) or overstate (spoofs, fleeting quotes) what you can actually trade.'],
met:[['vis','Visible','eye'],['real','Executable','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    const bk={bids:[[39.99,500],[39.98,600],[39.97,900],[39.96,700]],asks:[[40.01,300],[40.02,800],[40.03,600],[40.04,900]],bb:39.99,ba:40.01};
    s.push(g.ladder(110,60,bk,{n:4,w:300,hiBid:new Set([0])}),g.R(178,172,280,18,{fill:'none',stroke:'var(--purple)',sw:1.6,dash:'5 4',rx:3}),g.T(465,185,'hidden: 9,500 more',{cls:'b',c:'purple'}));
    s.push(g.panel(520,250,'Iceberg buy 10,000 @ 39.99',['shows 500 at a time','each fill → another 500 appears','sellers keep hitting it…','…and it never seems to shrink'],'purple',{w:300}));
  }else if(si===1){
    s.push(g.timeline(110,120,640,[['Post huge\nfake bids','20,000 sh'],['Others\nsee demand','buy, price ↑'],['Spoofer sells\nfor real','at the high'],['Cancel\nthe bids','in ms']],{on:3,done:3,c:'red'}));
    s.push(g.panel(110,250,'Spoofing is illegal',['US: banned by Dodd-Frank (2010)','UK trader Navinder Sarao pleaded guilty in 2016;','his spoofing contributed to the 2010 Flash Crash'],'red',{w:460}),g.panel(610,250,'Layering',['many fake orders at','several price levels'],'yellow',{w:200}));
  }else if(si===2){
    s.push(g.T(430,40,'KOPI top-of-book: what you see vs what fills when you send an order',{a:'middle',cls:'b'}));
    s.push(g.bars(170,80,520,280,[12000,7200,3100],{labels:['shown on screen','still there 1 ms later','filled at those prices'],c:['gray','orange','green'],fmt:v=>F.n(v),gap:70}));
    s.push(g.T(430,410,'fast traders cancel when they see your order hitting other venues first',{a:'middle',cls:'m'}));
  }else{
    s.push(g.panel(70,70,'Understates real depth',['icebergs and hidden orders','midpoint orders in dark pools (1.6)'],'green',{w:360}),g.panel(470,70,'Overstates real depth',['spoof orders that will cancel','fleeting quotes from fast makers'],'red',{w:340}),g.box(430,300,580,80,'Judge liquidity by what actually trades','blue',{hot:1,sub:'realised impact and fill rates, not the size on the screen'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Icebergs and hidden orders',short:'Icebergs',m:{vis:'500',real:'10,000'},
  b:'A fund wants to buy 10,000 KOPI at $39.99 without advertising it. An <b>iceberg</b> order shows only 500 shares; each time those fill, another 500 appears from the hidden reserve. Some venues also allow fully <b>hidden</b> orders. The visible book understates the real buying interest.'},
 {k:'problem',t:'Spoofing',short:'Spoofing',m:{vis:'20,000 fake'},
  b:'The opposite trick: post large orders you never intend to fill. Huge fake bids make the market look strong, others buy, the price ticks up, the spoofer sells at the higher price and cancels the bids in milliseconds. Spoofing became explicitly illegal in the US under the 2010 Dodd-Frank Act, and a London trader’s spoofing was found to have contributed to the 2010 Flash Crash.',
  n:['Post large fake bids','Other traders read demand and buy','Spoofer sells into the rise','Fake bids cancelled']},
 {k:'insight',t:'Phantom liquidity',short:'Phantom',m:{vis:'12,000',real:'3,100'},
  b:'Even honest quotes are fleeting. Fast market makers cancel within milliseconds when they see your order hit another venue first. Studies of fragmented markets find that a meaningful share of displayed depth is gone by the time a large order arrives. The screen shows the liquidity that existed a moment ago.'},
 {k:'recap',t:'Reading the book honestly',short:'So what',
  b:'Displayed depth can understate liquidity (icebergs, hidden and dark orders) or overstate it (spoofs, fleeting quotes). That is why professionals judge liquidity by what actually executes: fill rates and realised impact. Which brings this course full circle, back to the order book in lesson 1.3.'}
]});

})();
