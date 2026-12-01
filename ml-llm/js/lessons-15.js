/* ML additions: data prep & leakage, tuning, production, imbalance & calibration, explainability, recommenders, anomalies, contrastive learning, GNNs */
(function(){const U=ML.U,ST=ML.ST;const pct=(v,d=1)=>(v*100).toFixed(d)+'%';const rowsT=ST.rowsT;

/* ======================================================= 5.5 data prep & leakage */
ML.add({id:'data-prep-leakage',title:'Data Preparation & Leakage',min:12,lvl:'Beginner',
sub:'Encoding, scaling and missing values, and the silent killer: information from the future or the test set sneaking into training.',
keys:'feature engineering data cleaning one hot encoding target encoding scaling standardization missing values imputation data leakage target leakage train test contamination pipeline',
learn:['Turning raw columns into features','Encoding categories and scaling numbers','Handling missing values','Target leakage and train/test contamination','Pipelines that fit on training data only'],
cheat:['Categories: one-hot (few levels), target/frequency encoding or embeddings (many).','Scale for distance- and gradient-based models (kNN, SVM, nets); trees don’t care.','Missing: impute (median, model) and add a “was missing” flag; missingness can be informative.','Target leakage: a feature that is only known AFTER the outcome (e.g. “refund issued”).','Contamination: fitting scalers, encoders or feature selection on all data before splitting.','Put every step in a pipeline fitted inside each CV fold.'],
met:[['stage','Stage','layers'],['cv','Validation score','check'],['prod','Production','alert']],
hero:3,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Raw table → model-ready features',{cls:'h'}));const raw=[['city','signup','plan','spend','churned'],['Jakarta','2024-03-02','pro','120','0'],['Bandung','—','basic','—','1'],['jakarta ','2024-07-19','PRO','95','0'],['Medan','2025-01-05','basic','40000','1']];
    raw.forEach((r,i)=>r.forEach((c,j)=>s.push(g.R(60+j*112,80+i*32,108,28,{rx:4,fill:i===0?'var(--gray-bg)':c==='—'?'var(--red-bg)':c==='40000'||c==='jakarta '||c==='PRO'?'var(--yellow-bg)':'var(--bg)',stroke:'var(--line2)'}),g.T(114+j*112,99+i*32,c,{a:'middle',cls:i?'':'b',size:10.5}))));
    s.push(g.panel(60,260,'Typical problems',['missing values (red)','inconsistent text: "jakarta ", "PRO" (yellow)','outliers / unit errors: spend 40000','dates and categories a model can’t use directly'],'red',{w:380}),g.panel(470,260,'Feature engineering',['clean & normalise text','date → tenure, weekday, month','ratios: spend per month','domain knowledge beats','fancy models'],'green'))}
  else if(si===1){s.push(g.T(60,50,'Encoding categories, scaling numbers',{cls:'h'}));['pro','basic','team'].forEach((c,i)=>{s.push(g.T(80,110+i*34,c,{cls:'b'}));[1,0,0].map((v,j)=>[0,1,2].map(k=>k===i?1:0)[j]).forEach((v,j)=>s.push(g.R(150+j*44,94+i*34,40,26,{rx:4,fill:v?'var(--blue-bg)':'var(--bg)',stroke:'var(--line2)'}),g.T(170+j*44,112+i*34,String(v),{a:'middle',cls:'b'})))});
    s.push(g.T(150,84,'is_pro is_basic is_team',{cls:'m',size:9.5}),g.panel(60,220,'Categories',['one-hot: one 0/1 column per level','many levels (10,000 cities)? target or','frequency encoding, hashing, or embeddings','trees (CatBoost, LightGBM) handle them natively'],'blue',{w:390}));
    const P=g.plot({x:510,y:80,w:300,h:150,xr:[-3,3],yr:[0,1],grid:false,title:'standardise: z = (x − mean) / sd'});s.push(P.svg,P.fn(x=>ST.phi(x)*2.4,'orange',{w:2.4}));
    s.push(g.panel(490,260,'Scaling',['needed for kNN, SVM, PCA,','linear models with penalties,','neural nets','not needed for trees','log-transform skewed money'],'orange'))}
  else if(si===2){s.push(g.T(60,50,'Missing values',{cls:'h'}),rowsT(g,60,90,[['Drop rows','only if few and missing at random; can bias results','gray'],['Simple imputation','median / mode; fast and robust','blue'],['Model-based imputation','kNN or iterative imputation from other columns','purple'],['Missing-indicator flag','"income_missing = 1": missingness itself predicts','orange'],['Native handling','gradient-boosted trees learn a default direction','green']],{bw:220}))}
  else if(si===3){s.push(g.bars(100,90,380,280,[.97,.71],{labels:['validation AUC','production AUC'],c:['green','red'],fmt:v=>v.toFixed(2),max:1}));
    s.push(g.panel(530,60,'Target leakage',['churn model with a feature','"days since last support','ticket about cancelling"','','that ticket happens as','part of churning: known','only AFTER the outcome','','looks brilliant offline,','useless in production'],'red'));
    s.push(g.T(100,420,'If a validation score looks too good to be true, hunt for leakage first.',{cls:'b'}))}
  else{s.push(g.T(60,50,'Train/test contamination and pipelines',{cls:'h'}));
    s.push(g.box(160,130,200,46,'ALL data','red',{sub:'fit scaler / select features'}),g.A(160,153,160,215,{c:'red'}),g.box(160,240,200,46,'then split','red',{sub:'test set already "seen"'}));
    s.push(g.box(560,130,200,46,'split first','green'),g.A(560,153,560,215,{c:'green'}),g.box(560,240,200,46,'pipeline.fit(train)','green',{sub:'transform test with it'}));
    s.push(g.panel(60,320,'Rules',['split (by time or by user group if needed) BEFORE any fitting','every step that learns from data (imputer, scaler, encoder, selector) goes in a pipeline','cross-validation refits the whole pipeline in each fold (lesson 5.2)'],'green',{w:700}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Raw data is messy',short:'Raw data',m:{stage:'raw'},
  b:'Real tables have missing cells, inconsistent text (“jakarta ”, “PRO”), unit errors and columns no model can use as they are, like dates.\n\n<b>Feature engineering</b> turns them into informative numbers: tenure in days, spend per month, weekday of signup. Good features built from domain knowledge usually beat a fancier algorithm.'},
 {k:'technique',t:'Encoding and scaling',short:'Encode/scale',m:{stage:'features'},
  b:'Categories become numbers with <b>one-hot encoding</b> (one 0/1 column per level). With thousands of levels, use target or frequency encoding, hashing, or learned embeddings (lesson 11.2).\n\nModels that use distances or gradients (kNN, SVM, PCA, neural nets) need features on similar scales: <b>standardise</b> them. Trees split on thresholds and don’t care.'},
 {k:'technique',t:'Missing values',short:'Missing',m:{stage:'imputation'},
  b:'Dropping incomplete rows is easy but can bias results if missingness is related to the outcome. Impute with the median, or model each column from the others.\n\nAdd a “was missing” flag: the fact that someone skipped “income” can itself be predictive. Gradient-boosted trees handle missing values natively.'},
 {k:'problem',t:'Target leakage',short:'Leakage',m:{stage:'validation',cv:'AUC 0.97',prod:'AUC 0.71'},
  b:'A churn model scores a stunning 0.97 AUC offline and 0.71 in production. The culprit: a feature that only exists <i>because</i> the customer was already churning, like a cancellation support ticket.\n\n<b>Target leakage</b> means using information that would not be available at prediction time. Ask of every feature: would I know this at the moment I need to predict?'},
 {k:'solution',t:'Split first, then fit a pipeline',short:'Pipelines',m:{stage:'pipeline',prod:'matches validation'},
  b:'Subtler leakage: fitting the scaler, imputer, encoder or feature selection on <i>all</i> the data before splitting, so the test set influences training. Or random splits when rows from the same user or time period end up on both sides.\n\nSplit first (by time or by group when needed), then put every learned step in a <b>pipeline</b> that is fitted on training data only and refitted inside each cross-validation fold.'}
]});

/* ======================================================= 5.6 hyperparameter tuning */
ML.add({id:'hyperparameter-tuning',title:'Hyperparameter Tuning',min:11,lvl:'Intermediate',lab:'tune',
sub:'Learning rates, depths, penalties: settings the model can’t learn itself. Grid, random and Bayesian search, early stopping and nested CV.',
keys:'hyperparameter tuning grid search random search bayesian optimization gaussian process successive halving hyperband optuna early stopping nested cross validation validation curve',
learn:['Parameters vs hyperparameters','Validation curves','Why random search beats grid search','Bayesian optimisation and early stopping','Keeping the test set honest'],
cheat:['Hyperparameters are set before training (depth, learning rate, λ); tune them on validation data.','Random search tries more distinct values of the important hyperparameters than a grid.','Bayesian optimisation fits a surrogate model of the score and picks promising points.','Successive halving / Hyperband stop bad trials early.','Nested CV or a final untouched test set: tuning on the test set is leakage.'],
met:[['method','Method','gear'],['best','Best score','target'],['trials','Trials','repeat']],
hero:2,
setup(){this.F=(a,b)=>Math.exp(-((a-.62)**2)/.02)*.9+.1-((b-.5)**2)*.05;this.grid=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)this.grid.push([.2+i*.3,.2+j*.3]);const best=a=>Math.max(...a.map(([x,y])=>this.F(x,y)));for(let sd=1;sd<200;sd++){const r=U.rng(sd);this.rand=U.range(9).map(()=>[r(),r()]);if(best(this.rand)>.85&&best(this.rand)<.97)break}this.steps[2].m={method:'grid vs random',best:`${best(this.grid).toFixed(2)} vs ${best(this.rand).toFixed(2)}`,trials:'9 each'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Parameters vs hyperparameters',{cls:'h'}),g.panel(60,90,'Parameters (learned)',['regression weights','tree split thresholds','neural-net weights','→ fitted by the training algorithm'],'blue',{w:330}),g.panel(430,90,'Hyperparameters (chosen)',['learning rate, number of trees','max depth, min samples per leaf','regularisation strength λ','→ chosen by comparing validation scores'],'orange',{w:330}));
    s.push(g.T(60,300,'Tune on validation data (or CV), never on the test set.',{cls:'b'}))}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:520,h:380,xr:[1,15],yr:[.5,1],xl:'max tree depth',yl:'accuracy',grid:false});s.push(P.svg,P.fn(d=>.6+.38*(1-Math.exp(-d/2.5)),'blue',{w:2.8}),P.fn(d=>.6+.3*(1-Math.exp(-d/2))-.012*Math.max(0,d-5)**1.3,'orange',{w:2.8}),ST.vl(g,P,5,'green','best depth ≈ 5',{dash:1}),g.T(P.sx(12),P.sy(.97),'training',{c:'blue',cls:'b'}),g.T(P.sx(11),P.sy(.78),'validation',{c:'orange',cls:'b'}),ST.xt(g,P,[1,5,10,15]));
    s.push(g.panel(620,50,'Validation curve',['score vs one','hyperparameter','','left: underfit','right: overfit','(lesson 5.2)','','pick the validation peak'],'purple'))}
  else if(si===2){[['grid search (9 trials)',this.grid,60],['random search (9 trials)',this.rand,450]].forEach(([t,pts,x])=>{const P=g.plot({x,y:60,w:340,h:300,xr:[0,1],yr:[0,1],grid:false,title:t});s.push(P.svg,P.clip(P.field((a,b)=>{const v=this.F(a,b);return v>.8?'green':v>.5?'yellow':v>.25?'orange':null},30,.3)));
      pts.forEach(([a,b])=>s.push(g.C(P.sx(a),P.sy(b),6,'blue'),`<line x1="${P.sx(a)}" x2="${P.sx(a)}" y1="${P.y+P.h}" y2="${P.y+P.h+8}" style="stroke:var(--blue);stroke-width:2"/>`));s.push(g.T(P.x+P.w/2,P.y+P.h+26,'important hyperparameter →',{a:'middle',cls:'m'}),g.T(P.x-10,P.y+P.h/2,'unimportant →',{a:'middle',cls:'m',rot:-90}))});
    s.push(g.T(60,420,'Grid tests only 3 values of the important axis; random tests 9. (Bergstra & Bengio 2012)',{cls:'b'}))}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:520,h:380,xr:[0,1],yr:[0,1.1],xl:'learning rate (scaled)',yl:'validation score',grid:false});const f=x=>this.F(x,.5);const obs=[.1,.35,.9,.55,.68];
    const mu=x=>{let w=0,v=0;obs.forEach(o=>{const k=Math.exp(-((x-o)**2)/.01);w+=k;v+=k*f(o)});return w>1e-6?v/(w+.05)+.4*(.05/(w+.05)):.4},sd=x=>.25/(1+obs.reduce((s,o)=>s+Math.exp(-((x-o)**2)/.01),0)*2);
    const up=[],dn=[];for(let x=0;x<=1;x+=.01){up.push([P.sx(x),P.sy(Math.min(1.1,mu(x)+2*sd(x)))]);dn.unshift([P.sx(x),P.sy(Math.max(0,mu(x)-2*sd(x)))])}
    s.push(P.svg,g.poly(up.concat(dn),'purple',.18),P.fn(mu,'purple',{w:2.4,cls:'dash'}),P.fn(f,'gray',{w:1.4,op:.6}),P.pts(obs.map((x,i)=>({x,y:f(x),c:i===4?'orange':'blue'})),6));
    s.push(g.panel(620,50,'Bayesian optimisation',['fit a surrogate (Gaussian','process / TPE) to the','trials so far (purple)','','next trial: where the','mean is high OR the','uncertainty is big','','Optuna, Hyperopt,','Vizier, Ax'],'purple'))}
  else{s.push(g.T(60,50,'Budget and honesty',{cls:'h'}),rowsT(g,60,90,[['Early stopping','stop training when validation loss stops improving','blue'],['Successive halving / Hyperband','start many trials, kill the worst half, repeat','orange'],['Nested cross-validation','inner loop tunes, outer loop estimates performance','purple'],['Untouched test set','evaluate ONCE at the very end','green'],['Sensible defaults first','tuning usually buys a few %, data buys more','gray']],{bw:250}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Settings the model can’t learn',short:'Hyperparameters',m:{method:'—'},
  b:'Training learns <b>parameters</b> (weights, split thresholds). <b>Hyperparameters</b> such as learning rate, tree depth, number of trees and regularisation strength are chosen before training and change what the model can learn.\n\nThey are tuned by comparing scores on validation data or cross-validation, never on the final test set.'},
 {k:'insight',t:'Validation curves',short:'One knob',m:{method:'sweep one value'},
  b:'Sweep one hyperparameter and plot training and validation scores. Training keeps improving as the model gets more flexible; validation peaks and then falls as it starts to overfit (lesson 5.2).\n\nPick the peak, or a slightly simpler model if the scores are within noise.'},
 {k:'solution',t:'Random beats grid',short:'Grid vs random',
  b:'With several hyperparameters, a grid wastes trials: if only one really matters, a 3×3 grid tests just 3 values of it. Random search with the same 9 trials tests 9 different values of every hyperparameter.\n\nBergstra and Bengio (2012) showed random search finds as-good settings with far fewer trials.',
  tip:['Try it','The Lab’s tuning playground races grid, random and Bayesian search on a hidden score landscape.']},
 {k:'technique',t:'Bayesian optimisation',short:'Bayes opt',m:{method:'surrogate model'},
  b:'Each trial can take hours, so be smart about the next one. <b>Bayesian optimisation</b> fits a cheap surrogate model (a Gaussian process or tree-structured estimator) to the trials so far, then picks the point that best balances a high predicted score with high uncertainty.\n\nIt is explore/exploit again, as in bandits (lesson 3.4). Optuna and Hyperopt implement it.'},
 {k:'recap',t:'Budget and honesty',short:'Budget',m:{method:'early stop + nested CV'},
  b:'Stop bad runs early: <b>successive halving</b> and Hyperband give many configurations a small budget, keep the best half, and repeat. Use early stopping inside each run.\n\nIf you tune and evaluate on the same folds, the score is optimistic. Use <b>nested cross-validation</b> or keep a test set you touch exactly once.'}
]});

