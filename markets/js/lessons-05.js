/* 05 · Prediction Markets & Alternative Venues */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const Q='Will the Central Bank of Nusa cut rates in March?';

/* ======================================================= prediction market */
function pmPath(){const r=U.rng(17);let p=.45;const a=[];for(let d=0;d<=60;d++){if(d===14)p+=.12;if(d===31)p-=.08;if(d===45)p+=.18;p=U.clamp(p+U.gauss(r)*.015,.03,.97);a.push([d,d===60?1:p])}return a}
const PM=pmPath();
ML.add({id:'prediction-market',title:'Prediction Markets',min:9,lvl:'Beginner',
sub:'Exchanges where you trade contracts on real-world events, and the price reads as the crowd’s probability.',
keys:'prediction market event contract Kalshi Polymarket forecasting election economic data CFTC',
learn:['An event becomes a tradeable contract','Prices move with news and resolve to 0 or 1','What people use them for'],
cheat:['A <b>prediction market</b> lists contracts that pay out depending on whether an event happens (elections, data releases, sports, weather…).','Prices sit between $0 and $1 and are read as the market’s <b>implied probability</b>.','At resolution the winning side pays $1, the losing side $0.','Venues include regulated exchanges (e.g. Kalshi, CFTC-regulated in the US) and crypto-based markets (e.g. Polymarket).'],
met:[['yes','YES price','trend'],['p','Implied probability','percent']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,90,620,60,Q,'green',{hot:1,fs:12}));
    s.push(g.box(270,240,240,110,'YES  45¢','green',{hot:1,sub:'pays $1 if the cut happens'}),g.box(590,240,240,110,'NO  55¢','red',{hot:1,sub:'pays $1 if it does not'}));
    s.push(g.A(330,125,280,180,{c:'green'}),g.A(530,125,580,180,{c:'red'}),g.T(430,350,'YES + NO = $1.00',{a:'middle',cls:'h'}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[0,1],nx:6,ny:4,xl:'days until the decision',title:'YES price for the March rate cut'});
    s.push(P.svg,P.line(PM,'green',{w:3}),g.yt(P,[0,.25,.5,.75,1],v=>Math.round(v*100)+'¢'),g.xt(P,[0,10,20,30,40,50,60],v=>60-v));
    [[14,'weak jobs data','green'],[31,'hot inflation print','red'],[45,'governor hints at cut','green'],[60,'cut announced: $1','yellow']].forEach(([d,l,c],i)=>s.push(g.C(P.sx(d),P.sy(PM[d][1]),5,c),g.pill(P.sx(d)+(d===60?-70:0),P.sy(PM[d][1])+(i%2?22:-18),l,c)));
  }else{
    s.push(g.panel(70,70,'Forecasting',['a live, money-backed probability','that updates within seconds of news'],'green',{w:360}),g.panel(470,70,'Hedging',['a firm exposed to a rate decision','or a weather event can offset it'],'blue',{w:330}),g.panel(70,240,'Speculation',['trade your view on any event','with a capped, known downside'],'yellow',{w:360}),g.panel(470,240,'Regulation varies',['US: CFTC-regulated venues (Kalshi)','crypto venues (Polymarket) elsewhere','rules on sports/elections keep changing'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'An event as a contract',short:'Contract',m:{yes:'45¢',p:'45%'},
  b:`“${Q}” becomes two contracts. <b>YES</b> pays $1 if the cut happens; <b>NO</b> pays $1 if it doesn’t. They trade on an exchange like any other asset. Today YES costs 45¢: traders collectively put the chance at about 45%.`},
 {k:'insight',t:'Prices move with news',short:'Price path',m:{yes:'45¢ → $1',p:'→ 100%'},
  b:'Every new piece of information moves the price: a weak jobs report pushes YES up, a hot inflation print knocks it down. On decision day the contract <b>resolves</b>: YES holders get $1, NO holders get nothing. The chart is a running forecast, updated by people with money at stake.',
  n:['Weak jobs data: YES rises','Hot inflation: YES falls','Governor hints at a cut: YES jumps','Decision: YES resolves to $1']},
 {k:'recap',t:'What they are used for',short:'Uses',
  b:'Prediction markets are forecasting tools, hedging instruments and a way to speculate on almost anything with a capped downside. Their legal status depends on the venue and the event, and has been changing quickly.'}
]});

