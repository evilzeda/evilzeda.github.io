/* Additions (Dec 2026): conformal & quantile uncertainty, few labels, association rules, topics & factors,
   flows & energy models, robotics & world models, 3D generation, AI for science */
(function(){const U=ML.U;

/* ======================================================= uncertainty: quantile & conformal */
ML.add({id:'uncertainty-conformal',title:'Prediction Intervals: Quantile & Conformal',min:12,lvl:'Intermediate',
sub:'A forecast of “120” is not enough. Give a range that contains the truth 90% of the time, with a guarantee.',
keys:'uncertainty prediction interval quantile regression pinball loss conformal prediction coverage calibration set exchangeability gaussian process',
learn:['Point predictions vs prediction intervals','Quantile regression and the pinball loss','Split conformal prediction in three steps','What the coverage guarantee does and does not promise'],
cheat:['Quantile regression: minimise the pinball loss to predict the q-th quantile directly.','Split conformal: score errors on a held-out calibration set, take the ⌈(n+1)(1−α)⌉/n quantile, widen every prediction by it.','Guarantee: ≥ 1−α coverage on average, for ANY model, if data are exchangeable.','Conformalised quantile regression (CQR) gives intervals that adapt to how noisy each input is.'],
met:[['alpha','Target coverage','target'],['cov','Coverage on test','check'],['width','Avg. width','scale']],
hero:3,
setup(){const r=U.rng(17);const mk=n=>U.range(n).map(()=>{const x=r()*10;return {x,y:2+0.8*x+U.gauss(r)*(0.4+0.25*x)}});this.tr=mk(120);this.cal=mk(80);this.te=mk(200);
  const n=this.tr.length,mx=this.tr.reduce((s,p)=>s+p.x,0)/n,my=this.tr.reduce((s,p)=>s+p.y,0)/n;const w=this.tr.reduce((s,p)=>s+(p.x-mx)*(p.y-my),0)/this.tr.reduce((s,p)=>s+(p.x-mx)**2,0);this.f=x=>my+w*(x-mx);
  const sc=this.cal.map(p=>Math.abs(p.y-this.f(p.x))).sort((a,b)=>a-b);const k=Math.ceil((sc.length+1)*0.9)-1;this.q=sc[Math.min(sc.length-1,k)];this.sc=sc;
  const cov=this.te.filter(p=>Math.abs(p.y-this.f(p.x))<=this.q).length/this.te.length;
  // CQR-style adaptive band: true conditional sd known shape, scaled by calibration
  const s=x=>0.4+0.25*x;const sc2=this.cal.map(p=>Math.abs(p.y-this.f(p.x))/s(p.x)).sort((a,b)=>a-b);this.q2=sc2[Math.min(sc2.length-1,Math.ceil((sc2.length+1)*.9)-1)];this.s=s;
  const cov2=this.te.filter(p=>Math.abs(p.y-this.f(p.x))<=this.q2*s(p.x)).length/this.te.length;
  this.steps[3].m={alpha:'90%',cov:(cov*100).toFixed(1)+'%',width:(2*this.q).toFixed(2)};this.steps[4].m={cov:(cov2*100).toFixed(1)+'%',width:(2*this.q2*s(5)).toFixed(2)+' (avg)'};},
draw(si,g){const s=[];
  if(si===1){const P=g.plot({x:60,y:40,w:440,h:340,xr:[-3,3],yr:[0,3],xl:'error  y − ŷ',yl:'loss',ticks:1,nx:6,ny:3});s.push(P.svg,P.fn(e=>e>0?.9*e:-.1*e,'orange',{n:200}),P.fn(e=>e>0?.5*e:-.5*e,'blue',{n:200,cls:'dash'}));
    s.push(g.T(P.sx(1.6),P.sy(1.7),'q = 0.9',{c:'orange',cls:'b'}),g.T(P.sx(1.6),P.sy(.55),'q = 0.5 (median)',{c:'blue',cls:'b'}));
    s.push(g.panel(540,60,'Pinball loss',['under-predicting costs 0.9 per unit','over-predicting costs only 0.1','→ the model learns a value that','sits ABOVE 90% of outcomes','','train q = 0.05 and q = 0.95','→ a 90% interval'],'orange'));return s.join('')}
  const P=g.plot({x:50,y:30,w:460,h:400,xr:[0,10],yr:[-2,18],xl:'x (e.g. ad spend)',yl:'y (e.g. bookings)'});this.P=P;s.push(P.svg);
  if(si===3)s.push(P.clip(g.poly([[P.sx(0),P.sy(this.f(0)+this.q)],[P.sx(10),P.sy(this.f(10)+this.q)],[P.sx(10),P.sy(this.f(10)-this.q)],[P.sx(0),P.sy(this.f(0)-this.q)]],'green',.18)));
  if(si===4){const up=U.range(41).map(i=>{const x=i/4;return [P.sx(x),P.sy(this.f(x)+this.q2*this.s(x))]}),lo=U.range(41).map(i=>{const x=10-i/4;return [P.sx(x),P.sy(this.f(x)-this.q2*this.s(x))]});s.push(P.clip(g.poly([...up,...lo],'purple',.2)))}
  s.push(P.pts((si>=3?this.te.slice(0,90):this.tr).map(p=>({...p,c:si>=3?'gray':'blue'})),3.5),P.fn(this.f,'red'));
  if(si===2)s.push(P.pts(this.cal.map(p=>({...p,c:'orange'})),4));
  if(si===0)s.push(g.panel(550,50,'One number is not enough',['red line = the model’s guess','but points scatter around it,','and MORE so on the right','','planning needs a range:','"between 9 and 15, 90% sure"'],'red'));
  if(si===2){const H=g.plot({x:560,y:220,w:260,h:150,xr:[0,this.sc[this.sc.length-1]],yr:[0,1],grid:false,title:'calibration errors |y − ŷ|, sorted'});s.push(H.svg,H.line(this.sc.map((v,i)=>[v,(i+1)/this.sc.length]),'orange'),`<line x1="${H.sx(this.q)}" y1="${H.y}" x2="${H.sx(this.q)}" y2="${H.y+H.h}" style="stroke:var(--red);stroke-dasharray:5 4;stroke-width:2"/>`,g.T(H.sx(this.q)+4,H.y+14,'90% → q̂ = '+this.q.toFixed(2),{c:'red',cls:'b'}));
    s.push(g.panel(560,40,'Split conformal',['1. fit any model on train','2. score a held-out','   calibration set (orange)','3. q̂ = 90th pct of errors'],'orange'))}
  if(si===3)s.push(g.panel(550,50,'Prediction ± q̂',['every new prediction gets','the same ± '+this.q.toFixed(2),'','test coverage ≈ 90% ✓','but: too wide on the left,','too narrow on the right'],'green'));
  if(si===4)s.push(g.panel(550,50,'Adaptive (CQR-style)',['scale the band by how noisy','each region is (from quantile','regression), then conformalise','','still ≈ 90% coverage','but narrow where data is calm'],'purple'));
  return s.join('')},
steps:[
 {k:'problem',t:'A guess without error bars',short:'Problem',m:{alpha:'—',cov:'—',width:'—'},
  b:'Most models output a single number. But a forecast of 12 bookings is far more useful as “between 9 and 15, with 90% confidence”, especially when the noise grows for larger inputs, as here.\n\nTwo practical tools give honest intervals around <b>any</b> model: quantile regression and conformal prediction.'},
 {k:'technique',t:'Quantile regression',short:'Quantiles',m:{alpha:'q = 0.05 & 0.95'},
  b:'Instead of predicting the mean, predict a <b>quantile</b>. Replace squared error with the <b>pinball loss</b>: for the 90th percentile, under-predicting costs 9× more than over-predicting, so the model settles at a value that 90% of outcomes fall below.\n\nGradient-boosting libraries and neural nets support it out of the box. Train a low and a high quantile and you have an interval, but nothing guarantees its coverage.'},
 {k:'solution',t:'Split conformal prediction',short:'Calibrate',m:{alpha:'90%'},
  n:['Fit any model on the training data','Measure its errors on a separate calibration set','Take the 90th percentile of those errors as q̂'],
  b:'<b>Conformal prediction</b> adds the guarantee. Keep a <b>calibration set</b> aside. Compute the model’s absolute errors on it, and take their 90th percentile (with a tiny finite-sample correction) as <b>q̂</b>.'},
 {k:'insight',t:'The coverage guarantee',short:'Guarantee',
  b:'For a new point, predict ŷ ± q̂. If data are <b>exchangeable</b> (no drift, no ordering), this interval contains the truth at least 90% of the time on average, for any model, however good or bad. Here the test coverage lands right around 90%.\n\nThe catch: the same width everywhere. It is too cautious where data are calm and too tight where they are noisy.'},
 {k:'solution',t:'Adaptive intervals (CQR)',short:'Adaptive',m:{alpha:'90%'},
  b:'<b>Conformalised quantile regression</b> combines both ideas: start from quantile-regression intervals that widen with the noise, then use the calibration set to stretch or shrink them until coverage is guaranteed.\n\nOther routes to uncertainty include Bayesian methods and <b>Gaussian processes</b>. Conformal is the easiest to bolt onto an existing model. For time series or drifting data, use the adaptive and sequential variants.'}
]});

/* ======================================================= few labels */
ML.add({id:'few-labels',title:'Learning with Few Labels',min:11,lvl:'Intermediate',
sub:'Labels are expensive. Use unlabelled data (semi-supervised), ask for the right labels (active learning), or write rules (weak supervision).',
keys:'semi-supervised self-training pseudo-label fixmatch active learning uncertainty sampling weak supervision snorkel labeling functions',
learn:['Self-training with pseudo-labels','Consistency regularisation (FixMatch)','Active learning: label the most informative points','Weak supervision with labeling functions'],
cheat:['Self-training: train on labels, predict unlabelled data, keep confident predictions as new labels, repeat.','FixMatch: a weakly-augmented view sets a pseudo-label; the strongly-augmented view must match it.','Active learning: query the points the model is least sure about; often far fewer labels for the same accuracy.','Weak supervision: many noisy rules → a label model resolves their conflicts → train a normal model.'],
met:[['lab','Labelled points','check'],['acc','Accuracy','target']],
hero:1,
setup(){const r=U.rng(29);this.d=[...U.blob(r,60,3,6.5,1.1,1.1,'blue'),...U.blob(r,60,7,3.5,1.1,1.1,'orange')].map(p=>({...p,x:U.clamp(p.x,.3,9.7),y:U.clamp(p.y,.3,9.7)}));this.lab=[this.d[0],this.d[1],this.d[60],this.d[61]];},
draw(si,g){const s=[];
  if(si<=2){const P=g.plot({x:50,y:30,w:420,h:410,xr:[0,10],yr:[0,10],xl:'x₁',yl:'x₂'});this.P=P;s.push(P.svg);
    if(si===0){s.push(P.pts(this.d.map(p=>({...p,c:'gray'})),4),P.pts(this.lab,7,{cls:'big'}),g.panel(510,50,'4 labels, 120 points',['coloured = labelled (costly)','grey = unlabelled (free)','','a line through 4 points is','a shaky guess'],'gray'))}
    if(si===2){const q=this.d.filter(p=>Math.abs((p.x-5)-(5-p.y)*.9)<0.9).slice(0,6);s.push(P.clip(P.line([[0,0.3],[10,9.3]],'ink',{cls:'dash'})),P.pts(this.d.map(p=>({...p,c:'gray'})),4),P.pts(this.lab,7));q.forEach(p=>s.push(`<circle cx="${P.sx(p.x)}" cy="${P.sy(p.y)}" r="11" style="fill:none;stroke:var(--red);stroke-width:2.2"/>`));
      s.push(g.panel(510,50,'Active learning',['ask a human to label the points','the model is LEAST sure about','(red circles, near the boundary)','','far points add little: skip them','often 2–10× fewer labels'],'red'))}
    if(si===1)s.push(g.panel(510,50,'Self-training',['1. train on the 4 labels','2. predict the grey points','3. keep the CONFIDENT ones','   as pseudo-labels','4. retrain, repeat','risk: confident mistakes spread'],'green'))}
  else if(si===3){s.push(g.T(60,50,'Consistency: FixMatch (2020)',{cls:'h'}),g.box(130,230,140,90,'unlabelled image','gray'),g.A(200,215,320,140),g.A(200,245,320,320),g.box(400,140,170,56,'weak augment','blue',{sub:'flip, crop'}),g.box(400,320,170,56,'strong augment','purple',{sub:'colour, cutout'}),
      g.A(485,140,580,140),g.box(660,140,150,56,'"cat" 97%','green',{sub:'→ pseudo-label'}),g.A(485,320,580,320),g.box(660,320,150,56,'must say "cat"','orange',{sub:'loss'}),g.A(660,168,660,292,{c:'green',dash:1}));
    s.push(g.T(60,430,'with 4 labels per class, FixMatch reached ~89% on CIFAR-10 in the paper',{cls:'m'}))}
  else{s.push(g.T(60,50,'Weak supervision: rules instead of labels',{cls:'h'}));['contains "refund" → COMPLAINT','sender is VIP → PRIORITY','≥ 3 "!" → COMPLAINT','old classifier says … → ?'].forEach((t,i)=>s.push(g.box(190,110+i*66,260,48,t,['orange','blue','orange','gray'][i],{fs:10.5}),g.A(322,110+i*66,450,240,{c:'gray',op:.6})));
    s.push(g.box(530,240,160,80,'label model','purple',{sub:'learns rule accuracy'}),g.A(612,240,680,240),g.box(760,240,130,60,'train any','green',{sub:'model'}));
    s.push(g.T(60,430,'Snorkel-style: noisy, overlapping rules are combined into probabilistic labels; LLMs now often act as the labelers',{cls:'m'}))}
  return s.join('')},
anim(si,t,g){if(si!==1||!this.P)return '';const P=this.P,k=Math.min(1,(t%6)/4.5);const sc=p=>(p.x-5)*.8-(p.y-5)*.6;return P.pts(this.d.map(p=>({...p,c:Math.abs(sc(p))>(1-k)*4.5?(sc(p)>0?'orange':'blue'):'gray'})),4)+P.pts(this.lab,7)+g.pill(P.x+P.w-90,P.y+18,`round ${1+Math.floor(k*4)}`,'green')},
steps:[
 {k:'problem',t:'Labels are the bottleneck',short:'Problem',m:{lab:'4',acc:'shaky'},
  b:'Unlabelled data is cheap: logs, images, chats. Labels need people, often experts. Many real projects have thousands of examples but only dozens of labels.\n\nThree families of techniques stretch a small labelling budget.'},
 {k:'technique',t:'Self-training with pseudo-labels',short:'Self-training',m:{lab:'4 → many (pseudo)'},
  b:'Train on the few labels, predict the unlabelled points, and treat the most <b>confident</b> predictions as extra labels (pseudo-labels). Retrain and repeat; the labelled region spreads outward through the clusters.\n\nIt works when classes form clusters (the “cluster assumption”). The danger is confirmation bias: a confident mistake gets reinforced.'},
 {k:'solution',t:'Active learning',short:'Active',m:{lab:'4 + chosen'},
  b:'If you can label a few more, choose <b>which</b> ones. <b>Uncertainty sampling</b> asks for points near the decision boundary, where a label changes the model most. Points deep inside a cluster teach almost nothing.\n\nOther strategies pick diverse points or points where a committee of models disagrees.'},
 {k:'technique',t:'Consistency regularisation',short:'FixMatch',m:{acc:'high with few labels'},
  b:'Modern semi-supervised learning adds <b>consistency</b>: a model should give the same answer for two augmented versions of the same input. <b>FixMatch</b> makes a pseudo-label from a gently augmented copy and trains the heavily augmented copy to match it, if confident.\n\nThis is the same “invariance to augmentation” idea behind contrastive learning.'},
 {k:'recap',t:'Weak supervision',short:'Weak labels',m:{lab:'0 hand labels'},
  b:'Sometimes you can write <b>rules</b> faster than you can label: keyword patterns, heuristics, existing systems, or an LLM prompt. Each rule is noisy and covers only some cases.\n\nA <b>label model</b> estimates how accurate each rule is from their agreements and disagreements, produces probabilistic labels, and a normal model is trained on them. Today, LLM-generated labels plus a small human-checked set is a very common version of this.'}
]});

/* ======================================================= association rules */
ML.add({id:'association-rules',title:'Association Rules & Apriori',min:9,lvl:'Beginner',
sub:'Market-basket analysis: which items are bought together, and which rules are actually interesting.',
keys:'association rules apriori market basket support confidence lift frequent itemsets fp-growth cross-sell',
learn:['Support, confidence and lift','Why lift beats confidence','The Apriori pruning trick','Using rules for bundles and cross-sell'],
cheat:['support(A) = share of baskets containing A.','confidence(A→B) = support(A∪B) / support(A).','lift(A→B) = confidence / support(B); > 1 means “bought together more than chance”.','Apriori: any superset of an infrequent itemset is infrequent → prune; FP-Growth avoids candidate generation.'],
met:[['sup','Support','db'],['conf','Confidence','check'],['lift','Lift','scale']],
hero:2,
setup(){this.B=[['facial','serum','mask'],['facial','serum'],['laser','serum'],['facial','mask'],['facial','serum','sunscreen'],['laser','sunscreen'],['serum','sunscreen'],['facial','serum','mask'],['laser'],['facial','serum']];
  const sup=S=>this.B.filter(b=>S.every(x=>b.includes(x))).length/this.B.length;this.sup=sup;},
draw(si,g){const s=[];const B=this.B;
  if(si===0){s.push(g.T(60,50,'10 transactions (illustrative clinic data)',{cls:'h'}));B.forEach((b,i)=>{s.push(g.T(60,96+i*34,'#'+(i+1),{cls:'m'}));s.push(g.chips(100,80+i*34,b.map(t=>({t,c:{facial:'blue',serum:'green',mask:'purple',laser:'orange',sunscreen:'yellow'}[t]}))).svg)});
    s.push(g.panel(520,90,'Question',['which items go together?','→ bundles, cross-sell,','store layout, next offer'],'blue'))}
  else if(si===1||si===2){const A=['facial'],C=['serum'];const sa=this.sup(A),sc=this.sup(C),sac=this.sup([...A,...C]);
    s.push(g.T(60,50,'Rule: facial → serum',{cls:'h'}),g.hbars(60,90,520,[['support(facial)',sa],['support(serum)',sc],['support(both)',sac]],{c:['blue','green','purple'],lw:160,fmt:v=>(v*100).toFixed(0)+'%',max:1,rh:34}));
    s.push(g.panel(60,220,si===1?'Confidence':'Lift',si===1?[`P(serum | facial) = ${sac.toFixed(1)} / ${sa.toFixed(1)} = ${(sac/sa).toFixed(2)}`,'"71% of facial baskets include serum"','','but serum is in 70% of ALL baskets…']:[`lift = confidence / support(serum)`,`     = ${(sac/sa).toFixed(2)} / ${sc.toFixed(2)} = ${(sac/sa/sc).toFixed(2)}`,'> 1 → together more than chance','≈ 1 → independent · < 1 → substitutes'],si===1?'yellow':'green',{w:520}));
    const L=this.sup(['facial','mask'])/this.sup(['facial'])/this.sup(['mask']);if(si===2)s.push(g.T(60,400,`compare facial → mask: lift = ${L.toFixed(2)}  ← the more interesting rule`,{cls:'b',c:'purple'}))}
  else if(si===3){s.push(g.T(60,50,'Apriori: prune the search',{cls:'h'}));const lv=[['facial','serum','mask','laser','sunscreen'],['facial+serum','facial+mask','serum+mask','laser+…'],['facial+serum+mask','laser+serum+…']];
    lv.forEach((r,i)=>r.forEach((t,j)=>{const bad=t.includes('laser');s.push(g.box(130+j*170,130+i*110,150,44,t,bad?'gray':'green',{fs:10,dim:bad&&i>0,flat:1}))}));
    s.push(g.T(60,450,'"laser" appears in only 3/10 baskets (< min support 40%) → every set containing it is skipped without counting',{cls:'m'}))}
  else{s.push(g.T(60,50,'From rules to action',{cls:'h'}),g.panel(60,90,'Good uses',['bundles & package design','"customers who booked X also…"','store / menu layout','a quick baseline before recommenders'],'green'),g.panel(450,90,'Pitfalls',['huge numbers of trivial rules','rare-but-valuable items vanish','correlation, not causation:','test a promotion with an A/B test'],'red'))}
  return s.join('')},
steps:[
 {k:'setup',t:'Baskets of items',short:'Data',m:{sup:'—'},
  b:'<b>Association rule mining</b> looks at transactions (baskets, bookings, sessions) and finds items that appear together. It is unsupervised: no labels, just co-occurrence.\n\nThe classic algorithm, <b>Apriori</b> (1994), was built for supermarket receipts.'},
 {k:'math',t:'Support and confidence',short:'Confidence',m:{sup:'50% (both)',conf:'0.83'},
  b:'<b>Support</b> is how often an itemset appears. <b>Confidence</b> of a rule A → B is how often B appears in baskets that contain A.\n\nHigh confidence looks impressive, but if B is in almost every basket anyway, the rule tells you nothing.'},
 {k:'solution',t:'Lift',short:'Lift',m:{lift:'1.19 (facial→mask 1.67)'},
  b:'<b>Lift</b> divides confidence by how common B is on its own. Lift above 1 means A and B occur together <b>more than chance</b>; about 1 means independent; below 1 means they substitute for each other.\n\nRank rules by lift (with a minimum support so they are not flukes).'},
 {k:'technique',t:'The Apriori trick',short:'Apriori',
  b:'With 1,000 items there are astronomically many itemsets. Apriori’s insight: if an itemset is rare, every larger set containing it is rarer still. So count single items, drop the rare ones, build pairs only from survivors, and so on level by level.\n\n<b>FP-Growth</b> does the same job faster by compressing transactions into a tree.'},
 {k:'recap',t:'Using the rules',short:'Use',m:{sup:'—',conf:'—',lift:'—'},
  b:'Rules feed bundles, cross-sell prompts and layouts, and make a fast, explainable baseline before a full recommender system (lesson 7.11). Remember they show co-occurrence, not cause: validate a promotion built on a rule with an experiment (module 03).'}
]});

/* ======================================================= topics & factors */
ML.add({id:'topics-factors',title:'Topics & Factors: LDA, NMF & Fisher’s LDA',min:11,lvl:'Intermediate',
sub:'Find hidden themes in documents with topic models and non-negative factorisation, and don’t confuse them with the other “LDA”.',
keys:'topic model latent dirichlet allocation lda nmf non-negative matrix factorization linear discriminant analysis fisher dimensionality reduction bertopic',
learn:['Documents as mixtures of topics','Latent Dirichlet Allocation (topic model)','NMF: parts-based factorisation','Fisher’s Linear Discriminant Analysis (a different LDA)'],
cheat:['Topic model: each document = mix of topics; each topic = distribution over words.','NMF: V ≈ W·H with all entries ≥ 0 → additive, interpretable “parts”.','Fisher LDA (supervised): project to maximise between-class / within-class variance.','Today: embedding-based topic tools (e.g. BERTopic) or an LLM often replace LDA for short texts.'],
met:[['k','Topics k','grid'],['kind','Method','gear']],
hero:1,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Each review is a mix of themes',{cls:'h'}));[['"staff friendly, price too high"',[.55,.45,0]],['"booking app crashed, long wait"',[0,.2,.8]],['"great results, worth the price"',[.3,.7,0]]].forEach(([t,m],i)=>{const y=110+i*100;s.push(g.T(60,y,t,{cls:'b'}));let x=60;m.forEach((v,j)=>{if(v)s.push(g.R(x,y+12,v*420,26,{fill:`var(--${['green','orange','blue'][j]})`,op:.6,rx:4}));x+=v*420})});
    s.push(g.T(60,430,'green = service · orange = price/value · blue = booking/app   (topics are discovered, then named by people)',{cls:'m'}))}
  else if(si===1){s.push(g.T(60,50,'Latent Dirichlet Allocation (topic model)',{cls:'h'}));[['service',[['staff',.12],['friendly',.1],['nurse',.08],['kind',.07]],'green'],['price',[['price',.14],['worth',.09],['expensive',.08],['promo',.06]],'orange'],['booking',[['app',.13],['wait',.1],['booking',.09],['queue',.07]],'blue']].forEach(([n,w,c],i)=>{const x=60+i*270;s.push(g.T(x,100,'topic: '+n,{cls:'b',c}),g.hbars(x,110,240,w,{c,lw:80,fmt:v=>v.toFixed(2),max:.15,rh:26}))});
    s.push(g.panel(60,260,'Generative story',['for each document: draw a topic mix θ ~ Dirichlet(α)','for each word: pick a topic from θ, then a word from that topic','fit (Gibbs sampling / variational EM) to recover topics and mixes'],'purple',{w:620}))}
  else if(si===2){s.push(g.T(60,50,'NMF: V ≈ W × H, nothing negative',{cls:'h'}));const r=U.rng(3);const M=(a,b)=>U.range(a).map(()=>U.range(b).map(()=>r()));
    s.push(g.heat(60,100,M(8,10),{cs:22,vals:false,c:'gray'}),g.T(60,92,'V: docs × words',{cls:'b'}),g.T(300,200,'≈',{cls:'h'}));
    s.push(g.heat(330,100,M(8,3),{cs:22,vals:false,c:'green'}),g.T(330,92,'W: docs × topics',{cls:'b'}),g.T(410,200,'×',{cls:'h'}),g.heat(440,140,M(3,10),{cs:22,vals:false,c:'orange'}),g.T(440,132,'H: topics × words',{cls:'b'}));
    s.push(g.panel(60,310,'Why non-negative?',['parts only ADD (no cancelling), so factors look like real "parts":','topics in text, facial features in images, signals in audio'],'green',{w:620}))}
  else{const r=U.rng(8);const A=U.blob(r,40,3.5,5,1.4,.5,'blue'),B=U.blob(r,40,6.5,5.6,1.4,.5,'orange');const P=g.plot({x:50,y:30,w:410,h:410,xr:[0,10],yr:[0,10],grid:false,xl:'x₁',yl:'x₂'});
    s.push(P.svg,P.pts([...A,...B],4),P.line([[2,1.5],[8,8.5]],'green',{w:2.5}),P.line([[3.2,9],[6.8,1]],'red',{cls:'dash'}),g.T(P.sx(8),P.sy(8.6),'PCA axis',{c:'green',cls:'b'}),g.T(P.sx(6.6),P.sy(1.2),'Fisher LDA axis',{c:'red',cls:'b'}));
    s.push(g.panel(500,60,'Fisher’s LDA (supervised)',['find the direction that','SEPARATES classes:','max  between-class variance','     ÷ within-class variance','','PCA keeps spread (green);','LDA keeps separability (red)'],'red'))}
  return s.join('')},
steps:[
 {k:'setup',t:'Documents are mixtures',short:'Idea',m:{k:'3',kind:'—'},
  b:'Thousands of customer reviews, tickets or chats are too many to read. A <b>topic model</b> assumes each document is a blend of a few hidden themes, and each theme is a set of words that tend to appear together.\n\nYou choose how many topics k; the algorithm finds them; people name them.'},
 {k:'technique',t:'Latent Dirichlet Allocation',short:'LDA topics',m:{kind:'LDA (topic model)'},
  b:'<b>Latent Dirichlet Allocation</b> (2003) is a probabilistic story: each document picks a mix of topics, then each word picks a topic from that mix and a word from that topic. Fitting the model (with EM-like or sampling methods from lessons 9.3 and 1.7) recovers the topics and each document’s mix.\n\nIt works on word counts only, so preprocessing (stop words, lemmatising) matters a lot.'},
 {k:'technique',t:'Non-negative matrix factorisation',short:'NMF',m:{kind:'NMF'},
  b:'<b>NMF</b> factorises a documents × words count matrix into documents × topics and topics × words, with every number ≥ 0. Because nothing can cancel out, factors are additive “parts”, which makes them easy to read.\n\nIt is fast, deterministic-ish and often gives cleaner topics than LDA on short texts. The same idea separates audio sources and image parts.'},
 {k:'insight',t:'The other LDA',short:'Fisher LDA',m:{kind:'Fisher LDA (supervised)'},
  b:'Careful: <b>Linear Discriminant Analysis</b> shares the acronym but is unrelated. It is a <b>supervised</b> projection (Fisher, 1936) that finds the direction best separating labelled classes, and doubles as a simple classifier.\n\nPCA keeps the most spread; Fisher LDA keeps the most separability. For short modern texts, embedding-based tools (like BERTopic) or simply asking an LLM to cluster and name themes are now common alternatives.'}
]});