/* ======================================================= 5.7 ML in production */
ML.add({id:'ml-in-production',title:'ML in Production: Drift, Monitoring & Fairness',min:12,lvl:'Intermediate',
sub:'A model is not done when it is deployed. Training–serving skew, data drift, monitoring, retraining, and checking who it fails.',
keys:'mlops production monitoring data drift concept drift covariate shift population stability index psi training serving skew retraining feature store fairness demographic parity equalized odds',
learn:['Training–serving skew','Data drift and concept drift','Monitoring and drift metrics like PSI','Retraining loops and shadow deployments','Fairness checks across groups'],
cheat:['Skew: features computed differently online vs offline → use one feature pipeline / feature store.','Covariate drift: inputs change. Concept drift: the input→output relationship changes.','Monitor inputs (PSI, KS test), predictions, and outcome metrics once labels arrive.','PSI > 0.25 usually signals a major shift.','Ship carefully: shadow mode, canary, A/B test the model (module 03).','Check error rates and positive rates per group; fairness definitions can conflict.'],
met:[['stage','Stage','layers'],['metric','Metric','chart'],['alert','Alert','alert']],
hero:2,
setup(){const r=U.rng(4);this.a=U.range(3000).map(()=>U.gauss(r)*1+3);this.b=U.range(3000).map(()=>U.gauss(r)*1.2+3.8);const bins=10,ea=ST.hist(this.a,0,8,bins).map(v=>Math.max(v/3000,1e-4)),eb=ST.hist(this.b,0,8,bins).map(v=>Math.max(v/3000,1e-4));this.psi=ea.reduce((s,p,i)=>s+(eb[i]-p)*Math.log(eb[i]/p),0);this.steps[2].m={metric:'PSI '+this.psi.toFixed(2),alert:this.psi>.25?'major drift':'ok'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Training–serving skew',{cls:'h'}),g.box(170,130,220,50,'offline (Python, SQL)','blue',{sub:'avg spend over 30 days'}),g.box(170,250,220,50,'online (Java service)','orange',{sub:'avg spend over 30 sessions'}),g.box(560,190,200,56,'same model','gray'),g.A(280,130,460,180,{c:'blue'}),g.A(280,250,460,200,{c:'orange'}));
    s.push(g.panel(60,330,'Fix',['one feature definition used in both places (feature store)','log online features and compare with offline values'],'green',{w:540}))}
  else if(si===1){const P=g.plot({x:60,y:50,w:330,h:280,xr:[0,10],yr:[0,10],grid:false,title:'covariate drift: inputs move'});const r=U.rng(2);s.push(P.svg,P.pts(U.range(40).map(()=>({x:2+r()*4,y:2+r()*4,c:'blue'})),3.5),P.pts(U.range(40).map(()=>({x:5+r()*4,y:5+r()*4,c:'orange'})),3.5));
    const Q=g.plot({x:460,y:50,w:330,h:280,xr:[0,10],yr:[0,10],grid:false,title:'concept drift: the rule changes'});s.push(Q.svg,Q.line([[0,0],[10,10]],'blue',{w:2.4}),Q.line([[0,3],[10,6]],'orange',{w:2.4,cls:'dash'}),g.T(Q.sx(6),Q.sy(9),'before',{c:'blue',cls:'b'}),g.T(Q.sx(6.5),Q.sy(4.4),'after (new fraud tactic)',{c:'orange',cls:'b'}));
    s.push(g.T(60,380,'Both silently degrade accuracy: COVID shopping, new fraud patterns, a new app version, seasonality.',{cls:'b'}))}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,8],yr:[0,.25],xl:'feature value (e.g. basket size)',yl:'share',grid:false});const h1=ST.hist(this.a,0,8,20).map(v=>v/3000),h2=ST.hist(this.b,0,8,20).map(v=>v/3000);s.push(P.svg,ST.bars(g,P,h1,0,8,'blue',{op:45}),ST.bars(g,P,h2,0,8,'orange',{op:30}));
    s.push(g.panel(610,50,'Population stability',['blue: training data','orange: last week','','PSI = Σ (q−p)·ln(q/p)',`= ${this.psi.toFixed(2)}`,'','< 0.1  stable','0.1–0.25  watch','> 0.25  investigate'],this.psi>.25?'red':'yellow'))}
  else if(si===3){const st=[['data','blue'],['train','purple'],['validate','orange'],['shadow / canary','yellow'],['A/B test','green'],['monitor','red']];st.forEach(([t,c],i)=>{const a=-Math.PI/2+i*2*Math.PI/6,x=330+Math.cos(a)*150,y=240+Math.sin(a)*150;s.push(g.box(x,y,140,44,t,c));const b=a+2*Math.PI/6;s.push(g.A(x+Math.cos(a+.5)*40,y+Math.sin(a+.5)*30,330+Math.cos(b)*150-Math.cos(b-.5)*40,240+Math.sin(b)*150-Math.sin(b-.5)*30,{c:'edge',curve:-14}))});
    s.push(g.panel(560,60,'The loop',['monitor inputs, outputs,','latency and business','metrics','','drift or decay →','retrain on fresh data','','new model: shadow mode,','then canary, then a','proper A/B test'],'blue'))}
  else{const grp=[['group A',.12,.30],['group B',.25,.12]];s.push(g.T(60,50,'Fairness: who does the model fail?',{cls:'h'}));grp.forEach(([n,fp,fn],i)=>s.push(g.T(80,120+i*90,n,{cls:'b'}),g.hbars(160,95+i*90,460,[['false pos.',fp],['false neg.',fn]],{c:['orange','red'],max:.35,lw:90,fmt:v=>pct(v,0)})));
    s.push(g.panel(60,290,'Fairness criteria (they can conflict)',['demographic parity: equal positive-prediction rates','equalised odds: equal false-positive AND false-negative rates','calibration: a score of 0.7 means 70% in every group','report metrics per group; involve the people affected'],'purple',{w:620}))}
  return s.join('');
},
steps:[
 {k:'problem',t:'Training–serving skew',short:'Skew',m:{stage:'deploy'},
  b:'The model was trained on features computed in a notebook; the live service computes “the same” features in different code, slightly differently. Predictions quietly go wrong.\n\nThe cure is one feature definition for both: a shared pipeline or <b>feature store</b>, plus logging live features and comparing them with offline values.'},
 {k:'insight',t:'The world drifts',short:'Drift',m:{stage:'months later'},
  b:'<b>Covariate drift</b>: the inputs change (new markets, a new app version, a pandemic). <b>Concept drift</b>: the relationship between inputs and outcome changes (fraudsters adapt, tastes shift).\n\nEither one silently erodes accuracy, often long before labels arrive to show it.'},
 {k:'technique',t:'Measuring drift',short:'PSI',m:{stage:'monitoring'},
  b:'Compare each feature’s live distribution with training. The <b>population stability index</b> sums <code>(q − p)·ln(q/p)</code> over bins; above about 0.25 is a major shift. KS tests and χ² tests (lesson 2.3) do the same job.\n\nAlso monitor the prediction distribution, latency and, once labels arrive, the real accuracy and business metrics.'},
 {k:'solution',t:'The retraining loop',short:'Lifecycle',m:{stage:'retrain → ship'},
  b:'Production ML is a loop: collect data, train, validate, deploy, monitor, retrain. Ship new models cautiously: <b>shadow mode</b> (predict without acting), a small <b>canary</b>, then a proper A/B test against the old model (module 03).\n\nSculley et al.’s “Hidden technical debt in machine learning systems” is the classic warning: the model is the small part of the system.'},
 {k:'tradeoff',t:'Fairness',short:'Fairness',m:{stage:'audit',metric:'per-group error rates'},
  b:'A model can be accurate overall and still fail one group far more often. Report error rates, positive rates and calibration <b>per group</b>.\n\nCommon criteria are demographic parity, equalised odds and calibration within groups. When base rates differ, they cannot all hold at once, so choosing between them is a value judgement to make explicitly, with the people affected.'}
]});

