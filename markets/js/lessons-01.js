/* 01 · Equities & Market Microstructure */
(function(){const U=ML.U,E=ML.MK,F=E.F;

/* ======================================================= market cap */
const PEERS=[['Nusa Telekom',240,'purple'],['Bank Nusa',65,'blue'],['Kopi Nusa',10,'orange'],['Rimba Timber',1.2,'green'],['Ombak Surf',.25,'pink']];
ML.add({id:'market-cap',title:'Market Capitalization',min:7,lvl:'Beginner',
sub:'What the stock market says a whole company is worth: share price times every share outstanding.',
keys:'market cap market capitalization shares outstanding large cap mid cap small cap enterprise value free float',
learn:['Market cap = price × shares outstanding','Why it moves every second','Size buckets: mega, large, mid, small, micro','What market cap is not (enterprise value, free float)'],
cheat:['<b>Market cap = share price × shares outstanding</b>.','It is a live, marked-to-market number: every trade at a new price re-values every share.','Rough US buckets: mega &gt; $200B, large $10–200B, mid $2–10B, small $0.3–2B, micro &lt; $0.3B.','<b>Enterprise value</b> = market cap + debt − cash: the price of the whole business, not just the equity.'],
met:[['px','Share price','dollar'],['sh','Shares out','layers'],['cap','Market cap','pie']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,200,200,90,'Share price','blue',{hot:1,sub:'$40.00 last trade'}),g.T(275,208,'×',{a:'middle',cls:'h'}),g.box(400,200,200,90,'Shares outstanding','purple',{hot:1,sub:'250,000,000'}),g.T(525,208,'=',{a:'middle',cls:'h'}),g.box(680,200,200,90,'Market cap','orange',{hot:1,sub:'$10,000,000,000'}));
    for(let i=0;i<50;i++)s.push(g.R(70+(i%25)*29,300+Math.floor(i/25)*26,22,20,{fill:'var(--purple-bg)',stroke:'var(--edge)',sw:1,rx:3}));
    s.push(g.T(430,370,'each square = 5 million KOPI shares, each priced at the last trade',{a:'middle',cls:'m'}));
  }else if(si===1){
    const px=E.path(120,{s0:40,sig:.018,seed:11});const P=g.plot({x:80,y:50,w:620,h:330,xr:[0,119],yr:[30,52],nx:6,ny:4,title:'KOPI price (left) and market cap (right), 120 trading days'});
    s.push(P.svg,P.line(px.map((v,i)=>[i,v]),'blue',{w:2.6}),g.yt(P,[30,35.5,41,46.5,52],v=>'$'+v.toFixed(0)));
    [30,35.5,41,46.5,52].forEach(v=>s.push(g.T(P.x+P.w+8,P.sy(v)+3,'$'+(v*.25).toFixed(1)+'B',{cls:'m',size:9.5})));
    const hi=px.indexOf(Math.max(...px)),lo=px.indexOf(Math.min(...px));
    s.push(g.pill(P.sx(hi),P.sy(px[hi])-16,'cap $'+(px[hi]*.25).toFixed(1)+'B','green'),g.pill(P.sx(lo),P.sy(px[lo])+18,'cap $'+(px[lo]*.25).toFixed(1)+'B','red'));
  }else if(si===2){
    s.push(g.T(430,40,'Market cap on a log scale, with the usual size buckets',{a:'middle',cls:'b'}));
    const lx=v=>140+(Math.log10(v)+1)*165;
    [['micro',.1,.3,'gray'],['small',.3,2,'green'],['mid',2,10,'yellow'],['large',10,200,'blue'],['mega',200,1000,'purple']].forEach(([l,a,b,c])=>{s.push(g.R(lx(a),70,lx(b)-lx(a),340,{fill:`var(--${c}-bg)`,op:.8}),g.T((lx(a)+lx(b))/2,90,l,{a:'middle',cls:'b'}))});
    [.1,1,10,100,1000].forEach(v=>s.push(g.T(lx(v),430,v<1?'$100M':v<1000?'$'+v+'B':'$1T',{a:'middle',cls:'m'})));
    PEERS.forEach(([n,v,c],i)=>{const y=130+i*55;s.push(g.R(lx(.1),y,lx(v)-lx(.1),28,{fill:`color-mix(in srgb,var(--${c}) 55%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3,rx:4}),g.T(lx(v)+8,y+18,`${n} · $${v}B`,{cls:n==='Kopi Nusa'?'b':''}))});
  }else{
    s.push(g.wf(90,70,420,300,[['Market\ncap',10,'t'],['+ debt',1.5],['− cash',-.5],['Enterprise\nvalue',11,'t']],{fmt:v=>'$'+v+'B',max:12,uc:'red',dc:'green'}));
    s.push(g.panel(560,70,'Market cap is not…',['· cash you could get by selling','  every share (you would crash','  the price on the way out)','· the price of the whole firm:','  buyers also take on its debt'],'yellow',{w:270}));
    s.push(g.panel(560,250,'Free float',['shares that actually trade','KOPI founders hold 40%','→ float cap = $6B','indexes often weight by float'],'blue',{w:270}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Price times shares',short:'Price × shares',m:{px:'$40.00',sh:'250M',cap:'$10.0B'},
  b:'Kopi Nusa (ticker <b>KOPI</b>) started as Sari’s coffee stall and is now listed on the Nusa Stock Exchange. It has 250 million shares outstanding and the last trade was at $40. Multiply: the market values the company’s equity at <b>$10 billion</b>.',
  n:['Last traded price: $40','Shares outstanding: 250M','Market cap = $40 × 250M = $10B']},
 {k:'insight',t:'A number that moves every second',short:'It moves',m:{cap:'$7.5B – $13B'},
  b:'Nobody pays $10B for anything. Market cap simply applies the <b>last traded price</b> to every share. When a few thousand shares trade at $41, the whole company is “worth” $250M more. Over a few months KOPI’s cap swings by billions while the business barely changes.',
  tip:['Mark to market','Market cap is a snapshot of the marginal trade, not an appraisal of the business.']},
 {k:'technique',t:'Size buckets',short:'Buckets',
  b:'Investors sort companies by size because size changes behaviour: big caps are liquid and widely followed; small caps move more, trade less and have wider spreads (next lesson). KOPI at $10B sits right at the edge of <b>mid</b> and <b>large</b> cap.',
  ch:['+ Mega/large caps: deep liquidity, index heavyweights','! Small/micro caps: thin trading, bigger price impact']},
 {k:'tradeoff',t:'What market cap is not',short:'Not EV',m:{cap:'$10B · EV $11B'},
  b:'If you bought all of KOPI you would also take on its $1.5B of debt and get its $0.5B of cash. That price, <b>enterprise value</b>, is $11B. And only shares that actually trade (the <b>free float</b>) set the price, which is why indexes weight by float-adjusted cap.'}
]});

/* ======================================================= bid-ask spread */
ML.add({id:'bid-ask',title:'The Bid-Ask Spread',min:8,lvl:'Beginner',
sub:'There is no single price: buyers pay the ask, sellers get the bid, and the gap is the cost of trading now.',
keys:'bid ask spread liquidity basis points round trip transaction cost quoted spread effective spread',
learn:['Bid, ask and mid price','The spread as a round-trip cost','Spread as a measure of liquidity','What makes spreads widen'],
cheat:['<b>Bid</b> = best price someone will buy at; <b>ask</b> (offer) = best price someone will sell at.','<b>Spread = ask − bid</b>; mid = (bid + ask) ÷ 2. In basis points: spread ÷ mid × 10,000.','Buying then selling immediately costs one full spread: the price of immediacy.','Spreads widen with volatility, news, low volume and small size; narrow with competition between market makers.'],
met:[['bid','Bid','trend'],['ask','Ask','trend'],['spr','Spread','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,130,220,80,'Bid  $39.98','green',{hot:1,sub:'best price to SELL into'}),g.box(660,130,220,80,'Ask  $40.02','red',{hot:1,sub:'best price to BUY from'}));
    s.push(g.A(310,130,550,130,{c:'edge',head:false,dash:1}),g.pill(430,110,'spread 4¢ · mid $40.00','yellow'));
    s.push(g.actor(200,300,'Seller',"green",{sub:'gets $39.98'}),g.actor(660,300,'Buyer','red',{sub:'pays $40.02'}));
    s.push(g.A(200,265,200,180,{c:'green'}),g.A(660,265,660,180,{c:'red'}));
  }else if(si===1){
    s.push(g.table(80,70,[{t:'Round trip, 1,000 KOPI',w:300,a:'l'},{t:'Price',w:120},{t:'Cash',w:140}],[
      {c:['1. Buy at the ask','$40.02','−$40,020']},{c:['2. Sell straight back at the bid','$39.98','+$39,980']},{c:['= Cost of the round trip','4¢','−$40'],b:1,top:1,tone:'red'},{c:['as a % of the trade','','0.10%'],dim:1}],{rh:34}));
    s.push(g.panel(80,290,'Half-spread',['each one-way trade costs ~ half the spread','vs the mid: 2¢ = 5 basis points'],'yellow',{w:400}));
    s.push(g.panel(540,290,'Who earns it?',['whoever posted the quote you hit:','usually a market maker (lesson 1.4)'],'green',{w:290}));
  }else if(si===2){
    s.push(g.T(430,40,'Quoted spread in basis points (1 bp = 0.01%)',{a:'middle',cls:'b'}));
    s.push(g.hbars(130,70,620,[['Nusa Telekom (mega)',1],['Bank Nusa (large)',3],['KOPI (mid/large)',10],['Rimba (small)',60],['Ombak (micro)',250]],{lw:170,rh:52,c:['purple','blue','orange','green','pink'],hi:2,fmt:v=>v+' bp'}));
    s.push(g.T(430,350,'More trading → more competition to quote → tighter spread',{a:'middle',cls:'m'}));
  }else{
    const P=g.plot({x:80,y:50,w:700,h:320,xr:[0,390],yr:[0,30],nx:6,ny:3,title:'KOPI spread through one trading day (bp)'});
    const r=U.rng(5),pts=[];for(let m=0;m<=390;m+=3){let v=8+22*Math.exp(-m/25)+4*Math.exp(-(390-m)/20)+U.gauss(r)*1.2;if(m>=200&&m<230)v+=16*Math.exp(-(m-200)/9);pts.push([m,Math.max(4,v)])}
    s.push(P.svg,P.line(pts,'orange',{w:2.4}),g.yt(P,[0,10,20,30],v=>v+'bp'),g.xt(P,[0,65,130,195,260,325,390],v=>['9:30','10:35','11:40','12:45','13:50','14:55','16:00'][v/65]));
    s.push(g.pill(P.sx(18),P.sy(27),'the open: uncertainty','red'),g.pill(P.sx(205),P.sy(26),'news hits','red'),g.pill(P.sx(300),P.sy(4)-10,'calm midday: tight','green'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two prices, not one',short:'Bid & ask',m:{bid:'$39.98',ask:'$40.02',spr:'4¢'},
  b:'Ask “what is KOPI trading at?” and the honest answer is two numbers. The <b>bid</b> ($39.98) is the highest price anyone is currently willing to pay. The <b>ask</b> ($40.02) is the lowest anyone will sell at. The headline “$40” is usually the <b>mid</b> or the last trade.',
  n:['Highest standing buy order: the bid','Lowest standing sell order: the ask','The gap between them: the spread']},
 {k:'math',t:'The cost of immediacy',short:'Round trip',m:{spr:'4¢ = 10 bp'},
  b:'If Sari buys 1,000 shares and changes her mind a second later, she buys at $40.02 and sells at $39.98: she loses <b>$40</b> without the price moving at all. The spread is what you pay for trading <i>now</i> instead of waiting for someone to come to you.'},
 {k:'insight',t:'Spread = liquidity',short:'Liquidity',
  b:'A tight spread means lots of people are competing to trade; a wide one means few are. That is why the spread is the simplest everyday measure of <b>liquidity</b>. Mega caps trade at a penny wide; micro caps can cost 2–3% to get in and out.',
  ch:['+ Liquid: tight spread, deep book, low cost','- Illiquid: wide spread, small sizes, high cost']},
 {k:'tradeoff',t:'What makes it widen',short:'Widening',
  b:'Quoters widen when they are less sure what the stock is worth: at the open, around earnings and news, and when volume is thin. Wider spreads are how they protect themselves against trading with someone who knows more (the adverse-selection problem in lesson 1.4).'}
]});

/* ======================================================= order book */
const BK=E.book(40,{seed:4,levels:8});
ML.add({id:'order-book',title:'The Order Book',min:10,lvl:'Beginner',
sub:'An exchange is a list of waiting orders sorted by price. Limit orders build it; market orders eat it.',
keys:'order book limit order market order price time priority depth slippage liquidity level 2 matching engine',
learn:['Reading the book: levels, sizes, spread','Limit orders add liquidity','Price-time priority in the queue','Market orders walk the book (slippage)','Depth charts'],
cheat:['The <b>order book</b> lists resting buy (bid) and sell (ask) limit orders by price level, updated in real time.','<b>Limit order</b>: “buy up to $X” – waits in the book, adds liquidity. <b>Market order</b>: “buy now at any price” – takes liquidity.','Matching follows <b>price-time priority</b>: best price first, then first-come-first-served at that price.','A large market order walks through levels: average price worse than the best quote = <b>slippage</b>.'],
met:[['bb','Best bid','trend'],['ba','Best ask','trend'],['fill','Avg fill','dollar'],['slip','Slippage','alert']],
hero:3,
draw(si,g){
  const s=[];const bk=JSON.parse(JSON.stringify(BK));
  if(si===0){
    s.push(g.ladder(120,60,bk,{n:6,w:330}));
    s.push(g.panel(520,60,'How to read it',['top half: asks (sellers), red','bottom half: bids (buyers), green','closest to the middle = best','bar = shares waiting at that price'],'yellow',{w:300}));
    s.push(g.panel(520,230,'Right now',[`best bid ${bk.bb.toFixed(2)} × ${bk.bids[0][1]}`,`best ask ${bk.ba.toFixed(2)} × ${bk.asks[0][1]}`,'spread 2¢'],'blue',{w:300}));
  }else if(si===1){
    bk.bids[0][1]+=500;
    s.push(g.ladder(120,60,bk,{n:6,w:330,hiBid:new Set([0])}));
    s.push(g.panel(520,90,'Sari: limit buy 500 @ 39.99',['joins the best bid','pays nothing extra, may never fill','she is a liquidity PROVIDER'],'green',{w:300}));
  }else if(si===2){
    s.push(g.T(80,60,'The queue at the best bid, $39.99 (oldest first)',{cls:'b'}));
    const Q=[['A','09:30:01',200,'blue'],['B','09:31:12',300,'purple'],['C','09:33:40',400,'gray'],['Sari','09:35:02',500,'green']];let x=80;
    Q.forEach(([n,t,q,c],i)=>{const w=Math.max(90,q*.28);s.push(g.R(x,100,w,70,{fill:`color-mix(in srgb,var(--${c}) 28%,var(--mixbase))`,stroke:'var(--edge)',sw:1.4,rx:7}),g.T(x+10,124,n,{cls:'b'}),g.T(x+10,142,q+' sh',{cls:'m'}),g.T(x+10,158,t,{cls:'m',size:9.5}));Q[i].x=x;Q[i].w=w;x+=w+8});
    s.push(g.box(700,135,170,56,'Market sell 600','red',{hot:1}),g.A(700,170,95,180,{c:'red',curve:-30}));
    s.push(g.panel(80,290,'Who gets filled?',['1. A: 200 (first in line)','2. B: 300','3. C: 100 of 400','Sari: nothing yet, still waiting'],'yellow',{w:330}));
    s.push(g.panel(460,290,'Price-time priority',['better price always goes first','same price: first come, first served','(some venues split pro-rata)'],'blue',{w:330}));
  }else if(si===3){
    const w=E.walk(bk,'buy',3000);const filled={ask:w.fills.map(f=>f[1])};
    s.push(g.ladder(120,60,bk,{n:6,w:330,filled,hiAsk:new Set(w.fills.map((_,i)=>i)),dimSide:'bid'}));
    s.push(g.table(500,60,[{t:'Fill',w:110,a:'l'},{t:'Shares',w:90},{t:'Price',w:100}],[...w.fills.map(([p,q],i)=>({c:['level '+(i+1),F.n(q),p.toFixed(2)]})),{c:['average','3,000',w.avg.toFixed(4)],b:1,top:1,tone:'yellow'}],{rh:26}));
    s.push(g.panel(500,290,'Market buy 3,000 shares',[`best ask was ${bk.ba.toFixed(2)}`,`average paid ${w.avg.toFixed(4)}`,`slippage ${(w.slip*100).toFixed(2)}¢ a share`,`new best ask ${w.worst.toFixed(2)} or higher`],'red',{w:300}));
  }else{
    const P=g.plot({x:80,y:50,w:700,h:330,xr:[39.90,40.10],yr:[0,7000],nx:4,ny:4,title:'Depth chart: shares available up to each price'});
    let cb=0,ca=0;const bp=[[bk.bb+.005,0]],ap=[[bk.ba-.005,0]];
    bk.bids.forEach(([p,q])=>{bp.push([p,cb]);cb+=q;bp.push([p,cb])});bk.asks.forEach(([p,q])=>{ap.push([p,ca]);ca+=q;ap.push([p,ca])});
    s.push(P.svg,g.poly([[P.sx(bp[0][0]),P.sy(0)],...bp.map(p=>[P.sx(p[0]),P.sy(p[1])]),[P.sx(bp[bp.length-1][0]),P.sy(0)]],'green',.3),P.line(bp,'green',{w:2.4}),g.poly([[P.sx(ap[0][0]),P.sy(0)],...ap.map(p=>[P.sx(p[0]),P.sy(p[1])]),[P.sx(ap[ap.length-1][0]),P.sy(0)]],'red',.3),P.line(ap,'red',{w:2.4}));
    s.push(g.yt(P,[0,3500,7000],v=>F.n(v)),g.xt(P,[39.90,39.95,40.00,40.05,40.10],v=>v.toFixed(2)),g.pill(P.sx(39.94),P.sy(5200),'bid wall','green'),g.pill(P.sx(40.06),P.sy(5200),'ask wall','red'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A list of waiting orders',short:'The book',m:{bb:BK.bb.toFixed(2),ba:BK.ba.toFixed(2)},
  b:'The Nusa Stock Exchange keeps, for every stock, a live list of everyone who wants to buy or sell at a specific price. Sellers stack up above the market (<b>asks</b>), buyers below it (<b>bids</b>). The bar length is how many shares are waiting at that price.'},
 {k:'technique',t:'Limit orders build the book',short:'Limit order',m:{bb:BK.bb.toFixed(2)},
  b:'Sari wants KOPI but not at any price. She sends a <b>limit order</b>: buy 500 at $39.99. It does not trade; it joins the queue at that price and waits. Limit orders <i>provide</i> liquidity: they are the prices other people can trade against.',
  ch:['+ You control the price','- You might never get filled if the market moves away']},
 {k:'technique',t:'Who is first in line',short:'Priority',
  b:'At one price there can be dozens of orders. Most exchanges fill them by <b>price-time priority</b>: the best price always trades first, and at the same price the oldest order wins. Sari arrived last, so a 600-share sell fills A, B and part of C before her.',
  n:['Market sell for 600 arrives','A fills 200 (oldest)','B fills 300','C fills 100; Sari still waits']},
 {k:'math',t:'Market orders walk the book',short:'Slippage',m:{fill:'see table',slip:'per share'},
  b:'A fund sends a <b>market order</b> to buy 3,000 shares now. The best ask only has a few hundred, so the order eats through level after level. The average price ends up above the quoted ask: that gap is <b>slippage</b>, and the book is left thinner and higher.',
  n:['Market buy 3,000 arrives','Takes everything at the best ask','Then the next level, and the next','Average fill > quoted ask: slippage']},
 {k:'insight',t:'Depth at a glance',short:'Depth chart',
  b:'Add up the sizes level by level and you get a <b>depth chart</b>: how many shares you could buy or sell before reaching each price. Steep walls mean a deep, resilient market; shallow slopes mean a small order can move the price a lot.'}
]});

/* ======================================================= market maker */
function mmSim(){const r=U.rng(21);let inv=0,cash=0,fv=40;const out=[];for(let i=0;i<=80;i++){
  const sellers=i>25&&i<55?.75:.5;fv+= (i>25&&i<55?-.04:0)+U.gauss(r)*.02;
  const side=r()<sellers?'sell':'buy';const skew=-inv*.00008;const bid=fv-.02+skew,ask=fv+.02+skew;
  if(side==='sell'){inv+=100;cash-=bid*100}else{inv-=100;cash+=ask*100}
  out.push({i,fv,inv,pnl:cash+inv*fv,bid,ask})}return out}
const MM=mmSim();
ML.add({id:'market-maker',title:'Market Makers',min:10,lvl:'Intermediate',
sub:'Firms that always quote both sides, earn the spread, and get paid for carrying inventory risk.',
keys:'market maker liquidity provider designated market maker inventory risk adverse selection quote skew rebate',
learn:['Quoting both sides of the book','How the spread pays them','Inventory risk','Skewing quotes to manage inventory','Adverse selection: trading against the informed'],
cheat:['A <b>market maker</b> continuously posts a bid and an ask, ready to trade with whoever arrives.','Revenue ≈ half-spread × volume (plus exchange rebates). Costs: fees, technology, and losses on inventory.','<b>Inventory risk</b>: when buyers and sellers don’t balance, the maker is left holding a position that can move against it.','Makers <b>skew</b> quotes to shed inventory and widen spreads when they fear <b>adverse selection</b> (informed traders).'],
met:[['q','Quote','trend'],['inv','Inventory','layers'],['pnl','P&L','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,190,230,90,'Pasar Market Making','yellow',{hot:1,sub:'bid 39.98 · ask 40.02'}));
    s.push(g.actor(130,140,'Seller','green'),g.actor(130,300,'Seller','green'),g.actor(730,140,'Buyer','red'),g.actor(730,300,'Buyer','red'));
    s.push(g.A(165,150,310,180,{c:'green',l:'sells at 39.98',lt:'green'}),g.A(165,295,310,205,{c:'green'}),g.A(550,180,695,150,{c:'red',l:'buys at 40.02',lt:'red'}),g.A(550,205,695,295,{c:'red'}));
    s.push(g.panel(270,330,'Buy low from sellers, sell high to buyers',['each matched pair earns 4¢ a share','no view on where KOPI is going'],'green',{w:340}));
  }else if(si===1){
    s.push(g.wf(90,70,460,300,[['Spread\ncaptured',120,'t'],['Exchange\nrebates',25],['Fees &\nclearing',-30],['Tech &\nstaff',-40],['Inventory\nlosses',-45],['Net',30,'t']],{fmt:v=>'$'+v+'k',max:150}));
    s.push(g.panel(590,70,'One day in KOPI',['6M shares traded with','about 20% through Pasar','× 2¢ half-spread ≈ $24k…','× 5 venues & stocks ≈ $120k','thin margin, huge volume'],'yellow',{w:250}));
  }else{
    const P1=g.plot({x:80,y:40,w:330,h:170,xr:[0,80],yr:[38.4,40.4],nx:4,ny:4,title:'Fair value and the maker’s quotes'});
    const iv=Math.max(...MM.map(m=>m.inv)),P2=g.plot({x:80,y:270,w:330,h:160,xr:[0,80],yr:[-1000,Math.ceil(iv/1000)*1000+500],nx:4,ny:4,title:'Inventory (shares)'});
    const lo=Math.min(...MM.map(m=>m.pnl)),hi=Math.max(...MM.map(m=>m.pnl)),y0=Math.floor(lo/1000)*1000,y1=Math.ceil(Math.max(hi,500)/1000)*1000;const P3=g.plot({x:480,y:40,w:330,h:390,xr:[0,80],yr:[y0,y1],nx:4,ny:6,title:'Mark-to-market P&L ($)'});
    s.push(P1.svg,P2.svg,P3.svg,g.band(P1,25,55,'red','sellers dominate'),g.band(P2,25,55,'red',''),g.band(P3,25,55,'red','prices falling'));
    s.push(P1.line(MM.map(m=>[m.i,m.fv]),'blue',{w:2.4}));
    if(si>=3)s.push(P1.line(MM.map(m=>[m.i,m.bid]),'green',{w:1.4,cls:'thin'}),P1.line(MM.map(m=>[m.i,m.ask]),'red',{w:1.4,cls:'thin'}));
    s.push(P2.line([[0,0],[80,0]],'gray',{cls:'dash thin'}),P2.line(MM.map(m=>[m.i,m.inv]),'purple',{w:2.4}),P3.line([[0,0],[80,0]],'gray',{cls:'dash thin'}),P3.line(MM.map(m=>[m.i,m.pnl]),'orange',{w:2.6}));
    s.push(g.yt(P1,[38.4,39.4,40.4],v=>v.toFixed(1)),g.yt(P2,[-1000,0,Math.ceil(iv/1000)*1000],v=>F.n(v)),g.yt(P3,[y0,(y0+y1)/2,y1],v=>F.d(v,0)));
    if(si===4)s.push(g.panel(500,300,'Why it lost money',['sellers were not random:','they knew bad news first','the maker bought all the way down'],'red',{w:300}));
  }
  return s.join('');
},
anim(si,t,g){if(si!==0)return '';const k=(t*.6)%1;return g.dot(165,150,310,180,k,'green')+g.dot(550,180,695,150,(k+.5)%1,'red')},
steps:[
 {k:'setup',t:'Always on both sides',short:'Two-sided',m:{q:'39.98 / 40.02'},
  b:'Pasar Market Making is paid by the exchange to keep KOPI liquid. All day it posts a bid and an ask. Whoever wants to sell can sell to Pasar at $39.98; whoever wants to buy can buy from Pasar at $40.02. Pasar does not care which way KOPI goes; it wants volume.',
  n:['A seller hits Pasar’s bid','A buyer lifts Pasar’s ask','Pasar is flat again, 4¢ richer']},
 {k:'math',t:'A penny business at enormous scale',short:'Economics',m:{pnl:'+$30k / day'},
  b:'Each round trip earns pennies. Multiply by millions of shares across many stocks and venues and it adds up, but costs eat most of it: fees, clearing, technology, and the occasional bad day on inventory. Many exchanges also pay makers a small <b>rebate</b> for posting liquidity.'},
 {k:'risk',t:'Inventory risk',short:'Inventory',m:{inv:'long ~2,000',pnl:'falling'},
  b:'Buyers and sellers rarely arrive in balance. When KOPI turns down, sellers keep hitting Pasar’s bid and it ends up <b>long</b> thousands of shares, which are falling in value. Its P&L follows its inventory, not its spread.',
  ch:['! A maker earns the spread but is short a little “volatility insurance”']},
 {k:'technique',t:'Skewing the quotes',short:'Skew',m:{q:'skewed lower'},
  b:'To shed inventory, Pasar <b>skews</b>: when it is long, it lowers both quotes, so its ask becomes the most attractive in the market and buyers take shares off its hands, while its lower bid discourages more sellers. Watch the green and red quote lines drift below fair value as inventory builds.'},
 {k:'insight',t:'Adverse selection',short:'Informed flow',m:{pnl:'−$1,500 on the day'},
  b:'The deeper problem: some traders know something. If sellers are selling <i>because</i> they know bad news is coming, every trade with them loses money afterwards. This is the classic Glosten–Milgrom result: the spread exists partly to cover losses to informed traders, which is why spreads widen around news.'}
]});

/* ======================================================= short selling */
ML.add({id:'short-selling',title:'Short Selling',min:9,lvl:'Intermediate',
sub:'Borrow shares, sell them, and buy them back later: a bet that the price falls, with unlimited downside.',
keys:'short selling short sale borrow fee locate stock loan short interest days to cover short squeeze recall',
learn:['The borrow-sell-buy-return loop','How the profit is made','Why losses are unlimited','Costs: borrow fees, dividends, recalls, squeezes'],
cheat:['<b>Short sale</b>: borrow shares from a lender, sell them now, buy them back later and return them.','Profit = sell price − buy-back price − borrow fees − dividends owed to the lender.','Max gain is 100% (price to zero); max loss is <b>unlimited</b> (price can keep rising).','<b>Short interest</b> ÷ average daily volume = <b>days to cover</b>; high values make a <b>short squeeze</b> more likely.'],
met:[['pos','Position','layers'],['pnl','P&L','dollar']],
draw(si,g){
  const s=[];
  if(si<=1){
    s.push(g.box(130,120,190,70,'Pension fund','blue',{sub:'owns KOPI, lends it'}),g.box(430,120,190,70,'Ombak Capital','purple',{hot:1,sub:'thinks KOPI is overpriced'}),g.box(730,120,190,70,'Market','gray',{sub:'buyers and sellers'}));
    if(si===0){s.push(g.A(230,110,330,110,{c:'blue',l:'lends 10,000 KOPI',lt:'blue',ly:-14}),g.A(330,140,230,140,{c:'gray',dash:1,l:'fee 2%/yr + collateral',ly:16}),g.A(530,120,630,120,{c:'purple',l:'sells @ $40',lt:'purple',ly:-14}));
      s.push(g.panel(300,240,'Day 1',['short 10,000 KOPI','cash received: $400,000','owes: 10,000 KOPI shares'],'yellow',{w:270}))}
    else{s.push(g.A(630,140,530,140,{c:'purple',l:'buys back @ $30',lt:'purple',ly:16}),g.A(330,110,230,110,{c:'blue',l:'returns 10,000 KOPI',lt:'blue',ly:-14}));
      s.push(g.table(220,240,[{t:'Month 6',w:280,a:'l'},{t:'$',w:140}],[{c:['Sold 10,000 @ $40','+400,000']},{c:['Bought back 10,000 @ $30','−300,000']},{c:['Borrow fee 2% × 6 months','−4,000']},{c:['Dividend owed to lender','−5,000']},{c:['Profit','+91,000'],b:1,top:1,tone:'green'}],{rh:28}))}
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:640,h:340,xr:[0,100],yr:[-60,60],nx:5,ny:6,xl:'KOPI price at buy-back ($)',title:'P&L per share: long at $40 vs short at $40'});
    s.push(P.svg,P.line([[0,0],[100,0]],'gray',{cls:'dash thin'}),P.line([[0,-40],[100,60]],'blue',{w:2.6}),P.line([[0,40],[100,-60]],'red',{w:2.6}),g.yt(P,[-60,-30,0,30,60],v=>(v>0?'+':'')+v),g.xt(P,[0,20,40,60,80,100],v=>'$'+v));
    s.push(g.pill(P.sx(85),P.sy(45)-12,'long','blue'),g.pill(P.sx(85),P.sy(-45)+14,'short: no floor','red'),g.pill(P.sx(6),P.sy(40)-14,'short max +$40','green'));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,30],yr:[30,80],nx:6,ny:5,xl:'trading days',title:'A short squeeze'});
    const px=[];let p=40;for(let d=0;d<=30;d++){p*=d<10?1.004:d<18?1.06:d<22?1.01:.97;px.push([d,p])}
    s.push(P.svg,g.band(P,10,18,'red','shorts forced to buy'),P.line(px,'red',{w:2.6}),g.yt(P,[30,55,80],v=>'$'+v));
    s.push(g.table(560,60,[{t:'KOPI short book',w:180,a:'l'},{t:'',w:90}],[{c:['Shares sold short','30M']},{c:['Avg daily volume','6M']},{c:['Days to cover','5.0'],b:1,tone:'yellow'},{c:['Short % of float','20%']}],{rh:28}));
    s.push(g.panel(560,240,'Other risks',['recall: lender wants shares back','borrow fee can spike to 50%+','you owe every dividend','regulators can ban shorting'],'red',{w:250}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Borrow, then sell',short:'Borrow & sell',m:{pos:'−10,000 KOPI',pnl:'$0'},
  b:'Ombak Capital thinks KOPI is overvalued. It does not own any, so its broker <b>borrows</b> 10,000 shares from a pension fund that is happy to earn a lending fee. Ombak sells them at $40 and holds $400,000 of cash, plus an obligation to return 10,000 shares later.',
  n:['Broker locates and borrows the shares','Ombak sells them at $40','It now owes the lender 10,000 shares']},
 {k:'math',t:'Buy back lower, return, keep the difference',short:'Cover',m:{pos:'flat',pnl:'+$91,000'},
  b:'Six months later KOPI is at $30. Ombak buys 10,000 shares for $300,000 (“covers”) and hands them back. Gross profit $100,000, minus the borrow fee and the dividend it had to pay the lender while it was short.'},
 {k:'risk',t:'Capped gain, unlimited loss',short:'Asymmetry',
  b:'A long position can lose at most what you paid. A short can gain at most 100% (if KOPI goes to $0), but there is <b>no ceiling</b> on the loss: at $80 Ombak loses $40 a share, at $120 it loses $80. This asymmetry shapes everything about how shorts are sized and managed.',
  ch:['+ Shorts help price discovery and expose frauds','- Losses grow as the position gets bigger against you']},
 {k:'tradeoff',t:'Squeezes and other costs',short:'Squeeze',m:{pnl:'−$300,000+'},
  b:'If many investors are short and the price rises, they all need to buy back the same shares at the same time, pushing the price up further: a <b>short squeeze</b>. <b>Days to cover</b> (short interest ÷ daily volume) measures how crowded the exit is. Add recalls and borrow-fee spikes, and shorting is a hard way to make money.'}
]});

/* ======================================================= dark pools */
ML.add({id:'dark-pool',title:'Dark Pools',min:8,lvl:'Intermediate',
sub:'Private venues where big orders match without showing themselves, to avoid moving the price.',
keys:'dark pool ATS alternative trading system block trade midpoint NBBO information leakage lit market off-exchange',
learn:['Why big orders fear the lit book','How a dark pool matches at the midpoint','Trade-offs: no fill guarantee, leakage, fairness'],
cheat:['A <b>dark pool</b> is a private venue (in the US an ATS) whose order book is not shown to the public.','Used mainly by institutions to trade large blocks without revealing intent and moving the price.','Trades usually match at the <b>midpoint</b> of the public (lit) best bid and offer, and are reported after the fact.','Trade-offs: uncertain fills, possible information leakage to predatory traders, less public price discovery.'],
met:[['ord','Order','brief'],['imp','Impact','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    const bk=E.book(40,{seed:9,levels:30,base:600,grow:120});const w=E.walk(bk,'buy',60000);
    s.push(g.table(80,70,[{t:'Pension fund buys 2,000,000 KOPI',w:330,a:'l'},{t:'',w:150}],[{c:['shares shown on the lit book (30 levels)',F.n(bk.asks.reduce((a,x)=>a+x[1],0))]},{c:['a 60k slice walks to',w.worst.toFixed(2)]},{c:['average paid on that slice',w.avg.toFixed(3)]},{c:['slices needed',' ~33']},{c:['and everyone can see you buying','!'],b:1,tone:'red'}],{rh:34}));
    s.push(g.panel(80,310,'Information leakage',['other traders spot the pattern','and buy ahead of you','→ your later slices cost even more'],'red',{w:330}));
    s.push(g.ladder(560,60,bk,{n:7,w:250,filled:{ask:w.fills.slice(0,7).map(f=>f[1])},dimSide:'bid'}));
  }else if(si===1){
    s.push(g.box(220,110,280,80,'Lit exchange (NSX)','blue',{sub:'book visible: bid 39.98 / ask 40.02'}),g.box(220,330,280,110,'Dark pool','gray',{hot:1,sub:'orders hidden'}));
    s.push(g.box(600,300,180,50,'Pension: buy 2M','green',{flat:1}),g.box(600,380,180,50,'Index fund: sell 1.5M','red',{flat:1}));
    s.push(g.A(510,300,370,320,{c:'green'}),g.A(510,380,370,360,{c:'red'}),g.A(220,190,220,270,{c:'edge',dash:1,l:'reference price: mid 40.00',lt:'yellow'}));
    s.push(g.panel(600,90,'Match',['1.5M shares at $40.00','no one saw it coming','printed to the tape afterwards','0.5M still unfilled'],'yellow',{w:220}));
  }else{
    s.push(g.panel(80,70,'Benefits',['big blocks without moving price','save half the spread (mid fills)','less signalling of intent'],'green',{w:330}));
    s.push(g.panel(450,70,'Costs',['no guarantee anything fills','fast traders may “ping” pools','to detect big orders','less volume setting the public price'],'red',{w:330}));
    s.push(g.stack(330,250,200,200,[['Lit exchanges',58,'blue'],['Dark pools (ATS)',12,'gray'],['Wholesalers & internalised',30,'purple']],{fmt:v=>v+'%',title:'Where a stylised share of volume trades'}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'Big orders move markets',short:'The problem',m:{ord:'buy 2M KOPI',imp:'large'},
  b:'A pension fund needs 2 million KOPI shares, a third of a normal day’s volume. The visible book only holds a few thousand at each price. Buying on the exchange means walking the price up and, worse, <b>announcing</b> to every algorithm that a giant buyer is here.'},
 {k:'solution',t:'Match in the dark at the mid',short:'Midpoint',m:{imp:'none at match'},
  b:'In a <b>dark pool</b>, orders sit hidden. When a matching seller arrives (an index fund rebalancing, say), the pool crosses them, usually at the <b>midpoint</b> of the lit exchange’s best bid and ask. Neither side pays the spread; the trade is reported to the public tape only after it happens.',
  n:['Pension sends a hidden buy','Index fund sends a hidden sell','Pool crosses 1.5M at the lit mid, $40.00','Trade appears on the tape afterwards']},
 {k:'tradeoff',t:'The trade-offs',short:'Trade-offs',
  b:'Dark pools trade transparency for lower impact. Fills are uncertain, some operators have been fined for letting fast traders exploit hidden orders, and if too much volume goes dark, the public price is set by fewer trades. Regulators watch the balance closely.'}
]});

/* ======================================================= ETFs */
const W10=[['Nusa Telekom',28,'purple'],['Bank Nusa',18,'blue'],['Kopi Nusa',12,'orange'],['Nusa Energi',11,'red'],['Others (6)',31,'gray']];
ML.add({id:'etf',title:'ETFs',min:9,lvl:'Beginner',
sub:'A basket of assets wrapped into one share that trades on an exchange all day, kept honest by arbitrage.',
keys:'ETF exchange traded fund index fund NAV creation redemption authorized participant premium discount expense ratio tracking',
learn:['An ETF is a basket in one ticker','Price vs net asset value (NAV)','Creation and redemption by authorized participants','Fees and tracking'],
cheat:['An <b>ETF</b> holds a basket (index, sector, commodity, bonds…) and its shares trade on an exchange like a stock.','<b>NAV</b> = value of the holdings per ETF share. The market price can drift above (premium) or below (discount).','<b>Authorized participants</b> create new ETF shares by delivering the basket (when price &gt; NAV) or redeem them (price &lt; NAV), pulling price back to NAV.','Costs: expense ratio (e.g. 0.03–0.75%/yr), the bid-ask spread, and tracking difference.'],
met:[['nav','NAV','pie'],['px','Price','trend'],['prem','Premium','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(130,60,160,340,W10,{fmt:v=>v+'%',title:'NUSA10 ETF holdings'}));
    s.push(g.A(470,230,560,230,{c:'edge'}),g.box(680,230,200,100,'1 NUSA10 share','green',{hot:1,sub:'= a slice of all 10'}));
    s.push(g.panel(560,320,'One ticker gives you',['diversification across 10 stocks','trades all day on NSX','no need to buy each stock'],'yellow',{w:260}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:700,h:330,xr:[0,390],yr:[24.6,25.4],nx:6,ny:4,title:'NUSA10: market price vs NAV through one day'});
    const r=U.rng(8);let n=25,p=25;const a=[],b=[];for(let m=0;m<=390;m+=3){n+=U.gauss(r)*.02;p=n+(m>150&&m<210?.12*Math.sin((m-150)/60*Math.PI):0)+U.gauss(r)*.008;a.push([m,n]);b.push([m,p])}
    s.push(P.svg,P.line(a,'blue',{w:2.2,cls:'dash'}),P.line(b,'green',{w:2.4}),g.yt(P,[24.6,25,25.4],v=>'$'+v.toFixed(1)),g.pill(P.sx(180),P.sy(b[60][1])-18,'premium appears','yellow'),g.T(P.x+P.w-10,P.y+20,'— price   - - NAV',{a:'end',cls:'m'}));
  }else if(si===2){
    s.push(g.box(140,240,180,80,'Authorized\nparticipant','orange',{hot:1}),g.box(450,110,200,70,'ETF issuer','green'),g.box(450,370,200,70,'Stock market','blue'),g.box(760,240,170,70,'ETF buyers','pink'));
    s.push(g.A(130,200,345,95,{c:'orange',l:'2. deliver basket',lt:'orange',lx:-40,ly:-14}),g.A(350,135,220,200,{c:'green',l:'3. new ETF shares',lt:'green',lx:60,ly:12}),g.A(350,370,210,285,{c:'blue',l:'1. buy basket at NAV',lt:'blue'}),g.A(235,240,670,240,{c:'pink',l:'4. sell ETF at premium',lt:'pink'}));
    s.push(g.panel(560,330,'When price > NAV',['AP creates shares and sells them','extra supply → price falls to NAV','price < NAV: run it backwards (redeem)'],'yellow',{w:280}));
  }else{
    const P=g.plot({x:80,y:50,w:700,h:330,xr:[0,10],yr:[100,240],nx:10,ny:7,xl:'years',title:'Index vs ETF after a 0.10% and a 0.75% annual fee'});
    const ix=E.path(121,{s0:100,mu:.007,sig:.035,seed:31});const pts=(f)=>ix.map((v,i)=>[i/12,v*Math.pow(1-f,i/12)]);
    s.push(P.svg,g.lines(P,[{pts:pts(0),c:'gray',l:'index',dash:1},{pts:pts(.001),c:'green',l:'0.10% ETF'},{pts:pts(.0075),c:'red',l:'0.75% fund',ly:14}]),g.yt(P,[100,140,180,220],v=>'$'+v),g.xt(P,[0,2,4,6,8,10]));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A basket in one ticker',short:'The basket',m:{nav:'$25.00'},
  b:'The <b>NUSA10</b> ETF owns the ten largest companies on the Nusa exchange, KOPI included, in proportion to their size. Buying one NUSA10 share gives you a thin slice of all ten. It lists on the exchange and trades like any stock.'},
 {k:'insight',t:'Price and NAV',short:'Price vs NAV',m:{nav:'$25.02',px:'$25.14',prem:'+0.5%'},
  b:'The ETF has two values. <b>NAV</b> is what the holdings are worth per share. The <b>price</b> is whatever the last buyer paid. Usually they are within a cent or two; when demand for the ETF surges, a small <b>premium</b> appears.'},
 {k:'technique',t:'Creation and redemption',short:'Arbitrage',m:{prem:'→ 0%'},
  b:'Big dealers called <b>authorized participants</b> close the gap. If NUSA10 trades above NAV, an AP buys the ten underlying stocks, hands them to the issuer in exchange for brand-new ETF shares, and sells those at the premium. The new supply pushes the price back down. Below NAV, it redeems in reverse.',
  n:['AP buys the basket at NAV','Delivers it to the issuer','Receives new ETF shares','Sells them at the higher market price']},
 {k:'tradeoff',t:'Fees compound',short:'Fees',
  b:'An ETF tracks its index minus its <b>expense ratio</b>. Small-looking differences compound: over a decade, a 0.75% fee leaves you noticeably behind a 0.10% one, before even counting spreads. Low cost and tax efficiency (from in-kind creation/redemption) are why ETFs took over.'}
]});

})();
