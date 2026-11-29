/* 02 · Options & Volatility */
(function(){const U=ML.U,E=ML.MK,F=E.F;
const S0=40,R=.04,V=.30,T30=30/365;
const payPlot=(g,o)=>{const P=g.plot(Object.assign({x:80,y:50,w:640,h:330,xr:[20,60],yr:[-10,15],nx:8,ny:5,xl:'KOPI price at expiry ($)'},o));return P};
const zero=(P)=>P.line([[P.xr[0],0],[P.xr[1],0]],'gray',{cls:'dash thin'});

/* ======================================================= calls & puts */
const CP=+E.bs(S0,40,T30,R,V,'call').toFixed(2),PP=+E.bs(S0,40,T30,R,V,'put').toFixed(2);
ML.add({id:'calls-puts',title:'Calls and Puts',min:10,lvl:'Beginner',
sub:'The right, but not the obligation, to buy or sell at a fixed price. Small premium, lopsided payoff.',
keys:'call option put option strike price expiration premium right not obligation payoff break even moneyness ITM OTM ATM intrinsic time value',
learn:['What a call and a put give you','Payoff at expiry and break-even','The four basic positions','Moneyness, intrinsic value and time value'],
cheat:['<b>Call</b>: right to <b>buy</b> the underlying at the strike K until expiry. <b>Put</b>: right to <b>sell</b> at K.','The buyer pays a <b>premium</b>; one listed contract usually covers 100 shares.','Long call payoff at expiry = max(S − K, 0) − premium; break-even K + premium. Long put = max(K − S, 0) − premium.','<b>Intrinsic value</b> = what it is worth if exercised now; <b>time value</b> = premium − intrinsic, which decays to zero by expiry.'],
met:[['opt','Option','doc'],['prem','Premium','dollar'],['be','Break-even','target']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.panel(70,60,'KOPI 40 Call, 30 days',['the RIGHT to buy 100 KOPI','at $40 per share','any time until expiry',`premium: $${CP.toFixed(2)} × 100 = $${(CP*100).toFixed(0)}`],'green',{w:330}));
    s.push(g.panel(460,60,'KOPI 40 Put, 30 days',['the RIGHT to sell 100 KOPI','at $40 per share','any time until expiry',`premium: $${PP.toFixed(2)} × 100 = $${(PP*100).toFixed(0)}`],'red',{w:330}));
    s.push(g.box(235,320,260,70,'Buyer: pays premium','blue',{sub:'has a right, not a duty'}),g.box(625,320,260,70,'Seller (writer): gets premium','orange',{sub:'must deliver if exercised'}));
    s.push(g.A(370,320,490,320,{c:'edge',l:'premium',lt:'yellow',ly:-14}));
  }else if(si===1||si===2){
    const c=si===1;const P=payPlot(g,{title:c?'Long 40 call: profit per share at expiry':'Long 40 put: profit per share at expiry'});
    const pr=c?CP:PP,legs=[{t:c?'call':'put',K:40,q:1,prem:pr}];const be=c?40+pr:40-pr;
    s.push(P.svg,zero(P),P.fn(x=>E.payoff(legs,x),c?'green':'red',{w:3,n:200}),g.yt(P,[-10,-5,0,5,10,15],v=>(v>0?'+':'')+v),g.xt(P,[20,30,40,50,60],v=>'$'+v));
    s.push(g.C(P.sx(be),P.sy(0),6,'yellow',{cls:'big'}),g.pill(P.sx(be),P.sy(0)+22,'break-even $'+be.toFixed(2),'yellow'),g.pill(P.sx(c?26:54),P.sy(-pr)-16,'max loss = premium $'+pr.toFixed(2),'red'));
    s.push(g.pill(P.sx(c?54:26),P.sy(c?11:11),c?'upside unlimited':'max gain $'+(40-pr).toFixed(2)+' (at $0)','green'));
  }else if(si===3){
    const sp=[[{t:'call',K:40,q:1,prem:CP},'Long call','green','bullish, capped loss'],[{t:'call',K:40,q:-1,prem:CP},'Short call','red','bearish/neutral, unlimited loss'],[{t:'put',K:40,q:1,prem:PP},'Long put','blue','bearish, capped loss'],[{t:'put',K:40,q:-1,prem:PP},'Short put','orange','bullish/neutral, big loss if crash']];
    sp.forEach(([l,t,c,sub],i)=>{const P=g.plot({x:70+(i%2)*400,y:40+Math.floor(i/2)*220,w:330,h:150,xr:[25,55],yr:[-16,16],nx:6,ny:4,title:t});
      s.push(P.svg,zero(P),P.fn(x=>E.payoff([l],x),c,{w:2.8,n:150}),g.T(P.x+P.w/2,P.y+P.h+16,sub,{a:'middle',cls:'m'}))});
  }else{
    const P=payPlot(g,{yr:[0,15],ny:3,title:'Value of the 40 call: today (30 days) vs at expiry'});
    s.push(P.svg,P.fn(x=>Math.max(0,x-40),'gray',{w:2,cls:'dash'}),P.fn(x=>E.bs(x,40,T30,R,V),'green',{w:3}),g.yt(P,[0,5,10,15],v=>'$'+v),g.xt(P,[20,30,40,50,60],v=>'$'+v));
    s.push(g.band(P,20,40,'red','OTM: all time value'),g.band(P,40,60,'green','ITM: intrinsic + time',{op:.4}));
    const tv=E.bs(40,40,T30,R,V);s.push(g.A(P.sx(40),P.sy(0)-2,P.sx(40),P.sy(tv)+4,{c:'purple'}),g.pill(P.sx(40)+70,P.sy(tv/2),'ATM: $'+tv.toFixed(2)+' time value','purple'));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A right, not an obligation',short:'The contract',m:{opt:'KOPI 40C / 40P',prem:`$${CP} / $${PP}`},
  b:`A <b>call</b> lets you buy KOPI at the <b>strike</b> price, $40, any time in the next 30 days. A <b>put</b> lets you sell at $40. The buyer pays the seller (the “writer”) a <b>premium</b> today. One listed contract covers 100 shares, so the 40 call costs about $${(CP*100).toFixed(0)}.`},
 {k:'math',t:'The call payoff',short:'Call payoff',m:{be:`$${(40+CP).toFixed(2)}`},
  b:'At expiry the call is worth max(S − 40, 0). Subtract the premium you paid and you get the hockey stick: you can only lose the premium, but every dollar KOPI rises above the <b>break-even</b> is profit. That asymmetry is why options are used for leverage.'},
 {k:'math',t:'The put payoff',short:'Put payoff',m:{opt:'KOPI 40P',be:`$${(40-PP).toFixed(2)}`},
  b:'The put is the mirror image: worth max(40 − S, 0). It profits when KOPI falls below 40 − premium. Owning a put is like owning insurance on the stock (lesson 2.6).'},
 {k:'insight',t:'Four basic positions',short:'Four positions',
  b:'Every option trade is built from four shapes. Buyers (long) pay a small premium for a big potential payoff. Sellers (short) collect the premium but take on the open-ended risk on the other side. Every long option has a short option on the other side of the trade.',
  ch:['+ Long options: limited loss, leveraged upside','! Short options: steady income, rare large losses']},
 {k:'technique',t:'Intrinsic value and time value',short:'Moneyness',
  b:'Before expiry an option is worth more than its payoff line. <b>Intrinsic value</b> is what you would get by exercising now (zero for out-of-the-money options). The rest is <b>time value</b>: the chance KOPI moves your way before expiry. Time value is largest at-the-money and melts to zero by expiry (theta, next lesson).'}
]});

