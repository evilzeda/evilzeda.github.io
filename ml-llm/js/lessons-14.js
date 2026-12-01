/* 01 (additions) & 04 · Likelihood, MCMC, hierarchical models; regression, time series, survival, causal graphs, uplift */
(function(){const U=ML.U,ST=ML.ST;
const pct=(v,d=1)=>(v*100).toFixed(d)+'%';
const lin=(xs,ys)=>{const mx=ST.mean(xs),my=ST.mean(ys);let sxy=0,sxx=0,syy=0;xs.forEach((x,i)=>{sxy+=(x-mx)*(ys[i]-my);sxx+=(x-mx)**2;syy+=(ys[i]-my)**2});const b=sxy/sxx,a=my-b*mx;const res=ys.map((y,i)=>y-(a+b*xs[i]));const s2=res.reduce((s,v)=>s+v*v,0)/(xs.length-2);return {a,b,r:sxy/Math.sqrt(sxx*syy),se:Math.sqrt(s2/sxx),s:Math.sqrt(s2),mx,sxx,n:xs.length,res}};
ML.ST.lin=lin;
const rowsT=(g,x,y,rows,o={})=>rows.map(([t,d,c],i)=>{const yy=y+i*(o.dy||66);return g.box(x+(o.bw||220)/2,yy+20,o.bw||220,44,t,c,{fs:11.5})+g.T(x+(o.bw||220)+16,yy+24,d,{cls:'m'})}).join('');
ML.ST.rowsT=rowsT;

/* ======================================================= 1.6 maximum likelihood */
ML.add({id:'maximum-likelihood',title:'Maximum Likelihood',min:11,lvl:'Intermediate',lab:'mle',
sub:'Pick the parameters that make the data you actually saw most probable. The idea behind fitting almost every model.',
keys:'maximum likelihood estimation mle log likelihood fisher information cross entropy loss negative log likelihood',
learn:['The likelihood function','Why we maximise the log-likelihood','MLE for a normal mean and SD','Loss functions are negative log-likelihoods','Curvature and standard errors'],
cheat:['Likelihood L(θ) = P(data | θ), viewed as a function of θ.','Maximise log L: products become sums, same argmax.','Coin: p̂ = heads / n. Normal: μ̂ = x̄, σ̂² = mean squared deviation.','MSE = Gaussian NLL; cross-entropy = Bernoulli/categorical NLL (logistic regression, LLMs).','Sharper peak (more data) → smaller standard error: SE ≈ 1/√(Fisher information).'],
met:[['theta','Parameter','target'],['ll','log-likelihood','chart'],['note','Note','book']],
hero:0,
setup(){const r=U.rng(3);this.x=U.range(25).map(()=>5+U.gauss(r)*1.5);this.m=ST.mean(this.x);this.sd=Math.sqrt(this.x.reduce((s,v)=>s+(v-this.m)**2,0)/25);
  this.ll=(mu,s)=>this.x.reduce((t,v)=>t+Math.log(ST.npdf(v,mu,s)),0)},
draw(si,g){const s=[];
  if(si<=1){const P=ST.plot(g,{x:70,y:40,w:520,h:380,xr:[0,1],yr:si===0?[0,.0025]:[-25,-5],xl:'p = probability of heads',yl:si===0?'likelihood  p⁷(1−p)³':'log-likelihood',grid:false});
    const f=si===0?p=>p**7*(1-p)**3:p=>7*Math.log(p)+3*Math.log(1-p);s.push(P.svg,si===0?ST.area(g,P,f,0,1,'blue',.15):'',P.clip(P.fn(f,'blue',{w:3,n:300,from:.005,to:.995})),ST.vl(g,P,.7,'red','p̂ = 0.7',{dash:1}),ST.xt(g,P,[0,.25,.5,.75,1]));
    [.3,.5].forEach(p=>s.push(g.C(P.sx(p),P.sy(Math.max(P.yr[0],f(p))),5,'orange'),g.T(P.sx(p)+6,P.sy(Math.max(P.yr[0],f(p)))-8,si===0?`p=${p}: ${f(p).toExponential(1)}`:`p=${p}: ${f(p).toFixed(1)}`,{cls:'b',size:10})));
    s.push(si===0?g.panel(620,50,'Data: 7 heads in 10',['for each p, how likely','is exactly this data?','','L(p) = p⁷ (1−p)³','','the peak, p̂ = 0.7, is','the maximum-likelihood','estimate'],'blue'):g.panel(620,50,'Take logs',['log L = 7 log p + 3 log(1−p)','','products → sums','(no underflow with','millions of points)','','same peak; set the','derivative to 0 →','p̂ = 7/10'],'purple'))}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[0,10],yr:[0,.4],xl:'value',grid:false});s.push(P.svg);this.x.forEach(v=>s.push(`<line x1="${P.sx(v)}" x2="${P.sx(v)}" y1="${P.y+P.h-14}" y2="${P.y+P.h}" style="stroke:var(--edge);stroke-width:2"/>`));
    [[3.5,1,'red'],[this.m,this.sd,'green'],[6.5,2.5,'orange']].forEach(([mu,sg,c],i)=>{s.push(P.fn(x=>ST.npdf(x,mu,sg),c,{w:i===1?3.2:2,n:200}),g.T(620,70+i*26,`μ=${mu.toFixed(2)} σ=${sg.toFixed(2)}  log L = ${this.ll(mu,sg).toFixed(1)}`,{c,cls:'b'}))});
    s.push(g.panel(620,170,'Normal MLE',['score each candidate curve:','sum of log density at','every data point','','winner: μ̂ = x̄','σ̂ = √(mean (x − x̄)²)','(the n, not n−1, version)'],'green'))}
  else if(si===3){s.push(g.T(60,50,'Every familiar loss is a negative log-likelihood',{cls:'h'}));
    s.push(ML.ST.rowsT(g,60,90,[['Mean squared error','= NLL if errors are Gaussian → linear regression','blue'],['Binary cross-entropy','= NLL of a Bernoulli → logistic regression','orange'],['Cross-entropy over tokens','= NLL of a categorical → LLM pretraining','pink'],['Poisson deviance','= NLL of a Poisson → count models','purple'],['+ L2 penalty','= MAP estimate with a Gaussian prior (Bayes)','green']],{bw:240}))}
  else{const P=ST.plot(g,{x:70,y:40,w:520,h:380,xr:[0,1],yr:[0,1.05],xl:'p',yl:'likelihood (scaled to 1 at the peak)',grid:false});s.push(P.svg);
    [[10,'orange'],[100,'blue'],[1000,'green']].forEach(([n,c])=>{const k=.7*n,f=p=>Math.exp(k*Math.log(p/.7)+(n-k)*Math.log((1-p)/.3));s.push(P.clip(P.fn(f,c,{w:2.6,n:500,from:.01,to:.99})),g.T(P.sx(.7)+(n===10?90:n===100?36:12),P.sy(.55),`n=${n}`,{c,cls:'b'}))});
    s.push(g.panel(620,50,'Curvature = certainty',['same p̂ = 0.7, more data','→ sharper peak','','Fisher information I =','−E[∂² log L]','SE(θ̂) ≈ 1 / √I','coin: √(p(1−p)/n)','','basis of Wald CIs and','likelihood-ratio tests'],'blue'))}
  return s.join('');
},
steps:[
 {k:'setup',t:'The likelihood function',short:'Likelihood',m:{theta:'p',ll:'—',note:'7 heads / 10'},
  b:'You flip a coin 10 times and get 7 heads. Which value of p explains that best? For every candidate p, compute the probability of exactly this data: <code>L(p) = p⁷(1 − p)³</code>.\n\nViewed as a function of the parameter, that probability is the <b>likelihood</b>. Its peak, p̂ = 0.7, is the <b>maximum-likelihood estimate</b> (MLE).'},
 {k:'math',t:'Work with the log',short:'log L',m:{ll:'7 log p + 3 log(1−p)'},
  b:'Likelihoods multiply one probability per data point, which quickly underflows to zero. Taking logs turns the product into a sum without moving the peak.\n\nSet the derivative of log L to zero and you get p̂ = heads/n: the obvious answer, now with a principle behind it that generalises to any model.',
  tip:['Try it','The Lab’s likelihood explorer lets you drag μ and σ and watch the log-likelihood score change live.']},
 {k:'technique',t:'Fitting a normal distribution',short:'Normal MLE',m:{theta:'μ, σ'},
  b:'For continuous data, score each candidate (μ, σ) by adding up the log density at every data point. Curves in the wrong place or with the wrong width score badly.\n\nThe winner is μ̂ = x̄ and σ̂ = the root mean squared deviation (dividing by n, which is slightly biased; dividing by n − 1 fixes it).'},
 {k:'insight',t:'Losses are negative log-likelihoods',short:'Losses',m:{note:'loss = −log L'},
  b:'Minimising mean squared error is the MLE when errors are Gaussian. Binary cross-entropy is the Bernoulli negative log-likelihood (logistic regression, lesson 6.2). Next-token cross-entropy is the categorical one: LLM pretraining (lesson 13.1) is maximum likelihood on text.\n\nAdding an L2 penalty turns it into a MAP estimate: maximum likelihood plus a Gaussian prior (lesson 1.5).'},
 {k:'tradeoff',t:'Curvature gives uncertainty',short:'Standard error',m:{note:'SE ≈ 1/√I'},
  b:'With 10 flips the likelihood is a broad hill; with 1,000 it is a needle. The sharpness, measured by the <b>Fisher information</b>, gives the standard error of the estimate: SE ≈ 1/√I.\n\nThis is where most textbook confidence intervals and likelihood-ratio tests come from, and why MLEs are approximately normal for large n.'}
]});

