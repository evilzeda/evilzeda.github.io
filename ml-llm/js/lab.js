/* Beyond Curve Lab: hands-on statistics playgrounds in the spirit of Seeing Theory (seeing-theory.brown.edu).
   #/lab            gallery
   #/lab/coin       chance: flip a coin or roll a die whose odds you drag
   #/lab/dist       distribution explorer
   #/lab/clt        central limit theorem sampler
   #/lab/ci         confidence-interval coverage machine
   #/lab/bayes      Bayesian updating of a conversion rate
   #/lab/pvalue     p-values, power and the winner's curse
   #/lab/perm       permutation (shuffle) test
   #/lab/peeking    peeking vs sequential boundaries
   #/lab/bandit     bandit arena: A/B split vs ε-greedy vs UCB vs Thompson
   #/lab/switchback marketplace interference: user-level A/B vs switchback */
(function(){'use strict';
const g=ML.g,U=ML.U,ST=ML.ST,icon=ML.icon,esc=ML.esc;
const $=(s,r=document)=>r.querySelector(s);
let timer=null,cleanup=[];
ML.labStop=()=>{if(timer){clearInterval(timer);timer=null}cleanup.forEach(f=>f());cleanup=[]};
const every=(ms,fn)=>{if(timer)clearInterval(timer);timer=setInterval(fn,ms)};
const stopT=()=>{if(timer){clearInterval(timer);timer=null}};
const pc=(v,d=1)=>(v*100).toFixed(d)+'%';
let RS=(Date.now()%100000)+1;const rnd=U.rng(RS);

const LABS={
  coin:['coin','Chance','flip a coin or roll a die whose odds you drag','Probability'],
  dist:['bell','Distributions','drag the parameters of 7 classic distributions','Probability'],
  clt:['layers','CLT sampler','sample from any population and watch the means turn normal','Probability'],
  ci:['scale','Coverage machine','draw 100 confidence intervals and count the misses','Probability'],
  bayes:['target','Bayes updater','turn a prior into a posterior one visitor at a time','Probability'],
  pvalue:['chart','p-value machine','run thousands of A/B tests: false positives, power, winner’s curse','Testing'],
  perm:['repeat','Shuffle test','build a permutation test by shuffling labels','Testing'],
  peeking:['eye','Peeking simulator','see how daily peeking breaks p-values, and how boundaries fix it','Experiments'],
  bandit:['dice','Bandit arena','race A/B, ε-greedy, UCB and Thompson sampling','Experiments'],
  switchback:['split','Switchback simulator','marketplace interference: user A/B vs switchback','Experiments']
};
ML.LABS=LABS;
const LABFN={};ML.LABFN=LABFN;
const LESSON_OF={coin:'chance-expectation',dist:'distributions',clt:'central-limit',ci:'confidence-intervals',bayes:'bayesian-inference',pvalue:'hypothesis-testing',perm:'permutation-tests',peeking:'sequential-testing',bandit:'bandits',switchback:'switchback'};ML.LESSON_OF=LESSON_OF;
const svg=inner=>`<svg viewBox="0 0 ${g.VW} ${g.VH}" preserveAspectRatio="xMidYMid meet"><defs><pattern id="dotl" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" style="fill:var(--grid)"/></pattern></defs><rect x="0" y="0" width="${g.VW}" height="${g.VH}" fill="url(#dotl)"/><g class="sx">${inner}</g></svg>`;
const slider=(id,label,min,max,step,val,help,fmt)=>`<div class="sl"><label for="${id}">${esc(label)}<b id="${id}V">${fmt?fmt(val):val}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">${help?`<small>${help}</small>`:''}</div>`;
const seg=(id,opts,val)=>`<div class="seg" id="${id}">${opts.map(([v,l])=>`<button data-v="${v}" class="${v==val?'on':''}">${esc(l)}</button>`).join('')}</div>`;
const bindSlider=(id,fmt,fn)=>{const el=$('#'+id);el.oninput=()=>{const v=+el.value;$('#'+id+'V').textContent=fmt?fmt(v):v;fn(v)}};
const bindSeg=(id,fn)=>{const el=$('#'+id);el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fn(b.dataset.v)}};
const kpis=(rows)=>rows.map(([l,v])=>`<div><small>${esc(l)}</small><b>${v}</b></div>`).join('');
const btn=(id,ic,l)=>`<button class="btn" id="${id}">${icon(ic,13)}${esc(l)}</button>`;
const lessonLink=id=>{const L=ML.LESSONS[LESSON_OF[id]];return L?`<p>Lesson: <a href="#/${L.id}/1" style="text-decoration:underline">${esc(L.title)}</a></p>`:''};
/* map a pointer event to scene coordinates */
const svgPt=(st,e)=>{const s=st.querySelector('svg');if(!s)return null;const p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=s.getScreenCTM();if(!m)return null;const q=p.matrixTransform(m.inverse());return [q.x,q.y]};

ML.labKit={svg,slider,seg,bindSlider,bindSeg,kpis,btn,svgPt,every,stopT,pc,rnd,$,LABS,LESSON_OF,LABFN,lessonLink};
Object.assign(LABFN,{coin:coinLab,dist:distLab,clt:cltLab,ci:ciLab,bayes:bayesLab,pvalue:pvalLab,perm:permLab,peeking:peekLab,bandit:banditLab,switchback:switchLab});
ML.lab=function(el,tab){
  ML.labStop();
  const groups=['Probability','Testing','Experiments','Models & causality','Machine learning','LLMs'];
  const tabs=`<div class="lab-tabs">${groups.map(gr=>`<span class="grp">${gr.toUpperCase()}</span>`+Object.entries(LABS).filter(([,v])=>v[3]===gr).map(([id,[ic,l]])=>`<a href="#/lab/${id}" class="${id===tab?'on':''}">${icon(ic,14)}${esc(l)}</a>`).join('')).join('')}</div>`;
  if(!LABS[tab]){
    el.innerHTML=`<section class="card lhead"><div class="crumbs">Lab <span>/</span> hands-on statistics</div><h1>The Stats Lab</h1>
      <p class="sub">Seeing is believing. Flip coins, drag distributions, draw samples, run thousands of experiments and race bandits. Every playground is a live simulation in your browser, inspired by Brown University’s <a href="https://seeing-theory.brown.edu/" target="_blank" rel="noopener" style="text-decoration:underline">Seeing Theory</a>, and each one pairs with a lesson.</p></section>
      ${groups.map(gr=>`<section class="card cheat"><h3>${gr}</h3><div class="lab-home">${Object.entries(LABS).filter(([,v])=>v[3]===gr).map(([id,[ic,l,d]])=>`<a href="#/lab/${id}"><span class="lh-i" style="background:var(--${({Probability:'blue',Testing:'orange',Experiments:'green','Models & causality':'yellow','Machine learning':'purple',LLMs:'pink'})[gr]}-bg)">${icon(ic,20)}</span><b>${esc(l)}</b><small>${esc(d)}</small><em>${gr.toUpperCase()}</em></a>`).join('')}</div></section>`).join('')}`;
    return;
  }
  el.innerHTML=`<section class="card lhead"><div class="crumbs"><a href="#/lab">Lab</a> <span>/</span> ${LABS[tab][3]}</div><h1>${esc(LABS[tab][1])}</h1><p class="sub">${esc(LABS[tab][2][0].toUpperCase()+LABS[tab][2].slice(1))}.</p>${tabs}</section>
    <div class="lab-grid"><section class="card lab-stage" id="labStage"></section><section class="card lab-ctl" id="labCtl"></section></div>`;
  (LABFN[tab])($('#labStage'),$('#labCtl'));
};

/* ================================================================== coin / die */
function coinLab(st,ctl){
  let mode='coin',w=[.5,.5],res=[],drag=null;
  const labels=()=>mode==='coin'?['H','T']:['1','2','3','4','5','6'];
  const val=i=>mode==='coin'?(i===0?1:0):i+1;
  const EV=()=>w.reduce((s,p,i)=>s+p*val(i),0);
  const B={x:60,y:60,w:420,h:220};
  function flip(n){for(let k=0;k<n;k++){let u=rnd(),i=0;while(i<w.length-1&&u>w[i]){u-=w[i];i++}res.push(i)}if(res.length>5000)res=res.slice(-5000);draw()}
  function draw(){
    const K=w.length,cnt=new Array(K).fill(0);res.forEach(i=>cnt[i]++);const n=res.length;const bw=B.w/K;let o='';
    o+=g.T(B.x,B.y-30,'Drag the dashed handles to set the true probabilities',{cls:'m'});
    o+=`<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="6" style="fill:var(--bg);stroke:var(--edge);stroke-width:1.5"/>`;
    [.25,.5,.75,1].forEach(v=>o+=`<line x1="${B.x}" x2="${B.x+B.w}" y1="${B.y+B.h-v*B.h}" y2="${B.y+B.h-v*B.h}" style="stroke:var(--grid)"/>`+g.T(B.x-6,B.y+B.h-v*B.h+3,v.toFixed(2),{a:'end',cls:'m',size:9.5}));
    w.forEach((p,i)=>{const x=B.x+i*bw;const f=n?cnt[i]/n:0;
      o+=g.R(x+bw*.18,B.y+B.h-f*B.h,bw*.64,f*B.h,{rx:3,fill:'color-mix(in srgb,var(--blue) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.2});
      o+=`<g class="drag" data-i="${i}"><rect x="${x+bw*.08}" y="${B.y+B.h-p*B.h-9}" width="${bw*.84}" height="18" style="fill:transparent"/><line x1="${x+bw*.1}" x2="${x+bw*.9}" y1="${B.y+B.h-p*B.h}" y2="${B.y+B.h-p*B.h}" style="stroke:var(--red);stroke-width:3;stroke-dasharray:6 4"/><circle cx="${x+bw/2}" cy="${B.y+B.h-p*B.h}" r="7" style="fill:var(--red-bg);stroke:var(--red);stroke-width:2"/></g>`;
      o+=g.T(x+bw/2,B.y+B.h+16,labels()[i],{a:'middle',cls:'b'})+g.T(x+bw/2,B.y+B.h+30,`${(p*100).toFixed(0)}% / ${n?(cnt[i]/n*100).toFixed(K>2?0:1)+'%':'—'}`,{a:'middle',cls:'m',size:9});});
    o+=g.T(B.x+B.w,B.y-10,'— true   ▮ observed',{a:'end',cls:'b',size:10});
    const last=res[res.length-1];
    o+=`<circle cx="680" cy="150" r="70" style="fill:var(--${last==null?'gray':mode==='coin'?(last===0?'yellow':'blue'):'purple'}-bg);stroke:var(--edge);stroke-width:2.5"/>`+g.T(680,166,last==null?'?':labels()[last],{a:'middle',cls:'h',size:44});
    o+=g.T(680,245,`${n} ${mode==='coin'?'flips':'rolls'}`,{a:'middle',cls:'b'});
    const P=g.plot({x:60,y:340,w:760,h:110,xr:[0,Math.max(10,n)],yr:mode==='coin'?[0,1]:[1,6],grid:false,title:mode==='coin'?'running share of heads':'running average of the rolls'});o+=P.svg;
    const truth=mode==='coin'?w[0]:EV();o+=P.line([[0,truth],[Math.max(10,n),truth]],'red',{cls:'dash'});
    if(n>1){let s=0;const step=Math.max(1,Math.floor(n/400));const pts=[];res.forEach((i,k)=>{s+=val(i);if(k%step===0||k===n-1)pts.push([k+1,s/(k+1)])});o+=P.clip(P.line(pts,'blue',{w:2.2}))}
    o+=g.T(P.x+P.w,P.y-8,`truth ${truth.toFixed(3)}  ·  so far ${n?(res.reduce((s,i)=>s+val(i),0)/n).toFixed(3):'—'}`,{a:'end',cls:'b'});
    st.innerHTML=svg(o)+`<span class="hint">drag the red handles</span>`;
    $('#kpi').innerHTML=kpis([['Expected value',EV().toFixed(3)],['Sample mean',n?(res.reduce((s,i)=>s+val(i),0)/n).toFixed(3):'—'],['Error |x̄ − E[X]|',n?Math.abs(res.reduce((s,i)=>s+val(i),0)/n-EV()).toFixed(3):'—'],['Typical error σ/√n',n?(Math.sqrt(w.reduce((s,p,i)=>s+p*(val(i)-EV())**2,0)/n)).toFixed(3):'—']]);
  }
  function setW(i,p){p=U.clamp(p,0,1);const K=w.length;if(K===2){w=i===0?[p,1-p]:[1-p,p];return}const rest=w.reduce((s,v,j)=>j===i?s:s+v,0);w=w.map((v,j)=>j===i?p:rest>0?v/rest*(1-p):(1-p)/(K-1))}
  const down=e=>{const t=e.target.closest('.drag');if(!t)return;drag=+t.dataset.i;st.setPointerCapture&&st.setPointerCapture(e.pointerId);e.preventDefault()};
  const move=e=>{if(drag==null)return;const q=svgPt(st,e);if(!q)return;setW(drag,(B.y+B.h-q[1])/B.h);draw()};
  const up=()=>{drag=null};
  st.addEventListener('pointerdown',down);st.addEventListener('pointermove',move);st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  ctl.innerHTML=`<h3>${icon('coin',16)} Chance</h3><p>Set the true odds by dragging, then flip or roll. Watch the observed bars approach the true ones and the running average settle on the expected value: the <b>law of large numbers</b>.</p>
    ${seg('mode',[['coin','Coin'],['die','Die']],'coin')}
    <div class="lab-btns">${btn('f1','play','×1')}${btn('f10','play','×10')}${btn('f100','play','×100')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div>
    <div class="lab-btns"><button class="btn" id="fair">Make it fair</button></div>
    <div class="lab-kpis" id="kpi"></div>
    <p><b>Try:</b> load the die so that 6 comes up 50% of the time. The expected value jumps to 4.5. How many rolls before the running average is within 0.1 of it?</p>${lessonLink('coin')}`;
  bindSeg('mode',v=>{mode=v;w=v==='coin'?[.5,.5]:new Array(6).fill(1/6);res=[];draw()});
  $('#f1').onclick=()=>flip(1);$('#f10').onclick=()=>flip(10);$('#f100').onclick=()=>flip(100);
  $('#auto').onclick=()=>{if(timer){stopT();$('#auto').classList.remove('on')}else{$('#auto').classList.add('on');every(60,()=>flip(3))}};
  $('#rst').onclick=()=>{res=[];draw()};$('#fair').onclick=()=>{w=new Array(w.length).fill(1/w.length);draw()};
  draw();
}

/* ================================================================== distribution explorer */
function distLab(st,ctl){
  const F={
    binom:{n:'Binomial',disc:1,ps:[['n','trials n',1,60,1,20],['p','success prob p',.01,.99,.01,.3]],pmf:(k,a)=>ST.binom(k,a.n,a.p),rng:a=>[0,a.n],mv:a=>[a.n*a.p,a.n*a.p*(1-a.p)],smp:a=>{let c=0;for(let i=0;i<a.n;i++)if(rnd()<a.p)c++;return c},use:'# of conversions among n visitors'},
    pois:{n:'Poisson',disc:1,ps:[['l','rate λ',.2,25,.1,4]],pmf:(k,a)=>ST.pois(k,a.l),rng:a=>[0,Math.ceil(a.l+5*Math.sqrt(a.l)+3)],mv:a=>[a.l,a.l],smp:a=>{const L=Math.exp(-a.l);let k=0,p=1;do{k++;p*=rnd()}while(p>L);return k-1},use:'events per window: tickets/hour, errors/day'},
    norm:{n:'Normal',ps:[['m','mean μ',-5,5,.1,0],['s','sd σ',.2,4,.1,1]],pdf:(x,a)=>ST.npdf(x,a.m,a.s),cdf:(x,a)=>ST.Phi((x-a.m)/a.s),rng:a=>[-10,10],mv:a=>[a.m,a.s*a.s],smp:a=>a.m+U.gauss(rnd)*a.s,use:'averages and sums (CLT), measurement noise'},
    expo:{n:'Exponential',ps:[['l','rate λ',.1,3,.05,1]],pdf:(x,a)=>x<0?0:a.l*Math.exp(-a.l*x),cdf:(x,a)=>x<0?0:1-Math.exp(-a.l*x),rng:a=>[0,Math.max(4,6/a.l)],mv:a=>[1/a.l,1/a.l/a.l],smp:a=>ST.expS(rnd,a.l),use:'waiting time until the next event'},
    unif:{n:'Uniform',ps:[['a','min a',-5,4,.1,0],['b','max b',-4,5,.1,1]],pdf:(x,a)=>x>=a.a&&x<=a.b?1/(a.b-a.a):0,cdf:(x,a)=>U.clamp((x-a.a)/(a.b-a.a),0,1),rng:a=>[-6,6],mv:a=>[(a.a+a.b)/2,(a.b-a.a)**2/12],smp:a=>a.a+rnd()*(a.b-a.a),use:'"any value equally likely": random numbers'},
    beta:{n:'Beta',ps:[['a','α',.3,40,.1,2],['b','β',.3,40,.1,8]],pdf:(x,a)=>ST.betapdf(x,a.a,a.b),cdf:(x,a)=>ST.ibeta(x,a.a,a.b),rng:a=>[0,1],mv:a=>[a.a/(a.a+a.b),a.a*a.b/((a.a+a.b)**2*(a.a+a.b+1))],smp:a=>ST.betaS(rnd,a.a,a.b),use:'belief about a rate (Bayes, Thompson)'},
    lnorm:{n:'Log-normal',ps:[['m','log-mean μ',-1,3,.05,1],['s','log-sd σ',.1,1.5,.05,.6]],pdf:(x,a)=>x<=0?0:Math.exp(-((Math.log(x)-a.m)**2)/(2*a.s*a.s))/(x*a.s*Math.sqrt(2*Math.PI)),cdf:(x,a)=>x<=0?0:ST.Phi((Math.log(x)-a.m)/a.s),rng:a=>[0,Math.exp(a.m+2.6*a.s)],mv:a=>[Math.exp(a.m+a.s*a.s/2),(Math.exp(a.s*a.s)-1)*Math.exp(2*a.m+a.s*a.s)],smp:a=>Math.exp(a.m+U.gauss(rnd)*a.s),use:'money, durations, latency (right-skewed)'}
  };
  let fam='binom',A={},samples=[];
  const init=()=>{A={};F[fam].ps.forEach(p=>A[p[0]]=p[5]);samples=[]};
  function draw(){const D=F[fam];let [lo,hi]=D.rng(A);if(fam==='unif'&&A.b<=A.a){A.b=A.a+.1}
    let o='';const [mu,vr]=D.mv(A);
    if(D.disc){const ks=U.range(hi-lo+1).map(i=>lo+i),pm=ks.map(k=>D.pmf(k,A)),mx=Math.max(...pm)*1.15;const P=g.plot({x:60,y:40,w:740,h:280,xr:[lo-.5,hi+.5],yr:[0,mx],grid:false,title:'probability mass P(X = k)'});o+=P.svg;
      const sc=samples.length?ST.hist(samples,lo-.5,hi+.5,hi-lo+1).map(c=>c/samples.length):null;
      ks.forEach((k,i)=>{const bw=Math.min(28,(P.sx(1)-P.sx(0))*.8);o+=g.R(P.sx(k)-bw/2,P.sy(pm[i]),bw,P.sy(0)-P.sy(pm[i]),{rx:2,fill:'color-mix(in srgb,var(--blue) 50%,var(--mixbase))',stroke:'var(--edge)',sw:1});if(sc&&sc[i])o+=g.C(P.sx(k),P.sy(Math.min(mx,sc[i])),4,'orange')});
      const step=Math.ceil(ks.length/16);ks.forEach((k,i)=>{if(i%step===0)o+=g.T(P.sx(k),P.y+P.h+14,String(k),{a:'middle',cls:'m',size:9.5})});
      o+=`<line x1="${P.sx(mu)}" x2="${P.sx(mu)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--red);stroke-width:2;stroke-dasharray:5 4"/>`+g.pill(P.sx(mu),P.y+14,'mean '+mu.toFixed(2),'red',{fs:10});
      let c=0;const Q=g.plot({x:60,y:370,w:740,h:80,xr:[lo-.5,hi+.5],yr:[0,1],grid:false,title:'CDF  P(X ≤ k)'});o+=Q.svg+Q.line(pm.flatMap((v,i)=>{const a=c;c+=v;return [[ks[i]-.5,a],[ks[i]-.5,c],[ks[i]+.5,c]]}),'blue',{w:2});}
    else{const N=200,xs=U.range(N+1).map(i=>lo+(hi-lo)*i/N),ys=xs.map(x=>D.pdf(x,A)),mx=Math.min(Math.max(...ys.filter(isFinite))*1.15,fam==='beta'?30:50)||1;const P=g.plot({x:60,y:40,w:740,h:280,xr:[lo,hi],yr:[0,mx],grid:false,title:'probability density f(x): area = probability'});o+=P.svg;
      if(samples.length){const nb=40,c=ST.hist(samples,lo,hi,nb),bw=(hi-lo)/nb;o+=ST.bars(g,P,c.map(v=>v/samples.length/bw),lo,hi,'orange',{op:35,sw:.5})}
      o+=ST.area(g,P,x=>D.pdf(x,A),lo,hi,'blue',.15)+P.clip(P.line(xs.map((x,i)=>[x,Math.min(ys[i],mx)]),'blue',{w:2.6}));
      o+=ST.xt(g,P,U.range(5).map(i=>lo+(hi-lo)*i/4),v=>+v.toFixed(2));
      if(mu>=lo&&mu<=hi)o+=`<line x1="${P.sx(mu)}" x2="${P.sx(mu)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--red);stroke-width:2;stroke-dasharray:5 4"/>`+g.pill(P.sx(mu),P.y+14,'mean '+mu.toFixed(2),'red',{fs:10});
      const Q=g.plot({x:60,y:370,w:740,h:80,xr:[lo,hi],yr:[0,1],grid:false,title:'CDF  P(X ≤ x)'});o+=Q.svg+Q.line(xs.map(x=>[x,D.cdf(x,A)]),'blue',{w:2});}
    if(samples.length)o+=g.T(800,30,`● / ▮ ${samples.length} random draws`,{a:'end',c:'orange',cls:'b',size:10});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=kpis([['Mean',mu.toFixed(3)],['SD',Math.sqrt(vr).toFixed(3)],['Sample mean',samples.length?ST.mean(samples).toFixed(3):'—'],['Sample SD',samples.length>1?ST.sd(samples).toFixed(3):'—']]);
    $('#use').innerHTML=`<b>Used for:</b> ${esc(D.use)}`;}
  function controls(){const D=F[fam];$('#params').innerHTML=D.ps.map(([k,l,a,b,s,v])=>slider('p_'+k,l,a,b,s,A[k],'',x=>+(+x).toFixed(2))).join('');D.ps.forEach(([k])=>bindSlider('p_'+k,x=>+x.toFixed(2),v=>{A[k]=v;samples=[];draw()}))}
  ctl.innerHTML=`<h3>${icon('bell',16)} Distribution explorer</h3><p>Pick a family and drag its parameters. Draw random samples to see how real data scatter around the theoretical shape.</p>
    ${seg('fam',Object.entries(F).map(([k,v])=>[k,v.n]),'binom')}<div id="params" style="display:flex;flex-direction:column;gap:12px"></div>
    <div class="lab-btns">${btn('s100','dice','Draw 100')}${btn('s1k','dice','Draw 1,000')}${btn('sclr','x','Clear')}</div>
    <div class="lab-kpis" id="kpi"></div><p id="use"></p>
    <p><b>Try:</b> Binomial with n = 60, p = 0.05, then Poisson with λ = 3. Almost the same shape: Poisson is the limit of rare events.</p>${lessonLink('dist')}`;
  bindSeg('fam',v=>{fam=v;init();controls();draw()});
  const add=n=>{const D=F[fam];for(let i=0;i<n;i++)samples.push(D.smp(A));if(samples.length>20000)samples=samples.slice(-20000);draw()};
  $('#s100').onclick=()=>add(100);$('#s1k').onclick=()=>add(1000);$('#sclr').onclick=()=>{samples=[];draw()};
  init();controls();draw();
}

/* ================================================================== CLT sampler */
function cltLab(st,ctl){
  const POPS={
    unif:['Uniform',()=>rnd()*10,x=>x>=0&&x<=10?.1:0],
    expo:['Skewed (exponential)',()=>Math.min(10,ST.expS(rnd,.5)),x=>x<0?0:.5*Math.exp(-.5*x)],
    bimod:['Bimodal',()=>U.clamp(rnd()<.5?2.5+U.gauss(rnd)*.8:7.5+U.gauss(rnd)*.8,0,10),x=>.5*ST.npdf(x,2.5,.8)+.5*ST.npdf(x,7.5,.8)],
    ushape:['U-shaped',()=>10*ST.betaS(rnd,.5,.5),x=>x<=0||x>=10?0:ST.betapdf(x/10,.5,.5)/10],
    dice:['Die rolls (1–6)',()=>1+Math.floor(rnd()*6),null]
  };
  let pop='expo',n=5,means=[],sample=[],showN=true;
  let mu,sig;const stats=()=>{const a=U.range(20000).map(()=>POPS[pop][1]());mu=ST.mean(a);sig=ST.sd(a)};
  function drawOne(){sample=U.range(n).map(()=>POPS[pop][1]());means.push(ST.mean(sample))}
  function draw(){let o='';
    const P=g.plot({x:60,y:30,w:740,h:110,xr:[0,10],yr:[0,pop==='dice'?.25:pop==='ushape'?.4:pop==='expo'?.55:.28],grid:false,title:`population: ${POPS[pop][0]}  (μ = ${mu.toFixed(2)}, σ = ${sig.toFixed(2)})`});o+=P.svg;
    if(pop==='dice')U.range(6).forEach(i=>o+=g.R(P.sx(i+1)-10,P.sy(1/6),20,P.sy(0)-P.sy(1/6),{rx:2,fill:'color-mix(in srgb,var(--gray) 50%,var(--mixbase))',stroke:'var(--edge)',sw:1}));
    else o+=ST.area(g,P,POPS[pop][2],0,10,'gray',.25)+P.clip(P.fn(x=>Math.min(POPS[pop][2](x),P.yr[1]),'gray',{w:2,n:300}));
    o+=ST.xt(g,P,[0,2,4,6,8,10]);
    const S=g.plot({x:60,y:185,w:740,h:50,xr:[0,10],yr:[0,1],grid:false,title:`latest sample (n = ${n})`});o+=S.svg;
    sample.slice(0,200).forEach((v,i)=>o+=g.C(S.sx(v),S.y+10+(i%4)*10,4,'blue'));
    if(sample.length){const m=ST.mean(sample);o+=`<line x1="${S.sx(m)}" x2="${S.sx(m)}" y1="${S.y-4}" y2="${S.y+S.h+4}" style="stroke:var(--orange);stroke-width:3"/>`+g.A(S.sx(m),S.y+S.h+4,S.sx(m),288,{c:'orange'})}
    const lo=0,hi=10,nb=60,c=ST.hist(means,lo,hi,nb),mx=Math.max(5,...c)*1.15;const H=g.plot({x:60,y:300,w:740,h:150,xr:[lo,hi],yr:[0,mx],grid:false,title:`sample means (${means.length})`});o+=H.svg+ST.bars(g,H,c,lo,hi,'orange',{sw:.5});
    if(showN&&means.length>=20){const se=sig/Math.sqrt(n),bw=(hi-lo)/nb;o+=H.clip(H.fn(x=>ST.npdf(x,mu,se)*means.length*bw,'red',{w:2.4,n:400}))}
    o+=ST.xt(g,H,[0,2,4,6,8,10]);
    st.innerHTML=svg(o);
    const se=sig/Math.sqrt(n);$('#kpi').innerHTML=kpis([['Mean of the means',means.length?ST.mean(means).toFixed(3):'—'],['Population μ',mu.toFixed(3)],['SD of the means',means.length>1?ST.sd(means).toFixed(3):'—'],['Theory σ/√n',se.toFixed(3)]]);}
  ctl.innerHTML=`<h3>${icon('layers',16)} Central limit theorem</h3><p>Pick a population, choose a sample size n, and draw samples. Each sample’s mean (orange) drops into the histogram below. Whatever the population looks like, the means pile up into a bell.</p>
    ${seg('pop',Object.entries(POPS).map(([k,v])=>[k,v[0]]),pop)}
    ${slider('n','Sample size n',1,60,1,n,'Larger n → narrower, more normal sampling distribution.')}
    <div class="lab-btns">${btn('d1','play','1 sample')}${btn('d100','play','100')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div>
    <label style="display:flex;gap:8px;align-items:center;font-size:12px;font-weight:600"><input type="checkbox" id="shn" checked> Show the CLT’s normal curve</label>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> the U-shaped population with n = 1, 2 and then 10. With n = 2 the means are already roughly tent-shaped.</p>${lessonLink('clt')}`;
  bindSeg('pop',v=>{pop=v;means=[];sample=[];stats();draw()});
  bindSlider('n',null,v=>{n=v;means=[];sample=[];draw()});
  $('#d1').onclick=()=>{drawOne();draw()};$('#d100').onclick=()=>{for(let i=0;i<100;i++)drawOne();draw()};
  $('#auto').onclick=()=>{if(timer){stopT();$('#auto').classList.remove('on')}else{$('#auto').classList.add('on');every(70,()=>{drawOne();drawOne();draw()})}};
  $('#rst').onclick=()=>{means=[];sample=[];draw()};$('#shn').onchange=e=>{showN=e.target.checked;draw()};
  stats();draw();
}

/* ================================================================== CI coverage */
function ciLab(st,ctl){
  let n=20,conf=95,useT=true,ivs=[],tot=0,hit=0;const mu=50,sig=12;
  function one(){const a=U.range(n).map(()=>mu+U.gauss(rnd)*sig);const m=ST.mean(a),s=ST.sd(a);const q=useT?tinv(1-(1-conf/100)/2,n-1):ST.zinv(1-(1-conf/100)/2);const h=q*s/Math.sqrt(n);const ok=m-h<=mu&&mu<=m+h;ivs.push({m,lo:m-h,hi:m+h,ok});if(ivs.length>100)ivs.shift();tot++;if(ok)hit++}
  function draw(){let o='';const P=g.plot({x:60,y:30,w:740,h:420,xr:[30,70],yr:[0,101],grid:false,xl:'each line is one experiment’s interval for μ'});o+=P.svg;
    o+=`<line x1="${P.sx(mu)}" x2="${P.sx(mu)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--green);stroke-width:2.5"/>`+g.pill(P.sx(mu),P.y+12,'true μ = 50','green',{fs:10});
    ivs.forEach((v,i)=>{const y=P.sy(100-i);o+=`<line x1="${P.sx(Math.max(30,v.lo)).toFixed(1)}" x2="${P.sx(Math.min(70,v.hi)).toFixed(1)}" y1="${y}" y2="${y}" style="stroke:var(--${v.ok?'blue':'red'});stroke-width:${v.ok?1.8:3}"/>`+g.C(P.sx(U.clamp(v.m,30,70)),y,1.8,v.ok?'blue':'red')});
    o+=ST.xt(g,P,[30,40,50,60,70]);st.innerHTML=svg(o);
    const shown=ivs.filter(v=>v.ok).length;$('#kpi').innerHTML=kpis([['Shown: contain μ',ivs.length?`${shown} / ${ivs.length}`:'—'],['All time coverage',tot?pc(hit/tot):'—'],['Target',conf+'%'],['Typical half-width',(ST.zinv(1-(1-conf/100)/2)*sig/Math.sqrt(n)).toFixed(2)]]);}
  ctl.innerHTML=`<h3>${icon('scale',16)} Coverage machine</h3><p>Each click runs an experiment: draw n values from a population with mean 50 and builds a confidence interval. Blue intervals catch the true mean, red ones miss. In the long run the share of hits matches the confidence level.</p>
    ${slider('n','Sample size n',3,200,1,n,'Bigger n → narrower intervals, same coverage.')}
    ${slider('conf','Confidence level',50,99,1,conf,'',v=>v+'%')}
    <label style="display:flex;gap:8px;align-items:center;font-size:12px;font-weight:600"><input type="checkbox" id="uset" checked> Use t (not z) for the multiplier</label>
    <div class="lab-btns">${btn('d1','play','1')}${btn('d20','play','20')}${btn('auto','repeat','Auto')}${btn('rst','x','Reset')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> set n = 4 and untick “use t”. A “95%” z-interval now covers only about 86% of the time: with tiny samples, estimating σ adds uncertainty that only the t multiplier accounts for.</p>${lessonLink('ci')}`;
  const reset=()=>{ivs=[];tot=0;hit=0;draw()};
  bindSlider('n',null,v=>{n=v;reset()});bindSlider('conf',v=>v+'%',v=>{conf=v;reset()});$('#uset').onchange=e=>{useT=e.target.checked;reset()};
  $('#d1').onclick=()=>{one();draw()};$('#d20').onclick=()=>{for(let i=0;i<20;i++)one();draw()};
  $('#auto').onclick=()=>{if(timer){stopT();$('#auto').classList.remove('on')}else{$('#auto').classList.add('on');every(90,()=>{one();draw()})}};
  $('#rst').onclick=reset;draw();
}
function tinv(p,df){let lo=-50,hi=50;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(ST.tcdf(m,df)<p)lo=m;else hi=m}return (lo+hi)/2}

/* ================================================================== Bayes updater */
function bayesLab(st,ctl){
  let a0=2,b0=8,k=0,nn=0,truth=.12,showT=false;const hist=[];
  function draw(){let o='';const a=a0+k,b=b0+nn-k;const xs=U.range(301).map(i=>i/300);const pr=x=>ST.betapdf(x,a0,b0),po=x=>ST.betapdf(x,a,b);
    const mx=Math.min(80,Math.max(...xs.slice(1,-1).map(po),...xs.slice(1,-1).map(pr))*1.12);const P=g.plot({x:60,y:40,w:740,h:330,xr:[0,1],yr:[0,mx],grid:false,xl:'conversion rate θ'});o+=P.svg;
    const lo=binv(.025,a,b),hi=binv(.975,a,b);o+=ST.area(g,P,po,lo,hi,'green',.28)+P.clip(P.fn(pr,'blue',{w:2,cls:'dash',n:300,from:.001,to:.999}));
    if(nn>0){const lk=x=>ST.betapdf(x,k+1,nn-k+1);const lm=Math.max(...xs.slice(1,-1).map(lk));o+=P.clip(P.fn(x=>lk(x)/lm*mx*.9,'orange',{w:1.6,cls:'dot',n:300,from:.001,to:.999}))}
    o+=P.clip(P.fn(po,'green',{w:3,n:400,from:.001,to:.999}));
    if(showT)o+=`<line x1="${P.sx(truth)}" x2="${P.sx(truth)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--red);stroke-width:2"/>`+g.pill(P.sx(truth),P.y+14,'truth '+pc(truth,0),'red',{fs:10});
    o+=ST.xt(g,P,[0,.2,.4,.6,.8,1],v=>pc(v,0));
    o+=g.C(80,405,5,'blue')+g.T(92,409,'prior Beta('+a0+', '+b0+')',{cls:'b',c:'blue'})+g.C(300,405,5,'orange')+g.T(312,409,'likelihood (scaled)',{cls:'b',c:'orange'})+g.C(470,405,5,'green')+g.T(482,409,`posterior Beta(${a}, ${b})  ·  95% credible ${pc(lo)} – ${pc(hi)}`,{cls:'b',c:'green'});
    const tl=hist.slice(-60);tl.forEach((v,i)=>o+=g.R(60+i*12.3,435,10,14,{rx:3,fill:v?'var(--green)':'var(--line2)'}));
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=kpis([['Data',`${k} / ${nn}`],['Posterior mean',pc(a/(a+b))],['95% credible interval',`${pc(lo)} – ${pc(hi)}`],['P(θ > 10%)',pc(1-ST.ibeta(.1,a,b))]]);}
  const obs=(m,forced)=>{for(let i=0;i<m;i++){const y=forced!=null?forced:rnd()<truth?1:0;k+=y;nn++;hist.push(y)}draw()};
  ctl.innerHTML=`<h3>${icon('target',16)} Bayes updater</h3><p>Your prior belief about a conversion rate is the dashed Beta curve. Each visitor who converts (or not) updates it to the green posterior: add successes to α and failures to β.</p>
    ${slider('pa','Prior α (prior successes)',.5,50,.5,a0)}${slider('pb','Prior β (prior failures)',.5,200,.5,b0)}
    <div class="lab-btns"><button class="btn" id="yes">${icon('check',13)}Converted</button><button class="btn" id="no">${icon('x',13)}Didn’t</button></div>
    ${slider('tr','Hidden true rate (for simulated visitors)',.01,.6,.01,truth,'',v=>pc(v,0))}
    <div class="lab-btns">${btn('v10','user','10 visitors')}${btn('v100','user','100')}${btn('v1k','user','1,000')}${btn('rst','x','Reset')}</div>
    <label style="display:flex;gap:8px;align-items:center;font-size:12px;font-weight:600"><input type="checkbox" id="sht"> Reveal the true rate</label>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> a stubborn prior α = 40, β = 40 (centred on 50%) with a true rate of 12%. How many visitors does it take for the data to win the argument?</p>${lessonLink('bayes')}`;
  bindSlider('pa',null,v=>{a0=v;draw()});bindSlider('pb',null,v=>{b0=v;draw()});bindSlider('tr',v=>pc(v,0),v=>{truth=v;draw()});
  $('#yes').onclick=()=>obs(1,1);$('#no').onclick=()=>obs(1,0);$('#v10').onclick=()=>obs(10);$('#v100').onclick=()=>obs(100);$('#v1k').onclick=()=>obs(1000);
  $('#rst').onclick=()=>{k=0;nn=0;hist.length=0;draw()};$('#sht').onchange=e=>{showT=e.target.checked;draw()};draw();
}
function binv(p,a,b){let lo=0,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(ST.ibeta(m,a,b)<p)lo=m;else hi=m}return (lo+hi)/2}

/* ================================================================== p-value machine */
function pvalLab(st,ctl){
  let base=.10,lift=0,n=2000,alpha=.05,runs=[],last=null;
  function one(){const pA=base,pB=Math.max(0,Math.min(1,base+lift));const xA=binS(n,pA),xB=binS(n,pB);const a=xA/n,b=xB/n,pp=(xA+xB)/(2*n),se=Math.sqrt(Math.max(1e-12,pp*(1-pp)*2/n));const z=(b-a)/se,p=2*(1-ST.Phi(Math.abs(z)));last={a,b,z,p};runs.push({p,d:b-a,sig:p<alpha});if(runs.length>20000)runs.shift()}
  function draw(){let o='';const P=g.plot({x:60,y:40,w:360,h:250,xr:[-5,5],yr:[0,.42],grid:false,title:'latest test: z on the null distribution'});const zc=ST.zinv(1-alpha/2);
    o+=P.svg+ST.area(g,P,ST.phi,-5,-zc,'red',.4)+ST.area(g,P,ST.phi,zc,5,'red',.4)+P.fn(ST.phi,'ink',{w:2.2});
    if(lift){const sh=lift/Math.sqrt(2*base*(1-base)/n);o+=P.clip(P.fn(x=>ST.npdf(x,sh),'green',{w:2,cls:'dash'}))+g.T(P.sx(U.clamp(sh,-4,3.6)),P.y+16,'H₁',{c:'green',cls:'b',a:'middle'})}
    if(last){const z=U.clamp(last.z,-4.9,4.9);o+=`<line x1="${P.sx(z)}" x2="${P.sx(z)}" y1="${P.y}" y2="${P.y+P.h}" style="stroke:var(--orange);stroke-width:3"/>`+g.pill(P.sx(z),P.y+P.h-16,`z ${last.z.toFixed(2)} · p ${ST.pfmt(last.p)}`,last.p<alpha?'red':'orange',{fs:10})}
    o+=ST.xt(g,P,[-4,-2,0,2,4]);
    const H=g.plot({x:470,y:40,w:330,h:250,xr:[0,1],yr:[0,Math.max(.12,...ST.hist(runs.map(r=>r.p),0,1,20).map(c=>runs.length?c/runs.length:0))*1.15],grid:false,title:`p-values of ${runs.length} tests`});
    o+=H.svg+(runs.length?ST.bars(g,H,ST.hist(runs.map(r=>r.p),0,1,20).map(c=>c/runs.length),0,1,'blue',{cf:x=>x<alpha?'red':'blue'}):'')+H.line([[0,.05],[1,.05]],'gray',{cls:'dash'})+ST.xt(g,H,[0,.25,.5,.75,1]);
    o+=g.T(H.x+H.w,H.y+H.h+30,'flat (uniform) when there is no effect',{a:'end',cls:'m',size:9.5});
    const D=g.plot({x:60,y:350,w:740,h:100,xr:[-.04,.06],yr:[0,1],grid:false,title:'estimated lift of each test (red = significant)'});o+=D.svg;
    runs.slice(-300).forEach((r,i)=>o+=g.C(D.sx(U.clamp(r.d,-.04,.06)),D.y+8+((i*37)%84),2.6,r.sig?'red':'gray',{op:r.sig?1:.5}));
    o+=`<line x1="${D.sx(lift)}" x2="${D.sx(lift)}" y1="${D.y}" y2="${D.y+D.h}" style="stroke:var(--green);stroke-width:2.5"/>`+g.T(D.sx(lift)+5,D.y-6,'true lift',{c:'green',cls:'b',size:10});
    [-.04,-.02,0,.02,.04,.06].forEach(v=>o+=g.T(D.sx(v),D.y+D.h+14,(v>0?'+':'')+(v*100).toFixed(0)+' pts',{a:'middle',cls:'m',size:9.5}));
    st.innerHTML=svg(o);
    const sig=runs.filter(r=>r.sig),pw=ST.Phi(Math.abs(lift)/Math.sqrt(2*base*(1-base)/n)-ST.zinv(1-alpha/2));
    $('#kpi').innerHTML=kpis([[lift?'Share significant (power)':'Share significant (false pos.)',runs.length?pc(sig.length/runs.length):'—'],['Theory',lift?pc(pw):pc(alpha)],['Avg lift of significant',sig.length?(ST.mean(sig.map(r=>r.d))*100).toFixed(2)+' pts':'—'],['True lift',(lift*100).toFixed(2)+' pts']]);}
  ctl.innerHTML=`<h3>${icon('chart',16)} p-value machine</h3><p>Each run is a full A/B test on conversion rate with n users per arm, analysed with a z-test. Set the <b>true</b> lift, then run thousands of tests to see false positives, power and the winner’s curse emerge.</p>
    ${slider('lift','True lift (percentage points)',-1,3,.1,0,'0 = an A/A test: every “win” is a false positive.',v=>(v>0?'+':'')+v.toFixed(1))}
    ${slider('n','Users per arm',100,40000,100,n,'',v=>v.toLocaleString('en-US'))}
    ${slider('alpha','Significance level α',.01,.2,.01,alpha,'',v=>v.toFixed(2))}
    <div class="lab-btns">${btn('r1','play','1 test')}${btn('r100','play','100')}${btn('r1k','play','1,000')}${btn('rst','x','Reset')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> lift +0.5 pts with 2,000 users per arm (power ≈ 8%). Then compare the average lift of the significant tests with the truth: the winner’s curse.</p>${lessonLink('pvalue')}`;
  const reset=()=>{runs=[];last=null;draw()};
  bindSlider('lift',v=>(v>0?'+':'')+v.toFixed(1),v=>{lift=v/100;reset()});bindSlider('n',v=>v.toLocaleString('en-US'),v=>{n=v;reset()});bindSlider('alpha',v=>v.toFixed(2),v=>{alpha=v;reset()});
  $('#r1').onclick=()=>{one();draw()};$('#r100').onclick=()=>{for(let i=0;i<100;i++)one();draw()};$('#r1k').onclick=()=>{for(let i=0;i<1000;i++)one();draw()};$('#rst').onclick=reset;draw();
}
function binS(n,p){if(n*p>30&&n*(1-p)>30)return Math.max(0,Math.round(n*p+U.gauss(rnd)*Math.sqrt(n*p*(1-p))));let c=0;for(let i=0;i<n;i++)if(rnd()<p)c++;return c}

/* ================================================================== permutation test */
function permLab(st,ctl){
  let eff=6,N=12,A,B,obs,perm=[],shown=null;
  const gen=()=>{A=U.range(N).map(()=>Math.round(Math.exp(2.8+U.gauss(rnd)*.45)));B=U.range(N).map(()=>Math.round(Math.exp(2.8+U.gauss(rnd)*.45)+eff));obs=ST.mean(B)-ST.mean(A);perm=[];shown=null};
  function shuffle(){const all=A.concat(B);for(let i=all.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[all[i],all[j]]=[all[j],all[i]]}shown=all;perm.push(ST.mean(all.slice(N))-ST.mean(all.slice(0,N)))}
  function draw(){let o='';const row=(arr,y,c,lab)=>{o+=g.T(60,y+16,lab,{cls:'b'});arr.forEach((v,i)=>o+=g.R(110+i*56,y,50,24,{rx:6,fill:`var(--${c}-bg)`,stroke:'var(--edge)',sw:1.1})+g.T(135+i*56,y+16,String(v),{a:'middle',cls:'b',size:10.5}))};
    row(A,30,'blue','A');row(B,62,'orange','B');o+=g.T(110,110,`real difference B − A = ${obs.toFixed(2)}`,{cls:'b'});
    if(shown){row(shown.slice(0,N),130,'purple','A*');row(shown.slice(N),162,'purple','B*');o+=g.T(110,210,`shuffled difference = ${perm[perm.length-1].toFixed(2)}`,{cls:'m'})}
    const R=Math.max(10,Math.abs(obs)*1.6,...perm.map(Math.abs));const c=ST.hist(perm,-R,R,40);const P=g.plot({x:60,y:240,w:740,h:200,xr:[-R,R],yr:[0,Math.max(5,...c)*1.15],grid:false,title:`${perm.length} shuffles`});
    o+=P.svg+ST.bars(g,P,c,-R,R,'purple',{cf:x=>Math.abs(x)>=Math.abs(obs)?'red':'purple'})+ST.vl(g,P,obs,'orange','observed',{ly:14})+ST.vl(g,P,-obs,'orange',null,{dash:1})+ST.xt(g,P,[-R,-R/2,0,R/2,R],v=>v.toFixed(1));
    st.innerHTML=svg(o);
    const ext=perm.filter(v=>Math.abs(v)>=Math.abs(obs)-1e-9).length;const sA=ST.vari(A),sB=ST.vari(B),t=obs/Math.sqrt(sA/N+sB/N),df=(sA/N+sB/N)**2/((sA/N)**2/(N-1)+(sB/N)**2/(N-1));
    $('#kpi').innerHTML=kpis([['Shuffles as extreme',perm.length?`${ext} / ${perm.length}`:'—'],['Permutation p',perm.length?((ext+1)/(perm.length+1)).toFixed(4):'—'],['Welch t-test p',ST.pfmt(2*(1-ST.tcdf(Math.abs(t),df)))],['Observed diff',obs.toFixed(2)]]);}
  ctl.innerHTML=`<h3>${icon('repeat',16)} Shuffle test</h3><p>If the treatment did nothing, the A/B labels are arbitrary. Shuffle them, recompute the difference, and repeat. The share of shuffles at least as extreme as the real difference is the p-value.</p>
    ${slider('eff','True effect added to B',0,20,1,eff)}${slider('N','Units per group',4,12,1,N)}
    <div class="lab-btns">${btn('new','dice','New data')}${btn('s1','repeat','Shuffle 1')}${btn('s100','repeat','100')}${btn('s1k','repeat','1,000')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> set the effect to 0 and generate new data a few times. Most of the time the observed line sits in the middle of the shuffles.</p>${lessonLink('perm')}`;
  bindSlider('eff',null,v=>{eff=v;gen();draw()});bindSlider('N',null,v=>{N=v;gen();draw()});
  $('#new').onclick=()=>{gen();draw()};$('#s1').onclick=()=>{shuffle();draw()};$('#s100').onclick=()=>{for(let i=0;i<100;i++)shuffle();draw()};$('#s1k').onclick=()=>{for(let i=0;i<1000;i++)shuffle();draw()};
  gen();draw();
}

/* ================================================================== peeking */
function peekLab(st,ctl){
  const T=60;let looks=20,bnd='naive',eff=0,runs=[],paths=[],cache={};
  const nullPaths=U.range(3000).map(()=>{const r=U.rng(Math.floor(rnd()*1e9)+1);let S=0;return U.range(T).map(()=>S+=U.gauss(r))});
  const lookAt=K=>U.range(K).map(i=>Math.round((i+1)*T/K));
  function bound(K,type){const key=K+type;if(cache[key])return cache[key];const L=lookAt(K);let f;
    if(type==='naive')f=()=>L.map(()=>1.96);else if(type==='bonf')f=()=>L.map(()=>ST.zinv(1-.025/K));
    else{const shape=type==='obf'?(k=>Math.sqrt(K/(k+1))):(()=>1);let lo=1.5,hi=6;for(let it=0;it<30;it++){const c=(lo+hi)/2;let rej=0;nullPaths.forEach(p=>{for(let k=0;k<K;k++){const t=L[k];if(Math.abs(p[t-1]/Math.sqrt(t))>c*shape(k)){rej++;break}}});if(rej/nullPaths.length>.05)lo=c;else hi=c}const c=(lo+hi)/2;f=()=>L.map((t,k)=>c*shape(k))}
    return cache[key]=f()}
  function one(){const L=lookAt(looks),b=bound(looks,bnd);let S=0;const zs=[];let stop=null;for(let t=1;t<=T;t++){S+=U.gauss(rnd)+eff;zs.push(S/Math.sqrt(t))}
    for(let k=0;k<looks;k++){const t=L[k];if(Math.abs(zs[t-1])>b[k]){stop=t;break}}runs.push({stop,rej:stop!=null});paths.push({zs,stop});if(paths.length>25)paths.shift()}
  function draw(){let o='';const P=g.plot({x:60,y:40,w:740,h:300,xr:[0,T],yr:[-5,5],grid:false,xl:'days of data',yl:'z statistic',title:'each line: one experiment’s z over time'});o+=P.svg+P.line([[0,0],[T,0]],'gray',{w:1});
    const L=lookAt(looks),b=bound(looks,bnd);[1,-1].forEach(sg=>o+=P.line(L.flatMap((t,k)=>[[k?L[k-1]:0,sg*b[k]],[t,sg*b[k]]]),'red',{w:2.2}));L.forEach(t=>o+=`<line x1="${P.sx(t)}" x2="${P.sx(t)}" y1="${P.y+P.h-6}" y2="${P.y+P.h}" style="stroke:var(--edge)"/>`);
    paths.forEach((p,i)=>{const last=i===paths.length-1;const end=p.stop||T;o+=P.clip(P.line(p.zs.slice(0,end).map((z,t)=>[t+1,U.clamp(z,-5,5)]),p.stop?'red':'blue',{w:last?2.6:1.2,op:last?1:.35}));if(p.stop)o+=g.C(P.sx(p.stop),P.sy(U.clamp(p.zs[p.stop-1],-5,5)),last?6:3.5,'red')});
    o+=ST.xt(g,P,[0,10,20,30,40,50,60]);
    const rej=runs.filter(r=>r.rej).length,rate=runs.length?rej/runs.length:0;
    const B=g.plot({x:60,y:390,w:740,h:56,xr:[0,1],yr:[0,1],grid:false,title:eff?'share of tests that stopped with a win (power)':'share of A/A tests that falsely declared a win'});o+=B.svg+g.R(B.x,B.y,B.w*Math.min(1,rate),B.h,{rx:6,fill:`color-mix(in srgb,var(--${eff?'green':'red'}) 55%,var(--mixbase))`})+`<line x1="${B.sx(.05)}" x2="${B.sx(.05)}" y1="${B.y-4}" y2="${B.y+B.h+4}" style="stroke:var(--edge);stroke-width:2;stroke-dasharray:4 3"/>`+g.T(B.sx(.05)+4,B.y+B.h+14,'5%',{cls:'b',size:10})+g.T(B.x+B.w-8,B.y+34,runs.length?pc(rate):'—',{a:'end',cls:'h'});
    st.innerHTML=svg(o);
    const st2=runs.filter(r=>r.rej).map(r=>r.stop);$('#kpi').innerHTML=kpis([['Tests run',String(runs.length)],[eff?'Power':'False-positive rate',runs.length?pc(rate):'—'],['Avg stop day (wins)',st2.length?ST.mean(st2).toFixed(1):'—'],['Final-look bar',b[b.length-1].toFixed(2)]]);}
  ctl.innerHTML=`<h3>${icon('eye',16)} Peeking simulator</h3><p>Each line is one experiment’s z-statistic as data arrive over 60 days. You check it at evenly spaced <b>looks</b> and stop as soon as it crosses the red boundary. With no real effect, every stop is a false positive.</p>
    ${slider('looks','Number of looks',1,60,1,looks,'1 = the classic fixed-horizon test.')}
    ${seg('bnd',[['naive','Naive 1.96'],['bonf','Bonferroni'],['poc','Pocock'],['obf','O’Brien–Fleming']],bnd)}
    ${slider('eff','True effect (drift per day)',0,.5,.02,eff,'0 = A/A test.',v=>v.toFixed(2))}
    <div class="lab-btns">${btn('r1','play','1 test')}${btn('r100','play','100')}${btn('r1k','play','1,000')}${btn('rst','x','Reset')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> 20 looks with the naive boundary gives around 20–25% false positives. Switch to O’Brien–Fleming: back to 5%. Then add a small effect and compare the power of Pocock and O’Brien–Fleming.</p>${lessonLink('peeking')}`;
  const reset=()=>{runs=[];paths=[];draw()};
  bindSlider('looks',null,v=>{looks=v;reset()});bindSeg('bnd',v=>{bnd=v;reset()});bindSlider('eff',v=>v.toFixed(2),v=>{eff=v;reset()});
  $('#r1').onclick=()=>{one();draw()};$('#r100').onclick=()=>{for(let i=0;i<100;i++)one();draw()};$('#r1k').onclick=()=>{for(let i=0;i<1000;i++)one();draw()};$('#rst').onclick=reset;draw();
}

/* ================================================================== bandit arena */
function banditLab(st,ctl){
  let P=[.04,.055,.07],t=0,E;const AL=[['ab','A/B split','gray'],['eps','ε-greedy','orange'],['ucb','UCB1','blue'],['ts','Thompson','green']];const cols=['blue','orange','green'];
  const reset=()=>{t=0;E={};AL.forEach(([k])=>E[k]={n:[0,0,0],w:[0,0,0],reg:0,hist:[0],r:U.rng(Math.floor(rnd()*1e9)+1)});draw()};
  function step(m){const best=Math.max(...P);for(let s=0;s<m;s++){t++;const u=rnd();AL.forEach(([k])=>{const e=E[k],r=e.r;let a;
      if(k==='ab')a=(t-1)%3;else if(k==='eps')a=r()<.1||t<=3?Math.floor(r()*3):[0,1,2].reduce((b,i)=>e.w[i]/e.n[i]>e.w[b]/e.n[b]?i:b,0);
      else if(k==='ucb')a=t<=3?t-1:[0,1,2].reduce((b,i)=>e.w[i]/e.n[i]+Math.sqrt(2*Math.log(t)/e.n[i])>e.w[b]/e.n[b]+Math.sqrt(2*Math.log(t)/e.n[b])?i:b,0);
      else{const th=[0,1,2].map(i=>ST.betaS(r,1+e.w[i],1+e.n[i]-e.w[i]));a=th.indexOf(Math.max(...th))}
      e.n[a]++;if(u<P[a])e.w[a]++;e.reg+=best-P[a];if(t%20===0)e.hist.push(e.reg)})}if(t>=20000)stopT();draw()}
  function draw(){let o='';AL.forEach(([k,l,c],j)=>{const x=60+j*190,e=E[k];o+=g.T(x,36,l,{cls:'b',c});const tot=Math.max(1,t);
      [0,1,2].forEach(i=>{const h=e.n[i]/tot*150;o+=g.R(x+i*48,200-h,40,h,{rx:3,fill:`color-mix(in srgb,var(--${cols[i]}) 55%,var(--mixbase))`,stroke:'var(--edge)',sw:1})+g.T(x+i*48+20,214,'ABC'[i],{a:'middle',cls:'b',size:10})+g.T(x+i*48+20,228,e.n[i]?pc(e.w[i]/e.n[i],1):'—',{a:'middle',cls:'m',size:9})});
      o+=g.T(x+70,246,`regret ${e.reg.toFixed(1)}`,{a:'middle',cls:'b',size:10})});
    o+=g.T(60,262,'bars = share of traffic per arm · numbers = observed rate',{cls:'m',size:9.5});
    const maxR=Math.max(5,...AL.map(([k])=>E[k].reg))*1.1;const R=g.plot({x:60,y:290,w:740,h:160,xr:[0,Math.max(200,t)],yr:[0,maxR],grid:false,title:'cumulative regret (conversions lost vs always playing the best arm)'});o+=R.svg;
    AL.forEach(([k,,c])=>{const h=E[k].hist;o+=R.line(h.map((v,i)=>[i*20,v]),c,{w:2.4})});o+=g.T(R.x+R.w,R.y+R.h+14,`${t.toLocaleString('en-US')} visitors`,{a:'end',cls:'m'});
    st.innerHTML=svg(o);
    $('#kpi').innerHTML=kpis(AL.map(([k,l])=>[l+' regret',E[k].reg.toFixed(1)]));}
  ctl.innerHTML=`<h3>${icon('dice',16)} Bandit arena</h3><p>Four strategies face the same three banners, with the same visitors. The bars show where each one sends its traffic; the curves show how many conversions each gives away.</p>
    ${[0,1,2].map(i=>slider('arm'+i,'True rate of arm '+'ABC'[i],.01,.2,.005,P[i],'',v=>pc(v,1))).join('')}
    <div class="lab-btns">${btn('play','play','Run')}${btn('s500','arrow','+500')}${btn('rst','x','Reset')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> make two arms almost equal (6.5% vs 7%). Bandits split traffic between them for a long time, but lose little; the equal A/B split keeps paying for the bad arm.</p>${lessonLink('bandit')}`;
  [0,1,2].forEach(i=>bindSlider('arm'+i,v=>pc(v,1),v=>{P[i]=v;stopT();$('#play').classList.remove('on');reset()}));
  $('#play').onclick=()=>{if(timer){stopT();$('#play').classList.remove('on')}else{$('#play').classList.add('on');every(50,()=>step(40))}};
  $('#s500').onclick=()=>step(500);$('#rst').onclick=()=>{stopT();$('#play').classList.remove('on');reset()};reset();
}

/* ================================================================== switchback */
function switchLab(st,ctl){
  let m=.2,slack=.05,tau=1,W=2,burn=0,ests=[],abs=[],demo=null;const H=24*14,R=4;
  const truth=()=>Math.min(1+m,1+slack)-1;
  function sim(){/* one switchback experiment: R regions × H hours */const eff=truth();let num=[0,0],den=[0,0];const series=[];
    for(let r=0;r<R;r++){const rs=U.rng(Math.floor(rnd()*1e9)+1);let state=0;const daily=U.range(15).map(()=>U.gauss(rs)*.04);let a=0;
      for(let h=0;h<H;h++){if(h%W===0)a=rs()<.5?1:0;const pos=h%W;state=tau>0?state+(a-state)*(1-Math.exp(-1/tau)):a;
        const base=1+.5*Math.sin((h%24-6)/24*2*Math.PI);const y=base*(1+eff*state+daily[Math.floor(h/24)]+U.gauss(rs)*.05);
        if(r===0&&h<72)series.push({h,a,y,base,burnt:pos<burn});if(pos>=burn){num[a]+=y/base;den[a]++}}}
    const est=num[1]/den[1]-num[0]/den[0];return {est,series}}
  function simAB(){/* user-level 50/50 with proportional rationing */const dem=.5+.5*(1+m),cap=1+slack,served=Math.min(dem,cap);const tr=served*(1+m)/dem,co=served/dem;return tr/co-1+U.gauss(rnd)*.01}
  function run(k){for(let i=0;i<k;i++){const s=sim();ests.push(s.est);abs.push(simAB());demo=s.series}draw()}
  function draw(){let o='';const T=truth();
    const P=g.plot({x:60,y:40,w:740,h:170,xr:[0,72],yr:[0,2],grid:false,xl:'hour (first 3 days, region 1)',title:`one simulated switchback: ${W}-hour windows`});o+=P.svg;
    if(demo){demo.forEach(d=>{o+=g.R(P.sx(d.h),P.y,P.sx(1)-P.sx(0)+.5,P.h,{fill:`var(--${d.a?'orange':'blue'}-bg)`,op:d.burnt?.25:.8})});o+=P.line(demo.map(d=>[d.h+.5,d.y]),'red',{w:2})}
    else o+=g.T(P.x+P.w/2,P.y+P.h/2,'press Run to simulate',{a:'middle',cls:'m'});
    o+=g.T(P.x,P.y+P.h+30,'■ B window   ■ A window   faded = burn-in (dropped)   red = orders',{cls:'m',size:10});
    const lo=-.1,hi=.35;const Q=g.plot({x:60,y:290,w:740,h:150,xr:[lo,hi],yr:[0,2],grid:false,title:'estimates of the effect on orders, one dot per simulated experiment'});o+=Q.svg;
    o+=g.T(Q.x+6,Q.sy(1.5)+4,'user-level A/B',{cls:'b',c:'orange',size:10})+g.T(Q.x+6,Q.sy(.5)+4,'switchback',{cls:'b',c:'blue',size:10});
    abs.slice(-150).forEach((v,i)=>o+=g.C(Q.sx(U.clamp(v,lo,hi)),Q.sy(1.5)+((i*13)%40)-20,3,'orange',{op:.7}));
    ests.slice(-150).forEach((v,i)=>o+=g.C(Q.sx(U.clamp(v,lo,hi)),Q.sy(.5)+((i*13)%40)-20,3,'blue',{op:.7}));
    o+=`<line x1="${Q.sx(T)}" x2="${Q.sx(T)}" y1="${Q.y}" y2="${Q.y+Q.h}" style="stroke:var(--green);stroke-width:3"/>`+g.pill(Q.sx(T),Q.y+10,'truth +'+pc(T,1),'green',{fs:10});
    [-.1,0,.1,.2,.3].forEach(v=>o+=g.T(Q.sx(v),Q.y+Q.h+14,(v>0?'+':'')+(v*100).toFixed(0)+'%',{a:'middle',cls:'m',size:9.5}));
    st.innerHTML=svg(o);
    const mS=ests.length?ST.mean(ests):null,sS=ests.length>1?ST.sd(ests):null;
    $('#kpi').innerHTML=kpis([['True global effect','+'+pc(T,1)],['User A/B (avg)',abs.length?'+'+pc(ST.mean(abs),1):'—'],['Switchback (avg)',mS==null?'—':(mS>=0?'+':'')+pc(mS,1)],['Switchback spread (SD)',sS==null?'—':pc(sS,1)]]);}
  ctl.innerHTML=`<h3>${icon('split',16)} Switchback simulator</h3><p>A delivery market in 4 regions over 2 weeks. The treatment raises customer demand, but couriers are limited. Compare a user-level A/B test with a switchback that randomises each region’s time windows.</p>
    ${slider('m','Demand boost from treatment',0,.4,.01,m,'',v=>'+'+pc(v,0))}
    ${slider('slack','Spare courier capacity',0,.4,.01,slack,'Low slack → treated users steal couriers from control.',v=>pc(v,0))}
    ${slider('tau','Carryover (hours to adjust)',0,4,.25,tau,'How long the market takes to settle after a switch.',v=>v+' h')}
    <div class="sl"><label>Window length<b id="wV">${W} h</b></label>${seg('W',[[1,'1 h'],[2,'2 h'],[3,'3 h'],[4,'4 h'],[6,'6 h'],[12,'12 h']],W)}</div>
    ${slider('burn','Burn-in dropped per window',0,3,1,burn,'Must be shorter than the window.',v=>v+' h')}
    <div class="lab-btns">${btn('r1','play','1 experiment')}${btn('r50','play','50')}${btn('rst','x','Reset')}</div>
    <div class="lab-kpis" id="kpi"></div><p><b>Try:</b> with 1-hour windows and 2 hours of carryover, the switchback underestimates the effect. Lengthen the windows or add a burn-in and watch the blue dots move to the truth, while their spread grows.</p>${lessonLink('switchback')}`;
  const reset=()=>{ests=[];abs=[];demo=null;draw()};
  bindSlider('m',v=>'+'+pc(v,0),v=>{m=v;reset()});bindSlider('slack',v=>pc(v,0),v=>{slack=v;reset()});bindSlider('tau',v=>v+' h',v=>{tau=v;reset()});
  bindSlider('burn',v=>v+' h',v=>{burn=Math.min(v,W-1);$('#burnV').textContent=burn+' h';reset()});
  bindSeg('W',v=>{W=+v;$('#wV').textContent=W+' h';burn=Math.min(burn,W-1);$('#burn').value=burn;$('#burnV').textContent=burn+' h';reset()});
  $('#r1').onclick=()=>run(1);$('#r50').onclick=()=>run(50);$('#rst').onclick=reset;draw();
}
})();
