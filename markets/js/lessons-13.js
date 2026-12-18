/* 13 · Rates & Fixed Income in Depth */
(function(){const U=ML.U,E=ML.MK,F=E.F;
/* spot (zero) curve used across this module: an upward-sloping Nelson-Siegel curve */
const SP=t=>E.ns(Math.max(t,.25),.046,-.012,.004,2);
const DF=t=>Math.pow(1+SP(t),-t);
const FWD=(a,b)=>Math.pow(Math.pow(1+SP(b),b)/Math.pow(1+SP(a),a),1/(b-a))-1;
const dv01=(n,y)=>{const c=y;return (E.bondPx(100,c,y-.0001,n)-E.bondPx(100,c,y+.0001,n))/2};
const bp=v=>Math.round(v*1e4)+'bp';

/* ======================================================= bond pricing & YTM */
const CF=U.range(5).map(i=>[i+1,i===4?105:5]);
ML.add({id:'bond-pricing',title:'Bond Prices & Yield to Maturity',min:11,lvl:'Intermediate',
sub:'A bond is a stream of cash flows. Its price is their present value; its yield is the one rate that makes them add up.',
keys:'bond price present value discounting yield to maturity YTM current yield coupon par premium discount clean price dirty price accrued interest',
learn:['A bond as a list of cash flows','Price = present value of the cash flows','Yield to maturity vs coupon vs current yield','Clean price, dirty price and accrued interest'],
cheat:['Price = Σ coupon ÷ (1 + y)ᵗ + face ÷ (1 + y)ⁿ.','<b>Yield to maturity</b> is the single discount rate that makes that sum equal the market price (an internal rate of return).','Coupon = yield → price at <b>par</b>; yield above coupon → <b>discount</b>; below → <b>premium</b>. <b>Current yield</b> = coupon ÷ price ignores the pull to par.','Quoted (<b>clean</b>) prices exclude interest accrued since the last coupon; you pay the <b>dirty</b> price = clean + accrued.'],
met:[['px','Price','dollar'],['ytm','YTM','percent']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(430,40,'Kopi Nusa 5-year bond: $100 face, 5% annual coupon',{a:'middle',cls:'b'}));
    s.push(g.bars(130,80,600,280,CF.map(c=>c[1]),{labels:CF.map(c=>'year '+c[0]),c:['blue','blue','blue','blue','purple'],fmt:v=>'$'+v,gap:30}));
    s.push(g.T(430,410,'four coupons of $5, then the last coupon plus the $100 face value',{a:'middle',cls:'m'}));
  }else if(si===1){
    const y=.06,pv=CF.map(([t,c])=>c/Math.pow(1+y,t)),P=pv.reduce((a,b)=>a+b,0);
    s.push(g.table(110,60,[{t:'Year',w:90,a:'l'},{t:'Cash flow',w:130},{t:'÷ (1.06)ᵗ',w:140},{t:'Present value',w:160}],CF.map(([t,c],i)=>({c:[String(t),'$'+c,(1/Math.pow(1+y,t)).toFixed(4),'$'+pv[i].toFixed(2)]})).concat([{c:['Price','','','$'+P.toFixed(2)],b:1,top:1,tone:'yellow'}]),{rh:38}));
    s.push(g.panel(110,330,'Market yield 6% > coupon 5%',['the bond must trade below $100','so a buyer still earns 6% in total'],'blue',{w:420}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.02,.09],yr:[80,115],nx:7,ny:7,xl:'yield to maturity',title:'Price of the 5% 5-year bond at different yields'});
    s.push(P.svg,P.fn(y=>E.bondPx(100,.05,y,5),'blue',{w:3}),P.line([[.02,100],[.09,100]],'gray',{cls:'dash thin'}),g.yt(P,[80,90,100,110],v=>'$'+v),g.xt(P,[.02,.04,.05,.06,.08],v=>F.p(v,0)));
    s.push(g.C(P.sx(.05),P.sy(100),6,'yellow',{cls:'big'}),g.pill(P.sx(.05)+60,P.sy(100)-16,'yield = coupon → par','yellow'),g.pill(P.sx(.032),P.sy(E.bondPx(100,.05,.032,5))+22,'premium','green'),g.pill(P.sx(.078),P.sy(E.bondPx(100,.05,.078,5))-18,'discount','red'));
    const px=E.bondPx(100,.05,.06,5);s.push(g.table(470,230,[{t:'At $'+px.toFixed(2),w:150,a:'l'},{t:'',w:90}],[{c:['coupon rate','5.00%']},{c:['current yield',F.p(5/px,2)]},{c:['yield to maturity','6.00%'],b:1,tone:'yellow'}],{rh:28}));
  }else{
    const P=g.plot({x:80,y:60,w:640,h:250,xr:[0,365],yr:[98,106],nx:4,ny:4,xl:'days since last coupon',title:'A par bond: dirty price saw-tooths, clean price stays at $100'});
    const clean=d=>100,dirty=d=>clean(d)+5*(d>=364?0:d/365);
    s.push(P.svg,P.fn(clean,'blue',{w:3}),P.fn(dirty,'orange',{w:3}),g.yt(P,[98,100,102,104,106],v=>'$'+v),g.xt(P,[0,91,182,273,365]),g.pill(P.sx(250),P.sy(dirty(250))-18,'dirty = clean + accrued','orange'),g.pill(P.sx(300),P.sy(clean(300))+18,'clean (quoted)','blue'));
    s.push(g.table(110,360,[{t:'Buy 182 days after a coupon',w:290,a:'l'},{t:'',w:120}],[{c:['clean price quoted','$100.00']},{c:['+ accrued: $5 × 182/365','$2.49']},{c:['dirty price you pay','$102.49'],b:1,tone:'yellow'}],{rh:24}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A bond is a list of cash flows',short:'Cash flows',
  b:'Kopi Nusa issues a 5-year bond with $100 face value and a 5% annual coupon. Strip away the paperwork and it is a fixed schedule: $5 at the end of each of years 1 to 4, and $105 at the end of year 5. Everything about a bond’s price follows from that schedule.'},
 {k:'math',t:'Price = present value',short:'Discounting',m:{px:'$95.79',ytm:'6.00%'},
  b:'A dollar in five years is worth less than a dollar today. If investors want 6% a year, each cash flow is divided by 1.06 raised to the number of years until it arrives. Adding those present values gives a price of <b>$95.79</b>. Because the bond’s 5% coupon is below the 6% the market wants, it has to sell below face value.'},
 {k:'math',t:'Yield to maturity, coupon and current yield',short:'Yields',
  b:'Run it backwards: given a market price, the <b>yield to maturity</b> is the single rate that makes the discounted cash flows equal that price. At par it equals the coupon; below par it is higher (a <b>discount</b> bond), above par lower (a <b>premium</b>). <b>Current yield</b>, coupon ÷ price, ignores the gain as a discount bond pulls back to $100 at maturity, so it understates the return here.',
  ch:['+ YTM assumes you hold to maturity and reinvest coupons at the same yield','! Duration (lesson 3.6) measures how steep this curve is']},
 {k:'technique',t:'Clean and dirty prices',short:'Accrued',
  b:'Between coupon dates the seller has earned part of the next coupon. Markets quote the <b>clean</b> price, which excludes it, so quotes don’t jump on coupon dates. The buyer actually pays the <b>dirty</b> price: clean plus <b>accrued interest</b>. Halfway through the year that is about $2.49 extra on this bond, refunded when the buyer receives the full $5 coupon.'}
]});

/* ======================================================= forward rates */
ML.add({id:'forward-rates',title:'Spot Curves & Forward Rates',min:11,lvl:'Advanced',
sub:'Today’s yield curve contains a whole set of implied future rates. Reading them is how markets price expected policy.',
keys:'forward rate spot rate zero coupon curve implied forward expectations hypothesis bootstrapping rolldown forward curve',
learn:['Spot (zero-coupon) rates','Deriving a forward rate','The forward curve','Forwards as forecasts, and rolldown'],
cheat:['A <b>spot</b> (zero) rate is the yield on a single payment at time t.','No-arbitrage: (1 + s₂)² = (1 + s₁)(1 + f₁,₂). So f₁,₂ = (1 + s₂)² ÷ (1 + s₁) − 1.','When the curve slopes up, forward rates sit above spot rates; when inverted, below.','Under the expectations hypothesis forwards = expected future rates; in practice they also include a <b>term premium</b> (next lesson).'],
met:[['f','1y rate, 1y forward','percent']],
draw(si,g){
  const s=[];const f12=FWD(1,2);
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,10],yr:[.03,.05],nx:10,ny:4,xl:'maturity (years)',title:'Nusa government spot (zero-coupon) curve'});
    s.push(P.svg,P.fn(SP,'blue',{w:3,from:.25}),g.yt(P,[.03,.035,.04,.045,.05],v=>F.p(v,1)),g.xt(P,[0,1,2,5,10],v=>v+'y'));
    [1,2,5].forEach(t=>s.push(g.C(P.sx(t),P.sy(SP(t)),5,'blue'),g.pill(P.sx(t)+30,P.sy(SP(t))+18,t+'y '+F.p(SP(t),2),'blue')));
  }else if(si===1){
    s.push(g.box(230,120,320,70,'Lock 2 years at '+F.p(SP(2),2),'blue',{hot:1,sub:'(1 + s₂)² = '+Math.pow(1+SP(2),2).toFixed(4)}),g.box(640,120,320,70,'1 year at '+F.p(SP(1),2)+', then roll','orange',{hot:1,sub:'(1 + s₁)(1 + f₁,₂)'}));
    s.push(g.box(430,250,560,70,'f₁,₂ = (1 + s₂)² ÷ (1 + s₁) − 1 = '+F.p(f12,2),'purple',{hot:1,fs:13}));
    s.push(g.panel(150,340,'No-arbitrage',['both routes must give the same money after 2 years,','so year 2’s rate is already fixed in today’s prices'],'yellow',{w:560}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,10],yr:[.03,.055],nx:10,ny:5,xl:'years from today',title:'Spot curve vs 1-year forward rates'});
    s.push(P.svg,P.fn(SP,'blue',{w:3,from:.25}),P.line(U.range(10).map(i=>[i+.5,FWD(Math.max(i,.25),i+1)]),'orange',{w:3}),P.pts(U.range(10).map(i=>({x:i+.5,y:FWD(Math.max(i,.25),i+1),c:'orange'})),4),g.yt(P,[.03,.04,.05],v=>F.p(v,1)),g.xt(P,[0,2,4,6,8,10],v=>v+'y'),g.pill(P.sx(7),P.sy(FWD(6,7))-18,'1y forwards','orange'),g.pill(P.sx(7),P.sy(SP(7))+20,'spot','blue'));
  }else{
    s.push(g.table(110,60,[{t:'Reading the forward 1y rate, 1y ahead',w:400,a:'l'},{t:'',w:150}],[{c:['today’s 1-year rate',F.p(SP(1),2)]},{c:['implied 1-year rate in a year',F.p(f12,2)],b:1,tone:'yellow'},{c:['if the term premium is ~0.2%','market expects ≈ '+F.p(f12-.002,2)]}],{rh:40}));
    s.push(g.panel(110,250,'Rolldown',['hold a 5y bond for a year → it becomes a 4y bond','on an upward curve its yield “rolls down”','→ price gain even if the curve never moves'],'green',{w:420}),g.panel(560,250,'Traders use forwards to',['price rate expectations','compare carry and rolldown','set swap and FRA rates'],'blue',{w:250}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Spot rates',short:'Spot curve',
  b:'The cleanest version of the yield curve uses <b>spot</b> (zero-coupon) rates: the yield on a single payment due at each date, with no coupons in between. Dealers <b>bootstrap</b> them from coupon bond prices. This is the curve used to discount every cash flow in the previous lesson.'},
 {k:'math',t:'Deriving a forward rate',short:'Forward',m:{f:F.p(FWD(1,2),2)},
  b:`Two ways to invest for two years: lock in the 2-year rate (${F.p(SP(2),2)}), or invest for one year at ${F.p(SP(1),2)} and reinvest for the second year. If both routes are traded, they must give the same result, which pins down the rate for year two: the <b>forward rate</b> f₁,₂ ≈ ${F.p(FWD(1,2),2)}. It is not a guess; it is arithmetic on today’s prices.`},
 {k:'insight',t:'The forward curve',short:'Forward curve',
  b:'Repeat for every year and you get the <b>forward curve</b>. On an upward-sloping spot curve, forwards sit above spots (the higher later rates pull the average up). On an inverted curve, forwards sit below, which is how markets express expected rate cuts (lesson 3.5).'},
 {k:'tradeoff',t:'Forecasts, premia and rolldown',short:'Use',
  b:'If investors only cared about expected returns, forwards would equal expected future short rates (the <b>expectations hypothesis</b>). In reality they also include compensation for risk, the <b>term premium</b>, so they forecast with a bias. Traders also use the curve for <b>rolldown</b>: as time passes a bond slides to a shorter maturity with a lower yield, earning a gain if the curve stays put.'}
]});