/* ======================================================= greeks */
const G0=E.greeks(S0,40,T30,R,V);
ML.add({id:'greeks',title:'The Greeks',min:12,lvl:'Intermediate',
sub:'Four sensitivities that tell you how an option’s price moves when the stock, time and volatility change.',
keys:'greeks delta gamma theta vega option sensitivity hedge ratio time decay black scholes',
learn:['Delta: sensitivity to the stock price','Gamma: how fast delta changes','Theta: time decay','Vega: sensitivity to implied volatility','Reading a Greeks table'],
cheat:['<b>Delta (Δ)</b>: change in option price per $1 move in the stock. Calls 0→1, puts −1→0; ATM ≈ 0.5. Also the hedge ratio.','<b>Gamma (Γ)</b>: change in delta per $1 move. Highest at-the-money and near expiry.','<b>Theta (Θ)</b>: value lost per day as time passes (negative for long options), accelerating into expiry.','<b>Vega (ν)</b>: change in price per 1-point (1%) change in implied volatility. Largest for ATM, longer-dated options.'],
met:[['d','Delta','trend'],['gm','Gamma','repeat'],['th','Theta','clock'],['vg','Vega','bolt']],
hero:0,
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[25,55],yr:[0,16],nx:6,ny:4,xl:'KOPI price ($)',title:'40 call value today vs stock price; delta = slope'});
    s.push(P.svg,P.fn(x=>Math.max(0,x-40),'gray',{w:1.6,cls:'dash'}),P.fn(x=>E.bs(x,40,T30,R,V),'green',{w:3}),g.yt(P,[0,4,8,12,16],v=>'$'+v),g.xt(P,[25,30,35,40,45,50,55],v=>'$'+v));
    [[35,'blue'],[40,'orange'],[45,'purple']].forEach(([x,c])=>{const d=E.greeks(x,40,T30,R,V).delta,y=E.bs(x,40,T30,R,V);s.push(P.line([[x-3,y-3*d],[x+3,y+3*d]],c,{w:2.2}),g.C(P.sx(x),P.sy(y),5,c),g.pill(P.sx(x),P.sy(y)-22,'Δ '+d.toFixed(2),c))});
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[25,55],yr:[0,1],nx:6,ny:4,xl:'KOPI price ($)',title:'Delta of the 40 call: 60 days, 30 days, 3 days to expiry'});
    s.push(P.svg,g.lines(P,[60,30,3].map((d,i)=>({pts:U.range(121).map(k=>{const x=25+k*.25;return [x,E.greeks(x,40,d/365,R,V).delta]}),c:['blue','orange','red'][i],l:d+'d',ly:-16+i*14}))),g.yt(P,[0,.25,.5,.75,1],v=>v.toFixed(2)),g.xt(P,[25,30,35,40,45,50,55],v=>'$'+v));
    s.push(g.panel(110,80,'Gamma = steepness',['steepest at the strike','gets steeper near expiry','→ delta can jump 0 → 1'],'yellow',{w:240}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[60,0],yr:[0,4],nx:6,ny:4,xl:'days to expiry',title:'ATM 40 call value as time passes (stock stays at $40)'});
    const pts=U.range(121).map(k=>{const d=60-k*.5;return [d,E.bs(40,40,Math.max(d,0)/365,R,V)]});
    s.push(P.svg,P.line(pts,'red',{w:3}),g.yt(P,[0,1,2,3,4],v=>'$'+v),g.xt(P,[60,50,40,30,20,10,0],v=>v+'d'));
    [30,7,1].forEach(d=>{const th=E.greeks(40,40,d/365,R,V).theta;s.push(g.pill(P.sx(d),P.sy(E.bs(40,40,d/365,R,V))-20,`${d}d: Θ ${th.toFixed(3)}/day`,'red'))});
  }else if(si===3){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.1,.8],yr:[0,7],nx:7,ny:7,xl:'implied volatility',title:'Value of the 40 call vs implied vol (30d and 90d)'});
    s.push(P.svg,g.lines(P,[{pts:U.range(71).map(k=>{const v=.1+k*.01;return [v,E.bs(40,40,T30,R,v)]}),c:'purple',l:'30d'},{pts:U.range(71).map(k=>{const v=.1+k*.01;return [v,E.bs(40,40,90/365,R,v)]}),c:'blue',l:'90d'}]),g.yt(P,[0,2,4,6],v=>'$'+v),g.xt(P,[.1,.2,.3,.4,.5,.6,.7,.8],v=>(v*100).toFixed(0)+'%'));
    s.push(g.pill(P.sx(.3),P.sy(E.bs(40,40,T30,R,.3))+22,'vega '+G0.vega.toFixed(3)+' per vol point','purple'));
  }else{
    const rows=[[30,'OTM'],[35,'OTM'],[40,'ATM'],[45,'ITM'],[50,'ITM']].map(([S,m])=>{const gk=E.greeks(S,40,T30,R,V);return {c:['$'+S,m,'$'+E.bs(S,40,T30,R,V).toFixed(2),gk.delta.toFixed(2),gk.gamma.toFixed(3),gk.theta.toFixed(3),gk.vega.toFixed(3)],hi:S===40}});
    s.push(g.table(60,60,[{t:'KOPI',w:80,a:'l'},{t:'',w:60,a:'l'},{t:'40C value',w:110},{t:'Delta',w:100},{t:'Gamma',w:100},{t:'Theta/day',w:120},{t:'Vega',w:100}],rows,{rh:36}));
    s.push(g.panel(60,320,'Long option',['+Δ (call) or −Δ (put)','+Γ  +ν  −Θ: pay time for convexity'],'green',{w:350}),g.panel(450,320,'Short option',['−Γ  −ν  +Θ: earn time,','take the risk of big moves'],'red',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Delta: the stock sensitivity',short:'Delta',m:{d:G0.delta.toFixed(2)},
  b:`<b>Delta</b> is the slope of the option’s value against the stock. The at-the-money KOPI 40 call has delta ≈ ${G0.delta.toFixed(2)}: if KOPI rises $1, the call gains about ${G0.delta.toFixed(2)}. Deep in-the-money calls behave like the stock (Δ → 1), far out-of-the-money ones barely move (Δ → 0). It is also the <b>hedge ratio</b>: a dealer short one call buys about ${Math.round(G0.delta*100)} shares to stay neutral.`},
 {k:'insight',t:'Gamma: how fast delta changes',short:'Gamma',m:{gm:G0.gamma.toFixed(3)},
  b:'<b>Gamma</b> is the curvature: how much delta changes for a $1 move. It is biggest at the strike, and it explodes as expiry approaches: with 3 days left, delta snaps from near 0 to near 1 across a few dollars. High gamma means hedges must be adjusted constantly (lessons 2.4 and 2.5).'},
 {k:'tradeoff',t:'Theta: the cost of waiting',short:'Theta',m:{th:G0.theta.toFixed(3)+'/day'},
  b:'If KOPI goes nowhere, the call loses value every day: that is <b>theta</b>. Decay is slow with months left and brutal in the final week, because the chance of a big move shrinks fastest then. Buyers pay theta; sellers collect it.'},
 {k:'technique',t:'Vega: the volatility sensitivity',short:'Vega',m:{vg:G0.vega.toFixed(3)},
  b:'Option prices also depend on how much the market <i>expects</i> KOPI to move. <b>Vega</b> is the change in price for a 1-point change in implied volatility (next lesson). Longer-dated options have more vega: there is more time for volatility to matter.'},
 {k:'recap',t:'Reading a Greeks table',short:'Table',
  b:'Traders see options through this table. Long options are long gamma and vega and pay theta: they want big moves. Short options are the reverse: they earn theta and lose on big moves. Every option strategy is a choice about which Greeks you want.'}
]});