/* ======================================================= binary contracts */
ML.add({id:'binary-contracts',title:'Binary Event Contracts',min:8,lvl:'Beginner',
sub:'All-or-nothing payoffs: $1 or $0. Simple to price, simple to reason about.',
keys:'binary option event contract all or nothing payout yes no expected value fees spread',
learn:['The $1 / $0 payoff','YES + NO = $1','Profit, loss and expected value','Fees and the overround'],
cheat:['A <b>binary contract</b> pays a fixed amount (typically $1.00) if the event occurs and $0.00 if not.','Holding one YES and one NO always pays exactly $1, so fair prices satisfy YES + NO = $1.','Buying YES at p: win (1 − p), lose p. Expected value = q − p, where q is your probability.','Spreads and fees mean you usually pay YES ask + NO ask &gt; $1.'],
met:[['buy','Buy','dollar'],['ev','Expected value','target']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,1],yr:[0,1.2],nx:2,ny:4,grid:false,xl:'',title:'Payout of one YES contract'});
    s.push(P.svg,g.R(P.sx(.15),P.sy(0)-2,150,2,{fill:'var(--red)'}),g.R(P.sx(.6),P.sy(1),150,P.sy(0)-P.sy(1),{fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.4}),g.T(P.sx(.25),P.sy(0)-14,'event does NOT happen: $0',{a:'middle',cls:'b',c:'red'}),g.T(P.sx(.71),P.sy(1)-10,'event happens: $1',{a:'middle',cls:'b',c:'green'}),g.yt(P,[0,.5,1],v=>'$'+v.toFixed(2)));
  }else if(si===1){
    s.push(g.table(150,70,[{t:'Buy 1 YES @ 65¢ + 1 NO @ 35¢',w:330,a:'l'},{t:'Cut',w:110},{t:'No cut',w:110}],[{c:['YES pays','$1.00','$0.00']},{c:['NO pays','$0.00','$1.00']},{c:['Total payout','$1.00','$1.00'],b:1,top:1},{c:['Cost','$1.00','$1.00']},{c:['Profit','$0','$0'],b:1,tone:'yellow'}],{rh:38}));
    s.push(g.panel(150,320,'So YES + NO must equal $1',['if they summed to 95¢, buy both: free 5¢','(lesson 5.7: event arbitrage)'],'green',{w:550}));
  }else if(si===2){
    s.push(g.bars(130,80,300,280,[.35,.65],{labels:['win: +35¢','lose: −65¢'],c:['green','red'],fmt:false,gap:60}));
    s.push(g.table(500,80,[{t:'Buy YES at 65¢',w:200,a:'l'},{t:'',w:110}],[{c:['your probability','70%']},{c:['EV = 0.70×35 − 0.30×65','+3.5¢'],b:1,tone:'green'},{c:['if you think 60%','−5¢'],tone:'red'},{c:['rule: buy if q > price','']}],{rh:36}));
  }else{
    s.push(g.ladder(140,60,{bids:[[63,800],[62,1500],[61,900],[60,2000]],asks:[[66,700],[67,1200],[68,1600],[69,900]],bb:63,ba:66,dp:0},{n:4,w:300,midLabel:'YES book (¢)'}));
    s.push(g.table(520,80,[{t:'Cost to buy both',w:190,a:'l'},{t:'',w:90}],[{c:['YES ask','66¢']},{c:['NO ask (100 − YES bid)','37¢']},{c:['Total','$1.03'],b:1,tone:'red'},{c:['+ exchange fees','~1–2¢']}],{rh:34}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'All or nothing',short:'Payoff',m:{buy:'YES 65¢'},
  b:'A binary event contract has only two possible endings. If the event happens, YES pays exactly <b>$1.00</b>; if not, it pays <b>$0.00</b>. No partial credit, no “how much”: only “whether”.'},
 {k:'math',t:'YES + NO = $1',short:'Pairing',
  b:'Holding one YES and one NO guarantees $1 whatever happens. So in a fair, frictionless market their prices must add to $1. That simple identity anchors every binary market and is the basis of most arbitrage between them.'},
 {k:'math',t:'Profit, loss and expected value',short:'EV',m:{ev:'+3.5¢ if you think 70%'},
  b:'Buying YES at 65¢ risks 65¢ to win 35¢. Whether that is a good trade depends only on your own probability <i>q</i>: expected value = q − 0.65. If you think the cut is 70% likely, each contract is worth +3.5¢ to you; at 60% it is −5¢.'},
 {k:'tradeoff',t:'Spreads and fees',short:'Costs',
  b:'Real books have spreads. Buying YES at the ask and NO at the ask typically costs a bit more than $1, plus fees. That overround is the cost of trading, and it means a small edge can disappear entirely.'}
]});

