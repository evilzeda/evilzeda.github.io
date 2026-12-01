/* 11 · Probability & Inference.  Also defines ML.ST, the small statistics kit shared by modules 01–04 and the Lab. */
(function(){const U=ML.U;

/* ================================================================== stats kit */
const ST={};
ST.erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x))};
ST.phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
ST.Phi=x=>.5*(1+ST.erf(x/Math.SQRT2));
ST.npdf=(x,m=0,s=1)=>ST.phi((x-m)/s)/s;
ST.zinv=p=>{const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-.007784894002430293,-.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[.007784695709041462,.3224671290700398,2.445134137142996,3.754408661907416];
  if(p<=0)return -Infinity;if(p>=1)return Infinity;const pl=.02425;let q,r;
  if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
  if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
  q=p-.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)};
const LC=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
ST.lgamma=x=>{if(x<.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-ST.lgamma(1-x);x-=1;let a=LC[0];const t=x+7.5;for(let i=1;i<9;i++)a+=LC[i]/(x+i);return .5*Math.log(2*Math.PI)+(x+.5)*Math.log(t)-t+Math.log(a)};
ST.lbeta=(a,b)=>ST.lgamma(a)+ST.lgamma(b)-ST.lgamma(a+b);
ST.lchoose=(n,k)=>ST.lgamma(n+1)-ST.lgamma(k+1)-ST.lgamma(n-k+1);
function betacf(x,a,b){const FP=1e-30;let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<FP)d=FP;d=1/d;let h=d;
  for(let m=1;m<=200;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<FP)d=FP;c=1+aa/c;if(Math.abs(c)<FP)c=FP;d=1/d;h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<FP)d=FP;c=1+aa/c;if(Math.abs(c)<FP)c=FP;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break}return h}
ST.ibeta=(x,a,b)=>{if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(-ST.lbeta(a,b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(x,a,b)/a:1-bt*betacf(1-x,b,a)/b};
ST.tcdf=(t,v)=>{const p=.5*ST.ibeta(v/(v+t*t),v/2,.5);return t>0?1-p:p};
ST.tpdf=(t,v)=>Math.exp(ST.lgamma((v+1)/2)-ST.lgamma(v/2))/Math.sqrt(v*Math.PI)*Math.pow(1+t*t/v,-(v+1)/2);
ST.gammap=(a,x)=>{if(x<=0)return 0;if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<300;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-12)break}return sum*Math.exp(-x+a*Math.log(x)-ST.lgamma(a))}
  let b=x+1-a,c=1e30,d=1/b,h=d;for(let i=1;i<300;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-30)d=1e-30;c=b+an/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-12)break}return 1-Math.exp(-x+a*Math.log(x)-ST.lgamma(a))*h};
ST.chi2cdf=(x,k)=>ST.gammap(k/2,x/2);
ST.chi2pdf=(x,k)=>x<=0?0:Math.exp((k/2-1)*Math.log(x)-x/2-(k/2)*Math.LN2-ST.lgamma(k/2));
ST.fcdf=(x,d1,d2)=>x<=0?0:ST.ibeta(d1*x/(d1*x+d2),d1/2,d2/2);
ST.fpdf=(x,d1,d2)=>x<=0?0:Math.exp(.5*(d1*Math.log(d1*x)+d2*Math.log(d2)-(d1+d2)*Math.log(d1*x+d2))-Math.log(x)-ST.lbeta(d1/2,d2/2));
ST.betapdf=(x,a,b)=>x<=0||x>=1?0:Math.exp((a-1)*Math.log(x)+(b-1)*Math.log(1-x)-ST.lbeta(a,b));
ST.binom=(k,n,p)=>k<0||k>n?0:Math.exp(ST.lchoose(n,k)+(k?k*Math.log(p):0)+(n-k?(n-k)*Math.log(1-p):0));
ST.pois=(k,l)=>Math.exp(k*Math.log(l)-l-ST.lgamma(k+1));
ST.mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
ST.vari=a=>{const m=ST.mean(a);return a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)};
ST.sd=a=>Math.sqrt(ST.vari(a));
ST.hist=(a,lo,hi,nb)=>{const c=new Array(nb).fill(0);a.forEach(v=>{const i=Math.floor((v-lo)/(hi-lo)*nb);if(i>=0&&i<nb)c[i]++;else if(v===hi)c[nb-1]++});return c};
ST.gammaS=(r,k)=>{if(k<1)return ST.gammaS(r,k+1)*Math.pow(r(),1/k);const d=k-1/3,c=1/Math.sqrt(9*d);for(;;){const x=U.gauss(r),v=(1+c*x)**3;if(v<=0)continue;const u=r();if(u<1-.0331*x**4||Math.log(u)<.5*x*x+d*(1-v+Math.log(v)))return d*v}};
ST.betaS=(r,a,b)=>{const x=ST.gammaS(r,a),y=ST.gammaS(r,b);return x/(x+y)};
ST.expS=(r,l=1)=>-Math.log(1-r())/l;
ST.pfmt=p=>p<.0001?'< 0.0001':p<.001?p.toFixed(4):p.toFixed(3);
/* draw a histogram (counts or densities) inside plot P; bins span [lo,hi] */
ST.bars=(g,P,vals,lo,hi,c='blue',o={})=>{const n=vals.length,w=(hi-lo)/n;let s='';vals.forEach((v,i)=>{if(!v&&!o.zero)return;const x0=P.sx(lo+i*w),x1=P.sx(lo+(i+1)*w),y0=P.sy(Math.min(v,P.yr[1]));const cc=o.cf?o.cf(lo+(i+.5)*w,i):c;s+=`<rect x="${(x0+(o.gap==null?.6:o.gap)).toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(.5,x1-x0-2*(o.gap==null?.6:o.gap)).toFixed(1)}" height="${Math.max(0,P.sy(P.yr[0])-y0).toFixed(1)}" rx="${o.rx==null?1.5:o.rx}" style="fill:color-mix(in srgb,var(--${cc}) ${o.op||60}%,var(--mixbase));stroke:var(--edge);stroke-width:${o.sw==null?.8:o.sw}"/>`});return s};
/* shaded area under fn between a and b */
ST.area=(g,P,fn,a,b,c='red',op=.35)=>{const pts=[[P.sx(a),P.sy(P.yr[0])]];const N=60;for(let i=0;i<=N;i++){const x=a+(b-a)*i/N;pts.push([P.sx(x),P.sy(Math.min(fn(x),P.yr[1]))])}pts.push([P.sx(b),P.sy(P.yr[0])]);return g.poly(pts,c,op)};
/* vertical marker line in plot coordinates */
ST.vl=(g,P,x,c='red',l,o={})=>`<line x1="${P.sx(x).toFixed(1)}" y1="${P.y}" x2="${P.sx(x).toFixed(1)}" y2="${P.y+P.h}" style="stroke:var(--${c});stroke-width:${o.w||2};${o.dash?'stroke-dasharray:5 4':''}"/>`+(l?g.pill(P.sx(x),P.y+(o.ly||14),l,c,{fs:10}):'');
ST.xt=(g,P,vals,f=v=>v)=>vals.map(v=>g.T(P.sx(v),P.y+P.h+14,String(f(v)),{a:'middle',cls:'m',size:9.5})).join('');
ST.yt=(g,P,vals,f=v=>v)=>vals.map(v=>g.T(P.x-6,P.sy(v)+3,String(f(v)),{a:'end',cls:'m',size:9.5})).join('');
/* plot with axis labels pushed clear of tick numbers */
ST.plot=(g,o)=>{if(!o.xl&&!o.yl)return g.plot(o);const P=g.plot(Object.assign({},o,{xl:null,yl:null}));const f=v=>v.toFixed(1);let add='';
  if(o.xl)add+=`<text class="al" x="${f(P.x+P.w/2)}" y="${f(P.y+P.h+29)}" text-anchor="middle">${g.esc(o.xl)}</text>`;
  if(o.yl){const X=P.x-(o.ticks?40:14),Y=P.y+P.h/2;add+=`<text class="al" x="${f(X)}" y="${f(Y)}" text-anchor="middle" transform="rotate(-90 ${f(X)} ${f(Y)})">${g.esc(o.yl)}</text>`}
  P.svg=P.svg.slice(0,-4)+add+'</g>';return P};