/* ======================================================= flows & energy models */
ML.add({id:'flows-energy',title:'Normalizing Flows & Energy-Based Models',min:12,lvl:'Advanced',
sub:'Two more ways to model a distribution: bend a simple one with invertible maps, or learn an “energy” landscape.',
keys:'normalizing flow realnvp glow change of variables jacobian invertible energy based model ebm boltzmann score matching langevin diffusion',
learn:['Change of variables: stretch a Gaussian into any shape','Coupling layers keep flows invertible and cheap','Energy-based models: low energy = likely','Score matching and the link to diffusion'],
cheat:['Flow: x = f(z), z ~ N(0,I), f invertible; log p(x) = log p(z) + log|det ∂z/∂x|.','Coupling layers (RealNVP, Glow) make the Jacobian triangular → cheap determinant.','EBM: p(x) ∝ exp(−E(x)); normaliser unknown; sample with Langevin dynamics.','Score = ∇ₓ log p(x); learning it (score matching) is the theory behind diffusion models.'],
met:[['model','Model','sparkle'],['exact','Exact likelihood?','check']],
hero:1,
setup(){const r=U.rng(5);this.z=U.range(160).map(()=>({x:U.gauss(r),y:U.gauss(r)}));this.f=(p,k)=>{const a=p.x*1.1,b=p.y*.55+.9*Math.sin(p.x*1.3);return {x:U.lerp(p.x,a+.0,k)*1.6+5,y:U.lerp(p.y,b,k)*1.6+5}};},
draw(si,g){const s=[];
  if(si<=1){const P=g.plot({x:50,y:30,w:410,h:410,xr:[0,10],yr:[0,10],grid:false,xl:'x₁',yl:'x₂'});this.P=P;s.push(P.svg);if(si===0)s.push(P.pts(this.z.map(p=>({x:5+p.x*1.6,y:5+p.y*1.6,c:'blue'})),3.5));
    s.push(g.panel(500,50,si===0?'Start simple':'Flow: bend it, invertibly',si===0?['z ~ standard Gaussian','easy to sample, easy','to evaluate p(z)','','goal: a map f so that','x = f(z) looks like the data']:['each layer stretches and','shifts part of the space','invertible → we can go back','and compute EXACT p(x):','log p(x) = log p(z)','        + log |det Jacobian|'],si===0?'blue':'purple'))}
  else if(si===2){s.push(g.T(60,50,'Coupling layer (RealNVP / Glow)',{cls:'h'}),g.box(130,140,120,50,'x₁ (half)','blue'),g.box(130,320,120,50,'x₂ (half)','orange'),g.A(190,140,700,140,{c:'blue'}),g.A(190,165,370,230),g.box(430,230,150,56,'small NN(x₁)','purple',{sub:'→ scale s, shift t'}),g.A(505,258,505,300),
      `<circle cx="505" cy="320" r="22" style="fill:var(--yellow-bg);stroke:var(--edge);stroke-width:1.5"/>`,g.T(505,325,'s·x+t',{a:'middle',cls:'b',size:10}),g.A(190,320,483,320,{c:'orange'}),g.A(527,320,700,320),g.box(760,140,110,50,'y₁ = x₁','blue'),g.box(760,320,110,50,'y₂','orange'));
    s.push(g.T(60,430,'inverting is trivial (x₂ = (y₂ − t)/s) and the Jacobian is triangular → determinant = product of scales',{cls:'m'}))}
  else{const P=g.plot({x:50,y:40,w:440,h:360,xr:[-4,4],yr:[0,6],grid:false,xl:'x',yl:'energy E(x)'});this.P=P;const E=x=>.18*x**4-1.3*x*x+.3*x+3.3;s.push(P.svg,P.fn(E,'red',{n:200}));
    s.push(g.panel(530,50,si===3?'Energy-based models':'Score & Langevin',si===3?['p(x) ∝ exp(−E(x))','valleys = likely data','hills = unlikely','','any network can be E(x)','but the normaliser is','intractable: no exact p(x)']:['score = −∇E = ∇ log p(x)','points that roll downhill','+ a little noise = samples','(Langevin dynamics)','','learn the score at every','noise level = diffusion!'],si===3?'red':'green'))}
  return s.join('')},
anim(si,t,g){const P=this.P;if(!P)return '';
  if(si===1){const k=(Math.sin(t*.8)+1)/2;return P.pts(this.z.map(p=>({...this.f(p,k),c:'purple'})),3.5)+g.pill(P.x+P.w-80,P.y+18,`flow ${Math.round(k*100)}%`,'purple')}
  if(si===4){const E=x=>.18*x**4-1.3*x*x+.3*x+3.3,dE=x=>.72*x**3-2.6*x+.3;const r=U.rng(3);let s='';for(let i=0;i<14;i++){let x=-3.6+i*.55;const steps=Math.floor((t*20)%160);const rr=U.rng(i+1);for(let k=0;k<steps;k++)x=U.clamp(x-.01*dE(x)+.1*U.gauss(rr),-3.9,3.9);s+=g.C(P.sx(x),P.sy(E(x)),5,'green')}return s}
  return ''},
steps:[
 {k:'setup',t:'Start from a simple distribution',short:'Base',m:{model:'—',exact:'—'},
  b:'VAEs, GANs and diffusion (module 10) are not the only generative models. Two other families are worth knowing because their ideas run through modern AI.\n\nBoth start from the same goal: describe the probability of data, p(x), so you can score and sample it.'},
 {k:'solution',t:'Normalizing flows',short:'Flows',m:{model:'normalizing flow',exact:'yes'},
  b:'A <b>normalizing flow</b> transforms a simple Gaussian into the data distribution through a chain of <b>invertible</b> functions. Because every step can be undone, the <b>change-of-variables formula</b> gives the exact likelihood of any data point: the Gaussian density times how much the map stretched space (the Jacobian determinant).\n\nExact likelihoods make flows useful for density estimation, anomaly scores and physics.'},
 {k:'technique',t:'Coupling layers',short:'Coupling',
  b:'The trick is cheap invertibility. A <b>coupling layer</b> leaves half the dimensions untouched and uses them to compute a scale and shift for the other half. Undoing it is simple algebra, and the Jacobian is triangular, so its determinant is just the product of the scales.\n\nRealNVP and Glow stack many such layers, swapping which half is transformed.'},
 {k:'technique',t:'Energy-based models',short:'EBMs',m:{model:'energy-based',exact:'no'},
  b:'An <b>energy-based model</b> learns a single number E(x) for each input: low energy for realistic data, high for nonsense. Probability is proportional to exp(−E). Any network can be the energy function, which is very flexible.\n\nThe catch is the normalising constant (the sum over all possible inputs), which is intractable, so training and sampling need tricks.'},
 {k:'insight',t:'Scores, Langevin and diffusion',short:'→ Diffusion',m:{model:'score-based'},
  b:'The gradient of log p(x), the <b>score</b>, does not need the normaliser. Start anywhere, follow the score downhill on the energy with a bit of noise (<b>Langevin dynamics</b>) and you get samples.\n\nLearning the score at many noise levels (<b>score matching</b>) turned out to be the same thing as training a diffusion model. Flow matching, used by modern image models, borrows from flows. These ideas are the theory under lesson 18.1.'}
]});

