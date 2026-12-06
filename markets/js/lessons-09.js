/* 09 · Risk, Portfolio & Quant Strategies */
(function(){const U=ML.U,E=ML.MK,F=E.F;
/* daily returns: market and KOPI (beta 1.3) */
const RET=(()=>{const r=U.rng(101);return U.range(250).map(()=>{const m=U.gauss(r)*.01+.0003;return {m,k:1.3*m+U.gauss(r)*.012}})})();
const BETA=(()=>{const mm=RET.reduce((a,x)=>a+x.m,0)/RET.length,mk=RET.reduce((a,x)=>a+x.k,0)/RET.length;let c=0,v=0;RET.forEach(x=>{c+=(x.m-mm)*(x.k-mk);v+=(x.m-mm)**2});return c/v})();

/* ======================================================= beta & hedging */
ML.add({id:'beta-hedging',title:'Beta, Correlation & Hedging',min:10,lvl:'Intermediate',
sub:'How much of a stock’s move is just the market, and how to strip it out with an index short.',
keys:'beta correlation systematic risk idiosyncratic risk market neutral hedge ratio index futures CAPM diversification',
learn:['Beta: sensitivity to the market','Systematic vs idiosyncratic risk','Hedging out the market','Diversification and correlation'],
cheat:['<b>Beta</b> = cov(stock, market) ÷ var(market): the slope of the stock’s returns against the market’s.','Risk splits into <b>systematic</b> (market, can’t diversify away) and <b>idiosyncratic</b> (company-specific, diversifies away).','Hedge: short beta × position value of the index (e.g. via futures) to become market-neutral.','Portfolio volatility falls as you add assets with low correlation; correlations tend to rise in crises.'],
met:[['b','Beta','scale'],['h','Hedge','lock']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-.03,.03],yr:[-.07,.07],nx:6,ny:7,xl:'market daily return',title:'KOPI vs the NUSA100 index: 250 trading days'});
    s.push(P.svg,P.clip(P.pts(RET.map(x=>({x:x.m,y:x.k,c:'blue'})),3)),P.line([[-.03,-.03*BETA],[.03,.03*BETA]],'red',{w:2.8}),g.yt(P,[-.06,-.03,0,.03,.06],v=>F.p(v,0)),g.xt(P,[-.03,0,.03],v=>F.p(v,0)),g.pill(P.sx(.018),P.sy(.018*BETA)-22,'slope β = '+BETA.toFixed(2),'red'));
  }else if(si===1){
    const tv=Math.sqrt(BETA*BETA*1e-4+1.44e-4),sy=BETA*.01,id=.012;
    s.push(g.T(430,40,'KOPI daily risk (variance) split into two parts',{a:'middle',cls:'b'}),g.stack(330,70,200,320,[['Market (systematic)',sy*sy,'blue'],['Company-specific',id*id,'orange']],{fmt:v=>F.p(v/(tv*tv),0),labels:false}));
    s.push(g.panel(590,250,'Systematic',['moves with everything','cannot diversify away'],'blue',{w:220}),g.panel(590,90,'Idiosyncratic',['news about KOPI only','averages out across many stocks'],'orange',{w:220}),g.panel(60,150,'KOPI',['daily vol '+F.p(tv,1)],'gray',{w:200}));
  }else if(si===2){
    s.push(g.table(110,70,[{t:'Ombak: long $10M KOPI, β = '+BETA.toFixed(2),w:360,a:'l'},{t:'',w:170}],[{c:['market exposure (β × $10M)',F.d(BETA*1e7,0)]},{c:['short NUSA100 futures for','−'+F.d(BETA*1e7,0)],b:1,tone:'yellow'},{c:['market falls 5%: KOPI leg','≈ '+F.sd(-.05*BETA*1e7,0)]},{c:['futures leg','≈ '+F.sd(.05*BETA*1e7,0)]},{c:['what is left','only KOPI-specific moves'],b:1,tone:'green'}],{rh:40}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[1,30],yr:[0,.4],nx:6,ny:4,xl:'number of stocks (equal weight)',title:'Portfolio volatility vs number of holdings'});
    const vol=(n,rho)=>Math.sqrt(.35*.35*(1/n+(1-1/n)*rho));
    s.push(P.svg,g.lines(P,[{pts:U.range(30).map(i=>[i+1,vol(i+1,.25)]),c:'green',l:'ρ = 0.25 (normal)'},{pts:U.range(30).map(i=>[i+1,vol(i+1,.7)]),c:'red',l:'ρ = 0.7 (crisis)',ly:-6}]),g.yt(P,[0,.1,.2,.3,.4],v=>F.p(v,0)),g.xt(P,[1,10,20,30]));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Beta',short:'Beta',m:{b:BETA.toFixed(2)},
  b:`Plot KOPI’s daily returns against the NUSA100 index for a year. The cloud slopes up: when the market rises 1%, KOPI tends to rise about ${BETA.toFixed(1)}%. That slope is KOPI’s <b>beta</b>. A beta above 1 means more sensitive than the market; a utility might be 0.5; gold miners can be negative some years.`},
 {k:'insight',t:'Two kinds of risk',short:'Split',
  b:'Some of KOPI’s risk comes from the market (systematic) and some from coffee prices, management and its own news (idiosyncratic). Only systematic risk is rewarded in the classic CAPM view, because idiosyncratic risk can be diversified away for free.'},
 {k:'technique',t:'Hedging out the market',short:'Hedge',m:{h:'short '+F.d(BETA*1e7/1e6,1)+'M index'},
  b:`Ombak likes KOPI but has no view on the market. It is long $10M of KOPI, so it shorts about ${F.d(BETA*1e7,0)} of index futures (beta × position). If the market drops 5%, the futures gain roughly what KOPI loses for market reasons. What remains is Ombak’s actual bet: KOPI versus the market.`},
 {k:'tradeoff',t:'Diversification and correlation',short:'Diversify',
  b:'Holding more stocks cuts volatility quickly at first, then levels off at the market risk you can’t remove. How low it goes depends on <b>correlation</b>. The catch: in crises correlations jump toward 1, and diversification weakens precisely when it is needed most.'}
]});

