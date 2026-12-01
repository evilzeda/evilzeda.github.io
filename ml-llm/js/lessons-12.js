/* 12 · Statistical testing */
(function(){const U=ML.U,ST=ML.ST;
const pct=v=>(v*100).toFixed(1)+'%';

/* ======================================================= 12.1 hypothesis testing */
ML.add({id:'hypothesis-testing',title:'Hypothesis Tests & p-values',min:12,lvl:'Beginner',lab:'pvalue',
sub:'Assume nothing happened, then ask how surprising the data would be. The logic behind every significance test.',
keys:'null hypothesis alternative p-value significance alpha type i type ii error false positive false negative rejection region',
learn:['Null and alternative hypotheses','The null distribution and the p-value','α, rejection regions and decisions','Type I and Type II errors, and what p does not mean'],
cheat:['H₀: no effect. H₁: some effect. We test H₀.','p-value = P(data at least this extreme | H₀ true).','Reject H₀ if p ≤ α (usually 0.05). α = false-positive rate you accept.','Type I = false positive (α). Type II = false negative (β). Power = 1 − β.','p is NOT P(H₀ is true), and not the size or importance of the effect.'],
met:[['h0','Null hypothesis','target'],['obs','Observed','eye'],['p','p-value','chart']],
hero:2,
setup(){const pm=U.range(101).map(k=>ST.binom(k,100,.5));this.pm=pm;let t=0;for(let k=60;k<=100;k++)t+=pm[k];this.p2=2*t;
  this.steps.forEach(s=>s.m=Object.assign({h0:'coin is fair (p = 0.5)'},s.m||{}));this.steps[2].m.p=this.p2.toFixed(3)},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'A friend’s coin lands heads 60 times out of 100. Is it rigged?',{cls:'h'}));
    U.range(100).forEach(i=>{const h=i<60;s.push(`<circle cx="${80+(i%20)*24}" cy="${100+Math.floor(i/20)*26}" r="9" style="fill:var(--${h?'yellow':'blue'}-bg);stroke:var(--edge);stroke-width:1.1"/>`,g.T(80+(i%20)*24,104+Math.floor(i/20)*26,h?'H':'T',{a:'middle',size:9,cls:'b'}))});
    s.push(g.panel(60,250,'Two hypotheses',['H₀ (null):        the coin is fair, p = 0.5','H₁ (alternative):  p ≠ 0.5','','assume H₀, then ask:','"how weird is 60 heads if the coin is fair?"'],'yellow'));
    s.push(g.panel(470,250,'Like a courtroom',['H₀ = innocent until proven guilty','data = evidence','reject H₀ only if the evidence','would be very unlikely under it','"not guilty" ≠ "innocent"'],'gray'));}
  else{const P=ST.plot(g,{x:60,y:40,w:540,h:370,xr:[29.5,70.5],yr:[0,.085],xl:'heads in 100 flips of a FAIR coin',yl:'probability',grid:false});s.push(P.svg);
    const thr=si>=3?[40,60]:null;
    U.range(41).forEach(i=>{const k=30+i,v=this.pm[k];const ext=(si===2&&(k>=60||k<=40))||(si>=3&&(k>=61||k<=39));const c=ext?'red':k===60&&si>=1?'orange':'blue';s.push(g.R(P.sx(k-.4),P.sy(v),P.sx(.4)-P.sx(-.4),P.sy(0)-P.sy(v),{rx:1.5,fill:`color-mix(in srgb,var(--${c}) ${ext?75:50}%,var(--mixbase))`,stroke:'var(--edge)',sw:.8}))});
    s.push(ST.xt(g,P,[30,40,50,60,70]));
    if(si>=1&&si<4)s.push(g.A(P.sx(60),P.sy(.06),P.sx(60),P.sy(.014),{c:'orange'}),g.pill(P.sx(60),P.sy(.066),'observed: 60','orange'));
    if(si===1)s.push(g.panel(630,50,'Null distribution',['if H₀ is true, heads','~ Binomial(100, 0.5)','','centre 50, SD 5','60 is 2 SD out'],'blue'));
    if(si===2)s.push(g.panel(630,50,'p-value (two-sided)',['P(≥ 60 or ≤ 40 | fair)','= sum of red bars',`= ${this.p2.toFixed(3)}`,'','“data this extreme','happens 5.7% of the','time with a fair coin”'],'red'));
    if(si===3)s.push(g.panel(630,50,'Decision at α = 0.05',['rejection region: the','most extreme 5% under H₀','(≤ 39 or ≥ 61 heads)','','60 is NOT inside','p = 0.057 > 0.05','→ fail to reject H₀','','not proof it’s fair!'],'yellow'));
    if(si===4){s.length=0;s.push(g.T(60,44,'Four possible outcomes',{cls:'h'}));const cell=(x,y,t,sub,c)=>g.box(x,y,200,72,t,c,{sub,fs:12});
      s.push(g.T(330,92,'H₀ true (no effect)',{a:'middle',cls:'b'}),g.T(540,92,'H₁ true (real effect)',{a:'middle',cls:'b'}),g.T(140,150,'reject H₀',{a:'middle',cls:'b'}),g.T(140,240,'keep H₀',{a:'middle',cls:'b'}));
      s.push(cell(330,145,'Type I error','false positive · rate α','red'),cell(540,145,'Correct','true positive · power 1−β','green'),cell(330,235,'Correct','true negative · 1−α','green'),cell(540,235,'Type II error','false negative · rate β','orange'));
      const Q=ST.plot(g,{x:80,y:300,w:520,h:140,xr:[-4,7],yr:[0,.42],grid:false});const zc=1.645;
      s.push(Q.svg,ST.area(g,Q,ST.phi,zc,7,'red',.45),ST.area(g,Q,x=>ST.npdf(x,2.5),-4,zc,'orange',.35),Q.fn(ST.phi,'blue',{w:2.2}),Q.fn(x=>ST.npdf(x,2.5),'green',{w:2.2}),ST.vl(g,Q,zc,'ink',null,{dash:1}),g.T(Q.sx(-2),Q.y+18,'under H₀',{c:'blue',cls:'b'}),g.T(Q.sx(4.6),Q.y+18,'under H₁',{c:'green',cls:'b'}),g.T(Q.sx(2.1),Q.sy(.03),'α',{c:'red',cls:'b'}),g.T(Q.sx(1),Q.sy(.03),'β',{c:'orange',cls:'b'}));
      s.push(g.panel(630,300,'The trade-off',['move the line right:','fewer false positives,','more false negatives','','only more data','shrinks both'],'purple'))}
    if(si===5){s.length=0;s.push(g.T(60,50,'What a p-value is NOT',{cls:'h'}));
      [['✗','p = 0.03 means a 3% chance H₀ is true','p assumes H₀; it can’t give H₀’s probability'],['✗','p = 0.03 means a 97% chance the effect is real','see the base-rate trap (1.5)'],['✗','small p means a big or important effect','huge n makes tiny effects “significant”'],['✗','p = 0.06 means no effect','absence of evidence ≠ evidence of absence'],['✓','p measures how surprising the data are under H₀','report the effect size and CI alongside it']].forEach(([m,a,b],i)=>{const y=100+i*68;s.push(g.box(90,y+10,40,40,m,m==='✓'?'green':'red',{fs:16}),g.T(130,y+6,a,{cls:'b'}),g.T(130,y+24,b,{cls:'m'}))})}}
  return s.join('');
},
steps:[
 {k:'setup',t:'Start by assuming nothing happened',short:'H₀ vs H₁',m:{obs:'60 / 100 heads'},
  b:'A hypothesis test is proof by surprise. State a <b>null hypothesis</b> H₀ (no effect: the coin is fair, the new button changes nothing) and an <b>alternative</b> H₁.\n\nThen assume H₀ is true and ask how unusual the observed data would be. If they would be very unusual, we reject H₀. It is the same logic as a jury: we need strong evidence before abandoning “innocent”.'},
 {k:'technique',t:'The null distribution',short:'Under H₀',m:{obs:'60 / 100 heads'},
  b:'Under H₀, the number of heads in 100 fair flips follows Binomial(100, 0.5): centred on 50 with an SD of 5. This is the <b>null distribution</b> of our <b>test statistic</b>.\n\nOur 60 heads sits 2 standard deviations from the centre: unusual, but not outrageous.'},
 {k:'math',t:'The p-value',short:'p-value',m:{obs:'60 / 100 heads'},
  b:'The <b>p-value</b> is the probability, if H₀ is true, of a result at least as extreme as what we saw. Two-sided here: 60 or more heads <i>or</i> 40 or fewer. Adding the red bars gives <b>p ≈ 0.057</b>.\n\nSo a fair coin produces something this lopsided about 1 time in 18. Small p means the data and H₀ fit together badly.'},
 {k:'tradeoff',t:'α and the decision',short:'Decision',m:{p:'0.057 > 0.05'},
  b:'Before looking, choose a <b>significance level</b> α (commonly 0.05): the false-positive rate you will tolerate. Reject H₀ when p ≤ α. Equivalently, reject when the statistic lands in the <b>rejection region</b>, the most extreme α of the null distribution.\n\nHere p = 0.057, so we fail to reject. That does <i>not</i> prove the coin is fair; we just don’t have strong enough evidence.',
  tip:['Try it','The Lab’s p-value machine runs thousands of experiments with a true effect you choose, and shows how often p < α.']},
 {k:'insight',t:'Type I and Type II errors',short:'Errors',m:{p:'—'},
  b:'Two ways to be wrong. <b>Type I</b>: rejecting a true H₀ (false positive), which happens with probability α. <b>Type II</b>: missing a real effect (false negative), probability β. <b>Power</b> = 1 − β is the chance of catching a real effect.\n\nMoving the threshold trades one error for the other. Only more data (or less noise) reduces both at once; that is power analysis (2.5).'},
 {k:'problem',t:'What a p-value is not',short:'Misreadings',m:{p:'read with care'},
  b:'The American Statistical Association felt it necessary to publish a statement on p-values in 2016. The key points: a p-value is not the probability H₀ is true, not the probability the result is a fluke, and says nothing about how large or important the effect is.\n\nAlways report the <b>effect size and confidence interval</b> next to p, and never treat 0.049 and 0.051 as opposite worlds.'}
]});