ML.ST=ST;

/* ======================================================= 11.1 chance & expectation */
ML.add({id:'chance-expectation',title:'Chance, Expectation & the Law of Large Numbers',min:10,lvl:'Beginner',lab:'coin',
sub:'Randomness is unpredictable one flip at a time and very predictable over thousands. Expectation and variance describe that long run.',
keys:'probability random variable expected value mean variance standard deviation law of large numbers coin dice gambler fallacy',
learn:['Probability as a long-run frequency','Expected value as a balance point','Variance and standard deviation','The law of large numbers, and why streaks still happen'],
cheat:['P(event) = long-run share of trials where it happens; 0 ≤ P ≤ 1.','E[X] = Σ x·P(x): the balance point of the distribution.','Var(X) = E[(X − μ)²]; SD = √Var, in the same units as X.','Law of large numbers: the sample mean → E[X] as n grows; its error shrinks like 1/√n.','Long streaks are normal in random data; past flips do not change the next one.'],
met:[['n','Trials','repeat'],['est','Running estimate','chart'],['truth','True value','target']],
hero:1,
setup(){const r=U.rng(7);this.flips=U.range(600).map(()=>r()<.5?1:0);let h=0;this.run=this.flips.map((f,i)=>(h+=f)/(i+1));
  this.paths=U.range(6).map(k=>{const r2=U.rng(100+k);let s=0;return U.range(400).map(i=>(s+=1+Math.floor(r2()*6))/(i+1))});
  const r3=U.rng(41);this.seqs=U.range(8).map(()=>U.range(20).map(()=>r3()<.5?1:0));
  this.steps[1].m={n:'600',est:(this.run[599]*100).toFixed(1)+'% heads',truth:'50%'};this.steps[4].m={n:'400 rolls × 6 runs',est:this.paths.map(p=>p[399].toFixed(2)).slice(0,3).join(' / ')+'…',truth:'3.5'}},
draw(si,g){const s=[],ST=ML.ST;
  if(si===0){s.push(g.T(60,50,'One random experiment, many possible outcomes',{cls:'h'}));
    ['H','T'].forEach((t,i)=>{s.push(`<circle cx="${140+i*110}" cy="150" r="42" style="fill:var(--${i?'blue':'yellow'}-bg);stroke:var(--edge);stroke-width:2"/>`,g.T(140+i*110,158,t,{a:'middle',cls:'h',size:24}),g.T(140+i*110,214,'P = 1/2',{a:'middle',cls:'b'}))});
    U.range(6).forEach(i=>{const x=440+i*62;s.push(g.R(x,112,48,48,{rx:9,fill:'var(--bg)',stroke:'var(--edge)',sw:2}),g.T(x+24,143,String(i+1),{a:'middle',cls:'h',size:18}),g.T(x+24,186,'1/6',{a:'middle',cls:'m'}))});
    s.push(g.panel(60,260,'The vocabulary',['sample space  all possible outcomes {H,T} or {1..6}','event         a set of outcomes, e.g. "roll is even"','probability   a number 0..1 for each event','random var.   a number attached to each outcome'],'yellow'));
    s.push(g.panel(500,260,'Two rules carry you far',['P(A or B) = P(A) + P(B)   if they can’t both happen','P(A and B) = P(A) · P(B)  if independent','','P(even) = 3/6 = 0.5','P(two heads) = ½ · ½ = 0.25'],'blue'));}
  else if(si===1){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,600],yr:[0,1],xl:'number of flips',yl:'share of heads so far',ticks:1,nx:6,ny:4});
    s.push(P.svg,P.line([[0,.5],[600,.5]],'green',{cls:'dash'}),g.T(P.sx(600)-4,P.sy(.5)-8,'true P = 0.5',{a:'end',c:'green',cls:'b'}));
    s.push(g.panel(610,60,'Frequency view',['flip a fair coin again','and again; track the','share of heads','','early: wild swings','later: hugs 0.5'],'blue'));}
  else if(si===2){const P=ST.plot(g,{x:60,y:60,w:440,h:300,xr:[.5,6.5],yr:[0,.25],yl:'P(X = x)',grid:false});s.push(P.svg);
    U.range(6).forEach(i=>{const x=i+1;s.push(g.R(P.sx(x-.3),P.sy(1/6),P.sx(x+.3)-P.sx(x-.3),P.sy(0)-P.sy(1/6),{rx:3,fill:'color-mix(in srgb,var(--blue) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.2}),g.T(P.sx(x),P.y+P.h+15,String(x),{a:'middle',cls:'b'}))});
    const fx=P.sx(3.5),fy=P.y+P.h+20;s.push(`<path d="M${fx},${fy} l-16,26 h32 z" style="fill:var(--orange);stroke:var(--edge);stroke-width:1.5"/>`,g.pill(fx,fy+44,'E[X] = 3.5','orange'));
    s.push(g.panel(540,60,'Expected value',['E[X] = Σ x · P(X = x)','','= 1·⅙ + 2·⅙ + … + 6·⅙','= 21 / 6 = 3.5','','the balance point:','you can never roll 3.5,','but it is the long-run','average of many rolls'],'orange'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:50,w:480,h:340,xr:[-6,16],yr:[0,.42],xl:'value',yl:'density',grid:false});
    s.push(P.svg,P.fn(x=>ST.npdf(x,5,1),'blue',{n:300,w:3}),P.fn(x=>ST.npdf(x,5,3),'orange',{n:300,w:3}),ST.vl(g,P,5,'gray','μ = 5 for both',{dash:1}));
    s.push(g.A(P.sx(5),P.sy(.2),P.sx(6),P.sy(.2),{c:'blue',hs:6}),g.T(P.sx(6)+4,P.sy(.2)+4,'σ = 1',{c:'blue',cls:'b'}),g.A(P.sx(5),P.sy(.06),P.sx(8),P.sy(.06),{c:'orange',hs:6}),g.T(P.sx(8)+4,P.sy(.06)+4,'σ = 3',{c:'orange',cls:'b'}));
    s.push(g.panel(570,60,'Spread',['Var(X) = E[(X − μ)²]','average squared distance','from the mean','','SD σ = √Var','same units as X','','same mean, very','different risk'],'purple'));}
  else if(si===4){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[0,400],yr:[1,6],xl:'number of rolls n',yl:'average of the rolls so far',ticks:1,nx:4,ny:5});
    const band=[],band2=[];for(let n=1;n<=400;n+=3){band.push([P.sx(n),P.sy(Math.min(6,3.5+1.71/Math.sqrt(n)*1.96))]);band2.unshift([P.sx(n),P.sy(Math.max(1,3.5-1.71/Math.sqrt(n)*1.96))])}
    s.push(P.svg,g.poly(band.concat(band2),'green',.13),P.line([[1,3.5],[400,3.5]],'green',{cls:'dash'}));
    this.paths.forEach((p,k)=>s.push(P.clip(P.line(p.map((v,i)=>[i+1,v]),CLS6[k],{w:1.8,op:.85}))));
    s.push(g.panel(630,60,'Law of large numbers',['x̄ₙ → E[X] = 3.5','','green funnel:','3.5 ± 1.96 · σ/√n','','error ∝ 1/√n:','4× rolls → ½ the error'],'green'));}
  else{s.push(g.T(60,50,'Which sequences are really random?',{cls:'h'}));
    this.seqs.forEach((q,k)=>{let best=0,cur=0,end=0;q.forEach((v,i)=>{cur=i&&v===q[i-1]?cur+1:1;if(cur>best){best=cur;end=i}});
      q.forEach((v,i)=>{const hot=i>end-best&&i<=end&&best>=4;s.push(g.R(70+i*22,80+k*36,19,26,{rx:5,fill:hot?'var(--red-bg)':v?'var(--yellow-bg)':'var(--blue-bg)',stroke:hot?'var(--red)':'var(--line2)',sw:hot?1.8:1}),g.T(79.5+i*22,98+k*36,v?'H':'T',{a:'middle',cls:'b',size:10}))});
      s.push(g.T(520,98+k*36,`longest run: ${best}`,{cls:best>=4?'b':'m',c:best>=4?'red':null}))});
    s.push(g.panel(660,80,'Streaks are normal',['20 fair flips:','P(run ≥ 4) ≈ 0.77','','a 5-in-a-row does','NOT make tails','"due": the coin','has no memory'],'red'));}
  return s.join('');
},
anim(si,t,g){if(si!==1)return '';const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,600],yr:[0,1],grid:false});const k=Math.min(600,Math.floor((t*90)%760));if(k<2)return '';
  const pts=this.run.slice(0,k).map((v,i)=>[i+1,v]);return `<g style="pointer-events:none">${P.line(pts,'blue',{w:2.2}).replace('class="ln','class="ln')}${g.C(P.sx(k),P.sy(this.run[k-1]),5,'orange')}${g.pill(P.sx(Math.min(k,520)),P.sy(this.run[k-1])-20,`${k} flips · ${(this.run[k-1]*100).toFixed(1)}%`,'blue',{fs:10})}</g>`},
