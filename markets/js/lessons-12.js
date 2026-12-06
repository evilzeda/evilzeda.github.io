/* 12 · Prediction Markets, Advanced */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const c=v=>Math.round(v*100)+'¢';

/* ======================================================= multi-outcome & scalar */
const BK=[['< 2.6%',4],['2.6–2.8%',14],['2.8–3.0%',38],['3.0–3.2%',29],['3.2–3.4%',11],['> 3.4%',4]];
ML.add({id:'pm-scalar',title:'Multi-Outcome & Scalar Markets',min:9,lvl:'Intermediate',
sub:'Beyond yes/no: one market per candidate, one bucket per range, and the probability distribution you can read off them.',
keys:'multi outcome market categorical market scalar market range buckets distribution CPI market negative risk mutually exclusive',
learn:['Mutually exclusive outcomes in one market','Bucket (range) markets','Reading a full distribution','Scalar contracts that pay along a line'],
cheat:['A <b>multi-outcome</b> market lists mutually exclusive outcomes; exactly one pays $1, so fair prices sum to $1.','<b>Bucket</b> markets split a number (CPI, rates, temperature) into ranges; together they form a probability distribution.','The expected value and the market’s uncertainty can be read straight from bucket prices.','A <b>scalar</b> contract pays proportionally along a range (e.g. $0 at 2.5%, $1 at 3.5%), not all-or-nothing.'],
met:[['sum','Sum of prices','pie'],['ev','Implied mean','target']],
draw(si,g){
  const s=[];const mid=[2.5,2.7,2.9,3.1,3.3,3.5],ev=BK.reduce((a,b,i)=>a+b[1]/100*mid[i],0);
  if(si===0){
    s.push(g.table(150,70,[{t:'Who wins the Nusa governor race?',w:300,a:'l'},{t:'YES',w:100},{t:'NO',w:100}],[['Adi',52],['Bayu',31],['Citra',12],['others',5]].map(([n,p])=>({c:[n,p+'¢',(100-p)+'¢']})).concat([{c:['sum of YES','100¢',''],b:1,top:1,tone:'yellow'}]),{rh:40}));
    s.push(g.panel(150,320,'Mutually exclusive',['exactly one YES pays $1','buying NO on every name but one = buying that YES'],'blue',{w:450}));
  }else if(si===1||si===2){
    s.push(g.T(430,40,'“Nusa CPI for March (YoY)” bucket market',{a:'middle',cls:'b'}),g.bars(110,80,640,270,BK.map(b=>b[1]),{labels:BK.map(b=>b[0]),c:['gray','blue','purple','purple','blue','gray'],fmt:v=>v+'¢',gap:16}));
    if(si===2)s.push(g.panel(110,380-10,'Read off the market',[`implied mean ≈ ${ev.toFixed(2)}%`,'67% chance it lands between 2.8% and 3.2%'],'yellow',{w:420}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2.3,3.7],yr:[0,1],nx:7,ny:4,xl:'actual CPI print (%)',title:'Binary vs scalar contract payoffs'});
    s.push(P.svg,P.line([[2.3,0],[3,0],[3,1],[3.7,1]],'red',{w:3}),P.line([[2.3,0],[2.5,0],[3.5,1],[3.7,1]],'green',{w:3}),g.yt(P,[0,.5,1],v=>'$'+v.toFixed(2)),g.xt(P,[2.5,2.75,3,3.25,3.5],v=>v+'%'),g.pill(P.sx(3.35),P.sy(1)+18,'binary “CPI ≥ 3.0%”','red'),g.pill(P.sx(2.85),P.sy(.35)+18,'scalar 2.5% → 3.5%','green'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Many outcomes, one market',short:'Multi-outcome',m:{sum:'100¢'},
  b:'An election with four candidates is one market with four YES contracts. Exactly one will pay $1, so in a fair market their prices add to 100¢ (lesson 5.3). Buying NO on every candidate except Adi is economically the same as buying YES on Adi, which is how venues can link the order books together.'},
 {k:'technique',t:'Bucket markets',short:'Buckets',
  b:'For a number, such as next month’s CPI, the market is split into ranges. Each bucket is its own YES/NO contract. Traders put money where they think the print will land, so the prices form a histogram of the crowd’s forecast.'},
 {k:'math',t:'Reading the distribution',short:'Distribution',m:{ev:'≈ 2.98%'},
  b:'Multiply each bucket’s probability by its midpoint and add them up: the implied mean is about 2.98%. The spread of the buckets shows how uncertain the market is, information a single consensus forecast hides. Central banks and analysts have started watching these distributions alongside surveys.'},
 {k:'insight',t:'Scalar contracts',short:'Scalar',
  b:'A <b>scalar</b> contract pays along a line instead of jumping from $0 to $1: here $0 if CPI is 2.5% or less, $1 at 3.5% or more, and proportionally in between. Its price is the market’s expected value of the number, directly. Binary and scalar contracts answer different questions: “will it happen?” versus “how much?”'}
]});

/* ======================================================= conditional & combinatorial */
ML.add({id:'pm-conditional',title:'Conditional & Decision Markets',min:10,lvl:'Advanced',
sub:'“What happens to X if Y?” Conditional contracts let markets price cause and effect, and even advise decisions.',
keys:'conditional market combinatorial market decision market futarchy Hanson conditional probability parlay correlation',
learn:['Conditional contracts','Reading P(A | B) from prices','Decision markets and futarchy','Combinatorial explosion and correlated legs'],
cheat:['A <b>conditional</b> contract on A given B pays only if B happens; if B fails, trades are refunded.','Its price estimates P(A | B). Compare with P(A | not B) to see how the market thinks B affects A.','<b>Decision markets</b> run one conditional market per choice and pick the option with the best predicted outcome; Robin Hanson’s <b>futarchy</b> proposes governing this way.','Combinations explode (n binary events → 2ⁿ outcomes) and correlated legs make naive multiplication wrong.'],
met:[['pab','P(A|B)','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(220,130,320,80,'If the CB cuts in March…','blue',{hot:1,sub:'condition B'}),g.box(640,130,320,80,'…does KOPI close above $45?','orange',{hot:1,sub:'outcome A'}));
    s.push(g.table(150,250,[{t:'Scenario',w:300,a:'l'},{t:'Contract',w:240}],[{c:['B happens, A happens','pays $1']},{c:['B happens, A fails','pays $0']},{c:['B does not happen','trade refunded']}],{rh:38}));
  }else if(si===1){
    s.push(g.bars(170,90,520,260,[.42,.18],{labels:['P(KOPI > 45 | cut)','P(KOPI > 45 | no cut)'],c:['green','red'],fmt:v=>c(v),gap:120}));
    s.push(g.T(430,400,'the market’s view of the effect: a rate cut more than doubles the chance',{a:'middle',cls:'m'}));
  }else if(si===2){
    s.push(g.box(430,80,420,64,'Board: hire CEO candidate X or Y?','purple',{hot:1}));
    s.push(g.box(230,220,300,90,'Market: share price in 1 year | X','blue',{hot:1,sub:'trades at $52'}),g.box(630,220,300,90,'Market: share price in 1 year | Y','orange',{hot:1,sub:'trades at $47'}));
    s.push(g.A(430,112,260,175,{c:'edge'}),g.A(430,112,600,175,{c:'edge'}),g.panel(230,340,'Futarchy (Hanson)',['“vote on values, bet on beliefs”','pick X; the Y market is refunded'],'yellow',{w:400}));
  }else{
    const n=[1,2,4,6,8,10];
    s.push(g.T(430,40,'Joint outcomes for n linked yes/no events',{a:'middle',cls:'b'}),g.bars(120,80,620,250,n.map(k=>Math.pow(2,k)),{labels:n.map(k=>k+' events'),c:'purple',fmt:v=>F.n(v),gap:20}));
    s.push(g.panel(120,370,'Parlays',['multiplying probabilities assumes independence','“swing states all go one way” are correlated'],'red',{w:450}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Conditional contracts',short:'Conditional',
  b:'A <b>conditional</b> contract asks: if B happens, will A happen? It pays $1 if both happen, $0 if B happens but A doesn’t, and if B never happens every trade is refunded. It isolates the market’s view of A in the world where B is true.'},
 {k:'math',t:'Reading cause and effect',short:'P(A|B)',m:{pab:'42¢ vs 18¢'},
  b:'Run two conditional markets: KOPI above $45 given a rate cut (42¢), and given no cut (18¢). The difference is the market’s estimate of how much the cut matters. Correlation still isn’t causation, but these markets get closer to “what if” questions than any single price.'},
 {k:'technique',t:'Decision markets and futarchy',short:'Futarchy',
  b:'Take it further: before choosing between two CEO candidates, run a market on next year’s share price conditional on each. Choose the one the market prices higher and refund the other market. Economist Robin Hanson’s <b>futarchy</b> proposes governing organisations this way: vote on goals, let markets choose the policies. Some crypto organisations have experimented with it.'},
 {k:'risk',t:'Combinatorial explosion',short:'Combinations',
  b:'Ten linked yes/no events have 1,024 joint outcomes, far too many for separate liquid markets. And people who build parlays by multiplying probabilities forget that events are correlated: swing states tend to move together. Combinatorial market makers like LMSR (lesson 5.5) were invented for exactly this problem.'}
]});

/* ======================================================= time value & fees */
ML.add({id:'pm-time-fees',title:'Time Value & Fees',min:9,lvl:'Intermediate',
sub:'Why a near-certain outcome still trades at 95¢, and how fees change what a price really means.',
keys:'time value of money cost of capital interest on collateral long dated prediction market fee structure taker fee annualized return favourite bias',
learn:['Capital is locked until resolution','The implied annual return on a “sure thing”','Fee structures and the true break-even','Why long-dated markets drift from probabilities'],
cheat:['Your $1 of collateral is tied up until resolution; that has a cost (what T-bills would pay).','A 95¢ contract on a near-certain event resolving in a year returns 5.3%, close to a risk-free rate; it shouldn’t trade at 99¢.','Some venues pay interest on positions or collateral, which narrows this effect.','Fees (often higher near 50¢ and lower near 0 or 100) shift the break-even probability away from the price.'],
met:[['ann','Annualised','percent']],
draw(si,g){
  const s=[];
  if(si===0||si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,365],yr:[.9,1],nx:6,ny:5,xl:'days until resolution',title:'Price of a ~99%-certain YES if traders want 5% a year on locked capital'});
    s.push(P.svg,P.fn(d=>.99/Math.pow(1.05,d/365),'blue',{w:3}),g.yt(P,[.9,.92,.94,.96,.98,1],c),g.xt(P,[0,90,180,270,365],v=>v+'d'));
    if(si===1)s.push(g.table(450,230,[{t:'Buy at 95¢, 1 year out',w:200,a:'l'},{t:'',w:90}],[{c:['payout if YES','$1.00']},{c:['return','5.3%']},{c:['T-bill instead','~4–5%']}],{rh:28}));
  }else if(si===2){
    const fee=p=>.07*p*(1-p);
    s.push(g.T(430,40,'A stylised fee ∝ price × (1 − price), per contract',{a:'middle',cls:'b'}),g.bars(140,80,580,240,[.05,.2,.5,.8,.95].map(fee),{labels:['5¢','20¢','50¢','80¢','95¢'],c:'orange',fmt:v=>(v*100).toFixed(2)+'¢',gap:30}));
    s.push(g.panel(140,360,'Break-even shifts',['buying YES at 50¢ + 1.75¢ fee','needs a true probability above ~52%'],'yellow',{w:420}));
  }else{
    s.push(g.panel(70,70,'Long-dated markets',['“Will X happen by 2030?”','prices drift toward 50¢-ish because','nobody wants to lock capital for years'],'red',{w:360}),g.panel(470,70,'Fixes',['interest paid on positions','margin instead of full collateral','shorter, rolling contracts'],'green',{w:330}),g.box(430,320,560,70,'A price is a probability only after adjusting for time and fees','yellow',{hot:1}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Locked capital has a cost',short:'Cost of capital',
  b:'To buy YES at 95¢ you hand over 95¢ that is locked until the market resolves. If that is a year away, you give up the interest a T-bill would have paid. So even an outcome everyone agrees is ~99% certain trades meaningfully below 99¢ when resolution is far off.'},
 {k:'math',t:'The annualised return',short:'Annualised',m:{ann:'5.3% a year'},
  b:'Buying at 95¢ and receiving $1 in a year is a 5.3% return, roughly a risk-free rate. That is why “sure things” sit at 95–97¢ for months and only converge to 99¢ near the end. Divide the gross return by the time to resolution before calling a price “mispriced”.'},
 {k:'math',t:'Fees move the break-even',short:'Fees',
  b:'Venues charge in different ways. A common design charges more near 50¢ (where outcomes are most uncertain) and less near 0¢ or 100¢. With a 1.75¢ fee at 50¢, a buyer needs the true probability above about 52% just to break even. Implied probabilities should be read net of fees and spreads.'},
 {k:'tradeoff',t:'Long-dated markets',short:'Long-dated',
  b:'Questions years away suffer most: locking a dollar until 2030 for a few cents of edge is unattractive, so prices compress toward the middle and aren’t good probability estimates. Venues respond by paying interest on positions, using margin, or listing shorter contracts.'}
]});

/* ======================================================= market making & liquidity */
ML.add({id:'pm-market-making',title:'Market Making, Liquidity Rewards & Split/Merge',min:11,lvl:'Advanced',
sub:'How YES/NO tokens are minted from a dollar, how makers quote both sides, and why news makes it dangerous.',
keys:'prediction market making split merge conditional tokens YES NO token minting liquidity rewards quoting inventory jump risk resolution risk',
learn:['Split $1 into YES + NO, merge back','Quoting both sides','Jump risk when news breaks','Liquidity rewards'],
cheat:['On token-based venues, $1 of collateral can be <b>split</b> into 1 YES + 1 NO token and <b>merged</b> back at any time; this keeps YES + NO ≈ $1.','A maker posts bids and asks on YES (equivalently NO) and earns the spread, like lesson 1.4.','The risk is <b>jumps</b>: news moves fair value from 50¢ to 90¢ in seconds and stale quotes get hit; at resolution inventory goes to $0 or $1.','Venues pay <b>liquidity rewards</b> to makers who keep tight, two-sided quotes near the midpoint.'],
met:[['q','Quotes','scale'],['inv','Inventory','layers']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.coin(160,230,'$1','green',30),g.A(200,230,330,160,{c:'edge',l:'split',lt:'yellow'}),g.A(200,230,330,300,{c:'edge'}),g.box(430,160,160,60,'1 YES','green',{hot:1}),g.box(430,300,160,60,'1 NO','red',{hot:1}),g.A(520,160,640,230,{c:'edge',l:'merge',lt:'yellow'}),g.A(520,300,640,230,{c:'edge'}),g.coin(690,230,'$1','green',30));
    s.push(g.panel(200,370,'Arbitrage anchor',['YES 60¢ + NO 43¢ = $1.03 → split $1 and sell both','YES 55¢ + NO 40¢ = 95¢ → buy both and merge'],'yellow',{w:460}));
  }else if(si===1){
    s.push(g.ladder(140,60,{bids:[[49,2000],[48,3500],[47,4000]],asks:[[51,2000],[52,3500],[53,4000]],bb:49,ba:51,dp:0},{n:3,w:300,midLabel:'maker quotes 49 / 51',hiBid:new Set([0]),hiAsk:new Set([0])}));
    s.push(g.panel(520,80,'The maker',['buys YES at 49¢, sells at 51¢','earns 2¢ per round trip','ends flat if flow balances'],'green',{w:290}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[0,1],nx:6,ny:4,xl:'minutes',title:'Fair value of YES jumps on news; the maker’s stale ask gets lifted'});
    s.push(P.svg,P.line([[0,.5],[30,.5],[30.5,.88],[60,.9]],'blue',{w:3}),P.line([[0,.51],[31,.51]],'red',{cls:'dash',w:2}),P.line([[0,.49],[31,.49]],'green',{cls:'dash',w:2}),g.yt(P,[0,.5,1],c),g.C(P.sx(30.3),P.sy(.51),7,'red',{cls:'big'}),g.pill(P.sx(40),P.sy(.51)-16,'sold YES at 51¢, now worth 88¢: −37¢','red'));
  }else{
    s.push(g.table(150,70,[{t:'Liquidity rewards (stylised)',w:330,a:'l'},{t:'',w:200}],[{c:['quote within 3¢ of the midpoint','eligible']},{c:['both sides quoted','score × 2']},{c:['daily reward pool per market','paid pro rata']},{c:['wide or one-sided quotes','little or nothing']}],{rh:40}));
    s.push(g.panel(150,290,'Why venues pay',['tight spreads attract traders','prices read better as probabilities'],'green',{w:420}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Split and merge',short:'Split/merge',
  b:'On token-based venues like Polymarket, anyone can deposit $1 of collateral and <b>split</b> it into one YES and one NO token, or <b>merge</b> a YES and a NO back into $1. That simple mechanism ties the two prices together: if YES + NO trade above $1, split and sell both; below $1, buy both and merge.'},
 {k:'technique',t:'Quoting both sides',short:'Quoting',m:{q:'49¢ / 51¢'},
  b:'A market maker quotes YES at 49¢ bid and 51¢ ask, just like Pasar did for KOPI in lesson 1.4. When buyers and sellers arrive evenly, it earns the 2¢ spread and ends flat. Selling YES is the same as buying NO, so a maker can manage inventory on either side of the market.'},
 {k:'risk',t:'Jump risk and resolution risk',short:'Jumps',m:{inv:'short YES at 51¢'},
  b:'Prediction markets jump. A headline moves fair value from 50¢ to 88¢ in seconds, and whoever reads it first lifts the maker’s stale 51¢ ask. At resolution, any leftover inventory goes to $0 or $1 with no middle ground. That adverse-selection risk (lesson 1.4) is far sharper than in stocks.'},
 {k:'solution',t:'Liquidity rewards',short:'Rewards',
  b:'To keep books tight anyway, venues pay <b>liquidity rewards</b>: a daily pool shared among makers whose quotes sit close to the midpoint, with bonuses for quoting both sides. It is a subsidy for information quality, the order-book cousin of the LMSR subsidy in lesson 5.5.'}
]});

/* ======================================================= whales, manipulation, wash trading */
ML.add({id:'pm-integrity',title:'Whales, Manipulation & Wash Trading',min:10,lvl:'Intermediate',
sub:'Can one trader move the odds? The 2024 US election whale, manipulation incentives, and fake volume.',
keys:'prediction market manipulation whale Polymarket 2024 election Théo wash trading volume airdrop farming market integrity',
learn:['One large trader, many accounts','Manipulation vs conviction','Wash trading and fake volume','Why on-chain data helps detection'],
cheat:['In October 2024 a French trader (“Théo”) bet roughly $30M on Trump across several Polymarket accounts, moving the odds; Polymarket found no manipulation and he won tens of millions.','A manipulator must keep paying to hold a wrong price; informed traders profit by trading against it, so lasting manipulation is costly.','<b>Wash trading</b>: trading with yourself to inflate volume. A Columbia study estimated about a quarter of Polymarket volume over three years was likely wash trading.','Public blockchains let researchers detect such patterns; regulated venues rely on surveillance and KYC.'],
met:[['vol','Wash share','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,40],yr:[.4,.7],nx:8,ny:6,xl:'days, Oct–Nov 2024 (stylised)',title:'Election market odds while one trader builds a large position'});
    const pts=U.range(41).map(d=>[d,d<10?.5+.003*d:d<30?.53+.008*(d-10)+.01*Math.sin(d):.66-.004*(d-30)]);
    s.push(P.svg,g.band(P,10,30,'yellow','large buys from 4+ linked accounts'),P.line(pts,'red',{w:3}),g.yt(P,[.4,.5,.6,.7],c));
  }else if(si===1){
    s.push(g.box(220,140,320,90,'Manipulator','red',{hot:1,sub:'pushes YES to 70¢ (true ~55%)'}),g.box(640,140,320,90,'Informed traders','green',{hot:1,sub:'sell YES at 70¢ for +15¢ edge'}));
    s.push(g.A(380,140,480,140,{c:'edge'}),g.panel(150,280,'To keep the price wrong',['the manipulator must keep buying','and expects to lose ~15¢ on every contract','so it rarely lasts in liquid markets'],'yellow',{w:560}));
  }else if(si===2){
    s.push(g.box(200,220,180,70,'Wallet A','purple',{hot:1}),g.box(430,120,180,70,'Wallet B','purple',{hot:1}),g.box(660,220,180,70,'Wallet C','purple',{hot:1}),g.box(430,330,200,70,'same owner','gray',{flat:1}));
    s.push(g.A(290,200,345,140,{c:'red',l:'sell',lt:'red'}),g.A(520,140,575,200,{c:'red',l:'sell',lt:'red'}),g.A(570,240,290,240,{c:'red',l:'sell',lt:'red'}));
    s.push(g.panel(560,330,'Why?',['look busy, attract users','farm volume-based rewards','no fees → cheap to do'],'yellow',{w:260}));
  }else{
    s.push(g.table(120,70,[{t:'Columbia study (2025, not peer-reviewed)',w:360,a:'l'},{t:'',w:200}],[{c:['average share of volume','~25%'],b:1,tone:'red'},{c:['peak week (Dec 2024)','~60%']},{c:['likely wash volume','~$4.5B']},{c:['method','clustering on-chain wallets']}],{rh:40}));
    s.push(g.panel(120,290,'Takeaway',['volume rankings can mislead','check open interest and price impact instead'],'yellow',{w:440}));
  }
  return s.join('');
},
steps:[
 {k:'history',t:'The 2024 election whale',short:'Whale',m:{vol:'—'},
  b:'In October 2024 Polymarket’s presidential odds swung toward Trump as a few accounts bought tens of millions of dollars of YES. Polymarket said the four accounts belonged to one French trader, who called himself “Théo”, found no evidence of manipulation, and described a directional bet on his own view. He reportedly bet around $30M and won tens of millions when Trump won.'},
 {k:'insight',t:'Why manipulation is expensive',short:'Economics',
  b:'To hold a price away from the truth, a manipulator must keep buying while informed traders keep selling to it at a profit. In a liquid market that is a steady, costly bleed. The bigger risk is thin markets, where a small amount of money can move a price that the media then reports as “the odds”.'},
 {k:'problem',t:'Wash trading',short:'Wash trades',m:{vol:'~25%'},
  b:'<b>Wash trading</b> means trading between your own accounts to create volume without taking risk. Motives include looking busy, and farming rewards or expected token airdrops that are based on volume. With no trading fees, it costs almost nothing.'},
 {k:'insight',t:'Detecting it on-chain',short:'Detection',
  b:'Because Polymarket settles on a public blockchain, Columbia researchers could cluster wallets that trade in closed loops. Their 2025 working paper estimated about a quarter of volume over three years was likely wash trading, peaking near 60% in some weeks. The lesson for readers: judge a market by open interest, depth and price impact, not headline volume.'}
]});

/* ======================================================= insider trading */
ML.add({id:'pm-insider',title:'Insider Trading on Event Contracts',min:9,lvl:'Intermediate',
sub:'When the people who decide or know the outcome can trade it. The first criminal case, and how venues police it.',
keys:'prediction market insider trading material nonpublic information Van Dyke CFTC DOJ Kalshi suspended candidates athletes surveillance',
learn:['Why event contracts invite insiders','The first criminal case (2026)','Venue rules: banning those who can influence outcomes','The trade-off: information vs fairness'],
cheat:['Event outcomes are often known early by a few people (officials, staff, athletes, candidates).','In April 2026 US prosecutors and the CFTC brought the first insider-trading case on a prediction market: a soldier allegedly traded on classified information about a military operation.','Kalshi has suspended candidates who traded on their own races and blocks politicians and athletes from markets they can affect.','Economists note insiders make prices more accurate, but they drive away other traders and can create perverse incentives.'],
met:[['case','Case','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.panel(70,70,'Who knows early',['officials drafting a decision','staff at a company or agency','athletes and referees','candidates and campaign teams'],'red',{w:360}),g.panel(470,70,'Why it matters more here',['an event contract IS the secret','one person can decide the outcome','small markets, big payoffs'],'orange',{w:330}));
  }else if(si===1){
    s.push(g.timeline(110,160,640,[['Dec 2025 –\nJan 2026','account opened,\ntrades placed'],['Operation','becomes public'],['Market resolves','YES pays out'],['Apr 23, 2026','DOJ & CFTC\ncharges']],{on:3,done:3,c:'red'}));
    s.push(g.panel(110,300,'United States v. Van Dyke',['first insider-trading case on a prediction market','allegedly used classified military information','venue referred the activity and cooperated'],'red',{w:470}));
  }else if(si===2){
    s.push(g.table(110,70,[{t:'Venue measure',w:360,a:'l'},{t:'Effect',w:280,a:'l'}],[{c:['identity checks (KYC)','know who is trading']},{c:['block athletes, politicians','from markets they can affect']},{c:['surveillance of well-timed bets','flags for investigation']},{c:['suspensions, fines, referrals','e.g. candidates betting own races']}],{rh:42}));
  }else{
    s.push(g.panel(70,70,'Argument for allowing it',['insiders make prices more accurate','that is the point of a forecast'],'green',{w:360}),g.panel(470,70,'Argument against',['uninformed traders stop trading','insiders may change outcomes to win','national-security and integrity risks'],'red',{w:330}),g.box(430,320,560,70,'Regulators’ view so far','yellow',{hot:1,sub:'misusing confidential information is fraud, on any venue'}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'Insiders are everywhere',short:'The problem',
  b:'A stock price depends on thousands of things; an event contract often depends on one decision made by a few people who know it first. Officials, employees, athletes and candidates can all know, or even determine, the outcome. That makes insider trading a bigger structural risk in prediction markets than in stocks.'},
 {k:'history',t:'The first criminal case',short:'Van Dyke',m:{case:'Apr 2026'},
  b:'On 23 April 2026, US prosecutors and the CFTC charged a US Army servicemember with using classified information about a military operation involving Venezuela’s president to place profitable trades on Polymarket. It is described as the first insider-trading case involving prediction markets, and signals that misusing confidential information is treated as fraud on event contracts too.'},
 {k:'technique',t:'How venues police it',short:'Venue rules',
  b:'Regulated venues verify identities and run surveillance for suspiciously well-timed bets. Kalshi blocks politicians from trading their own races and athletes from their own leagues, and has suspended and fined congressional candidates who bet on their own races. Crypto venues increasingly publish integrity rules and refer cases to prosecutors.'},
 {k:'tradeoff',t:'Accuracy vs fairness',short:'Trade-off',
  b:'Some economists argue insiders make forecasts better, which is what prediction markets are for. But if ordinary traders expect to be picked off, they leave, liquidity dries up, and insiders may even be tempted to change outcomes. The emerging consensus treats trading on stolen or confidential information as off-limits.'}
]});

/* ======================================================= accuracy & scoring */
const CAL=[[.05,.03],[.15,.12],[.25,.24],[.35,.36],[.45,.46],[.55,.56],[.65,.66],[.75,.77],[.85,.88],[.95,.97]];
ML.add({id:'pm-accuracy',title:'Measuring Forecast Accuracy',min:10,lvl:'Intermediate',
sub:'How do you know a 70% forecast was good? Brier scores, log scores, calibration, and markets vs polls.',
keys:'Brier score log score calibration resolution forecasting accuracy superforecasters polls vs markets corporate prediction markets',
learn:['Scoring a probability forecast','Brier and log scores','Calibration curves','Markets vs polls, and inside companies'],
cheat:['<b>Brier score</b> = average of (forecast − outcome)²; 0 is perfect, 0.25 is always saying 50%.','<b>Log score</b> = average of ln(probability given to what happened); punishes confident misses harshly.','<b>Calibration</b>: of all events priced at 70%, about 70% should happen.','Studies generally find markets compete well with polls and experts; companies (e.g. Google, Ford) have run internal markets for project and sales forecasts.'],
met:[['bs','Brier','target']],
draw(si,g){
  const s=[];
  if(si===0||si===1){
    const rows=[[.9,1],[.7,1],[.6,0],[.2,0],[.95,1]];
    s.push(g.table(110,60,[{t:'Forecast',w:140,a:'l'},{t:'Happened?',w:140},{t:'(f − o)²',w:130},{t:'ln p(actual)',w:150}],rows.map(([f,o])=>({c:[F.p(f,0),o?'yes':'no',((f-o)**2).toFixed(3),Math.log(o?f:1-f).toFixed(3)]})).concat([{c:['average','',(rows.reduce((a,[f,o])=>a+(f-o)**2,0)/5).toFixed(3),(rows.reduce((a,[f,o])=>a+Math.log(o?f:1-f),0)/5).toFixed(3)],b:1,top:1,tone:'yellow'}]),{rh:38}));
    if(si===1)s.push(g.panel(110,320,'Confident misses hurt',['a 99% forecast that fails: Brier 0.98, log −4.6','a 60% forecast that fails: Brier 0.36, log −0.9'],'red',{w:480}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,1],yr:[0,1],nx:5,ny:5,xl:'market price at the time',title:'Calibration: price vs how often it happened (stylised)'});
    s.push(P.svg,P.line([[0,0],[1,1]],'gray',{cls:'dash'}),P.line(CAL,'purple',{w:3}),P.pts(CAL.map(p=>({x:p[0],y:p[1],c:'purple'})),5),g.yt(P,[0,.5,1],v=>F.p(v,0)),g.xt(P,[0,.5,1],c));
    s.push(g.panel(560,90,'Well calibrated',['points near the diagonal','slight favourite-longshot bias','at the extremes (lesson 5.3)'],'green',{w:260}));
  }else{
    s.push(g.panel(70,70,'Markets vs polls',['polls measure today’s intentions','markets forecast the final result','studies find markets competitive'],'blue',{w:360}),g.panel(470,70,'Inside companies',['internal markets on launch dates','and sales forecasts (e.g. Google)','often beat official plans'],'green',{w:330}),g.box(430,320,560,70,'Judge forecasters on many questions, not one','yellow',{hot:1,sub:'a single miss says little about a 70% forecast'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Scoring probabilities',short:'Brier',m:{bs:'0.101'},
  b:'A 70% forecast is neither right nor wrong on one outcome. You judge it over many. The <b>Brier score</b> averages the squared gap between forecast and outcome (1 if it happened, 0 if not). Zero is perfect; always saying 50% scores 0.25.'},
 {k:'math',t:'Log score',short:'Log score',
  b:'The <b>log score</b> takes the logarithm of the probability you gave to what actually happened. It rewards confidence when you are right and punishes it brutally when you are wrong: a 99% call that fails costs more than four times as much as a 60% call that fails. Both are proper scoring rules: you score best by reporting what you really believe.'},
 {k:'insight',t:'Calibration',short:'Calibration',
  b:'Group every contract by its price and check how often each group resolved YES. A well-calibrated market sits near the diagonal: things priced at 70% happen about 70% of the time. Large prediction markets tend to be well calibrated in the middle, with the favourite-longshot bias at the edges.'},
 {k:'recap',t:'Markets vs polls, and inside firms',short:'Comparisons',
  b:'Polls measure what people say today; markets forecast the result, including polling error. Research has generally found markets competitive with polls and expert panels. Companies such as Google have run internal markets on launch dates and demand, often beating official plans because employees bet what they actually expect.'}
]});

/* ======================================================= regulation & sports */
ML.add({id:'pm-regulation',title:'Regulation & Sports Event Contracts',min:11,lvl:'Intermediate',
sub:'Is it a derivative or a bet? The US court fights over election and sports contracts, and how venues are licensed.',
keys:'CFTC event contracts DCM designated contract market Kalshi v CFTC election contracts sports event contracts state gaming laws preemption Polymarket QCEX',
learn:['Who regulates event contracts in the US','Kalshi v. CFTC: election contracts','Sports contracts vs state gaming law','How offshore venues re-enter'],
cheat:['In the US, event contracts trade on CFTC-regulated exchanges (designated contract markets); the CFTC can bar contracts involving gaming or unlawful activity.','In 2024 a federal court ruled for Kalshi that its congressional-control contracts were neither gaming nor unlawful; the appeals court refused to pause the ruling and the CFTC later dropped its appeal.','Sports event contracts grew rapidly from 2025; many states say they are unlicensed sports betting, and courts have split. The CFTC has since sued several states asserting exclusive jurisdiction.','Polymarket, which left the US after a 2022 CFTC settlement, bought the CFTC-licensed exchange QCEX in 2025 to return.'],
met:[['st','Status','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(230,140,320,90,'Derivative (swap / future)','blue',{hot:1,sub:'federal: CFTC'}),g.box(640,140,320,90,'Bet / wager','red',{hot:1,sub:'state gaming regulators'}));
    s.push(g.box(430,320,360,80,'Event contract','purple',{hot:1,sub:'which one is it? the core legal fight'}),g.A(380,290,300,190,{c:'edge'}),g.A(480,290,580,190,{c:'edge'}));
  }else if(si===1){
    s.push(g.timeline(90,150,680,[['2023','CFTC blocks\nKalshi’s contracts'],['Sep 2024','district court\nsides with Kalshi'],['Oct 2, 2024','appeals court\nrefuses to pause'],['Nov 2024','election trades\non Kalshi'],['2025','CFTC drops\nits appeal']],{on:4,done:4,c:'blue'}));
    s.push(g.panel(90,300,'The court’s reasoning (district court)',['elections are neither “gaming” nor “unlawful activity”','so the CFTC exceeded its authority'],'blue',{w:470}));
  }else if(si===2){
    s.push(g.box(230,140,300,90,'Venues (Kalshi, others)','blue',{hot:1,sub:'CFTC-regulated swaps → federal law preempts'}),g.box(640,140,300,90,'Many states','red',{hot:1,sub:'unlicensed sports betting'}));
    s.push(g.panel(90,270,'Where it stands (late 2026)',['sports were ~80–90% of Kalshi’s offerings by early 2026','more than a dozen states sued or ordered stops; courts split','the CFTC has sued several states over jurisdiction'],'yellow',{w:520}),g.panel(650,270,'Likely end',['appeals courts,','perhaps the Supreme','Court, or Congress'],'gray',{w:180}));
  }else{
    s.push(g.timeline(110,150,640,[['2020','Polymarket\nlaunches'],['Jan 2022','CFTC settlement,\n$1.4M; US users blocked'],['2024','grows offshore;\nelection volume'],['Jul 2025','buys CFTC-licensed\nQCEX for $112M']],{on:3,done:3,c:'purple'}));
    s.push(g.panel(110,300,'Buying a licence',['acquiring an already-regulated exchange','and clearinghouse is the fastest route in'],'purple',{w:420}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Derivative or bet?',short:'The question',
  b:'In the US, derivatives are regulated federally by the CFTC, while gambling is mostly regulated by states. An event contract looks like both. Which one it is decides who can offer it, where, and to whom. Venues like Kalshi are CFTC-registered exchanges; the CFTC can block contracts involving “gaming” or unlawful activity if contrary to the public interest.'},
 {k:'history',t:'Kalshi v. CFTC: elections',short:'Elections',m:{st:'allowed'},
  b:'The CFTC blocked Kalshi’s contracts on which party would control Congress; Kalshi sued. In September 2024 a federal judge ruled that elections are neither gaming nor unlawful activity, so the CFTC had exceeded its authority. On 2 October 2024 the appeals court refused to pause that ruling, and Kalshi listed election contracts before the November vote. The CFTC later dropped its appeal.'},
 {k:'tradeoff',t:'Sports contracts vs the states',short:'Sports',m:{st:'contested'},
  b:'After that win, venues listed contracts on game outcomes, and sports quickly became the bulk of their volume. Many states say these are unlicensed sports bets; venues say federal law preempts state gaming rules. Courts have split, the CFTC has sued several states to assert its exclusive jurisdiction, and the question looks headed for higher courts or Congress. Check the current status: it changes month to month.'},
 {k:'history',t:'Offshore and back again',short:'Polymarket',
  b:'Polymarket served US users until a 2022 CFTC settlement ($1.4M) required it to block them, and it grew offshore through the 2024 election. In July 2025, after US investigations were closed, it bought QCEX, a CFTC-licensed exchange and clearinghouse, for $112M as its route back into the US market.'}
]});

/* ======================================================= hedging & portfolios */
ML.add({id:'pm-hedging',title:'Hedging & Portfolios of Event Contracts',min:10,lvl:'Intermediate',
sub:'Using event contracts as insurance for real-world exposures, and managing many small bets as a portfolio.',
keys:'hedging with event contracts weather contracts rate decision hedge election hedge portfolio of bets diversification correlation kelly sizing',
learn:['Hedging a real-world exposure','Sizing the hedge','A portfolio of uncorrelated bets','Correlation and sizing'],
cheat:['A business harmed by an event can buy YES on it: the payout offsets the loss (insurance-like).','Hedge size ≈ loss if the event happens ÷ $1 per contract; cost ≈ price × contracts.','Many small, independent edges compound more smoothly than one big bet (law of large numbers).','Correlated contracts (same election, same macro theme) are really one bet; size with Kelly (lesson 9.4), usually fractional.'],
met:[['h','Hedge','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(140,220,'Kopi Nusa','orange',{sub:'importer'}),g.box(430,160,280,70,'Risk: rupiah weakens if no rate cut','red',{hot:1}),g.box(430,300,280,70,'Buy “no cut in March” YES','green',{hot:1,sub:'pays $1 per contract'}));
    s.push(g.A(180,210,290,170,{c:'red'}),g.A(180,230,290,295,{c:'green'}),g.panel(620,200,'Idea',['payout arrives exactly','when the business hurts'],'yellow',{w:220}));
  }else if(si===1){
    s.push(g.table(120,70,[{t:'Kopi Nusa hedge',w:340,a:'l'},{t:'',w:180}],[{c:['extra cost if no cut','$200,000']},{c:['contracts needed (÷ $1)','200,000']},{c:['price of “no cut” YES','35¢']},{c:['hedge cost','$70,000'],b:1,tone:'yellow'},{c:['if no cut: payout','+$200,000 offsets loss']},{c:['if cut: hedge expires','−$70,000 (like a premium)']}],{rh:36}));
  }else if(si===2){
    const r=U.rng(26);let a=100,b=100;const pa=[[0,100]],pb=[[0,100]];for(let i=1;i<=200;i++){a*=r()<.53?1.06:.94;let sum=0;for(let k=0;k<20;k++)sum+=(r()<.53?.003:-.003);b*=1+sum;pa.push([i,a]);pb.push([i,b])}
    const lo=Math.min(...pa.map(x=>x[1]),...pb.map(x=>x[1]))*.9,hi=Math.max(...pa.map(x=>x[1]),...pb.map(x=>x[1]))*1.1;
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,200],yr:[lo,hi],nx:8,ny:4,xl:'bets placed',title:'Same 3% edge, same 6% at risk: one bet at a time vs 20 small independent bets'});
    s.push(P.svg,P.clip(g.lines(P,[{pts:pa,c:'red'},{pts:pb,c:'green'}])),g.yt(P,[lo,100,hi],v=>v.toFixed(0)),g.T(P.x+12,P.y+18,'— concentrated',{cls:'b',c:'red'}),g.T(P.x+12,P.y+34,'— diversified',{cls:'b',c:'green'}));
  }else{
    s.push(g.panel(70,70,'Hidden correlation',['“Party wins House” + “Party wins Senate”','+ “Party wins 3 swing states”','= mostly one bet on one national swing'],'red',{w:380}),g.panel(490,70,'Sizing',['estimate your edge honestly','use fractional Kelly (9.4)','cap exposure per theme'],'green',{w:310}),g.box(430,320,560,70,'Treat event contracts like any portfolio','blue',{hot:1,sub:'edge, correlation, sizing, liquidity, fees'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Event contracts as insurance',short:'Hedging',m:{h:'“no cut” YES'},
  b:'Kopi Nusa imports green coffee in dollars. If the Central Bank of Nusa does <i>not</i> cut rates in March, it expects the rupiah to weaken and its costs to jump. Buying YES on “no cut in March” pays exactly in the world where the business is hurt. That is the hedging use prediction-market advocates point to: insurance on events no one else will insure.'},
 {k:'math',t:'Sizing the hedge',short:'Sizing',m:{h:'200k contracts, $70k'},
  b:'If no cut would cost Kopi Nusa about $200,000, it needs 200,000 contracts at $1 each. At 35¢ the hedge costs $70,000, like an insurance premium: lost if rates are cut, repaid nearly threefold if they aren’t. Liquidity is the practical constraint: few event markets can absorb an order that size without moving (module 06).'},
 {k:'insight',t:'Many small bets',short:'Portfolio',
  b:'A trader with a genuine but small edge does better spreading it across many independent markets than staking a lot on one. The average result is the same, but the diversified path is far smoother and much less likely to hit a ruinous drawdown (lessons 9.3 and 9.4).'},
 {k:'risk',t:'Hidden correlation',short:'Correlation',
  b:'Contracts that look different are often the same bet: House, Senate and swing-state markets all move with one national swing; several macro contracts depend on one inflation surprise. Treat correlated contracts as one position, size with fractional Kelly, and account for fees, spreads and time value (lesson 12.3).'}
]});

})();
