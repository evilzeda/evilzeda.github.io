/* 12 · Heterogeneous Agents: Who Spends, Who Saves
   Based on the topics of Jamilov, "Heterogeneous Agents in Macroeconomics" (Oxford MPhil): households, firms, banks,
   regions, granularity, HANK/TANK. Simulations are toy versions computed in kit.js. */
(function(){const U=ML.U,E=ML.EC,F=E.F;
const H=E.households(),G1=E.granular({}),G0=E.granular({zipf:false});
const ax=(g,P,ys,fmt,xs,xf)=>ys.map(v=>g.T(P.x-6,P.sy(v)+3,fmt(v),{a:'end',cls:'m',size:9.5})).join('')+xs.map(x=>g.T(P.sx(x),P.y+P.h+14,xf?xf(x):x,{a:'middle',cls:'m',size:9.5})).join('');

/* ======================================================= representative agent vs heterogeneity */
ML.add({id:'rep-agent',title:'One Household or Many?',min:9,lvl:'Intermediate',
sub:'Classic macro pretends the economy is one big average household. When does that shortcut work, and when does it break?',
keys:'representative agent aggregation gorman heterogeneous agents permanent income hall random walk campbell mankiw rule of thumb deaton paxson',
learn:['The representative-agent shortcut','When averages are enough (aggregation)','Permanent income and consumption smoothing','Evidence that many people don’t smooth'],
cheat:['Representative agent: model the economy as one household. Valid only under strict conditions (Gorman 1961), e.g. everyone responds to income the same way.','<b>Permanent income</b> (Friedman; Hall 1978): people spend based on lifetime income, so temporary windfalls are mostly saved.','Campbell & Mankiw (1989): about half of income goes to households who simply spend current income (“rule-of-thumb”).','Deaton & Paxson (1994): inequality within age groups widens with age, so individual shocks are not insured away.'],
met:[['mpc','Share spending current income','user']],
draw(si,g){
  if(si===0)return g.actor(250,250,'“the average household”','blue',{s:2})+g.T(250,370,'one person, one MPC',{a:'middle',cls:'m'})+U.range(12).map(i=>g.actor(520+(i%4)*80,140+Math.floor(i/4)*100,'',['green','orange','red','purple'][i%4],{s:.7})).join('')+g.T(640,440,'many people, different wealth, risks and MPCs',{a:'middle',cls:'m'});
  if(si===1)return g.bars(160,90,520,280,[.05,.9],{labels:['permanent-income saver','hand-to-mouth'],c:['blue','red'],fmt:v=>F.p(v,0),gap:120,max:1})+g.T(430,70,'Share of a one-off $1,000 windfall spent within a year (illustrative)',{a:'middle',cls:'b'});
  return g.stack(330,70,200,340,[['rule-of-thumb: spend current income',50,'red'],['forward-looking smoothers',50,'blue']],{fmt:v=>v+'%',title:'Campbell & Mankiw (1989), US'});
},
steps:[
 {k:'setup',t:'The shortcut',short:'Representative agent',
  b:'Most textbook models (including the Taylor-rule economy of lesson 4.5) treat the whole country as one “representative” household. It is a huge simplification, and it only adds up correctly under strict conditions: everyone must react to an extra dollar in the same way (Gorman 1961).'},
 {k:'insight',t:'Permanent income',short:'Smoothing',m:{mpc:'saver: ~5%'},
  b:'Milton Friedman, then Robert Hall (1978), argued people spend based on their <b>permanent income</b>, their expected lifetime earnings. A one-off bonus barely changes that, so most of it is saved. If everyone behaved like this, tax rebates and stimulus cheques would do almost nothing.'},
 {k:'problem',t:'Many people don’t smooth',short:'Evidence',m:{mpc:'≈ 50% of income'},
  b:'Campbell and Mankiw (1989) estimated that roughly half of US income goes to households who just spend what they earn. Deaton and Paxson (1994) found that inequality inside each age group keeps widening as people age, meaning people can’t insure themselves against personal shocks. Once people differ like this, averages stop being enough, and the rest of this module shows why.'}
]});

/* ======================================================= precautionary saving */
const hist=(()=>{const b=U.range(12).map(()=>0);H.hh.forEach(h=>{const i=Math.min(11,Math.floor(h.w/.5));b[i]++});return b})();
ML.add({id:'precautionary-saving',title:'Precautionary Saving & the Wealth Distribution',min:12,lvl:'Advanced',
sub:'When people face risks they can’t insure and can’t borrow freely, they build a buffer. Simulating many such households creates inequality from nothing but luck.',
keys:'precautionary saving buffer stock carroll aiyagari 1994 bewley huggett incomplete markets borrowing constraint wealth distribution',
learn:['Uninsurable income risk','Buffer-stock behaviour','Simulating a whole population','Precautionary saving lowers interest rates'],
cheat:['<b>Incomplete markets</b>: you can’t buy insurance against losing your job or a pay cut, and you can’t borrow freely.','<b>Buffer stock</b> (Carroll 1997): save when the buffer is thin, spend down when it is thick.','Bewley–Huggett–Aiyagari: simulate thousands of such households → a <b>wealth distribution</b> appears from luck alone.','Aiyagari (1994): precautionary saving pushes the interest rate <b>below</b> what it would be with full insurance.'],
met:[['top','Top 10% wealth share','trend'],['htm','Near-zero wealth','user']],
hero:2,
draw(si,g){
  if(si===0)return g.panel(110,100,'Complete markets (textbook)',['insure every personal shock','borrow freely against future pay','→ no need for a buffer'],'gray',{w:300})+g.panel(460,100,'Real life',['job loss, illness, pay cuts','can’t borrow much (lesson 2.5)','→ keep a cushion of savings'],'orange',{w:300});
  if(si===1){const P=g.plot({x:100,y:50,w:600,h:330,xr:[0,4],yr:[0,1],nx:4,ny:4,xl:'cash on hand ÷ usual income',title:'Share of extra cash that gets spent (MPC)'});return P.svg+P.fn(x=>x<=1.05?1:Math.min(1,.08+.9*Math.exp(-(x-1)/.875)),'red',{w:3,from:0,to:4})+ax(g,P,[0,.25,.5,.75,1],v=>F.p(v,0),[0,1,2,3,4],x=>x+'×')+g.pill(P.sx(.6),P.sy(1)+18,'thin buffer: spend it all','red')+g.pill(P.sx(3.2),P.sy(.12)-18,'thick buffer: save most','blue')}
  const P=g.plot({x:100,y:50,w:600,h:330,xr:[0,12],yr:[0,Math.max(...hist)*1.1],nx:12,ny:4,xl:'wealth ÷ average income',title:`Wealth of ${H.hh.length} simulated households`});
  let s=P.svg;hist.forEach((c,i)=>{s+=g.R(P.sx(i)+2,P.sy(c),P.sx(1)-P.sx(0)-4,P.sy(0)-P.sy(c),{fill:`color-mix(in srgb,var(--${i===0?'red':'purple'}) 40%,var(--mixbase))`,stroke:'var(--edge)',sw:1})});
  s+=ax(g,P,[],v=>v,[0,2,4,6,8,10,12],x=>(x*.5).toFixed(0)+(x===12?'+':''));
  if(si===3)s+=g.panel(420,80,'From luck alone',[`top 10% own ${F.p(H.top10,0)}`,`bottom half owns ${F.p(H.bottom50,0)}`,'real US: top 10% own ~2/3'],'purple',{w:260});
  return s;
},
steps:[
 {k:'setup',t:'Risks you can’t insure',short:'Incomplete markets',
  b:'In textbook models people can insure every personal risk and borrow against future pay. In reality you can’t buy insurance against a pay cut, and banks won’t lend much to someone without collateral. Economists call this <b>incomplete markets</b>, and it changes how people save.'},
 {k:'technique',t:'The buffer-stock rule',short:'Buffer',m:{htm:'MPC ≈ 1 when the buffer is thin'},
  b:'Christopher Carroll (1997) showed that people facing such risks behave like buffer-stock savers: with little cash relative to their usual income they spend nearly every extra dollar (to survive) or save hard to rebuild a cushion; with a thick cushion they spend only a small share of any windfall. Their <b>marginal propensity to consume</b> (MPC) depends on their wealth.'},
 {k:'insight',t:'Simulate a whole island',short:'Simulation',m:{top:F.p(H.top10,0),htm:F.p(H.htm,0)},
  b:`Give ${H.hh.length} Nusa households the same rule and the same odds, let random income shocks hit them for ${120} years of model time, and a full wealth distribution appears, with a pile-up near zero and a long right tail. This is the Bewley–Huggett–Aiyagari model. Nobody was born different; the inequality comes purely from luck plus the inability to insure.`},
 {k:'insight',t:'What it explains, what it misses',short:'Limits',
  b:`Aiyagari (1994) showed that all this precautionary saving pushes the economy’s interest rate below what it would be with full insurance. But these models produce too little inequality at the top: here the richest 10% own about ${F.p(H.top10,0)}, versus roughly two-thirds in the US. They also produce too few hand-to-mouth households, which is what the next lesson fixes.`}
]});

/* ======================================================= hand-to-mouth & MPCs */
ML.add({id:'hand-to-mouth',title:'Hand-to-Mouth Households & Stimulus',min:10,lvl:'Intermediate',
sub:'About a third of US households spend whatever comes in, many of them with sizeable houses or pensions. Who receives a stimulus decides how much it works.',
keys:'hand to mouth wealthy hand to mouth kaplan violante weidner 2014 MPC stimulus checks targeting fiscal policy liquid illiquid assets',
learn:['Poor vs wealthy hand-to-mouth','Liquid vs illiquid wealth','Targeting stimulus','Why averages mislead'],
cheat:['<b>Hand-to-mouth</b> (HtM): little or no liquid savings, so spends most of any extra income.','Kaplan, Violante & Weidner (2014): about one-third of US households are HtM; over two-thirds of them are <b>wealthy HtM</b> (houses, retirement accounts, but no cash buffer).','Two-asset models (liquid + illiquid) match high MPCs that one-asset models miss.','Stimulus paid to high-MPC households boosts spending far more per dollar.'],
met:[['mpc','Spending per $1','dollar']],
draw(si,g){
  if(si===0)return g.stack(330,70,200,340,[['poor hand-to-mouth',10,'red'],['wealthy hand-to-mouth',20,'orange'],['not hand-to-mouth',70,'blue']],{fmt:v=>'≈'+v+'%',title:'US households (Kaplan, Violante & Weidner 2014)'});
  if(si===1)return g.stack(180,70,150,340,[['house',180,'brown'],['retirement',60,'purple'],['cash',2,'green']],{total:250,title:'Wealthy HtM: Dewi',fmt:v=>'$'+v+'k',labels:true})+g.stack(560,70,150,340,[['house',150,'brown'],['retirement',60,'purple'],['cash',40,'green']],{total:250,title:'Not HtM: Ani',fmt:v=>'$'+v+'k'});
  const all=E.stimulus(H,'all'),poor=E.stimulus(H,'poor'),rich=E.stimulus(H,'rich');
  return g.bars(150,90,560,280,[rich,all,poor],{labels:['to the wealthiest half','to everyone','to the poorest half'],c:['blue','purple','red'],fmt:v=>'$'+v.toFixed(2),gap:70,max:1})+g.T(430,70,'Spending per $1 of stimulus, simulated Nusa households',{a:'middle',cls:'b'});
},
steps:[
 {k:'setup',t:'A third live hand-to-mouth',short:'HtM',m:{mpc:'high'},
  b:'Kaplan, Violante and Weidner (2014) found that roughly one-third of US households are <b>hand-to-mouth</b>: they hold almost no liquid savings and spend most of any extra income. Surprisingly, most of them are not poor.'},
 {k:'insight',t:'The wealthy hand-to-mouth',short:'Wealthy HtM',
  b:'Dewi owns a house and a pension worth a lot, but has almost no cash. Her wealth is <b>illiquid</b>: selling a house to buy groceries makes no sense. So when a cheque arrives she spends most of it, just like a poor household. One-asset models (last lesson) miss her entirely; two-asset models with liquid and illiquid wealth catch her.'},
 {k:'insight',t:'Who gets the money matters',short:'Targeting',m:{mpc:`$${E.stimulus(H,'rich').toFixed(2)} → $${E.stimulus(H,'poor').toFixed(2)}`},
  b:`In our simulated households, $1 of stimulus sent to the wealthiest half adds about <b>$${E.stimulus(H,'rich').toFixed(2)}</b> of spending, but sent to the poorest half it adds about <b>$${E.stimulus(H,'poor').toFixed(2)}</b>. The total effect of fiscal policy depends on the <b>distribution</b> of MPCs, which a representative household can’t capture.`}
]});

/* ======================================================= HANK & TANK */
ML.add({id:'hank',title:'HANK & TANK: Monetary Policy With Real People',min:12,lvl:'Advanced',
sub:'In heterogeneous-agent New Keynesian models, rate cuts work mainly by raising people’s incomes, not by making them save less.',
keys:'HANK TANK HANC kaplan moll violante 2018 bilbiie direct indirect effects intertemporal substitution general equilibrium fiscal response',
learn:['Direct vs indirect effects of a rate cut','RANK: all direct','HANK: mostly indirect','TANK: a two-type shortcut'],
cheat:['<b>Direct effect</b>: lower rates make saving less attractive → people spend more now (intertemporal substitution).','<b>Indirect effect</b>: more spending → more jobs and wages → people with high MPCs spend that extra income.','RANK: virtually all of the effect is direct. Kaplan, Moll & Violante (2018), HANK: indirect effects far outweigh direct ones.','HANK: how the government’s budget reacts to the rate cut matters a lot. TANK (Galí et al. 2007; Bilbiie 2008): just two types, savers and hand-to-mouth.'],
met:[['mult','Multiplier','trend']],
hero:1,
draw(si,g){
  if(si===0)return g.box(200,150,240,70,'Direct','blue',{hot:1,sub:'saving pays less → spend now'})+g.box(660,150,260,70,'Indirect','green',{hot:1,sub:'more jobs & wages → spend more'})+g.box(430,330,180,60,'Rate cut','orange',{hot:1})+g.A(400,300,260,190,{c:'blue'})+g.A(460,300,600,190,{c:'green'});
  if(si===1)return g.stack(220,70,160,340,[['direct',95,'blue'],['indirect',5,'green']],{fmt:v=>'≈'+v+'%',title:'RANK'})+g.stack(520,70,160,340,[['direct',20,'blue'],['indirect',80,'green']],{fmt:v=>'≈'+v+'%',title:'HANK'})+g.T(430,450,'Shares are illustrative; the published result: in HANK indirect effects far outweigh direct ones.',{a:'middle',cls:'m'});
  const P=g.plot({x:100,y:50,w:600,h:330,xr:[0,.6],yr:[1,2.5],nx:6,ny:3,xl:'share of hand-to-mouth households (λ)',title:'TANK: spending multiplier of $1 of government purchases (toy)'});
  return P.svg+P.fn(l=>E.tank(l).mult,'purple',{w:3,from:0,to:.6})+P.pts([.33].map(l=>({x:l,y:E.tank(l).mult,c:'orange'})),7)+g.pill(P.sx(.33)+40,P.sy(E.tank(.33).mult)-16,`λ = ⅓ → ${E.tank(.33).mult.toFixed(2)}`,'orange')+ax(g,P,[1,1.5,2,2.5],v=>v.toFixed(1),[0,.1,.2,.3,.4,.5,.6],x=>F.p(x,0));
},
steps:[
 {k:'setup',t:'Two channels',short:'Channels',
  b:'A rate cut can raise spending two ways. <b>Directly</b>: saving pays less and borrowing costs less, so people bring spending forward (the logic of lesson 4.1). <b>Indirectly</b>: that first spending creates jobs and wages, and people spend their extra income, especially those with high MPCs.'},
 {k:'insight',t:'RANK vs HANK',short:'RANK vs HANK',
  b:'In the standard representative-agent model (RANK) the direct channel does practically all the work. Kaplan, Moll and Violante (2018) built a Heterogeneous Agent New Keynesian (<b>HANK</b>) model with realistic wealth and many hand-to-mouth households, and found that the indirect effects far outweigh the direct ones. Monetary policy works mainly by raising incomes, and how the government budget reacts to the rate cut becomes important too.'},
 {k:'math',t:'TANK: the two-type shortcut',short:'TANK',m:{mult:`${E.tank(.33).mult.toFixed(2)} at λ=⅓`},
  b:`Two-agent models (TANK: Galí, López-Salido & Vallés 2007; Bilbiie 2008) keep just two types: savers and hand-to-mouth spenders, with share λ. The bigger λ, the bigger the round-by-round spending loop. In this toy version, with a third of households hand-to-mouth, $1 of government spending creates about <b>$${E.tank(.33).mult.toFixed(2)}</b> of output. It captures much of HANK’s logic in a model simple enough for policy work.`}
]});

/* ======================================================= heterogeneous firms */
ML.add({id:'firm-dynamics',title:'Heterogeneous Firms: Entry, Exit & Credit',min:10,lvl:'Advanced',
sub:'Firms are born, grow and die at very different speeds. Small and young firms depend most on credit, so they feel monetary policy most.',
keys:'firm dynamics hopenhayn 1992 entry exit gertler gilchrist 1994 small firms monetary policy ottonello winberry 2020 default risk investment',
learn:['Firm entry and exit','Why small firms are credit-sensitive','Which firms respond most to rate cuts','Lumpy investment'],
cheat:['Hopenhayn (1992): firms differ in productivity; low-productivity firms exit, new ones enter; the economy is the result of this churn.','Gertler & Gilchrist (1994): after a tightening, <b>small firms’</b> sales and inventories fall much more than large firms’.','Ottonello & Winberry (2020): firms with <b>low default risk</b> respond most to rate cuts (their borrowing cost falls most).','Khan & Thomas, Winberry: investment is lumpy, so the timing of many firms’ projects shapes aggregate swings.'],
met:[['who','Most sensitive','user']],
draw(si,g){
  if(si===0){let s='';const R=U.rng(5);for(let i=0;i<40;i++){const x=80+R()*700,y=100+R()*280,r=4+Math.pow(R(),3)*30;s+=g.C(x,y,r,R()<.15?'red':R()<.3?'green':'blue',{op:.75})}return s+g.T(430,60,'Many firms, very different sizes: green = entrants, red = about to exit',{a:'middle',cls:'b'})}
  if(si===1)return g.bars(160,90,520,280,[1,3],{labels:['large firms','small firms'],c:['blue','red'],fmt:v=>'−'+v+'%',gap:120,max:4})+g.T(430,70,'Sales after a monetary tightening (illustrative, after Gertler & Gilchrist 1994)',{a:'middle',cls:'b'});
  return g.bars(160,90,520,280,[2.5,1],{labels:['low default risk','high default risk'],c:['green','orange'],fmt:v=>'+'+v+'%',gap:120,max:3})+g.T(430,70,'Investment after a rate cut (illustrative, after Ottonello & Winberry 2020)',{a:'middle',cls:'b'});
},
steps:[
 {k:'setup',t:'Churn',short:'Entry & exit',
  b:'Hopenhayn (1992) modelled an industry where firms differ in productivity: weak ones exit, new ones enter hoping to be strong, and survivors grow. The aggregate economy is the sum of this constant churn. Recessions kill weak firms and slow entry, which can leave scars for years.'},
 {k:'insight',t:'Small firms feel credit most',short:'Small firms',m:{who:'small firms'},
  b:'Small firms can’t issue bonds and rely on banks, often against collateral (lessons 11.1–11.2). Gertler and Gilchrist (1994) found that after the Fed tightens, small manufacturers’ sales and inventories fall much more than large firms’. That is the financial accelerator showing up in the data.'},
 {k:'insight',t:'Who responds to a rate cut',short:'Default risk',m:{who:'low-risk firms'},
  b:'Ottonello and Winberry (2020) found a twist: after a rate cut, firms with <b>low default risk</b> raise investment most, because their borrowing costs fall most; risky firms’ costs stay high. So the effect of monetary policy depends on how financial health is spread across firms, and can be weaker when many firms are fragile.'}
]});

/* ======================================================= granularity */
ML.add({id:'granularity',title:'Granularity: When Big Firms Move the Economy',min:10,lvl:'Advanced',
sub:'Shocks to individual firms don’t cancel out when a few giants are a big share of the economy. Gabaix calls it the granular hypothesis.',
keys:'granular hypothesis gabaix 2011 firm size distribution power law zipf idiosyncratic shocks aggregate volatility granular credit risk banks',
learn:['Why diversification usually works','Power-law firm sizes','The top 100 firms and US GDP','Granular credit risk in banks'],
cheat:['If an economy had many equal-sized firms, their individual shocks would average out (volatility shrinks like 1/√N).','Real firm sizes follow a <b>power law</b> (Zipf): a few giants. Then individual shocks shrink only like 1/ln N.','Gabaix (2011): idiosyncratic shocks to the 100 largest US firms explain about one-third of output-growth fluctuations.','Same logic for banks: big individual borrowers create <b>granular credit risk</b> (Galaasen, Jamilov, Juelsrud & Rey).'],
met:[['vol','Aggregate volatility','alert'],['top','Top 10 firms’ share','scale']],
draw(si,g){
  const P=g.plot({x:90,y:50,w:640,h:330,xr:[0,60],yr:[-.05,.05],nx:6,ny:4,xl:'year',title:'Aggregate growth from firm-specific shocks only (1,000 firms, each ±10% a year)'});
  let s=P.svg+P.clip(P.line(G0.series.map((v,i)=>[i,v]),'blue',{w:2.4}));
  if(si>=1)s+=P.clip(P.line(G1.series.map((v,i)=>[i,v]),'red',{w:2.4}));
  s+=g.T(P.sx(59),P.sy(.042),`equal firms: ±${F.p(G0.sdAgg,1)}`,{a:'end',cls:'b',c:'blue'});
  if(si>=1)s+=g.T(P.sx(59),P.sy(-.042),`Zipf (real-world) sizes: ±${F.p(G1.sdAgg,1)}`,{a:'end',cls:'b',c:'red'});
  return s+ax(g,P,[-.05,-.025,0,.025,.05],v=>F.p(v,1),[0,20,40,60]);
},
steps:[
 {k:'setup',t:'Diversification usually works',short:'Equal firms',m:{vol:`±${F.p(G0.sdAgg,1)}`},
  b:`Imagine 1,000 equal-sized firms, each hit by its own random shock of about ±10% a year. Good and bad luck cancel out: total output growth moves only about ±${F.p(G0.sdAgg,1)}. That is why textbook models assume only economy-wide shocks matter.`},
 {k:'insight',t:'But real firms are not equal',short:'Zipf',m:{vol:`±${F.p(G1.sdAgg,1)}`,top:F.p(G1.top10,0)},
  b:`Real firm sizes follow a power law: a few giants and a long tail of small firms. Give the same 1,000 firms Zipf sizes (the top 10 make up ${F.p(G1.top10,0)} of output here) and the same individual shocks, and aggregate growth now swings about <b>±${F.p(G1.sdAgg,1)}</b>, ${(G1.sdAgg/G0.sdAgg).toFixed(0)}× more. A strike, a hit product or a scandal at one giant moves the whole economy.`},
 {k:'history',t:'The evidence',short:'Gabaix',
  b:'Xavier Gabaix (2011) found that the idiosyncratic movements of the largest 100 US firms explain about one-third of the variation in US output growth. The idea carries to banks: when a bank’s loans are concentrated in a few big borrowers, one default can hit its capital hard, a risk Galaasen, Jamilov, Juelsrud and Rey call <b>granular credit risk</b>. Concentration matters for countries with a few dominant firms, Indonesia included.'}
]});

/* ======================================================= regions & global imbalances */
ML.add({id:'global-imbalances',title:'Regions, Countries & Global Imbalances',min:10,lvl:'Advanced',
sub:'Countries with deep financial markets attract the world’s precautionary savings. That helps explain US deficits and the safe-asset role of the dollar.',
keys:'global imbalances mendoza quadrini rios-rull 2009 financial development precautionary saving safe asset shortage caballero farhi gourinchas exorbitant privilege monetary union',
learn:['Precautionary saving across countries','Financial development and capital flows','The safe-asset shortage','Regions inside a currency union'],
cheat:['Mendoza, Quadrini & Ríos-Rull (2009): countries with <b>less developed</b> financial markets save more as a buffer and invest those savings in countries with deep markets → the US runs persistent deficits.','Caballero, Farhi & Gourinchas (2008): a worldwide <b>shortage of safe assets</b> pushes savings into US Treasuries and lowers global interest rates.','Links to the dollar’s “exorbitant privilege” (lesson 8.6).','Inside a currency union (e.g. euro area regions) there is no exchange rate to adjust, so fiscal transfers and labour mobility matter (Farhi & Werning).'],
met:[['flow','Savings flow','repeat']],
draw(si,g){
  if(si===0)return g.box(200,170,260,80,'Emerging economies','orange',{hot:1,sub:'thin markets, more risk → save more'})+g.A(330,170,530,170,{c:'green',w:2.4,l:'savings buy US assets'})+g.box(660,170,240,80,'United States','blue',{hot:1,sub:'deep markets → borrow, consume'})+g.panel(240,300,'Result',['US current-account deficit','emerging-market surpluses and FX reserves'],'yellow',{w:380});
  if(si===1)return g.stack(330,70,200,340,[['safe assets demanded',100,'red']],{total:100,title:'',fmt:()=>'',labels:false})+g.stack(330,70,200,340,[['safe assets supplied',70,'green']],{total:100,fmt:()=>'',labels:false})+g.T(570,200,'demand for safe assets',{cls:'b',c:'red'})+g.T(570,300,'supply of safe assets',{cls:'b',c:'green'})+g.T(570,330,'→ gap pushes safe yields down',{cls:'m'});
  return g.panel(110,100,'Two countries, two currencies',['bad shock in one → its currency falls','→ exports cheaper, adjustment'],'blue',{w:300})+g.panel(460,100,'Two regions, one currency',['no exchange rate to adjust','need transfers, migration,','  or long wage adjustment'],'orange',{w:300});
},
steps:[
 {k:'setup',t:'Precautionary saving, country by country',short:'Imbalances',m:{flow:'EM → US'},
  b:'Apply lesson 12.2 to whole countries. Mendoza, Quadrini and Ríos-Rull (2009) showed that countries with less developed financial markets, where people and firms can insure less, save more as a buffer and invest those savings abroad in countries with deep markets. The US borrows from the world not just because it spends, but because others want its safe assets.'},
 {k:'insight',t:'The safe-asset shortage',short:'Safe assets',
  b:'Caballero, Farhi and Gourinchas (2008) argued the world produces too few safe, liquid assets for all the saving that wants them. Savings pile into US Treasuries, pushing their yields down. This is the economics behind the dollar’s exorbitant privilege (lesson 8.6), and one reason global interest rates fell for decades.'},
 {k:'tradeoff',t:'Regions in one currency',short:'Currency unions',
  b:'The same tools study regions within a country or a currency union. A region hit by a bad shock can’t devalue its currency, so adjustment needs fiscal transfers, people moving, or slow wage cuts (Farhi & Werning). This is why the euro crisis (lesson 7.1) was so painful, and why Indonesia’s regions rely on central transfers.'}
]});
})();