/* ======================================================= implied volatility */
const MKT=1.60,IVK=E.iv(MKT,S0,40,T30,R);
ML.add({id:'implied-vol',title:'Implied Volatility',min:10,lvl:'Intermediate',
sub:'Run the pricing model backwards from the market price and you get the market’s forecast of how much the stock will move.',
keys:'implied volatility IV realized volatility historical volatility expected move IV crush earnings VIX black scholes',
learn:['Volatility is the one unknown input','Solving for implied vol','IV vs realized vol and the earnings crush','Turning IV into an expected move'],
cheat:['Option models need S, K, T, r and <b>volatility</b>. Only volatility is unobservable.','<b>Implied volatility</b> = the volatility that makes the model price equal the market price.','Higher IV → higher premiums. IV usually rises before events (earnings) and collapses after (“IV crush”).','1-σ expected move ≈ S × IV × √(T in years). The VIX is the 30-day implied vol of the S&P 500.'],
met:[['px','Market price','dollar'],['iv','Implied vol','bolt'],['mv','Expected move','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    [['Stock price','$40','blue'],['Strike','$40','blue'],['Time','30 days','blue'],['Rate','4%','blue'],['Volatility','?','red']].forEach(([l,v,c],i)=>s.push(g.box(110,70+i*72,170,56,l,c,{hot:c==='red',sub:v})));
    s.push(g.A(200,215,330,215,{c:'edge'}),g.box(430,215,180,80,'Black-Scholes','purple',{hot:1}),g.A(525,215,620,215,{c:'edge'}),g.box(720,215,170,70,'Option price','green',{sub:'model output'}));
    s.push(g.panel(330,330,'Flip it around',['the market already shows a price','→ solve for the volatility'],'yellow',{w:300}));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.1,.6],yr:[0,4],nx:5,ny:4,xl:'volatility input',title:'Model price of the 40 call vs volatility'});
    s.push(P.svg,P.fn(v=>E.bs(40,40,T30,R,v),'purple',{w:3}),P.line([[.1,MKT],[.6,MKT]],'green',{cls:'dash',w:2}),P.line([[IVK,0],[IVK,MKT]],'red',{cls:'dash',w:2}),g.yt(P,[0,1,2,3,4],v=>'$'+v),g.xt(P,[.1,.2,.3,.4,.5,.6],v=>(v*100).toFixed(0)+'%'));
    s.push(g.pill(P.sx(.15),P.sy(MKT)-14,'market price $'+MKT.toFixed(2),'green'),g.C(P.sx(IVK),P.sy(MKT),7,'red',{cls:'big'}),g.pill(P.sx(IVK)+10,P.sy(0)-16,'IV = '+F.p(IVK,1),'red'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,40],yr:[.1,.8],nx:8,ny:7,xl:'trading days',title:'KOPI 30-day implied vol vs realized vol around earnings (day 20)'});
    const ivp=U.range(41).map(d=>[d,d<20?.3+.35*Math.pow(d/20,3):.3+.05*Math.exp(-(d-20)/2)]),rv=U.range(41).map(d=>[d,.26+(d>=20&&d<26?.18*Math.exp(-(d-20)/3):0)+.02*Math.sin(d)]);
    s.push(P.svg,g.band(P,19.5,20.5,'yellow','earnings'),g.lines(P,[{pts:ivp,c:'purple',l:'implied'},{pts:rv,c:'blue',l:'realized',ly:12}]),g.yt(P,[.2,.4,.6,.8],v=>(v*100).toFixed(0)+'%'));
    s.push(g.pill(P.sx(24),P.sy(.62),'IV crush after the news','red'));
  }else{
    const mv=40*IVK*Math.sqrt(T30);const P=g.plot({x:80,y:60,w:680,h:300,xr:[28,52],yr:[0,1.05],nx:6,ny:1,grid:false,xl:'KOPI in 30 days ($)',title:'What the option market implies for KOPI in 30 days'});
    s.push(P.svg,g.band(P,40-mv,40+mv,'purple','≈68% inside ±1σ'),P.fn(x=>Math.exp(-Math.pow((x-40)/mv,2)/2),'purple',{w:3}),g.xt(P,[28,32,36,40,44,48,52],v=>'$'+v));
    s.push(g.pill(P.sx(40-mv),P.sy(.62),'$'+(40-mv).toFixed(2),'purple'),g.pill(P.sx(40+mv),P.sy(.62),'$'+(40+mv).toFixed(2),'purple'));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'One input nobody can see',short:'The unknown',
  b:'The Black-Scholes model prices an option from five things you can look up (stock price, strike, time, interest rate) and one you can’t: how much the stock will <b>move</b> before expiry. Everyone disagrees about that.'},
 {k:'technique',t:'Solve it backwards',short:'Solve',m:{px:'$'+MKT.toFixed(2),iv:F.p(IVK,1)},
  b:`The market shows the 40 call trading at $${MKT.toFixed(2)}. Find the volatility that makes the model spit out exactly that price: <b>${F.p(IVK,1)}</b>. That is the <b>implied volatility</b>. Traders quote options in IV rather than dollars because it is comparable across strikes, expiries and stocks.`},
 {k:'insight',t:'Implied vs realized, and the crush',short:'IV crush',
  b:'IV is a forecast; <b>realized</b> volatility is what actually happens. Before KOPI’s earnings, IV climbs because everyone wants protection from the jump. After the number is out, uncertainty vanishes and IV collapses overnight: the <b>IV crush</b>. Option buyers can be right on direction and still lose.',
  ch:['! Implied usually trades a bit above realized: sellers earn a volatility risk premium']},
 {k:'math',t:'From IV to an expected move',short:'Expected move',m:{mv:'±$'+(40*IVK*Math.sqrt(T30)).toFixed(2)},
  b:`A one-standard-deviation move ≈ price × IV × √(years). For 30 days: 40 × ${F.p(IVK,1)} × √(30/365) ≈ <b>±$${(40*IVK*Math.sqrt(T30)).toFixed(2)}</b>. The market is pricing roughly a two-in-three chance KOPI ends inside that range. The VIX applies the same idea to the S&P 500.`}
]});