/* ======================================================= 1.7 Markov chains & MCMC */
ML.add({id:'markov-mcmc',title:'Markov Chains & MCMC',min:13,lvl:'Advanced',lab:'mcmc',
sub:'When a posterior has no formula, wander through it with a random walk whose footprints match its shape.',
keys:'markov chain stationary distribution mcmc metropolis hastings gibbs hamiltonian nuts stan pymc burn in mixing trace plot',
learn:['Markov chains and stationary distributions','Why complex posteriors need sampling','The Metropolis algorithm','Mixing, step size, trace plots and HMC'],
cheat:['Markov chain: the next state depends only on the current one.','A well-behaved chain settles into a stationary distribution, whatever the start.','Metropolis: propose a nearby point; accept with prob. min(1, p(new)/p(old)).','Only ratios of the posterior are needed, so the normalising constant cancels.','Discard burn-in, check trace plots / R̂, tune the step size; HMC/NUTS (Stan, PyMC) scale to many dimensions.'],
met:[['acc','Acceptance','check'],['n','Samples','repeat'],['note','Note','book']],
hero:2,
setup(){const r=U.rng(17);this.T=x=>.6*ST.npdf(x,-1.5,.7)+.4*ST.npdf(x,2,1);
  const walk=(step,n,seed)=>{const rr=U.rng(seed);let x=0,a=0;const out=[];for(let i=0;i<n;i++){const y=x+U.gauss(rr)*step;if(rr()<this.T(y)/this.T(x)){x=y;a++}out.push(x)}return {xs:out,acc:a/n}};
  this.w=walk(1.2,6000,5);this.small=walk(.1,400,6);this.big=walk(12,400,7);this.good=walk(1.5,400,8);
  const D=(x,y)=>Math.exp(-((x-1)**2+(y-1)**2)/0.6)+.8*Math.exp(-((x+1.2)**2+(y+.8)**2)/0.5);this.D=D;let x=0,y=0;this.path=[];for(let i=0;i<350;i++){const nx=x+U.gauss(r)*.45,ny=y+U.gauss(r)*.45;const ok=r()<D(nx,ny)/D(x,y);this.path.push({x:nx,y:ny,ok});if(ok){x=nx;y=ny}}
  let s=0;const st=[];for(let i=0;i<2000;i++){s=s===0?(r()<.2?1:0):(r()<.4?0:1);st.push(s)}this.weather=st;
  this.steps[2].m={acc:pct(this.path.filter(p=>p.ok).length/350,0),n:'350 proposals'};this.steps[3].m={acc:pct(this.w.acc,0),n:'6,000'};this.steps[4].m={acc:`${pct(this.small.acc,0)} / ${pct(this.good.acc,0)} / ${pct(this.big.acc,0)}`,n:'400 each'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'A Markov chain: tomorrow depends only on today',{cls:'h'}),g.box(180,180,130,60,'☀ sunny','yellow'),g.box(440,180,130,60,'☂ rainy','blue'));
    s.push(g.A(245,165,375,165,{c:'edge',curve:-40,l:'0.2'}),g.A(375,197,245,197,{c:'edge',curve:-40,l:'0.4'}),g.A(140,150,110,190,{c:'yellow',curve:60,l:'0.8'}),g.A(480,150,510,190,{c:'blue',curve:-60,l:'0.6'}));
    let c=0;const run=this.weather.map((v,i)=>(c+=v)/(i+1));const P=ST.plot(g,{x:60,y:300,w:520,h:140,xr:[0,2000],yr:[0,1],xl:'days simulated',grid:false,title:'share of rainy days so far'});s.push(P.svg,P.line(run.map((v,i)=>[i+1,v]),'blue',{w:2}),P.line([[0,1/3],[2000,1/3]],'red',{cls:'dash'}),g.T(P.sx(2000),P.sy(1/3)-8,'stationary 1/3',{a:'end',c:'red',cls:'b'}));
    s.push(g.panel(620,60,'Stationary distribution',['run long enough and the','share of time in each','state settles:','','sunny 2/3, rainy 1/3','whatever the start day','','MCMC builds a chain whose','stationary distribution IS','your posterior'],'purple'))}
  else if(si===1||si===2){const P=g.plot({x:60,y:40,w:420,h:400,xr:[-3,3],yr:[-3,3],grid:false});s.push(P.svg,P.clip(P.field((x,y)=>{const d=this.D(x,y);return d>.75?'purple':d>.45?'blue':d>.2?'green':d>.06?'yellow':null},44,.35)));
    if(si===2){const k=this.path;let x=0,y=0;const acc=[[P.sx(0),P.sy(0)]];k.forEach(p=>{if(p.ok){x=p.x;y=p.y;acc.push([P.sx(x),P.sy(y)])}});s.push(g.L(acc,'ink',{w:1.2,op:.7}));k.filter(p=>!p.ok).slice(0,80).forEach(p=>s.push(g.C(P.sx(p.x),P.sy(p.y),2.5,'red',{op:.6})))}
    s.push(si===1?g.panel(520,50,'A posterior with no formula',['two parameters, two bumps','','we can compute its height','up to a constant:','  prior × likelihood','but not its area, mean','or credible intervals','','→ draw samples from it'],'red'):g.panel(520,50,'Metropolis (1953)',['1. propose x′ = x + noise','2. accept with probability','   min(1, p(x′) / p(x))','3. else stay put (red dots','   = rejected proposals)','','uphill: always accept','downhill: sometimes','the unknown constant cancels'],'purple'))}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:520,h:240,xr:[-5,6],yr:[0,.4],xl:'θ',grid:false,title:'histogram of 6,000 MCMC samples vs the true density'});const nb=44,c=ST.hist(this.w.xs.slice(500),-5,6,nb),bw=11/nb,N=this.w.xs.length-500;
    s.push(P.svg,ST.bars(g,P,c.map(v=>v/N/bw),-5,6,'purple',{op:45}),P.fn(this.T,'red',{w:2.6,n:300}));
    const Q=g.plot({x:60,y:340,w:520,h:110,xr:[0,1000],yr:[-5,5],grid:false,title:'trace plot: first 1,000 steps (grey = burn-in)'});s.push(Q.svg,g.R(Q.x,Q.y,Q.sx(200)-Q.x,Q.h,{fill:'var(--gray-bg)'}),Q.line(this.w.xs.slice(0,1000).map((v,i)=>[i,v]),'purple',{w:1.1}));
    s.push(g.panel(620,50,'It works',['samples pile up in','proportion to the density','','means, intervals,','P(θ > 0): just count','samples','','drop the burn-in, check','the trace hops between','both modes'],'green'))}
  else{[['step too small',this.small,'orange'],['well tuned',this.good,'green'],['step too large',this.big,'red']].forEach(([t,w,c],i)=>{const Q=g.plot({x:60,y:40+i*140,w:520,h:100,xr:[0,400],yr:[-5,5],grid:false,title:`${t}: acceptance ${pct(w.acc,0)}`});s.push(Q.svg,Q.line(w.xs.map((v,j)=>[j,v]),c,{w:1.4}))});
    s.push(g.panel(620,50,'Tuning & diagnostics',['tiny steps: always accepted,','barely moves','huge steps: mostly rejected,','stuck flat lines','','run several chains; R̂ ≈ 1','effective sample size','','HMC / NUTS (Stan, PyMC)','use gradients to take long,','accepted moves'],'blue'))}
  return s.join('');
},
anim(si,t,g){if(si!==2)return '';const P=g.plot({x:60,y:40,w:420,h:400,xr:[-3,3],yr:[-3,3],grid:false});const k=Math.floor((t*25)%this.path.length);let x=0,y=0;for(let i=0;i<=k;i++)if(this.path[i].ok){x=this.path[i].x;y=this.path[i].y}const p=this.path[k];return g.C(P.sx(x),P.sy(y),7,'orange',{cls:'big'})+`<line x1="${P.sx(x)}" y1="${P.sy(y)}" x2="${P.sx(p.x)}" y2="${P.sy(p.y)}" style="stroke:var(--${p.ok?'green':'red'});stroke-width:2;stroke-dasharray:3 3"/>`},
steps:[
 {k:'setup',t:'Markov chains',short:'Chains',m:{note:'memoryless'},
  b:'A <b>Markov chain</b> moves between states where the next step depends only on the current state. Sunny today: 80% sunny tomorrow. Rainy: 60% rainy.\n\nRun it for long enough and the fraction of days in each state settles to a fixed <b>stationary distribution</b> (here one-third rainy), no matter where you started.'},
 {k:'problem',t:'Posteriors without formulas',short:'The problem',m:{note:'only prior × likelihood'},
  b:'The neat Beta updates of lesson 1.5 are the exception. Real models (hierarchies, regressions, mixtures) give posteriors you can evaluate up to a constant, but whose area, mean and credible intervals have no closed form. In many dimensions, grids are hopeless.\n\n<b>Markov chain Monte Carlo</b> builds a chain whose stationary distribution is exactly the posterior. Run it, and its footprints are samples.'},
 {k:'solution',t:'The Metropolis algorithm',short:'Metropolis',
  n:['Propose a random nearby point','Compare the posterior heights','Uphill: move. Downhill: move sometimes','Rejected: stay where you are'],
  b:'Propose a step; accept it with probability <code>min(1, p(new)/p(old))</code>; otherwise stay. Because only the <b>ratio</b> matters, the unknown normalising constant cancels.\n\nThe walker spends time in each region in proportion to its posterior probability, including the occasional trip between the two bumps.',
  tip:['Try it','The Lab’s MCMC playground lets you change the step size and watch the walker and its histogram live.']},
 {k:'insight',t:'Samples approximate the posterior',short:'Samples',
  b:'Histogram thousands of samples and they trace the true density. Any summary is now just counting: posterior mean, 95% interval, P(θ > 0).\n\nDiscard the first steps (<b>burn-in</b>) while the chain finds the high-probability region, and look at the <b>trace plot</b>: a healthy chain looks like fuzzy noise that visits every mode.'},
 {k:'tradeoff',t:'Step size, mixing and HMC',short:'Tuning',
  b:'Tiny steps are almost always accepted but crawl; huge steps are almost always rejected and the chain sits still. Both <b>mix</b> slowly and give few effectively independent samples.\n\nIn practice run several chains and check <b>R̂ ≈ 1</b> and the effective sample size. Modern tools (Stan, PyMC, NumPyro) use <b>Hamiltonian Monte Carlo / NUTS</b>, which follows gradients to make long, accepted moves in hundreds of dimensions.'}
]});

