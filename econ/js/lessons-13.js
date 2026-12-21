/* 13 · Bonds & Rates Markets
   Duration & convexity, forward rates, term premium, steepeners & flatteners, real yields & breakevens, interest rate swaps.
   The curve is a Nelson–Siegel fit to mid-December 2026 US Treasury yields (2y ≈ 4.77%, 10y ≈ 4.89%, 30y ≈ 5.27%); see kit.js §9. */
(function(){const U=ML.U,E=ML.EC;
const C0=E.CURVE0,TS=[0.25,0.5,1,2,3,5,7,10,15,20,30];
const ax=(g,P,ys,fmt,xs,xf)=>ys.map(v=>g.T(P.x-6,P.sy(v)+3,fmt(v),{a:'end',cls:'m',size:9.5})).join('')+xs.map(x=>g.T(P.sx(x),P.y+P.h+14,xf(x),{a:'middle',cls:'m',size:9.5})).join('');
const curve=(p,f)=>U.range(60).map(i=>{const t=0.25+i*0.5;return [t,(f||E.ns)(t,p)]});
const shift=(p,d)=>Object.assign({},p,d);
const B10=E.bondStats(4.5,4.9,10),pct=v=>v.toFixed(2)+'%';
const priceAt=y=>E.bondStats(4.5,y,10).P;

/* ======================================================= 13.1 duration & convexity */
ML.add({id:'duration-convexity',title:'Duration & Convexity',min:12,lvl:'Intermediate',
sub:'Lesson 3.5 showed that bond prices fall when yields rise. Duration says by how much; convexity says why the answer is not a straight line. Together they explain how a “safe” bond portfolio sank Silicon Valley Bank.',
keys:'duration macaulay modified duration DV01 PV01 convexity price yield sensitivity interest rate risk bond math SVB',
learn:['Macaulay duration: the average time you wait for your money','Modified duration: % price change per 1% yield change','DV01: dollars per basis point','Convexity: why the price–yield curve bends','Why SVB’s bonds lost so much'],
cheat:['<b>Macaulay duration</b> = present-value-weighted average time of a bond’s cash flows (in years).','<b>Modified duration</b> = Macaulay ÷ (1 + yield). Price change ≈ −modified duration × change in yield.','<b>DV01</b> = money lost per 0.01% (1 basis point) rise in yield. Traders size positions in DV01.','Longer maturity and lower coupon → higher duration. A zero-coupon bond’s duration equals its maturity.','<b>Convexity</b>: the price–yield line curves. Prices rise more when yields fall than they drop when yields rise by the same amount.','Duration only works for small moves; for big moves add ½ × convexity × (Δy)².'],
met:[['dur','Modified duration','clock'],['dp','Price change','trend']],
hero:0,
draw(si,g){
  if(si===0){const P=g.plot({x:90,y:40,w:520,h:330,xr:[1,9],yr:[60,140],nx:8,ny:8,title:'10-year 4.5% bond: price vs yield'});
    const pts=U.range(81).map(i=>{const y=1+i*0.1;return [y,priceAt(y)]}),tan=[[1,B10.P*(1-B10.mod*(1-4.9)/100)],[9,B10.P*(1-B10.mod*(9-4.9)/100)]];
    let o=P.svg+P.line(pts,'blue',{w:3})+P.clip(P.line(tan,'orange',{w:2,cls:'dash'}))+P.pts([{x:4.9,y:B10.P,c:'blue'}],6);
    o+=g.T(P.sx(4.9)+10,P.sy(B10.P)-10,'today: 4.9% → '+B10.P.toFixed(1),{cls:'b'})+g.T(P.sx(1.4),P.sy(136),'— actual price (curved)',{cls:'b',c:'blue'})+g.T(P.sx(1.4),P.sy(130),'– – duration estimate (straight)',{cls:'b',c:'orange'});
    return o+ax(g,P,[60,80,100,120,140],v=>v,[1,3,5,7,9],x=>x+'%')+g.panel(630,90,'This bond',['coupon 4.5%, 10 years','Macaulay: '+B10.mac.toFixed(2)+' yrs','modified: '+B10.mod.toFixed(2),'DV01: $'+(B10.dv01*1e4).toFixed(0)+' per $1M','convexity: '+B10.cvx.toFixed(0)],'blue',{w:210});}
  if(si===1){const rows=[[2,4.77],[5,4.75],[10,4.88],[30,5.26]].map(([T,y])=>[T,E.bondStats(4.5,y,T)]),mx=17;
    let o=g.T(430,50,'Modified duration of a 4.5% Treasury, by maturity',{a:'middle',cls:'b',size:15});
    rows.forEach(([T,b],i)=>{const x=150+i*170,h=b.mod/mx*260;o+=g.R(x,340-h,90,h,{rx:6,fill:'var(--blue)',stroke:'var(--edge)',sw:1})+g.T(x+45,330-h,b.mod.toFixed(1),{a:'middle',cls:'b'})+g.T(x+45,362,T+'-year',{a:'middle',cls:'b'})+g.T(x+45,382,'−'+b.mod.toFixed(1)+'% per +1pt',{a:'middle',cls:'m'});});
    return o+g.L([[130,340],[800,340]],'ink');}
  if(si===2){const rows=[-2,-1,1,2].map(d=>{const act=(priceAt(4.9+d)/B10.P-1)*100,dur=-B10.mod*d,cx=dur+0.5*B10.cvx*d*d/100;return {c:[(d>0?'+':'')+d+' pt',(act>0?'+':'')+act.toFixed(2)+'%',(dur>0?'+':'')+dur.toFixed(2)+'%',(cx>0?'+':'')+cx.toFixed(2)+'%'],cc:[null,act>0?'green':'red',null,null]}});
    return g.table(120,70,[{t:'Yield change',w:150,a:'l'},{t:'Actual price change',w:190},{t:'Duration only',w:170},{t:'Duration + convexity',w:190}],rows,{rh:50})
      +g.panel(150,330,'Convexity is the bend',['falls in yield: gain more than duration says','rises in yield: lose less than duration says','bigger move → bigger gap'],'green',{w:540});}
  return g.table(110,60,[{t:'SVB, end of 2022',w:400,a:'l'},{t:'',w:200}],[{c:['Held-to-maturity securities (mostly mortgage bonds)','≈ $91 billion']},{c:['Bought when yields were near record lows (2020–21)','long duration']},{c:['Unrealised loss after rates jumped','≈ $15 billion'],cc:[null,'red']},{c:['Shareholders’ equity','≈ $16 billion'],top:1}],{rh:50})
    +g.panel(110,320,'Duration at work',['$91B × ~6 years duration × ~3 points rise ≈ $16B loss','the loss was almost the whole of SVB’s equity'],'red',{w:420})+g.panel(570,320,'Lesson',['“safe” bonds are not safe','from interest rate risk'],'yellow',{w:260});
},
steps:[
 {k:'setup',t:'How much does the price move?',short:'Duration',m:{dur:B10.mod.toFixed(2),dp:'≈ −'+B10.mod.toFixed(1)+'% per +1pt'},
  b:`A bond pays you a series of coupons and then its face value. <b>Macaulay duration</b> is the average time you wait for that money, weighting each payment by its present value. For a 10-year bond with a 4.5% coupon at a 4.9% yield it is about <b>${B10.mac.toFixed(1)} years</b>, less than 10 because the coupons arrive earlier. Divide by (1 + yield) and you get <b>modified duration</b>, about ${B10.mod.toFixed(1)}: if yields rise by 1 percentage point, the price falls by about ${B10.mod.toFixed(1)}%. The dashed line in the chart is that estimate.`,
  ch:['DV01: money lost per 1 basis point (0.01%) rise in yield']},
 {k:'math',t:'Longer bonds, bigger swings',short:'By maturity',
  b:'Duration grows with maturity: about 1.9 for a 2-year bond, 4.4 for 5 years, 7.9 for 10 years and about 15 for 30 years. So a 1-point rise in yields costs a 30-year bond roughly 15% of its value but a 2-year bond under 2%. Lower coupons also mean higher duration, because more of the money comes at the end. A <b>zero-coupon</b> bond’s duration is simply its maturity.'},
 {k:'technique',t:'Convexity: the bend',short:'Convexity',
  b:'The real price–yield line is curved, not straight. When yields fall, the price rises <i>more</i> than duration predicts; when yields rise, it falls <i>less</i>. That curvature is <b>convexity</b>, and it is good for the bond holder. For small moves duration is enough; for big moves you add ½ × convexity × (change in yield)². The table compares the actual price change with both estimates for ±1 and ±2 points.',
  ch:['Mortgage bonds can have negative convexity: when rates fall, homeowners refinance and the bond is repaid early']},
 {k:'insight',t:'Why it sank SVB',short:'SVB',
  b:'Silicon Valley Bank put deposits that flooded in during 2020–21 into long-dated Treasuries and mortgage bonds at very low yields. When the Fed raised rates by about 5 points in 2022–23 (lesson 7.9), duration did the rest: by the end of 2022 its held-to-maturity bonds showed about $15 billion of unrealised losses, close to all its equity. When depositors noticed, they ran (lesson 7.8). Credit risk was zero; interest rate risk was not.'}
]});

/* ======================================================= 13.2 forward rates */
const y1=E.ns(1),y2=E.ns(2),f11=E.fwdRate(1,2),f55=E.fwdRate(5,10);
ML.add({id:'forward-rates',title:'Forward Rates: What the Curve Implies',min:10,lvl:'Intermediate',
sub:'Today’s yield curve already contains a set of future interest rates. Forward rates pull them out, and markets watch them to read what investors expect the central bank to do.',
keys:'forward rate implied forward 1y1y 5y5y no arbitrage zero coupon spot rate expectations hypothesis yield curve',
learn:['Spot (zero) rates vs forward rates','The no-arbitrage idea','1y1y and 5y5y forwards','Forwards = expectations + term premium'],
cheat:['A <b>spot (zero) rate</b> is the yield for borrowing from today to a date. A <b>forward rate</b> is the rate, locked today, for borrowing between two future dates.','No arbitrage: (1 + y₂)² = (1 + y₁) × (1 + f₁,₂). Investing for 2 years must equal investing for 1 year and rolling at the forward.','<b>1y1y</b> = the 1-year rate one year from now. <b>5y5y</b> = the 5-year rate five years from now; central banks watch it as a long-run gauge.','Upward-sloping curve → forwards above spot rates. Inverted → forwards below.','Forwards are <i>not</i> pure forecasts: they include the term premium (lesson 13.3).'],
met:[['f','Forward rate','trend']],
hero:0,
draw(si,g){
  if(si===0){const P=g.plot({x:90,y:40,w:600,h:330,xr:[0,30],yr:[4.4,5.8],nx:6,ny:7,title:'Spot (zero) curve vs instantaneous forward curve, Dec 2026 (fit)'});
    let o=P.svg+P.line(curve(C0),'blue',{w:3})+P.line(curve(C0,E.nsFwd),'orange',{w:3,cls:'dash'});
    o+=g.T(P.sx(16),P.sy(5.1),'spot (zero) yields',{cls:'b',c:'blue'})+g.T(P.sx(14),P.sy(5.58),'forward rates',{cls:'b',c:'orange'});
    return o+ax(g,P,[4.4,4.6,4.8,5,5.2,5.4,5.6,5.8],v=>v.toFixed(1)+'%',[0,5,10,15,20,25,30],x=>x+'y');}
  if(si===1)return g.box(200,120,220,70,'Lock 2 years','blue',{hot:1,sub:pct(y2)+' a year'})+g.box(560,120,300,70,'1 year now, then roll','orange',{hot:1,sub:pct(y1)+' now, then f = ?'})
    +g.T(430,240,'(1 + '+pct(y2)+')²  =  (1 + '+pct(y1)+') × (1 + f)',{a:'middle',cls:'b',size:16})+g.T(430,280,'→  f (1y1y) = '+pct(f11),{a:'middle',cls:'b',size:18,c:'orange'})
    +g.panel(180,320,'Why must it hold?',['if f were higher, everyone would roll short;','if lower, everyone would lock 2 years;','trading pushes the two paths to equal'],'blue',{w:500});
  const rows=[['1y1y','1-yr rate in 1 yr',E.fwdRate(1,2)],['2y1y','1-yr rate in 2 yrs',E.fwdRate(2,3)],['5y5y','5-yr rate in 5 yrs',f55],['10y10y','10-yr rate in 10 yrs',E.fwdRate(10,20)]];
  return g.table(150,80,[{t:'Forward',w:120,a:'l'},{t:'Meaning',w:260,a:'l'},{t:'Implied (Dec 2026 fit)',w:200}],rows.map(r=>({c:[r[0],r[1],pct(r[2])]})),{rh:50})+g.panel(150,340,'5y5y',['formula: (10 × y₁₀ − 5 × y₅) ÷ 5 (approx.)','used by the Fed and ECB to read long-run','inflation and rate expectations'],'purple',{w:560});
},
steps:[
 {k:'setup',t:'The curve hides future rates',short:'Forwards',
  b:'Each point on the yield curve is a <b>spot</b> (zero-coupon) rate: what you earn from today to that date. Between any two points sits a <b>forward rate</b>: the rate you can lock in today for a loan that starts later. When the curve slopes up, forwards sit above the spot curve; where it dips, forwards dip below. In the December 2026 curve the small dip around 3–5 years shows up as lower forwards there.'},
 {k:'math',t:'No arbitrage',short:'The formula',m:{f:'1y1y '+pct(f11)},
  b:`Two ways to invest for two years must pay the same, or traders would exploit the gap. Lock in the 2-year rate (${pct(y2)}), or invest for 1 year at ${pct(y1)} and roll into a new 1-year bond next year. The rate that makes them equal is the <b>1-year forward rate, one year ahead</b> (“1y1y”): about <b>${pct(f11)}</b>. Below the 1-year rate, so the curve implies a slightly lower 1-year rate next year.`},
 {k:'insight',t:'Reading forwards',short:'5y5y',m:{f:'5y5y '+pct(f55)},
  b:`Markets quote forwards as “start × length”. The <b>5y5y</b> forward (the 5-year rate starting in 5 years, about ${pct(f55)} on this curve) strips out the next few years’ policy noise, so central banks use it as a gauge of long-run expectations. Careful: a forward is not a pure forecast. Long forwards also include the <b>term premium</b>, the extra yield investors want for locking money up (next lesson). When the 10-year yield moved in 2026, much of the change in 5y5y came from the term premium, not from expected policy rates.`}
]});

/* ======================================================= 13.3 term premium */
ML.add({id:'term-premium',title:'The Term Premium',min:10,lvl:'Intermediate',
sub:'A 10-year yield is the average short rate investors expect over ten years plus an extra reward for locking money up: the term premium. It cannot be seen, only estimated, and it explains why long yields sometimes rise when the Fed cuts.',
keys:'term premium ACM adrian crump moench kim wright expected short rate expectations hypothesis QE duration supply fiscal deficit 10-year treasury',
learn:['Yield = expected short rates + term premium','How it is estimated (ACM model)','What pushes it up or down','Why the Fed doesn’t fully control long yields'],
cheat:['10-year yield ≈ average expected policy rate over 10 years + <b>term premium</b>.','Term premium = compensation for the risk that rates don’t follow the expected path (inflation, supply, uncertainty).','It is <b>estimated</b> by models; the New York Fed’s ACM model is the most used.','ACM 10-year: averaged about 1.5 points historically, was below zero in most months of 2016–24, hit −1.65% on 9 Mar 2020, and reached 0.89% on 17 Aug 2026, its 2026 high.','Pushed down by QE and safe-haven demand; pushed up by heavy government borrowing and inflation uncertainty.'],
met:[['tp','10y term premium (ACM)','scale']],
hero:0,
draw(si,g){
  if(si===0){const parts=[['Expected average short rate','blue',4.1],['Term premium','orange',0.8]];let y=360,o=g.T(430,46,'Inside a 10-year yield (illustrative, late 2026)',{a:'middle',cls:'b',size:15});
    parts.forEach(([l,c,v])=>{const h=v*50;o+=g.R(330,y-h,200,h,{rx:6,fill:'var(--'+c+')',stroke:'var(--edge)',sw:1})+g.T(550,y-h/2+4,l+': ≈ '+v.toFixed(1)+'%',{cls:'b'});y-=h;});
    return o+g.T(430,y-10,'10-year yield ≈ 4.9%',{a:'middle',cls:'b',size:16})+g.panel(60,110,'Expected short rate',['where investors think','the Fed will set rates','over the next 10 years','(set by the Fed + guidance)'],'blue',{w:230})+g.panel(60,280,'Term premium',['extra pay for the risk','of being wrong','(set by the market)'],'orange',{w:230});}
  if(si===1)return g.table(110,70,[{t:'ACM 10-year term premium',w:420,a:'l'},{t:'Value',w:200}],[{c:['Long-run average (historical)','≈ +1.5 pts']},{c:['2016–2024','below zero in 89 of 99 months'],tone:'blue'},{c:['Record low: 9 March 2020 (COVID panic)','−1.65%'],cc:[null,'red']},{c:['2026 high: 17 August 2026','+0.89%'],cc:[null,'orange']}],{rh:50})
    +g.panel(110,320,'Estimated, not observed',['ACM (New York Fed), Kim–Wright (Fed Board), Christensen–Rudebusch (SF Fed)','different models give different levels, but usually move together'],'purple',{w:640});
  return [['Pushes it down','green',['QE: central bank buys long bonds (10.9)','safe-haven demand in a crisis','low, stable inflation']],['Pushes it up','red',['heavy government borrowing','more long-dated bond supply','inflation and policy uncertainty']]].map(([t,c,ls],i)=>g.box(250+i*360,110,300,56,t,c,{hot:1})+ls.map((l,j)=>g.T(250+i*360,170+j*24,l,{a:'middle',cls:'m'})).join('')).join('')
    +g.panel(150,290,'Sept–Dec 2024: the Fed cut, the 10-year rose',['Fed funds 5.33% → 4.33% (−1 pt)','10-year Treasury 3.63% → 4.79% (+1.16 pts)','much of the rise was term premium'],'yellow',{w:560});
},
steps:[
 {k:'setup',t:'Two parts of a long yield',short:'Decompose',m:{tp:'≈ 0.8%'},
  b:'If you lend for 10 years instead of rolling 3-month bills, you should earn at least the average short rate you expect over those 10 years. Investors usually demand a bit more, because they are stuck if rates or inflation turn out higher than expected. That extra is the <b>term premium</b>. So a long yield is expected short rates (driven by the central bank and its guidance) plus the term premium (set by the market). In late 2026 a 10-year near 4.9% splits roughly into about 4.1% of expected short rates and about 0.8% of term premium.'},
 {k:'history',t:'A number you have to estimate',short:'Estimates',m:{tp:'2026 high 0.89%'},
  b:'Nobody can observe expected short rates directly, so the term premium is estimated with models. The most quoted is the New York Fed’s <b>ACM</b> model (Adrian, Crump and Moench). It has averaged about 1.5 points over its history, but was below zero in most months from 2016 to 2024, when QE and low inflation made long bonds feel safe, and hit −1.65% on 9 March 2020. In 2026 it turned positive again, reaching 0.89% on 17 August.'},
 {k:'insight',t:'Why the Fed doesn’t control long rates',short:'Drivers',
  b:'QE pushes the term premium down by taking long bonds out of the market (lesson 10.9). Large deficits and more long-dated issuance push it up; the US Congressional Budget Office estimates that the projected rise in Treasury supply could add about half a point over ten years. That is why long yields can rise while the Fed cuts: between September and December 2024 the Fed cut by a full point while the 10-year yield rose by 1.16 points, and mortgage rates rose with it.'}
]});

/* ======================================================= 13.4 steepeners & flatteners */
const MOVES=[['Bull steepener','green',{b1:-1.4},'short yields fall most','Fed expected to cut'],['Bear steepener','red',{b0:6.05,b1:-1.15},'long yields rise most','inflation / deficit worries'],['Bull flattener','blue',{b0:5.05,b1:-0.15},'long yields fall most','growth worries, safe haven'],['Bear flattener','orange',{b1:0.1,b0:5.4},'short yields rise most','Fed hiking']];
ML.add({id:'steepeners-flatteners',title:'Curve Steepeners & Flatteners',min:11,lvl:'Intermediate',
sub:'The yield curve doesn’t just move up and down; it twists. Traders name the four twists by direction (bull = yields down, bear = yields up) and shape (steeper or flatter), and each one tells a story about the central bank and the economy.',
keys:'yield curve steepener flattener bull bear 2s10s 2s30s spread curve trade DV01 neutral twist',
learn:['Level, slope and curvature','The four twists: bull/bear × steepen/flatten','The 2s10s spread','How a DV01-neutral steepener trade works'],
cheat:['<b>Bull</b> = prices up, yields down. <b>Bear</b> = prices down, yields up.','<b>Steepener</b>: long minus short yield widens. <b>Flattener</b>: it narrows (and can invert).','Bull steepener: short yields fall most (cuts expected). Bear steepener: long yields rise most (inflation, deficits, term premium).','Bull flattener: long yields fall most (growth fears). Bear flattener: short yields rise most (Fed hiking).','<b>2s10s</b> = 10-year yield − 2-year yield. Dec 2026: about +12 bp, its narrowest in two years.','A curve trade is <b>DV01-neutral</b>: sized so a parallel move makes nothing; it profits only from the twist.'],
met:[['s','2s10s spread','scale']],
hero:0,
draw(si,g){
  if(si===0){const P=g.plot({x:90,y:40,w:600,h:330,xr:[0,30],yr:[4.4,5.6],nx:6,ny:6,title:'US Treasury curve, mid-December 2026 (fit to market yields)'});
    let o=P.svg+P.line(curve(C0),'blue',{w:3})+P.pts([[2,4.77],[10,4.89],[30,5.27]].map(([x,y])=>({x,y,c:'orange'})),6);
    o+=g.T(P.sx(2)+8,P.sy(4.77)+18,'2y 4.77%',{cls:'b'})+g.T(P.sx(10)+8,P.sy(4.89)+18,'10y 4.89%',{cls:'b'})+g.T(P.sx(30)-4,P.sy(5.27)-10,'30y 5.27%',{a:'end',cls:'b'});
    return o+ax(g,P,[4.4,4.6,4.8,5,5.2,5.4,5.6],v=>v.toFixed(1)+'%',[0,5,10,15,20,25,30],x=>x+'y')+g.panel(720,90,'Three moves',['level: all up/down','slope: long − short','curvature: the belly'],'blue',{w:160});}
  if(si===1)return MOVES.map(([t,c,d,a,b2],i)=>{const P=g.plot({x:70+(i%2)*420,y:30+Math.floor(i/2)*205,w:330,h:150,xr:[0,30],yr:[4.2,6.2],nx:3,ny:4,title:t});
      return P.svg+P.line(curve(C0),'gray',{w:2,cls:'dash'})+P.line(curve(shift(C0,d)),c,{w:3})+g.T(P.x+P.w-6,P.y+P.h-24,a,{a:'end',cls:'b',c,size:10.5})+g.T(P.x+P.w-6,P.y+P.h-8,b2,{a:'end',cls:'m',size:10});}).join('');
  if(si===2){const b2=E.bondStats(4.5,4.77,2),b10=E.bondStats(4.5,4.88,10),n2=10e6,n10=n2*b2.dv01/b10.dv01;
    return g.table(90,60,[{t:'2s10s steepener (DV01-neutral)',w:380,a:'l'},{t:'',w:300}],[{c:['Buy 2-year Treasuries','$10.0M  (DV01 ≈ $'+(b2.dv01*n2/100).toFixed(0)+' per bp)']},{c:['Sell 10-year Treasuries','$'+(n10/1e6).toFixed(1)+'M  (same DV01)']},{c:['All yields +0.50 pt (parallel)','P&L ≈ $0'],tone:'gray'},{c:['Curve steepens by 0.20 pt','P&L ≈ +$'+(20*b2.dv01*n2/100).toFixed(0)],cc:[null,'green']},{c:['Curve flattens by 0.20 pt','P&L ≈ −$'+(20*b2.dv01*n2/100).toFixed(0)],cc:[null,'red']}],{rh:44})
      +g.panel(90,350,'Why size by DV01?',['the 10-year moves ~4× more in price per bp than the 2-year,','so you need ~¼ the notional to balance it'],'blue',{w:520});}
  return g.table(100,70,[{t:'Shape of the curve',w:240,a:'l'},{t:'What it usually signals',w:420,a:'l'}],[{c:['Steep (long ≫ short)','recovery ahead, cuts priced, or a high term premium'],tone:'green'},{c:['Flat','late cycle, Fed tightening, uncertainty']},{c:['Inverted (short > long)','markets expect cuts; often before recessions (3.6)'],tone:'red'},{c:['Dec 2026: 2s10s ≈ +12 bp','narrowest in two years']}],{rh:52})
    +g.panel(100,330,'Read it with the other lessons',['is the move from expected policy rates (forwards, 13.2)','or from the term premium (13.3)? Same slope, different story.'],'purple',{w:580});
},
steps:[
 {k:'setup',t:'Level, slope and curvature',short:'The curve',m:{s:'≈ +12 bp'},
  b:'Most yield-curve moves are a mix of three things: the whole curve shifting up or down (<b>level</b>), the gap between long and short yields changing (<b>slope</b>), and the middle bending relative to the ends (<b>curvature</b>). The slope is usually summarised by the <b>2s10s</b> spread: the 10-year yield minus the 2-year. On 14 December 2026 the 10-year was about 4.89% and the 2-year about 4.77%: a 2s10s of roughly +12 basis points, the narrowest in two years.'},
 {k:'technique',t:'The four twists',short:'Bull/bear',
  b:'Traders name twists by direction and shape. In a <b>bull steepener</b> short yields fall most: the market expects rate cuts. In a <b>bear steepener</b> long yields rise most: inflation, deficits or a rising term premium. In a <b>bull flattener</b> long yields fall most: growth fears and a rush to safety. In a <b>bear flattener</b> short yields rise most: the central bank is hiking. The grey dashed line in each panel is the December 2026 curve.'},
 {k:'math',t:'Trading the twist',short:'The trade',
  b:'A <b>steepener</b> trade buys the short end and sells the long end; a flattener does the opposite. It is sized to be <b>DV01-neutral</b>: because a 10-year bond’s price moves about four times as much per basis point as a 2-year’s, you sell about a quarter as much 10-year as you buy 2-year. Then a parallel move makes roughly nothing, and the position gains or loses only if the gap between the two yields changes. Try it in the Lab (“Yield curve”).'},
 {k:'insight',t:'What the shape says',short:'Signals',
  b:'A steep curve usually means recovery or expected cuts; a flat or inverted curve means tight policy and, historically, a recession often within one to two years (lesson 3.6). But the same slope can come from different places. Check whether the move is in expected policy rates (forward rates, lesson 13.2) or in the term premium (lesson 13.3) before reading it as a forecast.'}
]});

/* ======================================================= 13.5 real yields & breakevens */
ML.add({id:'real-yields',title:'Real Yields & Breakeven Inflation',min:11,lvl:'Intermediate',
sub:'Inflation-linked bonds (TIPS in the US) pay a yield on top of inflation. Comparing them with ordinary bonds shows the market’s inflation expectation, the breakeven, and the real yield that actually drives borrowing, investment and asset prices.',
keys:'real yield TIPS inflation-indexed inflation linked breakeven inflation fisher equation inflation risk premium liquidity premium DFII10 T10YIE',
learn:['Nominal yield = real yield + breakeven inflation','How a TIPS bond works','What the breakeven really measures','Why real yields matter'],
cheat:['<b>Fisher</b>: nominal yield ≈ real yield + expected inflation.','<b>TIPS</b>: principal rises with CPI; the fixed coupon is paid on the adjusted principal, so the yield is a <b>real</b> yield.','<b>Breakeven</b> = nominal yield − TIPS yield of the same maturity. If inflation averages more than this, TIPS win.','Breakeven ≠ pure forecast: it also contains an inflation risk premium (up) and a TIPS liquidity premium (down).','1 Dec 2026: 10y nominal 5.06%, 10y TIPS 2.88%, breakeven 2.18%. Real yields are near 18-year highs.'],
met:[['r','10y real yield','scale'],['be','10y breakeven','trend']],
hero:0,
draw(si,g){
  if(si===0){const parts=[['Real yield (TIPS)','blue',2.88],['Breakeven inflation','orange',2.18]];let y=370,o=g.T(430,46,'US 10-year Treasury, 1 December 2026',{a:'middle',cls:'b',size:15});
    parts.forEach(([l,c,v])=>{const h=v*58;o+=g.R(330,y-h,200,h,{rx:6,fill:'var(--'+c+')',stroke:'var(--edge)',sw:1})+g.T(550,y-h/2+4,l+': '+v.toFixed(2)+'%',{cls:'b'});y-=h;});
    return o+g.T(430,y-10,'Nominal 10-year yield: 5.06%',{a:'middle',cls:'b',size:16})+g.panel(60,150,'Fisher equation',['nominal ≈ real','       + expected inflation'],'purple',{w:230});}
  if(si===1){const rows=[[0,'1,000.00','20.00'],[1,'1,030.00','20.60'],[2,'1,060.90','21.22'],[3,'1,092.73','21.85']];
    return g.table(130,60,[{t:'Year',w:90},{t:'CPI so far',w:140},{t:'Principal ($)',w:170},{t:'Coupon at 2% ($)',w:180}],rows.map(([y,p,c],i)=>({c:[y,i?'+'+(Math.pow(1.03,i)*100-100).toFixed(1)+'%':'—',p,i?c:'—']})),{rh:48})
      +g.panel(130,320,'TIPS mechanics (3% inflation a year)',['principal is indexed to CPI, coupon rate stays 2%','at maturity you get the inflated principal (never below the original)'],'blue',{w:580});}
  if(si===2)return g.box(430,90,380,60,'Breakeven = nominal − real','orange',{hot:1,fs:16})
    +g.panel(90,190,'Adds to breakeven',['inflation risk premium:','extra pay for inflation uncertainty','in the nominal bond'],'red',{w:300})+g.panel(470,190,'Subtracts from breakeven',['TIPS liquidity premium:','TIPS trade less, so they yield more','(spikes in crises, e.g. 2008, 2020)'],'blue',{w:320})
    +g.panel(160,330,'So:',['breakeven ≈ expected inflation + risk premium − liquidity premium','Dec 2026: 10y breakeven ≈ 2.1%, close to the Fed’s 2% goal'],'purple',{w:540});
  return g.table(100,70,[{t:'Why real yields matter',w:660,a:'l'}],[{c:['Borrowers and investors care about the rate after inflation']},{c:['High real yields: tighter money, pressure on stocks, gold and housing'],tone:'red'},{c:['US 10y real yield ≈ 2.9% in Dec 2026, near an 18-year high'],tone:'orange'},{c:['Indonesia 2027 budget: 10y SBN 6.9%, inflation 2.5% → real ≈ 4.4% (rough)'],tone:'blue'}],{rh:52})
    +g.panel(100,330,'Same idea as lesson 4.2',['the real interest rate is what bites;','nominal rates only tell half the story'],'green',{w:420});
},
steps:[
 {k:'setup',t:'Nominal = real + inflation',short:'Fisher',m:{r:'2.88% (1 Dec)',be:'2.18% (1 Dec)'},
  b:'An ordinary (nominal) bond’s yield has to cover two things: a <b>real</b> return and expected <b>inflation</b>. That is the Fisher equation. The US Treasury also sells inflation-protected bonds (<b>TIPS</b>), whose yield is a real yield. On 1 December 2026 the 10-year Treasury yielded 5.06% and the 10-year TIPS 2.88%. The gap, <b>2.18%</b>, is the 10-year <b>breakeven inflation rate</b>.'},
 {k:'technique',t:'How TIPS work',short:'TIPS',
  b:'A TIPS bond’s principal is adjusted by the consumer price index (CPI). The coupon rate is fixed, but it is paid on the adjusted principal, so payments grow with inflation. In the table, a $1,000 TIPS with a 2% coupon and 3% inflation a year has a principal of about $1,093 after three years, and the coupon has grown from $20 to about $21.85. At maturity you get the adjusted principal back, never less than the original $1,000.'},
 {k:'math',t:'What breakeven really measures',short:'Breakeven',m:{be:'≈ 2.1% (Dec 11)'},
  b:'If inflation over the next 10 years averages exactly the breakeven, the nominal bond and the TIPS earn about the same. So the breakeven is often called the market’s inflation expectation. Two things blur it: nominal bonds carry an <b>inflation risk premium</b> (pushes breakeven up) and TIPS trade less, so they carry a <b>liquidity premium</b> (pushes it down, sharply in crises). In mid-December 2026 the 10-year breakeven was about 2.1%, close to the Fed’s 2% target.'},
 {k:'insight',t:'Why real yields matter',short:'Real yields',m:{r:'≈ 2.9% (Dec 17)'},
  b:'What bites for a firm deciding to invest, a family buying a house, or an investor choosing between bonds, stocks and gold is the <b>real</b> rate. In late 2026 US real yields climbed to their highest in about 18 years (10-year TIPS around 2.9%), while breakevens stayed near 2.1%: the rise in yields came from real rates and the term premium, not from inflation fears. For a rough Indonesian comparison, the 2027 budget assumes a 6.9% 10-year SBN yield and 2.5% inflation: a real yield of about 4.4%.'}
]});

/* ======================================================= 13.6 interest rate swaps */
const SW=[2,5,10,30].map(T=>[T,E.swapRate(T)]);
ML.add({id:'rate-swaps',title:'Interest Rate Swaps',min:12,lvl:'Intermediate',
sub:'The biggest derivatives market in the world. Two parties swap a fixed interest rate for a floating one on a notional amount. Banks, companies and governments use swaps to change their interest rate risk without buying or selling a single bond.',
keys:'interest rate swap IRS fixed floating SOFR LIBOR notional par swap rate swap spread hedging duration asset liability management OIS',
learn:['How a fixed-for-floating swap works','How the swap rate is set from the curve','Who uses swaps and why','Swap spreads'],
cheat:['A <b>swap</b>: one side pays a fixed rate, the other pays a floating rate (in the US, <b>SOFR</b>; LIBOR was retired in 2023) on the same <b>notional</b>. Only the net difference is paid.','The <b>par swap rate</b> is the fixed rate that makes the swap worth zero today: (1 − DF(T)) ÷ Σ DF(t).','Paying fixed = like being short a bond (gains when rates rise). Receiving fixed = like owning a bond.','Banks with fixed-rate loans and floating-rate deposits pay fixed to hedge; companies swap floating loans into fixed.','<b>Swap spread</b> = swap rate − Treasury yield. Long-dated US swap spreads have been negative since around 2008.'],
met:[['sw','10y swap rate','dollar']],
hero:0,
draw(si,g){
  if(si===0)return g.box(200,170,220,80,'Bank A','blue',{hot:1,sub:'pays fixed'})+g.box(660,170,220,80,'Bank B','orange',{hot:1,sub:'pays floating (SOFR)'})
    +g.A(310,150,550,150,{c:'blue',l:'fixed '+pct(SW[2][1])+' × $100M',ly:-10})+g.A(550,195,310,195,{c:'orange',l:'SOFR × $100M',ly:22})
    +g.panel(150,300,'Only the difference moves',['if SOFR = 5.20% and fixed = '+pct(SW[2][1])+':','B pays A (5.20 − '+SW[2][1].toFixed(2)+')% × $100M = $'+((5.2-+SW[2][1].toFixed(2))*1e6).toLocaleString('en-US',{maximumFractionDigits:0})+' for the year','the $100M notional itself never changes hands'],'green',{w:560});
  if(si===1){const P=g.plot({x:80,y:40,w:500,h:320,xr:[0,30],yr:[4.4,5.6],nx:6,ny:6,title:'Par swap rates priced off the Dec 2026 curve (no spread)'});
    let o=P.svg+P.line(curve(C0),'blue',{w:2,cls:'dash'})+P.pts(SW.map(([x,y])=>({x,y,c:'orange'})),6);
    SW.forEach(([T,r],i)=>o+=g.T(P.sx(T)+(T===30?-8:8),P.sy(r)+(i%2?22:-10),T+'y '+pct(r),{a:T===30?'end':'start',cls:'b',c:'orange'}));
    return o+ax(g,P,[4.4,4.6,4.8,5,5.2,5.4,5.6],v=>v.toFixed(1)+'%',[0,10,20,30],x=>x+'y')+g.panel(610,90,'Par swap rate',['the fixed rate that makes','PV(fixed) = PV(floating)','= (1 − DF(T)) ÷ ΣDF(t)','DF = discount factor'],'orange',{w:210});}
  if(si===2)return g.table(80,60,[{t:'User',w:220,a:'l'},{t:'Problem',w:280,a:'l'},{t:'Swap',w:200,a:'l'}],[{c:['Bank','fixed-rate mortgages, floating-rate deposits','pay fixed'],tone:'blue'},{c:['Company','floating-rate bank loan','pay fixed → known cost']},{c:['Pension / insurer','long promises to pay','receive fixed → add duration'],tone:'green'},{c:['Government debt office','wants to change debt profile','either side']},{c:['Trader / hedge fund','view on rates or the curve','either side'],tone:'orange'}],{rh:48})
    +g.panel(80,340,'Duration without buying bonds',['receiving fixed on $100M 10-yr ≈ owning $100M of 10-yr bonds (no cash needed up front)'],'purple',{w:640});
  return g.table(120,70,[{t:'Swap spread = swap rate − Treasury yield',w:620,a:'l'}],[{c:['Used to be positive: banks (LIBOR) were riskier than the US government']},{c:['Since ~2008 the 30-year US swap spread has been negative'],tone:'red'},{c:['Why: banks’ capital rules make holding Treasuries costly; heavy Treasury supply']},{c:['Watched as a gauge of balance-sheet stress and Treasury supply'],tone:'blue'}],{rh:52})
    +g.panel(120,330,'SVB again',['SVB had hedged very little of its bond portfolio with swaps;','paying fixed would have offset much of the loss when rates rose'],'yellow',{w:560});
},
steps:[
 {k:'setup',t:'Swapping fixed for floating',short:'The deal',m:{sw:pct(SW[2][1])},
  b:`In an interest rate swap, one side agrees to pay a <b>fixed</b> rate and the other a <b>floating</b> rate, both on the same <b>notional</b> amount, say $100 million for 10 years. In US dollars the floating rate is now <b>SOFR</b>, the overnight rate on Treasury-backed repo (LIBOR was retired in 2023). The notional never changes hands; each period only the difference is paid. If SOFR is above the fixed rate, the fixed payer receives money; if below, it pays.`},
 {k:'math',t:'Pricing off the curve',short:'Swap rate',
  b:`At the start a swap is worth zero to both sides. The fixed rate that achieves this is the <b>par swap rate</b>, worked out from discount factors along the yield curve: (1 − DF(T)) divided by the sum of the yearly discount factors. On the December 2026 curve that gives about ${SW.map(([T,r])=>T+'-year '+pct(r)).join(', ')} (before the swap spread). Once rates move, the swap gains or loses value like a bond: paying fixed acts like being short a bond, receiving fixed like owning one.`},
 {k:'technique',t:'Who uses swaps',short:'Uses',
  b:'Swaps change interest rate risk without moving cash into bonds. A bank with fixed-rate mortgages funded by floating-rate deposits can <b>pay fixed</b> so that a rate rise doesn’t squeeze it. A company with a floating bank loan swaps into a fixed cost. A pension fund with promises decades away <b>receives fixed</b> to add duration. With hundreds of trillions of dollars of notional, it is the largest derivatives market in the world.'},
 {k:'insight',t:'Swap spreads',short:'Spreads',
  b:'The <b>swap spread</b> is the swap rate minus the Treasury yield of the same maturity. It used to be positive because banks were riskier borrowers than the US government. Since around 2008 the 30-year spread has been negative: tighter capital rules make it costly for banks to hold Treasuries, and heavy Treasury issuance pushes their yields up relative to swaps. It is watched as a sign of strain in bank balance sheets and in the Treasury market.'}
]});

/* ======================================================= 13.7 putting it together */
ML.add({id:'rates-together',title:'Putting It Together: Reading the Rates Market',min:9,lvl:'Intermediate',
sub:'One table to read any day’s rates news: what a surprise does to the curve, forwards, term premium, real yields, breakevens and swaps, and a December 2026 snapshot to practise on.',
keys:'rates market dashboard yield curve forwards term premium real yields breakevens swaps scenario fed hike inflation surprise fiscal recession',
learn:['How common shocks move each piece','A December 2026 snapshot','Questions to ask about any bond-market move'],
cheat:['Fed hawkish surprise → front end up, bear flattener, real yields up, breakevens flat or down.','Inflation surprise → breakevens up, front end up; curve can bear-steepen if long-run inflation doubts grow.','Fiscal worries → term premium up, bear steepener, swap spreads more negative.','Recession scare → bull steepener (cuts priced) or bull flattener (flight to safety), breakevens down.','Always ask: expected policy or term premium? Real or inflation?'],
met:[['x','Snapshot','scale']],
hero:0,
draw(si,g){
  if(si===0)return g.table(40,50,[{t:'Shock',w:150,a:'l'},{t:'Curve',w:150,a:'l'},{t:'Forwards',w:110,a:'l'},{t:'Term prem.',w:100,a:'l'},{t:'Real yield',w:100,a:'l'},{t:'Breakeven',w:100,a:'l'},{t:'Swap spread',w:110,a:'l'}],[
    {c:['Fed hawkish surprise','bear flattener','front ↑','~','↑','~ / ↓','~']},
    {c:['Inflation surprise','up, can steepen','↑','↑','~','↑','~'],tone:'orange'},
    {c:['Fiscal / deficit worry','bear steepener','long ↑','↑↑','↑','~','↓ (more −)'],tone:'red'},
    {c:['Recession scare','bull steepener','↓','↓ (haven)','↓','↓','~'],tone:'blue'},
    {c:['QE announced','bull flattener','long ↓','↓↓','↓','↑','~'],tone:'green'}],{rh:48})+g.T(430,385,'↑ up · ↓ down · ~ little change (typical, not guaranteed)',{a:'middle',cls:'m'});
  if(si===1)return g.table(110,50,[{t:'US snapshot, December 2026',w:360,a:'l'},{t:'Level',w:150},{t:'Lesson',w:120}],[{c:['2-year Treasury (14 Dec)','4.77%','3.5']},{c:['10-year Treasury (14 Dec)','4.89%','3.5']},{c:['2s10s spread','≈ +12 bp','13.4']},{c:['10-year TIPS real yield (17 Dec)','2.86%','13.5'],tone:'blue'},{c:['10-year breakeven (11 Dec)','2.09%','13.5'],tone:'orange'},{c:['10-year term premium (ACM, 2026 high, 17 Aug)','0.89%','13.3']},{c:['5y5y forward (curve fit)',pct(E.fwdRate(5,10)),'13.2']}],{rh:44});
  return g.panel(130,70,'Five questions for any bond headline',['1. Which end moved: short (policy) or long (term premium, inflation)?','2. Real yield or breakeven: is it growth/policy or inflation?','3. Did forwards move, or only today’s rates?','4. Steepener or flattener, bull or bear?','5. Who is hurt: long-duration holders (banks, insurers) or borrowers?'],'blue',{w:600})+g.panel(130,300,'Try it',['Lab → Yield curve: pick a scenario and watch','forwards, prices and a steepener trade respond'],'green',{w:420});
},
steps:[
 {k:'recap',t:'One shock, many moves',short:'Cheat table',
  b:'Every piece in this module moves when news hits, but in recognisable patterns. A hawkish Fed surprise lifts short yields most (a bear flattener) and raises real yields. An inflation surprise lifts breakevens. Worries about government deficits lift the term premium and the long end (a bear steepener). A recession scare pulls yields down, usually most at the short end as cuts get priced. QE pushes long yields and the term premium down. These are typical patterns, not laws.'},
 {k:'insight',t:'A December 2026 snapshot',short:'Snapshot',m:{x:'2s10s ≈ +12 bp'},
  b:'In mid-December 2026 the US curve was nearly flat between 2 and 10 years (about 4.77% and 4.89%), real yields were near 18-year highs (10-year TIPS about 2.86%), breakevens were about 2.1%, and the ACM term premium had been positive all year, peaking at 0.89% in August. Read with this module: long yields are high mainly because real rates and the term premium are high, not because markets expect inflation to run away.'},
 {k:'recap',t:'Questions to ask',short:'Checklist',
  b:'For any bond-market headline ask: which end of the curve moved; was it real yields or breakevens; did forward rates move; is it a steepener or flattener, bull or bear; and who holds the duration that just gained or lost value. Then open the Lab’s “Yield curve” tab and recreate the move.'}
]});
})();