/* ======================================================= robotics & world models */
ML.add({id:'robotics-world-models',title:'World Models & Robot Foundation Models',min:12,lvl:'Advanced',
sub:'AI that acts in the physical world: learning a simulator in its head, and vision-language-action models that turn instructions into motor commands.',
keys:'world model dreamer genie model-based rl robotics vla vision language action rt-2 openvla pi0 imitation learning sim-to-real',
learn:['What a world model is, and why imagine before acting','Model-based RL (Dreamer)','Vision-language-action models (RT-2, OpenVLA, π0)','Data, sim-to-real and safety challenges'],
cheat:['World model: learns p(next state | state, action); the agent plans or trains inside its imagination.','Dreamer: learn a latent dynamics model, train the policy on imagined rollouts.','VLA: a vision-language model fine-tuned to output robot actions as tokens.','Bottlenecks: robot data is scarce → teleoperation, simulation, video pretraining; safety and reliability are hard.'],
met:[['loop','Loop','repeat'],['data','Data source','db']],
hero:1,
draw(si,g){const s=[];
  if(si===0){s.push(g.box(150,230,150,70,'agent','orange'),g.box(620,230,170,70,'real world','green',{sub:'slow, costly, risky'}),g.A(225,210,535,210,{c:'orange',curve:-30,l:'action',lt:'orange'}),g.A(535,250,225,250,{c:'green',curve:-30,l:'observation',lt:'green'}));
    s.push(g.panel(260,330,'Model-free RL (lesson 11.1)',['learns only by trying things for real','millions of steps: fine in games, impossible for robots'],'red',{w:420}))}
  else if(si===1){s.push(g.box(150,140,150,60,'agent','orange'),g.box(450,140,170,60,'world model','purple',{sub:'learned simulator',hot:1}),g.A(225,140,365,140,{c:'orange',l:'imagined action',lt:'orange',ly:-16}),
      g.box(450,330,170,60,'real world','green'),g.A(450,300,450,172,{c:'green',dash:1,l:'learn dynamics',lt:'green'}));
    s.push(g.panel(640,90,'Imagine, then act',['predict next state & reward','for any action, in latent space','train the policy on thousands','of imagined rollouts','','Dreamer (2019–23); Genie:','playable worlds from video'],'purple'))}
  else if(si===2){s.push(g.T(60,50,'Vision-Language-Action model',{cls:'h'}),g.box(130,150,140,60,'camera image','blue'),g.box(130,280,140,60,'"put the red cup','gray',{sub:'in the sink"'}),g.A(200,150,320,215),g.A(200,280,320,245),
      g.box(420,230,180,90,'vision-language','purple',{sub:'model (pretrained on web)',hot:1}),g.A(510,230,600,230),g.box(700,230,160,70,'action tokens','orange',{sub:'Δx Δy Δz grip'}),g.A(780,265,780,340),g.box(780,370,140,44,'robot arm','green'));
    s.push(g.T(60,440,'RT-2 (2023), OpenVLA (2024), π0 (2024): web knowledge transfers to new objects and instructions',{cls:'m'}))}
  else{s.push(g.T(60,50,'Why robotics is still hard',{cls:'h'}));[['Data','no "internet of robot actions": teleoperation, simulation, human videos','red'],['Sim-to-real','physics, lighting and friction differ in the real world','orange'],['Reliability','a 95% success rate is a broken dishwasher','yellow'],['Safety','actions cannot be undone like text','purple']].forEach(([n,d,c],i)=>s.push(g.box(160,110+i*76,180,52,n,c),g.T(270,114+i*76,d,{cls:'m'})))}
  return s.join('')},
anim(si,t,g){if(si===0){const p=(t%3)/3;return p<.5?g.dot(225,210,535,210,p*2,'orange',{curve:-30}):g.dot(535,250,225,250,(p-.5)*2,'green',{curve:-30})}
  if(si===1){const p=(t%1.2)/1.2;return g.dot(225,140,365,140,p,'orange')+g.dot(365,160,225,160,p,'purple')}return ''},
steps:[
 {k:'problem',t:'Learning by trial is expensive',short:'Problem',m:{loop:'act → observe',data:'real world'},
  b:'Model-free reinforcement learning (lesson 11.1) learns purely from trying actions and seeing rewards. In games it can play millions of rounds. A robot cannot drop a million cups, and real time is slow.\n\nThe answer is to learn a model of how the world responds, and practise inside it.'},
 {k:'solution',t:'World models',short:'World model',m:{loop:'imagine → act',data:'own experience'},
  b:'A <b>world model</b> learns to predict the next state (and reward) given the current state and an action, usually in a compact latent space. The agent can then plan, or train its policy on thousands of <b>imagined</b> rollouts, and only occasionally act for real.\n\nThe Dreamer family mastered many tasks this way. Video generation models (lesson 18.2) are increasingly viewed as world models, and Genie-style models turn videos into playable environments.'},
 {k:'solution',t:'Vision-language-action models',short:'VLA',m:{loop:'see + read → act',data:'web + robot demos'},
  b:'The other big idea is to reuse LLM-style pretraining. A <b>vision-language-action</b> (VLA) model starts from a vision-language model and is fine-tuned on robot demonstrations so it outputs <b>actions as tokens</b>: small arm movements and gripper commands.\n\nBecause it inherits web knowledge, it can follow instructions involving objects it never saw in robot data. RT-2, OpenVLA and π0 are well-known examples.'},
 {k:'tradeoff',t:'What is still hard',short:'Limits',m:{data:'scarce'},
  b:'There is no internet-scale dataset of robot actions, so data comes from teleoperation, simulation and human videos. Simulators never match reality exactly (the <b>sim-to-real gap</b>). Physical actions need far higher reliability than chat, and mistakes can hurt people or property.\n\nProgress is fast, but this is one of the least “solved” areas in this course.'}
]});

