/* 10 · Structured, Hybrid & Tokenized Assets */
(function(){const U=ML.U,E=ML.MK,F=E.F;

/* ======================================================= MBS & securitization */
ML.add({id:'mbs',title:'Securitization & Mortgage-Backed Securities',min:11,lvl:'Intermediate',
sub:'Pool thousands of loans, sell bonds backed by their payments. Homeowners’ right to refinance makes the bonds behave oddly.',
keys:'securitization mortgage backed securities MBS agency MBS Fannie Mae Freddie Mac pass-through prepayment risk negative convexity subprime 2008',
learn:['How securitization works','Pass-through cash flows','Prepayment risk and negative convexity','2008: when the loans were bad'],
cheat:['<b>Securitization</b>: a lender pools many loans into a trust that issues bonds paid from the loans’ cash flows.','A <b>pass-through MBS</b> passes monthly mortgage interest and principal to investors pro rata.','Borrowers can <b>prepay</b>: when rates fall they refinance, returning principal just when reinvesting is worst. Prices rise less than normal bonds: <b>negative convexity</b>.','US agency MBS (Fannie Mae, Freddie Mac, Ginnie Mae) carry a government-linked guarantee; private-label subprime MBS were at the centre of 2008.'],
met:[['pool','Pool','db'],['cpr','Prepayment','repeat']],
draw(si,g){
  const s=[];
  if(si===0){
    for(let i=0;i<24;i++)s.push(g.R(70+(i%6)*34,130+Math.floor(i/6)*34,26,26,{fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.2,rx:4}));
    s.push(g.T(160,110,'5,000 home loans',{a:'middle',cls:'b'}),g.A(290,200,370,200,{c:'edge'}),g.box(470,200,180,90,'Trust / SPV','purple',{hot:1,sub:'owns the pool'}),g.A(565,200,640,200,{c:'edge'}),g.box(730,200,160,90,'MBS bonds','blue',{hot:1,sub:'sold to investors'}));
    s.push(g.panel(220,320,'Why do it?',['lender gets cash back to lend again','investors get a diversified loan pool','risk moves off the bank’s balance sheet'],'yellow',{w:420}));
  }else if(si===1){
    s.push(g.box(150,220,200,80,'Homeowners','green',{hot:1,sub:'pay monthly'}),g.box(430,220,200,80,'Servicer','gray',{sub:'collects, keeps a fee'}),g.box(720,220,200,80,'MBS investors','blue',{hot:1,sub:'get interest + principal'}));
    s.push(g.A(250,220,330,220,{c:'green'}),g.A(530,220,620,220,{c:'blue'}));
    s.push(g.table(150,320,[{t:'Pool rate 6.0%',w:300,a:'l'},{t:'',w:120}],[{c:['servicing + guarantee fees','−0.5%']},{c:['coupon paid to investors','5.5%'],b:1,tone:'blue'}],{rh:32}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.03,.09],yr:[85,120],nx:6,ny:7,xl:'market mortgage rate',title:'Price vs rates: Treasury vs MBS with the same duration (stylised)'});
    const tb=y=>E.bondPx(100,.06,y,7),mbs=y=>{const t=tb(y);return t<=100?t:100+4*(1-Math.exp(-(t-100)/4))};
    s.push(P.svg,P.fn(tb,'blue',{w:3}),P.fn(mbs,'red',{w:3}),g.yt(P,[85,100,115],v=>'$'+v),g.xt(P,[.03,.05,.07,.09],v=>F.p(v,0)),g.pill(P.sx(.045)+60,P.sy(tb(.045))-6,'Treasury: convex','blue'),g.pill(P.sx(.045)+40,P.sy(mbs(.045))+22,'MBS: capped by refinancing','red'));
  }else{
    s.push(g.timeline(110,150,640,[['2004–06','subprime loans\nboom'],['Packaged','into private-label\nMBS, rated AAA'],['2007','defaults rise,\nprices collapse'],['2008','losses spread\nthrough banks']],{on:2,done:3,c:'red'}));
    s.push(g.panel(110,290,'What went wrong',['lenders sold the loans, so cared less about quality','ratings assumed house prices would not fall everywhere','banks kept and levered the risk anyway'],'red',{w:560}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Turning loans into bonds',short:'Securitization',m:{pool:'5,000 loans'},
  b:'Bank Nusa has made 5,000 home loans. Instead of holding them for 30 years, it sells the pool to a separate trust, which issues bonds backed by the loans’ payments. The bank gets its cash back to lend again; investors get a diversified slice of the housing market. This is <b>securitization</b>.'},
 {k:'technique',t:'Pass-through cash flows',short:'Pass-through',
  b:'In the simplest structure, a <b>pass-through</b>, every month’s mortgage payments flow to investors pro rata, minus a servicing fee and (for agency MBS) a guarantee fee. Investors receive both interest and principal, so the bond pays down over time.'},
 {k:'risk',t:'Prepayment and negative convexity',short:'Prepayment',m:{cpr:'jumps when rates fall'},
  b:'Homeowners can repay early. When rates fall they refinance, so MBS investors get their principal back just when reinvesting it pays less, and the bond’s price stops rising. When rates rise, nobody refinances and the bond lasts longer than expected. That asymmetry is <b>negative convexity</b>: the opposite of the bond behaviour in lesson 3.6.'},
 {k:'history',t:'2008',short:'2008',
  b:'Agency MBS carry a government-linked guarantee against default. Private-label MBS backed by subprime loans did not. Lenders who sold loans on had little reason to check borrowers, ratings assumed national house prices wouldn’t fall, and banks held large leveraged positions. When defaults rose in 2007, losses spread through the financial system.'}
]});

/* ======================================================= CLOs & tranching */
const TR=[['AAA',65,'green',.015],['AA',10,'blue',.02],['A',6,'blue',.026],['BBB',6,'yellow',.036],['BB',5,'orange',.065],['Equity',8,'red',.15]];
ML.add({id:'clo',title:'Tranching & CLOs',min:11,lvl:'Advanced',
sub:'Cut one pool of risky loans into slices with different seniority, so some slices are very safe and one is very risky.',
keys:'CLO collateralized loan obligation tranche waterfall senior mezzanine equity tranche leveraged loans subordination CDO',
learn:['A pool of leveraged loans','The payment waterfall','Losses hit from the bottom','CLOs vs the CDOs of 2008'],
cheat:['A <b>CLO</b> buys ~200 leveraged loans (floating-rate loans to sub-investment-grade companies) and issues <b>tranches</b>.','Cash flows pay down a <b>waterfall</b>: senior (AAA) first, then mezzanine, equity last.','Losses hit the <b>equity</b> first, then upward. Subordination below a tranche protects it.','CLOs held up far better in 2008 than mortgage CDOs, thanks to diversified corporate loans and structural tests.'],
met:[['loss','Pool loss','alert'],['hit','Tranches hit','layers']],
draw(si,g){
  const s=[];
  const stack=(loss)=>{let y=400;const x=330,w=200;let rem=loss;TR.slice().reverse().forEach(([n,p,c])=>{const h=p*3.2;y-=h;const hit=Math.min(p,Math.max(0,rem));rem-=hit;s.push(g.R(x,y,w,h,{fill:`color-mix(in srgb,var(--${c}) 35%,var(--mixbase))`,stroke:'var(--edge)',sw:1.4}));if(hit)s.push(g.R(x,y+h-hit*3.2,w,hit*3.2,{fill:'var(--red)',op:.65}));s.push(g.T(x+w+12,y+h/2+4,`${n} ${p}%${hit?' · loses '+(hit/p*100).toFixed(0)+'%':''}`,{cls:hit?'b':''}))})};
  if(si===0){
    s.push(g.box(160,230,220,120,'~200 leveraged loans','gray',{hot:1,sub:'$500M, floating rate'}),g.A(275,230,320,230,{c:'edge'}));stack(0);
  }else if(si===1){
    stack(0);s.push(g.A(170,100,320,100,{c:'green',l:'cash in',lt:'green'}),g.panel(60,150,'Waterfall',['1. senior interest','2. mezzanine interest','3. coverage tests','4. equity gets the rest'],'yellow',{w:240}));
  }else if(si===2){
    stack(12);s.push(g.panel(60,120,'Pool loses 12%',['equity wiped out first','BB tranche loses 80%','everything above: untouched'],'red',{w:240}));
  }else{
    s.push(g.table(110,70,[{t:'',w:220,a:'l'},{t:'2008 mortgage CDOs',w:230,a:'l'},{t:'CLOs',w:230,a:'l'}],[{c:['collateral','subprime MBS tranches','~200 corporate loans']},{c:['correlation','one housing market','many industries']},{c:['structure','often re-tranched','tests divert cash to seniors']},{c:['AAA outcome','large losses','no AAA CLO default'],cc:[null,'red','green']}],{rh:42}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A pool of leveraged loans',short:'Pool',
  b:'A <b>CLO</b> (collateralised loan obligation) manager buys around 200 floating-rate loans made to companies rated below investment grade, about $500M in total. Instead of selling one kind of bond against the pool, it issues several <b>tranches</b> with different claims on the cash.'},
 {k:'technique',t:'The waterfall',short:'Waterfall',
  b:'Every quarter, loan interest flows down a <b>waterfall</b>: the AAA tranche is paid first, then AA, A, BBB and BB, and the <b>equity</b> tranche gets whatever is left. If coverage tests fail, cash is diverted to pay down the senior tranches. Same loans, very different risk depending on where you sit.'},
 {k:'math',t:'Losses hit from the bottom',short:'Losses',m:{loss:'12%',hit:'equity, BB'},
  b:'Defaults reduce the pool. The first losses are absorbed by the equity tranche, then BB, and so on upward. A 12% pool loss wipes out the 8% equity tranche and most of the 5% BB tranche, but the AAA tranche is protected by the 35% of the structure beneath it (its <b>subordination</b>).'},
 {k:'history',t:'CLOs vs 2008 CDOs',short:'Track record',
  b:'In 2008, CDOs built from subprime mortgage tranches collapsed because their collateral all depended on one housing market and was often already tranched. CLOs, backed by diversified corporate loans with tests that protect senior holders, came through far better. The structure is only as good as what goes into it.'}
]});

/* ======================================================= inflation-linked bonds */
const NOM=.045,REAL=.02;
ML.add({id:'tips',title:'Inflation-Linked Bonds',min:9,lvl:'Intermediate',
sub:'Bonds whose principal rises with inflation, paying a real yield, and a market-implied inflation forecast built from them.',
keys:'inflation linked bonds TIPS linkers real yield breakeven inflation CPI indexation inflation expectations',
learn:['Principal indexed to CPI','Real yield vs nominal yield','Breakeven inflation','Who uses them, and the risks'],
cheat:['An <b>inflation-linked bond</b> (US: TIPS) has its principal adjusted by CPI; the fixed coupon applies to the adjusted principal.','Its yield is a <b>real yield</b>: return above inflation.','<b>Breakeven inflation</b> ≈ nominal yield − real yield: the inflation rate at which both bonds return the same.','Still has real-rate risk: when real yields rose sharply in 2022, linkers fell too.'],
met:[['ry','Real yield','percent'],['be','Breakeven','target']],
draw(si,g){
  const s=[];
  if(si===0){
    const cpi=[.03,.06,.04,.025,.02];let p=1000;const rows=cpi.map((c,i)=>{p*=1+c;return {c:['Year '+(i+1),F.p(c,1),F.d(p,0),F.d(p*.02,2)]}});
    s.push(g.table(120,70,[{t:'$1,000 linker, 2% coupon',w:220,a:'l'},{t:'CPI',w:110},{t:'Principal',w:140},{t:'Coupon paid',w:140}],rows,{rh:40}));
  }else if(si===1||si===2){
    s.push(g.stack(170,60,170,340,[['Real yield',REAL,'green'],['Breakeven inflation',NOM-REAL,'orange']],{fmt:v=>F.p(v,1),title:'10-year nominal bond: 4.5%'}),g.box(620,120,240,70,'10-year linker','green',{hot:1,sub:'real yield 2.0% + actual CPI'}));
    if(si===2)s.push(g.panel(460,240,'Breakeven = 4.5% − 2.0% = 2.5%',['inflation above 2.5% → linker wins','inflation below 2.5% → nominal wins','a market forecast of inflation'],'orange',{w:360}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2020,2024],yr:[-.015,.03],nx:4,ny:3,xl:'year',title:'US 10-year real yield (stylised): the 2022 jump'});
    s.push(P.svg,P.line([[2020,.001],[2020.6,-.01],[2021.5,-.011],[2022,-.006],[2022.8,.016],[2023.8,.024],[2024,.02]],'green',{w:3}),P.line([[2020,0],[2024,0]],'gray',{cls:'dash thin'}),g.yt(P,[-.01,0,.01,.02,.03],v=>F.p(v,0)),g.xt(P,[2020,2021,2022,2023,2024]),g.pill(P.sx(2022.6),P.sy(.012)-16,'linkers fell despite high inflation','red'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Principal that tracks inflation',short:'Indexation',
  b:'An <b>inflation-linked bond</b> adjusts its principal with the consumer price index. If prices rise 6% one year, $1,000 of principal becomes $1,060, and the fixed 2% coupon is paid on that larger amount. At maturity you get back the inflation-adjusted principal. The US version is called TIPS; the UK calls them linkers.'},
 {k:'math',t:'Real yield',short:'Real yield',m:{ry:'2.0%'},
  b:'Because inflation is paid on top, the linker’s quoted yield is a <b>real yield</b>: what you earn above inflation. A 10-year nominal government bond yields 4.5%; the 10-year linker yields 2.0% real, plus whatever inflation turns out to be.'},
 {k:'insight',t:'Breakeven inflation',short:'Breakeven',m:{be:'2.5%'},
  b:'Subtract one from the other: 4.5% − 2.0% = 2.5% <b>breakeven inflation</b>. If inflation averages more than 2.5% over 10 years, the linker wins; less, and the nominal bond wins. Central banks watch breakevens as a market-based gauge of inflation expectations (strictly, they also include risk and liquidity premia).'},
 {k:'risk',t:'Not risk-free',short:'Risks',
  b:'Linkers protect against inflation, not against rising <b>real</b> rates. In 2022 inflation was high, but real yields jumped by well over two points as central banks tightened, and long-dated linkers lost value. They are an inflation hedge with duration risk attached (lesson 3.6).'}
]});

/* ======================================================= convertible bonds */
const CR=20,FLOOR=Math.round(E.bondPx(1000,.015,.056,5))/10;
ML.add({id:'convertibles',title:'Convertible Bonds',min:10,lvl:'Intermediate',
sub:'A bond that can be swapped for shares: bond-like downside, stock-like upside, paid for with a lower coupon.',
keys:'convertible bond conversion ratio conversion price conversion premium bond floor embedded call option convertible arbitrage dilution',
learn:['A bond plus an option to convert','Conversion ratio and premium','The payoff: bond floor and stock upside','Who issues and who buys them'],
cheat:['A <b>convertible</b> can be exchanged for a fixed number of shares (<b>conversion ratio</b>); conversion price = face ÷ ratio.','Value ≈ max(bond floor, conversion value) plus option time value: a bond plus an embedded call on the stock.','Issuers pay a lower coupon in exchange for the conversion option (and potential dilution).','<b>Convertible arbitrage</b>: buy the convert, short the stock (delta hedge), earn the cheap volatility and the coupon.'],
met:[['cv','Conversion value','dollar'],['prem','Premium','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(250,140,300,90,'Bond: $1,000 face','blue',{hot:1,sub:'1.5% coupon, 5 years'}),g.T(430,148,'+',{a:'middle',cls:'h'}),g.box(620,140,300,90,'Option to convert','purple',{hot:1,sub:'into 20 KOPI shares'}));
    s.push(g.table(220,270,[{t:'Kopi Nusa convertible',w:300,a:'l'},{t:'',w:150}],[{c:['conversion ratio','20 shares']},{c:['conversion price','$1,000 ÷ 20 = $50']},{c:['KOPI today','$40']},{c:['conversion premium','25%'],b:1,tone:'yellow'}],{rh:34}));
  }else if(si<=2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[10,90],yr:[600,1900],nx:8,ny:5,xl:'KOPI share price ($)',title:'Value of the convertible (per $1,000 face)'});
    const cvt=S=>FLOOR*10+CR*E.bs(S,FLOOR/2,3,.04,.3);
    s.push(P.svg,P.line([[10,FLOOR*10],[90,FLOOR*10]],'blue',{cls:'dash',w:2}),P.fn(S=>CR*S,'orange',{cls:'dash',w:2}),g.yt(P,[600,1000,1400,1800],v=>'$'+F.n(v)),g.xt(P,[10,30,50,70,90],v=>'$'+v));
    if(si===2)s.push(P.fn(cvt,'purple',{w:3.2}),g.pill(P.sx(22),P.sy(cvt(22))-18,'bond-like','blue'),g.pill(P.sx(75),P.sy(cvt(75))-18,'stock-like','orange'));
    s.push(g.pill(P.sx(80),P.sy(FLOOR*10)+18,'bond floor (value as plain bond)','blue'),g.pill(P.sx(68),P.sy(CR*68)+22,'conversion value 20 × S','orange'));
  }else{
    s.push(g.panel(70,70,'Issuers',['growth firms: cheap coupon','no immediate dilution','e.g. companies issuing converts','  to fund large bets'],'blue',{w:340}),g.panel(470,70,'Buyers',['convertible arbitrage funds','long convert, short stock (delta)','earn coupon + cheap volatility'],'purple',{w:330}),g.box(430,320,560,70,'Risk: arbitrage funds crowd together','red',{hot:1,sub:'2005 and 2008: forced selling crushed convert prices'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A bond with an option',short:'Structure',m:{prem:'25%'},
  b:'Kopi Nusa issues a 5-year bond paying only 1.5%, far below its 5.6% straight-bond rate (lesson 8.1). The sweetener: each $1,000 bond can be swapped for 20 shares. That sets a <b>conversion price</b> of $50, a 25% <b>premium</b> over today’s $40.'},
 {k:'math',t:'Two values',short:'Floor vs conversion',m:{cv:'$800 at $40'},
  b:'The convertible is worth at least the larger of two things: its <b>bond floor</b> (the value of the coupons and principal as a plain bond, about $825) and its <b>conversion value</b> (20 × share price, $800 today). Below about $41 the bond floor dominates; above it, conversion does.'},
 {k:'insight',t:'Bond downside, stock upside',short:'Payoff',
  b:'Add the value of the option to convert later and you get the purple curve. If KOPI collapses, the convert behaves like a bond (unless the company itself is in trouble). If KOPI soars, it behaves like the stock. In between, it behaves like a bond plus a call option (lesson 2.1).'},
 {k:'tradeoff',t:'Issuers, buyers and the arbitrage',short:'Market',
  b:'Growth companies like the low coupon; dilution happens only if the shares do well. Many buyers are hedge funds running <b>convertible arbitrage</b>: they buy the convert and short the stock to hedge its delta, earning the coupon plus volatility bought cheaply. When too many do the same trade, forced selling can hit the whole market, as in 2005 and 2008.'}
]});

/* ======================================================= staking & liquid staking */
ML.add({id:'staking',title:'Staking & Liquid Staking',min:10,lvl:'Intermediate',
sub:'Proof-of-stake networks pay holders to lock up tokens and validate blocks. Liquid staking turns that locked position into a tradable token.',
keys:'staking proof of stake validator Ethereum merge staking yield slashing liquid staking token LST Lido stETH restaking',
learn:['Proof-of-stake and validators','Where staking yield comes from','Liquid staking tokens','Risks: slashing, depegs, concentration'],
cheat:['<b>Proof-of-stake</b>: validators lock (stake) tokens to propose and attest blocks; Ethereum switched from proof-of-work in September 2022 (“the Merge”).','Staking yield comes from newly issued tokens plus transaction fees and MEV (lesson 4.7), a few percent a year on Ethereum.','<b>Slashing</b>: validators that misbehave lose part of their stake.','<b>Liquid staking tokens</b> (e.g. stETH) represent staked ETH and can be traded or used in DeFi, but can trade at a discount (June 2022).'],
met:[['y','Staking yield','percent'],['ltk','LST price','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,230,240,100,'Validator','purple',{hot:1,sub:'stakes 32 ETH'}),g.box(650,230,240,100,'Network','blue',{hot:1,sub:'proof-of-stake'}));
    s.push(g.A(320,210,530,210,{c:'purple',l:'proposes & attests blocks',lt:'purple',ly:-14}),g.A(530,250,320,250,{c:'green',l:'rewards',lt:'green',ly:18}),g.panel(240,350,'Cheat → slashed',['double-signing or downtime','burns part of the stake'],'red',{w:380}));
  }else if(si===1){
    s.push(g.stack(170,60,170,340,[['New issuance',2.8,'blue'],['Priority fees',.4,'green'],['MEV',.3,'orange']],{fmt:v=>v.toFixed(1)+'%',title:'Stylised ETH staking yield ≈ 3.5%'}));
    s.push(g.panel(470,100,'Real or diluting?',['issuance dilutes non-stakers','stakers mostly keep pace','fees and MEV are the true income'],'yellow',{w:330}));
  }else if(si===2){
    s.push(g.actor(110,230,'Sari','green',{sub:'has 10 ETH'}),g.box(340,230,200,80,'Liquid staking\nprotocol','purple',{hot:1}),g.box(640,140,200,60,'Validators','blue',{flat:1}),g.box(640,330,220,70,'10 stETH','orange',{hot:1,sub:'tradable, earns yield'}));
    s.push(g.A(145,230,240,230,{c:'green',l:'deposit ETH',lt:'green',ly:-14}),g.A(440,215,540,150,{c:'blue'}),g.A(440,245,530,320,{c:'orange'}),g.T(640,420,'use stETH as DeFi collateral (4.3)',{a:'middle',cls:'m'}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,60],yr:[.9,1.01],nx:6,ny:5,xl:'days, May–July 2022 (stylised)',title:'stETH price in ETH'});
    const pts=U.range(61).map(d=>[d,d<15?.999:d<35?.999-.06*Math.sin((d-15)/20*Math.PI/2):.94+.05*(d-35)/25]);
    s.push(P.svg,P.line([[0,1],[60,1]],'gray',{cls:'dash thin'}),P.line(pts,'orange',{w:3}),g.yt(P,[.9,.95,1],v=>v.toFixed(2)+' ETH'));
    s.push(g.panel(560,80,'Why the discount',['withdrawals not yet enabled','leveraged holders forced to sell','(Celsius, 3AC)'],'red',{w:270}),g.panel(560,250,'Other risks',['one protocol controlling a big','share of all staked ETH','smart-contract and slashing risk'],'yellow',{w:270}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Proof-of-stake',short:'Validators',
  b:'Instead of burning electricity like Bitcoin miners (lesson 4.1), proof-of-stake networks secure themselves with capital. <b>Validators</b> lock up tokens, 32 ETH each on Ethereum, and take turns proposing and confirming blocks. Ethereum switched to proof-of-stake in September 2022. Misbehaviour gets <b>slashed</b>: part of the stake is destroyed.'},
 {k:'insight',t:'Where the yield comes from',short:'Yield',m:{y:'≈ 3.5%'},
  b:'Stakers earn newly issued ETH plus the priority fees and MEV that users pay to get transactions included. Issuance is partly just dilution of those who don’t stake; fees and MEV are the real economic income. The total has been a few percent a year, the closest thing crypto has to a “risk-free rate”.'},
 {k:'technique',t:'Liquid staking',short:'LSTs',m:{ltk:'≈ 1 ETH'},
  b:'Staked ETH used to be locked. <b>Liquid staking</b> protocols take deposits, run validators, and give depositors a token such as stETH that accrues the staking yield and can be traded or posted as collateral in DeFi. It became the largest category of DeFi deposits.'},
 {k:'risk',t:'Discounts and concentration',short:'Risks',m:{ltk:'0.94 ETH (Jun 2022)'},
  b:'In June 2022, before withdrawals were possible, leveraged holders such as Celsius and Three Arrows Capital had to sell stETH, and it traded around 6% below ETH. Today redemption is possible, but liquid staking still adds smart-contract, slashing and concentration risk, since a single protocol has controlled a large share of all staked ETH.'}
]});

/* ======================================================= tokenized RWAs */
ML.add({id:'tokenized-rwa',title:'Tokenized Real-World Assets',min:9,lvl:'Intermediate',
sub:'Treasury bills, funds and credit issued as blockchain tokens: 24/7 transfer, instant settlement, programmable ownership.',
keys:'tokenization real world assets RWA tokenized treasuries money market fund on-chain BlackRock BUIDL atomic settlement stablecoin',
learn:['What tokenization means','Tokenized Treasuries and money funds','Benefits: settlement and programmability','The legal and operational links'],
cheat:['<b>Tokenization</b>: recording ownership of a traditional asset (a fund share, a bond, a loan) as a token on a blockchain.','The fastest-growing category has been <b>tokenized Treasury / money-market funds</b>, e.g. BlackRock’s BUIDL (launched March 2024).','Benefits: 24/7 transfers, near-instant settlement (cash and asset swap atomically), use as DeFi collateral.','The token is only as good as the legal claim, custodian and transfer agent behind it; most are permissioned to verified holders.'],
met:[['aum','Category size','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(170,230,220,90,'Real asset','blue',{hot:1,sub:'T-bills held by a custodian'}),g.box(470,230,200,90,'Fund / issuer','gray',{sub:'legal owner'}),g.box(760,230,180,90,'Tokens','yellow',{hot:1,sub:'1 token = 1 fund share'}));
    s.push(g.A(280,230,370,230,{c:'edge'}),g.A(570,230,670,230,{c:'edge'}),g.panel(240,350,'The blockchain is the share register',['ownership transfers like a stablecoin'],'green',{w:400}));
  }else if(si===1){
    s.push(g.hbars(140,90,620,[['Tokenized Treasuries / money funds',40],['Private credit',35],['Commodities (gold)',15],['Equities & other',10]],{lw:280,rh:60,c:['blue','purple','yellow','gray'],fmt:v=>v+'%'}));
    s.push(g.T(430,60,'Stylised mix of tokenized real-world assets (excl. stablecoins)',{a:'middle',cls:'b'}));
  }else if(si===2){
    s.push(g.table(110,70,[{t:'',w:220,a:'l'},{t:'Traditional fund',w:220,a:'l'},{t:'Tokenized fund',w:220,a:'l'}],[{c:['transfer hours','business days','24/7']},{c:['settlement','T+1 or longer','seconds (atomic swap)']},{c:['as collateral','via a broker','directly on-chain']},{c:['yield paid','monthly statement','tokens accrue / airdrop']}],{rh:42}));
  }else{
    s.push(g.panel(70,70,'Still depends on',['a custodian holding the real asset','a transfer agent recognising the token','courts treating it as ownership'],'yellow',{w:360}),g.panel(470,70,'Usually permissioned',['only verified (KYC) wallets can hold','issuer can freeze or reverse'],'blue',{w:330}),g.box(430,320,560,70,'A new wrapper for old assets','green',{hot:1,sub:'the plumbing changes; the credit risk does not'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A token for a real asset',short:'Tokenization',
  b:'<b>Tokenization</b> records ownership of an ordinary asset, such as a share in a Treasury-bill fund, as a token on a blockchain. The bills sit with a regulated custodian as usual; the token is the share register. Holders can move it between wallets as easily as a stablecoin.'},
 {k:'insight',t:'What gets tokenized',short:'Market',m:{aum:'billions of $'},
  b:'The biggest early success has been tokenized Treasury and money-market funds, such as BlackRock’s BUIDL, launched in March 2024: crypto firms holding stablecoins wanted a way to earn T-bill yields without leaving the chain. Private credit and tokenized gold follow. The total is still small next to traditional markets but has grown into the billions.'},
 {k:'tradeoff',t:'Why bother',short:'Benefits',
  b:'Tokens move at any hour and can settle against stablecoins in one atomic transaction: no T+1 (lesson 7.6), no counterparty waiting. A tokenized T-bill fund can be posted as collateral on a derivatives exchange or in a DeFi protocol directly.'},
 {k:'risk',t:'The legal link',short:'Risks',
  b:'A token is a claim, and only as good as the custodian, the transfer agent and the law behind it. Most tokenized securities are permissioned: only verified wallets can hold them and the issuer can freeze transfers. Tokenization changes the plumbing; it doesn’t change the credit risk of what is inside.'}
]});

})();