/* ======================================================= 6.7 imbalance & calibration */
ML.add({id:'imbalanced-calibration',title:'Imbalanced Data, Thresholds & Calibration',min:12,lvl:'Intermediate',lab:'threshold',
sub:'When 1 in 1,000 is fraud, accuracy is useless. Precision–recall, cost-based thresholds, resampling, and probabilities you can trust.',
keys:'imbalanced classes rare events fraud accuracy paradox precision recall pr curve threshold cost sensitive class weights smote undersampling calibration reliability diagram platt isotonic brier',
learn:['The accuracy paradox','Precision–recall curves for rare events','Choosing a threshold from costs','Class weights and resampling','Calibrating predicted probabilities'],
cheat:['With 0.5% positives, “always no” is 99.5% accurate and useless.','Use precision, recall, PR-AUC; ROC-AUC can look rosy on rare events.','Threshold = business decision: pick where expected cost is lowest.','Class weights or resampling (undersample, SMOTE) shift the threshold; they don’t add information.','Calibrated: of cases scored 0.7, about 70% are positive. Fix with Platt or isotonic scaling.'],
met:[['acc','Accuracy','check'],['pr','Precision / recall','target'],['cal','Calibration','scale']],
hero:2,
setup(){const r=U.rng(13);this.d=U.range(6000).map(()=>{const y=r()<.02?1:0;const s=U.sigmoid((y?1.6:-1.6)+U.gauss(r)*1.4-1.2);return {y,s}});this.P=this.d.filter(p=>p.y).length;
  this.at=t=>{let tp=0,fp=0;this.d.forEach(p=>{if(p.s>=t){if(p.y)tp++;else fp++}});return {tp,fp,prec:tp/Math.max(1,tp+fp),rec:tp/this.P}};
  this.cost=t=>{const a=this.at(t);return (this.P-a.tp)*100+a.fp*2};let best=.5,bc=1e9;for(let t=.02;t<.98;t+=.01){const c=this.cost(t);if(c<bc){bc=c;best=t}}this.best=best;
  this.steps[0].m={acc:'98.0% ("always no")',pr:'recall 0%'};const a=this.at(best);this.steps[2].m={pr:`${pct(a.prec,0)} / ${pct(a.rec,0)} at t = ${best.toFixed(2)}`}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'6,000 transactions, 2% fraud',{cls:'h'}));for(let i=0;i<600;i++){const fr=i%50===7;s.push(g.R(60+(i%40)*12,80+Math.floor(i/40)*12,9,9,{rx:2,fill:fr?'var(--red)':'var(--line)'}))}
    s.push(g.panel(570,70,'Accuracy paradox',['model: "never fraud"','accuracy = 98%','catches 0 frauds','','accuracy rewards the','majority class','','use precision & recall','for the rare class'],'red'))}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,1],yr:[0,1],xl:'recall (share of frauds caught)',yl:'precision (share of alerts that are fraud)',ticks:1,nx:5,ny:5});const pts=[];for(let t=.99;t>=.01;t-=.01){const a=this.at(t);if(a.tp+a.fp)pts.push([a.rec,a.prec])}s.push(P.svg,P.line(pts,'purple',{w:2.8}),P.line([[0,.02],[1,.02]],'gray',{cls:'dash'}),g.T(P.sx(.7),P.sy(.02)-8,'random = 2%',{c:'gray',cls:'b'}));
    s.push(g.panel(580,50,'Precision–recall curve',['each point: one threshold','','high threshold: few alerts,','mostly right (top left)','low threshold: catch more,','many false alarms','','PR-AUC is honest on rare','classes; ROC-AUC can','look great anyway'],'purple'))}
  else if(si===2){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,1],yr:[0,this.cost(.98)*1.05],xl:'decision threshold',yl:'total cost ($)',grid:false});s.push(P.svg,P.fn(t=>this.cost(t),'red',{w:2.8,from:.02,to:.98,n:96}),ST.vl(g,P,this.best,'green','best t = '+this.best.toFixed(2),{dash:1}),ST.vl(g,P,.5,'gray','0.5',{dash:1,ly:40}));
    s.push(g.panel(580,50,'Threshold from costs',['missed fraud: $100','false alarm (review): $2','','cost(t) = 100·FN + 2·FP','','minimum is far below 0.5:','flag anything mildly','suspicious','','0.5 is rarely right'],'green'))}
  else if(si===3){s.push(g.T(60,50,'Rebalancing the training data',{cls:'h'}),rowsT(g,60,90,[['Class weights','count each fraud as ~50 examples in the loss','blue'],['Undersampling','drop most negatives: fast, loses info','orange'],['Oversampling / SMOTE','repeat or interpolate positives','purple'],['Just move the threshold','often equivalent, and simplest','green'],['Better features & more positives','the only things that add information','yellow']],{bw:240}),g.T(60,440,'Resampling distorts predicted probabilities: recalibrate afterwards.',{cls:'b',c:'red'}))}
  else{const P=ST.plot(g,{x:70,y:40,w:400,h:380,xr:[0,1],yr:[0,1],xl:'predicted probability',yl:'observed frequency',ticks:1,nx:5,ny:5});s.push(P.svg,P.line([[0,0],[1,1]],'gray',{cls:'dash'}),P.fn(p=>Math.pow(p,1.8),'red',{w:2.8}),P.fn(p=>p+.03*Math.sin(p*9),'green',{w:2.8}),g.T(P.sx(.55),P.sy(.2),'over-confident model',{c:'red',cls:'b'}),g.T(P.sx(.1),P.sy(.55),'after calibration',{c:'green',cls:'b'}));
    s.push(g.panel(510,50,'Reliability diagram',['bin predictions, compare','with what happened','','on the diagonal =','calibrated: 0.7 means 70%','','fix: Platt scaling','(logistic on scores) or','isotonic regression on','a held-out set','','Brier score = mean','(p − y)²'],'blue'))}
  return s.join('');
},
steps:[
 {k:'problem',t:'The accuracy paradox',short:'Accuracy lies',
  b:'Only 2% of transactions are fraud. A model that always says “not fraud” is 98% accurate and catches nothing.\n\nWith rare classes, accuracy is dominated by the majority. Measure what matters for the rare class: <b>recall</b> (share of frauds caught) and <b>precision</b> (share of alerts that are real), lesson 5.4.'},
 {k:'technique',t:'Precision–recall curves',short:'PR curve',m:{acc:'—',pr:'trade-off'},
  b:'Every threshold gives one (recall, precision) pair. Lowering the threshold catches more fraud but buries analysts in false alarms. The <b>PR curve</b> shows the whole trade-off; a random model sits at the base rate (2%).\n\nROC curves can look excellent on rare events because the false-positive rate divides by the huge number of negatives; the PR curve is the more honest view.'},
 {k:'solution',t:'Pick the threshold from costs',short:'Threshold',
  b:'The default 0.5 threshold is arbitrary. Put prices on the errors: a missed fraud costs $100, a false alarm costs a $2 review. Total cost as a function of the threshold has a clear minimum, here far below 0.5.\n\nThe threshold is a business decision; the model only supplies scores.',
  tip:['Try it','The Lab’s threshold playground lets you set the fraud rate and the costs and watch precision, recall and expected cost move.']},
 {k:'technique',t:'Weights and resampling',short:'Rebalance',m:{pr:'—'},
  b:'Class weights, undersampling the majority, or oversampling the minority (SMOTE interpolates new synthetic positives) all push the model to pay more attention to the rare class.\n\nMostly they act like moving the threshold; they don’t create information. They also distort predicted probabilities, so recalibrate afterwards.'},
 {k:'solution',t:'Calibrated probabilities',short:'Calibration',m:{cal:'reliability diagram'},
  b:'A model is <b>calibrated</b> if, among cases it scores 0.7, about 70% are positive. Boosted trees and neural nets are often over- or under-confident. Check with a <b>reliability diagram</b> and the Brier score.\n\nFix it on held-out data with <b>Platt scaling</b> (a logistic regression on the scores) or <b>isotonic regression</b>. Calibration matters whenever probabilities feed costs, prices or other models.'}
]});