/* ======================================================= 12.2 z and t tests */
ML.add({id:'t-tests',title:'z-tests & t-tests',min:12,lvl:'Intermediate',lab:'pvalue',
sub:'The workhorse tests for comparing a rate or a mean between two groups, and why Student’s t has fatter tails.',
keys:'z test t test student welch two sample paired one sample proportion degrees of freedom standard error',
learn:['Two-proportion z-test for conversion rates','Student’s t distribution and degrees of freedom','One-sample and paired t-tests','Welch’s two-sample t-test'],
cheat:['Test statistic = (estimate − null value) / standard error.','Two proportions: z = (p̂B − p̂A) / √(p̂(1−p̂)(1/nA + 1/nB)).','t replaces z when σ is estimated; df = n − 1 for one sample.','Paired data: test the per-unit differences (far more powerful).','Welch’s t: two groups with unequal variances. Use it by default.'],
met:[['test','Test','tool'],['stat','Statistic','chart'],['p','p-value','target']],
hero:3,
setup(){const nA=4000,nB=4000,xA=400,xB=468;const pA=xA/nA,pB=xB/nB,pp=(xA+xB)/(nA+nB),se=Math.sqrt(pp*(1-pp)*(1/nA+1/nB));this.z=(pB-pA)/se;this.zp=2*(1-ST.Phi(Math.abs(this.z)));this.zab={pA,pB,se};
  const r=U.rng(74);this.A=U.range(18).map(()=>52+U.gauss(r)*9);this.B=U.range(18).map(()=>59+U.gauss(r)*12);
  const mA=ST.mean(this.A),mB=ST.mean(this.B),vA=ST.vari(this.A),vB=ST.vari(this.B),se2=Math.sqrt(vA/18+vB/18);this.t=(mB-mA)/se2;this.df=(vA/18+vB/18)**2/((vA/18)**2/17+(vB/18)**2/17);this.tp=2*(1-ST.tcdf(Math.abs(this.t),this.df));this.mA=mA;this.mB=mB;
  const r2=U.rng(8);this.pre=U.range(12).map(()=>60+U.gauss(r2)*12);this.post=this.pre.map(v=>v+3+U.gauss(r2)*2.5);const d=this.post.map((v,i)=>v-this.pre[i]);this.dm=ST.mean(d);this.dsd=ST.sd(d);this.pt=this.dm/(this.dsd/Math.sqrt(12));this.pp=2*(1-ST.tcdf(Math.abs(this.pt),11));
  const sp=Math.sqrt((ST.vari(this.pre)+ST.vari(this.post))/2),ut=this.dm/(sp*Math.sqrt(2/12));this.up=2*(1-ST.tcdf(Math.abs(ut),22));
  this.steps[0].m={test:'two-proportion z',stat:'z = '+this.z.toFixed(2),p:ST.pfmt(this.zp)};this.steps[2].m={test:'paired t (df 11)',stat:'t = '+this.pt.toFixed(2),p:ST.pfmt(this.pp)};this.steps[3].m={test:'Welch t (df '+this.df.toFixed(1)+')',stat:'t = '+this.t.toFixed(2),p:ST.pfmt(this.tp)};this.steps[1].m={test:'—',stat:'—',p:'—'}},
draw(si,g){const s=[];
  if(si===0){const {pA,pB,se}=this.zab;s.push(g.T(60,50,'Checkout test: 4,000 users per arm',{cls:'h'}));
    s.push(g.bars(90,90,240,200,[pA,pB],{labels:['A: 400 / 4000','B: 468 / 4000'],c:['blue','orange'],fmt:v=>pct(v),max:.14}));
    const P=ST.plot(g,{x:400,y:80,w:420,h:220,xr:[-4,4],yr:[0,.42],xl:'z under H₀',grid:false});s.push(P.svg,ST.area(g,P,ST.phi,-4,-Math.abs(this.z),'red',.5),ST.area(g,P,ST.phi,Math.abs(this.z),4,'red',.5),P.fn(ST.phi,'ink',{w:2.2}),ST.vl(g,P,Math.min(3.9,this.z),'orange','z = '+this.z.toFixed(2)));
    s.push(g.panel(60,330,'Two-proportion z-test',['difference   p̂B − p̂A = 11.7% − 10.0% = 1.7 pts','pooled p̂ = 10.85%;  SE = √(p̂(1−p̂)(1/nA + 1/nB)) = '+(se*100).toFixed(2)+' pts',`z = 1.7 / ${(se*100).toFixed(2)} = ${this.z.toFixed(2)}   →   p = ${ST.pfmt(this.zp)}`],'orange'));}
  else if(si===1){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[-5,5],yr:[0,.42],xl:'statistic',grid:false});s.push(P.svg,P.fn(ST.phi,'ink',{w:3,n:300}));
    [[1,'red'],[3,'orange'],[10,'blue']].forEach(([v,c])=>s.push(P.fn(t=>ST.tpdf(t,v),c,{w:2,n:300,cls:'dash'})));
    s.push(g.T(P.sx(.25),P.sy(.405),'normal (z)',{cls:'b'}),g.T(P.sx(2.8),P.sy(.05),'t, df = 1',{c:'red',cls:'b'}),g.T(P.sx(1.6),P.sy(.17),'df = 3',{c:'orange',cls:'b'}),g.T(P.sx(.95),P.sy(.28),'df = 10',{c:'blue',cls:'b'}));
    s.push(g.panel(630,50,'Student’s t (1908)',['σ unknown → use s','extra uncertainty →','fatter tails','','95% critical values','df 3:  ±3.18','df 10: ±2.23','df 30: ±2.04','df ∞:  ±1.96 (= z)'],'purple'));}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:400,h:380,xr:[-.5,1.5],yr:[30,90],yl:'task time (s)',grid:false});s.push(P.svg,g.T(P.sx(0),P.y+P.h+16,'old design',{a:'middle',cls:'b'}),g.T(P.sx(1),P.y+P.h+16,'new design',{a:'middle',cls:'b'}));
    this.pre.forEach((v,i)=>{const w=this.post[i];s.push(`<line x1="${P.sx(0)}" y1="${P.sy(v)}" x2="${P.sx(1)}" y2="${P.sy(w)}" style="stroke:var(--green);stroke-width:1.5;opacity:.7"/>`,g.C(P.sx(0),P.sy(v),5,'blue'),g.C(P.sx(1),P.sy(w),5,'orange'))});
    s.push(g.panel(490,50,'Paired t-test',['same 12 people, both designs','test the DIFFERENCES d = new − old','',`mean d = ${this.dm.toFixed(2)} s, sd(d) = ${this.dsd.toFixed(2)}`,`t = d̄ / (sd/√n) = ${this.pt.toFixed(2)}`,`p = ${ST.pfmt(this.pp)}`,'',`treated as unpaired: p = ${this.up.toFixed(2)}`,'pairing removes person-to-person','noise, so tiny effects show up'],'green'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:380,h:380,xr:[-.6,1.6],yr:[25,95],yl:'minutes in app per week',grid:false});s.push(P.svg);
    [[this.A,0,'blue','A',this.mA],[this.B,1,'orange','B',this.mB]].forEach(([a,x,c,l,m])=>{const r=U.rng(x+2);a.forEach(v=>s.push(g.C(P.sx(x+(r()-.5)*.35),P.sy(v),5,c)));s.push(`<line x1="${P.sx(x-.3)}" x2="${P.sx(x+.3)}" y1="${P.sy(m)}" y2="${P.sy(m)}" style="stroke:var(--edge);stroke-width:3"/>`,g.T(P.sx(x),P.y+P.h+16,`${l}: mean ${m.toFixed(1)}`,{a:'middle',cls:'b'}))});
    s.push(g.panel(470,50,'Welch’s two-sample t',['t = (x̄B − x̄A) / √(sA²/nA + sB²/nB)','',`= ${(this.mB-this.mA).toFixed(1)} / ${((this.mB-this.mA)/this.t).toFixed(2)} = ${this.t.toFixed(2)}`,`df ≈ ${this.df.toFixed(1)} (Welch–Satterthwaite)`,`p = ${ST.pfmt(this.tp)}`,'','does not assume equal','variances: use it by default','(Student’s pooled t assumes them)'],'orange'));}
  else{s.push(g.T(60,50,'Which test for which question?',{cls:'h'}));
    [['two conversion rates','two-proportion z-test (or χ², 12.3)','blue'],['two means, big n','z-test ≈ Welch t (they converge)','orange'],['two means, small n','Welch t-test','orange'],['same units measured twice','paired t-test on the differences','green'],['3+ groups','ANOVA / χ² (12.3)','purple'],['skewed, small, odd metric','permutation test / bootstrap (2.4)','pink']].forEach(([q,a,c],i)=>{const y=90+i*58;s.push(g.box(190,y+15,240,42,q,'gray',{flat:1,fs:11}),g.A(315,y+15,395,y+15),g.box(560,y+15,300,42,a,c,{fs:11}))});
    s.push(g.T(60,455,'Assumptions: independent units, roughly normal MEANS (CLT), and the right unit of analysis.',{cls:'m'}));}
  return s.join('');
},
steps:[
 {k:'technique',t:'Comparing two conversion rates',short:'z-test',
  b:'Every test statistic has the same shape: <code>(estimate − value under H₀) / standard error</code>. It counts how many standard errors the result sits from “no effect”.\n\nFor conversion rates, the <b>two-proportion z-test</b> uses the pooled rate to compute the SE. Here B converts at 11.7% vs 10.0%, about 2.4 standard errors apart, so p ≈ 0.015.'},
 {k:'math',t:'Student’s t distribution',short:'t vs z',
  b:'The z-test assumes we know σ. Usually we estimate it with the sample SD s, which adds uncertainty, especially with few data points. William Gosset (publishing as “Student” while working at Guinness) derived the <b>t distribution</b> for exactly this case.\n\nIt looks normal but with fatter tails, controlled by the <b>degrees of freedom</b> (about n − 1). By df ≈ 30 it is almost indistinguishable from z.'},
 {k:'solution',t:'Paired data: test the differences',short:'Paired t',
  b:'When the same units are measured twice (before/after, two designs per tester), compute each unit’s <b>difference</b> and run a one-sample t-test on those differences.\n\nPeople vary a lot, but each person’s change is consistent. Pairing removes the between-person noise: the same data analysed as two independent groups give p ≈ 0.6, nowhere near significant.'},
 {k:'technique',t:'Two independent groups: Welch’s t',short:'Welch t',
  b:'For two separate groups, compare means with a <b>two-sample t-test</b>. The classic Student version assumes equal variances; <b>Welch’s</b> version does not and estimates the degrees of freedom from the data.\n\nWelch loses almost nothing when variances are equal and is much safer when they are not, so it is the sensible default (R’s <code>t.test</code> uses it by default).',
  tip:['Try it','In the Lab’s p-value machine, shrink n and see how often a real difference gets missed.']},
 {k:'recap',t:'Choosing a test',short:'Cheat sheet',m:{test:'match the data',stat:'—',p:'—'},
  b:'Rates: z-test. Means: Welch t. Repeated measures: paired t. Many groups: ANOVA or χ². Weird metrics: permutation or bootstrap.\n\nThe most common real-world mistake is not picking the wrong formula, it is the wrong <b>unit</b>: if you randomise users but analyse page views, observations are not independent and the SE is too small (3.1).'}
]});