/* ======================================================= 1.8 hierarchical models */
ML.add({id:'hierarchical-models',title:'Hierarchical Models & Shrinkage',min:11,lvl:'Advanced',lab:'shrink',
sub:'Many small groups? Let them borrow strength from each other. Partial pooling beats both “all the same” and “all different”.',
keys:'hierarchical model multilevel mixed effects partial pooling shrinkage empirical bayes stein paradox random effects',
learn:['Why small groups give extreme estimates','No pooling, complete pooling, partial pooling','Shrinkage towards the overall mean','Where multilevel models are used'],
cheat:['Small samples → noisy, extreme raw rates (the “top 10” are often tiny stores).','Partial pooling: estimate = weighted mix of the group’s own data and the overall mean.','Weight on own data grows with its sample size and with true between-group spread.','Shrunken estimates have lower total error (Stein’s paradox).','Also called multilevel / mixed-effects / random-effects models.'],
met:[['groups','Groups','grid'],['mse','Error (MSE)','chart'],['k','Prior strength','scale']],
hero:2,
setup(){const r=U.rng(23);this.G=U.range(14).map(i=>{const n=[8,15,20,30,45,60,80,120,160,240,320,450,700,1000][i];const p=U.clamp(.1+U.gauss(r)*.025,.03,.2);let k=0;for(let j=0;j<n;j++)if(r()<p)k++;return {n,p,k,raw:k/n}});
  const K=this.G.reduce((s,g)=>s+g.k,0),N=this.G.reduce((s,g)=>s+g.n,0);this.pm=K/N;this.kap=140;this.G.forEach(g=>g.post=(g.k+this.pm*this.kap)/(g.n+this.kap));
  const mse=f=>this.G.reduce((s,g)=>s+(f(g)-g.p)**2,0)/this.G.length;this.e={raw:mse(g=>g.raw),pool:mse(()=>this.pm),part:mse(g=>g.post)};
  this.steps.forEach(s=>s.m=Object.assign({groups:'14 stores'},s.m||{}));this.steps[3].m.mse=`raw ${(this.e.raw*1e4).toFixed(1)} · pooled ${(this.e.part*1e4).toFixed(1)} (×10⁻⁴)`;this.steps[2].m.k='≈ 140 visitors'},
draw(si,g){const s=[];const P=ST.plot(g,{x:150,y:40,w:440,h:400,xr:[0,.32],yr:[-.5,13.5],xl:'conversion rate',grid:false});
  if(si<=2){s.push(P.svg,ST.xt(g,P,[0,.1,.2,.3],v=>pct(v,0)));this.G.forEach((G,i)=>{const y=P.sy(i);s.push(g.T(P.x-8,y+4,`n=${G.n}`,{a:'end',cls:'m',size:10}));
      if(si===1)s.push(g.C(P.sx(this.pm),y,4,'gray',{op:.6}));
      s.push(g.C(P.sx(G.raw),y,5.5,si===2?'gray':'blue',{op:si===2?.6:1}));
      if(si===2)s.push(g.A(P.sx(G.raw),y,P.sx(G.post),y,{c:'green',hs:6,head:Math.abs(G.post-G.raw)>.004}),g.C(P.sx(G.post),y,5.5,'green'))});
    s.push(ST.vl(g,P,this.pm,'red','overall '+pct(this.pm),{dash:1}));
    s.push(si===0?g.panel(620,50,'Raw rates per store',['small stores (top) swing','from 0% to 25%+','','"best store" lists are','dominated by tiny,','lucky stores'],'red'):si===1?g.panel(620,50,'Two naive options',['no pooling: trust each','store’s own rate (blue)','→ noisy, extreme','','complete pooling: give','every store the overall','rate (grey) → ignores','real differences'],'yellow'):g.panel(620,50,'Partial pooling',['estimate = (k + κ·p̄) / (n + κ)','','small n → pulled hard','  toward the mean','big n → barely moves','','κ ≈ 140 is learned from','how much stores truly','differ (empirical Bayes)'],'green'))}
  else if(si===3){s.push(g.bars(120,90,420,280,[this.e.raw,this.e.pool,this.e.part].map(v=>v*1e4),{labels:['no pooling','complete pooling','partial pooling'],c:['blue','gray','green'],fmt:v=>v.toFixed(1)}),g.T(330,420,'mean squared error vs the TRUE rates (×10⁻⁴)',{a:'middle',cls:'b'}));
    s.push(g.panel(600,60,'Shrinkage wins',['we simulated the truth,','so we can score each','approach','','partial pooling has the','lowest total error','','Stein’s paradox (1956):','shrinking ≥ 3 means','together always helps'],'green'))}
  else{s.push(g.T(60,50,'Where hierarchical models shine',{cls:'h'}),ML.ST.rowsT(g,60,90,[['Many small groups','stores, cities, schools, ad creatives, sellers','blue'],['Repeated measures','users measured many times (random effects per user)','purple'],['A/B tests by segment','shrink noisy segment lifts toward the overall lift','orange'],['Small-area estimation','surveys: estimates for regions with few respondents','yellow'],['Tools','lme4 / statsmodels MixedLM, Stan, PyMC, brms','green']]))}
  return s.join('');
},
steps:[
 {k:'problem',t:'Small groups look extreme',short:'Raw rates',m:{mse:'—',k:'—'},
  b:'Fourteen stores, from 8 to 1,000 visitors each. The raw conversion rates of the small stores swing wildly: one looks like a superstar, another like a disaster.\n\nThis is just small-sample noise (lesson 1.3). Ranking by raw rate puts the luckiest tiny stores at the top, a classic trap in league tables of hospitals, schools and sellers.'},
 {k:'tradeoff',t:'No pooling vs complete pooling',short:'Two extremes',m:{mse:'—',k:'0 or ∞'},
  b:'<b>No pooling</b> trusts each store’s own data, however little: unbiased but very noisy. <b>Complete pooling</b> gives every store the overall rate: stable but blind to real differences.\n\nThe truth is in between: stores differ, but not as much as the small samples suggest.'},
 {k:'solution',t:'Partial pooling: shrinkage',short:'Shrinkage',
  b:'A <b>hierarchical</b> (multilevel) model treats each store’s true rate as drawn from a shared distribution, whose spread is estimated from all the stores together. Each estimate becomes a weighted mix of the store’s own rate and the overall mean.\n\nStores with little data are pulled strongly toward the mean; large stores barely move. With a Beta prior this is just the update from lesson 1.5 with the prior learned from the data (empirical Bayes).',
  tip:['Try it','The Lab’s shrinkage playground lets you change the number of stores, their sizes and the true spread.']},
 {k:'insight',t:'Lower error overall',short:'Error',
  b:'Because we simulated the true rates, we can score each approach. Partial pooling has the lowest total squared error.\n\nThis is <b>Stein’s paradox</b>: when estimating three or more means at once, shrinking them toward a common value beats using each raw mean, even if the groups are unrelated. Shrinkage trades a little bias for a big cut in variance.'},
 {k:'recap',t:'Multilevel models everywhere',short:'Uses',m:{mse:'—'},
  b:'The same idea goes by many names: multilevel, hierarchical, mixed-effects or random-effects models. Use it whenever data come in groups of very different sizes or units are measured repeatedly.\n\nIn experimentation it tames noisy per-segment results, which is a principled answer to the multiple-comparisons worry of lesson 2.6.'}
]});