steps:[
 {k:'setup',t:'Randomness, with rules',short:'Outcomes',m:{n:'1',truth:'P(H) = 0.5'},
  b:'A <b>random experiment</b> (flip a coin, roll a die, show a user a page) has outcomes we cannot predict one at a time. Probability puts a number between 0 and 1 on each event.\n\nA <b>random variable</b> turns outcomes into numbers: “1 if the user converts, else 0”, “revenue from this visit”. Almost everything in statistics is about random variables.',
  ch:['+ Independent events multiply: P(A and B) = P(A)·P(B)','+ Mutually exclusive events add: P(A or B) = P(A) + P(B)','! Independence is an assumption: check it (users in a household are not independent)']},
 {k:'technique',t:'Probability as long-run frequency',short:'Frequency',
  n:['Flip, and track the running share of heads','The first few flips swing wildly','The line settles near 0.5'],
  b:'One way to read “P(heads) = 0.5”: if you flip forever, half the flips land heads. Watch the running share: after 10 flips it can be 30% or 70%; after hundreds it hugs 50%.\n\nThis <b>frequency</b> view is the basis of classical (frequentist) statistics: p-values and confidence intervals are statements about what would happen over many repetitions.',
  tip:['Try it','Open the Lab and flip a biased coin yourself, one flip or a thousand at a time.']},
 {k:'math',t:'Expected value: the balance point',short:'E[X]',m:{est:'—',truth:'E[X] = 3.5'},
  b:'The <b>expected value</b> E[X] weights each value by its probability: <code>E[X] = Σ x·P(x)</code>. Picture the bars as weights on a see-saw: E[X] is where it balances.\n\nFor a 0/1 conversion variable, E[X] is simply the conversion rate. Expectation is <b>linear</b>: E[X + Y] = E[X] + E[Y], even when X and Y are dependent.'},
 {k:'math',t:'Variance: how far values spread',short:'Variance',
  b:'Two products can have the same average revenue but very different risk. <b>Variance</b> is the average squared distance from the mean, <code>Var(X) = E[(X − μ)²]</code>; the <b>standard deviation</b> σ is its square root, back in the original units.\n\nFor a 0/1 variable with rate p, <code>Var = p(1 − p)</code>. Variance is what makes experiments noisy, and most of module 03 is about beating it.',
  ch:['+ Var(aX) = a²·Var(X)','+ Var(X + Y) = Var(X) + Var(Y) if independent','- Variance is in squared units: report SD to humans']},
 {k:'insight',t:'The law of large numbers',short:'LLN',
  b:'Average more and more independent rolls and the average converges to E[X] = 3.5. The six coloured runs all start far apart and all funnel in.\n\nThe funnel narrows like <code>σ/√n</code>: to halve the error you need <b>four times</b> the data. This square-root law sets the price of every experiment you will ever run.'},
 {k:'problem',t:'Streaks and the gambler’s fallacy',short:'Streaks',m:{n:'20 flips × 8',est:'—',truth:'no memory'},
  b:'People expect random sequences to alternate a lot. Real ones are lumpier: in 20 fair flips, a run of 4 or more identical results happens about three times in four.\n\nThe <b>gambler’s fallacy</b> is believing tails is “due” after a run of heads. Independent flips have no memory; only the long-run <i>average</i> settles, not individual outcomes. The same trap catches analysts who read meaning into a few lucky days of an A/B test.'}
]});
const CLS6=['blue','orange','green','purple','red','pink'];

