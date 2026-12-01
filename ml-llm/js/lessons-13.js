/* 13 · Experimentation: A/B tests, variance reduction, sequential testing, bandits, switchbacks, quasi-experiments */
(function(){const U=ML.U,ST=ML.ST;
const pct=(v,d=1)=>(v*100).toFixed(d)+'%';

/* ======================================================= 13.1 A/B testing */
ML.add({id:'ab-testing',title:'A/B Testing, End to End',min:13,lvl:'Intermediate',lab:'pvalue',
sub:'Randomise, measure, decide. How product teams run controlled experiments, and the checks that catch broken ones.',
keys:'ab test controlled experiment randomization causal inference confounding hashing bucketing sample ratio mismatch srm aa test guardrail novelty oec',
learn:['Why randomisation reveals causation','Designing a test: metric, unit, MDE, duration','Assignment by hashing and the analysis','Sanity checks (SRM, A/A) and common pitfalls'],
cheat:['Randomisation makes groups alike on everything (seen and unseen) except the treatment.','Decide the primary metric (OEC), unit, MDE, α, power and duration up front.','Assign with hash(user_id + experiment_id) mod 100: stable and independent across tests.','Report absolute and relative lift with a CI, not just p.','SRM check: χ² on the user split. A mismatch means the data are broken; don’t trust the result.','Watch guardrails (latency, errors, cancellations) and novelty effects.'],
met:[['stage','Stage','layers'],['res','Result','chart'],['check','Check','check']],
hero:3,
setup(){const nA=20000,nB=20000,pA=.100,pB=.107,se=Math.sqrt(pA*(1-pA)/nA+pB*(1-pB)/nB),d=pB-pA;this.ab={pA,pB,se,d,lo:d-1.96*se,hi:d+1.96*se,z:d/se,p:2*(1-ST.Phi(d/se))};
  const a=50600,b=49400,e=50000;this.srm=(a-e)**2/e+(b-e)**2/e;this.srmp=1-ST.chi2cdf(this.srm,1);
  this.steps[3].m={stage:'analysis',res:`+${(d*100).toFixed(1)} pts [${(this.ab.lo*100).toFixed(2)}, ${(this.ab.hi*100).toFixed(2)}]`,check:'p = '+this.ab.p.toFixed(3)};this.steps[4].m={stage:'sanity checks',check:`SRM p = ${ST.pfmt(this.srmp)}`}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Why not just compare users who used the feature?',{cls:'h'}));
    s.push(g.box(200,150,170,50,'engagement','purple',{sub:'(hidden cause)'}),g.box(90,280,160,50,'used feature','blue'),g.box(320,280,160,50,'retained','green'));
    s.push(g.A(170,175,110,253,{c:'purple'}),g.A(230,175,300,253,{c:'purple'}),g.A(170,280,240,280,{c:'edge',dash:1,l:'?'}));
    s.push(g.T(285,370,'confounding: engaged users both use features AND stay',{a:'middle',cls:'m'}));
    s.push(g.box(650,110,190,46,'randomise (coin flip)','orange'),g.A(650,133,580,200,{c:'orange'}),g.A(650,133,720,200,{c:'orange'}),g.box(580,230,140,50,'A: control','blue'),g.box(740,230,140,50,'B: treatment','orange'));
    s.push(g.panel(520,300,'Randomisation',['groups match on EVERYTHING,','seen and unseen, on average','→ the only systematic','difference is the treatment','→ difference in outcome = effect'],'green'));}
  else if(si===1){s.push(g.T(60,50,'Design before you launch',{cls:'h'}));
    [['Hypothesis','“Showing delivery time on','the menu raises orders”','yellow'],['Primary metric','orders per user (OEC)','+ guardrails: latency, refunds','blue'],['Unit','user (not session,','not page view)','purple'],['MDE, α, power','+2% relative, 0.05, 80%','→ n per arm (2.5)','orange'],['Duration','whole weeks, ≥ 1 business','cycle; fixed in advance','green']].forEach(([t,a,b,c],i)=>{const x=110+(i%3)*270,y=130+Math.floor(i/3)*170;s.push(g.box(x,y,220,90,[t],c,{fs:13}),g.T(x,y+16,a,{a:'middle',cls:'m'}),g.T(x,y+31,b,{a:'middle',cls:'m'}))});}
  else if(si===2){s.push(g.T(60,50,'Assignment: deterministic, random-looking',{cls:'h'}));
    s.push(g.box(130,140,170,50,'user_id 81723','gray'),g.A(215,140,285,140),g.box(400,140,220,50,'hash(id + "exp42")','purple',{sub:'e.g. MD5 / murmur'}),g.A(510,140,580,140),g.box(660,140,140,50,'mod 100 = 37','yellow'));
    s.push(g.R(160,230,560,40,{rx:8,fill:'var(--bg)',stroke:'var(--edge)',sw:1.4}),g.R(160,230,280,40,{rx:8,fill:'var(--blue-bg)',stroke:'var(--edge)',sw:1.4}),g.R(440,230,280,40,{rx:8,fill:'var(--orange-bg)',stroke:'var(--edge)',sw:1.4}),g.T(300,255,'0–49 → A',{a:'middle',cls:'b'}),g.T(580,255,'50–99 → B',{a:'middle',cls:'b'}),g.A(160+37*5.6,200,160+37*5.6,228,{c:'red'}));
    s.push(g.panel(60,300,'Why hashing?',['same user → same arm every visit, no lookup table','salt with the experiment id → arms independent across tests','ramp safely: 1% → 5% → 50% by widening the bucket range'],'blue',{w:500}));
    s.push(g.panel(600,300,'Log exposures',['count a user only when they','actually see the change','(triggered analysis)'],'yellow'));}
  else if(si===3){const {pA,pB,lo,hi,d}=this.ab;s.push(g.bars(90,90,240,220,[pA,pB],{labels:['A 10.0%  (n 20k)','B 10.7%  (n 20k)'],c:['blue','orange'],fmt:v=>pct(v),max:.13}));
    const X=v=>420+(v+.004)/.02*380;s.push(g.T(420,110,'difference B − A with 95% CI (percentage points)',{cls:'b'}),`<line x1="${X(-.004)}" x2="${X(.016)}" y1="180" y2="180" style="stroke:var(--line2)"/>`,`<line x1="${X(0)}" x2="${X(0)}" y1="140" y2="220" style="stroke:var(--red);stroke-dasharray:4 4"/>`,g.R(X(lo),170,X(hi)-X(lo),20,{rx:10,fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.4}),g.C(X(d),180,6,'orange'),g.T(X(lo),212,(lo*100).toFixed(2),{a:'middle',cls:'m'}),g.T(X(hi),212,(hi*100).toFixed(2),{a:'middle',cls:'m'}),g.T(X(0),236,'0',{a:'middle',c:'red',cls:'b'}));
    s.push(g.panel(420,270,'Read-out',[`absolute lift  +${(d*100).toFixed(1)} pts`,`relative lift  +${(d/pA*100).toFixed(0)}%  (CI ≈ +${(lo/pA*100).toFixed(0)}% to +${(hi/pA*100).toFixed(0)}%)`,`z = ${this.ab.z.toFixed(2)},  p = ${this.ab.p.toFixed(3)}`,'decision: ship if the CI clears','your MDE and guardrails are fine'],'green'));}
  else if(si===4){s.push(g.T(60,50,'Sample ratio mismatch: the most useful alarm',{cls:'h'}));
    s.push(g.bars(90,100,260,200,[50600,49400],{labels:['A: 50,600','B: 49,400'],c:['blue','orange'],fmt:false,max:52000}),g.T(220,330,'designed split 50 / 50',{a:'middle',cls:'m'}));
    s.push(g.panel(420,90,'χ² goodness of fit',['expected 50,000 / 50,000',`χ² = ${this.srm.toFixed(1)},  p = ${ST.pfmt(this.srmp)}`,'','a 1.2% imbalance on 100k users','is NOT chance: something drops','users from one arm'],'red'));
    s.push(g.panel(420,260,'Typical causes',['B is slower → bots / users bounce','  before logging','redirects, caching, bot filters','a bug in the assignment code','→ fix it; do not trust the result'],'yellow'));
    s.push(g.panel(60,370,'A/A tests',['run the platform with identical arms: ~5% of metrics should be "significant", p-values uniform'],'blue',{w:740}));}
  else{s.push(g.T(60,50,'Pitfalls that break real experiments',{cls:'h'}));
    [['Novelty / primacy','users click new things just because they are new; check the effect over time','orange'],['Wrong unit of analysis','randomise users but count page views → SE too small','red'],['Ratio metrics','CTR = clicks / views per user: use the delta method or bootstrap','purple'],['Interference','users affect each other (marketplaces, social) → 3.5','blue'],['Peeking','stopping as soon as p < .05 → 3.3','pink'],['Many metrics','one primary decision metric; correct the rest (2.6)','green']].forEach(([t,d,c],i)=>{const y=90+i*62;s.push(g.box(160,y+20,200,44,t,c,{fs:11.5}),g.T(275,y+24,d,{cls:'m'}))});}
  return s.join('');
},
steps:[
 {k:'problem',t:'Correlation is not causation',short:'Why randomise',m:{stage:'idea'},
  b:'Users who use a feature retain better. Does the feature cause retention? Maybe engaged users simply do both: a <b>confounder</b>.\n\nA controlled experiment removes the doubt. Flip a coin for each user: <b>randomisation</b> balances every characteristic, measured or not, between the groups on average. Any systematic difference in outcome must then be caused by the treatment.'},
 {k:'setup',t:'Design before you launch',short:'Design',m:{stage:'design'},
  b:'Write down the hypothesis and one <b>primary metric</b> (Kohavi calls it the overall evaluation criterion, OEC), plus <b>guardrail</b> metrics that must not get worse. Choose the randomisation <b>unit</b> (usually the user).\n\nThen set MDE, α and power to get the sample size (2.5) and a fixed <b>duration</b> in whole weeks. Fixing these in advance is what keeps the error rates honest.'},
 {k:'technique',t:'Assignment by hashing',short:'Assignment',m:{stage:'running'},
  b:'Large platforms assign users with a hash: <code>hash(user_id + experiment_id) mod 100</code>. The same user always lands in the same arm without a database lookup, and salting with the experiment id keeps different experiments independent, so thousands can run at once.\n\nRoll out gradually (1% → 50%) by widening the bucket range, and log an <b>exposure</b> event when a user actually sees the change.'},
 {k:'solution',t:'Analysis: lift with a confidence interval',short:'Analysis',
  b:'Compare the arms with the right test (2.2) and report the <b>absolute and relative lift with a confidence interval</b>, not only a p-value.\n\nHere B lifts conversion from 10.0% to 10.7%: +7% relative, p ≈ 0.02, but the CI runs from about +1% to +13% relative. Whether to ship depends on whether that range is worth it, and on the guardrails.',
  tip:['Try it','The Lab’s p-value machine simulates this read-out thousands of times for any true lift and sample size.']},
 {k:'insight',t:'Sanity checks: SRM and A/A',short:'SRM',
  b:'Before reading any result, check the <b>sample ratio</b>. A 50/50 design that delivers 50,600 vs 49,400 users fails a χ² test with p ≈ 0.0001. Something (slow pages, bot filtering, a redirect, a bug) is dropping users from one arm, and the result is untrustworthy.\n\nTeams at Microsoft, LinkedIn and Booking report SRM as one of the most common ways experiments break. Regular <b>A/A tests</b> check the whole pipeline: about 5% of metrics should come out “significant” and p-values should be uniform.'},
 {k:'tradeoff',t:'Pitfalls',short:'Pitfalls',m:{stage:'interpretation',check:'design matters'},
  b:'<b>Novelty effects</b> fade; plot the lift by day. Analysing at a finer unit than you randomised (page views instead of users) underestimates the SE. <b>Ratio metrics</b> need the delta method or bootstrap.\n\nWhen users interact (marketplaces, social networks) the groups contaminate each other, which needs switchback or cluster designs (3.5). And stopping early when p dips below 0.05 inflates false positives, as the next two lessons show.'}
]});

/* ======================================================= 13.2 CUPED */
ML.add({id:'cuped',title:'Variance Reduction with CUPED',min:10,lvl:'Advanced',
sub:'Use what you knew about each user before the test to cancel out noise, and get the same answer with far fewer users.',
keys:'cuped variance reduction pre-experiment covariate control variates regression adjustment ancova stratification sensitivity',
learn:['Why noisy metrics need huge samples','Pre-period behaviour predicts the outcome','The CUPED adjustment Y − θ(X − X̄)','Variance falls by ρ²: same answer, fewer users'],
cheat:['Y_cuped = Y − θ(X − mean(X)), with θ = cov(X, Y) / var(X).','X must be unaffected by the treatment: use pre-experiment data.','Var(Y_cuped) = Var(Y)(1 − ρ²). ρ = 0.7 → 51% less variance → ~half the users.','Unbiased: E[X] is the same in both arms thanks to randomisation.','Generalisations: regression adjustment, CUPAC (ML predictions as X), stratification.'],
met:[['rho','Correlation ρ','link'],['var','Variance','chart'],['n','Users needed','user']],
hero:2,
setup(){const r=U.rng(29);this.d=U.range(260).map(()=>{const x=Math.max(0,8+U.gauss(r)*4);const y=Math.max(0,2+x*.8+U.gauss(r)*2.6);return {x,y}});const X=this.d.map(p=>p.x),Y=this.d.map(p=>p.y),mx=ST.mean(X),my=ST.mean(Y);
  const cov=this.d.reduce((s,p)=>s+(p.x-mx)*(p.y-my),0)/(this.d.length-1);this.th=cov/ST.vari(X);this.mx=mx;this.my=my;this.rho=cov/Math.sqrt(ST.vari(X)*ST.vari(Y));this.adj=this.d.map(p=>p.y-this.th*(p.x-mx));this.vY=ST.vari(Y);this.vA=ST.vari(this.adj);
  this.steps[1].m={rho:this.rho.toFixed(2)};this.steps[2].m={var:`${this.vY.toFixed(1)} → ${this.vA.toFixed(1)}`};this.steps[3].m={n:`× ${(this.vA/this.vY).toFixed(2)}`}},
draw(si,g){const s=[];
  if(si===0){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,30],yr:[0,60],xl:'orders per user during the test (Y)',grid:false});s.push(P.svg,ST.bars(g,P,ST.hist(this.d.map(p=>p.y),0,30,30),0,30,'blue'),ST.vl(g,P,this.my,'red','mean '+this.my.toFixed(1),{dash:1}),ST.xt(g,P,[0,10,20,30]));
    s.push(g.panel(610,50,'Most variance is "who"',['heavy users order a lot','with or without your','change','','that between-user','spread swamps a +2%','effect → huge n needed'],'red'));}
  else if(si===1||si===2){const P=ST.plot(g,{x:60,y:40,w:470,h:380,xr:[0,22],yr:si===1?[0,30]:[-4,30],xl:'orders in the 4 weeks BEFORE the test (X)',yl:si===1?'orders during the test (Y)':'adjusted Y',grid:false});s.push(P.svg);
    if(si===1){s.push(P.pts(this.d.map(p=>({x:p.x,y:p.y,c:'blue'})),3.4),P.fn(x=>this.my+this.th*(x-this.mx),'orange',{w:3}));s.push(g.panel(560,50,'Past predicts future',[`correlation ρ = ${this.rho.toFixed(2)}`,'','slope θ = cov(X,Y)/var(X)',`= ${this.th.toFixed(2)}`,'','X is measured before','assignment, so the','treatment can’t touch it'],'orange'))}
    else{this.d.forEach((p,i)=>s.push(`<line x1="${P.sx(p.x).toFixed(1)}" x2="${P.sx(p.x).toFixed(1)}" y1="${P.sy(p.y).toFixed(1)}" y2="${P.sy(this.adj[i]).toFixed(1)}" style="stroke:var(--line2);stroke-width:.8"/>`));s.push(P.pts(this.d.map((p,i)=>({x:p.x,y:this.adj[i],c:'green'})),3.4),P.line([[0,this.my],[22,this.my]],'orange',{w:2.4}));
      s.push(g.panel(560,50,'CUPED adjustment',['Y′ = Y − θ (X − X̄)','','slide each user by what','their history predicted','',`variance ${this.vY.toFixed(1)} → ${this.vA.toFixed(1)}`,`(−${((1-this.vA/this.vY)*100).toFixed(0)}%)`,'','same mean: still unbiased'],'green'))}}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,1],yr:[0,1],xl:'correlation ρ between pre-period X and outcome Y',yl:'users needed (relative)',ticks:1,nx:5,ny:5});s.push(P.svg,ST.area(g,P,r=>1-r*r,0,1,'green',.15),P.fn(r=>1-r*r,'green',{w:3}));
    [[.3,'0.3'],[.5,'0.5'],[.7,'0.7'],[.9,'0.9']].forEach(([r,l])=>s.push(g.C(P.sx(r),P.sy(1-r*r),5,'orange'),g.T(P.sx(r)+6,P.sy(1-r*r)-8,`ρ ${l}: ${((1-r*r)*100).toFixed(0)}%`,{cls:'b'})));
    s.push(g.panel(580,60,'Var × (1 − ρ²)',['variance and therefore','sample size shrink by','the factor 1 − ρ²','','ρ = 0.7 → half the users','  or half the duration','','Microsoft reported','~50% reductions on','Bing metrics (2013)'],'green'));}
  else{s.push(g.T(60,50,'The variance-reduction family',{cls:'h'}));
    [['Stratification / post-stratification','analyse within segments (country, platform), then combine','blue'],['CUPED','one pre-period covariate, θ = cov / var','green'],['Regression adjustment (ANCOVA)','many covariates in a linear model; interactions for safety','purple'],['CUPAC / ML predictions','use a model’s forecast of Y as the covariate','orange'],['Capping & transformations','winsorise heavy tails before anything else (1.2)','yellow']].forEach(([t,d,c],i)=>{const y=90+i*68;s.push(g.box(210,y+20,300,46,t,c,{fs:11.5}),g.T(375,y+24,d,{cls:'m'}))});
    s.push(g.T(60,455,'Rule: covariates must be measured BEFORE assignment, or the adjustment can absorb the treatment effect.',{cls:'b',c:'red'}));}
  return s.join('');
},
steps:[
 {k:'problem',t:'Noise hides small effects',short:'Noise',m:{rho:'—',var:'high'},
  b:'A typical metric such as orders per user varies enormously between people: some order once a month, some daily. That between-user spread is the σ in the sample-size formula, and it makes small lifts expensive to detect.\n\nBut much of it is predictable. We know who the heavy users were before the test started.'},
 {k:'insight',t:'The past predicts the future',short:'Pre-period',
  b:'Plot each user’s orders in the weeks <b>before</b> the experiment (X) against orders <b>during</b> it (Y). They are strongly correlated.\n\nBecause X was measured before random assignment, the treatment cannot have affected it, and randomisation makes its average the same in both arms. That makes it a perfect <b>control variate</b>.'},
 {k:'solution',t:'Subtract what history predicts',short:'Adjust',
  b:'<b>CUPED</b> (Controlled-experiment Using Pre-Experiment Data, Deng, Xu, Kohavi & Walker, 2013) replaces Y with <code>Y − θ(X − X̄)</code>, where θ = cov(X, Y)/var(X) is the regression slope.\n\nHeavy users are slid down, light users up. The mean is unchanged, so the treatment effect estimate stays unbiased, but the spread collapses. Then run the usual t-test on the adjusted values.'},
 {k:'math',t:'Variance shrinks by 1 − ρ²',short:'1 − ρ²',
  b:'The adjusted metric has variance <code>Var(Y)·(1 − ρ²)</code>. With ρ = 0.7 that is 51% of the original, so the same power needs about half the users or half the duration.\n\nThe Microsoft authors reported variance reductions around 50% for some Bing metrics. Booking, Netflix, Airbnb and most experimentation platforms now ship CUPED or a variant by default.'},
 {k:'recap',t:'The wider family',short:'Family',m:{rho:'—',var:'—',n:'—'},
  b:'CUPED is one member of a family: stratification, regression adjustment with several covariates, and <b>CUPAC</b>, which uses a machine-learning forecast of Y as the covariate.\n\nThe one hard rule: covariates must be measured before assignment. Adjusting for something the treatment can influence (like in-test sessions) can hide or fake an effect.'}
]});