/* ======================================================= VaR & expected shortfall */
const PL=(()=>{const r=U.rng(55);return U.range(1000).map(()=>{const z=U.gauss(r);return (r()<.03?-2.5:1)*z*100000})}).call();
const srt=PL.slice().sort((a,b)=>a-b),VAR99=-srt[9],ES99=-srt.slice(0,10).reduce((a,b)=>a+b,0)/10,VAR95=-srt[49];
ML.add({id:'var',title:'Value at Risk & Expected Shortfall',min:10,lvl:'Intermediate',
sub:'One number for “how much could we lose on a bad day?”, and why the tail beyond it matters more.',
keys:'value at risk VaR expected shortfall CVaR historical simulation confidence level fat tails risk management Basel RiskMetrics',
learn:['VaR from a P&L distribution','Historical vs parametric VaR','Expected shortfall: the average of the tail','What VaR misses'],
cheat:['<b>99% one-day VaR</b> = the loss exceeded on only 1 day in 100 (the 1st percentile of daily P&L).','Historical VaR uses past daily P&L; parametric VaR assumes a distribution (often normal) and a volatility.','<b>Expected shortfall</b> (CVaR) = the average loss on the days worse than VaR; regulators now prefer it.','VaR says nothing about how bad the bad days are, and normal-distribution VaR underestimates fat tails.'],
met:[['v','99% VaR','alert'],['es','Exp. shortfall','alert']],
draw(si,g){
  const s=[];
  const bins=U.range(30).map(i=>PL.filter(v=>v>=-600000+i*40000&&v<-560000+i*40000).length),mx=Math.max(...bins);
  if(si<=2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[-600000,600000],yr:[0,mx*1.1],nx:6,ny:2,xl:'daily P&L, $10M equity book (1,000 simulated days)',title:'Distribution of daily profit and loss'});
    s.push(P.svg,...bins.map((b,i)=>{const lo=-600000+i*40000,tail=si>=1&&lo<-VAR99;return g.R(P.sx(lo)+1,P.sy(b),P.sx(40000)-P.sx(0)-2,P.sy(0)-P.sy(b),{fill:tail?'var(--red)':'var(--blue-bg)',stroke:'var(--edge)',sw:1})}),g.xt(P,[-600000,-300000,0,300000,600000],v=>(v<0?'−':'')+'$'+Math.abs(v/1000)+'k'));
    if(si>=1)s.push(P.line([[-VAR99,0],[-VAR99,mx*1.1]],'red',{w:2.4,cls:'dash'}),g.pill(P.sx(-VAR99)+70,P.y+20,'99% VaR '+F.d(VAR99,0),'red'));
    if(si===1)s.push(P.line([[-VAR95,0],[-VAR95,mx*1.1]],'orange',{w:2,cls:'dash'}),g.pill(P.sx(-VAR95)+80,P.y+50,'95% VaR '+F.d(VAR95,0),'orange'));
    if(si===2)s.push(g.A(P.sx(-VAR99)-10,P.sy(mx*.5),P.sx(-ES99),P.sy(mx*.5),{c:'red',l:'ES = avg tail loss '+F.d(ES99,0),lt:'red',ly:-16}));
  }else{
    s.push(g.panel(70,70,'VaR says',['“we lose more than $X','on 1 day in 100”'],'blue',{w:340}),g.panel(470,70,'VaR does not say',['how much more','the worst day could be 5× VaR'],'red',{w:330}),g.panel(70,240,'Model risk',['normal-distribution VaR','underestimates fat tails','calm data → low VaR → more leverage'],'orange',{w:340}),g.panel(470,240,'Since 2016 (Basel FRTB)',['banks’ market-risk capital','moved from VaR to','97.5% expected shortfall'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A distribution of bad days',short:'P&L',
  b:'Ombak runs a $10M equity book. Simulate (or collect) a thousand daily P&L results and plot them. Most days are small gains or losses; a few are large. Risk managers want one number to summarise the left side of this picture.'},
 {k:'math',t:'Value at Risk',short:'VaR',m:{v:F.d(VAR99,0)},
  b:`Sort the days from worst to best. The 10th-worst of 1,000 is the <b>99% one-day VaR</b>: about ${F.d(VAR99,0)}. In words, on 99 days out of 100 the book should not lose more than that. The 95% VaR (50th-worst day) is smaller, about ${F.d(VAR95,0)}. JP Morgan popularised VaR in the 1990s and it became the language of risk limits.`},
 {k:'math',t:'Expected shortfall',short:'ES',m:{es:F.d(ES99,0)},
  b:`VaR tells you where the bad tail starts, not how bad it is. <b>Expected shortfall</b> averages the losses beyond VaR: here about ${F.d(ES99,0)}, noticeably worse. Two books with the same VaR can have very different tails, and ES sees the difference.`},
 {k:'tradeoff',t:'What VaR misses',short:'Limits',
  b:'A VaR built on calm data looks low and invites more leverage, right before a storm. Assuming a normal distribution understates how often extreme days happen. Since the post-2008 Basel reforms, banks’ trading-book capital is based on expected shortfall rather than VaR.'}
]});

/* ======================================================= Sharpe & drawdown */
const ST=(()=>{const r=U.rng(12);const mk=(mu,sig,crash)=>{let v=100,pk=100;const a=[],dd=[];for(let m=0;m<=60;m++){if(m)v*=1+mu/12+sig/Math.sqrt(12)*U.gauss(r)+(crash&&m===40?-.25:0);pk=Math.max(pk,v);a.push([m,v]);dd.push([m,v/pk-1])}return {a,dd}};return {A:mk(.10,.10,false),B:mk(.16,.30,false),C:mk(.14,.06,true)}})();
ML.add({id:'sharpe-drawdown',title:'Sharpe Ratio & Drawdowns',min:9,lvl:'Beginner',
sub:'Return per unit of risk, and the depth of the hole you might have to climb out of.',
keys:'sharpe ratio sortino ratio risk adjusted return volatility maximum drawdown recovery time risk free rate',
learn:['Return alone is not enough','The Sharpe ratio','Maximum drawdown','Why smooth returns can hide risk'],
cheat:['<b>Sharpe ratio</b> = (return − risk-free rate) ÷ volatility (annualised). Above ~1 is good for a whole portfolio.','<b>Sortino</b> divides by downside volatility only.','<b>Maximum drawdown</b> = the largest peak-to-trough fall; recovering from −50% needs +100%.','Strategies that sell insurance can show high Sharpe ratios for years and then lose suddenly: check drawdowns and tails, not just Sharpe.'],
met:[['sr','Sharpe','scale'],['dd','Max drawdown','alert']],
draw(si,g){
  const s=[];
  if(si<=1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[60,260],nx:6,ny:5,xl:'months',title:'Fund A (10% return, 10% vol) vs Fund B (16% return, 30% vol)'});
    s.push(P.svg,g.lines(P,[{pts:ST.A.a,c:'green',l:'A'},{pts:ST.B.a,c:'red',l:'B'}]),g.yt(P,[60,100,140,180,220,260]));
    if(si===1)s.push(g.table(450,270,[{t:'',w:110,a:'l'},{t:'A',w:80},{t:'B',w:80}],[{c:['return','10%','16%']},{c:['volatility','10%','30%']},{c:['Sharpe (rf 4%)','0.60','0.40'],b:1,tone:'yellow'}],{rh:28}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[-.5,0],nx:6,ny:5,xl:'months',title:'Drawdown: distance below the previous peak'});
    s.push(P.svg,g.lines(P,[{pts:ST.A.dd,c:'green',l:'A'},{pts:ST.B.dd,c:'red',l:'B',ly:12}]),g.yt(P,[-.5,-.4,-.3,-.2,-.1,0],v=>F.p(v,0)));
    s.push(g.panel(470,280,'Climbing back',['−20% needs +25%','−50% needs +100%'],'yellow',{w:240}));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,60],yr:[60,200],nx:6,ny:5,xl:'months',title:'Fund C: smooth, high Sharpe… until month 40'});
    s.push(P.svg,P.line(ST.C.a,'purple',{w:3}),g.yt(P,[60,100,140,180]),g.band(P,39.5,40.5,'red','tail event'),g.panel(110,80,'Before month 40',['Sharpe ≈ 1.7','looked like a star'],'green',{w:220}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Return is half the story',short:'Two funds',
  b:'Fund B returned 16% a year, fund A 10%. B looks better, but its path is far bumpier. A fair comparison needs to account for how much risk each took to get there.'},
 {k:'math',t:'The Sharpe ratio',short:'Sharpe',m:{sr:'A 0.60 · B 0.40'},
  b:'William Sharpe’s ratio divides excess return (return minus the risk-free rate) by volatility. A: (10 − 4) ÷ 10 = 0.6. B: (16 − 4) ÷ 30 = 0.4. A delivers more return per unit of risk; you could lever A up to B’s volatility and earn more. <b>Sortino</b> does the same but only counts downside volatility.'},
 {k:'risk',t:'Maximum drawdown',short:'Drawdown',m:{dd:'A '+F.p(Math.min(...ST.A.dd.map(d=>d[1])),0)+' · B '+F.p(Math.min(...ST.B.dd.map(d=>d[1])),0)},
  b:'Investors live through the path, not the average. <b>Maximum drawdown</b> is the deepest peak-to-trough fall. Losses compound against you: a 50% drawdown needs a 100% gain to recover. Many investors abandon a strategy in its drawdown, locking in the loss.'},
 {k:'tradeoff',t:'When Sharpe lies',short:'Hidden risk',m:{sr:'1.7 → ?',dd:'−25% in a month'},
  b:'Fund C looks wonderful: steady gains, a Sharpe near 1.7. It is selling insurance, for example short options (lesson 2.6) or short volatility (lesson 9.7). Then one month wipes out years. Volatility-based measures can’t see a risk that hasn’t happened yet in the sample, so pair Sharpe with drawdowns, tail measures and an understanding of what the strategy actually does.'}
]});

