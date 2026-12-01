/* Stats Lab, part 2: regression, likelihood, MCMC, shrinkage, forecasting, survival, confounding, thresholds, tuning, MoE routing, speculative decoding */
(function(){'use strict';
const g=ML.g,U=ML.U,ST=ML.ST,icon=ML.icon,esc=ML.esc,K=ML.labKit;
const {svg,slider,seg,bindSlider,bindSeg,kpis,btn,svgPt,every,stopT,pc,rnd,$}=K;
Object.assign(K.LABS,{
  mle:['target','Likelihood explorer','drag μ and σ and watch the log-likelihood score the fit','Probability'],
  mcmc:['repeat','MCMC sampler','watch a Metropolis walker map a posterior','Probability'],
  shrink:['scale','Shrinkage','partial pooling of many small groups vs raw rates','Probability'],
  regress:['chart','Regression playground','drag points: correlation, OLS line, slope CI','Models & causality'],
  forecast:['clock','Forecasting','trend + season + noise; compare forecasts by backtest','Models & causality'],
  survival:['timer','Survival curves','censoring, Kaplan–Meier and the naive-average trap','Models & causality'],
  confound:['link','Confounding','naive vs stratified vs IPW estimates of a treatment effect','Models & causality'],
  threshold:['filter','Threshold & imbalance','rare events: precision, recall, cost and calibration','Machine learning'],
  tune:['gear','Tuning race','grid vs random vs Bayesian search on a hidden landscape','Machine learning'],
  moe:['grid','MoE router','route tokens to experts; watch load balancing','LLMs'],
  specdec:['bolt','Speculative decoding','draft length, acceptance rate and speed-up','LLMs']});
Object.assign(K.LESSON_OF,{mle:'maximum-likelihood',mcmc:'markov-mcmc',shrink:'hierarchical-models',regress:'correlation-regression',forecast:'time-series',survival:'survival-analysis',confound:'causal-graphs',threshold:'imbalanced-calibration',tune:'hyperparameter-tuning',moe:'mixture-of-experts',specdec:'fast-inference'});
const LL=id=>K.lessonLink(id);
const autoBtn=(id,fn,ms)=>{$('#'+id).onclick=()=>{const b=$('#'+id);if(b.classList.contains('on')){stopT();b.classList.remove('on')}else{b.classList.add('on');every(ms,fn)}}};

/* ---------------------------------------------------------------- regression */
K.LABFN.regress=function(st,ctl){
  let pts=[],drag=null,band=true;const P0={x:60,y:30,w:740,h:420,xr:[0,10],yr:[0,10]};
  const gen=(rho)=>{pts=U.range(25).map(()=>{const a=U.gauss(rnd),b=rho*a+Math.sqrt(1-rho*rho)*U.gauss(rnd);return {x:U.clamp(5+a*1.6,.3,9.7),y:U.clamp(5+b*1.6,.3,9.7)}})};
  function draw(){const P=g.plot({...P0,grid:true,nx:10,ny:10});let o=P.svg;const f=ST.lin(pts.map(p=>p.x),pts.map(p=>p.y));const n=pts.length,t=f.b/f.se,p=2*(1-ST.tcdf(Math.abs(t),n-2)),tc=tinvl(.975,n-2);
    if(band&&n>2){const up=[],dn=[];for(let x=0;x<=10;x+=.2){const h=tc*f.s*Math.sqrt(1/n+(x-f.mx)**2/f.sxx);up.push([P.sx(x),P.sy(f.a+f.b*x+h)]);dn.unshift([P.sx(x),P.sy(f.a+f.b*x-h)])}o+=P.clip(g.poly(up.concat(dn),'orange',.22))}
    pts.forEach(q=>o+=`<line x1="${P.sx(q.x)}" x2="${P.sx(q.x)}" y1="${P.sy(q.y)}" y2="${P.sy(f.a+f.b*q.x)}" style="stroke:var(--red);stroke-dasharray:2 3;opacity:.6"/>`);
    o+=P.clip(P.fn(x=>f.a+f.b*x,'orange',{w:3}));pts.forEach((q,i)=>o+=`<circle class="dt drag" data-i="${i}" cx="${P.sx(q.x)}" cy="${P.sy(q.y)}" r="8" style="--c:var(--blue)"/>`);
    st.innerHTML=svg(o)+`<span class="hint">drag points · click empty space to add</span>`;
    $('#kpi').innerHTML=kpis([['Correlation r',f.r.toFixed(3)],['R²',(f.r*f.r).toFixed(3)],['Slope ± 95%',`${f.b.toFixed(2)} ± ${(tc*f.se).toFixed(2)}`],['p (slope = 0)',ST.pfmt(p)]])}
  st.addEventListener('pointerdown',e=>{const q=svgPt(st,e);if(!q)return;const t=e.target.closest('.drag');if(t){drag=+t.dataset.i;e.preventDefault();return}const P=g.plot(P0);if(q[0]>P.x&&q[0]<P.x+P.w&&q[1]>P.y&&q[1]<P.y+P.h){const [x,y]=P.inv(q[0],q[1]);pts.push({x,y});draw()}});
  st.addEventListener('pointermove',e=>{if(drag==null)return;const q=svgPt(st,e);if(!q)return;const [x,y]=g.plot(P0).inv(q[0],q[1]);pts[drag]={x:U.clamp(x,0,10),y:U.clamp(y,0,10)};draw()});
  ['pointerup','pointerleave'].forEach(ev=>st.addEventListener(ev,()=>{drag=null}));
  ctl.innerHTML=`<h3>${icon('chart',16)} Regression playground</h3><p>Drag any point, or click to add one. The orange line is the least-squares fit, red dashes are residuals, and the band is the 95% confidence band for the line.</p>
    ${slider('rho','Generate data with correlation',-.95,.95,.05,.6,'',v=>v.toFixed(2))}
    <div class="lab-btns">${btn('gen','dice','New data')}${btn('out','alert','Add an outlier')}${btn('clr','x','Clear')}</div>
    <label style="display:flex;gap:8px;align-items:center;font-size:12px;font-weight:600"><input type="checkbox" id="band" checked> Show confidence band</label>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> make data with r ≈ 0, then drag one point to the top-right corner. One outlier can manufacture a “significant” slope.</p>${LL('regress')}`;
  bindSlider('rho',v=>v.toFixed(2),v=>{gen(v);draw()});$('#gen').onclick=()=>{gen(+$('#rho').value);draw()};$('#out').onclick=()=>{pts.push({x:9.6,y:9.6});draw()};$('#clr').onclick=()=>{pts=pts.slice(0,3);draw()};$('#band').onchange=e=>{band=e.target.checked;draw()};
  gen(.6);draw();
};
function tinvl(p,df){let lo=0,hi=60;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(ST.tcdf(m,df)<p)lo=m;else hi=m}return (lo+hi)/2}

/* ---------------------------------------------------------------- likelihood */
K.LABFN.mle=function(st,ctl){
  let mu=3,sg=2,x=[];const gen=()=>{x=U.range(30).map(()=>5+U.gauss(rnd)*1.3)};
  function draw(){const ll=(m,s)=>x.reduce((t,v)=>t+Math.log(Math.max(1e-300,ST.npdf(v,m,s))),0);const m0=ST.mean(x),s0=Math.sqrt(x.reduce((t,v)=>t+(v-m0)**2,0)/x.length);
    const P=g.plot({x:60,y:30,w:420,h:260,xr:[0,10],yr:[0,.6],grid:false,title:'data and your curve'});let o=P.svg+P.clip(ST.area(g,P,v=>ST.npdf(v,mu,sg),0,10,'orange',.2)+P.fn(v=>ST.npdf(v,mu,sg),'orange',{w:2.6}))+P.fn(v=>ST.npdf(v,m0,s0),'green',{w:1.6,cls:'dash'});
    x.forEach(v=>{const h=ST.npdf(v,mu,sg);o+=`<line x1="${P.sx(v)}" x2="${P.sx(v)}" y1="${P.sy(0)}" y2="${P.sy(Math.min(.6,h))}" style="stroke:var(--red);stroke-width:1.4;opacity:.7"/>`+g.C(P.sx(v),P.sy(0)-4,3.5,'blue')});o+=ST.xt(g,P,[0,2,4,6,8,10]);
    const Q=g.plot({x:530,y:30,w:270,h:260,xr:[2,8],yr:[.5,3.5],grid:false,title:'log-likelihood surface (μ across, σ up)'});o+=Q.svg+Q.clip(Q.field((m,s)=>{const d=ll(m0,s0)-ll(m,s);return d<1?'green':d<5?'yellow':d<20?'orange':d<60?'red':null},36,.4));o+=g.C(Q.sx(U.clamp(mu,2,8)),Q.sy(U.clamp(sg,.5,3.5)),7,'orange',{cls:'big'})+g.C(Q.sx(m0),Q.sy(s0),5,'green');
    const lv=U.range(101).map(i=>ll(i/10,sg)),lo=Math.min(...lv),hi=Math.max(...lv);const R=g.plot({x:60,y:340,w:740,h:110,xr:[0,10],yr:[lo,hi+(hi-lo)*.08],grid:false,title:'log-likelihood as μ varies (σ fixed at yours)'});o+=R.svg+R.line(lv.map((v,i)=>[i/10,v]),'purple',{w:2.4})+`<line x1="${R.sx(mu)}" x2="${R.sx(mu)}" y1="${R.y}" y2="${R.y+R.h}" style="stroke:var(--orange);stroke-width:2.5"/>`;
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Your log-likelihood',ll(mu,sg).toFixed(1)],['Best possible (MLE)',ll(m0,s0).toFixed(1)],['MLE μ̂ = x̄',m0.toFixed(3)],['MLE σ̂',s0.toFixed(3)]])}
  ctl.innerHTML=`<h3>${icon('target',16)} Likelihood explorer</h3><p>Each data point (blue) contributes the log of your curve’s height at that point (red lines). Move μ and σ to make the total log-likelihood as large as possible. The green dashed curve is the maximum-likelihood answer.</p>
    ${slider('mu','Mean μ',0,10,.05,mu)}${slider('sg','SD σ',.3,4,.05,sg)}
    <div class="lab-btns">${btn('fit','check','Jump to MLE')}${btn('gen','dice','New data')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> make σ tiny. Points near μ score hugely, but any point far away scores −∞-ish, so the total collapses. Likelihood punishes over-confidence.</p>${LL('mle')}`;
  bindSlider('mu',null,v=>{mu=v;draw()});bindSlider('sg',null,v=>{sg=v;draw()});
  $('#fit').onclick=()=>{mu=ST.mean(x);sg=Math.sqrt(x.reduce((t,v)=>t+(v-mu)**2,0)/x.length);$('#mu').value=mu;$('#muV').textContent=mu.toFixed(2);$('#sg').value=sg;$('#sgV').textContent=sg.toFixed(2);draw()};$('#gen').onclick=()=>{gen();draw()};gen();draw();
};

/* ---------------------------------------------------------------- MCMC */
K.LABFN.mcmc=function(st,ctl){
  const T={bimodal:[(x,y)=>Math.exp(-((x-1.2)**2+(y-1)**2)/.5)+.8*Math.exp(-((x+1.3)**2+(y+.9)**2)/.4),'Two bumps'],banana:[(x,y)=>Math.exp(-((y-x*x/1.5+1)**2)/.3-x*x/4),'Banana'],ring:[(x,y)=>Math.exp(-((Math.hypot(x,y)-1.8)**2)/.15),'Ring']};
  let tg='bimodal',step=.5,x=0,y=0,path=[[0,0]],acc=0,tot=0,last=null;
  const reset=()=>{x=0.1;y=0.1;path=[[x,y]];acc=0;tot=0;last=null};
  function mv(n){const f=T[tg][0];for(let i=0;i<n;i++){const nx=x+U.gauss(rnd)*step,ny=y+U.gauss(rnd)*step;tot++;const ok=rnd()<f(nx,ny)/Math.max(1e-300,f(x,y));last={nx,ny,ok};if(ok){x=nx;y=ny;acc++}path.push([x,y])}if(path.length>20000)path=path.slice(-20000);draw()}
  function draw(){const P=g.plot({x:40,y:30,w:420,h:420,xr:[-3.5,3.5],yr:[-3.5,3.5],grid:false,title:'target density (shaded) and samples'});let o=P.svg;const f=T[tg][0];
    o+=P.clip(P.field((a,b)=>{const d=f(a,b);return d>.7?'purple':d>.4?'blue':d>.15?'green':d>.03?'yellow':null},40,.28));
    const S=path.slice(-3000);o+=S.map(p=>`<circle cx="${P.sx(p[0]).toFixed(1)}" cy="${P.sy(p[1]).toFixed(1)}" r="1.6" style="fill:var(--ink);opacity:.35"/>`).join('');
    o+=g.L(path.slice(-40).map(p=>[P.sx(p[0]),P.sy(p[1])]),'orange',{w:1.6});if(last)o+=g.C(P.sx(last.nx),P.sy(last.ny),4,last.ok?'green':'red');o+=g.C(P.sx(x),P.sy(y),7,'orange',{cls:'big'});
    const Q=g.plot({x:500,y:30,w:310,h:180,xr:[0,Math.max(200,path.length)],yr:[-3.5,3.5],grid:false,title:'trace of x'});const tr=path.slice(-2000);const off=path.length-tr.length;o+=Q.svg+Q.line(tr.map((p,i)=>[off+i,p[0]]),'purple',{w:1});
    const H=g.plot({x:500,y:260,w:310,h:190,xr:[-3.5,3.5],yr:[0,1],grid:false,title:'histogram of x samples'});const c=ST.hist(path.map(p=>p[0]),-3.5,3.5,35),m=Math.max(1,...c);o+=H.svg+ST.bars(g,H,c.map(v=>v/m),-3.5,3.5,'purple',{sw:.4});
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Samples',path.length.toLocaleString('en-US')],['Acceptance',tot?pc(acc/tot,0):'—'],['Mean of x',ST.mean(path.map(p=>p[0])).toFixed(2)],['Step size',step.toFixed(2)]])}
  ctl.innerHTML=`<h3>${icon('repeat',16)} MCMC sampler</h3><p>A Metropolis walker proposes a random step (green = accepted, red = rejected) and only needs the <b>ratio</b> of densities. Its footprints pile up in proportion to the target.</p>
    ${seg('tg',Object.entries(T).map(([k,v])=>[k,v[1]]),tg)}${slider('step','Proposal step size',.02,4,.02,step,'Too small: crawls. Too big: rejects almost everything. Aim for ~25–50% acceptance.')}
    <div class="lab-btns">${btn('s1','arrow','1 step')}${btn('s100','play','100')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> on “Two bumps” set the step to 0.1. The walker gets stuck in one bump for a long time: the trace never jumps and the histogram misses half the mass.</p>${LL('mcmc')}`;
  bindSeg('tg',v=>{tg=v;reset();draw()});bindSlider('step',v=>v.toFixed(2),v=>{step=v;draw()});
  $('#s1').onclick=()=>mv(1);$('#s100').onclick=()=>mv(100);autoBtn('auto',()=>mv(25),60);$('#rst').onclick=()=>{reset();draw()};reset();draw();
};

/* ---------------------------------------------------------------- shrinkage */
K.LABFN.shrink=function(st,ctl){
  let G=12,spread=.03,avgN=60,Gs=[];
  const gen=()=>{Gs=U.range(G).map(()=>{const n=Math.max(3,Math.round(avgN*Math.exp(U.gauss(rnd)*1.1)));const p=U.clamp(.1+U.gauss(rnd)*spread,.005,.6);let k=0;for(let j=0;j<n;j++)if(rnd()<p)k++;return {n,p,k}})};
  function draw(){const K2=Gs.reduce((s,q)=>s+q.k,0),N=Gs.reduce((s,q)=>s+q.n,0),pm=K2/N;const raw=Gs.map(q=>q.k/q.n);const vObs=ST.vari(raw),vNoise=ST.mean(Gs.map(q=>pm*(1-pm)/q.n)),tau2=Math.max(1e-5,vObs-vNoise);const kap=pm*(1-pm)/tau2;
    Gs.forEach(q=>q.post=(q.k+pm*kap)/(q.n+kap));const P=g.plot({x:140,y:30,w:560,h:420,xr:[0,.35],yr:[-.5,G-.5],grid:false});let o=P.svg;const srt=Gs.map((q,i)=>i).sort((a,b)=>Gs[a].n-Gs[b].n);
    o+=`<line x1="${P.sx(pm)}" x2="${P.sx(pm)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--gray);stroke-dasharray:4 4"/>`;
    srt.forEach((gi,r)=>{const q=Gs[gi],y=P.sy(G-1-r);o+=g.T(P.x-8,y+4,'n = '+q.n,{a:'end',cls:'m',size:10})+g.R(P.sx(q.p)-1.5,y-9,3,18,{fill:'var(--red)'})+g.A(P.sx(q.k/q.n),y,P.sx(q.post),y,{c:'green',hs:5,head:Math.abs(q.post-q.k/q.n)>.003})+g.C(P.sx(q.k/q.n),y,5,'blue',{op:.6})+g.C(P.sx(q.post),y,5.5,'green')});
    [0,.1,.2,.3].forEach(v=>o+=g.T(P.sx(v),P.y+P.h+14,pc(v,0),{a:'middle',cls:'m',size:9.5}));o+=g.T(P.x+P.w,P.y-8,'● raw  ● shrunk  | true rate',{a:'end',cls:'b',size:10});
    st.innerHTML=svg(o);const mse=f=>Gs.reduce((s,q)=>s+(f(q)-q.p)**2,0)/G;
    $('#kpi').innerHTML=kpis([['Error, raw rates',(mse(q=>q.k/q.n)*1e4).toFixed(1)+' ×10⁻⁴'],['Error, partial pooling',(mse(q=>q.post)*1e4).toFixed(1)+' ×10⁻⁴'],['Overall rate',pc(pm)],['Prior strength κ',isFinite(kap)?Math.round(kap)+' visitors':'∞']])}
  ctl.innerHTML=`<h3>${icon('scale',16)} Shrinkage</h3><p>Each row is a store with n visitors. Blue: its raw conversion rate. Green: the partially pooled estimate. Red tick: the true rate (which a real analyst wouldn’t know).</p>
    ${slider('G','Number of stores',4,30,1,G)}${slider('avgN','Typical visitors per store',5,500,5,avgN)}${slider('spread','True spread between stores',0,.08,.005,spread,'0 = all stores identical: shrinkage pulls everything to the mean.',v=>pc(v,1))}
    <div class="lab-btns">${btn('gen','dice','New stores')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> press “New stores” several times. Partial pooling almost always has lower error, most dramatically when stores are small.</p>${LL('shrink')}`;
  bindSlider('G',null,v=>{G=v;gen();draw()});bindSlider('avgN',null,v=>{avgN=v;gen();draw()});bindSlider('spread',v=>pc(v,1),v=>{spread=v;gen();draw()});$('#gen').onclick=()=>{gen();draw()};gen();draw();
};

/* ---------------------------------------------------------------- forecasting */
K.LABFN.forecast=function(st,ctl){
  let trend=.3,amp=10,noise=3,meth='snaive',y=[];const N=120,H=24;
  const gen=()=>{let e=0;y=U.range(N).map(t=>{e=.4*e+U.gauss(rnd)*noise;return 50+trend*t+amp*Math.sin(2*Math.PI*t/12)+e})};
  const fc=(hist,h,m)=>{const n=hist.length;if(m==='naive')return U.range(h).map(()=>hist[n-1]);if(m==='mean')return U.range(h).map(()=>ST.mean(hist));const dr=(hist[n-1]-hist[0])/(n-1);
    if(m==='drift')return U.range(h).map(k=>hist[n-1]+dr*(k+1));if(m==='snaive')return U.range(h).map(k=>hist[n-12+(k%12)]);const d=(ST.mean(hist.slice(-12))-ST.mean(hist.slice(-24,-12)))/12;return U.range(h).map(k=>hist[n-12+(k%12)]+d*12*(1+Math.floor(k/12)))};
  const M={naive:'Naive (last value)',mean:'Mean of history',drift:'Drift',snaive:'Seasonal naive',sdrift:'Seasonal + trend'};
  function bt(m){const e=[];for(let o=48;o<=N-12;o+=6){const f=fc(y.slice(0,o),12,m);f.forEach((v,k)=>e.push(Math.abs(v-y[o+k])))}return ST.mean(e)}
  function draw(){const T0=N-H,f=fc(y.slice(0,T0),H,meth);const P=g.plot({x:60,y:30,w:740,h:300,xr:[0,N],yr:[Math.min(...y)-10,Math.max(...y)+15],grid:false,title:'history, forecast (orange) and what happened (grey dashes)'});let o=P.svg;
    const res=[];for(let t=12;t<T0;t++)res.push(y[t]-y[t-12]);const s=ST.sd(res)||1;const up=[],dn=[];f.forEach((v,k)=>{const w=1.96*s*Math.sqrt(1+k/12);up.push([P.sx(T0+k),P.sy(v+w)]);dn.unshift([P.sx(T0+k),P.sy(v-w)])});o+=P.clip(g.poly(up.concat(dn),'orange',.2));
    o+=P.line(y.slice(0,T0).map((v,t)=>[t,v]),'ink',{w:1.8})+P.line(y.slice(T0).map((v,k)=>[T0+k,v]),'gray',{w:1.6,cls:'dash'})+P.clip(P.line(f.map((v,k)=>[T0+k,v]),'orange',{w:2.8}))+`<line x1="${P.sx(T0)}" x2="${P.sx(T0)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--red);stroke-dasharray:4 4"/>`;
    const sc=Object.keys(M).map(k=>[M[k],bt(k)]);o+=g.T(60,370,'Rolling-origin backtest error (MAE, lower is better)',{cls:'b'})+g.hbars(60,380,740,sc,{c:Object.keys(M).map(k=>k===meth?'orange':'gray'),lw:150,rh:15,fmt:v=>v.toFixed(1)});
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Method',M[meth]],['Backtest MAE',bt(meth).toFixed(2)],['Best method',sc.reduce((b,c)=>c[1]<b[1]?c:b)[0]],['Holdout MAE',ST.mean(f.map((v,k)=>Math.abs(v-y[T0+k]))).toFixed(2)]])}
  ctl.innerHTML=`<h3>${icon('clock',16)} Forecasting</h3><p>Build a monthly series from trend, a 12-month season and noise. Pick a forecasting method; the bars score every method on rolling-origin backtests (train on the past, test on the next year, roll forward).</p>
    ${slider('tr','Trend per month',-.5,1,.05,trend)}${slider('amp','Seasonal amplitude',0,25,1,amp)}${slider('nz','Noise',0,10,.5,noise)}
    ${seg('meth',Object.entries(M),meth)}<div class="lab-btns">${btn('gen','dice','New series')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> set the season to 0 and a strong trend: drift wins. Turn the season back up: seasonal methods take over. There is no single best model.</p>${LL('forecast')}`;
  bindSlider('tr',null,v=>{trend=v;gen();draw()});bindSlider('amp',null,v=>{amp=v;gen();draw()});bindSlider('nz',null,v=>{noise=v;gen();draw()});bindSeg('meth',v=>{meth=v;draw()});$('#gen').onclick=()=>{gen();draw()};gen();draw();
};

/* ---------------------------------------------------------------- survival */
K.LABFN.survival=function(st,ctl){
  let mA=8,mB=14,cens=12,n=200,A=[],B=[];
  const sim=m=>U.range(n).map(()=>{const t=ST.expS(rnd,1/m),c=1+rnd()*cens*2;return {t:Math.min(t,c,36),ev:t<=c&&t<=36}});
  const km=d=>{const ts=[...new Set(d.filter(x=>x.ev).map(x=>x.t))].sort((a,b)=>a-b);let S=1;const out=[[0,1]];ts.forEach(t=>{const at=d.filter(x=>x.t>=t).length,e=d.filter(x=>x.t===t&&x.ev).length;S*=1-e/at;out.push([t,S])});return out};
  const med=k=>{const p=k.find(q=>q[1]<=.5);return p?p[0]:null};
  function draw(){const kA=km(A),kB=km(B);const P=g.plot({x:60,y:30,w:740,h:330,xr:[0,36],yr:[0,1],grid:true,nx:6,ny:4,title:'Kaplan–Meier: share still subscribed'});let o=P.svg;
    const step=k=>{const p=[];k.forEach((q,i)=>{if(i)p.push([q[0],k[i-1][1]]);p.push(q)});p.push([36,k[k.length-1][1]]);return p};
    o+=P.line(step(kA),'red',{w:2.6})+P.line(step(kB),'green',{w:2.6})+P.fn(t=>Math.exp(-t/mA),'red',{w:1,cls:'dash'})+P.fn(t=>Math.exp(-t/mB),'green',{w:1,cls:'dash'})+P.line([[0,.5],[36,.5]],'gray',{cls:'dot'});
    [0,6,12,18,24,30,36].forEach(v=>o+=g.T(P.sx(v),P.y+P.h+14,v+' mo',{a:'middle',cls:'m',size:9.5}));
    const ca=A.filter(x=>!x.ev).length;o+=g.T(60,400,`censored (still active): A ${ca}/${n} · B ${B.filter(x=>!x.ev).length}/${n}   ·   dashed = true curves`,{cls:'m'});
    st.innerHTML=svg(o);const naive=ST.mean(A.filter(x=>x.ev).map(x=>x.t));const mdA=med(kA),mdB=med(kB);
    $('#kpi').innerHTML=kpis([['KM median A',mdA?mdA.toFixed(1)+' mo':'> 36'],['True median A',(mA*Math.LN2).toFixed(1)+' mo'],['Naive (churners only)',naive.toFixed(1)+' mo'],['KM median B',mdB?mdB.toFixed(1)+' mo':'> 36']])}
  const regen=()=>{A=sim(mA);B=sim(mB);draw()};
  ctl.innerHTML=`<h3>${icon('timer',16)} Survival curves</h3><p>Two plans with different average lifetimes. Many users are still subscribed when data collection stops (censored). Kaplan–Meier uses them correctly; averaging only the people who churned does not.</p>
    ${slider('mA','Mean lifetime, plan A (red)',2,30,1,mA,'',v=>v+' mo')}${slider('mB','Mean lifetime, plan B (green)',2,30,1,mB,'',v=>v+' mo')}${slider('cens','Typical follow-up time',2,30,1,cens,'Shorter follow-up → more censoring.',v=>v+' mo')}${slider('n','Users per plan',30,800,10,n)}
    <div class="lab-btns">${btn('gen','dice','New sample')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> shorten the follow-up to 3 months. The naive average collapses far below the truth, while the Kaplan–Meier median stays honest (or says “> 36” when it truly can’t tell).</p>${LL('survival')}`;
  ['mA','mB','cens','n'].forEach(k=>bindSlider(k,k==='n'?null:v=>v+' mo',v=>{({mA:()=>mA=v,mB:()=>mB=v,cens:()=>cens=v,n:()=>n=v})[k]();regen()}));$('#gen').onclick=regen;regen();
};

/* ---------------------------------------------------------------- confounding */
K.LABFN.confound=function(st,ctl){
  let conf=1.5,eff=2,out=3,n=800,d=[];
  const gen=()=>{d=U.range(n).map(()=>{const c=U.gauss(rnd),e=U.sigmoid(conf*c),t=rnd()<e?1:0;return {c,e,t,y:10+out*c+eff*t+U.gauss(rnd)*1.5}})};
  function est(){const T=d.filter(p=>p.t),C=d.filter(p=>!p.t);const naive=ST.mean(T.map(p=>p.y))-ST.mean(C.map(p=>p.y));
    let num=0,den=0;for(let b=-3;b<3;b+=.5){const S=d.filter(p=>p.c>=b&&p.c<b+.5),st1=S.filter(p=>p.t),st0=S.filter(p=>!p.t);if(st1.length>1&&st0.length>1){num+=S.length*(ST.mean(st1.map(p=>p.y))-ST.mean(st0.map(p=>p.y)));den+=S.length}}
    let a=0,b=0,c=0,e=0;d.forEach(p=>{const ps=U.clamp(p.e,.01,.99);if(p.t){a+=p.y/ps;b+=1/ps}else{c+=p.y/(1-ps);e+=1/(1-ps)}});return {naive,strat:num/den,ipw:a/b-c/e}}
  function draw(){const E=est();const P=g.plot({x:60,y:30,w:440,h:420,xr:[-3,3],yr:[0,24],grid:false,title:'outcome vs confounder (orange = treated)'});let o=P.svg+P.pts(d.slice(0,400).map(p=>({x:p.c,y:p.y,c:p.t?'orange':'blue',r:3})),3);
    o+=g.bars(560,60,240,330,[E.naive,E.strat,E.ipw,eff].map(v=>Math.max(0,v)),{labels:['naive','stratified','IPW','truth'],c:['red','blue','purple','green'],fmt:v=>v.toFixed(2),max:Math.max(eff,E.naive,E.ipw,1)*1.15});
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Naive difference',E.naive.toFixed(2)],['Stratified',E.strat.toFixed(2)],['Inverse-prob. weighting',E.ipw.toFixed(2)],['True effect',eff.toFixed(2)]])}
  ctl.innerHTML=`<h3>${icon('link',16)} Confounding</h3><p>An engagement score C makes customers both more likely to be treated and more likely to spend. Compare the naive difference with stratifying on C and with inverse-probability weighting.</p>
    ${slider('conf','How strongly C drives treatment',0,4,.1,conf)}${slider('out','How strongly C drives the outcome',0,6,.25,out)}${slider('eff','True treatment effect',-2,5,.25,eff)}
    <div class="lab-btns">${btn('gen','dice','New sample')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> set the true effect to 0. The naive comparison still shows a big “effect”. Then push treatment strength to 4: overlap disappears and even IPW gets noisy.</p>${LL('confound')}`;
  bindSlider('conf',null,v=>{conf=v;gen();draw()});bindSlider('out',null,v=>{out=v;gen();draw()});bindSlider('eff',null,v=>{eff=v;gen();draw()});$('#gen').onclick=()=>{gen();draw()};gen();draw();
};

/* ---------------------------------------------------------------- threshold & imbalance */
K.LABFN.threshold=function(st,ctl){
  let rate=.02,sep=2,th=.5,cFN=100,cFP=2,d=[];
  const gen=()=>{d=U.range(8000).map(()=>{const y=rnd()<rate?1:0;return {y,s:U.sigmoid((y?sep:-sep)/1.2+U.gauss(rnd)*1.3-1.2)}})};
  const at=t=>{let tp=0,fp=0,fn=0,tn=0;d.forEach(p=>{if(p.s>=t){p.y?tp++:fp++}else{p.y?fn++:tn++}});return {tp,fp,fn,tn}};
  function draw(){const A=at(th),P=d.filter(p=>p.y).length;const prec=A.tp/Math.max(1,A.tp+A.fp),rec=A.tp/Math.max(1,P),acc=(A.tp+A.tn)/d.length,cost=A.fn*cFN+A.fp*cFP;
    let best=.5,bc=1e18;for(let t=.01;t<.99;t+=.01){const a=at(t),c=a.fn*cFN+a.fp*cFP;if(c<bc){bc=c;best=t}}
    const H=g.plot({x:60,y:30,w:440,h:200,xr:[0,1],yr:[0,1],grid:false,title:'score distributions (scaled): negatives grey, positives red'});const hn=ST.hist(d.filter(p=>!p.y).map(p=>p.s),0,1,40),hp=ST.hist(d.filter(p=>p.y).map(p=>p.s),0,1,40),mn=Math.max(...hn),mp=Math.max(1,...hp);
    let o=H.svg+ST.bars(g,H,hn.map(v=>v/mn),0,1,'gray',{op:35,sw:.3})+ST.bars(g,H,hp.map(v=>v/mp*.8),0,1,'red',{op:55,sw:.3})+`<line x1="${H.sx(th)}" x2="${H.sx(th)}" y1="${H.y}" y2="${H.y+H.h}" style="stroke:var(--ink);stroke-width:2.5"/>`;
    const R=g.plot({x:560,y:30,w:240,h:200,xr:[0,1],yr:[0,1],grid:false,title:'precision–recall curve'});const pts=[];for(let t=.99;t>=.01;t-=.02){const a=at(t);if(a.tp+a.fp)pts.push([a.tp/Math.max(1,P),a.tp/(a.tp+a.fp)])}o+=R.svg+R.line(pts,'purple',{w:2.2})+g.C(R.sx(rec),R.sy(prec),6,'orange');
    const C=g.plot({x:60,y:280,w:440,h:170,xr:[0,1],yr:[0,1],grid:false,title:'expected cost by threshold (green = best)'});const cs=U.range(50).map(i=>{const t=.01+i*.02,a=at(t);return [t,a.fn*cFN+a.fp*cFP]}),mx=Math.max(...cs.map(c=>c[1]));o+=C.svg+C.line(cs.map(([t,c])=>[t,c/mx]),'red',{w:2.2})+`<line x1="${C.sx(best)}" x2="${C.sx(best)}" y1="${C.y}" y2="${C.y+C.h}" style="stroke:var(--green);stroke-width:2;stroke-dasharray:4 3"/>`+`<line x1="${C.sx(th)}" x2="${C.sx(th)}" y1="${C.y}" y2="${C.y+C.h}" style="stroke:var(--ink);stroke-width:2"/>`;
    [['TP',A.tp,'green'],['FP',A.fp,'orange'],['FN',A.fn,'red'],['TN',A.tn,'gray']].forEach(([l,v,c],i)=>o+=g.box(600+(i%2)*110,320+Math.floor(i/2)*70,100,56,[l,String(v)],c,{fs:12}));
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Accuracy',pc(acc)],['Precision / recall',`${pc(prec,0)} / ${pc(rec,0)}`],['Total cost',cost.toLocaleString('en-US')],['Cost-optimal threshold',best.toFixed(2)]])}
  ctl.innerHTML=`<h3>${icon('filter',16)} Threshold & imbalance</h3><p>8,000 transactions scored by a model. Move the decision threshold and watch the confusion matrix, precision, recall and the business cost.</p>
    ${slider('th','Decision threshold',.01,.99,.01,th)}${slider('rate','Positive (fraud) rate',.002,.3,.002,rate,'',v=>pc(v,1))}${slider('sep','Model quality (separation)',0,4,.1,sep)}
    ${slider('cFN','Cost of a missed fraud',1,500,1,cFN,'',v=>'$'+v)}${slider('cFP','Cost of a false alarm',1,50,1,cFP,'',v=>'$'+v)}
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> set the fraud rate to 0.5% and the threshold to 0.9. Accuracy is about 99.5% while recall is close to zero: the accuracy paradox.</p>${LL('threshold')}`;
  bindSlider('th',null,v=>{th=v;draw()});bindSlider('rate',v=>pc(v,1),v=>{rate=v;gen();draw()});bindSlider('sep',null,v=>{sep=v;gen();draw()});bindSlider('cFN',v=>'$'+v,v=>{cFN=v;draw()});bindSlider('cFP',v=>'$'+v,v=>{cFP=v;draw()});gen();draw();
};

/* ---------------------------------------------------------------- tuning race */
K.LABFN.tune=function(st,ctl){
  let F,budget=20,res={};const mk=()=>{const cx=.15+rnd()*.7,cy=.15+rnd()*.7,cx2=rnd(),cy2=rnd();F=(a,b)=>.85*Math.exp(-((a-cx)**2)/.012-((b-cy)**2)/.4)+.35*Math.exp(-((a-cx2)**2)/.05-((b-cy2)**2)/.05)};
  const run=()=>{const g2=Math.ceil(Math.sqrt(budget));const grid=[];for(let i=0;i<g2;i++)for(let j=0;j<g2;j++)if(grid.length<budget)grid.push([(i+.5)/g2,(j+.5)/g2]);const rand=U.range(budget).map(()=>[rnd(),rnd()]);
    const bo=U.range(Math.min(5,budget)).map(()=>[rnd(),rnd()]);while(bo.length<budget){let best=null,bs=-1;for(let k=0;k<300;k++){const c=[rnd(),rnd()];let w=0,v=0,dmin=9;bo.forEach(o=>{const dd=(c[0]-o[0])**2+(c[1]-o[1])**2;dmin=Math.min(dmin,dd);const kk=Math.exp(-dd/.01);w+=kk;v+=kk*F(o[0],o[1])});const mu=w>1e-9?v/w:0,sd=Math.sqrt(dmin)*1.2;const sc=mu+sd;if(sc>bs){bs=sc;best=c}}bo.push(best)}
    res={Grid:grid,Random:rand,Bayesian:bo}};
  function draw(){let o='';Object.entries(res).forEach(([k,pts],i)=>{const P=g.plot({x:40+i*275,y:40,w:245,h:245,xr:[0,1],yr:[0,1],grid:false,title:k});o+=P.svg+P.clip(P.field((a,b)=>{const v=F(a,b);return v>.7?'green':v>.4?'yellow':v>.15?'orange':null},26,.3));
      let bi=0;pts.forEach((p,j)=>{if(F(...p)>F(...pts[bi]))bi=j});pts.forEach((p,j)=>o+=g.C(P.sx(p[0]),P.sy(p[1]),j===bi?7:4,j===bi?'red':'blue'));o+=g.T(P.x,P.y+P.h+16,'important →',{cls:'m',size:9.5})});
    const C=g.plot({x:40,y:340,w:795,h:110,xr:[1,budget],yr:[0,1],grid:false,title:'best score found so far vs trials'});o+=C.svg;Object.entries(res).forEach(([k,pts],i)=>{let b=0;o+=C.line(pts.map((p,j)=>[j+1,b=Math.max(b,F(...p))]),['gray','blue','purple'][i],{w:2.4})});
    st.innerHTML=svg(o);const best=k=>Math.max(...res[k].map(p=>F(...p)));$('#kpi').innerHTML=kpis([['Grid best',best('Grid').toFixed(3)],['Random best',best('Random').toFixed(3)],['Bayesian best',best('Bayesian').toFixed(3)],['True optimum',(()=>{let m=0;for(let i=0;i<=120;i++)for(let j=0;j<=120;j++)m=Math.max(m,F(i/120,j/120));return m.toFixed(3)})()]])}
  ctl.innerHTML=`<h3>${icon('gear',16)} Tuning race</h3><p>A hidden validation-score landscape over two hyperparameters: the horizontal one matters a lot, the vertical one barely. Three strategies get the same budget of trials.</p>
    ${slider('b','Trial budget',4,64,1,budget)}<div class="lab-btns">${btn('new','dice','New landscape')}${btn('again','repeat','Re-run')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> a budget of 9. The grid tests only 3 values of the important axis and often misses the narrow ridge; random and Bayesian search usually find it.</p>${LL('tune')}`;
  bindSlider('b',null,v=>{budget=v;run();draw()});$('#new').onclick=()=>{mk();run();draw()};$('#again').onclick=()=>{run();draw()};mk();run();draw();
};

/* ---------------------------------------------------------------- MoE router */
K.LABFN.moe=function(st,ctl){
  let E=8,k=2,bal=0,load=[],emb=[],W=[],toks=0,dropped=0,cap=1.25;
  const reset=()=>{W=U.range(E).map(()=>[U.gauss(rnd),U.gauss(rnd),U.gauss(rnd)]);W.forEach((w,i)=>{if(i<2)w[0]+=1.5});load=new Array(E).fill(0);toks=0;dropped=0};
  function step(n){const batch=U.range(n).map(()=>[U.gauss(rnd)+.6,U.gauss(rnd),U.gauss(rnd)]);const bl=new Array(E).fill(0);const capN=Math.ceil(cap*n*k/E);
    batch.forEach(x=>{const logits=W.map((w,i)=>w[0]*x[0]+w[1]*x[1]+w[2]*x[2]-bal*(load[i]/Math.max(1,toks)*E-1)*2);const p=U.softmax(logits);const top=p.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,k);top.forEach(([,i])=>{if(bl[i]<capN){bl[i]++;load[i]++}else dropped++});toks++});draw()}
  function draw(){const tot=load.reduce((a,b)=>a+b,0)||1;const share=load.map(v=>v/tot);let o=g.T(60,40,`share of routed tokens per expert (ideal = ${pc(1/E,1)})`,{cls:'b'})+g.bars(60,60,740,300,share,{labels:U.range(E).map(i=>'E'+(i+1)),c:share.map(v=>v>1.6/E?'red':v<.5/E?'gray':'green'),fmt:v=>pc(v,0),max:Math.max(.3,...share)*1.1});
    o+=`<line x1="60" x2="800" y1="${(360-300*(1/E)/(Math.max(.3,...share)*1.1)).toFixed(1)}" y2="${(360-300*(1/E)/(Math.max(.3,...share)*1.1)).toFixed(1)}" style="stroke:var(--edge);stroke-dasharray:5 4"/>`;
    const cv=Math.sqrt(ST.mean(share.map(v=>(v-1/E)**2)))*E;o+=g.T(60,420,`${toks.toLocaleString('en-US')} tokens · top-${k} of ${E} experts · active share of expert parameters = ${pc(k/E,0)}`,{cls:'m'});
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Imbalance (CV)',cv.toFixed(2)],['Busiest expert',pc(Math.max(...share),0)],['Dropped (over capacity)',toks?pc(dropped/(toks*k),1):'—'],['Active experts / token',`${k} of ${E}`]])}
  ctl.innerHTML=`<h3>${icon('grid',16)} MoE router</h3><p>A learned router scores the experts for each token and sends it to the top-k. Its initial preferences are skewed toward the first experts. Raise the balancing pressure (like the auxiliary load-balancing loss) to spread the load.</p>
    ${slider('E','Experts',2,32,1,E)}${slider('k','Top-k per token',1,4,1,k)}${slider('bal','Load-balancing strength',0,3,.1,bal,'0 = no balancing: watch the router collapse onto favourites.')}${slider('cap','Capacity factor',1,3,.05,cap,'Tokens beyond an expert’s capacity are dropped.')}
    <div class="lab-btns">${btn('s1','play','Route 256 tokens')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> with balancing at 0, many tokens get dropped at capacity 1.0. Turn balancing up to 2 and the drops nearly vanish.</p>${LL('moe')}`;
  bindSlider('E',null,v=>{E=v;k=Math.min(k,E);reset();draw()});bindSlider('k',null,v=>{k=Math.min(v,E);reset();draw()});bindSlider('bal',null,v=>{bal=v});bindSlider('cap',null,v=>{cap=v});
  $('#s1').onclick=()=>step(256);autoBtn('auto',()=>step(128),120);$('#rst').onclick=()=>{reset();draw()};reset();draw();
};

/* ---------------------------------------------------------------- speculative decoding */
K.LABFN.specdec=function(st,ctl){
  let L=4,alpha=.7,ratio=.1,hist=[];
  const step=()=>{let a=0;while(a<L&&rnd()<alpha)a++;hist.push(a);if(hist.length>60)hist.shift()};
  function draw(){let o=g.T(60,40,'each row: one big-model verification pass (green ✓ accepted draft tokens, red ✗ first rejection, blue = bonus/corrected token)',{cls:'m',size:10});
    hist.slice(-12).forEach((a,i)=>{const y=60+i*30;for(let j=0;j<L;j++){const ok=j<a,rej=j===a;o+=g.R(60+j*30,y,26,22,{rx:4,fill:ok?'var(--green-bg)':rej?'var(--red-bg)':'var(--bg)',stroke:ok?'var(--green)':rej?'var(--red)':'var(--line2)'})}o+=g.R(60+L*30,y,26,22,{rx:4,fill:'var(--blue-bg)',stroke:'var(--blue)'})+g.T(70+(L+1)*30,y+16,`→ ${a+1} tokens`,{cls:'m',size:10})});
    const exp=(1-Math.pow(alpha,L+1))/(1-alpha+1e-12),cost=1+L*ratio,sp=exp/cost;
    const P=g.plot({x:520,y:60,w:290,h:300,xr:[0,10],yr:[0,4],grid:false,title:'speed-up vs draft length'});o+=P.svg+P.line([[0,1],[10,1]],'gray',{cls:'dash'})+P.fn(l=>(1-Math.pow(alpha,l+1))/(1-alpha+1e-12)/(1+l*ratio),'green',{w:2.6,from:0})+g.C(P.sx(L),P.sy(Math.min(4,sp)),6,'orange');[0,2,4,6,8,10].forEach(v=>o+=g.T(P.sx(v),P.y+P.h+14,String(v),{a:'middle',cls:'m',size:9.5}));
    st.innerHTML=svg(o);$('#kpi').innerHTML=kpis([['Expected tokens / pass',exp.toFixed(2)],['Observed (recent)',hist.length?ST.mean(hist.map(a=>a+1)).toFixed(2):'—'],['Cost per pass (× decode)',cost.toFixed(2)],['Speed-up',sp.toFixed(2)+'×']])}
  ctl.innerHTML=`<h3>${icon('bolt',16)} Speculative decoding</h3><p>A small draft model guesses L tokens; the big model checks them all in one pass and keeps the agreeing prefix plus one token of its own. The output is identical to normal sampling; only the speed changes.</p>
    ${slider('L','Draft length L',1,10,1,L)}${slider('alpha','Acceptance rate per token',.1,.98,.01,alpha,'How often the draft agrees with the big model.')}${slider('ratio','Draft cost (× big model)',.01,.5,.01,ratio)}
    <div class="lab-btns">${btn('s1','play','1 pass')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div><div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> with acceptance 0.5, long drafts waste work and the best L is small. With 0.9, longer drafts pay off. Expected tokens per pass = (1 − αᴸ⁺¹)/(1 − α).</p>${LL('specdec')}`;
  bindSlider('L',null,v=>{L=v;draw()});bindSlider('alpha',null,v=>{alpha=v;draw()});bindSlider('ratio',null,v=>{ratio=v;draw()});
  $('#s1').onclick=()=>{step();draw()};autoBtn('auto',()=>{step();draw()},200);$('#rst').onclick=()=>{hist=[];draw()};draw();
};
})();