/* ======================================================= 6.8 explainability */
ML.add({id:'explainability',title:'Explainable ML: Importance, PDP & SHAP',min:12,lvl:'Intermediate',
sub:'Which features matter, how predictions change with them, and why one particular customer got their score.',
keys:'explainability interpretability xai feature importance permutation importance partial dependence ice shap shapley lime counterfactual explanation',
learn:['Global vs local explanations','Permutation importance','Partial dependence plots','SHAP values for one prediction','Pitfalls: correlated features, not causal'],
cheat:['Permutation importance: shuffle a feature on validation data, measure the score drop.','Partial dependence: average prediction as one feature varies (ICE = per row).','SHAP: fair split of a prediction among features (Shapley values); local, sums to prediction − baseline.','LIME: fit a simple local model around one prediction.','Correlated features share or steal importance; explanations describe the MODEL, not causes.'],
met:[['scope','Scope','eye'],['method','Method','tool'],['note','Note','book']],
hero:3,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Two questions people ask about a model',{cls:'h'}),g.panel(60,90,'Global',['what does the model rely on overall?','how does risk change with age?','→ importance, partial dependence'],'blue',{w:330}),g.panel(430,90,'Local',['why was THIS loan declined?','what would change the decision?','→ SHAP, LIME, counterfactuals'],'orange',{w:330}),g.T(60,260,'Regulators (e.g. credit decisions) and users increasingly require both.',{cls:'b'}))}
  else if(si===1){s.push(g.T(60,50,'Permutation importance: shuffle one column, see how much worse',{cls:'h'}),g.hbars(80,90,560,[['income',.081],['debt ratio',.064],['late payments',.052],['age',.018],['zip code',.006],['random noise',.001]],{c:'green',lw:120,fmt:v=>'−'+v.toFixed(3)+' AUC'}));
    s.push(g.panel(80,270,'Why permutation?',['model-agnostic, measured on validation data','impurity importance (lesson 7.2) favours high-cardinality features','correlated features split the credit: drop/permute them together'],'blue',{w:560}))}
  else if(si===2){const P=ST.plot(g,{x:70,y:40,w:500,h:380,xr:[18,80],yr:[0,.4],xl:'age',yl:'predicted default probability',grid:false});const r=U.rng(4);U.range(12).forEach(i=>{const off=U.gauss(r)*.05,b=U.gauss(r)*.002;s.push(P.fn(a=>U.clamp(.18+off+.12*Math.exp(-((a-24)**2)/40)-.0015*(a-18)+b*(a-50),0,.4),'gray',{w:1,op:.5}))});
    s.push(P.fn(a=>.18+.12*Math.exp(-((a-24)**2)/40)-.0015*(a-18),'orange',{w:3.2}),ST.xt(g,P,[20,30,40,50,60,70,80]));
    s.push(g.panel(600,50,'Partial dependence',['orange: average prediction','as age varies, all else','held at its real values','','grey: ICE curves, one per','person; different shapes','reveal interactions','','caution: unrealistic','combos if features are','correlated (use ALE)'],'orange'))}
  else if(si===3){s.push(g.T(60,50,'SHAP waterfall: why applicant #42 scored 0.71',{cls:'h'}));const base=.2,contr=[['debt ratio = 0.62',.24],['late payments = 3',.19],['income = $1.8k',.12],['tenure = 6 yrs',-.06],['age = 41',.02]];let x=base;const X=v=>120+v*700;
    s.push(`<line x1="${X(base)}" x2="${X(base)}" y1="80" y2="390" style="stroke:var(--gray);stroke-dasharray:4 4"/>`,g.T(X(base),400,'average 0.20',{a:'middle',cls:'m'}));
    contr.forEach(([l,v],i)=>{const y=100+i*55;s.push(g.R(Math.min(X(x),X(x+v)),y,Math.abs(X(x+v)-X(x)),32,{rx:4,fill:v>0?'color-mix(in srgb,var(--red) 55%,var(--mixbase))':'color-mix(in srgb,var(--blue) 55%,var(--mixbase))',stroke:'var(--edge)'}),g.T(Math.min(X(x),X(x+v))-8,y+21,l,{a:'end',cls:'b',size:10.5}),g.T(Math.max(X(x),X(x+v))+6,y+21,(v>0?'+':'')+v.toFixed(2),{cls:'m'}));x+=v});
    s.push(`<line x1="${X(x)}" x2="${X(x)}" y1="80" y2="390" style="stroke:var(--red);stroke-width:2"/>`,g.T(X(x),420,'prediction 0.71',{a:'middle',c:'red',cls:'b'}))}
  else{s.push(g.T(60,50,'Use explanations carefully',{cls:'h'}),rowsT(g,60,90,[['Model ≠ world','SHAP explains the model’s logic, not causal effects (4.4)','red'],['Correlated features','credit gets split or shuffled between them','orange'],['Instability','small data changes can reorder importances','yellow'],['Inherently simple models','when stakes are high, consider GAMs / short trees','green'],['Counterfactuals','"if debt ratio were 0.45, you would be approved"','blue']],{bw:220}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Global and local questions',short:'Two questions',m:{scope:'global + local'},
  b:'People ask two kinds of question about a model. <b>Global</b>: what does it rely on overall, and how does risk change with age? <b>Local</b>: why did this particular customer get declined, and what would change it?\n\nExplanations help debugging, build trust, catch leakage (lesson 5.5), and are increasingly required, for example in credit decisions.'},
 {k:'technique',t:'Permutation importance',short:'Importance',m:{scope:'global',method:'permutation'},
  b:'Shuffle one feature’s column in the validation data, breaking its link to the target, and measure how much the score drops. Big drop: the model leans on it.\n\nIt works for any model. Impurity-based importance from trees (lesson 7.2) is faster but biased toward features with many distinct values. Correlated features share the credit, so permute related ones together.'},
 {k:'technique',t:'Partial dependence and ICE',short:'PDP',m:{scope:'global',method:'PDP / ICE'},
  b:'A <b>partial dependence plot</b> sets one feature to each value for every row, keeps everything else real, and averages the predictions. Here risk peaks in the mid-twenties and then declines slowly with age.\n\n<b>ICE</b> curves show the same per person; when they cross or diverge, the feature interacts with others. With strongly correlated features, accumulated local effects (ALE) avoid impossible combinations.'},
 {k:'solution',t:'SHAP: explaining one prediction',short:'SHAP',m:{scope:'local',method:'SHAP'},
  b:'<b>SHAP</b> (Lundberg & Lee, 2017) splits one prediction into feature contributions using Shapley values from game theory: each feature’s average marginal contribution over all orderings. The contributions add up exactly from the average prediction to this one.\n\nTreeSHAP computes them quickly for tree ensembles. <b>LIME</b> takes another route, fitting a simple model in the neighbourhood of the point.'},
 {k:'tradeoff',t:'Limits of explanations',short:'Caveats',m:{note:'explains the model, not the world'},
  b:'An explanation describes the <i>model</i>, not causal effects in the world: a high SHAP value for “zip code” does not mean moving house changes your risk. Correlated features and small data make importances unstable.\n\nFor high-stakes decisions, consider inherently interpretable models (short trees, GAMs) and offer <b>counterfactual</b> explanations people can act on.'}
]});

/* ======================================================= 6.9 recommender systems */
ML.add({id:'recommender-systems',title:'Recommender Systems',min:13,lvl:'Intermediate',
sub:'Predict what each user will like from what similar users liked: collaborative filtering, matrix factorisation and two-stage retrieval.',
keys:'recommender systems collaborative filtering matrix factorization embeddings implicit feedback cold start two tower retrieval ranking popularity bias',
learn:['The sparse user–item matrix','Neighbour-based collaborative filtering','Matrix factorisation: users and items as vectors','Cold start and popularity bias','Retrieval + ranking at scale'],
cheat:['Rating ≈ user vector · item vector (matrix factorisation).','Learn the vectors from observed entries only (SGD / ALS), with regularisation.','Implicit feedback (clicks, plays) is far more common than ratings.','Cold start: new users/items have no history → use content features, popularity, onboarding.','At scale: fast retrieval (two-tower embeddings + nearest neighbours), then a heavy ranking model; evaluate with A/B tests.'],
met:[['k','Latent factors','layers'],['rmse','Train RMSE','chart'],['note','Note','book']],
hero:2,
setup(){const r=U.rng(21);const nu=8,ni=8,k=2;const tu=U.range(nu).map(()=>[U.gauss(r),U.gauss(r)]),ti=U.range(ni).map(()=>[U.gauss(r),U.gauss(r)]);this.R=tu.map(u=>ti.map(v=>U.clamp(3+1.1*(u[0]*v[0]+u[1]*v[1]),1,5)));this.M=this.R.map(row=>row.map(()=>r()<.45));
  let P=U.range(nu).map(()=>[U.gauss(r)*.1,U.gauss(r)*.1]),Q=U.range(ni).map(()=>[U.gauss(r)*.1,U.gauss(r)*.1]);const mu=3;for(let it=0;it<3000;it++)for(let u=0;u<nu;u++)for(let i=0;i<ni;i++)if(this.M[u][i]){const e=this.R[u][i]-mu-(P[u][0]*Q[i][0]+P[u][1]*Q[i][1]);for(let f=0;f<k;f++){const pu=P[u][f];P[u][f]+=.01*(e*Q[i][f]-.02*pu);Q[i][f]+=.01*(e*pu-.02*Q[i][f])}}
  this.P=P;this.Q=Q;this.pred=(u,i)=>U.clamp(mu+P[u][0]*Q[i][0]+P[u][1]*Q[i][1],1,5);let se=0,n=0;for(let u=0;u<nu;u++)for(let i=0;i<ni;i++)if(this.M[u][i]){se+=(this.R[u][i]-this.pred(u,i))**2;n++}this.rmse=Math.sqrt(se/n);this.steps[2].m={k:'2',rmse:this.rmse.toFixed(2)}},
draw(si,g){const s=[];const items=['🎬1','🎬2','🎬3','🎬4','🎬5','🎬6','🎬7','🎬8'].map((_,i)=>'m'+(i+1));
  if(si===0||si===2){const M=this.R.map((row,u)=>row.map((v,i)=>this.M[u][i]?v:(si===2?this.pred(u,i):null)));s.push(g.heat(120,80,M,{cs:40,c:'orange',min:1,max:5,dp:1,rows:U.range(8).map(u=>'user '+(u+1)),cols:items}));
    if(si===2)this.R.forEach((row,u)=>row.forEach((v,i)=>{if(!this.M[u][i])s.push(g.R(120+i*40+2,80+u*40+2,36,36,{rx:4,stroke:'var(--purple)',sw:1.6,dash:'3 3'}))}));
    s.push(si===0?g.panel(480,70,'The user–item matrix',['rows: users, columns: items','coloured: known ratings','blank: never rated','','real systems: millions ×','millions, > 99.9% blank','','goal: fill in the blanks','and recommend the best'],'orange'):g.panel(480,70,'Matrix factorisation',['learn a k-dim vector per','user and per item so','rating ≈ μ + uᵀv','','fit on known cells only','(SGD, L2 penalty)',`train RMSE ${this.rmse.toFixed(2)} with k = 2`,'','dashed: predicted ratings'],'purple'))}
  else if(si===1){s.push(g.T(60,50,'Neighbourhood collaborative filtering',{cls:'h'}),g.box(170,170,150,50,'you','blue',{sub:'liked m1, m3, m4'}),g.box(470,110,170,50,'similar user','green',{sub:'liked m1, m3, m4, m7'}),g.box(470,240,170,50,'different user','gray',{sub:'liked m2, m5'}),g.A(245,160,385,120,{c:'green',l:'cos 0.87'}),g.A(245,185,385,240,{c:'gray',l:'cos 0.05',dash:1}),g.pill(720,110,'→ recommend m7','green'));
    s.push(g.panel(60,320,'“People like you also liked…”',['user-based: find similar users, recommend what they liked','item-based (Amazon 2003): items co-liked with what you liked, faster and more stable'],'blue',{w:620}))}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:440,h:380,xr:[-2,2],yr:[-2,2],xl:'factor 1',yl:'factor 2',grid:false,title:'users (blue) and items (orange) in the same latent space'});s.push(P.svg);this.Q.forEach((q,i)=>s.push(g.C(P.sx(q[0]*1.4),P.sy(q[1]*1.4),7,'orange'),g.T(P.sx(q[0]*1.4)+9,P.sy(q[1]*1.4)+4,items[i],{cls:'b',size:10})));this.P.forEach(p=>s.push(g.C(P.sx(p[0]*1.4),P.sy(p[1]*1.4),5,'blue')));
    s.push(g.panel(530,50,'Embeddings',['factors often turn out','meaningful: "action vs','romance", "mainstream','vs indie"','','same idea as word','embeddings (lesson 11.2)','','cold start: a new item','has no vector yet →','use content features'],'blue'))}
  else{s.push(g.T(60,50,'Recommending at scale: two stages',{cls:'h'}),g.box(130,170,150,60,'catalogue','gray',{sub:'10M items'}),g.A(205,170,265,170),g.box(370,170,180,60,'retrieval','purple',{sub:'two-tower + ANN → 500'}),g.A(460,170,520,170),g.box(620,170,170,60,'ranking','orange',{sub:'big model → top 20'}));
    s.push(g.panel(60,280,'Then the hard parts',['popularity bias & feedback loops: you only learn about what you showed','diversity, freshness, fairness to new creators','offline metrics (recall@k, NDCG) are proxies: decide with A/B tests (3.1) or bandits (3.4)'],'yellow',{w:700}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'The user–item matrix',short:'Matrix',m:{k:'—',rmse:'—'},
  b:'Put users in rows and items in columns, with ratings (or clicks, plays, purchases) in the cells. Almost every cell is empty: each user has touched a tiny fraction of the catalogue.\n\nRecommendation is filling in the blanks, then showing each user the items with the highest predicted scores.'},
 {k:'technique',t:'Collaborative filtering',short:'Neighbours',m:{k:'—'},
  b:'The oldest idea: find users whose history resembles yours (cosine similarity of their rows) and recommend what they liked that you haven’t seen. <b>Item-based</b> filtering, popularised by Amazon in 2003, does the same with items: “customers who bought this also bought…”.\n\nIt needs no knowledge of the items, only behaviour, which is why it is called <i>collaborative</i>.'},
 {k:'solution',t:'Matrix factorisation',short:'Factorise',
  b:'Give every user and every item a short vector of hidden factors, and model a rating as their dot product (plus averages). Learn the vectors by gradient descent on the known cells only, with an L2 penalty against overfitting.\n\nThe filled-in matrix (dashed cells) is the prediction. Matrix factorisation won the Netflix Prize era (Koren, Bell & Volinsky, 2009).'},
 {k:'insight',t:'Users and items as embeddings',short:'Embeddings',m:{note:'shared latent space'},
  b:'Users and items now live in one space; recommendations are the items nearest to a user’s vector. The axes often become meaningful (mainstream vs niche, action vs romance), exactly like word embeddings.\n\nThe <b>cold-start</b> problem: new users and items have no history and no vector. Use content features (genre, text, image embeddings), popularity and onboarding questions until they do.'},
 {k:'recap',t:'Retrieval, ranking and feedback loops',short:'At scale',m:{note:'retrieve → rank → A/B'},
  b:'Large systems use two stages: fast <b>retrieval</b> (a two-tower model plus approximate nearest-neighbour search) narrows millions of items to hundreds, then a heavier <b>ranking</b> model orders them using many features.\n\nRecommenders shape the data they learn from, which creates popularity bias and feedback loops. Offline metrics are proxies; decisions are made with A/B tests or bandits (module 03).'}
]});