/* ======================================================= Kelly & position sizing */
ML.add({id:'kelly',title:'Position Sizing & the Kelly Criterion',min:10,lvl:'Advanced',
sub:'How much to bet on an edge: too little wastes it, too much guarantees ruin. Kelly finds the growth-optimal size.',
keys:'kelly criterion position sizing fractional kelly growth rate risk of ruin bet sizing leverage volatility drag',
learn:['The same edge, different bet sizes','The Kelly fraction','Over-betting destroys wealth','Fractional Kelly in practice'],
cheat:['For a bet that wins with probability p at odds b:1, <b>Kelly fraction</b> f* = p − (1 − p) ÷ b.','For a continuous investment with excess return μ and volatility σ: f* ≈ μ ÷ σ².','Betting more than Kelly lowers long-run growth; beyond 2× Kelly, growth turns negative even with an edge.','Practitioners use <b>half Kelly</b> or less: estimates of the edge are noisy and the drawdowns at full Kelly are brutal.'],
met:[['f','Bet size','scale'],['g','Growth / bet','trend']],
draw(si,g){
  const s=[];const p=.55,gr=f=>p*Math.log(1+f)+(1-p)*Math.log(1-f);
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,200],yr:[-6,6],nx:8,ny:6,xl:'bets',title:'55% win, even-money coin, betting a fixed fraction each time (log10 wealth)'});
    const r=U.rng(3),w=[.02,.1,.5].map(()=>[[0,0]]);const lw=[0,0,0];
    for(let t=1;t<=200;t++){const win=r()<p;[.02,.1,.5].forEach((f,i)=>{lw[i]+=Math.log10(win?1+f:1-f);w[i].push([t,lw[i]])})}
    s.push(P.svg,P.line([[0,0],[200,0]],'gray',{cls:'dash thin'}),g.lines(P,[{pts:w[0],c:'blue',l:'2%'},{pts:w[1],c:'green',l:'10% (Kelly)'},{pts:P.xr&&w[2].map(([t,v])=>[t,Math.max(-6,v)]),c:'red',l:'50%'}]),g.yt(P,[-6,-3,0,3,6],v=>'10^'+v));
  }else if(si===1){
    s.push(g.box(430,90,520,70,'f*  =  p − (1 − p) ÷ b','purple',{hot:1,fs:15}));
    s.push(g.table(170,200,[{t:'55% coin at even money (b = 1)',w:340,a:'l'},{t:'',w:160}],[{c:['p','0.55']},{c:['f* = 0.55 − 0.45 ÷ 1','0.10 → bet 10%'],b:1,tone:'yellow'},{c:['investing: f* ≈ μ ÷ σ²','e.g. 6% ÷ 0.2² = 1.5× leverage']}],{rh:40}));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,.3],yr:[-.012,.006],nx:6,ny:6,xl:'fraction of wealth bet',title:'Expected log growth per bet vs bet size'});
    s.push(P.svg,P.line([[0,0],[.3,0]],'gray',{cls:'thin'}),P.fn(gr,'purple',{w:3,n:200}),g.yt(P,[-.012,-.006,0,.006],v=>(v*100).toFixed(1)+'%'),g.xt(P,[0,.05,.1,.15,.2,.25,.3],v=>F.p(v,0)),g.C(P.sx(.1),P.sy(gr(.1)),6,'green',{cls:'big'}),g.pill(P.sx(.1),P.sy(gr(.1))+24,'Kelly: max growth','green'),g.pill(P.sx(.2),P.sy(0)+20,'2× Kelly: zero growth','red'));
  }else{
    s.push(g.table(140,70,[{t:'Same edge',w:200,a:'l'},{t:'Growth',w:150},{t:'Volatility of wealth',w:200}],[{c:['full Kelly','100%','100%']},{c:['half Kelly','75%','50%'],b:1,tone:'green'},{c:['quarter Kelly','44%','25%']},{c:['2× Kelly','0%','200%'],tone:'red'}],{rh:42}));
    s.push(g.panel(140,300,'Why half Kelly',['your edge estimate is uncertain','over-betting costs more than under-betting','drawdowns at full Kelly are huge'],'yellow',{w:400}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Same edge, different outcomes',short:'Bet size',m:{f:'2% / 10% / 50%'},
  b:'A coin lands heads 55% of the time and pays even money: a real edge. Three gamblers bet a fixed fraction of their wealth each flip: 2%, 10% and 50%. After 200 flips the 2% bettor is slightly up, the 10% bettor is well up, and the 50% bettor is all but wiped out, with the same edge.'},
 {k:'math',t:'The Kelly fraction',short:'Formula',m:{f:'10%'},
  b:'John Kelly (1956) found the fraction that maximises long-run growth: <b>f* = p − (1 − p) ÷ b</b>. For the 55% coin at even money, that is 10% of wealth per bet. For investments, the analogue is roughly expected excess return divided by variance (μ ÷ σ²).'},
 {k:'insight',t:'Over-betting is worse than under-betting',short:'Growth curve',m:{g:'max at 10%'},
  b:'Expected log growth rises with bet size up to Kelly, then falls, and hits zero at twice Kelly. Beyond that you lose money in the long run <i>despite having an edge</i>. This is volatility drag: big losses hurt compounding more than equal gains help.'},
 {k:'technique',t:'Fractional Kelly',short:'In practice',
  b:'Real edges are uncertain, and overestimating yours pushes you past Kelly into the danger zone. So practitioners bet <b>half Kelly</b> or less: you keep about three-quarters of the growth with half the volatility. The same logic sets leverage limits on trading books (lesson 3.2).'}
]});