/* ======================================================= 0DTE */
ML.add({id:'zero-dte',title:'Zero-DTE Options',min:9,lvl:'Advanced',
sub:'Options that expire the same day they trade: extreme gamma, extreme theta, and a big share of index option volume.',
keys:'0DTE zero days to expiration same day options gamma scalping intraday hedging SPX daily expiries',
learn:['What 0DTE means','Gamma explodes on the last day','Leverage on a small move','Why they are risky and how they move markets'],
cheat:['<b>0DTE</b> = zero days to expiration: the option expires at today’s close.','Almost all remaining value is time value, which decays to zero within hours (huge theta).','Gamma is extreme near the strike: tiny moves swing the option from worthless to in-the-money.','Used for cheap directional bets, intraday hedging and <b>gamma scalping</b>; dealer hedging of 0DTE flow can amplify intraday moves.'],
met:[['dte','Time left','clock'],['lev','Leverage','bolt']],
draw(si,g){
  const s=[];const H=h=>h/(24*365);
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[6.5,0],yr:[0,.4],nx:13,ny:4,xl:'hours to the close',title:'ATM KOPI 40 call on its last day (stock stays at $40)'});
    s.push(P.svg,P.fn(h=>E.bs(40,40,H(h),R,V),'red',{w:3,from:6.5,to:0,n:160}),g.yt(P,[0,.1,.2,.3,.4],v=>'$'+v.toFixed(2)),g.xt(P,[6.5,5,4,3,2,1,0],v=>v+'h'));
    s.push(g.pill(P.sx(6.5)+60,P.sy(E.bs(40,40,H(6.5),R,V))-16,'open: $'+E.bs(40,40,H(6.5),R,V).toFixed(2),'red'),g.pill(P.sx(1),P.sy(E.bs(40,40,H(1),R,V))-16,'1h left: $'+E.bs(40,40,H(1),R,V).toFixed(2),'red'));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[38,42],yr:[0,1],nx:8,ny:4,xl:'KOPI price ($)',title:'Delta of the 40 call: 30 days vs 1 day vs 1 hour left'});
    s.push(P.svg,g.lines(P,[[T30,'30d','blue',-16],[1/365,'1d','orange',-2],[H(1),'1h','red',12]].map(([T,l,c,ly])=>({ly,pts:U.range(81).map(k=>{const x=38+k*.05;return [x,E.greeks(x,40,T,R,V).delta]}),c,l}))),g.yt(P,[0,.5,1],v=>v.toFixed(1)),g.xt(P,[38,39,40,41,42],v=>'$'+v));
  }else if(si===2){
    const T1=H(5),mv=40*1.005;const o30=E.bs(40,40,T30,R,V),n30=E.bs(mv,40,T30-H(1),R,V),o0=E.bs(40,40.5,T1,R,V),n0=E.bs(mv,40.5,T1-H(1),R,V);
    s.push(g.T(430,40,'KOPI rises 0.5% in the next hour. What happens to each position?',{a:'middle',cls:'b'}));
    s.push(g.bars(150,80,520,280,[.005,n30/o30-1,n0/o0-1],{labels:['KOPI stock','30-day 40 call','0DTE 40.5 call'],c:['blue','purple','red'],fmt:v=>F.pp(v,1),gap:60}));
    s.push(g.panel(560,90,'Same idea, other way',['if KOPI drifts down 0.3%','the 0DTE call loses most','of its value by lunch'],'red',{w:250}));
  }else{
    s.push(g.panel(70,60,'Why traders use them',['cheap, precise bets on today’s move','hedge an event (CPI, Fed) for a day','gamma scalping: buy 0DTE, trade','  the stock against it as it wiggles'],'green',{w:360}));
    s.push(g.panel(460,60,'Why it is risky',['most expire worthless','theta can take half the value','  in a couple of quiet hours','sellers face sudden large losses'],'red',{w:340}));
    s.push(g.box(430,330,520,80,'Dealer hedging of 0DTE flow','purple',{hot:1,sub:'short gamma dealers buy rallies and sell dips → intraday moves amplified'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Expires today',short:'Last day',m:{dte:'6.5 hours'},
  b:'A <b>0DTE</b> option has zero days to expiration: it dies at today’s close. With no tomorrow left, its value is pure time value that drains away hour by hour: an at-the-money KOPI call worth about 34¢ at the open is worth a few cents an hour before the close if the stock does not move.',
  n:['Market opens: some time value left','Each hour removes a chunk','At the close: worth only its intrinsic value']},
 {k:'insight',t:'Gamma goes vertical',short:'Gamma',
  b:'With an hour left, delta is a cliff: a few cents below the strike the call is almost worthless, a few cents above it behaves like the stock. That is extreme <b>gamma</b>. Small moves produce huge percentage swings in the option.'},
 {k:'math',t:'Leverage on a small move',short:'Leverage',m:{lev:'huge'},
  b:'A 0.5% rise in KOPI barely moves the stock position and lifts a 30-day call by a few percent, but a slightly out-of-the-money 0DTE call can double or triple. The same leverage works in reverse: a quiet morning can wipe it out.'},
 {k:'tradeoff',t:'Uses and risks',short:'Risks',
  b:'0DTE contracts are now a large share of index-option volume. They are useful for hedging single-day events and for gamma scalping, but most retail buyers lose to theta. Because dealers hedge this flow intraday, heavy 0DTE positioning can amplify or dampen moves into the close.'}
]});