/* ======================================================= 8.6 anomaly detection */
ML.add({id:'anomaly-detection',title:'Anomaly Detection',min:11,lvl:'Intermediate',
sub:'Find the weird points: fraud, outages, sensor faults. Z-scores, isolation forests and density methods, without many labels.',
keys:'anomaly detection outlier detection z score iqr isolation forest local outlier factor lof one class svm autoencoder reconstruction error seasonality',
learn:['Simple statistical rules','Isolation forests: anomalies are easy to isolate','Density-based methods (LOF)','Anomalies in time series','Evaluating with few labels'],
cheat:['z-score > 3 or outside 1.5·IQR: quick, univariate, assumes one cluster.','Isolation forest: random splits isolate anomalies in fewer steps → shorter average path.','LOF: compares a point’s local density with its neighbours’.','Time series: detect on residuals after removing trend and seasonality.','Few labels: tune the alert rate to analyst capacity; validate on known incidents.'],
met:[['method','Method','tool'],['flag','Flagged','alert'],['note','Note','book']],
hero:1,
setup(){const r=U.rng(31);this.d=U.blob(r,70,3,3,.7,.7,'blue').concat(U.blob(r,70,7,6.5,.9,.6,'blue')).concat([{x:8.5,y:1.5,c:'red'},{x:1,y:8.5,c:'red'},{x:5,y:5,c:'red'}]);
  const depth=(p,pts,d,rr)=>{if(pts.length<=1||d>12)return d;const f=rr()<.5?'x':'y';const lo=Math.min(...pts.map(q=>q[f])),hi=Math.max(...pts.map(q=>q[f]));if(hi-lo<1e-9)return d;const t=lo+rr()*(hi-lo);return depth(p,pts.filter(q=>(q[f]<t)===(p[f]<t)),d+1,rr)};
  const rr=U.rng(3);this.d.forEach(p=>{let s=0;for(let k=0;k<40;k++){const sub=U.range(64).map(()=>this.d[Math.floor(rr()*this.d.length)]);s+=depth(p,sub.concat([p]),0,rr)}p.dep=s/40});
  const ds=this.d.map(p=>p.dep).sort((a,b)=>a-b);this.thr=ds[4];this.steps[1].m={method:'isolation forest',flag:this.d.filter(p=>p.dep<=this.thr).length+' points (shortest paths)'}},
draw(si,g){const s=[];
  if(si===0){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,10],yr:[0,.25],xl:'transaction amount (scaled)',grid:false});const r=U.rng(5);const v=U.range(400).map(()=>U.gauss(r)*1.2+4).concat([9.2,9.6]);s.push(P.svg,ST.bars(g,P,ST.hist(v,0,10,40).map(c=>c/400/.25),0,10,'blue',{cf:x=>x>7.6?'red':'blue'}),ST.vl(g,P,7.6,'red','mean + 3σ',{dash:1}));
    s.push(g.panel(610,50,'Statistical rules',['z = (x − mean) / sd','flag |z| > 3','or outside 1.5 × IQR','(robust to outliers)','','fine for one feature','with one bell shape','','fails for multi-modal,','multi-feature data'],'yellow'))}
  else if(si===1||si===2){const P=g.plot({x:60,y:40,w:440,h:400,xr:[0,10],yr:[0,10],grid:false});s.push(P.svg);
    if(si===1){const rr=U.rng(9);const p=this.d[this.d.length-3];let box=[0,0,10,10];for(let k=0;k<5;k++){const f=k%2?'y':'x';const [x0,y0,x1,y1]=box;const t=f==='x'?x0+rr()*(x1-x0):y0+rr()*(y1-y0);s.push(f==='x'?P.line([[t,y0],[t,y1]],'orange',{w:1.6}):P.line([[x0,t],[x1,t]],'orange',{w:1.6}));if(f==='x')box=p.x<t?[x0,y0,t,y1]:[t,y0,x1,y1];else box=p.y<t?[x0,y0,x1,t]:[x0,t,x1,y1]}
      s.push(P.pts(this.d.map(q=>({x:q.x,y:q.y,c:q.dep<=this.thr?'red':'blue',r:q.dep<=this.thr?6:3.5})),3.5))}
    else{s.push(P.pts(this.d.map(q=>({x:q.x,y:q.y,c:'blue'})),3.5));this.d.slice(-3).forEach(q=>s.push(`<circle cx="${P.sx(q.x)}" cy="${P.sy(q.y)}" r="34" style="fill:none;stroke:var(--red);stroke-dasharray:4 3"/>`));s.push(`<circle cx="${P.sx(3)}" cy="${P.sy(3)}" r="20" style="fill:none;stroke:var(--green);stroke-dasharray:4 3"/>`)}
    s.push(si===1?g.panel(530,50,'Isolation forest (2008)',['split at random features','and random thresholds','','an outlier gets cut off','in very few splits','(orange: one tree)','','average path length','over many trees','short = anomalous (red)'],'orange'):g.panel(530,50,'Density: LOF',['compare a point’s local','density with that of its','neighbours','','red rings: sparse vs','their neighbourhood','green: dense, normal','','handles clusters with','different densities'],'green'))}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:560,h:380,xr:[0,168],yr:[0,140],xl:'hour of the week',yl:'orders per hour',grid:false});const r=U.rng(7);const base=t=>60+40*Math.sin((t%24-8)/24*2*Math.PI);const y=U.range(168).map(t=>base(t)+U.gauss(r)*5+(t===110?-45:0)+(t===30?45:0));
    s.push(P.svg,P.fn(base,'gray',{w:1.6,cls:'dash'}),P.line(y.map((v,t)=>[t,v]),'blue',{w:1.8}),g.C(P.sx(110),P.sy(y[110]),7,'red'),g.C(P.sx(30),P.sy(y[30]),7,'red'));
    s.push(g.panel(650,50,'Seasonal data',['a raw threshold flags','every lunch peak','','model the expected','pattern (lesson 4.2)','and flag big residuals','','red: real incidents'],'red'))}
  else{s.push(g.T(60,50,'Choosing and evaluating detectors',{cls:'h'}),rowsT(g,60,90,[['Few or no labels','tune the alert rate to what analysts can review','orange'],['Known incidents','check they would have been caught (recall on past events)','blue'],['Autoencoders','flag high reconstruction error (lesson 10.2)','purple'],['Supervised when possible','once labels accumulate, a classifier usually wins (6.7)','green'],['Feedback loop','analyst verdicts become training labels','gray']],{bw:220}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Simple statistical rules',short:'z-score',m:{method:'z-score / IQR'},
  b:'The quickest detector flags values more than three standard deviations from the mean, or outside 1.5 interquartile ranges (more robust, since outliers inflate the SD).\n\nIt works for a single, bell-shaped feature. Real anomalies often hide in combinations of features and in data with several normal clusters.'},
 {k:'solution',t:'Isolation forests',short:'Isolation forest',
  b:'Liu, Ting and Zhou’s insight (2008): anomalies are <i>few and different</i>, so random cuts isolate them quickly. Build many trees that split at random features and thresholds; record how many splits it takes to isolate each point.\n\nNormal points sit in crowds and need many cuts; outliers need few. Short average path length means anomalous. It is fast, needs no labels and scales to many features.'},
 {k:'technique',t:'Density-based detection',short:'LOF',m:{method:'local outlier factor'},
  b:'The <b>local outlier factor</b> compares the density around a point with the density around its neighbours. A point in a sparse gap between clusters stands out even if it is not far from the global mean.\n\nAlternatives include one-class SVMs and autoencoders that flag inputs they reconstruct badly.'},
 {k:'problem',t:'Anomalies in time',short:'Time series',m:{method:'residuals'},
  b:'Orders spike every lunchtime. A fixed threshold would page someone every day and miss a 3 a.m. drop. First model the expected pattern (trend and seasonality, lesson 4.2), then detect on the <b>residuals</b>.\n\nThis is how most monitoring systems catch outages and fraud bursts.'},
 {k:'recap',t:'Evaluating with few labels',short:'Evaluate',m:{method:'—',flag:'set by capacity'},
  b:'Labels are rare, so pick the alert rate from what your team can investigate, and check the detector would have caught past known incidents.\n\nAs analysts label alerts, the problem gradually becomes supervised classification with heavy imbalance (lesson 6.7), which usually beats unsupervised scores.'}
]});