/* ======================================================= 4.1 correlation & regression */
ML.add({id:'correlation-regression',title:'Correlation & Regression Inference',min:13,lvl:'Intermediate',lab:'regress',
sub:'Measure how two variables move together, fit a line, and say how sure you are about its slope. Plus Simpson’s paradox.',
keys:'correlation pearson spearman covariance regression ols slope standard error r squared residuals anscombe simpson paradox confidence band',
learn:['Covariance and correlation','Why one number can hide the shape','OLS slope, R² and its standard error','Simpson’s paradox and regression assumptions'],
cheat:['r = cov(X, Y) / (sₓ·s_y), between −1 and 1; measures LINEAR association only.','Always plot: Anscombe’s quartet has identical r and very different shapes.','OLS slope b = cov/var(x); SE(b) = s / √Σ(x − x̄)²; t = b / SE.','R² = share of variance explained (= r² for one predictor).','Simpson’s paradox: a trend can reverse when you split by a confounder.','Check residuals: linearity, independence, constant variance, normal-ish errors.'],
met:[['r','Correlation r','link'],['b','Slope','chart'],['p','p / R²','target']],
hero:2,
setup(){const r=U.rng(8);this.sets=[.9,.5,0,-.7].map(rho=>U.range(60).map(()=>{const x=U.gauss(r),y=rho*x+Math.sqrt(1-rho*rho)*U.gauss(r);return {x,y}}));
  this.d=U.range(40).map(()=>{const x=1+r()*9;return {x,y:2+.6*x+U.gauss(r)*1.4}});this.f=lin(this.d.map(p=>p.x),this.d.map(p=>p.y));const t=this.f.b/this.f.se;this.p=2*(1-ST.tcdf(Math.abs(t),38));
  this.curve=U.range(30).map(i=>{const x=-2+i*4/29;return {x,y:x*x+U.gauss(r)*.4}});this.cf=lin(this.curve.map(p=>p.x),this.curve.map(p=>p.y));
  this.simp=[];[[2,6,'blue'],[4.5,8.5,'orange'],[7,11,'green']].forEach(([cx,cy,c])=>{for(let i=0;i<20;i++){const x=cx+U.gauss(r)*.9;this.simp.push({x,y:cy-(x-cx)*.9+U.gauss(r)*.5,c})}});this.sf=lin(this.simp.map(p=>p.x),this.simp.map(p=>p.y));
  this.steps[2].m={r:this.f.r.toFixed(2),b:`${this.f.b.toFixed(2)} ± ${(1.96*this.f.se).toFixed(2)}`,p:`R² = ${(this.f.r**2).toFixed(2)}`};this.steps[3].m={p:'p = '+ST.pfmt(this.p)};this.steps[1].m={r:this.cf.r.toFixed(2)+' (but y = x²!)'};this.steps[4].m={r:'pooled '+this.sf.r.toFixed(2),b:'within groups < 0'}},
draw(si,g){const s=[];
  if(si===0){this.sets.forEach((d,i)=>{const P=g.plot({x:40+i*205,y:90,w:180,h:180,xr:[-3,3],yr:[-3,3],grid:false,title:`r = ${lin(d.map(p=>p.x),d.map(p=>p.y)).r.toFixed(2)}`});s.push(P.svg,P.clip(P.pts(d.map(p=>({...p,c:['green','blue','gray','red'][i]})),3)))});
    s.push(g.panel(40,320,'Pearson correlation',['r = cov(X,Y) / (sd X · sd Y)','+1: perfect rising line, −1: perfect falling line, 0: no LINEAR trend','unit-free; Spearman r uses ranks (robust to outliers, any monotone trend)'],'blue',{w:600}))}
  else if(si===1){const P=g.plot({x:60,y:60,w:340,h:300,xr:[-2.2,2.2],yr:[-1,5],grid:false,title:`r = ${this.cf.r.toFixed(2)}: "no relationship"?`});s.push(P.svg,P.pts(this.curve.map(p=>({...p,c:'purple'})),4));
    const Q=g.plot({x:450,y:60,w:340,h:300,xr:[0,10],yr:[0,12],grid:false,title:'one outlier drives the slope'});const o=U.range(12).map(i=>({x:2+i*.3,y:3+U.gauss(U.rng(i+3))*.8,c:'blue'})).concat([{x:9,y:11,c:'red'}]);const of=lin(o.map(p=>p.x),o.map(p=>p.y));s.push(Q.svg,Q.pts(o,4),Q.fn(x=>of.a+of.b*x,'red',{w:2}),g.T(Q.x+8,Q.y+18,`r = ${of.r.toFixed(2)} with it`,{cls:'b',c:'red'}));
    s.push(g.T(60,410,'Anscombe’s quartet (1973): four datasets with the same r, slope and means, completely different shapes. Always plot first.',{cls:'b'}))}
  else if(si===2||si===3){const {a,b,s:sd,mx,sxx}=this.f;const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,11],yr:[0,12],xl:'ad spend ($k)',yl:'sales ($k)',grid:false});s.push(P.svg);
    if(si===3){const up=[],dn=[];for(let x=0;x<=11;x+=.25){const h=2.024*sd*Math.sqrt(1/40+(x-mx)**2/sxx);up.push([P.sx(x),P.sy(a+b*x+h)]);dn.unshift([P.sx(x),P.sy(a+b*x-h)])}s.push(g.poly(up.concat(dn),'orange',.25))}
    if(si===2)this.d.forEach(p=>s.push(`<line x1="${P.sx(p.x)}" x2="${P.sx(p.x)}" y1="${P.sy(p.y)}" y2="${P.sy(a+b*p.x)}" style="stroke:var(--red);stroke-dasharray:2 3"/>`));
    s.push(P.pts(this.d.map(p=>({...p,c:'blue'})),4),P.fn(x=>a+b*x,'orange',{w:3}),ST.xt(g,P,[0,2,4,6,8,10]));
    s.push(si===2?g.panel(610,50,'Ordinary least squares',['minimise Σ residual² (red)','',`slope b = ${b.toFixed(3)}`,`intercept a = ${a.toFixed(2)}`,`R² = ${(this.f.r**2).toFixed(2)}`,'','"each extra $1k of ads','goes with $'+(b*1000).toFixed(0)+' more sales"'],'orange'):g.panel(610,50,'Is the slope real?',[`SE(b) = s/√Σ(x−x̄)² = ${this.f.se.toFixed(3)}`,`t = b/SE = ${(b/this.f.se).toFixed(2)}, df 38`,`p = ${ST.pfmt(this.p)}`,`95% CI: ${(b-2.024*this.f.se).toFixed(2)} to ${(b+2.024*this.f.se).toFixed(2)}`,'','band: CI for the line','(narrowest at x̄)'],'blue'))}
  else if(si===4){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,10],yr:[2,14],xl:'hours of practice',yl:'error count',grid:false});s.push(P.svg,P.pts(this.simp,4.5),P.fn(x=>this.sf.a+this.sf.b*x,'red',{w:2.6,cls:'dash'}));
    ['blue','orange','green'].forEach(c=>{const d=this.simp.filter(p=>p.c===c),f=lin(d.map(p=>p.x),d.map(p=>p.y)),xs=d.map(p=>p.x);s.push(P.fn(x=>f.a+f.b*x,c,{w:2.6,from:Math.min(...xs),to:Math.max(...xs)}))});
    s.push(g.panel(610,50,'Simpson’s paradox',['pooled (red dashed):','more practice, MORE errors','','within each skill level','(colours): more practice,','FEWER errors','','skill is a confounder:','harder levels need more','practice and give more errors'],'red'))}
  else{const {a,b}=this.f;const P=ST.plot(g,{x:60,y:60,w:360,h:260,xr:[0,11],yr:[-4,4],xl:'fitted value',yl:'residual',grid:false,title:'residual plot: no pattern = good'});s.push(P.svg,P.line([[0,0],[11,0]],'gray',{cls:'dash'}),P.pts(this.d.map(p=>({x:p.x,y:p.y-(a+b*p.x),c:'blue'})),4));
    s.push(g.panel(470,60,'Assumptions (LINE)',['L inear relationship','I ndependent errors','N ormal-ish errors (small n)','E qual variance','','violations → transform,','robust SEs, or GLMs','','and: regression shows','association; causation','needs design (module 03/04)'],'yellow'))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Correlation',short:'r',m:{b:'—',p:'—'},
  b:'<b>Covariance</b> says whether two variables move together; dividing by both standard deviations gives the unit-free <b>correlation</b> r, from −1 (perfect falling line) to +1 (perfect rising line).\n\nr measures <i>linear</i> association only. Spearman’s rank correlation catches any monotone trend and resists outliers.'},
 {k:'problem',t:'One number hides the shape',short:'Plot first',m:{b:'—',p:'—'},
  b:'A perfect curve (y = x²) can have r ≈ 0, and one extreme point can manufacture a strong r out of nothing. Anscombe’s famous quartet shows four datasets with identical r, slope and means but completely different pictures.\n\nAlways look at the scatter plot before trusting a correlation.',
  tip:['Try it','In the Lab’s regression playground you can drag points and watch r, the line and its p-value respond.']},
 {k:'technique',t:'Ordinary least squares',short:'OLS',
  b:'<b>Ordinary least squares</b> picks the line that minimises the sum of squared residuals (the red gaps). The slope is <code>b = cov(x, y) / var(x)</code>.\n\n<b>R²</b> is the share of y’s variance the line explains; with one predictor it equals r². This is the same model as lesson 6.1, now read as a statistician: how sure are we about b?'},
 {k:'math',t:'Inference on the slope',short:'Slope CI',
  b:'The slope has a standard error <code>SE(b) = s / √Σ(x − x̄)²</code>: smaller with less scatter, more data and a wider spread of x. Then <code>t = b / SE</code> tests “slope = 0” with n − 2 degrees of freedom (lesson 2.2).\n\nThe orange band is the 95% confidence band for the line itself: narrowest at the mean of x, widening at the edges where we know least.'},
 {k:'problem',t:'Simpson’s paradox',short:'Simpson',
  b:'Pooled together, more practice goes with <i>more</i> errors. Split by skill level and in every group more practice means <i>fewer</i> errors. Harder levels both require more practice and produce more errors: skill is a <b>confounder</b>.\n\nWhich answer is right depends on the causal story, not the data alone. That is the subject of lesson 4.4.'},
 {k:'recap',t:'Assumptions and residuals',short:'Assumptions',m:{p:'check residuals'},
  b:'Standard errors from OLS assume a linear relationship, independent errors, roughly constant variance and (for small samples) roughly normal errors. Plot residuals against fitted values: any curve or funnel means trouble.\n\nFixes include transforming variables, <b>heteroskedasticity-robust</b> or clustered standard errors, and generalised linear models for counts and rates.'}
]});