/* ======================================================= 3D generation */
ML.add({id:'3d-generation',title:'3D: NeRF & Gaussian Splatting',min:12,lvl:'Advanced',
sub:'Turn a handful of photos into a 3D scene you can fly through, and how text-to-3D builds on image diffusion.',
keys:'nerf neural radiance field volume rendering gaussian splatting 3dgs novel view synthesis text to 3d dreamfusion score distillation photogrammetry',
learn:['Novel-view synthesis: the problem','NeRF: a network that answers “colour and density here?”','3D Gaussian Splatting: millions of blobs, rasterised fast','Text-to-3D with image diffusion'],
cheat:['NeRF: MLP(x,y,z, view dir) → (colour, density); render by integrating along camera rays.','Slow to train and render; positional encodings / hash grids speed it up.','3D Gaussian Splatting: optimise millions of coloured 3D Gaussians; rasterise in real time.','Text-to-3D (DreamFusion): optimise a 3D scene so its renders look right to a 2D diffusion model.'],
met:[['repr','Representation','layers'],['speed','Render speed','bolt']],
hero:2,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Photos in, any viewpoint out',{cls:'h'}));for(let i=0;i<5;i++){const a=-1.2+i*.6,x=430+260*Math.sin(a),y=270-120*Math.cos(a);s.push(g.R(x-26,y-18,52,36,{fill:'var(--blue-bg)',stroke:'var(--edge)',rx:4}),g.A(x,y,430+40*Math.sin(a),270-20*Math.cos(a),{c:'gray',op:.5,head:false}))}
    s.push(`<ellipse cx="430" cy="290" rx="60" ry="34" style="fill:var(--orange-bg);stroke:var(--edge);stroke-width:1.5"/>`,g.T(430,295,'object',{a:'middle',cls:'b'}),g.R(392,380,76,44,{fill:'var(--green-bg)',stroke:'var(--green)',sw:2.5,dash:'5 4',rx:4}),g.T(430,446,'new viewpoint?',{a:'middle',cls:'b',c:'green'}))}
  else if(si===1){s.push(g.T(60,50,'NeRF: a neural field',{cls:'h'}),g.R(80,150,60,44,{fill:'var(--blue-bg)',stroke:'var(--edge)',rx:4}),g.T(110,214,'camera',{a:'middle',cls:'m'}));s.push(g.A(140,172,560,260,{c:'orange'}));
    for(let i=1;i<9;i++){const x=140+i*48,y=172+i*10.5;s.push(g.C(x,y,5,i>4&&i<7?'red':'yellow',{op:i>4&&i<7?1:.5}))}
    s.push(g.box(650,180,200,70,'MLP(x, y, z, view)','purple',{sub:'→ colour, density'}),g.panel(80,300,'Volume rendering',['sample points along each pixel’s ray','ask the network for colour + density at each','blend them front-to-back → pixel colour','train so rendered pixels match the photos'],'purple',{w:560}))}
  else if(si===2){s.push(g.T(60,50,'3D Gaussian Splatting (2023)',{cls:'h'}));const r=U.rng(7);for(let i=0;i<70;i++){const a=r()*6.28,R=r()*120;const x=300+R*Math.cos(a)*1.3,y=250+R*Math.sin(a)*.8;s.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(6+r()*22).toFixed(1)}" ry="${(3+r()*10).toFixed(1)}" transform="rotate(${(r()*180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" style="fill:var(--${['orange','yellow','red','brown','pink'][i%5]});opacity:.35"/>`)}
    s.push(g.panel(540,90,'Millions of 3D blobs',['each Gaussian: position,','shape, colour, opacity','"splat" them onto the screen','like a GPU rasteriser','optimise all with gradients','','→ real-time rendering,','high quality, fast training'],'orange'))}
  else{s.push(g.T(60,50,'Text-to-3D with a 2D diffusion model',{cls:'h'}),g.box(150,240,160,90,'3D scene','orange',{sub:'NeRF / splats'}),g.A(232,240,330,240),g.box(400,240,120,56,'render a','blue',{sub:'random view'}),g.A(462,240,560,240),g.box(650,240,190,70,'image diffusion','purple',{sub:'"does this look like a corgi?"'}),
      g.A(650,280,232,300,{c:'red',curve:60,l:'gradient: make it look more like the prompt',lt:'red'}));
    s.push(g.T(60,440,'DreamFusion (2022) score distillation; newer systems generate multi-view images or 3D directly from large 3D datasets',{cls:'m'}))}
  return s.join('')},
steps:[
 {k:'problem',t:'Novel-view synthesis',short:'Problem',m:{repr:'—',speed:'—'},
  b:'Take 50 to 200 phone photos around an object or room. Can we render it from a viewpoint where nobody stood? Classical photogrammetry builds a mesh, but struggles with shiny, thin or fuzzy things.\n\nTwo learned representations changed this field: NeRF (2020) and 3D Gaussian Splatting (2023).'},
 {k:'technique',t:'Neural radiance fields',short:'NeRF',m:{repr:'neural field',speed:'seconds per frame (original)'},
  b:'A <b>NeRF</b> is a small network that answers one question for any point in space and viewing direction: what colour is here, and how dense? To draw a pixel, shoot a ray from the camera, sample points along it, and blend their colours by density (<b>volume rendering</b>). Train until rendered pixels match the photos.\n\nIt reproduces reflections and fine detail beautifully but the original was slow, which led to many speed-ups.'},
 {k:'solution',t:'Gaussian splatting',short:'3DGS',m:{repr:'explicit Gaussians',speed:'real time'},
  b:'<b>3D Gaussian Splatting</b> replaces the network with millions of small coloured, semi-transparent 3D blobs. They are projected (“splatted”) onto the screen with a fast rasteriser, and their positions, shapes and colours are optimised by gradient descent against the photos.\n\nIt trains in minutes and renders in real time, which is why it spread quickly into maps, real estate, film and games.'},
 {k:'insight',t:'Text-to-3D',short:'Text → 3D',m:{repr:'scene + diffusion prior'},
  b:'With no photos at all, you can still get 3D by borrowing a 2D image model. <b>DreamFusion</b> renders a 3D scene from random angles and nudges the scene so each render looks more like the prompt to a text-to-image diffusion model (<b>score distillation</b>).\n\nNewer systems generate consistent multi-view images or train directly on large 3D datasets, and are much faster.'}
]});

/* ======================================================= AI for science */
ML.add({id:'ai-for-science',title:'AI for Science: AlphaFold & Beyond',min:11,lvl:'Intermediate',
sub:'How deep learning predicted protein structures, won a Nobel Prize, and is spreading to weather, materials and maths.',
keys:'alphafold protein structure prediction evoformer msa structure module alphafold 3 nobel graphcast weather materials ai for science',
learn:['The protein folding problem','How AlphaFold 2 reasons over evolution and geometry','AlphaFold 3 and diffusion for molecules','Other wins: weather, materials, maths'],
cheat:['Protein = chain of amino acids that folds into a 3D shape; shape determines function.','AlphaFold 2: MSA (evolutionary relatives) + pair features → Evoformer attention → 3D structure module.','AlphaFold 3: broader molecules, diffusion-based structure generation.','GraphCast-style models: medium-range weather forecasts in about a minute on one TPU.'],
met:[['domain','Domain','globe'],['key','Key idea','bolt']],
hero:1,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Sequence → shape',{cls:'h'}));s.push(g.chips(60,90,'MKTAYIAKQRQISFVKSHFSRQ'.split('').map((c,i)=>({t:c,c:['blue','green','orange','purple','red'][i%5]})),{gap:3,minw:18}).svg);
    const pts=U.range(22).map(i=>[430+120*Math.cos(i*.55)*Math.exp(-i*.02),290+80*Math.sin(i*.9)*Math.cos(i*.21)]);s.push(g.L(pts,'purple',{w:3}));pts.forEach((p,i)=>s.push(g.C(p[0],p[1],6,['blue','green','orange','purple','red'][i%5])));
    s.push(g.panel(60,170,'Why it matters',['shape decides what a protein does','experiments: months to years per structure','~200 M known sequences, far fewer structures'],'blue'))}
  else if(si===1){const st=[['sequence','gray'],['MSA: relatives','blue'],['Evoformer','purple'],['structure module','orange'],['3D + confidence','green']];st.forEach(([l,c],i)=>{s.push(g.box(95+i*167,200,140,64,l,c,{hot:i===2,fs:10.5}));if(i<4)s.push(g.A(166+i*167,200,191+i*167,200))});
    s.push(g.panel(60,290,'Key ideas',['co-evolution: positions that mutate together are probably in contact','attention passes information between the MSA and a residue-pair map','the structure module places atoms; pLDDT says how confident each part is'],'purple',{w:720}))}
  else if(si===2){s.push(g.T(60,50,'Impact',{cls:'h'}));s.push(g.panel(60,90,'AlphaFold DB',['predicted structures for','~200 M proteins, free','used by millions of researchers'],'green'),g.panel(450,90,'Nobel Prize in Chemistry 2024',['Hassabis & Jumper (AlphaFold)','Baker (computational protein','design)'],'yellow'),
      g.panel(60,260,'AlphaFold 3 (2024)',['proteins + DNA/RNA + small molecules + ions','a diffusion module generates the joint structure (lesson 11.3 ideas)'],'purple',{w:620}))}
  else{s.push(g.T(60,50,'Beyond proteins',{cls:'h'}));[['Weather','GraphCast-style graph networks forecast 10 days in about a minute','blue'],['Materials','models propose and screen new stable crystals','orange'],['Maths','AI systems solve olympiad problems; formal proof assistants check them','purple'],['Fusion & physics','RL controls plasma; neural surrogates replace slow simulations','red']].forEach(([n,d,c],i)=>s.push(g.box(160,110+i*76,170,52,n,c),g.T(265,114+i*76,d,{cls:'m'})));
    s.push(g.T(60,440,'common thread: a fast learned surrogate + a way to check answers against reality',{cls:'b'}))}
  return s.join('')},
steps:[
 {k:'problem',t:'The protein folding problem',short:'Problem',m:{domain:'biology',key:'—'},
  b:'Proteins are chains of amino acids that fold into precise 3D shapes, and the shape determines what they do: catalyse a reaction, bind a virus, carry oxygen. Determining a shape experimentally can take months or years.\n\nPredicting the shape from the sequence alone was a 50-year grand challenge.'},
 {k:'solution',t:'How AlphaFold 2 works',short:'AlphaFold 2',m:{key:'evolution + attention + geometry'},
  b:'AlphaFold 2 (2020–21) first gathers the protein’s evolutionary relatives (a <b>multiple sequence alignment</b>). Positions that mutate together across species tend to touch in 3D.\n\nAn attention-based network, the <b>Evoformer</b>, refines both the alignment and a map of residue pairs. A <b>structure module</b> then places the atoms in 3D, and every part comes with a confidence score. Its accuracy at the CASP14 competition was close to experimental methods for many proteins.'},
 {k:'insight',t:'Impact',short:'Impact',m:{key:'open database'},
  b:'DeepMind and EMBL-EBI released predicted structures for roughly 200 million proteins. The 2024 Nobel Prize in Chemistry went to Demis Hassabis and John Jumper for AlphaFold and to David Baker for computational protein design.\n\n<b>AlphaFold 3</b> extends prediction to complexes with DNA, RNA and drug-like molecules, using a diffusion module to generate the joint structure.'},
 {k:'recap',t:'Beyond proteins',short:'Beyond',m:{domain:'weather, materials, maths'},
  b:'The same pattern (a learned model that is much faster than simulation, checked against reality) is spreading: graph networks that forecast global weather in minutes, models that propose new materials, RL controllers for fusion plasma, and AI systems that solve olympiad maths with verifiable proofs.\n\nThe hard part is usually trustworthy validation, not the network.'}
]});
})();