/* ======================================================= 9.6 contrastive learning */
ML.add({id:'contrastive-learning',title:'Contrastive & Self-Supervised Learning',min:12,lvl:'Advanced',
sub:'Learn useful representations without labels: pull matching pairs together, push everything else apart. SimCLR and CLIP.',
keys:'self supervised learning contrastive learning simclr clip infonce temperature augmentation positive negative pairs embeddings zero shot',
learn:['Why labels are the bottleneck','Positive and negative pairs','Augmentations as free supervision (SimCLR)','CLIP: matching images and captions','The InfoNCE loss and temperature'],
cheat:['Self-supervised: the data provides its own training signal (next token, masked patch, matching pair).','Contrastive: embeddings of a positive pair close, of negatives far.','SimCLR: two random augmentations of the same image are a positive pair.','CLIP: an image and its caption are a positive pair → zero-shot classification by text.','InfoNCE = softmax cross-entropy over similarities / temperature; big batches = many negatives.'],
met:[['pairs','Pairs','link'],['loss','Loss','chart'],['note','Note','book']],
hero:1,
setup(){const r=U.rng(6);this.pts=U.range(5).flatMap(c=>U.range(4).map(()=>({c,x0:r()*8+1,y0:r()*8+1,x1:2+4.5*Math.cos(c/5*2*Math.PI)*.8+U.gauss(r)*.25+3,y1:2+4.5*Math.sin(c/5*2*Math.PI)*.8+U.gauss(r)*.25+3})))},
draw(si,g){const s=[];const C=['blue','orange','green','purple','red'];
  if(si===0){s.push(g.T(60,50,'Labels are expensive; raw data is everywhere',{cls:'h'}),g.panel(60,90,'Supervised',['millions of hand-labelled images','(ImageNet took years)','labels cap what you can learn'],'gray',{w:330}),g.panel(430,90,'Self-supervised',['invent a task from the data itself:','predict the next word (LLMs, 13.1)','fill in masked patches','tell matching pairs from mismatched'],'green',{w:330}),g.T(60,280,'The learned embeddings then power search, clustering and small labelled tasks.',{cls:'b'}))}
  else if(si===1){const P=g.plot({x:60,y:40,w:440,h:400,xr:[0,10],yr:[0,10],grid:false});s.push(P.svg);this.pts.forEach(p=>s.push(g.C(P.sx(p.x0),P.sy(p.y0),5,C[p.c],{op:.35})));
    s.push(g.panel(530,50,'Pull and push',['positive pair: two views','of the same thing → pull','together','','negatives: everything','else in the batch → push','apart','','dots move from random','(faint) to clustered'],'blue'))}
  else if(si===2){s.push(g.T(60,50,'SimCLR: augmentations create positive pairs',{cls:'h'}),g.box(140,200,120,90,'photo','gray'),g.A(200,175,300,130),g.A(200,225,300,270),g.box(370,130,130,60,'crop + colour','blue'),g.box(370,270,130,60,'flip + blur','blue'),g.A(435,130,555,170),g.A(435,270,555,230),g.box(640,200,150,60,'encoder → z','purple',{sub:'same network'}),g.pill(640,300,'z₁ ≈ z₂','green'));
    s.push(g.panel(60,350,'The encoder must ignore crops, colours and flips and keep what the image IS (Chen et al. 2020)',[],'yellow',{w:740}))}
  else if(si===3){const caps=['a dog on grass','a red car','a bowl of noodles','a city at night'];s.push(g.T(60,50,'CLIP: which caption goes with which image?',{cls:'h'}));const M=caps.map((_,i)=>caps.map((_,j)=>i===j?.9:.08+(i+j)%3*.04));s.push(g.heat(250,100,M,{cs:64,c:'green',rows:['🖼 dog','🖼 car','🖼 noodles','🖼 city'].map(x=>x.replace('🖼 ','img: ')),cols:caps.map(c=>c.split(' ').slice(-1)[0])}));
    s.push(g.panel(560,90,'Contrastive image–text',['400M image–caption pairs','image & text encoders','diagonal (true pairs):','high similarity','off-diagonal: low','','zero-shot: classify by','"a photo of a {label}"','powers text-to-image','(lesson 14.1)'],'green'))}
  else{const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[-1,1],yr:[0,1],xl:'similarity of the positive pair (others fixed at 0)',yl:'probability given to the right match',grid:false});s.push(P.svg);[[.05,'red'],[.2,'orange'],[1,'blue']].forEach(([T,c])=>s.push(P.fn(x=>Math.exp(x/T)/(Math.exp(x/T)+63),c,{w:2.6}),g.T(P.sx(.7),P.sy(Math.exp(.7/T)/(Math.exp(.7/T)+63))-8,`τ = ${T}`,{c,cls:'b'})));
    s.push(g.panel(580,50,'InfoNCE loss',['softmax over the batch:','p = e^(s⁺/τ) / Σ e^(sⱼ/τ)','loss = −log p','','64 candidates here','small τ: sharp, focuses','on hard negatives','bigger batches = more','negatives = better'],'purple'))}
  return s.join('');
},
anim(si,t,g){if(si!==1)return '';const P=g.plot({x:60,y:40,w:440,h:400,xr:[0,10],yr:[0,10],grid:false});const k=U.ease(Math.min(1,(t%6)/4));const C=['blue','orange','green','purple','red'];return this.pts.map(p=>g.C(P.sx(U.lerp(p.x0,p.x1,k)),P.sy(U.lerp(p.y0,p.y1,k)),6,C[p.c])).join('')},
steps:[
 {k:'problem',t:'Learning without labels',short:'Why',m:{pairs:'—'},
  b:'Labelled data is slow and expensive; unlabelled images, text and audio are nearly free. <b>Self-supervised learning</b> invents a training task from the data itself: predict the next word (how LLMs pretrain), fill in hidden patches, or tell matching pairs from mismatched ones.\n\nThe payoff is a general-purpose <b>embedding</b> that later tasks can use with very few labels.'},
 {k:'insight',t:'Pull together, push apart',short:'Contrastive',m:{pairs:'positives & negatives'},
  n:['Embed a batch of examples','Pull each positive pair together','Push all other pairs apart','Clusters emerge without labels'],
  b:'<b>Contrastive learning</b> trains an encoder so that two views of the same thing (a <b>positive pair</b>) land close together and everything else in the batch (the <b>negatives</b>) lands far away.\n\nAfter training, similar things cluster even though nobody labelled them.'},
 {k:'technique',t:'SimCLR: augmentations as supervision',short:'SimCLR',m:{pairs:'two augmentations'},
  b:'Where do positive pairs come from? Take one photo and apply two random augmentations (crop, colour jitter, blur, flip). To match them, the encoder must ignore those nuisances and capture what the picture shows.\n\nSimCLR (Chen et al., 2020) reached near-supervised ImageNet accuracy with a linear classifier on top, using a fraction of the labels.'},
 {k:'solution',t:'CLIP: images meet text',short:'CLIP',m:{pairs:'image ↔ caption'},
  b:'CLIP (Radford et al., 2021) uses image–caption pairs from the web as positives. An image encoder and a text encoder are trained so true pairs score high and mismatched pairs low.\n\nThe result: <b>zero-shot</b> classification by comparing an image with prompts like “a photo of a dog”, and the text encoder behind many text-to-image models (lesson 14.1).'},
 {k:'math',t:'The InfoNCE loss',short:'InfoNCE',m:{loss:'−log softmax(s/τ)'},
  b:'The loss treats matching as classification: among all candidates in the batch, give the highest probability to the true partner. It is a softmax cross-entropy over similarities divided by a <b>temperature</b> τ.\n\nSmall τ sharpens the softmax and focuses on hard negatives. More negatives per batch make the task harder and the representation better, which is why CLIP used batches of 32,768.'}
]});