/* ======================================================= 4.2 time series */
ML.add({id:'time-series',title:'Time Series & Forecasting',min:13,lvl:'Intermediate',lab:'forecast',
sub:'Trend, seasonality and noise; autocorrelation; forecasts with honest uncertainty, and why you must never shuffle time.',
keys:'time series forecasting trend seasonality decomposition autocorrelation acf stationarity differencing exponential smoothing arima prophet backtest rolling origin',
learn:['Decomposing trend, seasonality and noise','Autocorrelation','Forecasting with prediction intervals','Backtesting without leaking the future','Stationarity, ARIMA and friends'],
cheat:['y = trend + seasonality + remainder (or ×, for multiplicative seasons).','Autocorrelation: today resembles yesterday; observations are NOT independent.','Baselines first: naive (last value) and seasonal naive (same day last week).','Exponential smoothing / ETS, ARIMA, Prophet, gradient boosting with lag features.','Validate by rolling-origin backtests: train on the past, test on the next window.','Prediction intervals widen with the horizon.'],
met:[['comp','Component','layers'],['err','Error','chart'],['note','Note','book']],
hero:2,
setup(){const r=U.rng(42);this.N=120;this.tr=t=>50+.25*t;this.se=t=>8*Math.sin(2*Math.PI*t/12)+3*Math.sin(4*Math.PI*t/12);let e=0;this.no=U.range(this.N).map(()=>e=.5*e+U.gauss(r)*2.2);this.y=U.range(this.N).map(t=>this.tr(t)+this.se(t)+this.no[t]);
  const acf=k=>{const m=ST.mean(this.y),d=this.y.map(v=>v-m);let a=0,b=0;for(let t=0;t<this.N;t++){b+=d[t]*d[t];if(t>=k)a+=d[t]*d[t-k]}return a/b};this.acf=U.range(25).map(k=>acf(k));
  this.H=24;const T0=96;this.T0=T0;const lvl=ST.mean(this.y.slice(T0-12,T0))-this.tr(T0-6.5)+this.tr(T0-6.5);this.fc=U.range(this.H).map(h=>{const t=T0+h;return this.y[t-12]+.25*12});const res=[];for(let t=12;t<T0;t++)res.push(this.y[t]-this.y[t-12]-3);this.rsd=ST.sd(res);
  this.mae=ST.mean(this.fc.map((v,h)=>Math.abs(v-this.y[T0+h])));this.steps[2].m={err:'MAE '+this.mae.toFixed(1),note:'seasonal naive + drift'}},
draw(si,g){const s=[];const X=[0,120];
  if(si===0){const pan=[['observed = sum of the three',t=>this.y[t],'ink',[30,110]],['trend',this.tr,'blue',[30,110]],['seasonality (12-month)',this.se,'orange',[-15,15]],['remainder',t=>this.no[t],'gray',[-10,10]]];
    pan.forEach(([l,f,c,yr],i)=>{const P=g.plot({x:60,y:30+i*112,w:560,h:88,xr:X,yr,grid:false,title:l});s.push(P.svg,P.line(U.range(this.N).map(t=>[t,f(t)]),c,{w:2}))});
    s.push(g.panel(650,40,'Decomposition',['split a series into','slow trend, repeating','season and leftovers','','STL, classical, X-13','','multiplicative seasons:','log the series first'],'blue'))}
  else if(si===1){const P=ST.plot(g,{x:60,y:60,w:540,h:340,xr:[-.5,24.5],yr:[-1,1],xl:'lag k (months)',yl:'autocorrelation',grid:false});s.push(P.svg,P.line([[-.5,0],[24.5,0]],'gray'),P.line([[-.5,.18],[24.5,.18]],'blue',{cls:'dash',w:1}),P.line([[-.5,-.18],[24.5,-.18]],'blue',{cls:'dash',w:1}));
    this.acf.forEach((v,k)=>s.push(`<line x1="${P.sx(k)}" x2="${P.sx(k)}" y1="${P.sy(0)}" y2="${P.sy(v)}" style="stroke:var(--${k%12===0&&k?'orange':'purple'});stroke-width:5"/>`));s.push(ST.xt(g,P,[0,6,12,18,24]));
    s.push(g.panel(630,60,'Autocorrelation (ACF)',['correlation of the series','with itself k steps back','','peaks at 12, 24:','yearly seasonality','','→ observations are NOT','independent: t-tests on','raw series mislead'],'purple'))}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:560,h:380,xr:[60,120],yr:[40,110],xl:'month',grid:false});s.push(P.svg);const T0=this.T0;
    const up=[],dn=[];this.fc.forEach((v,h)=>{const w=1.96*this.rsd*Math.sqrt(1+Math.floor(h/12));up.push([P.sx(T0+h),P.sy(v+w)]);dn.unshift([P.sx(T0+h),P.sy(v-w)])});s.push(g.poly(up.concat(dn),'orange',.22));
    s.push(P.line(U.range(T0-60+1).map(i=>[60+i,this.y[60+i]]),'ink',{w:2}),P.line(U.range(this.H).map(h=>[T0+h,this.y[T0+h]]),'gray',{w:1.6,cls:'dash'}),P.line(this.fc.map((v,h)=>[T0+h,v]),'orange',{w:2.8}),ST.vl(g,P,T0,'red','forecast origin',{dash:1}));
    s.push(g.panel(650,50,'Forecast + interval',['seasonal naive + drift:','"same month last year,','plus the trend"','','orange band: 95%','prediction interval,','widening with horizon','','dashed grey: what','actually happened',`MAE ${this.mae.toFixed(1)}`],'orange'))}
  else if(si===3){s.push(g.T(60,50,'Validating a forecast',{cls:'h'}));const row=(y,lab,cells)=>{s.push(g.T(60,y+15,lab,{cls:'b'}));cells.forEach((c,i)=>s.push(g.R(220+i*24,y,21,22,{rx:4,fill:c==='T'?'var(--blue-bg)':c==='V'?'var(--orange-bg)':'var(--bg)',stroke:'var(--line2)'})))};
    const rnd=U.rng(4);row(90,'random split ✗',U.range(24).map(()=>rnd()<.25?'V':'T'));U.range(4).forEach(k=>row(150+k*36,`backtest fold ${k+1}`,U.range(24).map(i=>i<12+k*3?'T':i<15+k*3?'V':'-')));
    s.push(g.panel(60,320,'Rules',['random split: the model sees the future around each test point → over-optimistic','rolling origin: train on the past, test on the next window, roll forward','always beat the naive and seasonal-naive baselines'],'red',{w:620}))}
  else{s.push(g.T(60,50,'The forecasting toolbox',{cls:'h'}),ML.ST.rowsT(g,60,90,[['Stationarity','constant mean/variance; difference (yₜ − yₜ₋₁) to get there','gray'],['Exponential smoothing (ETS)','weighted recent past; Holt-Winters adds trend & season','blue'],['ARIMA / SARIMA','autoregression on lags + moving-average errors','purple'],['Prophet / regression','trend + seasonality + holidays as features','orange'],['ML with lag features','gradient boosting on lags, calendar, promos (M5 winners)','green']],{bw:240}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Trend, seasonality, noise',short:'Decompose',m:{comp:'trend + season + rest'},
  b:'Monthly sales have three ingredients: a slow <b>trend</b>, a repeating <b>seasonal</b> pattern, and a <b>remainder</b>. Decomposition (e.g. STL) separates them so you can see each.\n\nIf the seasonal swings grow with the level, the season is multiplicative: take logs first.'},
 {k:'insight',t:'Autocorrelation',short:'ACF',m:{comp:'lags'},
  b:'In a time series, today looks like yesterday. The <b>autocorrelation function</b> plots the correlation of the series with itself k steps back. Spikes at lags 12 and 24 reveal the yearly cycle.\n\nAutocorrelated observations are not independent, so the standard tests of module 02 give far too small p-values on raw time series. That is one reason switchbacks (lesson 3.5) use clustered errors.'},
 {k:'solution',t:'Forecasts with intervals',short:'Forecast',
  b:'Start with simple baselines: <b>naive</b> (repeat the last value) and <b>seasonal naive</b> (same month last year). Adding the trend gives a surprisingly strong forecast here.\n\nAlways show a <b>prediction interval</b>, and expect it to widen with the horizon. A point forecast without uncertainty invites over-confident planning.',
  tip:['Try it','The Lab’s forecasting playground lets you change trend, season and noise and compare forecasting methods by backtest error.']},
 {k:'problem',t:'Never shuffle time',short:'Backtests',m:{note:'rolling origin'},
  b:'A random train/test split lets the model learn from points <i>after</i> each test point, so it looks brilliant and fails in production. This is the time-series version of data leakage (lesson 5.5).\n\nUse <b>rolling-origin backtests</b>: train on everything up to a date, forecast the next window, then roll forward and repeat.'},
 {k:'recap',t:'The toolbox',short:'Methods',m:{note:'baselines first'},
  b:'Classical methods model the series directly: exponential smoothing (ETS / Holt-Winters) and ARIMA, which needs a <b>stationary</b> series (difference it to remove trend). Prophet treats trend, seasonality and holidays as regression terms.\n\nFor many related series (thousands of products), gradient boosting with lag and calendar features often wins, as in the M5 forecasting competition.'}
]});