/* ======================================================= 13.3 sequential testing */
ML.add({id:'sequential-testing',title:'Peeking & Sequential Testing',min:12,lvl:'Advanced',lab:'peeking',
sub:'Checking results every day and stopping at the first p < 0.05 can triple your false positives. Here is how to peek safely.',
keys:'peeking optional stopping sequential testing group sequential alpha spending obrien fleming pocock always valid p-value msprt confidence sequence',
learn:['Why repeated looks inflate false positives','How bad it gets as you peek more','Group-sequential designs and alpha spending','Always-valid p-values and confidence sequences'],
cheat:['A fixed-horizon test is valid only if you look once, at the planned n.','Stopping at the first p < 0.05 over 20 looks gives ~25% false positives.','Group sequential: a few planned looks with stricter boundaries (O’Brien–Fleming spends little α early).','mSPRT / confidence sequences: valid at every moment, at the cost of some power.','Bayesian monitoring also needs a decision rule chosen in advance.'],
met:[['looks','Looks','eye'],['fpr','False-positive rate','alert'],['rule','Boundary','tool']],
hero:1,
setup(){const K=100,N=2000;
  /* exact per-L false-positive rates with L equally spaced looks */
  const r2=U.rng(91);const Ls=[1,2,3,5,10,20,50,100];this.fpr={};const paths=U.range(N).map(()=>{let S=0;return U.range(K).map(()=>S+=U.gauss(r2))});
  Ls.forEach(L=>{let c=0;paths.forEach(p=>{for(let i=1;i<=L;i++){const k=Math.round(i*K/L);if(Math.abs(p[k-1]/Math.sqrt(k))>1.96){c++;break}}});this.fpr[L]=c/N});
  for(const p of paths){const zs=p.map((v,i)=>v/Math.sqrt(i+1));const k=zs.findIndex(z=>Math.abs(z)>1.96);if(k>=4&&k<=12&&Math.abs(zs[K-1])<.8){this.ex=zs;this.exk=k;break}}
  if(!this.ex){this.ex=paths[0].map((v,i)=>v/Math.sqrt(i+1));this.exk=-1}
  this.steps[0].m={looks:'daily, 30 days',fpr:'—',rule:'p < 0.05 at any look'};this.steps[1].m={looks:'1 → 100',fpr:`${pct(this.fpr[1])} → ${pct(this.fpr[100])}`,rule:'naive 1.96'}},
draw(si,g){const s=[];
  if(si===0){const P=ST.plot(g,{x:70,y:40,w:530,h:380,xr:[0,30],yr:[0,1],xl:'day of an A/A test (no real effect)',yl:'p-value so far',ticks:1,nx:6,ny:5});const ps=this.ex.slice(0,30).map(z=>2*(1-ST.Phi(Math.abs(z))));
    s.push(P.svg,g.R(P.x,P.sy(.05),P.w,P.sy(0)-P.sy(.05),{fill:'var(--red-bg)',op:.9}),P.line([[1,.05],[30,.05]],'red',{cls:'dash'}),P.line(ps.map((p,i)=>[i+1,p]),'blue',{w:2.6}),P.pts(ps.map((p,i)=>({x:i+1,y:p,c:p<.05?'red':'blue'})),3.5));
    if(this.exk>=0&&this.exk<30)s.push(g.pill(P.sx(this.exk+1),P.sy(.05)-30,`day ${this.exk+1}: p < 0.05, "ship it!"`,'red',{fs:10}));
    s.push(g.panel(630,50,'The peeking problem',['p-values wander','even with no effect','','check daily, stop at','the first p < 0.05','→ you will often stop','on a random dip'],'red'));}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,100],yr:[0,.5],xl:'number of equally spaced looks',yl:'false-positive rate',ticks:1,nx:5,ny:5});const Ls=[1,2,3,5,10,20,50,100];
    s.push(P.svg,P.line([[0,.05],[100,.05]],'green',{cls:'dash'}),g.T(P.sx(98),P.sy(.05)-6,'promised 5%',{a:'end',c:'green',cls:'b'}),P.line(Ls.map(L=>[L,this.fpr[L]]),'red',{w:3}));
    Ls.forEach(L=>{if([1,5,20,100].includes(L))s.push(g.C(P.sx(L),P.sy(this.fpr[L]),5,'red'),g.T(P.sx(L)+(L===100?-8:7),P.sy(this.fpr[L])-9,`${L}: ${pct(this.fpr[L],0)}`,{a:L===100?'end':'start',cls:'b'}))});
    s.push(g.panel(580,60,'Simulated A/A tests',['2,000 tests, no real effect','stop at the first look','with |z| > 1.96','','more looks →','more false wins','','(grows without limit)'],'red'));}
  else if(si===2){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,1],yr:[0,5],xl:'information fraction (share of planned sample)',yl:'|z| needed to stop',ticks:1,nx:5,ny:5});
    const obf=[4.562,3.226,2.634,2.281,2.040],poc=2.413;const fr=[.2,.4,.6,.8,1];s.push(P.svg,P.line([[0,1.96],[1,1.96]],'gray',{cls:'dash'}),g.T(P.sx(.02),P.sy(1.96)+14,'fixed test 1.96 (one look only)',{c:'gray',cls:'b'}));
    s.push(P.line(fr.map((f,i)=>[f,obf[i]]),'blue',{w:2.6}),P.pts(fr.map((f,i)=>({x:f,y:obf[i],c:'blue'})),5),P.line(fr.map(f=>[f,poc]),'orange',{w:2.6}),P.pts(fr.map(f=>({x:f,y:poc,c:'orange'})),5));
    s.push(g.T(P.sx(.21),P.sy(4.56),'O’Brien–Fleming',{c:'blue',cls:'b'}),g.T(P.sx(.42),P.sy(poc)+18,'Pocock',{c:'orange',cls:'b'}));
    s.push(g.panel(580,60,'Group sequential (5 looks)',['overall α stays 5%','','O’Brien–Fleming:','very strict early,','≈ 1.96 at the end','(spends little α early)','','Pocock: same bar each','look; easier early stops'],'blue'));}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,1000],yr:[-3,5],xl:'users per arm (thousands)',yl:'estimated lift (%)',ticks:1,nx:5,ny:4});const rho=50,al=.05,sg=9.7,tl=2;
    const cs=n=>Math.sqrt((n+rho)*(Math.log((n+rho)/rho)+2*Math.log(1/al)))/n*sg,ci=n=>1.96*sg/Math.sqrt(n);
    const band=(f,c,op)=>{const up=[],dn=[];for(let n=10;n<=1000;n+=5){up.push([P.sx(n),P.sy(Math.min(5,tl+f(n)))]);dn.unshift([P.sx(n),P.sy(Math.max(-3,tl-f(n)))])}return g.poly(up.concat(dn),c,op)};
    const cross=f=>{for(let n=10;n<=1000;n++)if(tl-f(n)>0)return n;return null},nc=cross(ci),ns=cross(cs);
    s.push(P.svg,band(cs,'purple',.22),band(ci,'blue',.3),P.line([[0,tl],[1000,tl]],'green',{cls:'dash'}),P.line([[0,0],[1000,0]],'red',{w:1.6}),g.T(P.sx(990),P.sy(tl)-8,'true lift 2%',{a:'end',c:'green',cls:'b'}),g.T(P.sx(20),P.sy(4.6),'confidence sequence (valid at every n)',{c:'purple',cls:'b'}),g.T(P.sx(170),P.sy(3.5)+4,'fixed 95% CI (valid at one planned n)',{c:'blue',cls:'b'}));
    if(nc)s.push(g.C(P.sx(nc),P.sy(0),5,'blue'));if(ns)s.push(g.C(P.sx(ns),P.sy(0),5,'purple'),g.T(P.sx(ns)+6,P.sy(0)+16,'band clears 0',{c:'purple',cls:'b',size:10}));
    s.push(g.panel(580,60,'Always-valid inference',['mSPRT / confidence','sequences (Johari et al.)','','valid at EVERY moment:','stop whenever the band','excludes 0','','price: wider bands,','so a bit less power'],'purple'));}
  else{s.push(g.T(60,50,'Monitoring without fooling yourself',{cls:'h'}));
    [['Look once','fixed horizon; dashboards for guardrails only','gray'],['Planned looks','group sequential with an α-spending function','blue'],['Look any time','mSPRT / confidence sequences (Optimizely, Eppo, Statsig…)','purple'],['Bayesian','fix the decision rule (e.g. expected loss < threshold) up front','green'],['Always allowed','stop early for HARM on guardrails (with a stricter bar)','red']].forEach(([t,d,c],i)=>{const y=90+i*70;s.push(g.box(160,y+20,200,46,t,c,{fs:12}),g.T(275,y+24,d,{cls:'m'}))});}
  return s.join('');
},
steps:[
 {k:'problem',t:'The peeking problem',short:'Peeking',
  b:'You launch a test and check the dashboard every morning. On day 9 the p-value dips under 0.05 and you stop to celebrate. But this is an <b>A/A test</b>: nothing changed.\n\nUnder H₀, the p-value path wanders randomly. A fixed-horizon test promises 5% false positives only if you look <b>once</b>, at the planned sample size. Each extra look is another lottery ticket.'},
 {k:'math',t:'How bad does it get?',short:'How bad',
  b:'Simulate thousands of A/A tests and stop each at its first |z| > 1.96. With one look the false-positive rate is 5%. With 5 looks it is roughly 1 in 8, with 20 looks nearly 1 in 4, and it keeps climbing as looks become more frequent.\n\nEvan Miller’s 2010 post “How Not To Run an A/B Test” made this famous among product teams.',
  tip:['Try it','The Lab’s peeking simulator lets you set the number of looks and switch on a sequential boundary to see the damage disappear.']},
 {k:'solution',t:'Group sequential designs',short:'α spending',m:{looks:'5 planned',fpr:'5%',rule:'O’Brien–Fleming'},
  b:'If you know you will look, say, 5 times, use stricter thresholds at each look so the <b>total</b> false-positive rate stays at 5%. This comes from clinical trials, where stopping early saves lives.\n\n<b>O’Brien–Fleming</b> boundaries are very strict early (|z| > 4.56 at the first look) and close to 1.96 at the end, so you lose almost no power. <b>Pocock</b> uses the same bar (2.41) every time. Alpha-spending functions (Lan–DeMets) allow flexible look times.'},
 {k:'solution',t:'Always-valid p-values',short:'mSPRT',m:{looks:'continuous',fpr:'≤ 5%',rule:'confidence sequence'},
  b:'For dashboards that update continuously, use <b>always-valid inference</b>: the mixture sequential probability ratio test (mSPRT) and <b>confidence sequences</b>. Their guarantee holds at every moment, so you may stop whenever the band excludes zero.\n\nJohari et al. built this for Optimizely in 2015; many experimentation platforms now offer it. The cost is a wider band than a fixed CI, so slightly lower power at any fixed n.'},
 {k:'recap',t:'Rules for monitoring',short:'Rules',m:{rule:'decide in advance'},
  b:'Pick one approach before launch: look once; or plan a few looks with α spending; or use always-valid methods; or a Bayesian rule fixed in advance. Bayesian monitoring is not automatically immune: stopping on “P(B > A) > 95%” also inflates errors if the rule is ad hoc.\n\nOne exception is always fine: stop early for <b>harm</b>, when guardrails such as crashes or cancellations clearly get worse.'}
]});