/* ======================================================= 12.3 chi-square & ANOVA */
ML.add({id:'chi-square-anova',title:'Chi-square & ANOVA',min:11,lvl:'Intermediate',
sub:'Tests for categories and for many groups at once: observed vs expected counts, and between- vs within-group variance.',
keys:'chi-square contingency table independence goodness of fit expected counts anova f test between within variance post hoc tukey',
learn:['Contingency tables and expected counts','The χ² statistic and its distribution','One-way ANOVA: between vs within variance','The F-test and post-hoc comparisons'],
cheat:['χ² = Σ (observed − expected)² / expected.','Expected count = row total × column total / grand total.','df = (rows − 1)(cols − 1). Need expected counts ≳ 5.','ANOVA F = variance between group means / variance within groups.','A significant F says “some group differs”; post-hoc tests (Tukey) say which.'],
met:[['test','Test','tool'],['stat','Statistic','chart'],['p','p-value','target']],
hero:2,
setup(){this.O=[[420,3580],[510,3490],[300,2700]];const R=this.O.map(r=>r[0]+r[1]),C=[0,1].map(j=>this.O.reduce((s,r)=>s+r[j],0)),N=R.reduce((a,b)=>a+b,0);
  this.E=this.O.map((r,i)=>r.map((_,j)=>R[i]*C[j]/N));this.chi=this.O.reduce((s,r,i)=>s+r.reduce((t,o,j)=>t+(o-this.E[i][j])**2/this.E[i][j],0),0);this.cp=1-ST.chi2cdf(this.chi,2);
  const r=U.rng(17);this.G=[[50,'blue'],[55,'orange'],[58,'green']].map(([m,c])=>({c,v:U.range(15).map(()=>m+U.gauss(r)*7)}));const all=this.G.flatMap(x=>x.v),gm=ST.mean(all);
  this.G.forEach(x=>x.m=ST.mean(x.v));const ssb=this.G.reduce((s,x)=>s+15*(x.m-gm)**2,0),ssw=this.G.reduce((s,x)=>s+x.v.reduce((t,v)=>t+(v-x.m)**2,0),0);this.F=(ssb/2)/(ssw/42);this.fp=1-ST.fcdf(this.F,2,42);this.gm=gm;this.msb=ssb/2;this.msw=ssw/42;
  [0,1,2].forEach(i=>this.steps[i].m={test:'χ² independence',stat:i>=2?'χ² = '+this.chi.toFixed(1):'—',p:i>=2?ST.pfmt(this.cp):'—'});[3,4,5].forEach(i=>this.steps[i].m={test:'one-way ANOVA',stat:i>=4?'F = '+this.F.toFixed(2):'—',p:i>=4?ST.pfmt(this.fp):'—'})},
draw(si,g){const s=[];const rows=['iOS','Android','Web'],cols=['converted','did not'];
  if(si<=1){const M=si===0?this.O:this.E;s.push(g.T(60,50,si===0?'Observed counts: does conversion depend on platform?':'Expected counts if platform and conversion were independent',{cls:'h'}));
    M.forEach((r,i)=>{r.forEach((v,j)=>{const x=160+j*190,y=110+i*70;s.push(g.R(x,y,180,60,{rx:8,fill:j?'var(--gray-bg)':'var(--orange-bg)',stroke:'var(--edge)',sw:1.3}),g.T(x+90,y+36,si===0?String(v):v.toFixed(1),{a:'middle',cls:'h'}))});s.push(g.T(150,148+i*70,rows[i],{a:'end',cls:'b'}),g.T(550,148+i*70,si===0?`rate ${pct(r[0]/(r[0]+r[1]))}`:'rate 11.2%',{cls:'m'}))});
    cols.forEach((c,j)=>s.push(g.T(250+j*190,100,c,{a:'middle',cls:'b'})));
    s.push(g.panel(60,330,si===0?'Contingency table':'Expected = row total × col total / N',si===0?['rows: platform  ·  columns: outcome','H₀: conversion rate is the same on every platform','(platform and outcome are independent)']:['iOS converted: 4000 × 1230 / 11000 = 447.3','every row gets the overall 11.2% rate','compare each observed cell to its expected cell'],'yellow',{w:520}));}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:520,h:370,xr:[0,25],yr:[0,.5],xl:'χ² value',grid:false});s.push(P.svg);[[1,'gray'],[2,'orange'],[5,'blue'],[10,'purple']].forEach(([k,c])=>s.push(P.fn(x=>ST.chi2pdf(x,k),c,{w:k===2?3:1.6,n:300,from:.05})));
    s.push(ST.area(g,P,x=>ST.chi2pdf(x,2),Math.min(24.5,this.chi),25,'red',.5),ST.vl(g,P,Math.min(24.5,this.chi),'red','χ² = '+this.chi.toFixed(1)),g.T(P.sx(2.2),P.sy(.42),'df = 2',{c:'orange',cls:'b'}),g.T(P.sx(5.5),P.sy(.13),'df = 5',{c:'blue',cls:'b'}),g.T(P.sx(11),P.sy(.09),'df = 10',{c:'purple',cls:'b'}),ST.xt(g,P,[0,5,10,15,20,25]));
    s.push(g.panel(610,50,'χ² test',['χ² = Σ (O − E)² / E',`= ${this.chi.toFixed(1)}`,'','df = (3−1)(2−1) = 2',`p = ${ST.pfmt(this.cp)}`,'','platforms differ.','but which ones?','→ look at the cells'],'red'));}
  else if(si===3||si===4){const P=ST.plot(g,{x:60,y:40,w:400,h:380,xr:[-.6,2.6],yr:[30,80],yl:'session minutes',grid:false});s.push(P.svg,P.line([[-.6,this.gm],[2.6,this.gm]],'gray',{cls:'dash'}));
    this.G.forEach((G,i)=>{const r=U.rng(i+9);G.v.forEach(v=>{const x=i+(r()-.5)*.4;s.push(si===4?`<line x1="${P.sx(x)}" x2="${P.sx(x)}" y1="${P.sy(v)}" y2="${P.sy(G.m)}" style="stroke:var(--${G.c});opacity:.4"/>`:'',g.C(P.sx(x),P.sy(v),4.5,G.c))});
      s.push(`<line x1="${P.sx(i-.3)}" x2="${P.sx(i+.3)}" y1="${P.sy(G.m)}" y2="${P.sy(G.m)}" style="stroke:var(--edge);stroke-width:3"/>`,g.T(P.sx(i),P.y+P.h+16,`group ${'ABC'[i]}`,{a:'middle',cls:'b'}));if(si===4)s.push(g.A(P.sx(i+.38),P.sy(this.gm),P.sx(i+.38),P.sy(G.m),{c:'red',w:2.4,hs:6}))});
    s.push(si===3?g.panel(490,50,'Three onboarding flows',['are the means different?','','t-test every pair →','3 tests, inflated false','positives (2.6)','','ANOVA: one test for','"all means equal"'],'purple'):g.panel(490,50,'Between vs within',['between (red arrows):','  how far group means sit','  from the grand mean','within (thin lines):','  noise inside each group','',`F = MS_between / MS_within`,`= ${this.msb.toFixed(1)} / ${this.msw.toFixed(1)} = ${this.F.toFixed(2)}`,`df (2, 42)  →  p = ${ST.pfmt(this.fp)}`],'red'));}
  else{s.push(g.T(60,50,'After a significant ANOVA',{cls:'h'}));
    [['A vs B',this.G[1].m-this.G[0].m],['A vs C',this.G[2].m-this.G[0].m],['B vs C',this.G[2].m-this.G[1].m]].forEach(([l,d],i)=>{const se=Math.sqrt(this.msw*2/15),q=3.44/Math.SQRT2,X=v=>360+v*22,y=120+i*60;
      s.push(g.T(300,y+4,l,{a:'end',cls:'b'}),`<line x1="${X(-8)}" x2="${X(14)}" y1="${y}" y2="${y}" style="stroke:var(--line2)"/>`,g.R(X(d-q*se),y-8,X(d+q*se)-X(d-q*se),16,{rx:8,fill:d-q*se>0?'var(--green-bg)':'var(--gray-bg)',stroke:'var(--edge)',sw:1.2}),g.C(X(d),y,5,'orange'),g.T(X(14)+8,y+4,`${d.toFixed(1)} min`,{cls:'m'}))});
    s.push(`<line x1="360" x2="360" y1="95" y2="250" style="stroke:var(--red);stroke-dasharray:4 4"/>`,g.T(360,272,'0 = no difference',{a:'middle',c:'red',cls:'b'}));
    s.push(g.panel(60,300,'Post-hoc tests',['Tukey HSD: all pairwise differences with intervals adjusted','so the whole family keeps 95% coverage (green = clearly ≠ 0)','for counts: look at standardised residuals (O − E)/√E per cell'],'green',{w:560}));}
  return s.join('');
},
steps:[
 {k:'setup',t:'Categories: the contingency table',short:'Table',
  b:'Some questions are about counts in categories: does conversion depend on platform? Put the counts in a <b>contingency table</b> (rows = platform, columns = outcome).\n\nH₀ says the two variables are <b>independent</b>: every platform has the same conversion rate.'},
 {k:'technique',t:'Expected counts under H₀',short:'Expected',
  b:'If H₀ were true, each row would convert at the overall rate (11.2%). The <b>expected count</b> in each cell is <code>row total × column total / grand total</code>.\n\nThe test asks whether the observed table is too far from this expected table to blame on chance.'},
 {k:'math',t:'The χ² statistic',short:'χ²',
  b:'<code>χ² = Σ (O − E)² / E</code> adds up the squared surprises, scaled by what was expected. Under H₀ it follows a <b>chi-square distribution</b> with (rows − 1)(cols − 1) degrees of freedom.\n\nHere χ² ≈ 16 with 2 df, so p ≈ 0.0003: conversion does depend on platform. For a 2×2 table this test is equivalent to the two-proportion z-test (χ² = z²). It needs expected counts of roughly 5 or more per cell; otherwise use Fisher’s exact test.'},
 {k:'problem',t:'Many means: why not many t-tests?',short:'3+ groups',
  b:'Now compare average session time across three onboarding flows. Running a t-test for every pair means three tests, and every extra test is another chance of a false positive (2.6).\n\n<b>ANOVA</b> (analysis of variance) asks one question first: are <i>all</i> the group means equal?'},
 {k:'math',t:'The F-test: between vs within',short:'F-test',
  b:'ANOVA splits variation into two parts: how far the <b>group means</b> sit from the grand mean (between) and how much individuals scatter <b>inside</b> their groups (within). Their ratio is <code>F = MS<sub>between</sub> / MS<sub>within</sub></code>.\n\nIf H₀ holds, F is around 1. A large F, judged against the F distribution with (k − 1, N − k) df, means the group means differ by more than noise explains.'},
 {k:'recap',t:'Then ask which groups differ',short:'Post-hoc',
  b:'A significant F only says “at least one mean differs”. <b>Post-hoc</b> procedures such as Tukey’s HSD then compare every pair with intervals adjusted for the number of comparisons.\n\nFor χ², inspect the standardised residuals of each cell to see where the surprise comes from.'}
]});