/* ======================================================= 11.2 distributions */
ML.add({id:'distributions',title:'Probability Distributions',min:12,lvl:'Beginner',lab:'dist',
sub:'Bernoulli, binomial, Poisson, normal, exponential, log-normal: the handful of shapes that describe most real-world data.',
keys:'pmf pdf cdf bernoulli binomial poisson normal gaussian exponential lognormal heavy tail skew',
learn:['PMF, PDF and CDF','Binomial and Poisson for counts','The normal curve and the 68-95-99.7 rule','Skewed and heavy-tailed data (revenue!)'],
cheat:['Discrete: PMF P(X = k). Continuous: PDF f(x), probability = area under it.','CDF F(x) = P(X ≤ x) works for both.','Binomial(n, p): # successes in n trials; mean np, var np(1−p).','Poisson(λ): counts of rare events per interval; mean = var = λ.','Normal: 68% within 1σ, 95% within 1.96σ, 99.7% within 3σ.','Revenue, time-on-site, latency are skewed / heavy-tailed: the mean is dragged by a few huge values.'],
met:[['dist','Distribution','chart'],['mean','Mean','target'],['sd','SD','scale']],
hero:3,
draw(si,g){const s=[],ST=ML.ST;
  if(si===0){const P=ST.plot(g,{x:60,y:60,w:340,h:250,xr:[-.5,10.5],yr:[0,.3],title:'PMF: discrete (bars)',grid:false});s.push(P.svg);
    const pm=U.range(11).map(k=>ST.binom(k,10,.4));pm.forEach((v,k)=>s.push(g.R(P.sx(k-.35),P.sy(v),P.sx(.35)-P.sx(-.35),P.sy(0)-P.sy(v),{rx:2,fill:'color-mix(in srgb,var(--blue) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1})));
    const Q=ST.plot(g,{x:460,y:60,w:340,h:250,xr:[-4,4],yr:[0,.45],title:'PDF: continuous (area = probability)',grid:false});s.push(Q.svg,ST.area(g,Q,ST.phi,-1,.5,'orange',.4),Q.fn(ST.phi,'orange',{w:2.6}),g.pill(Q.sx(-.25),Q.sy(.2),'P(−1 < X < 0.5) = '+(ST.Phi(.5)-ST.Phi(-1)).toFixed(2),'orange',{fs:10}));
    let cum=0;const R=ST.plot(g,{x:60,y:360,w:340,h:90,xr:[-.5,10.5],yr:[0,1],title:'CDF  F(k) = P(X ≤ k)',grid:false});s.push(R.svg,R.line(pm.flatMap((v,k)=>{const a=cum;cum+=v;return [[k-.5,a],[k-.5,cum],[k+.5,cum]]}),'blue',{w:2}));
    const R2=ST.plot(g,{x:460,y:360,w:340,h:90,xr:[-4,4],yr:[0,1],title:'CDF  F(x) = area to the left',grid:false});s.push(R2.svg,R2.fn(ST.Phi,'orange',{w:2}));}
  else if(si===1||si===2){const binom=si===1;const n=20,p=.3,l=4;const ks=U.range(binom?21:15);const pm=ks.map(k=>binom?ST.binom(k,n,p):ST.pois(k,l));
    const P=ST.plot(g,{x:60,y:40,w:500,h:380,xr:[-.5,ks.length-.5],yr:[0,.25],xl:binom?'k = number of conversions out of 20 visitors':'k = support tickets in one hour',yl:'P(X = k)',grid:false});s.push(P.svg);
    pm.forEach((v,k)=>{s.push(g.R(P.sx(k-.38),P.sy(v),P.sx(.38)-P.sx(-.38),P.sy(0)-P.sy(v),{rx:2,fill:`color-mix(in srgb,var(--${binom?'blue':'purple'}) ${k===(binom?6:4)?85:50}%,var(--mixbase))`,stroke:'var(--edge)',sw:1}));if(k%2===0)s.push(g.T(P.sx(k),P.y+P.h+14,String(k),{a:'middle',cls:'m',size:9.5}))});
    s.push(binom?g.panel(590,50,'Binomial(n = 20, p = 0.3)',['n independent yes/no trials,','each with chance p','','P(k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ','mean  np = 6','var   np(1−p) = 4.2','','n = 1 → Bernoulli','(one 0/1 trial)'],'blue'):g.panel(590,50,'Poisson(λ = 4)',['counts of events in a fixed','window: arrivals, errors,','tickets, orders per minute','','P(k) = λᵏ e^(−λ) / k!','mean = var = λ = 4','','= binomial with huge n,','tiny p, np = λ'],'purple'));}
  else if(si===3){const P=ST.plot(g,{x:60,y:40,w:560,h:360,xr:[-4,4],yr:[0,.45],xl:'standard deviations from the mean (z)',grid:false});s.push(P.svg);
    [[3,'blue',.12],[2,'blue',.2],[1,'blue',.32]].forEach(([k,c,op])=>s.push(ST.area(g,P,ST.phi,-k,k,c,op)));s.push(P.fn(ST.phi,'ink',{w:2.6,n:200}));
    [[-3,3,'99.7%',.035],[-2,2,'95%',.09],[-1,1,'68%',.2]].forEach(([a,b,l,y])=>s.push(g.A(P.sx(a)+2,P.sy(y),P.sx(b)-2,P.sy(y),{c:'edge',hs:6}),g.A(P.sx(b)-2,P.sy(y),P.sx(a)+2,P.sy(y),{c:'edge',hs:6}),g.pill(P.sx(0),P.sy(y),l,'ink',{fs:10})));
    s.push(ST.xt(g,P,[-3,-2,-1,0,1,2,3],v=>(v>0?'+':'')+v+'σ'));
    s.push(g.panel(650,50,'Normal N(μ, σ²)',['bell-shaped, symmetric','set by mean & SD','','z = (x − μ) / σ','','why everywhere?','sums of many small','effects → normal','(the CLT, next lesson)'],'blue'));}
  else if(si===4){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[0,200],yr:[0,.022],xl:'revenue per paying user ($)',yl:'density',grid:false});
    const mu=Math.log(40),sg=.85,lp=x=>x<=0?0:Math.exp(-((Math.log(x)-mu)**2)/(2*sg*sg))/(x*sg*Math.sqrt(2*Math.PI));
    s.push(P.svg,ST.area(g,P,lp,0,200,'green',.18),P.fn(lp,'green',{w:2.6,n:300}));const med=40,mean=Math.exp(mu+sg*sg/2);
    s.push(ST.vl(g,P,med,'blue','median $40',{dash:1,ly:16}),ST.vl(g,P,mean,'red','mean $'+mean.toFixed(0),{dash:1,ly:40}),ST.xt(g,P,[0,50,100,150,200],v=>'$'+v));
    s.push(g.A(P.sx(150),P.sy(.006),P.sx(190),P.sy(.0012),{c:'orange',curve:-20}),g.T(P.sx(118),P.sy(.0068),'long right tail',{c:'orange',cls:'b'}));
    s.push(g.panel(630,50,'Skewed, heavy tails',['log-normal: log(x) is normal','exponential: waiting times','Pareto: "whales"','','mean > median','a few huge values move','the mean a lot →','noisy A/B metrics','','fixes: cap/winsorise,','log, or medians'],'green'));}
  else{s.push(g.T(60,50,'Which distribution should I reach for?',{cls:'h'}));
    [['yes / no per user','Bernoulli → Binomial','conversion, click, churn','blue'],['count per window','Poisson','orders/min, errors/day','purple'],['sum or average of many','Normal','means, totals (CLT)','orange'],['time until an event','Exponential','time to next arrival','yellow'],['money, durations','Log-normal / heavy tail','revenue, latency, LTV','green'],['rate between 0 and 1','Beta','belief about a CTR','pink']].forEach(([q,d,ex,c],i)=>{const y=90+i*60;s.push(g.box(170,y+15,220,44,q,'gray',{flat:1,fs:11}),g.A(285,y+15,385,y+15,{c:'edge'}),g.box(500,y+15,220,44,d,c,{fs:11.5}),g.T(625,y+19,ex,{cls:'m'}))});}
  return s.join('');
},
steps:[
 {k:'setup',t:'PMF, PDF and CDF',short:'Shapes',m:{dist:'—'},
  b:'A <b>distribution</b> lists every value a random variable can take and how likely it is.\n\nFor <b>discrete</b> variables (counts), the <b>PMF</b> gives P(X = k) as bars. For <b>continuous</b> ones (time, money), single points have zero probability: the <b>PDF</b> is a density, and probability is the <i>area</i> under it. The <b>CDF</b>, P(X ≤ x), works for both and climbs from 0 to 1.'},
 {k:'technique',t:'Binomial: counting successes',short:'Binomial',m:{dist:'Binomial(20, 0.3)',mean:'6',sd:'2.05'},
  b:'Show a page to 20 visitors who each convert with probability 0.3, independently. The number of conversions is <b>Binomial(n = 20, p = 0.3)</b>: most likely 6, but 3 or 9 are not surprising at all.\n\nThis is the distribution behind every conversion-rate A/B test. Its mean is np and its variance np(1 − p).'},
 {k:'technique',t:'Poisson: counting rare events',short:'Poisson',m:{dist:'Poisson(4)',mean:'4',sd:'2'},
  b:'When events arrive independently at a steady average rate (tickets per hour, server errors per day), the count in a window is <b>Poisson(λ)</b>. Its mean and variance are both λ.\n\nIf you see much more variance than the mean (<b>over-dispersion</b>), events are clumping, for example bursts during an outage, and the Poisson model is too optimistic.'},
 {k:'insight',t:'The normal curve',short:'Normal',m:{dist:'N(0, 1)',mean:'0',sd:'1'},
  b:'The <b>normal</b> (Gaussian) distribution is the bell curve, fixed by its mean μ and SD σ. About <b>68%</b> of values lie within 1σ, <b>95%</b> within 1.96σ, <b>99.7%</b> within 3σ.\n\nIndividual data are often <i>not</i> normal. But averages and totals almost always are (next lesson), which is why the normal curve sits under nearly every test in module 02.'},
 {k:'problem',t:'Skew and heavy tails',short:'Heavy tails',m:{dist:'log-normal',mean:'$57',sd:'large'},
  b:'Revenue per user, session length and latency are <b>right-skewed</b>: most values are modest, a few are enormous. The mean sits well above the median, and a single “whale” can swing it.\n\nHeavy tails make metrics noisy and experiments slow. Common fixes: <b>cap</b> (winsorise) extreme values, analyse the log, or test a robust statistic such as the median or a percentile.',
  tip:['Try it','The Lab’s distribution explorer lets you drag μ, σ, n, p and λ and watch every shape respond.']},
 {k:'recap',t:'A field guide',short:'Field guide',m:{dist:'pick by data type'},
  b:'Choose by what you measure. Yes/no per user is Bernoulli/binomial. Counts per window are Poisson. Averages and sums are normal. Waiting times are exponential. Money is usually log-normal or heavier. Beliefs about a rate are Beta (lesson 1.5).\n\nKnowing the shape tells you which test to use and how much data you will need.'}
]});

/* ======================================================= 11.3 central limit theorem */
ML.add({id:'central-limit',title:'Sampling & the Central Limit Theorem',min:11,lvl:'Intermediate',lab:'clt',
sub:'Take many samples, average each one, and the averages pile up into a bell curve, whatever the data looked like.',
keys:'sample population sampling distribution central limit theorem clt standard error sqrt n',
learn:['Population vs sample','The sampling distribution of the mean','Why the CLT makes averages normal','Standard error = σ/√n'],
cheat:['A statistic (like x̄) varies from sample to sample: that variation is its sampling distribution.','CLT: for large n, x̄ ≈ Normal(μ, σ²/n), whatever the population shape.','Standard error SE = σ/√n: the SD of the estimate, not of the data.','Skewed / heavy-tailed data need larger n before the CLT kicks in.'],
met:[['pop','Population','db'],['n','Sample size n','hash'],['se','Standard error','scale']],
hero:2,
setup(){const r=U.rng(11);this.pop=U.range(4000).map(()=>ST_exp(r)*2);this.pm=ML.ST.mean(this.pop);this.ps=Math.sqrt(this.pop.reduce((s,v)=>s+(v-this.pm)**2,0)/this.pop.length);
  const draw=n=>U.range(n).map(()=>this.pop[Math.floor(r()*this.pop.length)]);this.sample=draw(30);
  this.means={};[1,2,5,30].forEach(n=>this.means[n]=U.range(3000).map(()=>ML.ST.mean(draw(n))));this.stream=this.means[30];
  this.steps.forEach(st=>st.m=Object.assign({pop:'skewed, μ = '+this.pm.toFixed(2)+', σ = '+this.ps.toFixed(2)},st.m||{}));
  this.steps[1].m.se=(this.ps/Math.sqrt(30)).toFixed(2);},
draw(si,g){const s=[],ST=ML.ST;
  if(si===0){const P=ST.plot(g,{x:60,y:50,w:480,h:300,xr:[0,12],yr:[0,1100],xl:'minutes a user spends on the app (population of 4,000)',grid:false,title:'Population (we never see all of it)'});
    s.push(P.svg,ST.bars(g,P,ST.hist(this.pop,0,12,24),0,12,'gray',{op:45}),ST.vl(g,P,this.pm,'red','μ = '+this.pm.toFixed(2),{dash:1}));
    const Q=ST.plot(g,{x:60,y:400,w:480,h:40,xr:[0,12],yr:[0,1],grid:false,title:'One random sample, n = 30'});s.push(Q.svg);this.sample.forEach((v,i)=>s.push(g.C(Q.sx(v),Q.y+12+(i%3)*9,4.5,'blue')));
    const xm=ST.mean(this.sample);s.push(ST.vl(g,Q,xm,'blue',null),g.pill(Q.sx(xm)+70,Q.y-10,'x̄ = '+xm.toFixed(2),'blue',{fs:10}));
    s.push(g.panel(580,60,'Population vs sample',['μ, σ: true values (unknown)','x̄, s: computed from a sample','','different sample →','different x̄','','how much does x̄ wobble?'],'yellow'));}
  else if(si===1){const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,4],yr:[0,520],xl:'sample mean x̄ (n = 30)',yl:'how many samples',grid:false});s.push(P.svg,ST.vl(g,P,this.pm,'red','μ',{dash:1}));
    s.push(g.panel(610,60,'Sampling distribution',['repeat: draw 30 users,','compute x̄, drop it in','the histogram','','it centres on μ','and is far narrower','than the population'],'blue'));}
  else if(si===2){[1,2,5,30].forEach((n,i)=>{const x=60+(i%2)*400,y=40+Math.floor(i/2)*215;const lo=0,hi=n===1?12:n===2?8:n===5?6:4;const P=ST.plot(g,{x,y,w:340,h:160,xr:[lo,hi],yr:[0,1],grid:false,title:`means of n = ${n}`});
    const nb=30,c=ST.hist(this.means[n],lo,hi,nb),bw=(hi-lo)/nb,dens=c.map(v=>v/this.means[n].length/bw),mx=Math.max(...dens)*1.1;const P2=ST.plot(g,{x,y,w:340,h:160,xr:[lo,hi],yr:[0,mx],grid:false});
    s.push(P.svg,ST.bars(g,P2,dens,lo,hi,['gray','purple','blue','green'][i]),P2.fn(v=>ST.npdf(v,this.pm,this.ps/Math.sqrt(n)),'red',{w:2,n:200}),ST.xt(g,P2,[lo,(lo+hi)/2,hi]))});
    s.push(g.T(430,470,'red curve = Normal(μ, σ²/n) predicted by the CLT',{a:'middle',c:'red',cls:'b'}));}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,400],yr:[0,this.ps*1.05],xl:'sample size n',yl:'standard error of x̄',ticks:1,nx:4,ny:4});
    s.push(P.svg,P.fn(n=>this.ps/Math.sqrt(n),'blue',{w:3,n:300,from:1}));[[4,'n = 4'],[16,'n = 16'],[100,'n = 100'],[400,'n = 400']].forEach(([n,l])=>s.push(g.C(P.sx(n),P.sy(this.ps/Math.sqrt(n)),5,'orange'),g.T(P.sx(n)+8,P.sy(this.ps/Math.sqrt(n))-8,`${l} → ${(this.ps/Math.sqrt(n)).toFixed(2)}`,{cls:'b'})));
    s.push(g.panel(590,60,'Standard error',['SE(x̄) = σ / √n','','estimate σ with the','sample SD s','','n × 4  → SE ÷ 2','n × 100 → SE ÷ 10','','precision is expensive'],'blue'));}
  else{const r=U.rng(5);const heavy=U.range(3000).map(()=>{let a=0;for(let i=0;i<30;i++){const u=r();a+=Math.pow(1-u,-1/1.6)}return a/30});
    const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[1,7],yr:[0,700],xl:'means of n = 30 from a Pareto (α = 1.6) population',grid:false});
    s.push(P.svg,ST.bars(g,P,ST.hist(heavy,1,7,36),1,7,'red'),ST.xt(g,P,[1,2,3,4,5,6,7]));
    s.push(g.panel(610,60,'When the CLT is slow',['heavy tails: rare, huge','values ("whales")','','even with n = 30 the','means stay skewed','','→ need much larger n','→ or cap / log / median','→ or bootstrap (1.4)'],'red'));}
  return s.join('');
},
anim(si,t,g){if(si!==1)return '';const ST=ML.ST;const P=ST.plot(g,{x:60,y:40,w:520,h:380,xr:[0,4],yr:[0,520],grid:false});const k=Math.min(3000,Math.floor(Math.pow((t%14)/11,2)*3000)+1);
  const c=ST.hist(this.stream.slice(0,k),0,4,32);let s=ST.bars(g,P,c,0,4,'blue');if(k>=2000)s+=P.fn(v=>ST.npdf(v,this.pm,this.ps/Math.sqrt(30))*k*4/32,'red',{w:2.4,n:200});
  s+=g.pill(P.sx(3.2),P.y+20,`${k} samples`,'blue',{fs:10});return s},