/* ======================================================= 9.7 graph neural networks */
ML.add({id:'graph-neural-networks',title:'Graph Neural Networks',min:12,lvl:'Advanced',
sub:'Data that is a network: friends, molecules, roads, transactions. Each node learns by passing messages with its neighbours.',
keys:'graph neural network gnn gcn message passing node classification link prediction graph attention gat over smoothing molecules fraud',
learn:['Graphs as data','Message passing: aggregate your neighbours','Stacking layers widens the receptive field','Tasks: node, edge and graph prediction','Limits: over-smoothing, scale'],
cheat:['Graph = nodes + edges (+ features on both).','One GNN layer: h_v ← σ(W · aggregate(h_v and its neighbours’ h)).','k layers = information from k hops away.','GCN (Kipf & Welling 2017), GraphSAGE (sampling), GAT (attention over neighbours).','Tasks: node classification (fraud), link prediction (friend recs), graph classification (molecules).','Too many layers → over-smoothing: every node looks the same.'],
met:[['layer','Layer','layers'],['task','Task','target'],['note','Note','book']],
hero:1,
setup(){this.N=[[150,140],[260,90],[300,200],[180,270],[420,150],[460,280],[560,200],[640,120],[680,280],[300,360]];this.E=[[0,1],[0,2],[0,3],[1,2],[2,4],[3,9],[2,9],[4,5],[4,6],[5,6],[6,7],[6,8],[7,8]];
  const adj=this.N.map((_,i)=>this.E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]));let h=this.N.map((_,i)=>i===0?1:0);this.H=[h];for(let l=0;l<4;l++){h=h.map((v,i)=>(v+adj[i].reduce((s,j)=>s+h[j],0))/(1+adj[i].length));this.H.push(h)}},