/* ======================================================= implied probability */
const CAND=[['Adi',48,'blue'],['Bayu',35,'red'],['Citra',12,'green'],['Dewi',7,'purple']];
ML.add({id:'implied-prob',title:'Implied Probability',min:8,lvl:'Beginner',
sub:'Reading a price as a probability, normalising multi-outcome markets, and spotting biases.',
keys:'implied probability odds conversion decimal odds overround vig favourite longshot bias calibration',
learn:['Price → probability','Normalising multi-outcome markets','Converting betting odds','The favourite-longshot bias'],
cheat:['A $1 binary at 65¢ implies ≈ 65% probability (ignoring fees and risk preferences).','Multi-outcome markets often sum to more than 100% (the <b>overround</b>); divide each price by the total to normalise.','Decimal odds d → implied probability 1/d; American −186 → 186/286 ≈ 65%.','Longshots tend to be overpriced and favourites underpriced (<b>favourite-longshot bias</b>).'],
met:[['p','Implied','percent'],['sum','Book total','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.gauge(430,300,170,.65,'price 65¢ → 65% chance of a cut','green','65%'));
    s.push(g.panel(80,70,'Read it as',['“the market thinks','  roughly 2 in 3”'],'yellow',{w:230}),g.panel(570,70,'Not exactly',['fees, spreads, and risk','appetite shift it slightly'],'gray',{w:230}));
  }else if(si===1){
    const tot=CAND.reduce((a,c)=>a+c[1],0);
    s.push(g.table(110,70,[{t:'Who wins the Nusa election?',w:260,a:'l'},{t:'YES price',w:120},{t:'Normalised',w:140}],[...CAND.map(([n,v])=>({c:[n,v+'¢',F.p(v/tot,1)]})),{c:['Total',tot+'¢','100.0%'],b:1,top:1,tone:'yellow'}],{rh:38}));
    s.push(g.panel(110,330,'Overround',[`prices add to ${tot}¢, not 100¢`,'divide each by the total'],'red',{w:330}));
  }else if(si===2){
    s.push(g.table(110,80,[{t:'Same 65% event quoted as',w:300,a:'l'},{t:'Format',w:150},{t:'→ probability',w:150}],[{c:['Prediction market','65¢','65%']},{c:['Decimal odds','1.54','1 ÷ 1.54 = 65%']},{c:['Fractional odds','8/15','15 ÷ 23 = 65%']},{c:['American odds','−186','186 ÷ 286 = 65%']}],{rh:42}));
  }else{
    const P=g.plot({x:80,y:50,w:460,h:330,xr:[0,1],yr:[0,1],nx:5,ny:5,xl:'market price',yl:'how often it actually happened',title:'Calibration of a stylised market'});
    const pts=U.range(11).map(i=>{const p=i/10;return [p,U.clamp(p+.12*(p-.5)*(p<.5?1:.6)-(p<.2?.04:0),0,1)]});
    s.push(P.svg,P.line([[0,0],[1,1]],'gray',{cls:'dash',w:1.6}),P.line(pts,'purple',{w:3}),P.pts(pts.map(p=>({x:p[0],y:p[1],c:'purple'})),4),g.yt(P,[0,.5,1],v=>F.p(v,0)),g.xt(P,[0,.5,1],v=>Math.round(v*100)+'¢'));
    s.push(g.panel(580,80,'Favourite-longshot bias',['5¢ longshots win less than 5%','90¢ favourites win a bit more','people overpay for lottery tickets'],'yellow',{w:250}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Price is probability',short:'Reading',m:{p:'65%'},
  b:'Because a YES contract pays $1, its price in cents reads directly as a percentage. A 65¢ price means traders, in aggregate and weighted by money, think the event is about <b>65%</b> likely.'},
 {k:'math',t:'Multi-outcome markets',short:'Normalise',m:{sum:'102%'},
  b:'With four candidates, each has its own YES contract. Their prices should sum to 100¢, but usually sum to a bit more: the <b>overround</b>, from spreads and fees. Divide each price by the total to get probabilities that add to 100%.'},
 {k:'technique',t:'Converting odds',short:'Odds',
  b:'Sportsbooks and betting exchanges quote the same thing in other formats. Decimal odds of 1.54 mean $1.54 back per $1 staked, so the implied probability is 1 ÷ 1.54 ≈ 65%. Converting everything to probability lets you compare venues (lesson 5.7).'},
 {k:'insight',t:'Biases',short:'Biases',
  b:'Implied probabilities are good but not perfectly calibrated. A long-documented pattern is the <b>favourite-longshot bias</b>: cheap longshots happen less often than their price implies, and heavy favourites slightly more often.'}
]});

/* ======================================================= wisdom of the crowd */
const GU=(()=>{const r=U.rng(42);return U.range(400).map(()=>549+U.gauss(r)*95)})();
ML.add({id:'wisdom-crowd',title:'Information Aggregation',min:9,lvl:'Intermediate',
sub:'Why many independent, incentivised guesses can beat experts and polls, and when the crowd fails.',
keys:'wisdom of the crowd information aggregation Galton efficient market hypothesis Hayek forecasting accuracy polls herding',
learn:['Averaging independent guesses','Error shrinks with more traders','Incentives: money weights information','When crowds fail'],
cheat:['Averaging many independent estimates cancels individual errors (Galton’s ox, 1906).','Error of the average shrinks roughly with 1/√N, if errors are independent.','Markets weight opinions by conviction: traders with better information trade more and move the price.','Crowds fail with correlated errors (herding), thin liquidity, manipulation, or when nobody has real information.'],
met:[['n','Traders','user'],['err','Error','target']],
draw(si,g){
  const s=[];const mean=GU.reduce((a,b)=>a+b,0)/GU.length;
  if(si===0){
    const bins=U.range(16).map(i=>GU.filter(v=>v>=300+i*30&&v<330+i*30).length);
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[300,780],yr:[0,Math.max(...bins)+10],nx:8,ny:4,xl:'guess (kg)',title:'400 fairgoers guess the weight of an ox'});
    s.push(P.svg,...bins.map((b,i)=>g.R(P.sx(300+i*30)+1,P.sy(b),P.sx(330)-P.sx(300)-2,P.sy(0)-P.sy(b),{fill:'var(--blue-bg)',stroke:'var(--edge)',sw:1})),P.line([[543,0],[543,P.yr[1]]],'green',{w:2.4}),P.line([[mean,0],[mean,P.yr[1]]],'orange',{w:2.4,cls:'dash'}),g.xt(P,[300,420,540,660,780]));
    s.push(g.pill(P.sx(543)-60,P.y+20,'true 543 kg','green'),g.pill(P.sx(mean)+70,P.y+44,'average '+mean.toFixed(0)+' kg','orange'));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[1,400],yr:[0,90],nx:4,ny:3,xl:'number of independent guessers',title:'Average error of the crowd’s mean (kg)'});
    const r=U.rng(1);const pts=[1,2,5,10,20,50,100,200,400].map(n=>{let e=0;for(let k=0;k<200;k++){let s2=0;for(let i=0;i<n;i++)s2+=GU[Math.floor(r()*400)];e+=Math.abs(s2/n-543)}return [n,e/200]});
    s.push(P.svg,P.line(pts,'purple',{w:3}),P.pts(pts.map(p=>({x:p[0],y:p[1],c:'purple'})),4),P.line([[1,6],[400,6]],'red',{cls:'dash thin'}),g.yt(P,[0,30,60,90],v=>v+'kg'),g.xt(P,[1,100,200,300,400]),g.T(P.sx(400)-6,P.sy(6)-6,'floor: shared bias never averages out',{a:'end',cls:'m'}));
  }else if(si===2){
    s.push(g.box(150,140,200,60,'Pollster','gray',{sub:'one survey, weekly'}),g.box(150,240,200,60,'Pundit','gray',{sub:'one opinion'}),g.box(150,340,200,60,'Insider','green',{hot:1,sub:'knows a little more'}));
    s.push(g.box(560,240,260,120,'Market price','purple',{hot:1,sub:'updates with every trade'}));
    s.push(g.A(255,140,425,215,{c:'gray',w:1.4}),g.A(255,240,425,240,{c:'gray',w:1.4}),g.A(255,340,425,265,{c:'green',w:4,l:'trades big',lt:'green'}));
    s.push(g.panel(470,80,'Hayek (1945)',['prices pull together knowledge','that no single person holds'],'yellow',{w:330}));
  }else{
    s.push(g.panel(70,70,'Herding',['everyone reads the same source','errors no longer cancel'],'red',{w:340}),g.panel(460,70,'Thin markets',['a few traders set the price','one whale can move it'],'red',{w:340}),g.panel(70,240,'Manipulation',['a trader pays to move the price','to influence public opinion'],'red',{w:340}),g.panel(460,240,'No one knows',['far-future or novel events','money can’t buy missing data'],'yellow',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Galton’s ox',short:'Galton',m:{n:'400',err:Math.abs(mean0()-543).toFixed(0)+' kg'},
  b:'In 1906 Francis Galton looked at about 800 guesses of an ox’s weight at a country fair. Individual guesses were all over the place; their middle was within 1% of the truth. Our simulated 400 guessers show the same thing: wild individuals, an accurate average.'},
 {k:'math',t:'Errors cancel, up to a point',short:'Scale',
  b:'If people’s errors are independent, the crowd’s average error shrinks roughly with 1/√N: four times the people, half the error. But any error everybody shares, a common bias, never averages out. Independence matters more than headcount.'},
 {k:'insight',t:'Markets weight by conviction',short:'Incentives',
  b:'A poll counts each person once. A market lets people with better information trade more and move the price further, and punishes the overconfident by taking their money. Hayek’s point: prices aggregate knowledge scattered across many people. That is the theory behind prediction markets.'},
 {k:'tradeoff',t:'When crowds fail',short:'Failures',
  b:'Crowds go wrong when their errors are correlated (everyone reads the same story), when markets are thin, when someone manipulates the price, or when nobody has real information. Market prices are a strong forecast, not an oracle.'}
]});
function mean0(){return GU.reduce((a,b)=>a+b,0)/GU.length}