/* ======================================================= term premium */
ML.add({id:'term-premium',title:'The Term Premium',min:10,lvl:'Advanced',
sub:'Why long bonds yield more (or less) than the average expected short rate, and why that gap moves markets.',
keys:'term premium expected short rate ACM model Kim Wright 10 year yield decomposition quantitative easing duration supply negative term premium',
learn:['Splitting a long yield into two parts','Why investors demand a premium','What moves it: inflation uncertainty, supply, QE','Negative term premia and the 2023 rise'],
cheat:['10-year yield ≈ average expected short rate over 10 years + <b>term premium</b>.','The term premium compensates for the risk of locking in a rate: inflation surprises, rate volatility, supply.','It can’t be observed directly; models (e.g. the New York Fed’s ACM, the Fed Board’s Kim–Wright) estimate it.','QE pushed estimated term premia below zero in the 2010s; heavier bond supply and inflation uncertainty helped push them back up from 2023.'],
met:[['tp','Term premium','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(170,60,170,340,[['Expected average short rate',.037,'blue'],['Term premium',.008,'orange']],{fmt:v=>F.p(v,1),title:'10-year yield: 4.5%'}));
    s.push(g.panel(470,100,'Expected short rates',['where the central bank is','expected to set rates','over the next 10 years'],'blue',{w:320}),g.panel(470,260,'Term premium',['extra pay for taking the risk','of locking money up for 10 years'],'orange',{w:320}));
  }else if(si===1){
    s.push(g.hbars(150,90,620,[['inflation uncertainty',.35],['rate / growth volatility',.25],['bond supply (deficits)',.25],['demand for safe assets',-.2]].map(([l,v])=>[l,Math.abs(v)]),{lw:230,rh:62,c:['red','orange','purple','green'],fmt:v=>v===.2?'pushes down':'pushes up'}));
    s.push(g.T(430,60,'Stylised drivers of the term premium',{a:'middle',cls:'b'}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2000,2025],yr:[-.015,.03],nx:5,ny:9,xl:'year',title:'Estimated 10-year term premium (stylised, ACM-type model)'});
    const pts=[[2000,.022],[2003,.018],[2006,.004],[2008,.014],[2011,.012],[2013,.008],[2015,-.002],[2016.5,-.006],[2019.8,-.01],[2020.5,-.012],[2021.5,-.008],[2022.8,-.002],[2023.8,.005],[2025,.007]];
    s.push(P.svg,g.band(P,2009,2014.5,'blue','QE waves'),P.line([[2000,0],[2025,0]],'gray',{cls:'dash thin'}),P.line(pts,'orange',{w:3}),g.yt(P,[-.01,0,.01,.02,.03],v=>F.p(v,0)),g.xt(P,[2000,2005,2010,2015,2020,2025]),g.pill(P.sx(2017),P.sy(-.012)-4,'negative: paying to hold duration','red'),g.pill(P.sx(2023.5),P.sy(.005)-18,'2023 rebound','orange'));
  }else{
    s.push(g.panel(70,70,'Why traders care',['same 10y yield can mean very different things','rising expected rates → policy story','rising term premium → risk / supply story'],'blue',{w:380}),g.panel(490,70,'Caveat',['estimates differ by model','and get revised as data arrives','treat as a rough guide'],'yellow',{w:310}),g.box(430,320,580,70,'Long yields can rise even if the central bank never hikes','orange',{hot:1,sub:'when investors demand more pay for duration risk'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two parts of a long yield',short:'Decomposition',m:{tp:'≈ 0.8%'},
  b:'Why does a 10-year bond yield 4.5%? Part of the answer is where people expect short-term rates to be over the next decade, say 3.7% on average. The rest, about 0.8%, is the <b>term premium</b>: extra yield investors demand for locking their money in for ten years instead of rolling short bills.'},
 {k:'insight',t:'What drives it',short:'Drivers',
  b:'Locking in a rate for ten years is risky: inflation might surprise, rates might swing, and governments might issue far more bonds than investors want to absorb. Each raises the premium. Strong demand for safe assets, from pension funds, foreign central banks or a central bank buying bonds itself, pushes it down.'},
 {k:'history',t:'Below zero, then back',short:'History',m:{tp:'negative → positive'},
  b:'Model estimates, such as the New York Fed’s ACM series, show the term premium falling through the 2010s as central banks bought bonds (QE) and inflation stayed low, and turning <b>negative</b>: investors were effectively paying for the safety of long bonds. As inflation, deficits and bond supply rose, estimates climbed back above zero from 2023.'},
 {k:'tradeoff',t:'Why it matters',short:'So what',
  b:'Two 10-year yields of 4.5% can tell different stories: one where markets expect higher policy rates, another where investors simply demand more for duration risk. The term premium is estimated by models, not observed, and estimates differ, but it explains why long yields can rise even when the central bank stays put.'}
]});

/* ======================================================= curve trades */
const D2=dv01(2,.04),D10=dv01(10,.043),D5=dv01(5,.041);
ML.add({id:'curve-trades',title:'Steepeners, Flatteners & Butterflies',min:12,lvl:'Advanced',
sub:'Bet on the shape of the curve, not its level: DV01-neutral spread trades and the butterfly.',
keys:'curve trade steepener flattener 2s10s spread DV01 neutral PV01 butterfly 2s5s10s bull steepener bear flattener carry',
learn:['DV01: price change for 1bp','A DV01-neutral steepener','Bull/bear, steepening/flattening','The butterfly'],
cheat:['<b>DV01</b> (PV01) = price change for a 1bp move in yield; longer bonds have much bigger DV01s.','<b>Steepener</b>: long the short end, short the long end, sized so DV01s match. Profits if the 2s10s spread widens, whatever the level.','<b>Flattener</b>: the opposite. Bull/bear describes whether yields fall or rise as the curve moves.','<b>Butterfly</b> (e.g. 2s5s10s): trade the belly against both wings to bet on curvature.'],
met:[['dv','DV01 ratio','scale'],['pnl','P&L','dollar']],
draw(si,g){
  const s=[];const ratio=D10/D2,n2=100,n10=n2/ratio;
  if(si===0){
    s.push(g.T(430,40,'DV01: dollars gained per $100 face if the yield falls 1bp',{a:'middle',cls:'b'}),g.bars(150,80,560,260,[D2,D5,D10],{labels:['2-year','5-year','10-year'],c:['green','blue','purple'],fmt:v=>'$'+v.toFixed(4),gap:70}));
    s.push(g.T(430,390,`a 10-year bond is about ${ratio.toFixed(1)}× as rate-sensitive as a 2-year`,{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(110,60,[{t:'2s10s steepener (DV01-neutral)',w:340,a:'l'},{t:'Face',w:120},{t:'DV01',w:120}],[{c:['buy 2-year','$'+n2+'M','+$'+F.n(n2*1e4*D2,0)]},{c:['sell 10-year','$'+n10.toFixed(1)+'M','−$'+F.n(n10*1e4*D10,0)]},{c:['net DV01','','≈ $0'],b:1,top:1,tone:'yellow'}],{rh:38}));
    s.push(g.panel(110,250,'Profit and loss per 1bp',['spread (10y − 2y) widens 1bp → + ≈ $'+F.n(n2*1e4*D2,0),'all yields shift together → ≈ 0'],'green',{w:440}),g.panel(590,250,'What you bet on',['the slope, not','the level of rates'],'blue',{w:220}));
  }else if(si===2){
    const C=(s0,f)=>U.range(61).map(i=>{const t=.5+i*.5;return [t,s0(t)+f(t)]});const base=t=>E.ns(t,.045,-.01,.004,2);
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,30],yr:[.02,.06],nx:6,ny:4,xl:'maturity',title:'Four ways the curve can move'});
    s.push(P.svg,P.line(C(base,()=>0),'gray',{w:2,cls:'dash'}),g.lines(P,[{pts:C(base,t=>-.01*Math.exp(-t/5)),c:'green',l:'bull steepener'},{pts:C(base,t=>.008*(1-Math.exp(-t/5))),c:'red',l:'bear steepener',ly:-4},{pts:C(base,t=>.01*Math.exp(-t/5)),c:'orange',l:'bear flattener',ly:-14},{pts:C(base,t=>-.008*(1-Math.exp(-t/5))),c:'blue',l:'bull flattener',ly:12}]),g.yt(P,[.02,.04,.06],v=>F.p(v,0)),g.xt(P,[0,2,5,10,30],v=>v+'y'));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,12],yr:[.035,.05],nx:6,ny:3,xl:'maturity',title:'Butterfly: belly vs wings'});
    const cv=t=>E.ns(t,.045,-.01,.004,2);
    s.push(P.svg,P.fn(cv,'blue',{w:3,from:.5,to:12}),P.fn(t=>cv(t)+(t>2&&t<10?.003*Math.sin((t-2)/8*Math.PI):0),'purple',{w:2.4,cls:'dash',from:.5,to:12}),g.yt(P,[.035,.04,.045,.05],v=>F.p(v,1)),g.xt(P,[2,5,10],v=>v+'y'));
    [2,5,10].forEach(t=>s.push(g.C(P.sx(t),P.sy(cv(t)),6,t===5?'purple':'green',{cls:'big'})));
    s.push(g.table(560,70,[{t:'Sell the belly',w:170,a:'l'},{t:'',w:90}],[{c:['buy 2y (wing)','½ DV01']},{c:['sell 5y (belly)','1 DV01']},{c:['buy 10y (wing)','½ DV01']}],{rh:32}),g.panel(560,230,'Wins if',['the 5y cheapens vs 2y and 10y','(the curve gets more humped)'],'purple',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'DV01',short:'DV01',m:{dv:(D10/D2).toFixed(1)+'×'},
  b:'To trade the shape of the curve you must first neutralise its level. <b>DV01</b> (dollar value of a basis point) is how much a bond’s price changes when its yield moves 0.01%. It grows with maturity: a 10-year bond is several times as rate-sensitive as a 2-year (duration, lesson 3.6).'},
 {k:'technique',t:'A DV01-neutral steepener',short:'Steepener',m:{pnl:'+$'+F.n(100*1e4*D2,0)+' per bp'},
  b:'Ombak expects the curve to steepen: the 10-year yield will rise relative to the 2-year. It buys $100M of 2-year notes and sells enough 10-year bonds to match DV01, a much smaller face amount. If all yields rise or fall together, the legs cancel. If the 2s10s spread widens by one basis point, it makes about one leg’s DV01. That is a <b>steepener</b>; the reverse is a <b>flattener</b>.'},
 {k:'insight',t:'Bull and bear, steep and flat',short:'Four moves',
  b:'Traders name curve moves by direction and shape. <b>Bull steepener</b>: yields fall, short end most, typical when a central bank starts cutting. <b>Bear steepener</b>: long yields rise most, often from inflation or supply worries (the term premium). <b>Bear flattener</b>: short yields jump on hikes. <b>Bull flattener</b>: long yields fall, a flight to long-term safety.'},
 {k:'technique',t:'The butterfly',short:'Butterfly',
  b:'A <b>butterfly</b> trades the middle of the curve against both ends: for example sell the 5-year “belly” and buy the 2-year and 10-year “wings”, weighted so both total DV01 and the slope exposure net out. It wins if the belly cheapens relative to the wings. Butterflies isolate curvature, and are a staple of relative-value desks.'}
]});

