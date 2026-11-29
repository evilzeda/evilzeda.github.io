/* 04 · Crypto & Digital Assets */
(function(){const U=ML.U,E=ML.MK,F=E.F;

/* ======================================================= bitcoin & spot ETFs */
function supply(){const a=[];let s=0,rew=50,y=2009;for(let era=0;era<33;era++){for(let q=0;q<4;q++){a.push([y,s/1e6]);s+=rew*52500;y+=1}rew/=2}return a.filter(p=>p[0]<=2140)}
const SUP=supply();
ML.add({id:'bitcoin-etf',title:'Bitcoin & Spot ETFs',min:10,lvl:'Beginner',
sub:'A decentralized, fixed-supply digital asset secured by proof-of-work, now held by stock-market investors through spot ETFs.',
keys:'bitcoin BTC proof of work blockchain mining halving 21 million spot bitcoin ETF custody authorized participant IBIT',
learn:['A chain of blocks secured by proof-of-work','The fixed supply schedule and halvings','How a spot Bitcoin ETF works','ETF vs holding BTC yourself'],
cheat:['<b>Bitcoin</b> is a public ledger of transactions grouped into blocks; each block references the previous one’s hash.','Miners compete to find a valid block hash (<b>proof-of-work</b>); rewriting history would require redoing that work.','Supply is capped at 21 million: the block reward halves roughly every 4 years (<b>halving</b>).','<b>Spot Bitcoin ETFs</b> (US approval January 2024) hold actual BTC with a custodian and trade on stock exchanges; creations/redemptions keep price near NAV.'],
met:[['blk','Block reward','layers'],['sup','Supply','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    [0,1,2,3].forEach(i=>{const x=110+i*190;s.push(g.R(x,130,150,150,{fill:'var(--yellow-bg)',stroke:'var(--edge)',sw:1.5,rx:8}),g.T(x+12,152,'Block '+(840000+i),{cls:'b'}),g.T(x+12,174,'prev: '+['0x9f…','0x3a…','0xc1…','0x7e…'][i],{cls:'m',size:10}),g.T(x+12,192,'tx: 3,000+',{cls:'m',size:10}),g.T(x+12,210,'nonce: '+[812,77,4051,1290][i],{cls:'m',size:10}),g.T(x+12,262,'hash '+['0x3a…','0xc1…','0x7e…','0x00…'][i],{cls:'b',size:10}));if(i)s.push(g.A(x-40,205,x-2,205,{c:'edge'}))});
    s.push(g.panel(110,320,'Proof-of-work',['miners try trillions of nonces until','the hash starts with enough zeros','winner adds the block, earns new BTC'],'yellow',{w:350}),g.panel(500,320,'Why it is hard to cheat',['change an old block → its hash changes','→ every later block must be re-mined'],'red',{w:330}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2009,2141],yr:[0,22],nx:6,ny:4,xl:'year',title:'Bitcoin supply (millions): reward halves every ~4 years'});
    s.push(P.svg,P.line([[2009,21],[2141,21]],'red',{cls:'dash',w:1.6}),P.line(SUP,'orange',{w:3}),g.yt(P,[0,5.5,11,16.5,22],v=>v.toFixed(0)+'M'),g.xt(P,[2009,2033,2053,2075,2097,2119,2141]),g.T(P.sx(2135),P.sy(21)-6,'cap 21M',{a:'end',cls:'b',c:'red'}));
    [[2012,'50→25'],[2016,'→12.5'],[2020,'→6.25'],[2024,'→3.125']].forEach(([y,l],i)=>s.push(g.pill(P.sx(y)+30,P.sy(SUP.find(p=>p[0]===y)[1])+18+i*0,l,'orange')));
  }else if(si===2){
    s.push(g.actor(110,230,'Investor','blue',{sub:'brokerage account'}),g.box(320,230,180,70,'Spot BTC ETF','green',{hot:1,sub:'trades on stock exchange'}),g.box(570,120,190,60,'Authorized\nparticipant','orange'),g.box(570,340,190,60,'Custodian','purple',{sub:'cold storage'}),g.box(780,230,120,60,'BTC','yellow'));
    s.push(g.A(145,230,225,230,{c:'blue',l:'buy shares',lt:'blue',ly:-14}),g.A(475,120,415,195,{c:'orange',l:'creates shares',lt:'orange',lx:-50}),g.A(780,195,665,130,{c:'yellow',l:'AP sources BTC',lt:'yellow',ly:-12}),g.A(410,265,475,340,{c:'purple',l:'issuer holds BTC',lt:'purple',lx:30}));
  }else{
    s.push(g.table(80,60,[{t:'',w:220,a:'l'},{t:'Spot ETF',w:250},{t:'Holding BTC yourself',w:250}],[{c:['Access','any brokerage','exchange or wallet']},{c:['Custody','issuer’s custodian','you (or your exchange)']},{c:['Fees','~0.1–0.3% a year','trading + withdrawal fees']},{c:['Trading hours','stock-market hours','24/7']},{c:['Use on-chain','no','yes: send, pay, DeFi']},{c:['Counterparty risk','fund structure','keys and exchanges']}],{rh:40}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A chain of blocks',short:'Blockchain',m:{blk:'3.125 BTC'},
  b:'Bitcoin is a public ledger, copied on thousands of computers. Every ~10 minutes a new <b>block</b> of transactions is added, and each block includes the fingerprint (hash) of the previous one. To add a block, miners must burn electricity searching for a hash that meets a difficulty target: <b>proof-of-work</b>.'},
 {k:'insight',t:'Fixed supply, halvings',short:'Supply',m:{sup:'~19.8M of 21M'},
  b:'New bitcoins only enter through block rewards, and the reward <b>halves</b> every 210,000 blocks (about 4 years): 50, 25, 12.5, 6.25, and 3.125 BTC since April 2024. The total converges to 21 million. That predictable scarcity is the core of the “digital gold” argument.'},
 {k:'technique',t:'The spot ETF wrapper',short:'Spot ETF',
  b:'In January 2024 US regulators approved <b>spot Bitcoin ETFs</b>. They hold real BTC with a custodian, and authorized participants create and redeem shares just like the NUSA10 ETF in lesson 1.7. Pension funds and advisers who can only buy securities could now own Bitcoin in a brokerage account, and inflows were among the fastest of any ETF launch.'},
 {k:'tradeoff',t:'ETF vs owning the coins',short:'Trade-offs',
  b:'The ETF swaps self-custody and 24/7 on-chain use for convenience, regulation and familiar tax reporting. Holding BTC directly gives you the asset itself, but you are responsible for your keys. Both track the same price.'}
]});

/* ======================================================= perps */
function perpSim(){const r=U.rng(13);let sp=60000,prem=0;const a=[];for(let h=0;h<=72;h++){sp*=1+U.gauss(r)*.004;prem=h<30?Math.min(.012,prem+.0006):prem*.88;const pp=sp*(1+prem);a.push({h,sp,pp,fr:E.funding(pp,sp,{k:.33,cap:.003})})}return a}
const PS=perpSim();
ML.add({id:'perps',title:'Perpetual Futures',min:11,lvl:'Intermediate',
sub:'A futures contract that never expires. A periodic funding payment between longs and shorts keeps it tied to spot.',
keys:'perpetual futures perps funding rate crypto derivatives leverage liquidation mark price index price open interest',
learn:['A future with no expiry','The funding rate mechanism','Funding maths','Leverage and liquidation cascades'],
cheat:['<b>Perpetual futures</b> have no expiry date, so nothing forces convergence to spot.','Instead, a <b>funding rate</b> is exchanged (often every 8 hours): if perp &gt; spot, longs pay shorts; if perp &lt; spot, shorts pay longs.','0.01% per 8h ≈ 0.03%/day ≈ 11% a year; in frothy markets funding can run far higher.','Crypto venues offer high leverage; positions are liquidated automatically when margin runs out, which can cascade.'],
met:[['fr','Funding','percent'],['pay','Who pays','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,90],yr:[59000,63500],nx:9,ny:3,xl:'days',title:'Quarterly future converges at expiry; the perp has no expiry'});
    const r=U.rng(3);let sp=60000;const a=[],b=[],c=[];for(let d=0;d<=90;d++){sp*=1+U.gauss(r)*.002;a.push([d,sp]);b.push([d,sp*(1+.04*(90-d)/90*.4)]);c.push([d,sp*(1+.0015*Math.sin(d/6))])}
    s.push(P.svg,g.lines(P,[{pts:b,c:'orange',l:'quarterly',ly:-6},{pts:c,c:'purple',l:'perp',ly:8},{pts:a,c:'blue',l:'spot',ly:22}]),g.yt(P,[59000,61250,63500],v=>'$'+F.n(v)),g.band(P,88,90,'yellow','expiry'));
  }else if(si===1){
    const lo=Math.floor(Math.min(...PS.map(x=>x.sp))/500)*500,hi=Math.ceil(Math.max(...PS.map(x=>x.pp))/500)*500;const P1=g.plot({x:80,y:40,w:640,h:200,xr:[0,72],yr:[lo,hi],nx:9,ny:2,title:'BTC spot vs perp price (hours)'});
    const P2=g.plot({x:80,y:290,w:640,h:130,xr:[0,72],yr:[-.001,.004],nx:9,ny:5,title:'Funding rate per 8h (positive: longs pay shorts)'});
    s.push(P1.svg,P2.svg,g.lines(P1,[{pts:PS.map(x=>[x.h,x.pp]),c:'purple',l:'perp'},{pts:PS.map(x=>[x.h,x.sp]),c:'blue',l:'spot',ly:14}]),g.yt(P1,[lo,(lo+hi)/2,hi],v=>'$'+F.n(v)),P2.line([[0,0],[72,0]],'gray',{cls:'thin'}));
    PS.filter(x=>x.h%8===0).forEach(x=>s.push(g.R(P2.sx(x.h)-8,P2.sy(Math.max(0,x.fr)),16,Math.abs(P2.sy(x.fr)-P2.sy(0)),{fill:'var(--green)',stroke:'var(--edge)',sw:1,op:.8})));
    s.push(g.yt(P2,[0,.002,.004],v=>F.p(v,1)),g.pill(P1.sx(28),P1.sy(PS[28].pp)-20,'longs crowded: perp above spot','purple'));
  }else if(si===2){
    s.push(g.table(110,60,[{t:'Long $10,000 BTC perp',w:300,a:'l'},{t:'Funding',w:120},{t:'Paid',w:140}],[{c:['per 8 hours','0.01%','$1.00']},{c:['per day (3 periods)','0.03%','$3.00']},{c:['per year','≈ 11%','≈ $1,095'],b:1,tone:'yellow'},{c:['frothy market: 0.1% / 8h','≈ 110% / yr','$30 a day'],tone:'red'}],{rh:40}));
    s.push(g.panel(110,290,'Funding is a transfer, not a fee',['longs pay shorts (or the reverse)','the exchange just routes it'],'purple',{w:360}),g.panel(510,290,'Cash-and-carry again',['buy spot + short perp','collect funding (lesson 3.7)'],'green',{w:280}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,12],yr:[52000,62000],nx:6,ny:5,xl:'hours',title:'A liquidation cascade'});
    const pts=[[0,61000],[2,60600],[4,60200],[5,59000],[6,57000],[7,54500],[8,53200],[10,55800],[12,56600]];
    s.push(P.svg,P.line([[0,58100],[12,58100]],'red',{cls:'dash',w:1.6}),P.line([[0,55100],[12,55100]],'red',{cls:'dash',w:1.6}),P.line(pts,'blue',{w:3}),g.yt(P,[52000,57000,62000],v=>'$'+F.n(v)),g.T(P.x+6,P.sy(58100)-5,'20× longs liquidated',{cls:'m'}),g.T(P.x+6,P.sy(55100)-5,'10× longs liquidated',{cls:'m'}));
    s.push(g.panel(560,80,'Why it cascades',['forced sells are market orders','they walk the book down','→ triggers the next layer'],'red',{w:260}),g.panel(560,240,'Leverage vs distance',['5× long: liquidated ~ −20%','20× long: ~ −5%','100× long: ~ −1%'],'yellow',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A future with no expiry',short:'No expiry',
  b:'A normal future converges to spot at expiry (lesson 3.7). A <b>perpetual future</b>, invented for crypto, never expires, so you can hold leveraged exposure forever without rolling. But then what keeps its price near spot?'},
 {k:'technique',t:'The funding rate',short:'Funding',m:{fr:'+0.30% / 8h',pay:'longs → shorts'},
  b:'Every 8 hours, the exchange compares the perp price to the spot index. If the perp trades above spot, <b>longs pay shorts</b> a funding payment proportional to the gap. Holding the long gets expensive, shorting gets rewarded, and the gap closes. Below spot, it runs the other way.',
  n:['Leveraged longs pile in','Perp rises above spot','Funding turns positive: longs pay','Arbitrageurs short perp, buy spot','The gap closes']},
 {k:'math',t:'Funding maths',short:'Maths',m:{fr:'0.01% / 8h ≈ 11%/yr'},
  b:'0.01% per 8 hours looks tiny, but that is three payments a day, about 11% a year. In euphoric markets funding can reach 0.1% per period, over 100% annualised: a clear sign of crowded leverage, and an opportunity for cash-and-carry traders.'},
 {k:'risk',t:'Liquidation cascades',short:'Cascades',
  b:'Perp venues let traders use 20×, 50×, even 100× leverage. A 20× long is wiped out by a 5% drop, and the exchange closes it with a market sell. Those sells push the price into the next layer of liquidations. Crypto’s sharpest crashes are often these <b>cascades</b>.'}
]});

/* ======================================================= DeFi */
const util=u=>u<.8?.02+u/.8*.06:.08+(u-.8)/.2*.9;
ML.add({id:'defi',title:'DeFi',min:10,lvl:'Intermediate',
sub:'Lending, borrowing and trading run by smart contracts on public blockchains, with no bank or broker in the middle.',
keys:'DeFi decentralized finance smart contracts lending pool utilization rate overcollateralized liquidation health factor composability',
learn:['Replacing intermediaries with smart contracts','A lending pool and its interest-rate curve','Overcollateralization and liquidation','The risks'],
cheat:['<b>DeFi</b> = financial services implemented as open-source <b>smart contracts</b> on public blockchains.','Lending pools: depositors supply assets and earn interest; borrowers post collateral. Rates float with <b>utilization</b>.','Loans are <b>overcollateralized</b>; if collateral value falls below a threshold, anyone can liquidate the position for a bonus.','Risks: code bugs and hacks, oracle manipulation, stablecoin depegs, and contagion through composability.'],
met:[['u','Utilization','pie'],['rate','Borrow rate','percent'],['hf','Health factor','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(220,60,'Traditional',{a:'middle',cls:'h'}),g.T(640,60,'DeFi',{a:'middle',cls:'h'}));
    ['Bank','Broker','Exchange','Clearinghouse'].forEach((l,i)=>s.push(g.box(220,110+i*80,240,56,l,'gray',{flat:1})));
    s.push(g.box(640,200,280,150,'Smart contracts','purple',{hot:1,sub:'code holds the funds'}),g.box(640,360,280,50,'Public blockchain','blue',{flat:1}));
    s.push(g.panel(510,90,'Anyone with a wallet',['no account opening, 24/7','all rules visible on-chain'],'green',{w:260}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,1],yr:[0,.5],nx:10,ny:5,xl:'utilization (borrowed ÷ supplied)',title:'USDC pool: borrow rate vs utilization'});
    s.push(P.svg,P.fn(util,'orange',{w:3,n:200}),P.fn(u=>util(u)*u*.9,'green',{w:2.4,n:200}),g.yt(P,[0,.1,.2,.3,.4,.5],v=>F.p(v,0)),g.xt(P,[0,.2,.4,.6,.8,1],v=>F.p(v,0)),g.band(P,.8,1,'red','kink: rates jump'),g.pill(P.sx(.5),P.sy(util(.5))-16,'borrow rate','orange'),g.pill(P.sx(.6),P.sy(util(.6)*.6*.9)+18,'supply rate','green'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,10],yr:[2000,4200],nx:10,ny:4,xl:'days',title:'ETH price vs the liquidation level'});
    const pts=[[0,4000],[1,3900],[2,3800],[3,3650],[4,3500],[5,3300],[6,3150],[7,3000],[8,2950],[9,3050],[10,3100]];
    s.push(P.svg,P.line([[0,3333],[10,3333]],'red',{cls:'dash',w:2}),P.line(pts,'blue',{w:3}),g.yt(P,[2000,3100,4200],v=>'$'+F.n(v)),g.T(P.x+6,P.sy(3333)-5,'health factor = 1 at $3,333',{cls:'m'}),g.C(P.sx(5.1),P.sy(3333),7,'red',{cls:'big'}));
    s.push(g.table(560,60,[{t:'Sari’s loan',w:180,a:'l'},{t:'',w:90}],[{c:['collateral','1 ETH']},{c:['borrowed','2,500 USDC']},{c:['liquidation LTV','75%']},{c:['liquidate below','$3,333'],b:1,tone:'red'}],{rh:30}),g.panel(560,230,'Liquidation',['a bot repays part of the debt','takes ETH at a ~5% bonus','no margin call, no phone call'],'red',{w:260}));
  }else{
    s.push(g.panel(70,70,'Smart contract risk',['a bug is a vault with an open door','billions lost to hacks over the years'],'red',{w:360}),g.panel(470,70,'Oracle risk',['contracts need outside prices','manipulate the feed → drain the pool'],'orange',{w:340}),g.panel(70,240,'Composability',['protocols stack on each other','one failure spreads to others'],'yellow',{w:360}),g.panel(470,240,'Stablecoin & governance risk',['collateral can depeg','token holders can change the rules'],'purple',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Code instead of intermediaries',short:'The idea',
  b:'In traditional finance, banks, brokers and clearinghouses hold the money and enforce the rules. In <b>DeFi</b>, those rules are written into <b>smart contracts</b>: programs on a public blockchain that hold funds and execute automatically. Anyone with a wallet can use them, at any hour.'},
 {k:'technique',t:'A lending pool',short:'Lending pool',m:{u:'50%',rate:F.p(util(.5),1)},
  b:'Depositors put USDC into a pool and earn interest; borrowers take it out against collateral. No loan officer sets rates: an algorithm raises them as <b>utilization</b> rises, and jumps them past a “kink” near 80% to make sure depositors can always withdraw.'},
 {k:'risk',t:'Overcollateralized, auto-liquidated',short:'Liquidation',m:{hf:'1.0 at $3,333'},
  b:'There is no credit check, so loans must be <b>overcollateralized</b>. Sari deposits 1 ETH ($4,000) and borrows 2,500 USDC. If ETH falls far enough that the debt reaches 75% of collateral, any bot can repay part of her loan and claim her ETH at a discount. It is margin lending with no grace period.'},
 {k:'tradeoff',t:'The risks',short:'Risks',
  b:'Open, programmable finance comes with new failure modes: code bugs, manipulated price oracles (lesson 5.6), depegging collateral, and contagion when protocols built on each other fail together. DeFi removes intermediaries, but not risk.'}
]});

/* ======================================================= AMM */
const X0=400000,Y0=100;// USDC, ETH
ML.add({id:'amm',title:'Automated Market Makers',min:11,lvl:'Intermediate',
sub:'Exchanges with no order book: a pool of two tokens and a formula, x · y = k, set the price.',
keys:'AMM automated market maker constant product x*y=k uniswap liquidity pool liquidity provider slippage price impact impermanent loss DEX',
learn:['A pool and the constant-product curve','A swap moves along the curve','Price impact grows with trade size','Liquidity providers, fees and impermanent loss'],
cheat:['An <b>AMM</b> holds reserves of two tokens; price = ratio of reserves (e.g. USDC ÷ ETH).','<b>Constant product</b>: x × y = k must hold after every trade (before fees).','Bigger trades move further along the curve: <b>price impact</b> grows faster than size; deeper pools mean less impact.','<b>Liquidity providers</b> earn fees (e.g. 0.3%) but suffer <b>impermanent loss</b> when prices diverge: IL = 2√r ÷ (1 + r) − 1.'],
met:[['pool','Pool','db'],['px','ETH price','trend'],['imp','Price impact','alert']],
hero:1,
draw(si,g){
  const s=[];
  if(si<=1){
    const P=g.plot({x:80,y:50,w:si===1?440:640,h:330,xr:[0,1000000],yr:[0,250],nx:5,ny:5,xl:'USDC in the pool',title:'Pool reserves: x · y = k'});
    s.push(P.svg,P.fn(x=>X0*Y0/x,'purple',{w:3,from:160000,to:1000000,n:200}),g.yt(P,[0,50,100,150,200,250],v=>v+' ETH'),g.xt(P,[0,200000,400000,600000,800000,1000000],v=>'$'+(v/1000)+'k'),g.C(P.sx(X0),P.sy(Y0),7,'blue',{cls:'big'}),g.pill(P.sx(X0)+80,P.sy(Y0)-18,'100 ETH · 400k USDC → $4,000','blue'));
    if(si===1){const t=E.amm(X0,Y0,100000);s.push(g.C(P.sx(t.x2),P.sy(t.y2),7,'red',{cls:'big'}),g.A(P.sx(X0),P.sy(Y0),P.sx(t.x2),P.sy(t.y2),{c:'red',curve:-12}));
      s.push(g.table(560,70,[{t:'Swap 100k USDC → ETH',w:200,a:'l'},{t:'',w:80}],[{c:['ETH out',t.dy.toFixed(2)]},{c:['avg price','$'+F.n(100000/t.dy,0)]},{c:['new pool price','$'+F.n(t.x2/t.y2,0)]},{c:['impact',F.p(1-t.dy/(100000/4000),1)],b:1,tone:'red'}],{rh:30}))}
  }else if(si===2){
    const sz=[1000,10000,50000,100000,200000];
    s.push(g.T(430,40,'Price impact by trade size, pool of 400k USDC + 100 ETH',{a:'middle',cls:'b'}),g.bars(120,80,620,280,sz.map(d=>1-E.amm(X0,Y0,d).dy/(d/4000)),{labels:sz.map(d=>'$'+F.n(d/1000)+'k'),c:'red',fmt:v=>F.p(v,1),gap:30}));
    s.push(g.T(430,400,'includes the 0.3% fee · 10× the pool depth → ~10× less impact',{a:'middle',cls:'m'}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[.25,4],yr:[-.25,0],nx:5,ny:5,xl:'ETH price ÷ price when you deposited',title:'Impermanent loss vs just holding'});
    s.push(P.svg,P.fn(r=>2*Math.sqrt(r)/(1+r)-1,'red',{w:3,n:200}),g.yt(P,[-.25,-.2,-.15,-.1,-.05,0],v=>F.p(v,0)),g.xt(P,[.25,1,2,3,4],v=>v+'×'),g.pill(P.sx(2),P.sy(2*Math.sqrt(2)/3-1)-16,'2×: −5.7%','red'),g.pill(P.sx(4)-30,P.sy(-.2)-16,'4×: −20%','red'));
    s.push(g.table(560,60,[{t:'',w:110,a:'l'},{t:'AMM',w:80},{t:'Order book',w:90}],[{c:['Pricing','formula','orders']},{c:['Liquidity','passive LPs','market makers']},{c:['Always quotes','yes','if makers do']},{c:['Best for','long tail','deep markets']}],{rh:32}));
    s.push(g.panel(560,250,'LPs earn fees',['0.3% of every swap','worth it only if fees','beat impermanent loss'],'green',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A pool and a formula',short:'The pool',m:{pool:'100 ETH + 400k USDC',px:'$4,000'},
  b:'A decentralized exchange like Uniswap has no order book. It has a <b>pool</b> holding two tokens, here 100 ETH and 400,000 USDC, and one rule: the product of the reserves, x × y = k, must stay constant. The price of ETH is simply the ratio: 400,000 ÷ 100 = $4,000.'},
 {k:'math',t:'A swap moves along the curve',short:'Swap',m:{px:'→ $'+F.n(E.amm(X0,Y0,100000).x2/E.amm(X0,Y0,100000).y2,0),imp:F.p(1-E.amm(X0,Y0,100000).dy/25,1)},
  b:'A trader adds 100,000 USDC. To keep x × y = k, the pool must hand out ETH until the product is restored, about 20 ETH. ETH is now scarcer in the pool, so its price jumps. The trader paid an average far above $4,000: that is <b>price impact</b>, the AMM version of walking the book.',
  n:['Trader sends 100k USDC','Pool keeps x × y constant','Pays out ~20 ETH','Pool price of ETH rises']},
 {k:'insight',t:'Impact grows with size',short:'Impact',
  b:'Small trades barely move the price; large ones move it a lot, and faster than proportionally. The only cure is a deeper pool. Arbitrageurs then trade against the pool to bring its price back in line with other venues, which is also how the AMM “learns” the market price.'},
 {k:'tradeoff',t:'LPs, fees and impermanent loss',short:'LPs',
  b:'The reserves come from <b>liquidity providers</b> who earn the 0.3% fee on every swap. But because arbitrageurs keep rebalancing the pool, LPs end up selling ETH as it rises and buying as it falls. Versus simply holding, they lose: <b>impermanent loss</b>, about 5.7% if the price doubles. LPing pays only when fees exceed it.'}
]});

/* ======================================================= stablecoins */
ML.add({id:'stablecoins',title:'Stablecoins',min:9,lvl:'Beginner',
sub:'Tokens pegged to a dollar, backed by reserves, and used as crypto’s cash and settlement rail.',
keys:'stablecoin USDC USDT tether peg reserves mint redeem depeg algorithmic stablecoin terra UST settlement',
learn:['How a peg is held by mint and redeem','What backs the tokens','Depegs: when the peg breaks','Types and uses'],
cheat:['A <b>stablecoin</b> is a token designed to hold a fixed value, usually $1 (e.g. USDC, USDT).','Fiat-backed coins hold cash and short-term Treasuries; approved firms can <b>mint</b> new tokens for $1 and <b>redeem</b> them for $1, which anchors the price.','Pegs can break when reserves are doubted: USDC briefly fell to about $0.88 in March 2023 when part of its reserves sat at failed SVB.','Algorithmic designs with no hard reserves can collapse entirely (Terra’s UST, May 2022).'],
met:[['px','Price','dollar'],['res','Reserves','db']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,90,240,60,'Peg: 1 token = $1','green',{hot:1}));
    s.push(g.box(200,260,300,100,'Token trades at $0.99','red',{sub:'arb: buy token, redeem for $1.00'}),g.box(660,260,300,100,'Token trades at $1.01','blue',{sub:'arb: mint for $1.00, sell at $1.01'}));
    s.push(g.A(200,210,340,125,{c:'red',l:'buying lifts price',lt:'red'}),g.A(660,210,520,125,{c:'blue',l:'selling lowers price',lt:'blue'}));
  }else if(si===1){
    s.push(g.stack(180,60,170,340,[['Short-term T-bills',70,'blue'],['Treasury repo',20,'purple'],['Bank deposits',10,'green']],{fmt:v=>v+'%',title:'Stylised fiat-backed reserves'}));
    s.push(g.panel(470,80,'For every 1 token',['≥ $1 of reserves','attested by an accounting firm','interest on reserves → issuer revenue'],'yellow',{w:320}),g.panel(470,250,'Holders earn nothing',['the issuer keeps the T-bill yield','which made stablecoins very','profitable as rates rose'],'blue',{w:320}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,96],yr:[.85,1.01],nx:8,ny:4,xl:'hours',title:'A stylised depeg: reserves stuck at a failed bank (March 2023)'});
    const pts=U.range(97).map(h=>[h,h<10?1:h<24?1-.12*Math.sin((h-10)/14*Math.PI/2):h<48?.88+.11*(h-24)/24:.99+.01*Math.min(1,(h-48)/30)]);
    s.push(P.svg,P.line([[0,1],[96,1]],'green',{cls:'dash',w:1.6}),P.line(pts,'red',{w:3}),g.yt(P,[.85,.9,.95,1],v=>'$'+v.toFixed(2)),g.band(P,10,24,'red','bank fails, redemptions paused'),g.band(P,40,48,'green','deposits guaranteed'));
  }else{
    s.push(g.table(70,60,[{t:'Type',w:180,a:'l'},{t:'Backed by',w:220,a:'l'},{t:'Main risk',w:230,a:'l'}],[{c:['Fiat-backed','cash, T-bills','reserves, bank, regulation']},{c:['Crypto-backed','overcollateralized crypto','liquidation spirals']},{c:['Algorithmic','a twin token + code','death spiral (UST 2022)'],tone:'red'}],{rh:42}));
    s.push(g.panel(70,260,'Why they matter',['the dollar of crypto markets: most trading pairs','collateral for perps and DeFi loans','cheap cross-border transfers, 24/7'],'green',{w:500}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Holding the peg',short:'Peg',m:{px:'$1.00'},
  b:'A <b>stablecoin</b> aims to be worth exactly $1. The anchor is arbitrage: approved firms can always <b>mint</b> a token by depositing $1 and <b>redeem</b> a token for $1. If it trades at $0.99, they buy and redeem; at $1.01, they mint and sell. Either way the price is pushed back.'},
 {k:'insight',t:'What backs it',short:'Reserves',m:{res:'≥ 100%'},
  b:'For fiat-backed coins like USDC and USDT, the backing is reserves: mostly short-term Treasury bills, repo and bank deposits. Issuers keep the interest, which became a very large business when rates rose.'},
 {k:'risk',t:'When the peg breaks',short:'Depeg',m:{px:'$0.88 → $1.00'},
  b:'The peg is only as good as confidence in the reserves and the redemption channel. In March 2023 USDC had billions at Silicon Valley Bank when it failed; redemptions stalled over a weekend and the token fell to about 88 cents before the US guaranteed deposits and it recovered.'},
 {k:'recap',t:'Types and uses',short:'Types',
  b:'Stablecoins are the cash of crypto: most trades are priced against them and most derivatives are margined in them. Designs without hard reserves have failed spectacularly (Terra’s UST lost its peg and collapsed in May 2022), which is why regulators now focus on reserve rules.'}
]});

/* ======================================================= on-chain analytics */
ML.add({id:'on-chain',title:'On-Chain Analytics',min:9,lvl:'Intermediate',
sub:'Reading the public ledger itself: wallet flows, exchange reserves and the cost basis of every coin.',
keys:'on-chain analytics wallet flows exchange reserves realized cap MVRV whales blockchain data sentiment',
learn:['A public, inspectable ledger','Exchange flows and reserves','Realized cap and MVRV','The caveats'],
cheat:['Every Bitcoin/Ethereum transaction is public: analysts cluster addresses and track flows.','Coins moving <b>to exchanges</b> often precede selling; outflows to self-custody suggest holding.','<b>Realized cap</b> values each coin at the price it last moved (an aggregate cost basis). <b>MVRV</b> = market cap ÷ realized cap.','Caveats: addresses ≠ people, exchange internal transfers, and heuristics that can mislead.'],
met:[['mvrv','MVRV','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    const W=[[150,130,'whale','purple'],[150,330,'miner','orange'],[430,230,'?','gray'],[720,120,'Exchange A','blue'],[720,340,'cold wallet','green']];
    W.forEach(([x,y,l,c])=>s.push(g.box(x,y,150,56,l,c,{flat:1})));
    s.push(g.A(225,140,355,220,{c:'purple',l:'2,000 BTC',lt:'purple'}),g.A(225,320,355,240,{c:'orange',l:'50 BTC',lt:'orange'}),g.A(505,215,645,130,{c:'blue',l:'1,500 → exchange',lt:'blue'}),g.A(505,245,645,330,{c:'green',l:'550 → cold storage',lt:'green'}));
    s.push(g.T(430,440,'every transfer is public: amounts, times and addresses (not names)',{a:'middle',cls:'m'}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,24],yr:[1.8,3.2],nx:12,ny:7,xl:'months',title:'Stylised BTC held on exchanges (millions)'});
    const pts=U.range(25).map(m=>[m,3-.04*m-(m>14?.03*(m-14):0)+.04*Math.sin(m)]);
    s.push(P.svg,P.line(pts,'blue',{w:3}),g.yt(P,[1.8,2.5,3.2],v=>v.toFixed(1)+'M'),g.pill(P.sx(18),P.sy(pts[18][1])-18,'coins leaving exchanges','green'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,48],yr:[0,1.6],nx:8,ny:4,xl:'months',title:'Market cap vs realized cap (stylised, $ trillions)'});
    const mc=U.range(49).map(m=>[m,.4+.5*Math.pow(Math.sin(m/48*Math.PI*1.5),2)+.012*m]),rc=U.range(49).map(m=>[m,.35+.009*m]);
    s.push(P.svg,g.lines(P,[{pts:mc,c:'orange',l:'market cap'},{pts:rc,c:'purple',l:'realized cap',ly:14}]),g.yt(P,[0,.4,.8,1.2,1.6],v=>'$'+v.toFixed(1)+'T'));
    const i=16;s.push(g.pill(P.sx(i),P.sy(mc[i][1])-16,'MVRV '+(mc[i][1]/rc[i][1]).toFixed(1)+': most holders in big profit','red'));
  }else{
    s.push(g.panel(70,70,'Addresses ≠ people',['one exchange = millions of users','one person = many addresses'],'yellow',{w:340}),g.panel(460,70,'Internal shuffles',['exchanges move coins between','their own wallets all the time'],'yellow',{w:340}),g.panel(70,240,'Labels can be wrong',['clustering heuristics are guesses','and get gamed'],'red',{w:340}),g.panel(460,240,'Still unique',['no stock market lets you see','every holder’s flows in real time'],'green',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A public ledger',short:'Ledger',
  b:'On Bitcoin or Ethereum, every transfer is visible to everyone: amount, time, sending and receiving address. Analytics firms cluster addresses that behave like one entity (an exchange, a miner, a fund) and follow the money.'},
 {k:'technique',t:'Exchange flows',short:'Flows',
  b:'Coins usually go <b>to</b> an exchange to be sold, and <b>leave</b> to be held in self-custody. Falling exchange reserves are read as holders locking coins away; sudden large inflows can precede selling. These are sentiment signals, not guarantees.'},
 {k:'math',t:'Realized cap and MVRV',short:'MVRV',m:{mvrv:'> 3 = hot'},
  b:'<b>Realized cap</b> values every coin at the price it last moved on-chain, roughly the market’s total cost basis. <b>MVRV</b> = market cap ÷ realized cap. Readings well above 1 mean most holders sit on large gains (historically near tops); below 1, the average holder is underwater.'},
 {k:'tradeoff',t:'Caveats',short:'Caveats',
  b:'An address is not a person, exchanges constantly move coins internally, and labels are educated guesses. On-chain data is a remarkable window that traditional markets lack, but it needs the same skepticism as any indicator.'}
]});

/* ======================================================= MEV */
const SW=(()=>{const x=X0,y=Y0;const a=E.amm(x,y,20000);const v=E.amm(a.x2,a.y2,40000);const vic0=E.amm(x,y,40000);const back=E.amm(v.y2,v.x2,a.dy);return {front:a,vic:v,vic0,back,profit:back.dy-20000}})();
ML.add({id:'mev',title:'MEV',min:10,lvl:'Advanced',
sub:'Maximal extractable value: profit from choosing which transactions go into a block, and in what order.',
keys:'MEV maximal extractable value front running sandwich attack mempool block builder validator flashbots arbitrage liquidation',
learn:['The mempool and block ordering','A sandwich attack, step by step','“Good” MEV: arbitrage and liquidations','Defences'],
cheat:['Pending transactions wait in a public <b>mempool</b>; whoever builds the block chooses their order.','<b>MEV</b> = profit available from including, excluding or reordering transactions.','<b>Sandwich</b>: buy just before a victim’s large swap and sell just after, profiting from the price impact the victim causes.','Defences: tight slippage limits, private order flow / protected RPCs, batch auctions; builder markets (e.g. MEV-Boost) redistribute MEV.'],
met:[['vic','Victim cost','alert'],['prof','Searcher profit','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(170,230,220,240,'Mempool','gray',{ghost:1}));
    [['swap 40k USDC→ETH','orange'],['send 2 ETH','blue'],['repay loan','green'],['swap 500 USDC','orange'],['mint NFT','purple']].forEach(([l,c],i)=>s.push(g.box(170,140+i*44,190,34,l,c,{flat:1})));
    s.push(g.A(290,230,470,230,{c:'edge',l:'builder picks & orders',lt:'yellow',ly:-14}),g.box(640,230,240,200,'Next block','blue',{hot:1,sub:'order decides who profits'}));
  }else if(si===1){
    const f=SW.front,v=SW.vic,b=SW.back;
    const rows=[['1. Searcher buys first','20,000 USDC → '+f.dy.toFixed(2)+' ETH','red'],['2. Victim’s swap','40,000 USDC → '+v.dy.toFixed(2)+' ETH','orange'],['3. Searcher sells after',f.dy.toFixed(2)+' ETH → '+F.n(b.dy,0)+' USDC','red']];
    rows.forEach(([a,b2,c],i)=>s.push(g.box(430,90+i*90,520,66,a,c,{hot:i!==1,sub:b2})));
    s.push(g.panel(170,360,'Result',[`victim got ${v.dy.toFixed(2)} ETH instead of ${SW.vic0.dy.toFixed(2)}`,`searcher profit ≈ $${F.n(SW.profit,0)} before gas`],'yellow',{w:520}));
  }else if(si===2){
    s.push(g.panel(70,70,'Arbitrage',['AMM price lags another venue','searcher trades it back in line','→ keeps DEX prices accurate'],'green',{w:340}),g.panel(460,70,'Liquidations',['DeFi loans under water','bots race to liquidate (lesson 4.3)','→ keeps lending pools solvent'],'green',{w:340}),g.panel(70,250,'Sandwiches & front-running',['pure extraction from users','no service provided'],'red',{w:340}),g.panel(460,250,'Who keeps it?',['competition passes most MEV','to block builders and validators'],'yellow',{w:340}));
  }else{
    s.push(g.table(110,70,[{t:'Defence',w:300,a:'l'},{t:'How it helps',w:330,a:'l'}],[{c:['Tight slippage limit','swap fails rather than gets sandwiched']},{c:['Private mempool / protect RPC','searchers can’t see your trade']},{c:['Batch auctions','all trades in a batch get one price']},{c:['Proposer-builder separation','MEV auctioned openly (MEV-Boost)']}],{rh:44}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Someone chooses the order',short:'Mempool',
  b:'When you submit a blockchain transaction, it first sits in a public waiting room, the <b>mempool</b>. Whoever builds the next block chooses which pending transactions go in and in what order. Ordering is worth money: that value is <b>MEV</b>.'},
 {k:'problem',t:'The sandwich attack',short:'Sandwich',m:{vic:`−${(SW.vic0.dy-SW.vic.dy).toFixed(2)} ETH`,prof:'$'+F.n(SW.profit,0)},
  b:'A searcher bot sees a large pending swap on the AMM from lesson 4.4. It pays to get its own buy placed <b>just before</b> it, so the victim buys at a worse price, then sells <b>just after</b>, at the higher price the victim created. The victim’s loss is the searcher’s profit.',
  n:['Bot spots a big swap in the mempool','Bot buys first, moving the price','Victim fills at a worse price','Bot sells into the higher price']},
 {k:'insight',t:'Not all MEV is bad',short:'Good MEV',
  b:'Some MEV does useful work: arbitrage keeps AMM prices in line with other markets and liquidations keep lending protocols solvent. Competition among searchers means much of the value ends up paid to block builders and validators.'},
 {k:'solution',t:'Defences',short:'Defences',
  b:'Users can cap slippage so a sandwiched swap simply fails, or route trades through private channels that searchers cannot see. Protocols experiment with batch auctions. Ethereum’s builder market (MEV-Boost) does not remove MEV but makes its auction transparent. The same ideas echo payment-for-order-flow debates in stock markets.'}
]});

})();