/* ======================================================= gamma squeeze */
const SQ=E.squeeze(),SQ0=E.squeeze({hedge:false});
ML.add({id:'gamma-squeeze',title:'The Gamma Squeeze',min:10,lvl:'Advanced',
sub:'When dealers who sold calls must buy stock to hedge, and their buying pushes the price into even more hedging.',
keys:'gamma squeeze delta hedging dealer short gamma call buying GameStop feedback loop market maker hedging',
learn:['Who is on the other side of call buying','Delta hedging as price rises','The feedback loop','How it ends'],
cheat:['Dealers who <b>sell</b> calls are short gamma; they hedge by holding delta × contracts × 100 shares.','As the stock rises, call deltas rise, so dealers must <b>buy more shares</b>.','That buying lifts the price, raising deltas again: a self-reinforcing loop (a <b>gamma squeeze</b>).','Ends when call buying stops, options expire, or dealers have fully hedged; then the hedge buying reverses.'],
met:[['px','KOPI','trend'],['hedge','Dealer hedge','layers']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.actor(130,200,'Retail traders','green',{sub:'buy 15,000 calls'}),g.box(430,200,220,80,'Option dealers','purple',{hot:1,sub:'SELL those calls → short gamma'}),g.box(740,200,170,70,'KOPI shares','blue',{sub:'the hedge'}));
    s.push(g.A(170,200,315,200,{c:'green',l:'buy calls',lt:'green',ly:-14}),g.A(545,200,650,200,{c:'purple',l:'buy shares',lt:'purple',ly:-14}));
    s.push(g.table(170,300,[{t:'Open interest (calls)',w:240,a:'l'},{t:'contracts',w:120}],[{c:['strike 25','4,000']},{c:['strike 30','6,000']},{c:['strike 35','5,000']}],{rh:26}));
  }else if(si===1){
    const rows=[20,25,30,35].map(S=>{const H=[[25,4000],[30,6000],[35,5000]].reduce((a,[K,n])=>a+n*100*E.greeks(S,K,30/365,.04,.9).delta,0);return {c:['$'+S,F.n(H),F.n(H/15000/100*100,0)+'%'],hi:S===30}});
    s.push(g.table(120,70,[{t:'KOPI price',w:160,a:'l'},{t:'Shares dealers must hold',w:260},{t:'avg delta',w:140}],rows,{rh:40}));
    s.push(g.panel(120,310,'Every +$5',['dealers must buy hundreds of thousands','more shares, at higher prices'],'purple',{w:380}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,20],yr:[15,50],nx:10,ny:7,xl:'trading days',title:'Same steady call buying: with and without dealer hedging feedback'});
    s.push(P.svg,g.lines(P,[{pts:SQ0.map(x=>[x.d,x.S]),c:'gray',l:'no hedging',dash:1,ly:12},{pts:SQ.map(x=>[x.d,x.S]),c:'red',l:'hedging loop'}]),g.yt(P,[15,25,35,45],v=>'$'+v));
    [25,30,35].forEach(K=>s.push(P.line([[0,K],[20,K]],'purple',{cls:'dot thin'}),g.T(P.x+6,P.sy(K)-4,'strike '+K,{cls:'m',size:9.5})));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,34],yr:[15,50],nx:17,ny:7,xl:'trading days',title:'After expiry the hedges unwind'});
    const pts=SQ.map(x=>[x.d,x.S]);let p=SQ[SQ.length-1].S;for(let d=21;d<=34;d++){p*=d<23?.995:d<28?.93:.99;pts.push([d,p])}
    s.push(P.svg,g.band(P,20,22,'yellow','expiry'),P.line(pts,'red',{w:2.8}),g.yt(P,[15,25,35,45],v=>'$'+v));
    s.push(g.panel(470,90,'Hedge in reverse',['options expire or are sold','dealers no longer need shares','they sell → price falls fast'],'red',{w:260}));
  }
  return s.join('');
},
anim(si,t,g){if(si!==0)return '';const k=(t*.6)%1;return g.dot(170,200,315,200,k,'green')+g.dot(545,200,650,200,(k+.4)%1,'purple')},
steps:[
 {k:'setup',t:'Someone sells the calls',short:'Setup',m:{px:'$20'},
  b:'Retail traders pile into short-dated KOPI calls at strikes 25, 30 and 35, all well above today’s $20. Option dealers sell them those calls. The dealers do not want to bet on KOPI, so they <b>delta hedge</b>: buy enough shares to offset the calls’ delta.'},
 {k:'math',t:'Hedges grow as price rises',short:'Hedge maths',m:{hedge:'rising'},
  b:'With volatile, short-dated calls, delta rises fast as KOPI approaches each strike (gamma). At $20 the dealers need a modest hedge; by $30 they need many times more. Each move up forces them to <b>buy more stock</b>, regardless of price.'},
 {k:'insight',t:'The feedback loop',short:'Squeeze',m:{px:'$20 → $'+SQ[SQ.length-1].S.toFixed(0)},
  b:'Steady call buying alone would drift KOPI up a little (grey line). But dealer buying pushes the price up, which raises delta, which forces more buying: a <b>gamma squeeze</b>. The move accelerates as the price crosses each strike. This mechanism was a big part of GameStop’s January 2021 spike, alongside a short squeeze.',
  n:['Calls bought, dealers short gamma','Price up → delta up','Dealers buy shares to re-hedge','Their buying lifts the price again']},
 {k:'tradeoff',t:'And then it reverses',short:'Unwind',
  b:'The loop only runs while new calls are bought and old ones stay open. At expiry, or when the buying stops, dealers no longer need their shares and sell them. Squeezes tend to end as violently as they start.'}
]});

