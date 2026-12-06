/* 11 · Crypto Credit & Leverage */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const BTC=60000;

/* ======================================================= BTC-backed loans */
ML.add({id:'btc-loans',title:'Bitcoin-Backed Loans',min:10,lvl:'Intermediate',
sub:'Borrow dollars against your BTC instead of selling it. Simple, until the price falls and the loan-to-value climbs.',
keys:'bitcoin backed loan crypto loan LTV loan to value margin call liquidation collateral rehypothecation Celsius BlockFi wBTC cbBTC',
learn:['Borrowing against BTC','Loan-to-value, margin call and liquidation','Centralised lenders vs DeFi','Rehypothecation: who holds your coins?'],
cheat:['<b>LTV</b> = loan ÷ collateral value. Typical crypto loans start around 50% and liquidate around 80–90%.','Liquidation price = loan ÷ (BTC amount × liquidation LTV). A 50% LTV loan with an 85% trigger liquidates after a ~41% drop.','Centralised lenders take custody of your BTC; DeFi uses wrapped BTC (e.g. wBTC, cbBTC) in a smart contract.','Many 2022 lenders <b>rehypothecated</b> (re-lent) collateral; when they failed, borrowers became unsecured creditors.'],
met:[['ltv','LTV','scale'],['liq','Liquidation price','alert']],
hero:1,
draw(si,g){
  const s=[];const loan=30000,liqP=loan/(1*.85),mcP=loan/(1*.7);
  if(si===0){
    s.push(g.actor(130,220,'Budi','green',{sub:'holds 1 BTC, needs cash'}),g.box(430,220,220,90,'Crypto lender','purple',{hot:1,sub:'holds the BTC as collateral'}),g.box(740,220,180,80,'$30,000 USDC','blue',{hot:1,sub:'50% LTV'}));
    s.push(g.A(165,210,315,210,{c:'orange',l:'1 BTC ($60k)',lt:'orange',ly:-14}),g.A(540,220,645,220,{c:'blue'}),g.panel(230,330,'Why not just sell?',['keeps BTC upside','selling may trigger tax','but interest ~8–12% a year'],'yellow',{w:400}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[25000,70000],nx:6,ny:9,xl:'days',title:'BTC price vs Budi’s margin-call and liquidation levels'});
    const pts=[[0,60000],[10,57000],[20,52000],[28,44000],[32,41000],[36,34500],[40,33000],[50,38000],[60,42000]];
    s.push(P.svg,P.line([[0,mcP],[60,mcP]],'orange',{cls:'dash',w:2}),P.line([[0,liqP],[60,liqP]],'red',{cls:'dash',w:2}),P.line(pts,'blue',{w:3}),g.yt(P,[30000,40000,50000,60000,70000],v=>'$'+F.n(v/1000)+'k'));
    s.push(g.T(P.x+P.w-6,P.sy(mcP)-5,'margin call at 70% LTV: $'+F.n(mcP,0),{a:'end',cls:'b',c:'orange'}),g.T(P.x+P.w-6,P.sy(liqP)-5,'liquidation at 85% LTV: $'+F.n(liqP,0),{a:'end',cls:'b',c:'red'}),g.C(P.sx(36),P.sy(liqP),7,'red',{cls:'big'}));
  }else if(si===2){
    s.push(g.table(80,60,[{t:'',w:200,a:'l'},{t:'Centralised lender',w:260,a:'l'},{t:'DeFi (e.g. Aave)',w:250,a:'l'}],[{c:['collateral','your BTC, in their custody','wrapped BTC in a contract']},{c:['margin call','email, time to top up','none: bots liquidate']},{c:['rates','set by the lender','float with utilization']},{c:['counterparty','the company','the code + the BTC wrapper']},{c:['KYC','yes','no (usually)']}],{rh:42}));
  }else{
    s.push(g.box(150,150,200,70,'Borrowers’ BTC','orange',{hot:1}),g.box(430,150,200,70,'Lender','purple',{hot:1,sub:'“we keep it safe”'}),g.box(720,100,200,60,'Hedge fund','red',{flat:1,sub:'borrowed the BTC'}),g.box(720,220,200,60,'DeFi yield','red',{flat:1}));
    s.push(g.A(250,150,330,150,{c:'orange'}),g.A(530,140,620,110,{c:'red',l:'re-lent',lt:'red'}),g.A(530,165,620,215,{c:'red'}));
    s.push(g.panel(150,300,'2022',['Celsius froze withdrawals (June), BlockFi failed (Nov)','collateral had been re-lent and lost','borrowers waited years in bankruptcy for partial recovery'],'red',{w:560}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Borrow, don’t sell',short:'The loan',m:{ltv:'50%'},
  b:'Budi has 1 BTC worth $60,000 and needs cash, but he thinks Bitcoin will keep rising. A crypto lender takes his BTC as collateral and lends him $30,000 in USDC: a <b>loan-to-value</b> (LTV) of 50%. He keeps the upside on his BTC and pays interest instead of selling.'},
 {k:'risk',t:'Margin call and liquidation',short:'Liquidation',m:{ltv:'50% → 85%',liq:'$'+F.n(30000/.85,0)},
  b:'The loan is fixed in dollars, but the collateral moves. As BTC falls, LTV rises. At 70% (BTC $42,857) the lender issues a margin call: add BTC or repay. At 85% (BTC $35,294) it sells his BTC to cover the loan. A 41% fall, common for Bitcoin, and Budi loses his coins at the bottom, even though the price later recovers.',
  ch:['! Lower starting LTV = more room before liquidation','+ Topping up or repaying early avoids forced sale']},
 {k:'tradeoff',t:'CeFi vs DeFi',short:'Venues',
  b:'Centralised lenders hold your BTC and call you before liquidating. DeFi protocols (lesson 4.3) accept <b>wrapped BTC</b>, tokens like wBTC or cbBTC backed one-to-one by BTC held by a custodian, and liquidate automatically with no warning. Either way you add a counterparty: the company, or the code plus the wrapper’s custodian.'},
 {k:'history',t:'Who is holding your coins?',short:'Rehypothecation',
  b:'Many 2022 lenders <b>rehypothecated</b> collateral: re-lent borrowers’ BTC to hedge funds or deployed it in DeFi to earn yield. When those bets failed, the coins were gone. Celsius froze withdrawals in June 2022 and BlockFi filed for bankruptcy in November; borrowers who had posted BTC became unsecured creditors. Lesson 11.6 traces the chain.'}
]});

/* ======================================================= exchange margin */
const liqLong=(e,L,mmr)=>e*(1-1/L+mmr);
ML.add({id:'exchange-margin',title:'Crypto Margin: Cross, Isolated & Auto-Deleveraging',min:11,lvl:'Advanced',
sub:'How crypto exchanges calculate liquidation, what happens when a liquidation can’t be filled, and who pays.',
keys:'cross margin isolated margin maintenance margin liquidation price insurance fund auto deleveraging ADL mark price crypto exchange',
learn:['Isolated vs cross margin','Computing the liquidation price','Mark price and maintenance margin','Insurance funds and auto-deleveraging'],
cheat:['<b>Isolated</b> margin: each position has its own collateral; losing it only wipes that position. <b>Cross</b>: all positions share the account balance.','Isolated long liquidation price ≈ entry × (1 − 1/leverage + maintenance margin rate).','Exchanges liquidate on a <b>mark price</b> (index-based) rather than the last trade, to resist manipulation.','If a liquidation fills worse than bankruptcy price, the <b>insurance fund</b> covers it; if that runs out, <b>auto-deleveraging (ADL)</b> force-closes profitable opposite traders.'],
met:[['lev','Leverage','bolt'],['liq','Liquidation','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(230,110,320,80,'Isolated margin','blue',{hot:1,sub:'$1,000 on this BTC long only'}),g.box(640,110,320,80,'Cross margin','purple',{hot:1,sub:'whole $10,000 balance backs all'}));
    s.push(g.panel(80,220,'Isolated: loss is capped',['position liquidates sooner','rest of the account is safe'],'blue',{w:320}),g.panel(480,220,'Cross: more room, more risk',['liquidates later','but one bad trade can drain everything'],'purple',{w:320}));
  }else if(si===1){
    const Ls=[2,5,10,20,50,100];
    s.push(g.T(430,40,'Isolated BTC long from $60,000: liquidation price (0.5% maintenance margin)',{a:'middle',cls:'b'}));
    s.push(g.table(140,70,[{t:'Leverage',w:140,a:'l'},{t:'Liquidation price',w:200},{t:'Distance',w:160}],Ls.map(L=>{const p=liqLong(BTC,L,.005);return {c:[L+'×','$'+F.n(p,0),F.pp(p/BTC-1,1)],hi:L===20,cc:[null,null,L>=20?'red':null]}}),{rh:42}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[56000,61000],nx:6,ny:5,xl:'seconds',title:'A wick on one exchange vs the mark price'});
    const last=U.range(61).map(t=>[t,60000-(t>20&&t<26?3600*Math.sin((t-20)/6*Math.PI):0)-t*8]),mark=U.range(61).map(t=>[t,60000-(t>20&&t<26?600*Math.sin((t-20)/6*Math.PI):0)-t*8]);
    s.push(P.svg,P.line([[0,liqLong(BTC,20,.005)],[60,liqLong(BTC,20,.005)]],'red',{cls:'dash',w:2}),g.lines(P,[{pts:last,c:'orange',l:'last trade',ly:-6},{pts:mark,c:'blue',l:'mark (index)',ly:10}]),g.yt(P,[56000,58000,60000],v=>'$'+F.n(v/1000)+'k'),g.T(P.x+6,P.sy(liqLong(BTC,20,.005))-5,'20× liquidation level',{cls:'m'}));
  }else{
    s.push(g.timeline(110,140,640,[['Liquidation','order sent'],['Fills below\nbankruptcy price','loss > margin'],['Insurance fund','pays the gap'],['Fund empty?','ADL: winners\nforce-closed']],{on:3,done:3,c:'red'}));
    s.push(g.panel(110,290,'October 2025',['a record wave of crypto liquidations in one day','insurance funds strained; ADL closed many','profitable positions on several exchanges'],'red',{w:470}),g.panel(620,290,'Lesson',['even a winning hedge','can be closed for you'],'yellow',{w:200}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Isolated vs cross',short:'Modes',
  b:'Crypto exchanges offer two ways to post margin. <b>Isolated</b>: you assign $1,000 to a BTC long and that is all it can lose. <b>Cross</b>: every position draws on your whole balance, so a trade survives bigger moves but can drain the account. Most blow-ups come from cross margin plus too much leverage.'},
 {k:'math',t:'The liquidation price',short:'Liq price',m:{lev:'20×',liq:'$'+F.n(liqLong(BTC,20,.005),0)},
  b:`For an isolated long, liquidation ≈ entry × (1 − 1/leverage + maintenance margin rate). At 20× from $60,000 with 0.5% maintenance margin, that is about $${F.n(liqLong(BTC,20,.005),0)}: a 4.5% drop. At 100× it is half a percent, roughly one ordinary BTC wiggle. Fees and funding (lesson 4.2) move it closer over time.`},
 {k:'technique',t:'Mark price',short:'Mark price',
  b:'A thin order book on one exchange can print a sudden wick. If liquidations used the last trade, a single large sell could wipe out every leveraged long and pocket the profit. So exchanges liquidate on a <b>mark price</b> built from an index of several exchanges, which barely moves during a local wick.'},
 {k:'risk',t:'Insurance funds and ADL',short:'ADL',
  b:'In a crash, liquidations can fill below the trader’s <b>bankruptcy price</b> (where their margin hits zero). The exchange’s <b>insurance fund</b> covers the gap. If it runs dry, the exchange uses <b>auto-deleveraging</b>: it forcibly closes the most profitable positions on the other side. In the record liquidation wave of October 2025, ADL closed many traders’ winning positions, including hedges.'}
]});

/* ======================================================= looping */
const loopLev=ltv=>1/(1-ltv);
ML.add({id:'looping',title:'Looping & Recursive Leverage',min:10,lvl:'Advanced',
sub:'Deposit, borrow, buy more, deposit again. A few clicks turn a small yield spread into a big leveraged position.',
keys:'looping recursive leverage leveraged staking stETH ETH loop yield farming LTV health factor depeg unwind',
learn:['The loop, step by step','Leverage = 1 ÷ (1 − LTV)','The yield maths','How a small depeg unwinds it'],
cheat:['<b>Looping</b>: deposit asset A, borrow B, swap into more A, deposit again; repeat.','Max leverage after infinite loops = 1 ÷ (1 − LTV). At 80% LTV that is 5×.','Net yield ≈ leverage × asset yield − (leverage − 1) × borrow rate.','Classic loop: stETH collateral, borrow ETH. Profitable while staking yield &gt; ETH borrow rate; dangerous if stETH trades below ETH.'],
met:[['lev','Leverage','bolt'],['ny','Net yield','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    let c=10,rows=[];for(let i=1;i<=5;i++){const b=c*.8;rows.push({c:['Loop '+i,F.n(c,2)+' stETH',F.n(b,2)+' ETH',F.n(10*(1-Math.pow(.8,i+1))/.2,2)]});c=b}
    s.push(g.table(110,60,[{t:'Start: 10 stETH, LTV 80%',w:200,a:'l'},{t:'Deposit',w:140},{t:'Borrow → swap',w:160},{t:'Total exposure',w:160}],rows,{rh:38}));
    s.push(g.panel(110,300,'Converges to',['10 ÷ (1 − 0.8) = 50 stETH','= 5× leverage on 10 ETH of capital'],'purple',{w:380}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,.9],yr:[1,10],nx:9,ny:9,xl:'loan-to-value used',title:'Maximum loop leverage = 1 ÷ (1 − LTV)'});
    s.push(P.svg,P.fn(loopLev,'purple',{w:3,to:.9}),g.yt(P,[1,3,5,7,9],v=>v+'×'),g.xt(P,[0,.3,.5,.7,.8,.9],v=>F.p(v,0)),g.C(P.sx(.8),P.sy(5),6,'purple',{cls:'big'}),g.pill(P.sx(.8)-60,P.sy(5)-16,'80% → 5×','purple'));
  }else if(si===2){
    const ny=L=>L*.032-(L-1)*.024;
    s.push(g.table(150,70,[{t:'stETH yield 3.2%, ETH borrow 2.4%',w:330,a:'l'},{t:'Net yield on capital',w:200}],[1,2,3,5].map(L=>({c:[L+'× leverage',F.p(ny(L),1)],hi:L===5})),{rh:42}));
    s.push(g.panel(150,290,'If ETH borrow rises to 3.5%',['5× loop: 5 × 3.2 − 4 × 3.5 = 2.0%','the spread can flip negative'],'red',{w:420}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[1,.8],yr:[0,1],nx:10,ny:4,xl:'stETH price in ETH',title:'Equity left in a 5× stETH/ETH loop as stETH depegs'});const lq=4/(5*.85);
    s.push(P.svg,P.fn(p=>Math.max(0,5*p-4),'red',{w:3,from:1,to:.8}),P.line([[lq,0],[lq,1]],'orange',{cls:'dash',w:2}),g.yt(P,[0,.5,1],v=>F.p(v,0)),g.xt(P,[1,.96,.92,.88,.84,.8],v=>v.toFixed(2)),g.pill(P.sx(lq)+20,P.sy(.85),'liquidation at 85% LTV: stETH '+lq.toFixed(3),'orange'),g.pill(P.sx(.86),P.sy(.25),'20% depeg = equity gone','red'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The loop',short:'Loop',m:{lev:'→ 5×'},
  b:'Sari deposits 10 stETH in a lending protocol, borrows 8 ETH (80% LTV), swaps it to stETH, deposits that, borrows again… Each round adds 80% of the previous one. After a few loops she holds almost 50 stETH of exposure on 10 ETH of her own money.'},
 {k:'math',t:'Leverage = 1 ÷ (1 − LTV)',short:'Formula',
  b:'The loops form a geometric series: 1 + 0.8 + 0.64 + … = 1 ÷ (1 − 0.8) = 5. The higher the LTV a protocol allows, the steeper the leverage: at 90% it is 10×. Protocols offer “efficiency modes” with high LTVs for correlated pairs like stETH/ETH precisely so users can loop.'},
 {k:'math',t:'Why people do it',short:'Yield',m:{ny:'6.4% at 5×'},
  b:'stETH earns staking yield (≈3.2%); borrowing ETH costs ≈2.4%. Unlevered, Sari earns 3.2%. At 5×, she earns 5 × 3.2% on her exposure minus 4 × 2.4% on her debt: about 6.4% on her capital. The catch: if borrow rates rise above the staking yield, the loop bleeds.'},
 {k:'risk',t:'How it unwinds',short:'Unwind',m:{lev:'5× → liquidated at ~6% depeg'},
  b:'The loop assumes stETH ≈ ETH. At 5× leverage every 1% stETH discount costs 5% of equity. A 6% discount like June 2022 (lesson 10.5) cuts equity by about 30% and pushes LTV past the ~85% liquidation threshold, so the position is liquidated at the worst moment; a 20% discount would wipe it out entirely. Everyone running the same loop sells stETH at once, deepening the discount: a looping cascade.'}
]});

/* ======================================================= leveraged tokens & cost of leverage */
ML.add({id:'leveraged-tokens',title:'Leveraged Tokens & the Cost of Leverage',min:9,lvl:'Intermediate',
sub:'3× products rebalance daily, so in choppy markets they lose value even when the price goes nowhere.',
keys:'leveraged tokens 3x ETF daily rebalancing volatility decay beta slippage funding cost carry cost of leverage',
learn:['Daily-rebalanced 3× products','Volatility decay in a choppy market','Why long-term returns aren’t 3×','The running cost of leverage'],
cheat:['Leveraged tokens/ETFs target a fixed multiple (e.g. 3×) of the <b>daily</b> return and rebalance every day.','In sideways, volatile markets they lose value: <b>volatility decay</b> ≈ L(L−1)σ²/2 per period.','In smooth trends they can beat 3×; over long periods, results can be anything.','Plus the cost of leverage itself: perp funding (lesson 4.2), borrow rates, management fees.'],
met:[['btc','BTC','trend'],['tok','3× token','bolt']],
draw(si,g){
  const s=[];
  if(si===0){
    const moves=[.1,-.0909,.1,-.0909];let b=100,t=100;const rows=[{c:['start','100','100']}];moves.forEach((m,i)=>{b*=1+m;t*=1+3*m;rows.push({c:['day '+(i+1)+' ('+F.pp(m,1)+')',b.toFixed(1),t.toFixed(1)]})});
    s.push(g.table(150,70,[{t:'Choppy market',w:240,a:'l'},{t:'BTC',w:130},{t:'3× token',w:130}],rows,{rh:40}));
    s.push(g.panel(150,320,'BTC back to 100; token down ~'+(100-t).toFixed(0)+'%',['each loss is taken on a bigger base','than the gain before it'],'red',{w:420}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,120],yr:[0,220],nx:6,ny:5,xl:'days',title:'BTC flat but volatile: BTC vs a 3× daily token'});
    const r=U.rng(15);let b=100,t=100;const pb=[[0,100]],pt=[[0,100]];for(let d=1;d<=120;d++){const m=U.gauss(r)*.035-(b-100)/100*.04;b*=1+m;t*=1+3*m;pb.push([d,b]);pt.push([d,t])}
    s.push(P.svg,g.lines(P,[{pts:pb,c:'orange',l:'BTC'},{pts:pt,c:'purple',l:'3× token',ly:14}]),g.yt(P,[0,100,200]));
  }else if(si===2){
    s.push(g.box(430,80,420,64,'decay ≈ L·(L−1)·σ² ÷ 2','purple',{hot:1,fs:15}));
    s.push(g.table(150,180,[{t:'Annual vol',w:180,a:'l'},{t:'2× drag / yr',w:150},{t:'3× drag / yr',w:150}],[.3,.5,.7].map(v=>({c:[F.p(v,0),F.p(1*v*v,0),F.p(3*v*v,0)],hi:v===.5})),{rh:40}));
    s.push(g.T(430,370,'BTC vol ~50% → a 3× product needs ~75%/yr of drift just to keep up',{a:'middle',cls:'m'}));
  }else{
    s.push(g.wf(90,70,560,300,[['3× gross\nreturn',30,'t'],['Vol decay',-12],['Funding /\nborrow',-9],['Fees',-3.5],['Net',5.5,'t']],{fmt:v=>v+'%',max:35}));
    s.push(g.panel(680,90,'Stylised year',['BTC +10%','3× → +30% gross','≈ +5% net'],'yellow',{w:170}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Up 10%, down 9.1%',short:'Decay',m:{btc:'100 → 100',tok:'100 → ~89'},
  b:'A 3× BTC token multiplies each <b>day’s</b> move by three. BTC goes up 10%, then down 9.09%, twice: it ends exactly where it started. The token goes +30%, −27%, +30%, −27% and ends about 11% lower. Losses land on a bigger base than the gains that preceded them.'},
 {k:'insight',t:'Sideways markets eat leverage',short:'Chop',
  b:'Over months of volatile, trendless trading the effect compounds. BTC can finish roughly flat while the 3× token is down sharply. In a strong, smooth trend the same daily compounding works for you and the token can beat 3×.'},
 {k:'math',t:'The drag formula',short:'Formula',
  b:'Volatility drag for leverage L is about L(L − 1)σ²/2 per period. For BTC’s roughly 50% annual volatility, a 3× product loses about 75% a year to drag alone before any price change. It is the same maths that makes over-betting destroy wealth (Kelly, lesson 9.4).'},
 {k:'tradeoff',t:'The running cost of leverage',short:'Costs',
  b:'Every leveraged position also pays to borrow: perp funding (often ~10% a year, much more in hot markets), margin interest or DeFi borrow rates, plus product fees. Leverage is a short-term tool; held for long periods, its costs and drag usually dominate.'}
]});

/* ======================================================= corporate BTC treasuries */
ML.add({id:'btc-treasury',title:'Corporate Bitcoin Treasuries',min:10,lvl:'Intermediate',
sub:'Companies that raise equity and debt to buy Bitcoin: a leveraged BTC bet in a stock wrapper, priced at a premium or a discount.',
keys:'bitcoin treasury company MicroStrategy Strategy MSTR mNAV premium convertible notes preferred stock BTC per share leverage',
learn:['The playbook: raise capital, buy BTC','mNAV: premium to the BTC held','Why a premium lets them buy more','What happens when the premium flips'],
cheat:['A <b>bitcoin treasury company</b> holds BTC as its main asset, funding purchases with new shares, convertibles (lesson 10.4) and preferred stock.','MicroStrategy (renamed Strategy in 2025) started in 2020 and became the largest corporate holder by far.','<b>mNAV</b> = market cap ÷ value of BTC held. Above 1, issuing shares to buy BTC increases BTC per share.','Below 1, the flywheel reverses; debt and preferred dividends still have to be paid.'],
met:[['mnav','mNAV','scale'],['bps','BTC / share','layers']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,230,200,80,'Kopi Nusa Digital','orange',{hot:1,sub:'a former software firm'}),g.box(450,120,200,60,'Sell new shares','blue',{flat:1}),g.box(450,230,200,60,'Issue convertibles','purple',{flat:1}),g.box(450,340,200,60,'Issue preferreds','gray',{flat:1}),g.box(750,230,160,80,'Buy BTC','yellow',{hot:1}));
    [120,230,340].forEach(y=>s.push(g.A(250,230,350,y,{c:'edge',w:1.4}),g.A(550,y,670,230,{c:'edge',w:1.4})));
  }else if(si===1){
    s.push(g.stack(170,60,170,340,[['BTC held',10,'yellow'],['Premium',6,'blue']],{fmt:v=>'$'+v+'B',title:'Market cap $16B, BTC $10B'}));
    s.push(g.box(620,140,260,70,'mNAV = 16 ÷ 10 = 1.6','blue',{hot:1}),g.panel(480,240,'Why pay a premium?',['access to BTC in a stock account','expected future accretion','embedded leverage'],'yellow',{w:300}));
  }else if(si===2){
    s.push(g.table(110,60,[{t:'Sell $1.6B of stock at mNAV 1.6',w:330,a:'l'},{t:'Before',w:120},{t:'After',w:120}],[{c:['BTC held','166,667','193,333']},{c:['shares (millions)','100','110']},{c:['BTC per share','0.001667','0.001758'],b:1,tone:'green'},{c:['change','','+5.5%']}],{rh:40}));
    s.push(g.panel(110,290,'The flywheel',['premium → accretive issuance → more BTC per share','→ narrative → premium (while it lasts)'],'green',{w:520}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,24],yr:[.6,2.6],nx:12,ny:4,xl:'months (stylised)',title:'mNAV over a cycle'});
    const pts=U.range(25).map(m=>[m,m<10?1.4+.1*m:m<14?2.4-.25*(m-10):1.4-.07*(m-14)]);
    s.push(P.svg,P.line([[0,1],[24,1]],'red',{cls:'dash',w:2}),P.line(pts,'blue',{w:3}),g.yt(P,[.6,1,1.6,2.2],v=>v.toFixed(1)+'×'),g.band(P,19.5,24,'red','below 1: flywheel reverses'));
    s.push(g.panel(560,100,'Below 1',['issuing stock now dilutes BTC/share','interest and dividends still due','pressure to sell BTC to pay them'],'red',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The playbook',short:'Playbook',
  b:'Since 2020, a growing list of listed companies, led by MicroStrategy (renamed Strategy in 2025), have turned themselves into Bitcoin holding vehicles. They raise money by selling shares, convertible bonds (lesson 10.4) and preferred stock, and use it to buy BTC. Strategy became by far the largest corporate holder, with hundreds of thousands of BTC.'},
 {k:'math',t:'mNAV: the premium',short:'mNAV',m:{mnav:'1.6×'},
  b:'Compare the company’s market cap with the BTC on its balance sheet. If shareholders value $10B of BTC at $16B, the <b>mNAV</b> is 1.6. Investors have paid premiums for easy access to BTC in a stock account, for leverage, and for expected future growth in BTC per share.'},
 {k:'insight',t:'Why the premium matters',short:'Flywheel',m:{bps:'+5.5%'},
  b:'At mNAV 1.6, selling $1.6B of new stock buys $1.6B of BTC, more than the $1B of BTC those shares “contained”. BTC per share rises, which the market rewards, which keeps the premium high. As long as the premium holds, raising capital is accretive.'},
 {k:'risk',t:'When it flips',short:'Below 1',m:{mnav:'< 1'},
  b:'If enthusiasm fades and mNAV drops below 1, issuing stock now reduces BTC per share. But the convertible interest and preferred dividends are still due, so the company may have to sell BTC or issue on bad terms. It is a leveraged Bitcoin position whose funding depends on market sentiment.'}
]});

/* ======================================================= 2022 contagion */
ML.add({id:'crypto-contagion',title:'The 2022 Crypto Credit Crisis',min:11,lvl:'Intermediate',
sub:'Terra collapses, a hedge fund defaults, lenders freeze, an exchange fails: how leverage linked crypto firms into a chain.',
keys:'crypto contagion 2022 Terra Luna UST Three Arrows Capital 3AC Celsius Voyager BlockFi FTX Alameda bank run counterparty risk',
learn:['May: Terra and UST collapse','June–July: 3AC, Celsius, Voyager','November: FTX','What links them: leverage and rehypothecation'],
cheat:['<b>May 2022</b>: the algorithmic stablecoin UST lost its peg and Terra’s LUNA collapsed (lesson 4.5).','<b>June–July</b>: hedge fund Three Arrows Capital (3AC) defaulted; lenders Celsius and Voyager froze withdrawals and filed for bankruptcy.','<b>November</b>: exchange FTX collapsed after customer funds were found to have been used by its affiliate Alameda Research; BlockFi followed.','Common thread: uncollateralised loans, re-lent customer assets, and no lender of last resort.'],
met:[['st','Stage','alert']],
hero:1,
draw(si,g){
  const s=[];
  const node=(x,y,l,c,o={})=>g.box(x,y,170,58,l,c,{hot:o.hot,dim:o.dim,sub:o.sub});
  const all=[[120,120,'Terra / UST','red','May'],[340,240,'3AC','orange','Jun'],[120,360,'Voyager','purple','Jul'],[560,120,'Celsius','purple','Jun'],[560,360,'BlockFi','blue','Nov'],[780,240,'FTX / Alameda','red','Nov']];
  const upto=[1,4,4,6][si];
  all.forEach(([x,y,l,c,m],i)=>s.push(node(x,y,l,c,{hot:i<upto,dim:i>=upto,sub:m+' 2022'})));
  const E2=[[0,1],[1,2],[1,3],[1,4],[5,4]];
  E2.forEach(([a,b])=>{if(b<upto){const A=all[a],B=all[b];s.push(g.A(A[0]+(B[0]>A[0]?85:B[0]<A[0]?-85:0),A[1]+(B[1]>A[1]?29:B[1]<A[1]?-29:0),B[0]+(B[0]>A[0]?-85:B[0]<A[0]?85:0),B[1]+(B[1]>A[1]?-29:B[1]<A[1]?29:0),{c:'red',w:2}))}});
  if(si===3)s.push(g.panel(200,390,'Common thread',['loans with little collateral · customer assets re-lent · no lender of last resort'],'yellow',{w:640}));
  return s.join('');
},
steps:[
 {k:'history',t:'May: Terra collapses',short:'Terra',m:{st:'UST depegs'},
  b:'TerraUSD (UST) was an algorithmic stablecoin with no hard reserves (lesson 4.5), propped up by an ~20% yield on the Anchor protocol. In May 2022 large withdrawals broke the peg; the mechanism minted LUNA to defend it, LUNA’s price collapsed, and tens of billions of dollars of value vanished within days.'},
 {k:'history',t:'June–July: the lenders fall',short:'3AC & lenders',m:{st:'defaults spread'},
  b:'Hedge fund Three Arrows Capital had borrowed heavily from crypto lenders, often with little collateral, and held large LUNA and stETH positions. When it defaulted, its lenders were hit: Voyager had lent 3AC hundreds of millions. Celsius, already facing a run, froze withdrawals in June; Voyager and Celsius filed for bankruptcy in July.'},
 {k:'history',t:'November: FTX',short:'FTX',m:{st:'exchange fails'},
  b:'In November, reports about the balance sheet of Alameda Research, the trading firm linked to exchange FTX, triggered a run. FTX could not meet withdrawals because customer funds had been used by Alameda. It filed for bankruptcy within days and its founder was later convicted of fraud. BlockFi, which had been rescued by FTX in the summer, failed weeks later.'},
 {k:'recap',t:'What linked them',short:'Lessons',
  b:'The same failure modes as traditional bank runs, without the safety net: firms lent to each other on trust instead of collateral, re-lent customer assets (rehypothecation, lesson 11.1), and promised instant withdrawals against illiquid positions. With no central bank to provide liquidity, each failure forced the next.'}
]});

/* ======================================================= crypto options */
ML.add({id:'crypto-options',title:'Crypto Options',min:10,lvl:'Advanced',
sub:'BTC and ETH options: higher volatility than stocks, a skew that can point the other way, and settlement in coins.',
keys:'crypto options bitcoin options Deribit DVOL implied volatility skew call skew inverse options IBIT options covered call yield',
learn:['Where crypto options trade','Volatility at crypto levels','Skew that can favour calls','Inverse (coin-settled) contracts'],
cheat:['Most crypto options volume trades on specialist exchanges (Deribit has long dominated); options on spot BTC ETFs listed in the US from late 2024.','BTC implied vol is often 40–70%, several times a typical stock index; DVOL is a VIX-style index for BTC.','Unlike equities (put skew, lesson 2.7), BTC skew often turns to <b>calls</b> in rallies, when traders pay up for upside.','Many crypto options are <b>inverse</b>: priced and settled in BTC, so payoffs in dollars change shape.'],
met:[['iv','ATM IV','bolt']],
draw(si,g){
  const s=[];const T=30/365;
  if(si===0){
    s.push(g.T(430,40,'30-day ATM implied volatility (stylised typical levels)',{a:'middle',cls:'b'}),g.hbars(140,80,620,[['S&P 500',.15],['KOPI (a single stock)',.3],['ETH',.65],['BTC',.5]],{lw:220,rh:64,c:['gray','orange','purple','yellow'],fmt:v=>F.p(v,0)}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.7,1.3],yr:[.3,.8],nx:6,ny:5,xl:'strike ÷ spot',title:'30-day implied vol by strike: equity put skew vs BTC in a bull market'});
    s.push(P.svg,g.lines(P,[{pts:U.range(61).map(i=>{const k=.7+i*.01;return [k,.45+.6*(1-k)*(k<1?1:.2)+.5*(k-1)*(k-1)]}),c:'red',l:'equity-style',ly:-6},{pts:U.range(61).map(i=>{const k=.7+i*.01;return [k,.5+.35*(k-1)+.8*(k-1)*(k-1)]}),c:'green',l:'BTC bull',ly:10}]),g.yt(P,[.3,.5,.7],v=>F.p(v,0)),g.xt(P,[.7,.85,1,1.15,1.3],v=>v.toFixed(2)));
  }else if(si===2){
    const K=BTC,prem=E.bs(BTC,K,T,.04,.5);
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[30000,100000],yr:[-.2,.5],nx:7,ny:7,xl:'BTC at expiry ($)',title:'Long 60k call, inverse (paid & settled in BTC): payoff in BTC'});
    s.push(P.svg,P.line([[30000,0],[100000,0]],'gray',{cls:'thin'}),P.fn(S=>Math.max(0,S-K)/S-prem/BTC,'purple',{w:3}),g.yt(P,[-.2,0,.2,.4],v=>v.toFixed(1)+' BTC'),g.xt(P,[30000,50000,70000,90000],v=>'$'+v/1000+'k'),g.pill(P.sx(88000),P.sy((88000-K)/88000-prem/BTC)+22,'payoff in BTC flattens: max 1 BTC','purple'));
  }else{
    s.push(g.panel(70,70,'Covered calls on BTC',['holders sell upside calls for yield','(lesson 2.6), often 10–20%/yr','because volatility is so high'],'green',{w:360}),g.panel(470,70,'Buying protection',['puts on BTC or ETF shares','hedge loans (11.1) and treasuries (11.5)'],'blue',{w:330}),g.box(430,320,560,70,'Same Greeks, bigger numbers','purple',{hot:1,sub:'theta, gamma and vega all scale with ~50% volatility'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Volatility at crypto scale',short:'Levels',m:{iv:'≈ 50%'},
  b:'Everything from module 02 applies to crypto options, with bigger numbers. Bitcoin’s implied volatility often sits around 40–70%, three or four times a stock index. DVOL, a VIX-style index built from BTC options, tracks it. Most volume has traded on specialist crypto venues, and US-listed options on spot Bitcoin ETFs arrived in late 2024.'},
 {k:'insight',t:'A skew that can flip',short:'Skew',
  b:'Equity markets always charge more for downside puts (lesson 2.7). In crypto, during strong rallies, traders often pay more for <b>upside calls</b>: the fear is missing the move, not the crash. In sell-offs the skew swings back to puts. The skew itself is a sentiment gauge.'},
 {k:'math',t:'Inverse contracts',short:'Inverse',
  b:'Many crypto options are <b>inverse</b>: quoted and settled in BTC, not dollars. A call’s payoff is (S − K) ÷ S bitcoins, which can never exceed 1 BTC. For a dollar-based trader that changes the shape of the payoff and adds BTC exposure to the premium itself. Check which kind you are trading.'},
 {k:'tradeoff',t:'How they are used',short:'Uses',
  b:'Long-term holders sell covered calls for yield, earning high premiums because volatility is high. Borrowers and treasury companies buy puts to protect against liquidation or margin calls. Speculators use calls for leverage. The Greeks are the same; the scale of every move is bigger.'}
]});

})();