steps:[
 {k:'setup',t:'Population and sample',short:'Sample',m:{n:'30'},
  b:'The <b>population</b> is everyone you care about: every user, every future visit. Its true mean μ is unknown. You only see a <b>sample</b>, and compute the sample mean x̄ from it.\n\nThis population is strongly skewed: most people spend a minute or two, a few spend ten. Draw a different 30 users and you get a different x̄. Statistics is the art of saying how much x̄ could be off.'},
 {k:'technique',t:'The sampling distribution',short:'Many samples',m:{n:'30'},
  n:['Draw 30 random users','Compute their mean x̄','Drop x̄ into the histogram','Repeat thousands of times'],
  b:'Imagine repeating the sampling thousands of times and histogramming all the x̄ values. That histogram is the <b>sampling distribution</b> of the mean.\n\nIt centres on the true μ (x̄ is unbiased) and is much narrower than the population, because averaging cancels out the extremes. And look at its shape…'},
 {k:'insight',t:'The central limit theorem',short:'CLT',m:{n:'1 → 30'},
  b:'With n = 1 the “means” are just the skewed data. Average 2, then 5, then 30 values and the histogram becomes a symmetric <b>bell</b>, matching the red Normal(μ, σ²/n) curve.\n\nThat is the <b>central limit theorem</b>: averages of independent draws are approximately normal for large enough n, regardless of the population’s shape. It is why z-tests and t-tests work on conversion rates, revenue and almost everything else.',
  tip:['Try it','In the Lab’s CLT sampler, pick any population (even a bimodal one), set n, and watch the means pile into a bell.']},
 {k:'math',t:'Standard error: σ/√n',short:'SE',m:{n:'1 → 400',se:'σ/√n'},
  b:'The spread of the sampling distribution is the <b>standard error</b>, <code>SE = σ/√n</code>, estimated as s/√n. It measures the uncertainty of the <i>estimate</i>, not the spread of the data.\n\nBecause of the square root, precision is expensive: halving the SE needs 4× the sample. This one formula drives confidence intervals, test statistics and sample-size calculations.'},
 {k:'problem',t:'When the CLT is slow',short:'Heavy tails',m:{pop:'Pareto α = 1.6',n:'30',se:'unstable'},
  b:'The CLT is a limit statement: “large enough n” depends on the data. With very heavy tails (here a Pareto, where rare users are enormous) means of 30 are still badly skewed, and the variance itself is hard to estimate.\n\nIn practice: check the shape, cap extreme values, use larger samples, or use the bootstrap, which makes no normality assumption.'}
]});
function ST_exp(r){/* skewed: mixture of exponentials, mean ≈ 1.3 */return r()<.85?-Math.log(1-r())*.5:-Math.log(1-r())*1.8+1}