/* ======================================================= 12.4 permutation tests */
ML.add({id:'permutation-tests',title:'Permutation & Rank Tests',min:10,lvl:'Intermediate',lab:'perm',
sub:'No formulas, no normality: shuffle the labels thousands of times and see where the real result falls.',
keys:'permutation test randomization test exact test shuffle labels nonparametric mann whitney wilcoxon rank sum',
learn:['The logic of shuffling labels','Building a permutation distribution','Mann–Whitney / Wilcoxon rank tests','When to prefer these over t-tests'],
cheat:['If H₀ (no effect) is true, group labels are arbitrary: shuffle them.','p = share of shuffles with a difference at least as extreme as observed.','Works for any statistic: means, medians, ratios, trimmed means.','Mann–Whitney: compare ranks instead of values; robust to outliers.','Matches how the experiment was randomised: a “randomization test”.'],
met:[['obs','Observed diff','eye'],['shuf','Shuffles','repeat'],['p','p-value','target']],
hero:2,
setup(){const r=U.rng(31);this.A=[12,15,9,22,14,11,18,13,10,16];this.B=[19,24,14,30,21,17,26,15,22,58];this.all=this.A.concat(this.B);this.obs=ST.mean(this.B)-ST.mean(this.A);
  this.perm=U.range(5000).map(()=>{const a=this.all.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return ST.mean(a.slice(10))-ST.mean(a.slice(0,10))});
  this.pp=this.perm.filter(v=>Math.abs(v)>=Math.abs(this.obs)-1e-9).length/this.perm.length;
  const sorted=this.all.map((v,i)=>({v,g:i<10?'A':'B'})).sort((a,b)=>a.v-b.v);sorted.forEach((o,i)=>o.rk=i+1);
  sorted.forEach(o=>{const same=sorted.filter(q=>q.v===o.v);o.rk=ST.mean(same.map(q=>q.rk))});this.ranks=sorted;const W=sorted.filter(o=>o.g==='B').reduce((s,o)=>s+o.rk,0);const Uv=W-55;const mu=50,sd=Math.sqrt(100*21/12);this.mwz=(Uv-mu)/sd;this.mwp=2*(1-ST.Phi(Math.abs(this.mwz)));this.U=Uv;
  this.steps.forEach(s=>s.m=Object.assign({obs:this.obs.toFixed(1)+' orders'},s.m||{}));this.steps[2].m.shuf='5,000';this.steps[2].m.p=this.pp.toFixed(4);this.steps[3].m.p=this.mwp.toFixed(4)+' (Mann–Whitney)'},
draw(si,g){const s=[];const row=(arr,y,c,lab,dim)=>{s.push(g.T(60,y+17,lab,{cls:'b'}));arr.forEach((v,i)=>s.push(g.R(150+i*48,y,42,26,{rx:6,fill:`var(--${c}-bg)`,stroke:'var(--edge)',sw:1.2,op:dim?.5:1}),g.T(171+i*48,y+17,String(v),{a:'middle',cls:'b'})))};
  if(si===0){s.push(g.T(60,50,'Orders per store: 10 stores got the new app (B), 10 kept the old one (A)',{cls:'h'}));row(this.A,90,'blue','A');row(this.B,140,'orange','B');
    s.push(g.T(150,200,`mean A = ${ST.mean(this.A).toFixed(1)}   mean B = ${ST.mean(this.B).toFixed(1)}   difference = ${this.obs.toFixed(1)}`,{cls:'b'}));
    s.push(g.panel(60,240,'Worries about a t-test here',['only 10 per group','one store with 58 orders (an outlier)','data clearly not normal'],'red'));s.push(g.panel(430,240,'Permutation idea',['if the app does nothing, the labels','A and B are meaningless:','any split of these 20 numbers','was equally likely'],'green'));}
  else if(si===1){s.push(g.T(60,50,'Shuffle the labels, recompute the difference',{cls:'h'}));const r=U.rng(77);
    U.range(3).forEach(k=>{const a=this.all.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const y=90+k*120;row(a.slice(0,10),y,'blue','A*');row(a.slice(10),y+36,'orange','B*');s.push(g.T(660,y+40,`diff = ${(ST.mean(a.slice(10))-ST.mean(a.slice(0,10))).toFixed(1)}`,{cls:'b'}))});}
  else if(si===2){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[-14,14],yr:[0,620],xl:'difference in means after shuffling (B* − A*)',yl:'number of shuffles',grid:false});
    s.push(P.svg,ST.bars(g,P,ST.hist(this.perm,-14,14,42),-14,14,'blue',{cf:x=>Math.abs(x)>=Math.abs(this.obs)?'red':'blue'}),ST.vl(g,P,this.obs,'orange','observed '+this.obs.toFixed(1)),ST.vl(g,P,-this.obs,'orange',null,{dash:1}),ST.xt(g,P,[-12,-6,0,6,12]));
    s.push(g.panel(630,50,'Permutation p-value',['5,000 random shuffles','',`|diff| ≥ ${this.obs.toFixed(1)} in`,`${(this.pp*100).toFixed(2)}% of them`,'',`p ≈ ${this.pp.toFixed(4)}`,'','no normality assumed,','just the shuffle'],'red'));}
  else if(si===3){s.push(g.T(60,50,'Mann–Whitney: replace values by ranks',{cls:'h'}));
    this.ranks.forEach((o,i)=>{const x=60+i*38,c=o.g==='A'?'blue':'orange';s.push(g.R(x,100,32,30,{rx:6,fill:`var(--${c}-bg)`,stroke:'var(--edge)',sw:1.2}),g.T(x+16,120,String(o.v),{a:'middle',cls:'b',size:10}),g.T(x+16,150,String(o.rk),{a:'middle',cls:'m',size:10}))});
    s.push(g.T(60,170,'↑ value          ↓ rank (1 = smallest)',{cls:'m'}));
    s.push(g.panel(60,200,'Rank-sum test',['add up the ranks of group B','U = rank sum − n(n+1)/2 = '+this.U.toFixed(1),'under H₀: mean 50, sd 13.2',`z = ${this.mwz.toFixed(2)}  →  p = ${this.mwp.toFixed(4)}`],'orange'));
    s.push(g.panel(470,200,'Why ranks?',['58 is just "the largest":','one outlier can’t dominate','','tests whether B values tend','to be larger than A values','(not the means exactly)'],'green'));}
  else{s.push(g.T(60,50,'Parametric vs resampling vs rank tests',{cls:'h'}));
    s.push(g.panel(60,90,'t / z tests',['+ fast, closed form','+ CIs for the mean difference','- rely on CLT (n large enough)','- outliers distort means'],'blue'));
    s.push(g.panel(330,90,'Permutation / bootstrap',['+ any statistic','+ exact under randomisation','+ mirrors the real design','- compute (cheap today)'],'purple'));
    s.push(g.panel(600,90,'Rank tests',['+ robust to outliers','+ ordinal data (ratings)','- answer a different','  question (shift, not mean)'],'green'));
    s.push(g.panel(60,300,'Rule of thumb',['large A/B tests on means: t/z is fine (CLT).','small samples, outliers, medians, ratio metrics: permute or bootstrap.','ratings and ranks: Mann–Whitney / Wilcoxon.'],'yellow',{w:740}));}
  return s.join('');
},
anim(si,t,g){if(si!==2)return '';const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[-14,14],yr:[0,620],grid:false});const k=Math.floor((t*8)%40);const v=this.perm[k];return g.C(P.sx(v),P.y+P.h-10,6,Math.abs(v)>=Math.abs(this.obs)?'red':'blue',{cls:'big'})+g.pill(P.sx(v),P.y+P.h-30,v.toFixed(1),'blue',{fs:9.5})},
steps:[
 {k:'problem',t:'Small, messy data',short:'The data',m:{shuf:'—',p:'—'},
  b:'Ten stores got a new ordering app (B), ten kept the old one (A). B averages more orders, but there are only 10 stores per arm, the data are skewed, and one store had 58 orders.\n\nA t-test leans on normality and the CLT, which is shaky here. Is there a test that assumes almost nothing?'},
 {k:'technique',t:'Shuffle the labels',short:'Shuffle',m:{shuf:'3 shown',p:'—'},
  b:'If the app truly does nothing (H₀), each store’s order count would be the same whichever group it was in. The A/B labels are just an accident of the random assignment.\n\nSo shuffle the labels: randomly re-split the 20 numbers into two groups of 10 and compute the difference again. Each shuffle is one world in which H₀ is true.'},
 {k:'solution',t:'The permutation distribution',short:'Distribution',
  n:['Shuffle the 20 values','Split into fake A* and B*','Record B* − A*','Repeat 5,000 times'],
  b:'After thousands of shuffles we have the null distribution built from the data themselves. The <b>p-value</b> is the share of shuffles at least as extreme as the real difference.\n\nThis is a <b>randomization test</b>: its validity comes from the random assignment you actually did, not from assumptions about distributions. It works for any statistic: medians, trimmed means, ratios.',
  tip:['Try it','The Lab’s shuffle machine lets you press “shuffle” yourself and watch the null distribution pile up.']},
 {k:'technique',t:'Rank tests: Mann–Whitney',short:'Ranks',m:{shuf:'—'},
  b:'Another assumption-light approach is to throw away the values and keep only their <b>ranks</b>. The <b>Mann–Whitney U</b> (Wilcoxon rank-sum) test asks whether one group’s values tend to rank higher.\n\nOutliers lose their leverage: 58 orders counts as “rank 20”, no more. The trade-off is that it tests a shift in the distribution, not the difference in means.'},
 {k:'recap',t:'Picking the right tool',short:'Which one',
  b:'With large samples, t and z tests on means are accurate thanks to the CLT. With small samples, outliers, or statistics without a neat formula, use permutation tests or the bootstrap. For ordinal data such as star ratings, use rank tests.\n\nModern experiment platforms often use bootstrap or permutation methods for ratio and percentile metrics.'}
]});