/* ======================================================= covered call & protective put */
const CC=+E.bs(40,45,T30,R,V).toFixed(2),PPu=+E.bs(40,36,T30,R,V,'put').toFixed(2),CC2=+E.bs(40,44,T30,R,V).toFixed(2);
ML.add({id:'covered-call',title:'Covered Calls & Protective Puts',min:10,lvl:'Beginner',
sub:'Two foundational ways to reshape a stock position: sell away the upside for income, or buy insurance on the downside.',
keys:'covered call protective put collar income strategy hedging insurance married put buy write',
learn:['Covered call: income for capped upside','Outcomes table','Protective put: a floor for a premium','The collar: both at once'],
cheat:['<b>Covered call</b> = long stock + short call. Collects premium; upside capped at the strike.','<b>Protective put</b> = long stock + long put. Pays premium; losses floored at the strike.','<b>Collar</b> = long stock + long put + short call; the call premium pays for the put.','All three reshape the same stock payoff: you trade away one tail to change the other.'],
met:[['pos','Position','layers'],['prem','Premium','dollar']],
draw(si,g){
  const s=[];const stock={t:'stock',K:40,q:1};
  const pl=(legs,c,l,title)=>{const P=payPlot(g,{yr:[-15,15],ny:6,title});s.push(P.svg,zero(P),P.fn(x=>x-40,'gray',{w:1.8,cls:'dash'}),P.fn(x=>E.payoff(legs,x),c,{w:3,n:200}),g.yt(P,[-15,-10,-5,0,5,10,15],v=>(v>0?'+':'')+v),g.xt(P,[20,30,40,50,60],v=>'$'+v),g.T(P.sx(57),P.sy(15)-6,'stock alone',{a:'end',cls:'m'}));return P};
  if(si===0){const P=pl([stock,{t:'call',K:45,q:-1,prem:CC}],'green','','Covered call: long KOPI @40 + short 45 call');s.push(g.pill(P.sx(52),P.sy(5+CC)-16,'capped at +$'+(5+CC).toFixed(2),'green'),g.pill(P.sx(26),P.sy(-14+CC)+20,'premium cushions the fall by $'+CC.toFixed(2),'yellow'))}
  else if(si===1){
    s.push(g.table(110,70,[{t:'KOPI at expiry',w:170,a:'l'},{t:'Stock alone',w:160},{t:'Covered call',w:160},{t:'Better?',w:120}],[30,38,40,45,55].map(S=>{const a=S-40,b=E.payoff([stock,{t:'call',K:45,q:-1,prem:CC}],S);return {c:['$'+S,F.s(a),F.s(b),b>a?'covered':'stock'],cc:[null,null,null,b>a?'green':'red']}}),{rh:40}));
    s.push(g.panel(110,330,'Rule of thumb',['wins in flat or slightly up markets','loses the big rally above 45'],'yellow',{w:330}));
  }
  else if(si===2){const P=pl([stock,{t:'put',K:36,q:1,prem:PPu}],'blue','','Protective put: long KOPI @40 + long 36 put');s.push(g.pill(P.sx(26),P.sy(-4-PPu)+20,'floor: −$'+(4+PPu).toFixed(2),'blue'),g.pill(P.sx(52),P.sy(12-PPu)-14,'upside kept, minus $'+PPu.toFixed(2),'green'))}
  else{const net=PPu-CC2;const P=pl([stock,{t:'put',K:36,q:1,prem:PPu},{t:'call',K:44,q:-1,prem:CC2}],'purple','','Collar: long KOPI + long 36 put + short 44 call');s.push(g.pill(P.sx(26),P.sy(-4-net)+20,'floor −$'+(4+net).toFixed(2),'purple'),g.pill(P.sx(52),P.sy(4-net)-16,'cap +$'+(4-net).toFixed(2),'purple'),g.panel(150,70,'Near zero cost',[`put costs $${PPu.toFixed(2)}`,`call pays $${CC2.toFixed(2)}`,`net ${net>=0?'cost':'credit'} $${Math.abs(net).toFixed(2)}`],'yellow',{w:220}))}
  return s.join('');
},
steps:[
 {k:'technique',t:'Covered call: rent out your upside',short:'Covered call',m:{pos:'+100 KOPI, −1 45C',prem:'+$'+CC.toFixed(2)},
  b:`Sari owns 100 KOPI at $40. She sells one 45-strike call for $${CC.toFixed(2)} a share. If KOPI stays below 45 she keeps the premium as income; if it rallies past 45 her shares get called away at 45. She has swapped the far upside for cash today.`},
 {k:'tradeoff',t:'When it helps and when it hurts',short:'Outcomes',
  b:'In flat, slightly rising or gently falling markets, the covered call beats holding the stock. In a big rally it badly lags, and in a crash the small premium barely helps. It is an income strategy, not protection.'},
 {k:'technique',t:'Protective put: buy insurance',short:'Protective put',m:{pos:'+100 KOPI, +1 36P',prem:'−$'+PPu.toFixed(2)},
  b:`Worried about earnings, Sari instead buys a 36-strike put for $${PPu.toFixed(2)}. Whatever happens, she can sell at 36, so her worst case is a loss of $4 plus the premium. She keeps all the upside above 40 + premium. Like any insurance, the premium is lost if nothing bad happens.`},
 {k:'insight',t:'The collar',short:'Collar',m:{pos:'+stock +36P −44C'},
  b:'Do both: buy the 36 put and pay for it by selling a 44 call. The result is a <b>collar</b>: losses floored, gains capped, at roughly zero cost. Executives with concentrated stock positions use collars to protect their wealth without selling.'}
]});