/* ======================================================= 4.3 survival analysis */
ML.add({id:'survival-analysis',title:'Survival Analysis',min:12,lvl:'Intermediate',lab:'survival',
sub:'Time until churn, failure or conversion, when many users have not churned yet. Censoring, Kaplan–Meier and hazard ratios.',
keys:'survival analysis time to event churn censoring kaplan meier log rank hazard cox proportional hazards retention curve',
learn:['Censoring and why averages lie','Kaplan–Meier survival curves','Comparing groups with the log-rank test','Hazards and the Cox model'],
cheat:['Censored = event not seen yet (still subscribed). Not the same as “never”.','Dropping or treating censored users as events biases results.','Kaplan–Meier: S(t) = Π (1 − deaths / at risk) at each event time.','Log-rank test compares whole curves between groups.','Hazard = instant risk given survival so far; Cox model gives hazard ratios for covariates.'],
met:[['grp','Group','user'],['med','Median survival','clock'],['p','Test','target']],
hero:1,
setup(){const r=U.rng(19);const sim=(rate,n)=>U.range(n).map(()=>{const t=ST.expS(r,rate),c=2+r()*22;return {t:Math.min(t,c),ev:t<=c}});this.A=sim(1/9,150);this.B=sim(1/14,150);
  const km=d=>{const ts=[...new Set(d.filter(x=>x.ev).map(x=>x.t))].sort((a,b)=>a-b);let S=1;const out=[[0,1]];ts.forEach(t=>{const n=d.filter(x=>x.t>=t).length,e=d.filter(x=>x.t===t&&x.ev).length;S*=1-e/n;out.push([t,S])});return out};this.kA=km(this.A);this.kB=km(this.B);
  const med=k=>{const p=k.find(q=>q[1]<=.5);return p?p[0]:null};this.mA=med(this.kA);this.mB=med(this.kB);
  const all=this.A.map(x=>({...x,g:0})).concat(this.B.map(x=>({...x,g:1})));const ts=[...new Set(all.filter(x=>x.ev).map(x=>x.t))];let O=0,E=0,V=0;ts.forEach(t=>{const R=all.filter(x=>x.t>=t),n=R.length,n1=R.filter(x=>x.g===1).length,d=all.filter(x=>x.t===t&&x.ev).length,d1=all.filter(x=>x.t===t&&x.ev&&x.g===1).length;O+=d1;E+=d*n1/n;if(n>1)V+=d*(n1/n)*(1-n1/n)*(n-d)/(n-1)});this.lr=(O-E)**2/V;this.lp=1-ST.chi2cdf(this.lr,1);
  const naive=ST.mean(this.A.map(x=>x.t));this.naive=naive;this.steps[0].m={grp:'plan A, 150 users',med:`naive mean ${naive.toFixed(1)} mo (wrong)`};this.steps[1].m={med:this.mA?this.mA.toFixed(1)+' months':'—'};this.steps[2].m={grp:'A vs B',med:`${this.mA?.toFixed(1)} vs ${this.mB?this.mB.toFixed(1):'> 24'}`,p:`log-rank p = ${ST.pfmt(this.lp)}`}},
draw(si,g){const s=[];
  if(si===0){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,24],yr:[0,21],xl:'months since signup',grid:false});s.push(P.svg);this.A.slice(0,20).forEach((x,i)=>{const y=P.sy(20-i);s.push(`<line x1="${P.sx(0)}" x2="${P.sx(x.t)}" y1="${y}" y2="${y}" style="stroke:var(--${x.ev?'red':'blue'});stroke-width:3"/>`,x.ev?g.T(P.sx(x.t)+3,y+4,'✕',{c:'red',cls:'b'}):g.C(P.sx(x.t)+4,y,4,'blue',{cls:'hollow'}))});
    s.push(g.panel(610,50,'Censoring',['✕ churned at that month','○ still active today:','  we only know they lasted','  AT LEAST that long','','average of observed times',`= ${this.naive.toFixed(1)} months:`,'too low (cuts off the','long-lasting users)'],'red'))}
  else if(si===1||si===2){const P=ST.plot(g,{x:70,y:40,w:510,h:380,xr:[0,24],yr:[0,1],xl:'months since signup',yl:'share still subscribed  S(t)',ticks:1,nx:6,ny:4});s.push(P.svg,P.line([[0,.5],[24,.5]],'gray',{cls:'dash'}));
    const step=k=>{const pts=[];k.forEach((p,i)=>{if(i)pts.push([p[0],k[i-1][1]]);pts.push(p)});pts.push([24,k[k.length-1][1]]);return pts};s.push(P.line(step(this.kA),'red',{w:2.8}));if(si===2)s.push(P.line(step(this.kB),'green',{w:2.8}));
    s.push(si===1?g.panel(610,50,'Kaplan–Meier (1958)',['at each churn time:','S ← S × (1 − churned /','              at risk)','','censored users count as','"at risk" until they leave','the data, then drop out','',`median: ${this.mA?.toFixed(1)} months`],'red'):g.panel(610,50,'Plan A vs plan B',['red: monthly plan A','green: plan B','','log-rank test compares','observed vs expected','churn at every time',`χ² = ${this.lr.toFixed(1)}, p = ${ST.pfmt(this.lp)}`],'green'))}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:510,h:380,xr:[0,24],yr:[0,.15],xl:'months since signup',yl:'hazard (churn rate per month)',grid:false});const h=t=>.12*Math.exp(-t/4)+.03;s.push(P.svg,P.fn(h,'purple',{w:3}),P.fn(t=>h(t)*.6,'green',{w:3,cls:'dash'}),g.T(P.sx(3),P.sy(h(3))-8,'baseline',{c:'purple',cls:'b'}),g.T(P.sx(3),P.sy(h(3)*.6)+18,'annual plan: HR = 0.6',{c:'green',cls:'b'}));
    s.push(g.panel(610,50,'Hazard & Cox model',['hazard h(t): chance of','churning now, given you','lasted until t','','Cox (1972):','h(t | x) = h₀(t)·e^(βx)','hazard ratio e^β = 0.6','→ 40% lower risk at','every moment'],'purple'))}
  else{s.push(g.T(60,50,'Where survival analysis fits',{cls:'h'}),ML.ST.rowsT(g,60,90,[['Churn & retention','time to cancel; retention curves by cohort','red'],['Conversion delay','time from signup to first purchase','orange'],['Reliability','time to failure of disks, devices, jobs','gray'],['Medicine','the field it came from: time to relapse or death','blue'],['A/B tests on time','compare retention curves, not day-7 snapshots','green']]))}
  return s.join('');
},
steps:[
 {k:'problem',t:'Censoring: the unfinished story',short:'Censoring',
  b:'How long do subscribers stay? Many are still subscribed today, so we only know they lasted <i>at least</i> so long. Their times are <b>censored</b>.\n\nAveraging the observed times, or dropping the active users, throws away the longest-lived customers and badly underestimates lifetime. Survival analysis uses everyone correctly.'},
 {k:'solution',t:'The Kaplan–Meier curve',short:'Kaplan–Meier',
  b:'At each time someone churns, multiply the running survival by <code>1 − churned / at risk</code>. Censored users count as at risk until they leave the data, then simply drop out of the denominator.\n\nThe result is a step curve S(t): the share still subscribed after t months. Read the <b>median</b> lifetime where it crosses 50%.',
  tip:['Try it','The Lab’s survival playground lets you change churn rates and censoring and compares Kaplan–Meier with the naive average.']},
 {k:'technique',t:'Comparing groups: the log-rank test',short:'Log-rank',
  b:'To compare two plans, draw both curves and run the <b>log-rank test</b>: at every churn time, compare each group’s observed churn with what equal risk would predict, then sum into a χ² statistic.\n\nIt uses the whole curve, which is much better than comparing “still subscribed at day 30” snapshots.'},
 {k:'math',t:'Hazards and the Cox model',short:'Hazard',
  b:'The <b>hazard</b> is the instantaneous churn rate among people still subscribed; it is often high early and falls later. The <b>Cox proportional-hazards model</b> (1972) writes <code>h(t | x) = h₀(t)·e<sup>βx</sup></code>.\n\nIt estimates a <b>hazard ratio</b> for each covariate (here 0.6: annual-plan users churn 40% less at every moment) without assuming any shape for the baseline. Check that the hazards are roughly proportional over time.'},
 {k:'recap',t:'Time-to-event everywhere',short:'Uses',m:{p:'—'},
  b:'Anything measured as “time until X” with unfinished cases is a survival problem: churn, time to first purchase, machine failure, ticket resolution, clinical outcomes.\n\nIn experiments, comparing whole retention curves (with log-rank or a Cox model) is more powerful and more honest than picking one day’s snapshot.'}
]});