/* ======================================================= 12.5 power & sample size */
ML.add({id:'power-sample-size',title:'Power, MDE & Sample Size',min:12,lvl:'Intermediate',lab:'pvalue',
sub:'How many users do you need? Power analysis before the test, and why underpowered “wins” are exaggerated.',
keys:'statistical power sample size minimum detectable effect mde beta type ii error effect size winners curse type m error',
learn:['What power is and why 80% is the default','The four knobs: effect, noise, α, n','The sample-size formula for conversion rates','Underpowered tests and the winner’s curse'],
cheat:['Power = P(reject H₀ | real effect of size δ). Usually aim for 80%.','n per arm ≈ 2(z₁₋α/₂ + z₁₋β)² σ² / δ²  (≈ 16σ²/δ² for α = .05, power .8).','Halving the MDE needs 4× the users.','MDE = smallest effect worth detecting, chosen BEFORE the test.','Significant results from low-power tests overstate the effect (Type M error).'],
met:[['mde','Effect (MDE)','target'],['n','n per arm','user'],['power','Power','bolt']],
hero:0,
setup(){const p=.10,d=.01,za=1.96,zb=.8416;const pb=p+d;this.nEx=Math.ceil((za*Math.sqrt(2*((p+pb)/2)*(1-(p+pb)/2))+zb*Math.sqrt(p*(1-p)+pb*(1-pb)))**2/d**2);
  const r=U.rng(21);this.wc=U.range(300).map(()=>{const est=.5+U.gauss(r)*.45;return {est,sig:est/.45>1.96}});
  this.steps[3].m={mde:'+1 pt (10% → 11%)',n:this.nEx.toLocaleString('en-US'),power:'80%'};},
draw(si,g){const s=[];
  if(si===0||si===1){const sh=2.8;const P=ST.plot(g,{x:60,y:50,w:560,h:320,xr:[-4,7],yr:[0,.42],xl:'test statistic z',grid:false});const zc=1.96;
    s.push(P.svg,ST.area(g,P,x=>ST.npdf(x,sh),zc,7,'green',.35),ST.area(g,P,ST.phi,zc,7,'red',.5),P.fn(ST.phi,'blue',{w:2.4}),P.fn(x=>ST.npdf(x,sh),'green',{w:2.4}),ST.vl(g,P,zc,'ink','critical z = 1.96',{dash:1,ly:14}),g.T(P.sx(-1.6),P.sy(.36),'H₀: no effect',{c:'blue',cls:'b'}),g.T(P.sx(sh+.4),P.sy(.36),'H₁: real effect',{c:'green',cls:'b'}),g.T(P.sx(3.1),P.sy(.12),`power = ${(ST.Phi(sh-zc)*100).toFixed(0)}%`,{c:'green',cls:'b'}));
    if(si===0)s.push(g.panel(650,60,'Power',['the share of the green','curve beyond the line','','P(detect | effect real)','','80% is conventional:','1 real win in 5 is','still missed'],'green'));
    else s.push(g.panel(650,60,'Shift = δ / SE',['distance between curves','= effect / standard error','= δ√n / (σ√2)','','bigger effect   → further','less noise      → further','more users      → further','smaller α       → line right'],'purple'));}
  else if(si===2){const P=ST.plot(g,{x:70,y:40,w:520,h:370,xr:[0,40000],yr:[0,1],xl:'users per arm (baseline conversion 10%)',yl:'power',ticks:1,nx:4,ny:5});s.push(P.svg,P.line([[0,.8],[40000,.8]],'gray',{cls:'dash'}));
    [[.005,'red','+0.5 pt'],[.01,'orange','+1 pt'],[.02,'green','+2 pts']].forEach(([d,c,l])=>{const pw=n=>ST.Phi(d/Math.sqrt(2*.1*.9/n)-1.96);s.push(P.fn(pw,c,{w:2.8,from:50,n:300}));const n80=Math.ceil(2*(1.96+.8416)**2*.09/d/d);if(n80<40000)s.push(g.C(P.sx(n80),P.sy(.8),5,c),g.T(P.sx(n80)+6,P.sy(.8)+16,`${l}: ${(n80/1000).toFixed(1)}k`,{c,cls:'b'}));else s.push(g.T(P.sx(30000),P.sy(pw(30000))-8,l,{c,cls:'b'}))});
    s.push(g.panel(620,60,'Power curves',['each line: one effect size','','smaller effects need','MANY more users:','half the effect →','4× the sample'],'orange'));}
  else if(si===3){s.push(g.T(60,50,'Sample size for a conversion-rate test',{cls:'h'}));
    s.push(g.panel(60,90,'Inputs (decide before the test)',['baseline rate p₀        10%','MDE δ                   +1 pt (→ 11%)','α (two-sided)           0.05  → z = 1.96','power 1 − β             0.80  → z = 0.84'],'blue'));
    s.push(g.panel(60,250,'Formula',['n per arm ≈ (z₁₋α/₂ + z₁₋β)² · [p₀(1−p₀) + p₁(1−p₁)] / δ²','            ≈ 7.85 × (0.09 + 0.0979) / 0.0001',`            ≈ ${this.nEx.toLocaleString('en-US')} users per arm`],'orange'));
    s.push(g.panel(560,90,'Then: duration',['traffic 4,000 users/day','2 arms × '+this.nEx.toLocaleString('en-US'),'→ ≈ 8 days','round UP to whole weeks','(weekday/weekend','behaviour differs)'],'green'));}
  else{const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[-1,2.2],yr:[0,1],xl:'estimated lift (%) in 300 small experiments; true lift = 0.5%',grid:false});s.push(P.svg,ST.vl(g,P,.5,'green','true effect 0.5%',{w:2.5}),ST.vl(g,P,1.96*.45,'red','significance line',{dash:1,ly:40}));
    const r=U.rng(2);this.wc.forEach(o=>s.push(g.C(P.sx(Math.max(-1,Math.min(2.2,o.est))),P.sy(.1+r()*.8),3.6,o.sig?'red':'gray',{op:o.sig?1:.6})));const sigs=this.wc.filter(o=>o.sig);
    s.push(g.panel(630,50,'Winner’s curse',['power here ≈ 20%',`${sigs.length} of 300 tests were`,'"significant" (red)','',`their average lift:`,`${ST.mean(sigs.map(o=>o.est)).toFixed(2)}%  (truth 0.5%)`,'','low power + p < .05','→ effect inflated 2–3×'],'red'));}
  return s.join('');
},
anim(si,t,g){if(si!==1)return '';const sh=2.8+Math.sin(t*.9)*1.4;const P=ST.plot(g,{x:60,y:50,w:560,h:320,xr:[-4,7],yr:[0,.42],grid:false});
  return `<rect x="${P.x+1}" y="${P.y+1}" width="${P.w-2}" height="${P.h-2}" rx="6" style="fill:var(--bg)"/>`+ST.area(g,P,x=>ST.npdf(x,sh),1.96,7,'green',.35)+ST.area(g,P,ST.phi,1.96,7,'red',.5)+P.fn(ST.phi,'blue',{w:2.4})+P.fn(x=>ST.npdf(x,sh),'green',{w:2.4})+ST.vl(g,P,1.96,'ink',null,{dash:1})+g.pill(P.sx(sh),P.sy(.2),`power ${(ST.Phi(sh-1.96)*100).toFixed(0)}%`,'green')},