/* ======================================================= factor investing */
ML.add({id:'factors',title:'Factor Investing',min:10,lvl:'Intermediate',
sub:'Value, size, momentum, quality, low volatility: systematic tilts that explain much of how portfolios behave.',
keys:'factor investing value momentum size quality low volatility Fama French smart beta long short portfolio factor crowding',
learn:['What a factor is','The classic factors','Building a long-short factor portfolio','Factors have long droughts'],
cheat:['A <b>factor</b> is a characteristic that explains returns across many stocks (e.g. cheapness, recent winners).','Fama–French (1993): market, <b>size</b> (small minus big), <b>value</b> (cheap minus expensive). <b>Momentum</b> (Jegadeesh–Titman 1993) and quality/low-vol were added later.','A factor portfolio buys the top-ranked stocks and shorts the bottom-ranked, often market-neutral.','Factors can underperform for a decade (value, roughly 2010–2020); crowding and data-mining are real risks.'],
met:[['fac','Factor','grid']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,60,[{t:'Factor',w:140,a:'l'},{t:'Buy',w:240,a:'l'},{t:'Sell',w:240,a:'l'}],[{c:['Value','cheap (low P/E, P/B)','expensive']},{c:['Size','small caps','large caps']},{c:['Momentum','12-month winners','12-month losers']},{c:['Quality','profitable, low debt','weak balance sheets']},{c:['Low volatility','calm stocks','volatile stocks']}],{rh:42}));
  }else if(si===1){
    s.push(g.T(430,40,'Momentum: rank NUSA100 by 12-month return',{a:'middle',cls:'b'}));
    const ret=[.62,.44,.38,.29,.21,.15,.1,.06,.02,-.03,-.08,-.12,-.19,-.27,-.41];
    s.push(g.bars(80,80,700,280,ret.map(Math.abs),{c:ret.map((r,i)=>i<3?'green':i>=12?'red':r>0?'blue':'gray'),labels:ret.map(r=>F.pp(r,0)),fmt:false,gap:8}));
    s.push(g.pill(150,70,'BUY top 20%','green'),g.pill(700,70,'SHORT bottom 20%','red'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[1990,2024],yr:[50,400],nx:17,ny:7,xl:'year',title:'Stylised long-short factor returns (growth of 100)'});
    const r=U.rng(19);const mk=(mu,sig,brk)=>{let v=100;const a=[[1990,100]];for(let y=1991;y<=2024;y++){v*=1+(brk&&y>=2010&&y<=2020?-.03:mu)+sig*U.gauss(r);a.push([y,v])}return a};
    s.push(P.svg,g.lines(P,[{pts:mk(.05,.08,true),c:'orange',l:'value'},{pts:mk(.06,.12,false),c:'purple',l:'momentum',ly:12}]),g.yt(P,[100,200,300,400]),g.band(P,2010,2020,'red','value’s lost decade'));
  }else{
    s.push(g.panel(70,70,'Why they may pay',['risk: value firms are fragile','behaviour: investors overreact','constraints: some can’t lever'],'green',{w:340}),g.panel(470,70,'Why to be careful',['hundreds of “factors” published','many are data-mined','crowded factors crash together'],'red',{w:330}),g.box(430,320,560,70,'Momentum crashes','yellow',{hot:1,sub:'e.g. 2009: beaten-down losers rebounded violently'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Characteristics that explain returns',short:'Factors',
  b:'Instead of picking stocks one by one, quants look for <b>characteristics</b> that, across thousands of stocks and decades, line up with future returns. Cheap stocks (value), small stocks (size), recent winners (momentum), profitable firms (quality) and calm stocks (low volatility) are the best known.'},
 {k:'technique',t:'Building a factor portfolio',short:'Long-short',m:{fac:'momentum'},
  b:'Rank every stock by the characteristic, here 12-month return. Buy the top fifth and short the bottom fifth in equal dollar amounts. The market mostly cancels out (lesson 9.1), so the portfolio’s return is the factor’s pure return. Rebalance monthly.'},
 {k:'tradeoff',t:'Long droughts',short:'Droughts',
  b:'Factors are not smooth. Value, among the most famous, lagged for roughly a decade from about 2010 to 2020 as expensive growth stocks kept winning. Momentum has long stretches of good returns and occasional crashes when losers snap back, as in 2009.'},
 {k:'insight',t:'Why they exist, and the risks',short:'Why',
  b:'Explanations split between risk (cheap firms are cheap because they are fragile) and behaviour (investors overreact and underreact). The academic “factor zoo” now has hundreds of candidates, many of them flukes of data mining, and popular factors get crowded, so they crash together.'}
]});