/* ======================================================= breakeven trades */
ML.add({id:'breakeven-trades',title:'Real Yields & Breakeven Trades',min:10,lvl:'Advanced',
sub:'Trading inflation expectations: long or short breakevens, what moves them, and the liquidity trap of March 2020.',
keys:'breakeven inflation trade real yield TIPS nominal treasury long breakeven inflation carry oil price liquidity premium March 2020 inflation swap',
learn:['Real yield, nominal yield and breakeven','Going long breakevens','What moves breakevens','Liquidity: March 2020'],
cheat:['Nominal yield ≈ real yield + breakeven inflation (+ risk premia). Lesson 10.3 introduced the parts.','<b>Long breakeven</b> = buy inflation-linked bonds, sell nominal bonds of similar duration: profits if inflation expectations rise.','Breakevens move with oil prices, inflation surprises and central-bank credibility; inflation accrual on linkers adds carry when monthly inflation is high.','Linkers are less liquid; in March 2020 the US 10-year breakeven fell to around 0.5% as investors dumped them, then rebounded.'],
met:[['be','10y breakeven','target'],['ry','Real yield','percent']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2019,2025],yr:[-.015,.055],nx:6,ny:7,xl:'year',title:'US 10-year: nominal vs real yield (stylised); the gap is breakeven inflation'});
    const nom=[[2019,.027],[2020.2,.007],[2021,.015],[2022,.017],[2022.8,.04],[2023.8,.048],[2025,.044]],real=[[2019,.008],[2020.2,-.005],[2021,-.01],[2022,-.007],[2022.8,.016],[2023.8,.024],[2025,.021]];
    s.push(P.svg,P.line([[2019,0],[2025,0]],'gray',{cls:'thin'}),g.lines(P,[{pts:nom,c:'blue',l:'nominal'},{pts:real,c:'green',l:'real',ly:12}]),g.yt(P,[-.01,0,.01,.02,.03,.04,.05],v=>F.p(v,0)),g.xt(P,[2019,2020,2021,2022,2023,2024,2025]));
  }else if(si===1){
    s.push(g.table(110,60,[{t:'Long 10y breakeven (DV01-matched)',w:360,a:'l'},{t:'',w:180}],[{c:['buy 10y inflation-linked','real yield 2.0%']},{c:['sell 10y nominal','nominal yield 4.5%']},{c:['entry breakeven','2.5%'],b:1,tone:'yellow'},{c:['breakeven rises to 2.8%','≈ +30bp × DV01'],cc:[null,'green']},{c:['rates move in parallel','≈ 0']}],{rh:40}));
    s.push(g.panel(110,300,'A pure view on inflation expectations',['not on whether rates go up or down'],'blue',{w:440}));
  }else if(si===2){
    s.push(g.hbars(150,90,620,[['oil and energy prices',.35],['inflation data surprises',.3],['central-bank credibility',.2],['monthly inflation accrual (carry)',.15]],{lw:270,rh:62,c:['orange','red','blue','green'],fmt:false}));
    s.push(g.T(430,60,'What moves breakevens',{a:'middle',cls:'b'}),g.T(430,360,'inflation swaps let investors trade the same view without bonds',{a:'middle',cls:'m'}));
  }else{
    const P=g.plot({x:80,y:50,w:440,h:330,xr:[0,60],yr:[0,.025],nx:6,ny:5,xl:'trading days from mid-Feb 2020 (stylised)',title:'US 10-year breakeven in the March 2020 dash for cash'});
    const pts=U.range(61).map(d=>[d,d<15?.017-.0003*d:d<26?.0125-.007*(d-15)/11:.0055+.009*(1-Math.exp(-(d-26)/14))]);
    s.push(P.svg,P.line(pts,'red',{w:3}),g.yt(P,[0,.01,.02],v=>F.p(v,1)),g.pill(P.sx(26),P.sy(.0055)-16,'≈ 0.5%','red'));
    s.push(g.panel(560,80,'Why so low?',['partly lower expected inflation','partly forced selling of the','less liquid linkers'],'red',{w:260}),g.panel(560,250,'Lesson',['a breakeven also contains','a liquidity premium'],'yellow',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Nominal, real and breakeven',short:'The gap',m:{be:'≈ 2.3%',ry:'−1% → +2%'},
  b:'Lesson 10.3 split a nominal yield into a <b>real yield</b> plus <b>breakeven inflation</b>. Plot both through 2019–2025 and you see the 2022 shock: real yields jumped from deeply negative to around +2% as central banks hiked, while the breakeven gap stayed in a narrower 2–3% range. Rates moved a lot; inflation expectations far less.'},
 {k:'technique',t:'Going long breakevens',short:'Long BE',m:{be:'2.5% → 2.8%'},
  b:'To bet that inflation expectations will rise without betting on rates, buy inflation-linked bonds and sell nominal bonds with the same DV01 (lesson 13.4). If both yields shift together, the legs cancel. If the breakeven widens from 2.5% to 2.8%, the position gains about 30 basis points times the DV01. The reverse is a short breakeven.'},
 {k:'insight',t:'What moves breakevens',short:'Drivers',
  b:'Energy prices are the biggest short-term driver: oil spikes lift breakevens quickly. Inflation surprises and doubts about a central bank’s resolve matter too. Linkers also earn the month’s inflation on their principal, so when monthly inflation prints are high, holding them carries positively. <b>Inflation swaps</b> let investors trade the same exposure without holding bonds.'},
 {k:'risk',t:'The liquidity trap',short:'March 2020',m:{be:'≈ 0.5%'},
  b:'Inflation-linked bonds trade less than nominal ones. In the March 2020 dash for cash, investors sold whatever they could, and the US 10-year breakeven fell to around 0.5%: partly a genuine fall in expected inflation, partly forced selling. It rebounded within months. A breakeven is not a pure inflation forecast; it also prices liquidity.'}
]});

})();