steps:[
 {k:'setup',t:'Power: catching real effects',short:'Power',m:{power:'≈ 80%'},
  b:'Imagine the new design really is better. Will your test notice? Under H₁ the test statistic follows the green curve. <b>Power</b> is the share of it beyond the significance threshold: the probability of a true positive.\n\nPower is decided by design, before any data arrive. A test with 30% power is mostly a coin toss that wastes traffic.'},
 {k:'insight',t:'The four knobs',short:'Knobs',
  n:['Bigger effect → curves separate','More users → smaller SE → curves separate','Noisier metric → curves overlap','Stricter α → threshold moves right'],
  b:'The distance between the curves is <code>δ / SE</code>, the effect measured in standard errors. Four things move it: the <b>effect size</b> δ, the <b>noise</b> σ, the <b>sample size</b> n, and α.\n\nYou rarely control the effect, so in practice you choose n (and sometimes reduce σ with CUPED, 13.2).'},
 {k:'math',t:'Power curves',short:'Curves',
  b:'Plot power against sample size for a few effect sizes. Detecting +2 points on a 10% baseline needs a few thousand users per arm; +1 point needs about 15,000; +0.5 points almost 60,000.\n\nThe rule to remember: <b>halving the detectable effect quadruples the sample</b>.'},
 {k:'solution',t:'Computing the sample size',short:'Sample size',
  b:'Pick a baseline, a <b>minimum detectable effect</b> (MDE: the smallest lift that would change your decision, not the lift you hope for), α and power. The formula gives the users needed per arm.\n\nThen convert to duration using your traffic, and round up to whole weeks so weekday and weekend behaviour are both included. Calculators such as Evan Miller’s do this for you.',
  tip:['Rule of thumb','For α = 0.05 and 80% power, n per arm ≈ 16·σ²/δ². For a rate, σ² = p(1 − p).']},
 {k:'problem',t:'Underpowered tests lie about size',short:'Winner’s curse',m:{mde:'true lift 0.5%',n:'small',power:'≈ 20%'},
  b:'Run many small experiments on a real but modest 0.5% lift. Only the lucky ones that overshoot cross the significance line, so the “winners” report lifts around 1–1.5%, two to three times the truth.\n\nGelman calls this a <b>Type M (magnitude) error</b>. It is why shipped wins often shrink later, and why replications of low-powered studies disappoint. Power your tests properly, or shrink estimates towards zero.'}
]});