/* ======================================================= pairs trading */
const PR=(()=>{const r=U.rng(23);let a=40,sp=0;const out=[];for(let t=0;t<=120;t++){a*=1+U.gauss(r)*.012;sp=.85*sp+U.gauss(r)*.6+(t===60?3:0);out.push({t,a,b:a*.75+sp*.3,s:sp})}return out})();
ML.add({id:'pairs-trading',title:'Pairs Trading & Stat Arb',min:10,lvl:'Advanced',
sub:'Find two assets that move together, bet on the gap closing when they drift apart. Market-neutral, mean-reverting.',
keys:'pairs trading statistical arbitrage cointegration mean reversion spread z-score market neutral convergence trade LTCM',
learn:['Two stocks that move together','The spread and its z-score','Entry and exit rules','When the relationship breaks'],
cheat:['<b>Pairs trading</b>: when two historically linked stocks diverge, short the rich one and buy the cheap one.','Trade the <b>spread</b> (A − hedge ratio × B); enter at e.g. ±2 standard deviations (z-score), exit near 0.','Works when the spread is <b>mean-reverting</b> (cointegrated), not just correlated.','Risk: the relationship breaks (merger, new business, regime change) and the spread keeps widening; crowded convergence trades can blow up together (LTCM, 1998; quant quake, Aug 2007).'],
met:[['z','z-score','scale'],['pos','Position','layers']],
draw(si,g){
  const s=[];const zs=PR.map(p=>p.s/1.15);
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,120],yr:[25,55],nx:6,ny:3,xl:'days',title:'Kopi Nusa vs Teh Nusa (a tea company): similar business, similar drivers'});
    s.push(P.svg,g.lines(P,[{pts:PR.map(p=>[p.t,p.a]),c:'orange',l:'KOPI'},{pts:PR.map(p=>[p.t,p.b/0.75]),c:'green',l:'TEH (scaled)',ly:12}]),g.yt(P,[25,40,55],v=>'$'+v));
  }else{
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,120],yr:[-4,4],nx:6,ny:8,xl:'days',title:'Spread z-score with ±2 entry bands'});
    s.push(P.svg,P.line([[0,2],[120,2]],'red',{cls:'dash',w:1.6}),P.line([[0,-2],[120,-2]],'green',{cls:'dash',w:1.6}),P.line([[0,0],[120,0]],'gray',{cls:'thin'}),P.line(zs.map((z,i)=>[i,z]),'purple',{w:2.6}),g.yt(P,[-4,-2,0,2,4]));
    if(si>=2){const i=zs.findIndex(z=>z>2),j=i+zs.slice(i).findIndex(z=>z<.3);if(i>0){s.push(g.C(P.sx(i),P.sy(zs[i]),7,'red',{cls:'big'}),g.pill(P.sx(i),P.sy(zs[i])-18,'enter: short KOPI, buy TEH','red'));if(j>i)s.push(g.C(P.sx(j),P.sy(zs[j]),7,'green',{cls:'big'}),g.pill(P.sx(j)+30,P.sy(zs[j])+20,'exit','green'))}}
    if(si===3)s.push(g.panel(470,280,'Breaks happen',['TEH is bought by a rival','spread never comes back'],'red',{w:260}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two stocks that move together',short:'The pair',
  b:'Kopi Nusa and Teh Nusa sell drinks to the same customers, face the same costs and react to the same news. Their prices track each other closely. Most days, how far apart they are tells you little; occasionally one runs ahead of the other for no lasting reason.'},
 {k:'math',t:'The spread and its z-score',short:'Spread',m:{z:'±2 bands'},
  b:'Compute the <b>spread</b>: KOPI minus a hedge ratio times TEH, chosen so the market exposure cancels. Standardise it into a <b>z-score</b> (how many standard deviations from its average). If the pair is <b>cointegrated</b>, the spread keeps getting pulled back toward zero.'},
 {k:'technique',t:'Entry and exit',short:'Trade',m:{pos:'short KOPI / long TEH'},
  b:'When the z-score passes +2, KOPI is rich relative to TEH: short KOPI and buy TEH. When the spread reverts near zero, close both. The position is market-neutral, so a crash or rally barely matters; only the relative move counts. Scale this across hundreds of pairs and you get <b>statistical arbitrage</b>.'},
 {k:'risk',t:'When the link breaks',short:'Breaks',
  b:'Correlation in the past is not a law. A takeover, a new business line or a regime change can push the spread away for good. Because many funds run similar convergence trades with leverage, they can also fail together: LTCM in 1998 and the August 2007 “quant quake”, when many stat-arb funds took big losses in the same few days.'}
]});