/* ======================================================= 11.4 confidence intervals */
ML.add({id:'confidence-intervals',title:'Confidence Intervals & the Bootstrap',min:11,lvl:'Intermediate',lab:'ci',
sub:'Report a range, not a single number. And learn what “95% confident” really promises.',
keys:'confidence interval margin of error coverage 95% bootstrap resampling percentile interval',
learn:['Building x̄ ± 1.96·SE','What 95% coverage really means','How confidence level and n set the width','Bootstrap intervals for any statistic'],
cheat:['95% CI for a mean: x̄ ± 1.96·s/√n (use t for small n).','For a proportion: p̂ ± 1.96·√(p̂(1−p̂)/n).','“95%” describes the method: 95% of intervals built this way contain the truth.','Width ∝ z/√n: 99% intervals are wider; 4× n halves the width.','Bootstrap: resample your data with replacement many times; take the 2.5th–97.5th percentiles.'],
met:[['est','Estimate','target'],['ci','95% interval','scale'],['cover','Coverage','check']],
hero:2,
setup(){const r=U.rng(23);this.mu=10;this.sig=3;this.ivs=U.range(40).map(()=>{const a=U.range(25).map(()=>this.mu+U.gauss(r)*this.sig);const m=ML.ST.mean(a),se=ML.ST.sd(a)/5,h=2.064*se;return {m,lo:m-h,hi:m+h,hit:m-h<=this.mu&&this.mu<=m+h}});
  this.hits=this.ivs.filter(v=>v.hit).length;this.steps[2].m={cover:`${this.hits} / 40 contain μ`};
  const r2=U.rng(9);this.d=U.range(20).map(()=>+(Math.exp(U.gauss(r2)*.7+3)).toFixed(0));this.boot=U.range(2000).map(()=>ML.ST.mean(U.range(20).map(()=>this.d[Math.floor(r2()*20)]))).sort((a,b)=>a-b);
  this.bm=ML.ST.mean(this.d);this.bl=this.boot[49];this.bh=this.boot[1949];this.steps[4].m={est:'$'+this.bm.toFixed(1),ci:`$${this.bl.toFixed(1)} – $${this.bh.toFixed(1)}`,cover:'percentile method'}},
draw(si,g){const s=[],ST=ML.ST;
  if(si===0){s.push(g.T(60,50,'“The new checkout converts 12.4%.”  How sure are we?',{cls:'h'}));
    [[100,'n = 100',.124,.033],[1000,'n = 1,000',.124,.0104],[20000,'n = 20,000',.124,.0023]].forEach(([n,l,p,h],i)=>{const y=130+i*90,X=v=>120+(v-.04)/(.17)*560;
      s.push(g.T(60,y+4,l,{cls:'b'}),`<line x1="${X(.04)}" y1="${y}" x2="${X(.21)}" y2="${y}" style="stroke:var(--line2)"/>`,g.R(X(p-1.96*h),y-9,X(p+1.96*h)-X(p-1.96*h),18,{rx:9,fill:'color-mix(in srgb,var(--blue) 30%,var(--mixbase))',stroke:'var(--edge)',sw:1.4}),g.C(X(p),y,6,'orange'),g.T(X(.21)+10,y+4,`12.4% ± ${(1.96*h*100).toFixed(1)} pts`,{cls:'m'}))});
    s.push(g.panel(60,400,'Same point estimate, very different knowledge',['always report the uncertainty next to the number'],'yellow',{w:520}));}
  else if(si===1){const P=ST.plot(g,{x:60,y:50,w:520,h:330,xr:[-4,4],yr:[0,.45],xl:'z = (x̄ − μ) / SE',grid:false});
    s.push(P.svg,ST.area(g,P,ST.phi,-1.96,1.96,'blue',.25),ST.area(g,P,ST.phi,-4,-1.96,'red',.4),ST.area(g,P,ST.phi,1.96,4,'red',.4),P.fn(ST.phi,'ink',{w:2.4}),ST.vl(g,P,-1.96,'red','−1.96',{dash:1,ly:30}),ST.vl(g,P,1.96,'red','+1.96',{dash:1,ly:30}),g.pill(P.sx(0),P.sy(.15),'95%','blue'),g.T(P.sx(-3.1),P.sy(.04),'2.5%',{c:'red',cls:'b'}),g.T(P.sx(2.5),P.sy(.04),'2.5%',{c:'red',cls:'b'}));
    s.push(g.panel(610,60,'The recipe',['estimate ± z* × SE','','mean:  x̄ ± 1.96 · s/√n','rate:  p̂ ± 1.96 · √(p̂(1−p̂)/n)','','z* = 1.645 (90%)','z* = 1.96  (95%)','z* = 2.576 (99%)','small n: use t* instead'],'blue'));}
  else if(si===2){const P=ST.plot(g,{x:80,y:30,w:520,h:400,xr:[5,15],yr:[0,41],grid:false,xl:'each row: one experiment (n = 25), its 95% interval'});s.push(P.svg,ST.vl(g,P,this.mu,'green','true μ = 10',{w:2.5}));
    this.ivs.forEach((v,i)=>{const y=P.sy(40-i);s.push(`<line x1="${P.sx(v.lo).toFixed(1)}" y1="${y}" x2="${P.sx(v.hi).toFixed(1)}" y2="${y}" style="stroke:var(--${v.hit?'blue':'red'});stroke-width:${v.hit?2:3}"/>`,g.C(P.sx(v.m),y,2.8,v.hit?'blue':'red'))});
    s.push(g.panel(630,60,'What 95% means',[`${this.hits} of 40 intervals`,'contain the true μ','','the METHOD captures μ','95% of the time','','any single interval','either does or doesn’t'],this.hits>=37?'green':'yellow'));}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:480,h:370,xr:[0,1000],yr:[0,20],xl:'sample size n (conversion rate ≈ 10%)',yl:'half-width of the interval (± pts)',ticks:1,nx:4,ny:4});s.push(P.svg);
    [[1.645,'green','90%',300],[1.96,'blue','95%',180],[2.576,'red','99%',80]].forEach(([z,c,l,n0])=>{s.push(P.fn(n=>z*Math.sqrt(.09/n)*100,c,{w:2.6,from:10}),g.T(P.sx(n0)+4,P.sy(z*Math.sqrt(.09/n0)*100)-8,l,{c,cls:'b'}))});
    s.push(g.panel(580,60,'Width trade-offs',['more confidence →','wider interval','','more data →','narrower (∝ 1/√n)','','plan n so the width','is smaller than the','effect you care about'],'purple'));}
  else if(si===4){const P=ST.plot(g,{x:60,y:230,w:520,h:200,xr:[0,60],yr:[0,330],xl:'mean of a bootstrap resample ($)',grid:false,title:'2,000 bootstrap means'});
    const c=ST.hist(this.boot,0,60,40);s.push(P.svg,ST.bars(g,P,c,0,60,'purple',{cf:x=>x<this.bl||x>this.bh?'gray':'purple'}),ST.vl(g,P,this.bl,'red','2.5%',{dash:1}),ST.vl(g,P,this.bh,'red','97.5%',{dash:1}),ST.xt(g,P,[0,20,40,60],v=>'$'+v));
    s.push(g.T(60,52,'Original sample: revenue of 20 customers',{cls:'b'}));this.d.forEach((v,i)=>s.push(g.R(60+i*30,66,27,24,{rx:5,fill:'var(--green-bg)',stroke:'var(--edge)',sw:1}),g.T(73.5+i*30,82,String(v),{a:'middle',size:9.5,cls:'b'})));
    s.push(g.T(60,120,'Resample 20 WITH replacement (some repeat, some vanish) → mean → repeat 2,000×',{cls:'m'}));const r=U.rng(3);U.range(20).forEach(i=>{const v=this.d[Math.floor(r()*20)];s.push(g.R(60+i*30,134,27,24,{rx:5,fill:'var(--purple-bg)',stroke:'var(--edge)',sw:1}),g.T(73.5+i*30,150,String(v),{a:'middle',size:9.5,cls:'b'}))});
    s.push(g.panel(610,220,'Bootstrap (Efron 1979)',['no formula, no normality','works for medians,','ratios, percentiles…','','CI = middle 95% of the','bootstrap means',`→ $${this.bl.toFixed(1)} to $${this.bh.toFixed(1)}`],'purple'));}
  else{s.push(g.T(60,50,'Reading an interval correctly',{cls:'h'}));
    [['✗','“There is a 95% probability μ is in [9.1, 11.4].”','μ is fixed; the interval is what is random','red'],['✓','“This procedure captures μ in 95% of repetitions.”','coverage is a property of the method','green'],['✗','“95% of the data lie in the interval.”','that would be a prediction / reference range','red'],['✓','“Values inside are compatible with the data.”','a useful working reading','green'],['!','Overlapping CIs ≠ “no difference”.','test the difference itself (2.2)','yellow']].forEach(([m,a,b,c],i)=>{const y=100+i*70;s.push(g.box(90,y+10,40,40,m,c,{fs:16}),g.T(130,y+6,a,{cls:'b'}),g.T(130,y+24,b,{cls:'m'}))});}
  return s.join('');
},
steps:[
 {k:'problem',t:'A number is not enough',short:'Why ranges',m:{est:'12.4%'},
  b:'“Conversion is 12.4%” means very different things with 100 users and with 20,000. A <b>confidence interval</b> (CI) puts the uncertainty next to the estimate: 12.4% ± 6.5 points is barely knowledge; 12.4% ± 0.5 points is solid.'},
 {k:'technique',t:'Estimate ± z × SE',short:'Recipe',m:{est:'x̄',ci:'x̄ ± 1.96·SE'},
  b:'From the CLT, x̄ lands within 1.96 standard errors of μ 95% of the time. Flip that around: <code>x̄ ± 1.96·SE</code> is a 95% interval.\n\nFor a conversion rate, SE = √(p̂(1 − p̂)/n). With small samples and an estimated SD, use the slightly wider <b>t</b> multiplier (lesson 2.2).'},
 {k:'insight',t:'What “95%” really promises',short:'Coverage',m:{est:'40 experiments',ci:'one per row'},
  b:'Run the same experiment 40 times and draw each interval. Most catch the true μ (blue); about 1 in 20 miss (red). That is the meaning of 95%: a property of the <b>procedure</b> over repetitions.\n\nFor your one interval you don’t know whether it is a hit or a miss. If you want “probability μ is in here”, that is a Bayesian <b>credible interval</b> (lesson 1.5).',
  tip:['Try it','The Lab’s coverage machine draws 100 intervals at a time. Lower n or the confidence level and watch the red ones multiply.']},
 {k:'tradeoff',t:'Confidence vs width vs n',short:'Width',m:{ci:'∝ z*/√n'},
  b:'A 99% interval must be wider than a 95% one. More data shrinks every interval, but only like 1/√n.\n\nWhen planning, decide how narrow the interval must be to support a decision (e.g. narrower than the smallest lift you care about) and pick n to match. That is the idea behind power analysis (2.5).'},
 {k:'technique',t:'The bootstrap',short:'Bootstrap',
  b:'What if there is no neat formula (a median, a ratio, a 90th percentile) or the data are badly skewed? <b>Bootstrap</b>: treat your sample as the population, resample it <i>with replacement</i> thousands of times, and recompute the statistic each time.\n\nThe spread of those bootstrap statistics approximates the sampling distribution. The middle 95% gives a <b>percentile interval</b>. It is simple, general, and widely used in experiment platforms.'},
 {k:'recap',t:'Reading intervals correctly',short:'Pitfalls',m:{cover:'method, not value'},
  b:'The most common mistakes: treating the interval as a probability statement about μ, confusing it with the range of the data, and concluding “no difference” because two intervals overlap.\n\nTo compare groups, build an interval for the <b>difference</b> directly. Two 95% intervals can overlap while the difference is still clearly significant.'}
]});