/* ======================================================= volatility surface */
const KS=[.8,.85,.9,.95,1,1.05,1.1,1.15,1.2],TS=[[7/365,'1w'],[30/365,'1m'],[90/365,'3m'],[180/365,'6m'],[1,'1y']];
ML.add({id:'vol-surface',title:'The Volatility Surface',min:10,lvl:'Advanced',
sub:'Implied vol is not one number: it varies by strike (skew) and by expiry (term structure), forming a surface.',
keys:'volatility surface volatility smile skew term structure implied volatility strike expiry put skew crash risk',
learn:['The smile and the skew across strikes','Term structure across expiries','The full surface','Why the skew exists'],
cheat:['If Black-Scholes were exactly right, IV would be the same for every strike and expiry. It isn’t.','<b>Skew/smile</b>: IV across strikes for one expiry. Equities: low-strike puts have higher IV (put skew).','<b>Term structure</b>: ATM IV across expiries; usually upward-sloping in calm times, inverted in stress.','The <b>surface</b> combines both and is what dealers actually use to price and risk-manage options.'],
met:[['atm','ATM 1m IV','bolt'],['sk','90% put IV','alert']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[.8,1.2],yr:[.2,.6],nx:8,ny:4,xl:'strike ÷ spot (moneyness)',title:'KOPI 1-month implied vol by strike'});
    s.push(P.svg,P.fn(k=>E.smile(k,30/365),'purple',{w:3}),P.line([[.8,.3],[1.2,.3]],'gray',{cls:'dash thin'}),g.yt(P,[.2,.3,.4,.5,.6],v=>(v*100).toFixed(0)+'%'),g.xt(P,[.8,.9,1,1.1,1.2],v=>'$'+(v*40).toFixed(0)));
    s.push(g.pill(P.sx(.85),P.sy(E.smile(.85,30/365))-16,'OTM puts: expensive','red'),g.pill(P.sx(1.12),P.sy(.3)+20,'flat line = textbook Black-Scholes','gray'));
  }else if(si===1){
    const calm=t=>.24+.06*(1-Math.exp(-t*3)),stress=t=>.55-.2*(1-Math.exp(-t*3));
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,1],yr:[.2,.6],nx:4,ny:4,xl:'time to expiry (years)',title:'ATM implied vol by expiry: term structure'});
    s.push(P.svg,g.lines(P,[{pts:U.range(51).map(k=>[k/50,calm(Math.max(k/50,.02))]),c:'green',l:'calm: upward'},{pts:U.range(51).map(k=>[k/50,stress(Math.max(k/50,.02))]),c:'red',l:'stress: inverted'}]),g.yt(P,[.2,.3,.4,.5,.6],v=>(v*100).toFixed(0)+'%'),g.xt(P,[0,.25,.5,.75,1],v=>v===0?'0':v*12+'m'));
  }else if(si===2){
    const M=TS.map(([T])=>KS.map(k=>E.smile(k,T)));
    s.push(g.T(430,40,'The surface: implied vol for every strike × expiry',{a:'middle',cls:'b'}));
    s.push(g.heat(170,80,M,{cs:60,c:'purple',min:.2,max:.65,fmt:v=>Math.round(v*100)+'%',rows:TS.map(t=>t[1]),cols:KS.map(k=>'$'+(k*40).toFixed(0)),hi:[1,4]}));
    s.push(g.T(170+4.5*60,400,'strike →',{a:'middle',cls:'m'}),g.T(140,240,'expiry ↓',{a:'end',cls:'m'}));
  }else{
    s.push(g.panel(70,70,'Why low strikes cost more',['crashes are faster than rallies','investors buy puts as insurance','dealers who sell them demand more','since 1987, the skew never went away'],'red',{w:360}));
    s.push(g.panel(470,70,'Why short expiries swing more',['near-term IV reacts to news','long-dated IV mean-reverts','events (earnings) bump one expiry'],'blue',{w:330}));
    s.push(g.box(430,340,520,70,'Dealers price every option off the surface','purple',{hot:1,sub:'and hedge their exposure to its level, slope and curvature'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The skew',short:'Skew',m:{atm:F.p(E.smile(1,30/365),0),sk:F.p(E.smile(.9,30/365),0)},
  b:'Compute implied vol for every 1-month KOPI strike and plot it. Instead of a flat line, you get a <b>skew</b>: out-of-the-money puts (low strikes) carry much higher IV than calls. For some assets (FX, commodities) both wings are raised, a <b>smile</b>.'},
 {k:'insight',t:'Term structure',short:'Term',
  b:'Now hold the strike at-the-money and vary the expiry. In calm markets longer expiries have higher IV (more can happen). In a panic it flips: near-term IV spikes far above long-term IV, an <b>inverted</b> term structure. Traders read this as a stress signal.'},
 {k:'technique',t:'Put them together',short:'Surface',
  b:'Strikes across, expiries down: the <b>volatility surface</b>. Every cell is the IV the market implies for that option. Short-dated puts are the hottest corner; long-dated, at-the-money options the coolest. This grid, not a single number, is what option desks live in.'},
 {k:'insight',t:'Why the shape exists',short:'Why',
  b:'Stocks tend to fall faster than they rise, and investors pay up for crash protection, so low-strike puts are bid. The skew became permanent after the 1987 crash. The surface is the market’s map of fear across prices and time.'}
]});

})();