/* ======================================================= CLOB vs LMSR */
ML.add({id:'clob-lmsr',title:'CLOB vs LMSR',min:11,lvl:'Advanced',
sub:'Two ways to run a prediction market: match traders in an order book, or let an algorithm always quote a price.',
keys:'CLOB central limit order book LMSR logarithmic market scoring rule Hanson automated market maker liquidity parameter b subsidy',
learn:['The CLOB: buyers meet sellers','The thin-market problem','LMSR: an algorithmic market maker','The liquidity parameter and the subsidy'],
cheat:['<b>CLOB</b> (central limit order book): limit orders rest in a book; trades happen when a buyer meets a seller (e.g. Kalshi, Polymarket).','In thin markets a CLOB can have no one on the other side.','<b>LMSR</b> (Hanson): cost C(q) = b · ln(Σ e^{q_i/b}); price_i = e^{q_i/b} ÷ Σ e^{q_j/b}. Always quotes, prices sum to 1.','Larger <b>b</b> = more liquidity (prices move less) but a larger worst-case loss for the operator: b · ln(n).'],
met:[['m','Mechanism','gear'],['b','b','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.ladder(140,60,{bids:[[63,800],[62,1500],[61,900],[60,2000],[59,700]],asks:[[64,700],[65,1200],[66,1600],[67,900],[68,500]],bb:63,ba:64,dp:0},{n:5,w:300,midLabel:'YES, 1¢ spread'}));
    s.push(g.panel(520,90,'CLOB',['traders post limit orders','a trade needs a counterparty','the exchange just matches','same as a stock exchange'],'blue',{w:290}));
  }else if(si===1){
    s.push(g.ladder(140,60,{bids:[[40,50],[30,20],[10,0],[5,0],[1,0]],asks:[[75,40],[90,10],[99,0],[99,0],[99,0]],bb:40,ba:75,dp:0},{n:2,w:300,midLabel:'spread 35¢!'}));
    s.push(g.panel(520,90,'A niche market',['“Will Kopi Nusa open a Tokyo','  store this year?”','a handful of traders','a 35¢ spread, 50 contracts deep','price tells you little'],'red',{w:300}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,400],yr:[.5,1],nx:8,ny:5,xl:'YES shares bought from the market maker',title:'LMSR: YES price as you buy (starting at 50%)'});
    s.push(P.svg,g.lines(P,[[50,'red'],[100,'orange'],[200,'green']].map(([b,c],i)=>({pts:U.range(81).map(k=>[k*5,E.lmsrP([k*5,0],b)[0]]),c,l:'b='+b,ly:[-4,8,0][i]}))),g.yt(P,[.5,.6,.7,.8,.9,1],v=>Math.round(v*100)+'¢'),g.xt(P,[0,100,200,300,400]));
  }else{
    const rows=[50,100,200].map(b=>{const t=E.lmsrBuy([0,0],b,0,100);return {c:['b = '+b,'$'+t.cost.toFixed(2),Math.round(t.p[0]*100)+'¢','$'+(b*Math.log(2)).toFixed(2)],hi:b===100}});
    s.push(g.table(110,70,[{t:'Buy 100 YES from 50¢',w:180,a:'l'},{t:'Cost',w:120},{t:'New price',w:130},{t:'Operator max loss',w:200}],rows,{rh:40}));
    s.push(g.panel(110,260,'The trade-off',['bigger b: deeper market, smoother prices','but the operator subsidises more'],'yellow',{w:400}),g.panel(560,260,'Used by',['early prediction markets','and many corporate markets'],'purple',{w:240}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The order book way',short:'CLOB',m:{m:'CLOB'},
  b:'Most large prediction markets today run a <b>central limit order book</b>, exactly like the stock exchange in lesson 1.3 but priced in cents of probability. Buyers and sellers post limit orders; the venue matches them. Liquid markets get 1¢ spreads and deep books.'},
 {k:'problem',t:'Thin markets',short:'Thin',
  b:'For niche questions there may be only a few traders. The book is empty or the spread is huge, so the “price” barely means anything and nobody can trade. The order book needs someone on the other side.'},
 {k:'solution',t:'LMSR: always a price',short:'LMSR',m:{m:'LMSR',b:'50–200'},
  b:'Robin Hanson’s <b>logarithmic market scoring rule</b> replaces the counterparty with a formula. The market maker tracks how many shares of each outcome have been sold (q) and charges C(q) = b·ln(Σe^{q/b}). Prices always exist, always sum to 1, and rise smoothly as people buy. The parameter <b>b</b> sets how fast.'},
 {k:'math',t:'Liquidity costs money',short:'Subsidy',m:{b:'100'},
  b:'A higher b means each trade moves the price less, which feels like a deep market. But the operator takes the other side of every trade, and its worst-case loss is b·ln(number of outcomes): about $69 for b = 100 in a yes/no market. LMSR is a deliberate subsidy paid to buy information.'}
]});

/* ======================================================= oracle */
ML.add({id:'oracle',title:'Oracles & Resolution',min:8,lvl:'Intermediate',
sub:'Someone, or something, has to decide what happened. How markets and smart contracts resolve real-world outcomes.',
keys:'oracle resolution source UMA optimistic oracle dispute Chainlink settlement ambiguity resolution criteria',
learn:['The resolution problem','Centralised resolution vs decentralised oracles','The optimistic oracle flow','Ambiguity risk'],
cheat:['An <b>oracle</b> is the data feed or arbitration process that tells a market or smart contract the real-world outcome.','Regulated exchanges resolve centrally against a named source (e.g. the official central-bank statement).','Decentralised markets use oracles such as optimistic oracles: anyone proposes an answer with a bond; if unchallenged it stands, if disputed, token holders vote.','Badly worded questions create ambiguity risk: you can be right about the world and wrong about the contract.'],
met:[['st','Status','check']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,230,200,70,'Real world','green',{sub:'CB announces a cut'}),g.box(430,230,200,80,'Oracle','purple',{hot:1,sub:'what happened?'}),g.box(720,230,200,70,'Market','blue',{sub:'pays YES $1'}));
    s.push(g.A(250,230,325,230,{c:'edge'}),g.A(535,230,615,230,{c:'edge'}),g.panel(250,330,'The hard part',['the blockchain cannot see the world','someone must report it, honestly'],'yellow',{w:360}));
  }else if(si===1){
    s.push(g.table(80,70,[{t:'',w:200,a:'l'},{t:'Centralised (exchange)',w:270,a:'l'},{t:'Decentralised oracle',w:250,a:'l'}],[{c:['Who decides','the venue, per its rulebook','bonded reporters + voters']},{c:['Source','named official source','proposal + challenge']},{c:['Speed','fast','hours to days']},{c:['Trust in','the regulated company','economic incentives']},{c:['Failure mode','operator error/bias','vote capture, bribery']}],{rh:40}));
  }else if(si===2){
    s.push(g.timeline(110,170,640,[['Event ends',''],['Proposal','with a bond'],['Challenge\nwindow','e.g. 2 hours'],['Dispute?','vote if yes'],['Settled','markets pay']],{on:2,done:2,c:'purple'}));
    s.push(g.panel(110,290,'Optimistic oracle',['assume the proposal is true unless challenged','liars lose their bond to the challenger'],'purple',{w:420}),g.panel(570,290,'Why it works',['honest answers are cheap','lying is expensive'],'green',{w:220}));
  }else{
    s.push(g.panel(70,70,'“Cut rates in March?”',['what about an emergency cut in February?','a cut to the lending facility only?'],'red',{w:360}),g.panel(470,70,'“Will X say Y?”',['exact words or the gist?','in an interview or a tweet?'],'red',{w:340}),g.box(430,320,540,80,'Read the resolution criteria, not just the title','yellow',{hot:1,sub:'traders price the rulebook, not the headline'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Who says what happened?',short:'Problem',m:{st:'awaiting outcome'},
  b:'A market that pays on a real-world event needs a trusted way to learn the outcome. A smart contract cannot read the central bank’s website. The system that bridges the gap is called an <b>oracle</b>.'},
 {k:'tradeoff',t:'Central vs decentralised',short:'Models',
  b:'A regulated exchange resolves itself, against a named source in its rulebook: fast and accountable, but you trust the operator. Crypto markets use decentralised oracles that replace that trust with economic incentives, at the cost of speed and new attack surfaces.'},
 {k:'technique',t:'The optimistic oracle',short:'Optimistic',m:{st:'challenge window'},
  b:'One popular design: anyone can <b>propose</b> an outcome by posting a bond. If nobody disputes it within a challenge window, it becomes final. If someone disputes, token holders vote, and whoever was wrong loses their bond. Most of the time nothing is disputed and resolution is cheap.',
  n:['Event ends','A proposer posts an answer + bond','Challenge window runs','No dispute → settled; dispute → vote']},
 {k:'risk',t:'Ambiguity risk',short:'Ambiguity',m:{st:'read the rules'},
  b:'The biggest real-world problem is wording. Edge cases nobody thought of (an emergency cut a week early, a partial outcome) can resolve a market against people who were right about the world. Experienced traders price the resolution criteria, not the headline.'}
]});

/* ======================================================= event-driven arbitrage */
const dig=E.N(E.greeks(40,45,30/365,.04,.3).d2);
ML.add({id:'event-arb',title:'Event-Driven Arbitrage',min:10,lvl:'Advanced',
sub:'The same event priced differently on two venues, or in a prediction market and in options. Buy both sides and lock in the gap.',
keys:'event driven arbitrage cross venue arbitrage Polymarket Kalshi digital option call spread implied probability resolution mismatch',
learn:['Cross-venue arbitrage','Fees, capital lock-up and rule mismatch','Prediction markets vs options','Risks'],
cheat:['If venue A’s YES + venue B’s NO cost less than $1, buying both locks in the difference.','Net edge = gap − fees − spread − cost of capital until resolution (annualise it!).','The biggest hidden risk: the two venues may resolve the “same” question differently.','Options embed probabilities too: a tight call spread approximates a digital option; N(d₂) ≈ risk-neutral P(S_T &gt; K).'],
met:[['gap','Gap','scale'],['net','Net edge','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(220,120,260,80,'Venue A','blue',{hot:1,sub:'YES 62¢'}),g.box(640,120,260,80,'Venue B','orange',{hot:1,sub:'YES 67¢ → NO 33¢'}));
    s.push(g.table(220,240,[{t:'Buy YES on A + NO on B',w:280,a:'l'},{t:'Cut',w:100},{t:'No cut',w:100}],[{c:['YES (A) pays','$1.00','$0']},{c:['NO (B) pays','$0','$1.00']},{c:['Cost','95¢','95¢']},{c:['Profit','+5¢','+5¢'],b:1,tone:'green'}],{rh:34}));
  }else if(si===1){
    s.push(g.wf(90,70,460,300,[['Gross\ngap',5,'t'],['Fees\nboth sides',-1.5],['Spread\n/ slippage',-1],['Capital\n4 months',-1.3],['Net',1.2,'t']],{fmt:v=>v.toFixed(1)+'¢',max:6}));
    s.push(g.panel(590,80,'Annualise it',['1.2¢ on 95¢ for 4 months','≈ 3.8% a year','barely beats T-bills'],'yellow',{w:240}),g.panel(590,240,'Resolution mismatch',['A: “official statement”','B: “any rate cut by Mar 31”','one emergency cut and','both legs can lose'],'red',{w:240}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[30,55],yr:[0,1],nx:5,ny:4,xl:'strike',title:'Option-implied P(KOPI above strike in 30 days)'});
    s.push(P.svg,P.fn(K=>E.N(E.greeks(40,K,30/365,.04,.3).d2),'purple',{w:3}),g.yt(P,[0,.25,.5,.75,1],v=>F.p(v,0)),g.xt(P,[30,35,40,45,50,55],v=>'$'+v),g.C(P.sx(45),P.sy(dig),6,'purple',{cls:'big'}),g.pill(P.sx(45)+40,P.sy(dig)-16,'45: '+F.p(dig,0),'purple'));
    s.push(g.panel(560,70,'Prediction market',['“KOPI above $45 on the 30th?”','YES trades at 12¢'],'blue',{w:260}),g.panel(560,200,'Options market',['45/46 call spread ≈ digital','implies ≈ '+F.p(dig,0)],'purple',{w:260}),g.panel(560,330,'Gap ≈ '+Math.abs(Math.round(dig*100)-12)+'¢',['buy the cheap one, sell the rich','(risk-neutral ≠ real-world prob)'],'yellow',{w:260}));
  }else{
    s.push(g.panel(70,70,'Execution risk',['one leg fills, the other moves','you are left with a naked bet'],'red',{w:360}),g.panel(470,70,'Venue & withdrawal risk',['funds stuck on one platform','different KYC, chains, currencies'],'red',{w:340}),g.panel(70,240,'Resolution risk',['the same headline, two rulebooks'],'red',{w:360}),g.panel(470,240,'Competition',['bots close obvious gaps fast','what is left is usually','compensation for real risk'],'yellow',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Same event, two prices',short:'Gap',m:{gap:'5¢'},
  b:'Venue A prices the March cut at 62¢; venue B at 67¢. Buy YES on A (62¢) and NO on B (33¢): 95¢ in total. Whatever happens, one leg pays $1. That looks like a risk-free 5¢.'},
 {k:'math',t:'What the gap is really worth',short:'Net edge',m:{net:'≈ 1.2¢'},
  b:'Subtract fees on both venues, the spread you cross, and the cost of locking up 95¢ for four months, and the 5¢ shrinks to about a cent: a few percent a year. Then there is the real risk: the two venues may define the event differently.',
  ch:['! Always compare the resolution rules word for word']},
 {k:'insight',t:'Prediction markets vs options',short:'Vs options',m:{gap:Math.abs(Math.round(dig*100)-12)+'¢'},
  b:`Options contain probabilities too. A tight call spread on KOPI between 45 and 46 behaves like a $1 digital that pays if KOPI ends above 45; Black-Scholes gives N(d₂) ≈ ${F.p(dig,0)}. If a prediction market prices the same question at 12¢, one of them is off. Note option prices are “risk-neutral” and include risk premia, so a gap is not automatically free money.`},
 {k:'recap',t:'The risks',short:'Risks',
  b:'Execution risk, venue risk, resolution risk and fierce competition from bots mean the easy gaps close fast. What remains tends to be payment for bearing one of those risks. That is the general rule of arbitrage across all of capital markets.'}
]});

})();