/* ======================================================= 11.5 bayesian inference */
ML.add({id:'bayesian-inference',title:'Bayesian Inference',min:12,lvl:'Intermediate',lab:'bayes',
sub:'Start with a belief, update it with data. Bayes’ rule, beta priors and the probability that B beats A.',
keys:'bayes theorem prior posterior likelihood base rate beta binomial conjugate credible interval probability to beat',
learn:['Bayes’ rule and base rates','Prior × likelihood → posterior','Beta-binomial updating for conversion rates','“Probability B beats A” and credible intervals'],
cheat:['P(H | data) = P(data | H) · P(H) / P(data).','Base rates matter: a 95%-accurate test for a 1% disease gives mostly false positives.','Beta(α, β) prior + k successes in n → Beta(α + k, β + n − k) posterior.','A 95% credible interval does contain the parameter with 95% probability (given the model).','P(B > A) is easy to estimate by sampling both posteriors.'],
met:[['prior','Prior','layers'],['data','Data','db'],['post','Posterior','target']],
hero:2,
setup(){const r=U.rng(13);let w=0;const N=40000;for(let i=0;i<N;i++){const a=ML.ST.betaS(r,1+120,1+880),b=ML.ST.betaS(r,1+141,1+859);if(b>a)w++}this.pb=w/N},
draw(si,g){const s=[],ST=ML.ST;
  if(si===0){s.push(g.T(60,44,'1,000 people take a test: 1% are sick, test is 95% sensitive, 90% specific',{cls:'b'}));
    let k=0;for(let i=0;i<1000;i++){const row=Math.floor(i/50),col=i%50;const sick=i<10;const pos=sick?i<9.5:(i>=10&&i<109);const c=sick?(pos?'red':'orange'):pos?'yellow':'gray';
      s.push(`<rect x="${60+col*10.6}" y="${62+row*10.6}" width="8.2" height="8.2" rx="2" style="fill:${c==='gray'?'var(--line)':`color-mix(in srgb,var(--${c}) 75%,var(--mixbase))`};stroke:${pos?'var(--edge)':'none'};stroke-width:.8"/>`)}
    s.push(g.T(60,300,'■ sick & positive (≈ 9.5)    ■ healthy but positive (≈ 99)    □ others',{cls:'m'}));
    s.push(g.panel(60,320,'P(sick | positive) = ?',['true positives   0.01 × 0.95 = 0.0095','false positives  0.99 × 0.10 = 0.099','','P = 0.0095 / (0.0095 + 0.099) ≈ 8.8%'],'red'));
    s.push(g.panel(620,62,'Base-rate trap',['a positive test still','means you are probably','HEALTHY','','because healthy people','vastly outnumber sick','ones'],'yellow'));}
  else if(si===1){s.push(g.T(60,50,'Bayes’ rule',{cls:'h'}));
    [['prior','P(H)','what you believed before','blue'],['likelihood','P(data | H)','how well H explains the data','orange'],['posterior','P(H | data)','what you believe after','green']].forEach(([n,f,d,c],i)=>{const x=140+i*290;s.push(g.box(x,150,190,70,[n,f],c,{fs:12}),g.T(x,210,d,{a:'middle',cls:'m'}));if(i<2)s.push(g.T(x+145,155,i?'→':'×',{a:'middle',cls:'h',size:24}))});
    s.push(g.panel(60,270,'posterior ∝ likelihood × prior',['P(H | D) = P(D | H) · P(H) / P(D)','','P(D) just rescales so the posterior sums to 1','today’s posterior = tomorrow’s prior'],'purple'));
    s.push(g.panel(520,270,'Frequentist vs Bayesian',['frequentist: θ fixed, data random','  → p-values, confidence intervals','Bayesian: θ uncertain, has a distribution','  → posteriors, credible intervals'],'gray'));}
  else if(si===2||si===3){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[0,.3],yr:[0,si===2?16:95],xl:'conversion rate θ',yl:'density',grid:false});s.push(P.svg,ST.xt(g,P,[0,.05,.1,.15,.2,.25,.3],v=>(v*100).toFixed(0)+'%'));
    if(si===2){const pr=x=>ST.betapdf(x,3,27),lk=x=>ST.betapdf(x,13,89),po=x=>ST.betapdf(x,15,115);
      s.push(ST.area(g,P,po,0,.3,'green',.18),P.fn(pr,'blue',{w:2.4,cls:'dash',n:300}),P.fn(lk,'orange',{w:2.2,cls:'dot',n:300}),P.fn(po,'green',{w:3,n:300}));
      s.push(g.T(P.sx(.06),P.sy(9.4),'prior Beta(3, 27)',{c:'blue',cls:'b'}),g.T(P.sx(.15),P.sy(10.5),'data: 12 / 100',{c:'orange',cls:'b'}),g.T(P.sx(.125),P.sy(15),'posterior Beta(15, 115)',{c:'green',cls:'b'}));
      s.push(g.panel(630,50,'Beta-binomial',['prior   Beta(α, β)','data    k successes in n','post.   Beta(α+k, β+n−k)','','here: Beta(3+12, 27+88)','mean = 15/130 = 11.5%','','the prior acts like','30 earlier visitors'],'green'))}
    else{[[10,1,'red'],[100,12,'orange'],[1000,118,'blue'],[5000,603,'green']].forEach(([n,k,c],i)=>{const f=x=>ST.betapdf(x,3+k,27+n-k);s.push(P.fn(f,c,{w:2.6,n:400}));const m=(3+k)/(30+n);s.push(g.T(P.sx(m)+(i===0?-40:8),P.sy(Math.min(92,f(m)))-6,`n = ${n}`,{c,cls:'b'}))});
      s.push(g.panel(630,50,'Data overwhelms the prior',['same prior Beta(3, 27)','more data each time','','posterior narrows','and centres on the','observed rate','','95% credible interval:','θ is inside with 95%','probability'],'blue'))}}
  else if(si===4){const P=ST.plot(g,{x:60,y:40,w:540,h:380,xr:[.08,.18],yr:[0,46],xl:'conversion rate θ',yl:'posterior density',grid:false});
    const A=x=>ST.betapdf(x,121,881),B=x=>ST.betapdf(x,142,860);s.push(P.svg,ST.area(g,P,A,.08,.18,'blue',.2),ST.area(g,P,B,.08,.18,'orange',.2),P.fn(A,'blue',{w:2.6,n:300}),P.fn(B,'orange',{w:2.6,n:300}),ST.xt(g,P,[.08,.1,.12,.14,.16,.18],v=>(v*100).toFixed(0)+'%'));
    s.push(g.T(P.sx(.088),P.sy(41),'A: 120 / 1000',{c:'blue',cls:'b'}),g.T(P.sx(.15),P.sy(41),'B: 141 / 1000',{c:'orange',cls:'b'}));
    s.push(g.panel(630,50,'Bayesian A/B',['sample θA, θB from their','posteriors 40,000 times','',`P(B > A) ≈ ${(this.pb*100).toFixed(1)}%`,'','also: expected loss','= how much you lose if','you pick B and B is','actually worse'],'orange'));}
  else{s.push(g.T(60,50,'Choosing between the two schools',{cls:'h'}));
    s.push(g.panel(60,90,'Bayesian strengths',['+ direct answers: "P(B > A) = 92%"','+ uses prior knowledge','+ natural for sequential decisions,','  bandits (3.4), small data','- prior choice must be defended','- "92%" still needs a decision rule'],'green'));
    s.push(g.panel(470,90,'Frequentist strengths',['+ error rates guaranteed in the long','  run (Type I ≤ α)','+ no prior to argue about','+ standard in regulation & science','- p-values are easy to misread','- peeking breaks guarantees (3.3)'],'blue'));
    s.push(g.panel(60,300,'In practice',['with a weak prior and lots of data the two usually agree.','pick one approach BEFORE the test, and pre-register the decision rule.'],'yellow',{w:740}));}
  return s.join('');
},
steps:[
 {k:'problem',t:'Base rates and Bayes’ rule',short:'Base rates',m:{prior:'1% sick',data:'test +',post:'8.8% sick'},
  b:'A test catches 95% of sick people and clears 90% of healthy ones. You test positive. Chance you are sick? Most people say about 90%. The answer is about <b>9%</b>.\n\nOut of 1,000 people only 10 are sick (about 9.5 test positive), but 99 of the 990 healthy people also test positive. The <b>base rate</b> (prior) dominates. The same logic explains why most “significant” results from low-powered experiments are false (2.6).'},
 {k:'math',t:'Prior × likelihood → posterior',short:'The rule',m:{prior:'P(H)',data:'P(D | H)',post:'P(H | D)'},
  b:'<b>Bayes’ rule</b>: <code>P(H | D) = P(D | H)·P(H) / P(D)</code>. You start with a <b>prior</b>, weigh it by how well each hypothesis explains the data (the <b>likelihood</b>), and renormalise to get the <b>posterior</b>.\n\nIn Bayesian statistics, unknown quantities such as a conversion rate get a whole probability distribution, and learning is repeated updating.'},
 {k:'technique',t:'Updating a conversion rate',short:'Beta update',m:{prior:'Beta(3, 27)',data:'12 / 100',post:'Beta(15, 115)'},
  b:'For rates, use a <b>Beta</b> prior. Beta(3, 27) says “around 10%, but I’m not sure”, worth about 30 visitors of evidence. Observe 12 conversions in 100 visitors.\n\nBecause Beta is <b>conjugate</b> to the binomial, the posterior is just Beta(3 + 12, 27 + 88): add successes to α and failures to β. The posterior sits between prior and data, closer to the data.',
  tip:['Try it','In the Lab’s Bayes playground, set any prior, click “convert” or “no convert” and watch the posterior move.']},
 {k:'insight',t:'Data overwhelms the prior',short:'More data',m:{data:'10 → 5,000'},
  b:'As visitors accumulate, the posterior narrows and the prior matters less and less. With thousands of users, reasonable priors all lead to nearly the same answer.\n\nA 95% <b>credible interval</b> (the middle 95% of the posterior) really is “θ is in here with 95% probability”, given the model and prior. That is the statement people wrongly attach to confidence intervals.'},
 {k:'solution',t:'Probability that B beats A',short:'P(B > A)',m:{data:'A 120/1000 · B 141/1000',post:'P(B > A)'},
  b:'Give each variant its own posterior. Draw a θ from each many times and count how often θ<sub>B</sub> > θ<sub>A</sub>: that is <b>P(B > A)</b>, a number managers understand.\n\nGood Bayesian platforms also report <b>expected loss</b>, the average shortfall if you ship B and it is actually worse, and stop when it falls below a threshold. Thompson sampling (3.4) uses these same posteriors to run a bandit.'},
 {k:'tradeoff',t:'Bayesian or frequentist?',short:'Which school',m:{post:'both are tools'},
  b:'Bayesian answers are direct and handle prior knowledge and continuous monitoring gracefully, but you must justify the prior. Frequentist methods give guaranteed long-run error rates with no prior, but their outputs are easy to misinterpret.\n\nWith lots of data they agree. What matters most is choosing the method and the decision rule <i>before</i> you look at the results.'}
]});
})();