/* ======================================================= 4.4 causal graphs & propensity */
ML.add({id:'causal-graphs',title:'Causal Graphs & Propensity Scores',min:14,lvl:'Advanced',lab:'confound',
sub:'Draw the causal story as a graph, then adjust for the right variables (and only those). Matching and inverse-probability weighting.',
keys:'causal inference dag directed acyclic graph confounder mediator collider backdoor adjustment propensity score matching inverse probability weighting ipw selection bias',
learn:['DAGs: confounders, mediators, colliders','Why naive comparisons are biased','Propensity scores and overlap','Matching and inverse-probability weighting','Collider bias: when adjusting hurts'],
cheat:['Confounder (X ← C → Y): adjust for it. Mediator (X → M → Y): don’t, if you want the total effect.','Collider (X → C ← Y): never adjust; it creates fake associations.','Backdoor criterion: block every non-causal path from X to Y.','Propensity e(x) = P(treated | covariates); compare treated and control with similar e(x).','IPW: weight treated by 1/e, control by 1/(1 − e). Check overlap and balance.','Only fixes MEASURED confounding; unmeasured confounders still bias.'],
met:[['est','Estimate','chart'],['truth','True effect','target'],['note','Note','book']],
hero:3,
setup(){const r=U.rng(77);this.d=U.range(500).map(()=>{const c=U.gauss(r);const e=U.sigmoid(1.6*c);const t=r()<e?1:0;const y=10+3*c+2*t+U.gauss(r)*1.5;return {c,e,t,y}});
  const T=this.d.filter(p=>p.t),C=this.d.filter(p=>!p.t);this.naive=ST.mean(T.map(p=>p.y))-ST.mean(C.map(p=>p.y));
  let wt=0,wy=0,wc=0,wyc=0;this.d.forEach(p=>{if(p.t){wt+=1/p.e;wy+=p.y/p.e}else{wc+=1/(1-p.e);wyc+=p.y/(1-p.e)}});this.ipw=wy/wt-wyc/wc;
  const diffs=T.map(p=>{let b=null;C.forEach(q=>{if(!b||Math.abs(q.e-p.e)<Math.abs(b.e-p.e))b=q});return p.y-b.y});this.match=ST.mean(diffs);
  this.steps[1].m={est:'naive '+this.naive.toFixed(2),truth:'+2.00'};this.steps[3].m={est:`match ${this.match.toFixed(2)} · IPW ${this.ipw.toFixed(2)}`,truth:'+2.00'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Three shapes every causal graph is built from',{cls:'h'}));
    [['Confounder','C','X','Y','down','adjust for C','orange'],['Mediator','X','M','Y','chain','don’t adjust (total effect)','blue'],['Collider','X','Y','C','up','NEVER adjust for C','red']].forEach(([t,a,b,c,k,rule,col],i)=>{const x0=60+i*270;s.push(g.T(x0,95,t,{cls:'b',c:col}));
      if(k==='down'){s.push(g.box(x0+105,140,60,36,a,col),g.box(x0+35,240,60,36,b,'gray'),g.box(x0+175,240,60,36,c,'gray'),g.A(x0+90,158,x0+50,222,{c:col}),g.A(x0+120,158,x0+160,222,{c:col}),g.A(x0+65,240,x0+145,240))}
      else if(k==='chain'){s.push(g.box(x0+35,200,50,36,a,'gray'),g.box(x0+120,200,50,36,b,col),g.box(x0+205,200,50,36,c,'gray'),g.A(x0+60,200,x0+95,200),g.A(x0+145,200,x0+180,200))}
      else{s.push(g.box(x0+35,140,60,36,a,'gray'),g.box(x0+175,140,60,36,b,'gray'),g.box(x0+105,240,60,36,c,col),g.A(x0+50,158,x0+90,222,{c:col}),g.A(x0+160,158,x0+120,222,{c:col}))}
      s.push(g.T(x0,310,rule,{cls:'b'}))});
    s.push(g.panel(60,340,'DAG = directed acyclic graph',['arrows = causal assumptions, drawn BEFORE looking at the data','backdoor rule: adjust for a set that blocks every non-causal path X ← … → Y'],'purple',{w:620}))}
  else if(si===1||si===2){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[-3,3],yr:si===1?[0,22]:[0,1],xl:'customer engagement C (confounder)',yl:si===1?'spend Y':'propensity  P(treated | C)',grid:false});s.push(P.svg);
    if(si===1)s.push(P.pts(this.d.slice(0,260).map(p=>({x:p.c,y:p.y,c:p.t?'orange':'blue',r:3.2})),3.2));
    else{s.push(P.fn(c=>U.sigmoid(1.6*c),'purple',{w:3}));const hT=ST.hist(this.d.filter(p=>p.t).map(p=>p.c),-3,3,24),hC=ST.hist(this.d.filter(p=>!p.t).map(p=>p.c),-3,3,24),m=Math.max(...hT,...hC);
      const Q=g.plot({x:60,y:40,w:520,h:380,xr:[-3,3],yr:[0,m*3],grid:false});s.push(ST.bars(g,Q,hT,-3,3,'orange',{op:40,sw:.4}),ST.bars(g,Q,hC,-3,3,'blue',{op:30,sw:.4}))}
    s.push(si===1?g.panel(610,50,'Coupon sent to engaged users',['orange: got coupon','blue: didn’t','','engaged users are more','likely to get it AND','spend more anyway','',`naive difference: +${this.naive.toFixed(2)}`,'true effect: +2.00'],'red'):g.panel(610,50,'Propensity score',['e(C) = P(coupon | C)','(fit a logistic model)','','compare treated and','control users with the','SAME propensity','','overlap needed: someone','comparable must exist','on both sides'],'purple'))}
  else if(si===3){s.push(g.bars(120,90,420,280,[this.naive,this.match,this.ipw,2],{labels:['naive','matching','IPW','truth'],c:['red','blue','purple','green'],fmt:v=>'+'+v.toFixed(2),max:Math.max(this.naive,3)}));
    s.push(g.panel(600,60,'Fixing the comparison',['matching: pair each treated','user with the control user','of closest propensity','','IPW: weight treated by 1/e,','controls by 1/(1−e) →','a pseudo-population where','treatment is random','','both recover ≈ +2'],'green'))}
  else if(si===4){const r=U.rng(2);const pts=U.range(260).map(()=>{const a=r(),b=r();return {x:a,y:b,sel:a+b>1.1}});const P=ST.plot(g,{x:60,y:40,w:400,h:380,xr:[0,1],yr:[0,1],xl:'acting talent',yl:'looks',grid:false});s.push(P.svg,P.pts(pts.map(p=>({...p,c:p.sel?'orange':'gray',op:p.sel?1:.35})),4));
    const S=pts.filter(p=>p.sel),f=lin(S.map(p=>p.x),S.map(p=>p.y));s.push(P.fn(x=>f.a+f.b*x,'red',{w:2.6,from:.1,to:1}));
    s.push(g.panel(500,50,'Collider bias',['talent and looks are','independent (all dots)','','only actors with enough','of either get famous','(selection = collider)','',`among the famous: r = ${f.r.toFixed(2)}`,'"good actors are less','attractive" is an artefact','','don’t adjust for, or','select on, a collider'],'red'))}
  else{s.push(g.T(60,50,'A causal-analysis checklist',{cls:'h'}),ML.ST.rowsT(g,60,90,[['Draw the DAG','write your assumptions down first (dagitty.net)','purple'],['Pick the adjustment set','block back doors; skip mediators & colliders','blue'],['Check overlap','trim units with propensity near 0 or 1','orange'],['Check balance','after weighting, covariates should match','green'],['Sensitivity analysis','how strong would a hidden confounder need to be?','red']]))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Drawing the causal story',short:'DAGs',m:{note:'assumptions as arrows'},
  b:'A <b>causal graph</b> (DAG) writes your assumptions as arrows. Three building blocks matter. A <b>confounder</b> causes both treatment and outcome: adjust for it. A <b>mediator</b> sits on the causal path: adjusting for it removes part of the effect you want. A <b>collider</b> is caused by both: adjusting for it creates a spurious link.\n\nPearl’s <b>backdoor criterion</b> tells you which set of variables to adjust for.'},
 {k:'problem',t:'Confounding in observational data',short:'Confounding',
  b:'A shop sends coupons mostly to engaged customers. Engaged customers spend more anyway, so a naive comparison of coupon vs no-coupon customers hugely overstates the coupon’s effect.\n\nWithout randomisation (module 03), we must compare like with like on the confounder.'},
 {k:'technique',t:'Propensity scores',short:'Propensity',m:{note:'e(x) = P(T=1 | x)'},
  b:'With many confounders, matching on all of them is impossible. Rosenbaum and Rubin (1983) showed it is enough to balance one number: the <b>propensity score</b>, the probability of treatment given the covariates, usually fitted with logistic regression.\n\nCheck <b>overlap</b>: if some kinds of customers are always or never treated, there is no fair comparison for them.'},
 {k:'solution',t:'Matching and IPW',short:'Adjust',
  b:'<b>Matching</b> pairs each treated customer with a control of similar propensity. <b>Inverse-probability weighting</b> (IPW) up-weights the surprising cases (treated with low propensity, untreated with high) to build a pseudo-population where treatment looks random.\n\nBoth recover roughly the true +2 here. Afterwards, check that covariates are balanced between the weighted groups.',
  tip:['Try it','The Lab’s confounding playground lets you change how strongly engagement drives treatment and compare naive, stratified and IPW estimates with the truth.']},
 {k:'problem',t:'Collider bias: adjusting can hurt',short:'Colliders',m:{est:'—',truth:'r = 0 in population'},
  b:'Talent and looks are unrelated in the population. But only actors with enough of one or the other become famous. Among famous actors the two look negatively correlated, purely from selection.\n\nConditioning on a collider, by adjusting for it or by selecting on it, manufactures associations. “Control for everything” is bad advice; draw the graph instead.'},
 {k:'recap',t:'Doing it responsibly',short:'Checklist',m:{est:'—'},
  b:'Write the DAG first, choose the adjustment set from it, check overlap and balance, and run a <b>sensitivity analysis</b> for unmeasured confounding. These methods only remove bias from confounders you measured.\n\nWhen possible, prefer randomisation (module 03) or natural experiments (lesson 3.6). Hernán and Robins’ free book <i>Causal Inference: What If</i> is the standard reference.'}
]});