/* ======================================================= VIX products */
ML.add({id:'vix-products',title:'VIX Futures & Volatility Products',min:11,lvl:'Advanced',
sub:'You can’t buy the VIX itself. You trade its futures, whose contango quietly drains long-volatility funds, and whose spikes destroy short ones.',
keys:'VIX VIX futures volatility ETP VXX XIV short volatility contango roll yield Volmageddon February 2018 volatility risk premium',
learn:['The VIX is an index, not a tradable asset','VIX futures and their usual contango','Long-vol products bleed','Short-vol products and February 2018'],
cheat:['The <b>VIX</b> measures 30-day implied volatility of the S&P 500 (lesson 2.3); it cannot be bought directly.','Products hold <b>VIX futures</b>, which usually sit above spot VIX (contango) because volatility tends to revert up from low levels.','Long-vol ETPs roll futures in contango and lose most of their value over time; they pay off only in spikes.','Short-vol products earn that roll, until a spike: on 5 February 2018 the VIX more than doubled and the XIV note lost over 90% overnight.'],
met:[['vix','VIX','bolt'],['pos','Product','layers']],
draw(si,g){
  const s=[];
  if(si===0){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[2008,2024],yr:[0,80],nx:16,ny:4,xl:'year',title:'VIX: mostly calm, occasionally explosive (stylised)'});
    const pts=[[2008,22],[2008.8,80],[2009.5,30],[2010.4,40],[2011,18],[2011.6,45],[2012,20],[2014,13],[2015.6,40],[2016,16],[2017,11],[2018.1,37],[2018.5,13],[2019,15],[2020.2,82],[2020.6,28],[2021,22],[2022.4,33],[2023,17],[2024,14]];
    s.push(P.svg,P.line(pts,'red',{w:2.6}),g.yt(P,[0,20,40,60,80]),g.xt(P,[2008,2012,2016,2020,2024]));
  }else if(si===1){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,8],yr:[10,30],nx:8,ny:4,xl:'months to expiry',title:'VIX futures curve: calm (contango) vs panic (backwardation)'});
    s.push(P.svg,g.lines(P,[{pts:U.range(9).map(m=>[m,13+8*(1-Math.exp(-m/2.5))]),c:'blue',l:'calm'},{pts:U.range(9).map(m=>[m,28-6*(1-Math.exp(-m/2))]),c:'red',l:'panic'}]),g.yt(P,[10,15,20,25,30]),g.xt(P,[0,2,4,6,8],v=>v?v+'m':'spot'));
  }else if(si===2){
    const P=g.plot({x:80,y:50,w:640,h:330,xr:[0,72],yr:[0,110],nx:6,ny:4,xl:'months',title:'A long-VIX-futures product: growth of 100 (stylised)'});
    let v=100;const pts=[[0,100]];for(let m=1;m<=72;m++){v*=m===30?1.8:m===31?.8:.95;pts.push([m,v])}
    s.push(P.svg,P.line(pts,'purple',{w:3}),g.yt(P,[0,50,100]),g.pill(P.sx(30),P.sy(pts[30][1])-16,'spike pays off briefly','purple'),g.pill(P.sx(60),P.sy(20)-14,'roll decay ~5%/month','red'));
  }else{
    s.push(g.timeline(110,150,640,[['2017','short-vol ETPs\nboom'],['Feb 5, 2018','VIX 17 → 37'],['After hours','short-vol notes buy\nfutures to rebalance'],['Feb 6','XIV down >90%,\nlater shut down']],{on:1,done:3,c:'red'}));
    s.push(g.panel(110,290,'The lesson',['short volatility = selling insurance (Fund C, 9.3)','daily-rebalanced leveraged products amplify spikes'],'red',{w:520}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The fear gauge',short:'VIX',m:{vix:'11 – 82'},
  b:'The VIX (lesson 2.3) is the 30-day implied volatility of the S&P 500. It spends most of its life between 12 and 20, then explodes in crises: around 80 in late 2008 and March 2020. It is an index calculated from option prices; there is no VIX to buy.'},
 {k:'insight',t:'VIX futures and contango',short:'Futures curve',
  b:'To trade volatility, you use <b>VIX futures</b>. In calm markets they sit above spot VIX and rise with maturity (contango, lesson 3.3): low volatility is expected to drift back up. In a panic the curve flips into backwardation, because volatility is expected to come down from extreme levels.'},
 {k:'risk',t:'Long volatility bleeds',short:'Long vol',m:{pos:'long VIX futures ETP'},
  b:'An ETP that holds short-dated VIX futures must roll them every day into the next month, buying the pricier contract as the cheaper one converges to spot. In contango that costs several percent a month. Over years these products lose almost all their value, punctuated by brief, spectacular spikes.'},
 {k:'history',t:'Short volatility and February 2018',short:'Volmageddon',m:{vix:'17 → 37',pos:'short-vol ETP −90%'},
  b:'Short-vol products earned that roll and became very popular in 2017. On 5 February 2018 the VIX more than doubled in a day. The leveraged short-vol notes had to buy VIX futures into the spike to rebalance, pushing them higher still, and the best-known one, XIV, lost over 90% of its value overnight and was shut down. Selling insurance looks easy until the claim arrives.'}
]});

})();