draw(si,g){const s=[];const net=(vals,c)=>{this.E.forEach(([a,b])=>s.push(`<line x1="${this.N[a][0]}" y1="${this.N[a][1]}" x2="${this.N[b][0]}" y2="${this.N[b][1]}" style="stroke:var(--line2);stroke-width:2"/>`));this.N.forEach(([x,y],i)=>{const v=vals?vals[i]:0;s.push(`<circle cx="${x}" cy="${y}" r="20" style="fill:color-mix(in srgb,var(--${c}) ${Math.round(10+Math.min(1,v*2.2)*80)}%,var(--mixbase));stroke:var(--edge);stroke-width:1.5"/>`,g.T(x,y+4,vals?v.toFixed(2):String(i),{a:'middle',cls:'b',size:9.5}))})};
  if(si===0){net(null,'gray');s.push(g.panel(560,330,'Graph data',['nodes: users, atoms, stops','edges: follows, bonds, roads','features on both','no fixed order or grid','→ CNNs/RNNs don’t fit'],'blue'))}
  else if(si===1||si===2){const L=si===1?1:3;net(this.H[L],'orange');s.push(g.panel(560,330,si===1?'One message-passing layer':'Three layers',si===1?['each node: average its','own value and its','neighbours’, then apply','weights + nonlinearity','node 0 started at 1.00']:['information now reaches','3 hops from node 0','','k layers = k-hop','receptive field'],'orange'))}
  else if(si===3){s.push(g.T(60,50,'What GNNs predict',{cls:'h'}),rowsT(g,60,90,[['Node classification','is this account a fraudster? (bank, social)','red'],['Link prediction','who should you follow? which drug hits which protein?','blue'],['Graph classification','is this molecule toxic? (whole-graph label)','green'],['Traffic & routing','travel times on road graphs (Google Maps)','orange'],['Knowledge graphs','reasoning over entity–relation triples','purple']],{bw:220}))}
  else{const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,4],yr:[0,1],xl:'number of layers',yl:'spread of node values',grid:false});const sd=this.H.map(h=>ST.sd(h));s.push(P.svg,P.line(sd.map((v,i)=>[i,v/sd[0]]),'red',{w:3}),P.pts(sd.map((v,i)=>({x:i,y:v/sd[0],c:'red'})),5),ST.xt(g,P,[0,1,2,3,4]));
    s.push(g.panel(580,50,'Over-smoothing',['each layer averages','neighbours: stack too','many and every node','looks the same','','fixes: few layers (2–3),','skip connections,','attention (GAT)','','scale: sample neighbours','(GraphSAGE)'],'red'))}
  return s.join('');
},
steps:[
 {k:'setup',t:'When data is a network',short:'Graphs',m:{layer:'—'},
  b:'Social networks, molecules, road maps, payment flows and knowledge bases are <b>graphs</b>: nodes connected by edges, each with features. There is no grid (as for images) or sequence (as for text), and the number of neighbours varies.\n\n<b>Graph neural networks</b> are built for this structure.'},
 {k:'solution',t:'Message passing',short:'One layer',m:{layer:'1'},
  b:'In each layer, every node gathers its neighbours’ vectors, aggregates them (mean, sum or attention), combines the result with its own vector through learned weights and a nonlinearity, and updates.\n\nHere node 0 starts with a value of 1; after one layer its neighbours share some of it. The same weights are used at every node, as a CNN reuses one filter everywhere.'},
 {k:'insight',t:'Layers widen the view',short:'k hops',m:{layer:'3'},
  b:'After k layers, each node’s vector reflects its k-hop neighbourhood. A fraud model can see not just an account but the accounts it pays and the accounts <i>they</i> pay.\n\nKey designs: GCN (Kipf & Welling, 2017), GraphSAGE (samples neighbours so it scales to billions of edges) and GAT (attention over neighbours, the same idea as lesson 11.3).'},
 {k:'technique',t:'Tasks',short:'Tasks',m:{task:'node / edge / graph'},
  b:'<b>Node classification</b> labels nodes (fraudulent accounts). <b>Link prediction</b> scores missing edges (friend suggestions, drug–target interactions). <b>Graph classification</b> labels whole graphs (is this molecule toxic?).\n\nGNNs power recommendation at Pinterest (PinSage), travel-time estimates in Google Maps and much of modern molecular ML.'},
 {k:'problem',t:'Over-smoothing',short:'Limits',m:{layer:'0 → 4'},
  b:'Each layer averages neighbours, so stacking many layers makes every node’s vector converge to the same value: <b>over-smoothing</b>. That is why most GNNs use only two or three layers, plus skip connections or attention.\n\nVery large graphs also need neighbour sampling or mini-batching of subgraphs to fit in memory.'}
]});
})();