/* ======================================================= 4.5 uplift / heterogeneous effects */
ML.add({id:'uplift-modeling',title:'Uplift & Heterogeneous Effects',min:11,lvl:'Advanced',
sub:'The average effect hides who it works for. Model the effect per customer and target the persuadables.',
keys:'uplift modeling heterogeneous treatment effects cate persuadables sleeping dogs meta learners t learner s learner x learner causal forest qini curve targeting',
learn:['Average vs conditional treatment effects','The four customer types','Meta-learners for uplift','Evaluating targeting with uplift/Qini curves'],
cheat:['ATE = average effect; CATE(x) = effect for customers like x.','Target persuadables; avoid sleeping dogs (negative effect).','T-learner: one model for treated, one for control; uplift = difference.','Also S-, X-, R-learners and causal forests (Athey & Wager).','Need randomised (or well-adjusted) data; evaluate with Qini/uplift curves on held-out data.'],
met:[['ate','Average effect','chart'],['seg','Segment','user'],['note','Note','book']],
hero:1,
setup(){const r=U.rng(9);this.seg=[['new',.06],['casual',.04],['loyal',.005],['bargain',.09],['churn-risk',-.03]];
  const N=4000;const d=U.range(N).map(()=>{const x=r()*10;const tau=.08*Math.exp(-((x-3)**2)/4)-.03*(x>8?1:0);return {x,tau}});this.d=d;
  const sorted=d.slice().sort((a,b)=>b.tau-a.tau);let c=0;this.curve=sorted.map((p,i)=>[(i+1)/N,(c+=p.tau)/N]);this.tot=c/N;
  this.steps[0].m={ate:'+3.5 pts',seg:'everyone'};this.steps[3].m={ate:'+'+(this.tot*100).toFixed(1)+' pts if all treated'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.bars(80,80,520,300,this.seg.map(x=>x[1]),{labels:this.seg.map(x=>x[0]),c:this.seg.map(x=>x[1]<0?'red':'green'),fmt:v=>(v>0?'+':'')+(v*100).toFixed(1)+' pts',max:.1}),g.T(340,430,'effect of a discount email on purchase rate, by segment (average ≈ +3.5 pts)',{a:'middle',cls:'b'}));
    s.push(g.panel(640,60,'One average, many effects',['loyal customers buy','anyway','','churn-risk customers are','annoyed: negative effect','','sending to everyone','wastes money and','loses some customers'],'red'))}
  else if(si===1){[['Persuadables','buy only if treated','green','target these'],['Sure things','buy anyway','blue','wasted spend'],['Lost causes','never buy','gray','wasted spend'],['Sleeping dogs','treatment makes them leave','red','do NOT disturb']].forEach(([t,d,c,a],i)=>{const x=80+(i%2)*330,y=80+Math.floor(i/2)*170;s.push(g.box(x+150,y+60,300,130,[t],c,{fs:15}),g.T(x+150,y+80,d,{a:'middle',cls:'m'}),g.T(x+150,y+100,a,{a:'middle',cls:'b'}))});
    s.push(g.T(80,440,'The goal is not “who will buy?” (a normal model) but “who will buy BECAUSE of it?”',{cls:'b'}))}
  else if(si===2){s.push(g.T(60,50,'Meta-learners: build uplift from ordinary models',{cls:'h'}));
    s.push(g.box(160,140,180,50,'model μ₁(x)','orange',{sub:'fit on treated users'}),g.box(160,240,180,50,'model μ₀(x)','blue',{sub:'fit on control users'}),g.box(460,190,200,56,'uplift(x) = μ₁ − μ₀','green',{fs:12}),g.A(250,140,360,180,{c:'orange'}),g.A(250,240,360,200,{c:'blue'}));
    s.push(g.panel(60,320,'Variants',['T-learner (above) · S-learner: one model with T as a feature','X-learner: better when arms are unbalanced · R-learner / DR-learner','causal forests (Wager & Athey 2018): trees that split on effect differences'],'purple',{w:620}))}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:500,h:380,xr:[0,1],yr:[-.002,.03],xl:'share of customers targeted (best uplift first)',yl:'incremental purchases per customer',grid:false});s.push(P.svg,P.line(this.curve.filter((_,i)=>i%20===0),'green',{w:3}),P.line([[0,0],[1,this.tot]],'gray',{cls:'dash'}));
    const best=this.curve.reduce((b,p)=>p[1]>b[1]?p:b);s.push(g.C(P.sx(best[0]),P.sy(best[1]),6,'orange'),g.T(P.sx(best[0])+8,P.sy(best[1])-8,`peak: target ${pct(best[0],0)}`,{cls:'b'}),g.T(P.sx(.6),P.sy(this.tot*.55)+20,'random targeting',{c:'gray',cls:'b'}));
    s.push(g.panel(600,50,'Uplift / Qini curve',['rank customers by','predicted uplift','','green: incremental gain','as you target more','grey: random order','','the curve falls at the','end: sleeping dogs','evaluate on held-out,','randomised data'],'green'))}
  else{s.push(g.T(60,50,'Pitfalls',{cls:'h'}),ML.ST.rowsT(g,60,90,[['Need causal data','uplift from observational data inherits confounding (4.4)','red'],['Noisy by nature','individual effects are never observed; validate on holdouts','orange'],['Forking paths','searching many segments finds fake ones (2.6, 1.8)','yellow'],['Policy, not prediction','report the value of the targeting rule, with a CI','green']],{bw:220}))}
  return s.join('');
},
steps:[
 {k:'problem',t:'The average hides who it works for',short:'ATE vs CATE',
  b:'A discount email lifts purchases by 3.5 points on average. But the effect varies: big for bargain hunters and new users, near zero for loyal customers who would buy anyway, and <i>negative</i> for churn-risk customers who get annoyed.\n\nThe <b>average treatment effect</b> (ATE) is one number; the <b>conditional</b> effect CATE(x) depends on who you are.'},
 {k:'insight',t:'Four kinds of customers',short:'Four types',m:{seg:'persuadables'},
  b:'Marketing folklore names four types: <b>persuadables</b> (buy only if treated), <b>sure things</b> (buy anyway), <b>lost causes</b> (never buy) and <b>sleeping dogs</b> (treatment drives them away).\n\nAn ordinary “likely to buy” model targets sure things. <b>Uplift modeling</b> targets persuadables and avoids sleeping dogs.'},
 {k:'technique',t:'Meta-learners',short:'Learners',m:{seg:'per customer'},
  b:'Using randomised experiment data, fit one outcome model on the treated users and one on the controls; the predicted uplift is their difference. This is the <b>T-learner</b>.\n\nRefinements such as the S-, X- and R-learners and <b>causal forests</b> reduce noise and bias. Any regressor can sit inside, gradient boosting (lesson 7.3) included.'},
 {k:'solution',t:'Evaluate the targeting policy',short:'Qini curve',
  b:'You never observe an individual’s effect, so evaluate the ranking: sort held-out customers by predicted uplift and plot the incremental purchases as you target more of them. This is the <b>uplift (Qini) curve</b>.\n\nA good model rises steeply, peaks, and falls at the end where the sleeping dogs are. Target up to the peak (or to where profit per contact turns negative).'},
 {k:'tradeoff',t:'Pitfalls',short:'Pitfalls',m:{note:'validate on holdouts'},
  b:'Uplift models need randomised data (or careful adjustment, lesson 4.4), are noisy by nature, and searching for “segments where it works” runs straight into multiple testing (lesson 2.6).\n\nReport the value of the whole targeting rule on fresh randomised holdouts, with a confidence interval, rather than individual predictions.'}
]});
})();