/* ======================================================= 13.4 bandits */
ML.add({id:'bandits',title:'Multi-Armed Bandits',min:13,lvl:'Advanced',lab:'bandit',
sub:'Learn and earn at the same time: shift traffic toward the winner while the test is still running. ε-greedy, UCB and Thompson sampling.',
keys:'multi armed bandit explore exploit epsilon greedy ucb upper confidence bound thompson sampling regret contextual bandit',
learn:['The explore–exploit trade-off','ε-greedy and UCB','Thompson sampling with Beta posteriors','Regret, and when to use a bandit instead of an A/B test'],
cheat:['Regret = reward lost vs always playing the best arm.','ε-greedy: explore at random ε of the time; simple but keeps wasting.','UCB1: play the arm with the highest mean + √(2 ln t / nᵢ): optimism under uncertainty.','Thompson: sample a rate from each arm’s posterior, play the largest; near-optimal and easy.','A/B tests: clean inference on effect size. Bandits: maximise reward, weaker inference.','Contextual bandits choose per user using features.'],
met:[['algo','Algorithm','gear'],['pulls','Pulls','repeat'],['regret','Regret','alert']],
hero:3,
setup(){const p=[.04,.055,.07];this.p=p;const T=3000,R=24,best=Math.max(...p);
  const run=(algo,seed)=>{const r=U.rng(seed);const n=[0,0,0],w=[0,0,0];const reg=[];let cr=0;for(let t=1;t<=T;t++){let a;
      if(algo==='ab')a=(t-1)%3;else if(algo==='eps'){a=r()<.1||t<=3?Math.floor(r()*3):[0,1,2].reduce((b,i)=>w[i]/n[i]>w[b]/n[b]?i:b,0)}
      else if(algo==='ucb'){a=t<=3?t-1:[0,1,2].reduce((b,i)=>w[i]/n[i]+Math.sqrt(2*Math.log(t)/n[i])>w[b]/n[b]+Math.sqrt(2*Math.log(t)/n[b])?i:b,0)}
      else{const th=[0,1,2].map(i=>ST.betaS(r,1+w[i],1+n[i]-w[i]));a=th.indexOf(Math.max(...th))}
      n[a]++;if(r()<p[a])w[a]++;cr+=best-p[a];if(t%30===0)reg.push(cr)}return {reg,n,w}};
  this.algos=[['ab','A/B split (equal)','gray'],['eps','ε-greedy (ε = 0.1)','orange'],['ucb','UCB1','blue'],['ts','Thompson sampling','green']];
  this.res={};this.algos.forEach(([k])=>{const runs=U.range(R).map(i=>run(k,1000+i*7+k.length));this.res[k]={reg:runs[0].reg.map((_,j)=>ST.mean(runs.map(q=>q.reg[j]))),n:[0,1,2].map(i=>ST.mean(runs.map(q=>q.n[i])))}});
  const r=U.rng(5);const n=[0,0,0],w=[0,0,0];this.snap={};for(let t=1;t<=1000;t++){const th=[0,1,2].map(i=>ST.betaS(r,1+w[i],1+n[i]-w[i]));const a=th.indexOf(Math.max(...th));n[a]++;if(r()<p[a])w[a]++;if(t===60||t===1000)this.snap[t]={n:n.slice(),w:w.slice()}}
  const r3=U.rng(8);const n3=[0,0,0],w3=[0,0,0];for(let t=1;t<=400;t++){const a=t<=3?t-1:[0,1,2].reduce((b,i)=>w3[i]/n3[i]+Math.sqrt(2*Math.log(t)/n3[i])>w3[b]/n3[b]+Math.sqrt(2*Math.log(t)/n3[b])?i:b,0);n3[a]++;if(r3()<p[a])w3[a]++}this.ucbS={n:n3,w:w3,t:400};
  const r4=U.rng(12);const n4=[0,0,0],w4=[0,0,0];for(let t=1;t<=400;t++){const a=r4()<.1||t<=3?Math.floor(r4()*3):[0,1,2].reduce((b,i)=>w4[i]/n4[i]>w4[b]/n4[b]?i:b,0);n4[a]++;if(r4()<p[a])w4[a]++}this.epsS={n:n4,w:w4};
  this.steps[4].m={algo:'all four',pulls:'3,000 × 24 runs',regret:this.algos.map(([k])=>this.res[k].reg.at(-1).toFixed(0)).join(' / ')}},
draw(si,g){const s=[];const arms=['A','B','C'],cols=['blue','orange','green'];
  if(si===0){s.push(g.T(60,50,'Three variants of a banner. Which converts best? Every impression costs.',{cls:'h'}));
    arms.forEach((a,i)=>{const x=150+i*250;s.push(g.R(x-70,100,140,170,{rx:16,fill:`var(--${cols[i]}-bg)`,stroke:'var(--edge)',sw:2}),g.R(x-45,125,90,60,{rx:8,fill:'var(--bg)',stroke:'var(--edge)',sw:1.5}),g.T(x,165,'?',{a:'middle',cls:'h',size:30}),g.T(x,225,'arm '+a,{a:'middle',cls:'h'}),g.T(x,250,`true rate ${pct(this.p[i])} (hidden)`,{a:'middle',cls:'m'}))});
    s.push(g.panel(60,310,'Explore',['try arms to learn their rates','cost: pulls spent on bad arms'],'blue'));s.push(g.panel(330,310,'Exploit',['play the arm that looks best now','risk: locking onto a lucky loser'],'orange'));s.push(g.panel(600,310,'Regret',['Σ (best rate − rate played)','= conversions given away'],'red'));}
  else if(si===1||si===2){const S=si===1?this.epsS:this.ucbS;const P=ST.plot(g,{x:60,y:40,w:480,h:380,xr:[-.5,2.5],yr:[0,.13],yl:'conversion rate',grid:false});s.push(P.svg);
    arms.forEach((a,i)=>{const m=S.w[i]/S.n[i],u=si===2?Math.sqrt(2*Math.log(400)/S.n[i]):0;s.push(g.R(P.sx(i-.25),P.sy(m),P.sx(.25)-P.sx(-.25),P.sy(0)-P.sy(m),{rx:3,fill:`color-mix(in srgb,var(--${cols[i]}) 55%,var(--mixbase))`,stroke:'var(--edge)',sw:1.2}),
      P.line([[i-.3,this.p[i]],[i+.3,this.p[i]]],'red',{cls:'dash',w:1.6}),g.T(P.sx(i),P.y+P.h+16,`${a}: ${S.n[i]} pulls`,{a:'middle',cls:'b'}));
      if(si===2)s.push(g.R(P.sx(i-.25),P.sy(Math.min(.13,m+u)),P.sx(.25)-P.sx(-.25),P.sy(m)-P.sy(Math.min(.13,m+u)),{rx:3,fill:`var(--${cols[i]})`,op:.18,stroke:`var(--${cols[i]})`,dash:'4 3'}),g.T(P.sx(i),P.sy(Math.min(.13,m+u))+(m+u>.13?14:-6),'UCB '+(m+u).toFixed(3),{a:'middle',cls:'b',size:10}))});
    s.push(g.T(P.x+P.w-4,P.y+16,'red dash = true rate',{a:'end',c:'red',cls:'b',size:10}));
    s.push(si===1?g.panel(570,50,'ε-greedy (after 400)',['with prob. 1 − ε: play the','best-looking arm','with prob. ε: random arm','','+ dead simple','- explores bad arms forever','  at the same rate','- can lock on early luck'],'orange'):g.panel(570,50,'UCB1 (Auer et al. 2002)',['score = mean + √(2 ln t / nᵢ)','','rarely-tried arms get a','big bonus: optimism','under uncertainty','','bonus shrinks as an arm','is pulled; regret grows','only like log t'],'blue'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,.15],yr:[0,90],xl:'conversion rate',yl:'posterior density',grid:false});s.push(P.svg,ST.xt(g,P,[0,.05,.1,.15],v=>pct(v,0)));
    [[60,'dash'],[1000,null]].forEach(([t,cls])=>{const S=this.snap[t];arms.forEach((a,i)=>s.push(P.fn(x=>ST.betapdf(x,1+S.w[i],1+S.n[i]-S.w[i]),cols[i],{w:cls?1.6:2.8,cls:cls||'',n:300,op:cls?.7:1})))});
    const S=this.snap[1000];arms.forEach((a,i)=>{const m=(1+S.w[i])/(2+S.n[i]);s.push(g.T(P.sx(m),P.sy(Math.min(86,ST.betapdf(m,1+S.w[i],1+S.n[i]-S.w[i])))-8,`${a} (${S.n[i]})`,{a:'middle',c:cols[i],cls:'b'}))});
    s.push(g.panel(610,50,'Thompson sampling',['each arm: Beta posterior','(11.5)','','each visitor:','  draw one θ per arm','  play the largest','','dashed: after 60 visitors','solid: after 1,000','winner C gets most traffic','A is rarely played'],'green'));}
  else if(si===4){const P=ST.plot(g,{x:70,y:40,w:500,h:370,xr:[0,3000],yr:[0,40],xl:'visitors',yl:'cumulative regret (lost conversions)',ticks:1,nx:6,ny:4});s.push(P.svg);
    this.algos.forEach(([k,l,c],i)=>{const reg=this.res[k].reg;s.push(P.line(reg.map((v,j)=>[(j+1)*30,Math.min(40,v)]),c,{w:2.8}),g.T(P.sx(3000)+6,P.sy(Math.min(39,reg.at(-1)))+4,`${reg.at(-1).toFixed(0)}`,{c,cls:'b'}))});
    this.algos.forEach(([k,l,c],i)=>s.push(g.C(620,80+i*28,6,c),g.T(634,84+i*28,l,{cls:'b'})));
    s.push(g.panel(610,200,'Average of 24 runs',['equal split: linear,','pays for losers forever','ε-greedy: smaller slope','UCB1: explores long when','rates are only a few %','Thompson: flattens first'],'purple'));}
  else{s.push(g.T(60,50,'A/B test or bandit?',{cls:'h'}));
    s.push(g.panel(60,90,'Prefer an A/B test when',['you need the EFFECT SIZE and a clean CI','the decision is long-lived (ship forever)','guardrails and many metrics matter','effects may change over time (novelty)','you want to learn WHY, not just pick'],'blue'));
    s.push(g.panel(460,90,'Prefer a bandit when',['the window is short (headline, promo, holiday)','many variants, regret is expensive','you keep optimising, never "ship"','per-user choice: CONTEXTUAL bandits','  (features → best arm per user)'],'green'));
    s.push(g.panel(60,300,'Watch out',['bandits bias naive estimates of each arm (adaptive sampling) → use proper estimators','delayed rewards (purchases days later) and drifting rates need care','a fixed A/B test that "ships the winner" is itself an explore-then-commit bandit'],'yellow',{w:740}));}
  return s.join('');
},
steps:[
 {k:'setup',t:'Explore or exploit?',short:'Dilemma',m:{algo:'—',pulls:'0',regret:'0'},
  b:'You have three banner designs. A classic A/B/C test sends equal traffic to each until the end, even after one is clearly losing. Every visitor shown a worse banner is a lost conversion.\n\nA <b>multi-armed bandit</b> (named after rows of slot machines) balances <b>exploring</b> uncertain arms with <b>exploiting</b> the best one so far. Performance is measured by <b>regret</b>: reward lost compared with always playing the best arm.'},
 {k:'technique',t:'ε-greedy',short:'ε-greedy',m:{algo:'ε-greedy',pulls:'400'},
  b:'The simplest strategy: most of the time (1 − ε) play the arm with the best observed rate; a fraction ε of the time pick an arm at random.\n\nIt works, but it keeps exploring obviously bad arms at the same rate forever, and an unlucky start can make it trust the wrong arm for a long time.'},
 {k:'technique',t:'UCB: optimism under uncertainty',short:'UCB',m:{algo:'UCB1',pulls:'400'},
  b:'<b>Upper Confidence Bound</b> algorithms score each arm by its mean plus a bonus that is large when the arm has few pulls: <code>x̄ᵢ + √(2 ln t / nᵢ)</code>. Play the highest score.\n\nAn arm is tried either because it looks good or because we know little about it. As evidence accumulates the bonus shrinks, so bad arms are dropped. UCB1’s regret grows only logarithmically in time.'},
 {k:'solution',t:'Thompson sampling',short:'Thompson',m:{algo:'Thompson',pulls:'60 → 1,000'},
  b:'Keep a Beta posterior for each arm’s rate (lesson 1.5). For every visitor, draw one plausible rate from each posterior and play the arm with the largest draw. Update with the result.\n\nArms are played in proportion to the probability that they are best. Uncertain arms still get the occasional chance; clear losers almost never. Thompson sampling (1933) is simple, near-optimal in practice, and widely used for ads, recommendations and headline tests.',
  tip:['Try it','The Lab’s bandit arena races ε-greedy, UCB, Thompson and a plain A/B split on arms whose rates you set.']},
 {k:'insight',t:'Regret curves',short:'Regret',
  b:'Averaged over many runs, the equal A/B split accumulates regret linearly: it never stops showing the losers. ε-greedy is also linear, just with a smaller slope. Thompson sampling bends and flattens first as it concentrates traffic on the best arm.\n\nPlain UCB1 does surprisingly badly here: its bonus is sized for rewards spread over 0 to 1, so with conversion rates of a few percent it keeps exploring for a long time. Tuned variants such as KL-UCB fix this. The flip side of every bandit: losing arms get few visitors, so their rates, and the size of the win, are estimated poorly.'},
 {k:'tradeoff',t:'When to use which',short:'Bandit vs A/B',m:{algo:'depends on goal'},
  b:'Use an <b>A/B test</b> when you need an unbiased effect size, many metrics, and a long-lived decision. Use a <b>bandit</b> when the opportunity is short-lived (a holiday promo, a news headline), there are many variants, or you optimise continuously.\n\n<b>Contextual bandits</b> go further and choose an arm per user from features, a form of reinforcement learning (lesson 10.1).'}
]});