/* ======================================================= 12.6 multiple testing */
ML.add({id:'multiple-testing',title:'Multiple Testing & p-hacking',min:11,lvl:'Intermediate',lab:'pvalue',
sub:'Test 20 things and one will be “significant” by luck. Bonferroni, false discovery rate and the garden of forking paths.',
keys:'multiple comparisons family wise error rate bonferroni holm false discovery rate benjamini hochberg p hacking forking paths',
learn:['Why many tests produce false positives','Family-wise error and Bonferroni / Holm','False discovery rate and Benjamini–Hochberg','p-hacking and how pre-registration prevents it'],
cheat:['P(≥1 false positive in m null tests) = 1 − (1 − α)ᵐ: 64% for m = 20.','Bonferroni: use α/m per test. Holm: step-down version, always at least as powerful.','BH (FDR): sort p-values, find largest i with p₍ᵢ₎ ≤ i·q/m; reject 1..i.','FDR control suits many metrics/segments; FWER suits a few key decisions.','Pre-register the primary metric, segments and stopping rule.'],
met:[['m','Tests','hash'],['fp','False positives','alert'],['rule','Rule','tool']],
hero:0,
setup(){const r=U.rng(1);let ps;let seed=1;do{const rr=U.rng(seed++);ps=U.range(20).map(()=>rr())}while(ps.filter(p=>p<.05).length!==1||Math.min(...ps)>.02);this.nullP=ps;
  const r2=U.rng(6);this.mix=U.range(20).map(i=>i<6?{p:Math.min(.04,Math.abs(U.gauss(r2))*.012+.0005),real:true}:{p:r2(),real:false}).sort((a,b)=>a.p-b.p);let k=0;this.mix.forEach((o,i)=>{if(o.p<=(i+1)/20*.1)k=i+1});this.bhK=k;
  this.steps[0].m={m:'20 metrics',fp:String(ps.filter(p=>p<.05).length),rule:'p < 0.05 each'}},
draw(si,g){const s=[];
  if(si===0){const names=['revenue','clicks','sessions','bounce','time','add-to-cart','search','shares','scroll','signups','returns','support','ratings','iOS','Android','web','US','EU','new users','old users'];
    const P=ST.plot(g,{x:60,y:40,w:560,h:370,xr:[-.5,19.5],yr:[0,1],grid:false,yl:'p-value',title:'A/A test (no real change), 20 metrics'});s.push(P.svg,P.line([[-.5,.05],[19.5,.05]],'red',{cls:'dash'}),g.T(P.x+P.w-4,P.sy(.05)-6,'α = 0.05',{a:'end',c:'red',cls:'b'}));
    this.nullP.forEach((p,i)=>{const hit=p<.05;s.push(g.R(P.sx(i-.38),P.sy(p),P.sx(.38)-P.sx(-.38),P.sy(0)-P.sy(p),{rx:2,fill:`color-mix(in srgb,var(--${hit?'red':'blue'}) ${hit?80:45}%,var(--mixbase))`,stroke:'var(--edge)',sw:.8}),g.T(P.sx(i),P.y+P.h+8,names[i],{rot:-45,size:9,cls:'m',a:'end'}));if(hit)s.push(g.pill(P.sx(i),P.sy(p)-46,'“significant!”','red',{fs:10}))});
    s.push(g.panel(650,50,'Nothing changed…',['identical arms (A/A)','','yet one metric "wins"','','check enough metrics or','segments and one will','always look significant'],'red'));}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:500,h:370,xr:[1,50],yr:[0,1],xl:'number of independent tests m',yl:'P(at least one false positive)',ticks:1,nx:7,ny:5});s.push(P.svg,P.fn(m=>1-Math.pow(.95,m),'red',{w:3,from:1}),P.fn(m=>1-Math.pow(1-.05/m,m),'green',{w:2.6,from:1,cls:'dash'}));
    [[1,.05],[5,1-.95**5],[20,1-.95**20],[50,1-.95**50]].forEach(([m,v])=>s.push(g.C(P.sx(m),P.sy(v),5,'red'),g.T(P.sx(m)+6,P.sy(v)+(m===50?16:-8),`${m}: ${(v*100).toFixed(0)}%`,{cls:'b'})));
    s.push(g.T(P.sx(30),P.sy(.08)-6,'Bonferroni α/m: stays ≤ 5%',{c:'green',cls:'b'}));
    s.push(g.panel(600,60,'Family-wise error rate',['FWER = 1 − (1 − α)ᵐ','','20 tests → 64% chance','of ≥ 1 false alarm'],'red'));}
  else if(si===2||si===3){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[.5,20.5],yr:[0,.2],xl:'p-values sorted, rank i',yl:'p-value',grid:false});s.push(P.svg);
    if(si===2)s.push(P.line([[.5,.0025],[20.5,.0025]],'green',{w:2.4}),g.T(P.sx(20),P.sy(.0025)-8,'Bonferroni 0.05/20 = 0.0025',{a:'end',c:'green',cls:'b'}),P.line([[.5,.05],[20.5,.05]],'red',{cls:'dash'}),g.T(P.sx(20),P.sy(.05)-6,'naive 0.05',{a:'end',c:'red',cls:'b'}));
    else s.push(P.line([[0,0],[20.5,20.5/20*.1]],'purple',{w:2.4}),g.T(P.sx(19),P.sy(.1)+16,'BH line  i · q / m  (q = 10%)',{a:'end',c:'purple',cls:'b'}));
    this.mix.forEach((o,i)=>{const pass=si===2?o.p<=.0025:i<this.bhK;s.push(g.C(P.sx(i+1),P.sy(Math.min(.198,o.p)),6,pass?(o.real?'green':'red'):'gray',{cls:o.real?'big':''}))});
    s.push(si===2?g.panel(630,50,'Bonferroni / Holm',['test each at α / m','guarantees FWER ≤ α','','safe but strict:',`finds ${this.mix.filter(o=>o.p<=.0025).length} of 6 real effects`,'','Holm: step-down,','same guarantee,','more power'],'green'):g.panel(630,50,'Benjamini–Hochberg',['sort p ascending','find the largest i with','  p₍ᵢ₎ ≤ i · q / m','reject everything up to i','',`→ ${this.bhK} discoveries`,'controls the FALSE','DISCOVERY RATE ≤ q','(share of wins that are fake)'],'purple'));
    s.push(g.T(60,470,'● green = real effect found   ● red = false positive   ● gray = not rejected   (6 of 20 effects are real)',{cls:'m'}));}
  else{s.push(g.T(60,50,'The garden of forking paths',{cls:'h'}));const ch=[['metric','revenue','orders','clicks'],['segment','all','mobile','new users'],['outliers','keep','cap 99%','drop'],['stop','day 7','day 10','when p<.05']];
    ch.forEach((c,i)=>{const x=110+i*190;s.push(g.box(x,110,150,36,c[0],'gray',{flat:1}));c.slice(1).forEach((o,j)=>s.push(g.A(x,128,x-50+j*50,190,{c:'line2',head:false}),g.box(x-50+j*50,205,62,30,o,j===2?'red':'blue',{fs:9.5,rx:6})))});
    s.push(g.T(430,265,'3 × 3 × 3 × 3 = 81 analyses, each "reasonable"; report the one that worked',{a:'middle',cls:'b',c:'red'}));
    s.push(g.panel(60,300,'Defences',['pre-register: primary metric, segments, outlier rule, duration','one primary decision metric; others are guardrails / exploratory','correct for multiplicity (Holm for few, BH for many)','replicate surprising wins before celebrating'],'green',{w:620}));}
  return s.join('');
},
steps:[
 {k:'problem',t:'Test 20 things, find one',short:'20 metrics',
  b:'Run an <b>A/A test</b> (both arms identical) and check 20 metrics or segments. With α = 0.05, each null metric has a 5% chance of looking significant, so finding one “winner” is expected.\n\nDashboards that show dozens of metrics, each with its own green/red badge, generate a steady stream of these false discoveries.'},
 {k:'math',t:'Family-wise error rate',short:'FWER',m:{m:'1 → 50',fp:'≥ 1 likely',rule:'—'},
  b:'The chance of at least one false positive among m independent null tests is <code>1 − (1 − α)<sup>m</sup></code>: 23% for 5 tests, 64% for 20, 92% for 50.\n\nThe <b>family-wise error rate</b> (FWER) is the probability of making any false claim across the whole family of tests.'},
 {k:'solution',t:'Bonferroni and Holm',short:'Bonferroni',m:{m:'20',rule:'α / m'},
  b:'<b>Bonferroni</b>: test each hypothesis at α/m. With 20 tests, a result needs p < 0.0025. This guarantees FWER ≤ α under any dependence, but it is strict and misses real effects.\n\n<b>Holm</b>’s step-down method compares the smallest p with α/m, the next with α/(m − 1), and so on. Same guarantee, always at least as powerful. There is no reason to prefer plain Bonferroni.'},
 {k:'solution',t:'False discovery rate (Benjamini–Hochberg)',short:'FDR / BH',m:{m:'20',rule:'BH, q = 10%'},
  b:'When screening many metrics or segments, a few false leads are acceptable as long as most discoveries are real. The <b>false discovery rate</b> is the expected share of rejections that are false.\n\nBenjamini–Hochberg (1995): sort the p-values, find the largest rank i with p<sub>(i)</sub> ≤ i·q/m, and reject all hypotheses up to i. It finds many more real effects than Bonferroni while keeping FDR ≤ q.'},
 {k:'insight',t:'p-hacking and forking paths',short:'p-hacking',m:{m:'81 hidden',rule:'pre-register'},
  b:'Multiplicity also hides in choices: which metric, which segment, how to treat outliers, when to stop. Each choice is defensible, but trying several and reporting the best is <b>p-hacking</b>, and Gelman and Loken’s “garden of forking paths” shows it happens even without bad intent.\n\nThe cure is to <b>pre-register</b> the primary metric, the analysis and the stopping rule before the test starts, and to treat everything else as exploratory.'}
]});
})();