/* ======================================================= 13.5 switchback */
ML.add({id:'switchback',title:'Switchback Experiments',min:13,lvl:'Advanced',lab:'switchback',
sub:'When users share a marketplace, A/B groups contaminate each other. Randomise time and region instead.',
keys:'switchback experiment interference network effects sutva marketplace ride hailing delivery carryover burn in cluster randomization geo experiment time series',
learn:['How shared supply breaks user-level A/B tests','Switchback design: randomise region × time windows','Carryover effects and burn-in periods','Analysis, power and choosing the window length'],
cheat:['SUTVA: one unit’s outcome must not depend on others’ assignment. Marketplaces violate it.','User-level A/B in a supply-constrained market can overstate the effect several-fold.','Switchback: the whole region gets A or B for a window, flipping at random.','Carryover: effects linger after a switch; drop a burn-in period after each flip.','Unit of analysis = region-window; few units → low power, use clustered SEs.','Window length trades bias (carryover) against variance (number of units).'],
met:[['design','Design','layers'],['est','Estimate','chart'],['truth','True effect','target']],
hero:2,
setup(){const C=1.05,D=1,m=1.2;this.trueL=Math.min(m*D,C)/Math.min(D,C)-1;const tot=.5*D+.5*m*D,served=Math.min(tot,C),tr=served*(.5*m)/tot/.5,co=served*.5/tot/.5;this.abL=tr/co-1;
  const r=U.rng(44);this.grid=U.range(4).map(()=>U.range(24).map(()=>r()<.5?1:0));
  this.steps[1].m={design:'user-level A/B',est:'+'+pct(this.abL,0),truth:'+'+pct(this.trueL,0)};this.steps[2].m={design:'switchback',est:'≈ +5%',truth:'+'+pct(this.trueL,0)}},
draw(si,g){const s=[];
  if(si===0||si===1){s.push(g.T(60,44,'A delivery marketplace with a shared pool of couriers',{cls:'h'}));const r=U.rng(3);
    U.range(12).forEach(i=>{const x=120+(i%6)*60,y=110+Math.floor(i/6)*70,tr=i%2===0;s.push(g.icon('user',x,y,26,`var(--${tr?'orange':'blue'})`),g.T(x,y+28,tr?'B':'A',{a:'middle',cls:'b',size:10}))});
    U.range(8).forEach(i=>{const x=590+(i%4)*55,y=120+Math.floor(i/4)*60;s.push(g.R(x-18,y-14,36,28,{rx:6,fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.3}),g.icon('bolt',x,y,16,'var(--green)'))});
    s.push(g.T(680,215,'couriers (shared!)',{a:'middle',cls:'m'}));
    if(si===0){s.push(g.A(500,140,560,140,{c:'orange',w:2.5}),g.A(500,180,560,190,{c:'blue',dash:1}));
      s.push(g.panel(60,270,'Treatment B: 20% discount',['B users order more…','…and grab couriers that','A users would have used','→ A gets slower, orders less'],'orange'));s.push(g.panel(380,270,'SUTVA is violated',['"Stable Unit Treatment Value','Assumption": my outcome must not','depend on YOUR assignment','marketplaces, social networks,','auctions all break it'],'red'))}
    else{const P=ST.plot(g,{x:500,y:250,w:300,h:180,xr:[-.5,1.5],yr:[0,.25],grid:false});s.push(P.svg);[[this.abL,'orange','user A/B'],[this.trueL,'green','true (global)']].forEach(([v,c,l],i)=>s.push(g.R(P.sx(i-.3),P.sy(v),P.sx(.3)-P.sx(-.3),P.sy(0)-P.sy(v),{rx:4,fill:`color-mix(in srgb,var(--${c}) 55%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3}),g.T(P.sx(i),P.sy(v)-6,'+'+pct(v,0),{a:'middle',cls:'b'}),g.T(P.sx(i),P.y+P.h+15,l,{a:'middle',cls:'b'})));
      s.push(g.panel(60,270,'Toy model',['courier capacity = 105% of normal demand','B multiplies demand by 1.2','','global launch: orders +5% (capped by couriers)',`50/50 A/B: B steals couriers → "+${pct(this.abL,0)}"`,'the test measures cannibalisation, not growth'],'red'))}}
  else if(si===2){s.push(g.T(60,44,'Switchback: each region flips between A and B in random time windows',{cls:'h'}));const regs=['Jakarta','Bandung','Surabaya','Medan'];
    this.grid.forEach((row,i)=>{s.push(g.T(140,104+i*58,regs[i],{a:'end',cls:'b'}));row.forEach((v,j)=>s.push(g.R(150+j*27,82+i*58,25,40,{rx:4,fill:`color-mix(in srgb,var(--${v?'orange':'blue'}) ${v?55:40}%,var(--mixbase))`,stroke:'var(--edge)',sw:1}),g.T(162.5+j*27,107+i*58,v?'B':'A',{a:'middle',size:9.5,cls:'b'})))});
    U.range(7).forEach(j=>s.push(g.T(150+j*4*27,330,`${String(j*4).padStart(2,'0')}:00`,{cls:'m',size:9.5})));
    s.push(g.panel(60,350,'Unit = region × hour',['everyone in Jakarta at 14:00–15:00 gets the same treatment,','so treated and control never compete for the same couriers'],'green',{w:520}),g.panel(620,350,'Compare',['mean outcome of B windows','vs A windows (+ region and','time-of-day effects)'],'blue'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:560,h:360,xr:[0,12],yr:[20,48],xl:'hour',yl:'delivery time (min)',grid:false});const sch=[0,0,1,1,1,0,0,1,0,0,1,1];
    sch.forEach((v,j)=>{s.push(g.R(P.sx(j),P.y,P.sx(1)-P.sx(0),P.h,{fill:`var(--${v?'orange':'blue'}-bg)`,op:.7}));if(j&&sch[j-1]!==v)s.push(g.R(P.sx(j),P.y,(P.sx(1)-P.sx(0))*.35,P.h,{fill:'var(--gray)',op:.25}))});
    const pts=[];let lvl=30;for(let t=0;t<=12;t+=.05){const j=Math.min(11,Math.floor(t));const tgt=sch[j]?36:30;lvl+= (tgt-lvl)*.12;pts.push([t,lvl+Math.sin(t*5)*.6])}s.push(P.line(pts,'red',{w:2.6}));
    s.push(g.T(P.sx(2.05),P.y+16,'burn-in',{cls:'b',size:10}),ST.xt(g,P,[0,2,4,6,8,10,12]));
    s.push(g.panel(650,50,'Carryover',['after a switch, the','system still carries the','old state: courier','positions, queues, prices','','drop the first part','of each window (grey)','= burn-in / washout'],'purple'));}
  else if(si===4){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[15,240],yr:[0,1],xl:'window length (minutes)',yl:'relative error',ticks:1,nx:5,ny:4});
    const bias=w=>.9*Math.exp(-w/35),vr=w=>.12*Math.sqrt(w/15);s.push(P.svg,P.fn(bias,'purple',{w:2.6,from:15}),P.fn(vr,'blue',{w:2.6,from:15}),P.fn(w=>Math.sqrt(bias(w)**2+vr(w)**2),'red',{w:3,from:15}));
    let bw=15,bv=9;for(let w=15;w<=240;w++){const v=Math.sqrt(bias(w)**2+vr(w)**2);if(v<bv){bv=v;bw=w}}s.push(g.C(P.sx(bw),P.sy(bv),6,'red'),g.T(P.sx(bw)+8,P.sy(bv)-8,`sweet spot ≈ ${bw} min`,{cls:'b',c:'red'}));
    s.push(g.T(P.sx(20),P.sy(.85),'carryover bias',{c:'purple',cls:'b'}),g.T(P.sx(180),P.sy(vr(180))-10,'noise (fewer units)',{c:'blue',cls:'b'}));
    s.push(g.panel(580,60,'Choosing the window',['short windows: many units,','but carryover leaks','between A and B','','long windows: clean, but','few units → low power','','analyse per region-window','with clustered SEs or','randomisation inference'],'blue'));}
  else{s.push(g.T(60,50,'Designs for interference',{cls:'h'}));
    [['Switchback','region × time windows','ride-hailing, delivery, pricing','orange'],['Geo / cluster randomisation','whole cities or clusters','ads, marketplaces, social','blue'],['Two-sided randomisation','randomise buyers AND sellers','estimate both sides’ spillover','purple'],['Budget-split / ghost bids','split budgets in ad auctions','ads marketplaces','green'],['Holdouts','keep a small region on control','long-term effects','gray']].forEach(([t,a,b,c],i)=>{const y=90+i*68;s.push(g.box(190,y+20,250,46,t,c,{fs:12}),g.T(330,y+16,a,{cls:'b'}),g.T(330,y+32,b,{cls:'m'}))});}
  return s.join('');
},
anim(si,t,g){if(si!==0)return '';const k=(t%2.4)/2.4;return g.dot(470,130,590,130,k,'orange',{r:6})+g.dot(470,190,590,190,Math.max(0,k-.3)/.7,'blue',{r:5})},
steps:[
 {k:'problem',t:'When users share a marketplace',short:'Interference',m:{design:'user-level A/B'},
  b:'Delivery apps, ride-hailing and marketplaces match two sides through a <b>shared, limited</b> pool: couriers, drivers, inventory. Give half the customers a discount and they order more, but they also take couriers that control customers would have used.\n\nControl users get slower deliveries and order less. The groups are no longer independent: the <b>Stable Unit Treatment Value Assumption</b> (SUTVA) behind every A/B test is violated.'},
 {k:'insight',t:'The bias can be huge',short:'Bias',
  b:'In this toy market couriers can serve only 5% more orders than usual. Launching the discount to everyone can therefore lift orders by at most 5%.\n\nA 50/50 user-level test, however, shows B ordering about 20% more than A, because B is partly <b>cannibalising</b> A’s supply. Decisions based on it would be badly wrong. Real marketplaces report the same direction of bias.'},
 {k:'solution',t:'Switchback: randomise time and region',short:'Switchback',
  b:'Instead of splitting users, give <b>everyone in a region</b> the same treatment for a time window (say 30–60 minutes), and flip between A and B at random. Treated and control orders never compete for the same couriers at the same moment.\n\nDoorDash and Lyft have described this design publicly. Each region-window is one experimental unit; compare outcomes in B windows to A windows, controlling for region and time of day.',
  tip:['Try it','The Lab’s switchback simulator lets you set the window length and carryover and compares the user-level and switchback estimates with the truth.']},
 {k:'problem',t:'Carryover and burn-in',short:'Carryover',m:{design:'switchback + burn-in'},
  b:'A marketplace has memory. After switching from B back to A, couriers are still positioned and queued as they were under B. That <b>carryover</b> leaks one treatment’s effect into the next window and biases the estimate towards zero.\n\nThe standard fix is a <b>burn-in</b> (washout): discard the first part of each window from the analysis. Bojinov, Simchi-Levi and Zhao (2020) derive optimal switching designs given how long carryover lasts.'},
 {k:'tradeoff',t:'Window length and power',short:'Power',m:{design:'pick window length'},
  b:'Short windows give many units (more power) but more carryover bias. Long windows are clean but leave few units, and switchbacks already have far fewer units than user-level tests.\n\nAnalyse at the region-window level with <b>clustered standard errors</b> or randomisation inference (2.4); treating individual orders as independent makes the SE far too small. Pre-period data (CUPED, 13.2) helps power too.'},
 {k:'recap',t:'The interference toolbox',short:'Toolbox',m:{design:'match the spillover'},
  b:'Choose the design by how the spillover travels: through time-shared supply (switchback), through geography (geo or cluster randomisation), through both sides of the market (two-sided designs), or through auctions and budgets (budget-split tests).\n\nIf you cannot randomise at all, use the quasi-experimental methods in the next lesson.'}
]});

/* ======================================================= 13.6 quasi-experiments */
ML.add({id:'quasi-experiments',title:'When You Can’t Randomise',min:12,lvl:'Advanced',
sub:'Difference-in-differences, synthetic control and regression discontinuity: finding natural experiments in observational data.',
keys:'causal inference quasi experiment difference in differences did parallel trends synthetic control regression discontinuity rdd instrumental variables natural experiment',
learn:['Why naive before/after comparisons mislead','Difference-in-differences and parallel trends','Synthetic control for one treated unit','Regression discontinuity at a cutoff'],
cheat:['Before/after confounds the change with everything else that changed.','DiD: (treated after − before) − (control after − before). Needs parallel trends.','Synthetic control: weighted mix of untreated units that tracks the treated one pre-launch.','RDD: compare units just above vs just below an arbitrary cutoff.','All rely on untestable assumptions: show pre-trends, placebo tests and robustness checks.'],
met:[['method','Method','tool'],['est','Estimate','chart'],['assume','Key assumption','alert']],
hero:1,
draw(si,g){const s=[];
  if(si===0){const P=ST.plot(g,{x:60,y:40,w:520,h:370,xr:[0,12],yr:[80,130],xl:'month',yl:'weekly orders (k)',grid:false});const y=t=>90+t*2+(t>=6?5:0);
    s.push(P.svg,P.line([[6,102],[12,114]],'gray',{cls:'dash',w:2}),P.line(U.range(13).map(t=>[t,y(t)]),'blue',{w:2.8}),ST.vl(g,P,6,'red','launch',{dash:1}),g.T(P.sx(12)-4,P.sy(114)+18,'trend alone',{a:'end',c:'gray',cls:'b'}));
    s.push(g.panel(610,50,'Before / after',['orders after launch are','17k higher. Effect?','','but orders were growing','anyway (season, ads,','prices, competitors)','','→ need a comparison','that shares those trends'],'red'));}
  else if(si===1){const P=ST.plot(g,{x:60,y:40,w:520,h:370,xr:[0,12],yr:[60,140],xl:'month',yl:'weekly orders (k)',grid:false});const tr=t=>95+t*2.5+(t>=6?8:0),co=t=>72+t*2.5,cf=t=>95+t*2.5;
    s.push(P.svg,ST.vl(g,P,6,'red','launch in city T',{dash:1}),P.line(U.range(13).map(t=>[t,co(t)]),'blue',{w:2.6}),P.line(U.range(13).map(t=>[t,tr(t)]),'orange',{w:2.8}),P.line(U.range(7).map(t=>[t+6,cf(t+6)]),'orange',{cls:'dash',w:1.8}));
    s.push(g.A(P.sx(10.5),P.sy(cf(10.5)),P.sx(10.5),P.sy(tr(10.5)),{c:'green',w:2.6,hs:7}),g.T(P.sx(10.3),P.sy(tr(10.5)-4),'effect = 8k',{a:'end',c:'green',cls:'b'}),g.T(P.sx(1),P.sy(tr(1))-10,'treated city',{c:'orange',cls:'b'}),g.T(P.sx(1),P.sy(co(1))+18,'control city',{c:'blue',cls:'b'}));
    s.push(g.panel(610,50,'Difference-in-differences',['Δ treated − Δ control','','= (after − before) in T','− (after − before) in C','','dashed: T without launch,','assuming PARALLEL TRENDS','','check: lines parallel','before the launch'],'green'));}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:520,h:370,xr:[0,24],yr:[0,100],xl:'month',yl:'sales index',grid:false});const r=U.rng(4);const base=t=>40+t*1.2+Math.sin(t*.8)*5;
    const donors=[[.4,8],[.3,-6],[.3,3],[0,20],[0,-15]].map(([w,o],i)=>({w,f:t=>base(t)+o+Math.sin(t*.8+i)*3}));const syn=t=>donors.reduce((s,d)=>s+d.w*d.f(t),0)/donors.reduce((s,d)=>s+d.w,0);
    s.push(P.svg);donors.forEach(d=>s.push(P.line(U.range(25).map(t=>[t,d.f(t)]),'gray',{w:1.2,op:.6})));const tr=t=>syn(t)+(t>=14?10*(1-Math.exp(-(t-14)/2)):0)+U.gauss(r)*.6;
    s.push(P.line(U.range(25).map(t=>[t,syn(t)]),'purple',{w:2.4,cls:'dash'}),P.line(U.range(25).map(t=>[t,tr(t)]),'orange',{w:2.8}),ST.vl(g,P,14,'red','policy',{dash:1}),g.T(P.sx(15),P.sy(syn(19))+30,'synthetic (weighted donors)',{c:'purple',cls:'b'}),g.T(P.sx(15),P.sy(tr(19)+9),'treated region',{c:'orange',cls:'b'}));
    s.push(g.panel(610,50,'Synthetic control',['one treated unit (a city,','a country, a store)','','build a weighted mix of','untreated "donors" that','matches it BEFORE launch','','gap after = effect','placebo: repeat for each','donor (Abadie et al.)'],'purple'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:520,h:370,xr:[40,100],yr:[0,100],xl:'credit score (cutoff 70 → gets premium offer)',yl:'12-month spend',grid:false});const r=U.rng(9);
    const pts=U.range(160).map(()=>{const x=40+r()*60;return {x,y:20+(x-40)*.6+(x>=70?14:0)+U.gauss(r)*6,c:x>=70?'orange':'blue'}});
    s.push(P.svg,g.R(P.sx(64),P.y,P.sx(76)-P.sx(64),P.h,{fill:'var(--yellow-bg)',op:.7}),P.pts(pts,3.4),P.fn(x=>20+(x-40)*.6,'blue',{w:2.6,from:40,to:70}),P.fn(x=>34+(x-40)*.6,'orange',{w:2.6,from:70,to:100}),ST.vl(g,P,70,'red',null,{dash:1}));
    s.push(g.A(P.sx(71),P.sy(38),P.sx(71),P.sy(52),{c:'green',w:2.6,hs:7}),g.T(P.sx(72),P.sy(44),'jump = effect',{c:'green',cls:'b'}),g.T(P.sx(65),P.y+16,'compare here',{cls:'b',size:10}));
    s.push(g.panel(610,50,'Regression discontinuity',['treatment switches on','at an arbitrary cutoff','','people at 69 and 71 are','alike in everything else','','fit lines on each side;','the jump is the effect','(local to the cutoff)'],'orange'));}
  else{s.push(g.T(60,50,'Credibility checklist for observational causal claims',{cls:'h'}));
    [['Show the pre-period','parallel trends (DiD), good pre-fit (synthetic control)','blue'],['Placebo tests','fake launch dates, untreated units, outcomes that shouldn’t move','purple'],['No manipulation','for RDD, check people can’t game the cutoff (density test)','orange'],['Robustness','different windows, controls, bandwidths: does the answer hold?','green'],['Instrumental variables','a lever that moves treatment but nothing else (lottery, distance)','pink']].forEach(([t,d,c],i)=>{const y=90+i*68;s.push(g.box(170,y+20,220,46,t,c,{fs:12}),g.T(290,y+24,d,{cls:'m'}))});
    s.push(g.T(60,450,'Randomise whenever you can. Quasi-experiments are the next best thing, not a substitute.',{cls:'b'}));}
  return s.join('');
},
steps:[
 {k:'problem',t:'Before/after is not an experiment',short:'Before/after',m:{method:'before vs after',est:'+17k (biased)',assume:'nothing else changed'},
  b:'Sometimes randomisation is impossible: a nationwide price change, a new law, a TV campaign, a launch that has already happened. The tempting analysis compares after with before.\n\nBut orders were already rising: seasonality, marketing, competitors and prices all changed too. A before/after difference mixes the effect with every other trend.'},
 {k:'solution',t:'Difference-in-differences',short:'DiD',m:{method:'DiD',est:'+8k',assume:'parallel trends'},
  b:'Find a comparison group that did not get the change but shares the same trends, such as another city. Take the before/after change in the treated city and subtract the change in the control city: <b>difference-in-differences</b>.\n\nThe key assumption is <b>parallel trends</b>: without the launch, both would have moved in parallel. You cannot test the counterfactual, but you can check the trends looked parallel before the launch. Card and Krueger’s minimum-wage study (1994) is the classic example.'},
 {k:'solution',t:'Synthetic control',short:'Synthetic',m:{method:'synthetic control',est:'gap after launch',assume:'good pre-fit'},
  b:'When there is one treated unit and no single good control, build one. <b>Synthetic control</b> (Abadie and colleagues) finds weights on untreated “donor” units so their weighted average tracks the treated unit closely <i>before</i> the intervention.\n\nAfter the intervention, the gap between the real and synthetic series estimates the effect. Placebo runs on each donor show how big a gap chance alone produces.'},
 {k:'solution',t:'Regression discontinuity',short:'RDD',m:{method:'RDD',est:'jump at cutoff',assume:'no sorting at cutoff'},
  b:'Many rules have sharp cutoffs: a credit score of 70 unlocks an offer, a test score unlocks a scholarship, orders over $50 ship free. People just above and just below are nearly identical except for the treatment.\n\n<b>Regression discontinuity</b> fits the trend on each side and reads the effect off the jump at the cutoff. The estimate is local to people near the cutoff, and it fails if people can manipulate which side they land on.'},
 {k:'recap',t:'Earning credibility',short:'Checklist',m:{method:'triangulate',est:'—',assume:'state them'},
  b:'Every quasi-experimental method trades randomisation for an assumption you cannot fully verify. Make it visible: show the pre-period, run placebo tests, check for manipulation, and vary the specification.\n\n<b>Instrumental variables</b> are another option when something shifts treatment without affecting the outcome directly. When several methods agree, the conclusion is far stronger. Recommended reading: <i>Causal Inference: The Mixtape</i> and <i>The Effect</i>.'}
]});
})();
