/* Money Machine economy kit:
   1. EC: small, transparent models of one fictional island economy, Nusa, used by every lesson so the numbers agree everywhere.
      - forces(): Dalio's three forces (productivity + short-term debt cycle + long-term debt cycle) added together
      - machine(): the long-term debt cycle built from short cycles, a debt ratchet and a debt-service ceiling
      - cb(): a quarterly short-term cycle you can steer with the policy rate (used by the Lab)
      - delev(): a 12-year deleveraging with four policy levers (used by lessons and the Lab)
      - loan(), bond(), banks(): the small building blocks (interest, prices, money creation)
   2. Extra SVG helpers on ML.g: tables, waterfalls, stacked bars, timelines, multi-line charts.
   Money is in Nusa dollars ($). Rates and growth are annual. */
(function(){'use strict';
const U=ML.U,g=ML.g;

/* ------------------------------------------------------------------ formatting */
const F={
  n(v,dp=0){if(v==null||!isFinite(v))return '—';const neg=v<0,a=Math.abs(v).toFixed(dp).split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (neg?'−':'')+a.join('.')},
  d(v,dp=0){if(v==null||!isFinite(v))return '—';return (v<0?'−':'')+'$'+F.n(Math.abs(v),dp)},
  p(v,dp=1){if(v==null||!isFinite(v))return '—';return (v*100).toFixed(dp)+'%'},
  pp(v,dp=1){return (v>=0?'+':'−')+Math.abs(v*100).toFixed(dp)+'%'},
  x(v,dp=1){return v.toFixed(dp)+'x'},
  s(v,dp=0){return (v>=0?'+':'−')+F.n(Math.abs(v),dp)}
};

/* ------------------------------------------------------------------ the island */
const NUSA={name:'Nusa',bank:'Bank Nusa',cb:'Central Bank of Nusa',gdp:1000,growth:.02,target:.02,neutral:.02};

/* ------------------------------------------------------------------ 1. three forces (Dalio's chart) */
function forces(o){
  o=Object.assign({years:100,g:.02,len:7,amp:.035,peak:72,boom:.24,bust:.34,delev:12},o||{});
  const out=[];
  for(let k=0;k<=o.years*4;k++){const t=k/4;
    const prod=100*Math.exp(o.g*t);
    const short=o.amp*Math.sin(2*Math.PI*t/o.len);
    let long;
    if(t<=o.peak)long=o.boom*Math.pow(t/o.peak,2.2);
    else if(t<=o.peak+3)long=U.lerp(o.boom,-o.bust*.5,(t-o.peak)/3);
    else if(t<=o.peak+o.delev)long=-o.bust*.5*(1-(t-o.peak-3)/(o.delev-3))+(-o.bust*.5)*0;
    else long=0;
    if(t>o.peak&&t<=o.peak+3)long=U.lerp(o.boom,-o.bust*.5,U.ease((t-o.peak)/3));
    const sh=t>o.peak&&t<o.peak+o.delev?short*.25:short;
    out.push({t,prod,short:sh,long,act:prod*(1+sh+long),pl:prod*(1+long)});
  }
  return out;
}

/* ------------------------------------------------------------------ 2. the long-term debt cycle, built from short cycles
   Rules (all on screen in the lessons):
   - each short cycle is `len` years: a boom of `up` years, then a recession
   - in a boom, debt grows faster than income (debt/income +`dUp` a year); in a recession it only falls a little (−`dDn`)
   - borrowers can carry debt service (debt/income × (rate + repayment)) up to `tol` of income.
     The central bank's rate peak in each cycle is the rate that hits that ceiling: tol/d − rep
   - recessions are fixed by cutting the rate `cut` points. When the cut would need to go below 0, rates can no longer fix it:
     that is the long-term debt peak, and a deleveraging starts */
function machine(o){
  o=Object.assign({start:0,d0:1.0,len:7,up:5,dUp:.052,dDn:.04,tol:.105,rep:.005,cut:.035,g:.02,infl:.03,years:120},o||{});
  const yrs=[],cycles=[];let d=o.d0,t=0,n=0,peakIdx=null;
  while(t<o.years){
    const cap=o.tol/d-o.rep; // rate at which debt service hits the ceiling, at today's debt level
    const trough=cap-o.cut;
    cycles.push({n,start:t,d0:d,peakRate:cap,trough:Math.max(0,trough),zlb:trough<=0});
    if(trough<=0&&n>0){peakIdx=n;break}
    for(let q=0;q<o.len*4&&t<o.years;q++){const yy=q/4,boom=yy<o.up;
      const ph=boom?yy/o.up:(yy-o.up)/(o.len-o.up);
      const dEnd=d+o.dUp*o.up;
      const capNow=o.tol/d-o.rep;
      const rate=boom?U.lerp(Math.max(0,cycles[n].trough||capNow-o.cut),capNow,U.ease(ph)):U.lerp(capNow,Math.max(0,o.tol/(d)-o.rep-o.cut),U.ease(Math.min(1,ph*1.6)));
      const gap=boom?.02*Math.sin(Math.PI*ph*.9)+.004:-.025*Math.sin(Math.PI*ph);
      const infl=o.infl+(boom?.012*ph:-.01*Math.sin(Math.PI*ph));
      yrs.push({t:o.start+t,n,phase:boom?'boom':'recession',d,rate,dsr:d*(rate+o.rep),gap,infl});
      d=Math.max(.2,d+(boom?o.dUp:-o.dDn)/4);t+=.25;
    }
    n++;
  }
  /* deleveraging after the peak: debt service jumps (incomes fall, credit is cut), rates stuck at 0 */
  const peakT=t,peakD=d,dl=delev(o.mix||MIX.beautiful,{d0:d});
  dl.rows.forEach((r,i)=>{if(i===0)return;for(let q=0;q<4;q++){const k=(i-1)+q/4,a=dl.rows[i-1],b=r,w=q/4;
    const dd=U.lerp(a.d,b.d,w);yrs.push({t:o.start+t,n:'D',phase:'deleveraging',d:dd,rate:0,dsr:dd*(U.lerp(a.rate,b.rate,w)+o.rep),gap:U.lerp(a.real,b.real,w)-.02,infl:U.lerp(a.infl,b.infl,w)});t+=.25}});
  return {o,yrs,cycles,peakIdx,peakT:o.start+peakT,peakD,dl};
}

/* ------------------------------------------------------------------ 3. the short-term cycle you can steer (quarterly)
   credit growth responds to the real rate; spending responds to credit; inflation responds to spending above capacity */
function cbStep(s,rate,o){
  o=o||{};const p=Object.assign({rs:.02,target:.02,g:.02},o);
  const real=rate-s.pe; // borrowers look at the rate minus the inflation they expect
  const kN=p.g+s.pi;
  const credit=kN+1.4*(p.rs-real)+.6*s.gap+(s.shock||0);
  const gap=.82*s.gap+.16*(credit-kN)+(s.dshock||0);
  const pi=.86*s.pi+.10*s.pe+.04*p.target+.09*gap+(s.sshock||0);
  const pe=.85*s.pe+.15*pi;
  const u=Math.max(.015,.05-.5*gap);
  return {q:s.q+1,gap,pi,pe,credit,rate,u,shock:0,dshock:0,sshock:0};
}
function taylor(s,o){const p=Object.assign({rs:.02,target:.02},o||{});return Math.max(0,p.rs+s.pi+.5*(s.pi-p.target)+.5*s.gap)}
function cbInit(){return {q:0,gap:0,pi:.02,pe:.02,credit:.04,rate:.04,u:.05}}
/* a scripted run for lessons: shocks at given quarters, policy = 'taylor' | 'fixed' | number */
function cbRun(policy,o){
  o=Object.assign({n:48,shocks:{6:{dshock:.012},26:{dshock:-.02}},fixed:.04},o||{});
  let s=cbInit();const out=[s];
  for(let q=1;q<=o.n;q++){const sh=o.shocks[q];if(sh)Object.assign(s,sh);
    const r=policy==='taylor'?taylor(s):policy==='fixed'?o.fixed:typeof policy==='function'?policy(s,q):policy;
    s=cbStep(s,r);out.push(s)}
  return out;
}

/* ------------------------------------------------------------------ 4. deleveraging with four levers (annual, 12 years)
   levers are in % of national income per year:
   cut = austerity (spending cuts), write = debt written down or restructured, transfer = government deficit spending / redistribution,
   print = central bank buying bonds with new money */
const MIX={
  austerity:{cut:4,write:0,transfer:0,print:0,label:'Austerity only'},
  defaults:{cut:1,write:6,transfer:0,print:0,label:'Let it default'},
  printing:{cut:0,write:0,transfer:6,print:16,label:'Print without limit'},
  beautiful:{cut:1.5,write:2,transfer:3,print:5,label:'Balanced (“beautiful”)'},
  nothing:{cut:0,write:0,transfer:0,print:0,label:'Do nothing'}
};
function delev(m,o){
  m=Object.assign({cut:0,write:0,transfer:0,print:0},m||{});o=Object.assign({d0:3.0,g0:.6,years:12,rate:.045},o||{});
  const c=m.cut/100,w=m.write/100,tr=m.transfer/100,pr=m.print/100;
  let d=o.d0,gov=o.g0,credit=-.05;const rows=[{y:0,d,gov,real:0,infl:.02,nom:.04,u:.05,stress:0,rate:o.rate,credit:0}];
  for(let y=1;y<=o.years;y++){
    const fade=Math.exp(-(y-1)/3);
    credit=U.lerp(credit,.0,.22); // private credit contracts at first, then heals
    const over=Math.max(0,pr-.07)+Math.max(0,tr-.05)*.5; // money printed beyond what replaces the lost credit
    const st=.35+.65*fade; // policy pushes hardest while the hole is deepest
    const infl=U.clamp(.02-.045*fade-.45*c*st-.3*w*fade+.2*tr*st+.42*pr*st+Math.pow(over*9,2)*.08,-.08,.6);
    const real=.02-.07*fade-.7*c*st-.4*w*fade+.55*tr*st+.42*pr*st*(1-U.clamp(over*7,0,1))+credit*.3-.25*Math.max(0,infl-.06);
    const nom=real+infl;
    const rate=Math.max(.01,o.rate-1.2*pr+Math.max(0,infl-.04)*.7); // average rate on debt: printing pulls yields down, inflation pushes them up
    d=Math.max(.3,(d*(1+rate)+credit*d-c*.7)/(1+nom)-w*d);
    gov=Math.max(0,(gov*(1+rate)+tr+c*-.2)/(1+nom));
    const u=U.clamp(.05-.6*(real-.02)+.3*c,.03,.35);
    const stress=U.clamp(.35*tr/.06+Math.max(0,u-.06)*6+Math.max(0,infl-.06)*5+c*8,0,1);
    rows.push({y,d,gov,real,infl,nom,u,stress,rate,credit});
  }
  const last=rows[rows.length-1],infls=rows.slice(1).map(r=>r.infl),mx=Math.max(...infls),mn=Math.min(...infls);
  const avgReal=rows.slice(1).reduce((s,r)=>s+r.real,0)/o.years,peakU=Math.max(...rows.map(r=>r.u)),cumReal=rows.slice(1).reduce((s,r)=>s*(1+r.real),1)-1;
  let verdict='beautiful';
  if(mx>.10)verdict='inflationary';
  else if(mn<-.02||cumReal<-.04)verdict='deflationary';
  else if(last.d>o.d0*.85||peakU>.10)verdict='painful';
  return {m,o,rows,last,mx,mn,avgReal,peakU,cumReal,verdict};
}

/* ------------------------------------------------------------------ 5. building blocks */
/* level-payment loan (annual payments) */
function loan(P,r,n){const pay=r?P*r/(1-Math.pow(1+r,-n)):P/n;let bal=P;const rows=[];for(let y=1;y<=n;y++){const i=bal*r,pr=pay-i;bal-=pr;rows.push({y,pay,i,pr,bal:Math.max(0,bal)})}return {P,r,n,pay,rows,totI:pay*n-P}}
/* bond price from yield (annual coupons) */
function bond(face,coupon,yld,n){let p=0;for(let t=1;t<=n;t++)p+=face*coupon/Math.pow(1+yld,t);return p+face/Math.pow(1+yld,n)}
/* bank lending rounds: each deposit is lent out minus the reserve ratio, and the loan comes back as a new deposit */
function banks(base,rr,rounds){const rows=[];let dep=base,tot=0,loans=0;for(let i=0;i<rounds;i++){tot+=dep;const L=dep*(1-rr);loans+=L;rows.push({i,dep,res:dep*rr,loan:L,tot,loans});dep=L}return {rows,mult:1/rr,limit:base/rr}}
/* present value of $1 a year forever growing at g, discounted at r */
const perp=(cf,r,gr)=>cf/(r-gr);

/* ------------------------------------------------------------------ 6. a commercial bank, year by year (Bank Nusa, $ millions)
   assets: reserves at the central bank, government bonds, loans, other · liabilities: deposits, borrowings, equity
   risk weights: loans & other 100%, bonds & reserves 0% · reserve requirement on deposits · tax 22% · payout 40% */
function bankInit(o){o=Object.assign({},o||{});return {y:0,R:90,S:160,L:700,O:50,D:850,B:60,K:90,lossRate:.012,np:0,nii:0,prov:0,fee:0,opex:0,failed:null,lolr:0,log:[],...o}}
const BK0={rL:.09,rD:.035,rS:.065,rB:.06,g:.07,rr:.07,opex:.022,fee:.009,tax:.22,payout:.4,policy:.06,df:.0525,lf:.0675};
function bankStep(b,p,shock){
  p=Object.assign({},BK0,p||{});b=Object.assign({},b,{log:[]});
  const A0=b.R+b.S+b.L+b.O;
  if(b.failed)return b;
  /* shocks happen at the start of the year */
  let loss=b.lossRate*.6+.006+Math.max(0,p.g-.12)*.15; // fast lending growth brings worse loans
  if(shock==='recession'){loss+=.045;b.log.push('Recession: borrowers default, loan losses jump.')}
  if(shock==='run'){const out=b.D*.35;b.D-=out;b.R-=out;b.log.push(`Bank run: depositors pull ${F.d(out)}M in days.`)}
  if(shock==='rates'){const hit=b.S*.12;b.S-=hit;b.K-=hit;b.log.push(`Rates jump: bond holdings lose ${F.d(hit,1)}M of value.`)}
  /* liquidity: if reserves went negative, sell bonds; if still short, borrow from the central bank (if allowed) */
  if(b.R<0){const sell=Math.min(b.S,-b.R/.9);b.S-=sell;b.R+=sell*.9;b.K-=sell*.1;if(sell>0)b.log.push(`Fire-sold ${F.d(sell,1)}M of bonds at a 10% discount to raise cash.`)}
  if(b.R<0){if(p.lolr){const need=-b.R;b.B+=need;b.R+=need;b.lolr=(b.lolr||0)+need;b.log.push(`Central bank lends ${F.d(need,1)}M against collateral (lender of last resort).`)}else{b.failed='illiquid';b.y+=1;b.log.push('Out of cash and nobody will lend: the bank fails (illiquid).');return b}}
  /* income statement */
  const nii=b.L*p.rL+b.S*p.rS+b.R*p.df*.8-b.D*p.rD-b.B*(b.lolr?p.lf:p.rB);
  const fee=A0*p.fee,opex=A0*p.opex,prov=b.L*loss;
  const pre=nii+fee-opex-prov,tax=Math.max(0,pre)*p.tax,np=pre-tax;
  const div=np>0?np*p.payout:0;
  b.K+=np-div;
  /* balance sheet growth: loans grow at g (net of write-offs); deposits grow with the rate offered; reserves absorb the difference */
  const newL=b.L*(1+p.g)-prov,gD=.06+3*(p.rD-(p.policy-.025));
  const dL=newL-b.L;b.L=newL;
  const dD=b.D*U.clamp(gD,-.1,.3);b.D+=dD;
  b.O*=1.05;
  b.R+=dD-dL-(np-div>0?0:0)+(np-div)-(b.O-b.O/1.05);
  /* keep required reserves: buy or sell bonds to land at the requirement + a 2% buffer */
  const target=b.D*(p.rr+.02);
  if(b.R>target){const x=b.R-target;b.S+=x;b.R-=x}
  else{const x=Math.min(b.S*.9,target-b.R);b.S-=x;b.R+=x}
  if(b.R<b.D*p.rr){const need=b.D*p.rr-b.R;b.B+=need;b.R+=need;b.log.push(`Short of required reserves: borrowed ${F.d(need,1)}M overnight.`)}
  /* repay central bank borrowing when cash allows */
  if(b.lolr&&b.R>b.D*(p.rr+.03)){const pay=Math.min(b.lolr,b.R-b.D*(p.rr+.03));b.lolr-=pay;b.B-=pay;b.R-=pay}
  b.y+=1;b.np=np;b.nii=nii;b.prov=prov;b.fee=fee;b.opex=opex;b.lossRate=loss;b.tax=tax;b.div=div;
  if(bankRatios(b).cet1<.045){b.failed='insolvent';b.log.push('Capital below the 4.5% minimum: regulators close the bank (insolvent).')}
  return b;
}
function bankRatios(b){const A=b.R+b.S+b.L+b.O,rwa=b.L+b.O;return {A,rwa,cet1:b.K/rwa,lev:b.K/A,ldr:b.L/b.D,liq:(b.R+b.S)/(b.D*.15+b.B),nim:b.nii/A,roe:b.np/Math.max(1e-9,b.K),roa:b.np/A}}

/* ------------------------------------------------------------------ 7. financial frictions & heterogeneous agents (toy versions of the research models)
   accel(): a BGG-style financial accelerator in deviations from steady state (quarterly).
     premium = −ν × (net worth − value of capital); investment responds to asset price minus premium;
     net worth moves with asset prices × leverage. ν = 0 switches the accelerator off. */
function accel(o){
  o=Object.assign({n:20,nu:.1,shock:'rate',size:1,lev:2,rho:.85,cp:0},o||{});
  if(o.nu==null)o.nu=.1;const nu=o.nu*(1-o.cp);let n=0,q=0,y=0;const out=[];
  for(let t=0;t<o.n;t++){
    const rr=o.shock==='rate'?-.25*o.size*Math.pow(.6,t):0;     // policy rate change (pp), fades out
    const hit=o.shock==='networth'&&t===0?-2*o.size:0;           // direct hit to borrowers' net worth (%)
    const A=1.6*(-rr),B=o.rho*n+hit,qPrev=q;
    n=(B-o.lev*qPrev+(o.lev+.1)*A)/(1-(o.lev+.1)*2*nu);           // net worth: capital gains × leverage, plus returns; persists
    q=A+2*nu*n;                                                   // asset price: higher when the premium is lower
    const prem=-nu*n;                                             // external finance premium (pp)
    const inv=2.2*q;
    y=.55*y+.25*inv+.3*(-rr);
    out.push({t,rr,q,n,prem,inv,y});
  }
  return out;
}
/* bankSpiral(): Gertler–Kiyotaki style. Banks can lend at most φ × net worth. A loss cuts net worth;
   banks must shrink assets; fire sales lower asset prices, which cuts net worth again. Credit policy = the
   central bank lends directly, taking a share of the assets off banks' balance sheets. */
function bankSpiral(o){
  o=Object.assign({phi:10,loss:.02,impact:.12,cp:0,rounds:8},o||{});
  let N=1,A=o.phi,price=1,cb=0;const rows=[{r:0,N,A,price,credit:A,spread:.02}];
  N-=o.loss*A; // initial loss
  for(let r=1;r<=o.rounds;r++){
    const sell=Math.max(0,A-o.phi*Math.max(N,0));if(sell<1e-4){rows.push({...rows[rows.length-1],r});continue}
    const dp=-o.impact*sell/o.phi*(1-o.cp);                       // the central bank buys a share cp of what is sold
    cb+=sell*o.cp;price*=1+dp;N+=(A-sell)*dp;A=Math.max(0,A-sell)*(1+dp);
    rows.push({r,N:Math.max(N,0),A,price,credit:A+cb,spread:.02+Math.max(0,1-N)*.05*(1-o.cp*.6)});
    if(N<=0)break;
  }
  return rows;
}
/* households(): a buffer-stock economy (Bewley/Aiyagari spirit). Income has persistent and temporary shocks;
   households can’t borrow; each follows a buffer-stock rule. Returns the wealth distribution and MPCs. */
function households(o){
  o=Object.assign({n:600,T:120,seed:11,r:.02,target:2.5,mpcOut:.08,limit:0},o||{});
  const R=U.rng(o.seed),g=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const hh=[];for(let i=0;i<o.n;i++)hh.push({p:Math.exp(.6*g()),a:R()*3});
  const mpc=(cash,p)=>{const x=cash/p;return x<=1.05?1:Math.min(1,o.mpcOut+.9*Math.exp(-(x-1)/(o.target*.35)))};
  for(let t=0;t<o.T;t++)hh.forEach(h=>{h.p=Math.exp(.97*Math.log(h.p)+.18*g());const y=h.p*Math.exp(.25*g()-.03)*(R()<.04?.3:1);
    const cash=h.a*(1+o.r)+y;const c=Math.min(cash-o.limit,h.p+(cash-h.p*(1+o.target*.4))*.18+(cash<h.p*1.05?cash:0)*0);
    const cc=Math.max(Math.min(cash,c),.3*h.p>cash?cash:Math.min(cash,Math.max(c,.6*h.p)));h.a=Math.max(0,cash-cc);h.cash=cash;h.y=y;h.m=mpc(cash,h.p)});
  const inc=hh.map(h=>h.p),meanInc=inc.reduce((a,b)=>a+b,0)/o.n;
  hh.forEach(h=>{h.w=h.a/meanInc});
  const htm=hh.filter(h=>h.a<.25*h.p).length/o.n;
  const sorted=hh.slice().sort((a,b)=>a.w-b.w),tot=sorted.reduce((s,h)=>s+h.w,0);
  const share=q=>sorted.slice(Math.floor(o.n*(1-q))).reduce((s,h)=>s+h.w,0)/tot;
  const avgMPC=hh.reduce((s,h)=>s+h.m,0)/o.n;
  return {hh,htm,top10:share(.1),bottom50:sorted.slice(0,o.n/2).reduce((s,h)=>s+h.w,0)/tot,avgMPC,meanInc};
}
/* stimulus spending: who gets the money matters */
function stimulus(H,target){const sel=target==='poor'?H.hh.slice().sort((a,b)=>a.w-b.w).slice(0,H.hh.length/2):target==='rich'?H.hh.slice().sort((a,b)=>b.w-a.w).slice(0,H.hh.length/2):H.hh;return sel.reduce((s,h)=>s+h.m,0)/sel.length}
/* tank(): two-agent multiplier. A share λ are hand-to-mouth (spend all current income). Spending of $1 of
   government purchases → total output, with a simple Keynesian round-by-round loop. */
function tank(lam,o){o=Object.assign({mpcS:.05,mpcH:.9},o||{});const m=lam*o.mpcH+(1-lam)*o.mpcS;return {m,mult:1/(1-m)}}
/* granular(): N firms with sizes either equal or Zipf (power law, like real economies); each has independent
   10% shocks. Returns aggregate growth volatility. */
function granular(o){o=Object.assign({N:1000,zipf:true,sd:.1,T:60,seed:3},o||{});const R=U.rng(o.seed),g=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const S=U.range(o.N).map(i=>o.zipf?1/(i+1):1),tot=S.reduce((a,b)=>a+b,0),w=S.map(s=>s/tot);
  const series=[];for(let t=0;t<o.T;t++){let gr=0;for(let i=0;i<o.N;i++)gr+=w[i]*o.sd*g();series.push(gr)}
  const sdAgg=Math.sqrt(series.reduce((s,x)=>s+x*x,0)/o.T),top10=w.slice(0,10).reduce((a,b)=>a+b,0),herf=Math.sqrt(w.reduce((s,x)=>s+x*x,0));
  return {series,sdAgg,top10,theory:o.sd*herf};
}
/* reversal(): bank net worth response to a policy-rate cut, from capital gains on bonds vs lower margins on
   deposits (banks can’t push deposit rates below zero). Lending moves with net worth. */
function reversal(rate,o){o=Object.assign({start:.03,dur:4,bonds:.25,dep:.8,zlbDep:0,spread:.02},o||{});
  const cut=o.start-rate,gain=o.bonds*o.dur*cut;                       // bond capital gain (share of assets)
  const depRateOld=Math.max(o.zlbDep,o.start-o.spread),depRateNew=Math.max(o.zlbDep,rate-o.spread);
  const marginLoss=o.dep*((o.start-rate)-(depRateOld-depRateNew))*o.dur*.9; // deposits can’t reprice below 0 → margin squeezed
  const dNW=(gain-marginLoss)*10;                                        // % change in net worth (10× leverage)
  const demand=cut*12;                                                    // % more loan demand from cheaper credit
  return {gain,marginLoss,dNW,lending:cut*8+dNW*2.5}}


/* 8 · selling a project-finance loan: price = PV of expected cash flows at the buyer's required yield */
function loanSale(o){o=Object.assign({c:.075,T:3,delay:0,h:.01,rec:.6,y:.075},o||{});
  const M=o.T+o.delay;let p=0,S=1,el=0;
  for(let t=1;t<=Math.ceil(M);t++){const fr=Math.min(1,M-(t-1)),Sn=S*Math.pow(1-o.h,fr),d=Math.pow(1+o.y,-Math.min(t,M));
    p+=(Sn*o.c*fr+(S-Sn)*o.rec)*d;el+=(S-Sn)*(1-o.rec);S=Sn;}
  p+=S*Math.pow(1+o.y,-M);return {price:p*100,M,pdCum:1-S,el};}

/* 9 · rates toolkit: Nelson–Siegel curve, discount factors, duration/convexity, forwards, swaps (yields in %, annual compounding) */
const CURVE0={b0:5.55,b1:-0.65,b2:-1.5,tau:4};
function ns(t,p){p=p||CURVE0;const x=Math.max(t,1e-6)/p.tau,e=Math.exp(-x),f=(1-e)/x;return p.b0+p.b1*f+p.b2*(f-e)}
function nsFwd(t,p){p=p||CURVE0;const x=t/p.tau,e=Math.exp(-x);return p.b0+p.b1*e+p.b2*x*e}
function DF(t,p){return Math.pow(1+ns(t,p)/100,-t)}
function fwdRate(t1,t2,p){const a=Math.pow(1+ns(t1,p)/100,t1),b=Math.pow(1+ns(t2,p)/100,t2);return (Math.pow(b/a,1/(t2-t1))-1)*100}
function bondStats(c,y,T){/* c,y in %, annual coupons, face 100 */let P=0,D=0,C=0;const r=y/100;
  for(let t=1;t<=T;t++){const cf=c+(t===T?100:0),pv=cf/Math.pow(1+r,t);P+=pv;D+=t*pv;C+=t*(t+1)*pv}
  const mac=D/P,mod=mac/(1+r),cvx=C/(P*Math.pow(1+r,2));return {P,mac,mod,cvx,dv01:mod*P/10000}}
function swapRate(T,p){let a=0;for(let i=1;i<=T;i++)a+=DF(i,p);return (1-DF(T,p))/a*100}
ML.EC={F,NUSA,forces,machine,cbStep,cbInit,cbRun,taylor,delev,MIX,loan,bond,banks,perp,bankInit,bankStep,bankRatios,BK0,accel,bankSpiral,households,stimulus,tank,granular,reversal,loanSale,CURVE0,ns,nsFwd,DF,fwdRate,bondStats,swapRate};

/* ------------------------------------------------------------------ SVG helpers */
const f1=v=>(+v).toFixed(1),esc=g.esc;
/* table: cols [{t,w,a}], rows [{c:[cells],b,hi,tone,sep,dim,top,cc}] */
g.table=function(x,y,cols,rows,o={}){
  const rh=o.rh||21,W=cols.reduce((s,c)=>s+c.w,0);let s=`<g class="tbl">`;
  if(o.frame!==false)s+=`<rect x="${x}" y="${y}" width="${W}" height="${rh*(rows.length+(o.head===false?0:1))+6}" rx="8" style="fill:var(--bg);stroke:var(--edge);stroke-width:1.4"/>`;
  let yy=y+3;
  if(o.head!==false){let xx=x;s+=`<rect x="${x+1}" y="${y+1}" width="${W-2}" height="${rh}" rx="7" style="fill:var(--${o.hc||'gray'}-bg)"/>`;cols.forEach(c=>{s+=`<text x="${f1(c.a==='l'?xx+9:xx+c.w-9)}" y="${f1(yy+rh/2+3)}" text-anchor="${c.a==='l'?'start':'end'}" style="font:700 10.5px var(--font);fill:var(--ink)">${esc(c.t)}</text>`;xx+=c.w});yy+=rh}
  rows.forEach(r=>{
    if(r.hi||r.tone)s+=`<rect x="${x+3}" y="${f1(yy+1)}" width="${W-6}" height="${rh-2}" rx="5" style="fill:var(--${r.tone||'yellow'}-bg)${r.hi?';stroke:var(--edge);stroke-width:1.3':''}"/>`;
    if(r.sep||r.top)s+=`<line x1="${x+8}" y1="${f1(yy)}" x2="${x+W-8}" y2="${f1(yy)}" style="stroke:var(--${r.top?'edge':'line2'});stroke-width:${r.top?1.2:1}"/>`;
    let xx=x;cols.forEach((c,ci)=>{const v=r.c[ci];if(v!=null&&v!==''){const cc=r.cc&&r.cc[ci];s+=`<text x="${f1(c.a==='l'?xx+9:xx+c.w-9)}" y="${f1(yy+rh/2+3.5)}" text-anchor="${c.a==='l'?'start':'end'}" style="font:${r.b?700:500} 11px var(--font);fill:${cc?`var(--${cc})`:r.dim?'var(--faint)':ci===0&&!r.b?'var(--mute)':'var(--ink)'}">${esc(v)}</text>`}xx+=c.w});
    yy+=rh});
  return s+'</g>';
};
/* waterfall: items [[label,value,kind]] kind 't' = total bar from 0 */
g.wf=function(x,y,w,h,items,o={}){
  const n=items.length,gap=o.gap==null?10:o.gap,bw=(w-gap*(n-1))/n;let run=0;const segs=[];
  items.forEach(([l,v,k])=>{if(k==='t'){segs.push({l,a:0,b:v,k,v});run=v}else{segs.push({l,a:run,b:run+v,k,v});run+=v}});
  const mx=o.max||Math.max(...segs.map(s=>Math.max(s.a,s.b))),mn=o.min!=null?o.min:Math.min(0,...segs.map(s=>Math.min(s.a,s.b)));
  const sy=v=>y+h-U.clamp((v-mn)/(mx-mn),0,1)*h;const fmt=o.fmt||(v=>F.n(v,o.dp||0));
  let s=`<g class="br"><line x1="${x}" y1="${f1(sy(0))}" x2="${x+w}" y2="${f1(sy(0))}" style="stroke:var(--edge);stroke-width:1.3"/>`;
  segs.forEach((sg,i)=>{const bx=x+i*(bw+gap),top=sy(Math.max(sg.a,sg.b)),bh=Math.max(1.5,Math.abs(sy(sg.a)-sy(sg.b)));
    const c=sg.k==='t'?(o.tc||'blue'):sg.v>=0?(o.uc||'green'):(o.dc||'red');const show=o.upto==null||i<=o.upto;
    if(i&&o.conn!==false&&show)s+=`<line x1="${f1(bx-gap)}" y1="${f1(sy(segs[i-1].b))}" x2="${f1(bx)}" y2="${f1(sy(segs[i-1].b))}" style="stroke:var(--faint);stroke-dasharray:3 3"/>`;
    s+=`<rect class="bar${o.hi===i?' hot':''}" x="${f1(bx)}" y="${f1(top)}" width="${f1(bw)}" height="${f1(bh)}" rx="3" style="--c:var(--${c})${show?'':';opacity:.12'}"/>`;
    if(show)s+=`<text class="v" x="${f1(bx+bw/2)}" y="${f1(top-5)}" text-anchor="middle">${sg.k==='t'?fmt(sg.v):(sg.v>=0?'+':'−')+fmt(Math.abs(sg.v))}</text>`;
    String(sg.l).split('\n').forEach((ln,j)=>{s+=`<text x="${f1(bx+bw/2)}" y="${f1(y+h+14+j*12)}" text-anchor="middle"${show?'':' opacity=".4"'}>${esc(ln)}</text>`})});
  return s+'</g>';
};
/* vertical stacked bar: parts [[label,value,colour]] bottom-up */
g.stack=function(x,y,w,h,parts,o={}){
  const tot=o.total||parts.reduce((s,p)=>s+p[1],0);let yy=y+h,s='<g>';
  parts.forEach(([l,v,c],i)=>{const ph=v/tot*h;yy-=ph;const hot=o.hi===i;
    s+=`<rect x="${f1(x)}" y="${f1(yy)}" width="${w}" height="${f1(Math.max(0,ph))}" style="fill:color-mix(in srgb,var(--${c}) ${hot?70:38}%,var(--mixbase));stroke:var(--edge);stroke-width:${hot?2.2:1.3}"/>`;
    if(ph>13&&o.inner!==false)s+=`<text x="${f1(x+w/2)}" y="${f1(yy+ph/2+4)}" text-anchor="middle" style="font:700 11px var(--font);fill:var(--ink)">${esc(o.fmt?o.fmt(v):F.n(v))}</text>`;
    if(o.labels!==false){const lx=o.side==='l'?x-10:x+w+10;s+=`<text x="${f1(lx)}" y="${f1(yy+ph/2+4)}" text-anchor="${o.side==='l'?'end':'start'}" style="font:${hot?700:500} 11px var(--font);fill:var(--${hot?'ink':'mute'})">${esc(l)}</text>`}});
  if(o.title)s+=`<text x="${f1(x+w/2)}" y="${f1(y-10)}" text-anchor="middle" style="font:700 11.5px var(--font);fill:var(--ink)">${esc(o.title)}</text>`;
  return s+'</g>';
};
/* horizontal timeline: items [[label, sub]] */
g.timeline=function(x,y,w,items,o={}){
  const n=items.length,sp=w/(n-1||1);let s=`<g><line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" style="stroke:var(--line2);stroke-width:3"/>`;
  if(o.done!=null)s+=`<line x1="${x}" y1="${y}" x2="${f1(x+sp*Math.min(n-1,o.done))}" y2="${y}" style="stroke:var(--${o.c||'green'});stroke-width:3"/>`;
  items.forEach(([l,sub],i)=>{const X=x+i*sp,on=o.on===i,dn=o.done!=null&&i<=o.done;
    s+=`<circle cx="${f1(X)}" cy="${y}" r="${on?11:8}" style="fill:${on?'var(--yellow-bg)':dn?`var(--${o.c||'green'}-bg)`:'var(--bg)'};stroke:var(--edge);stroke-width:${on?2.2:1.4}"/>`;
    s+=`<text x="${f1(X)}" y="${y+3.5}" text-anchor="middle" style="font:700 9.5px var(--font);fill:var(--ink)">${i+1}</text>`;
    const ls=String(l).split('\n');ls.forEach((ln,j)=>{s+=`<text x="${f1(X)}" y="${f1(y+28+j*13)}" text-anchor="middle" style="font:${on?800:600} 11px var(--font);fill:var(--ink)">${esc(ln)}</text>`});
    if(sub)s+=`<text x="${f1(X)}" y="${f1(y+28+ls.length*13)}" text-anchor="middle" style="font:500 10px var(--font);fill:var(--mute)">${esc(sub)}</text>`});
  return s+'</g>';
};
/* multi-series line chart in a plot frame: series [{pts:[[x,y]],c,l,w,dash}] */
g.lines=function(P,series){return series.map(sr=>P.line(sr.pts,sr.c||'blue',{w:sr.w||2.6,cls:sr.dash?'dash':''})+(sr.l?g.T(P.sx(sr.pts[sr.pts.length-1][0])+(sr.lx||6),P.sy(sr.pts[sr.pts.length-1][1])+(sr.ly||4),sr.l,{cls:'b',c:sr.c}):'')).join('')};
/* shaded vertical band in a plot */
g.band=function(P,a,b,c,l,o={}){const X1=P.sx(Math.max(P.xr[0],a)),X2=P.sx(Math.min(P.xr[1],b));return g.R(X1,P.y,X2-X1,P.h,{fill:`var(--${c}-bg)`,op:o.op||.8})+(l?g.T((X1+X2)/2,P.y+(o.ly||14),l,{a:'middle',cls:'m'}):'')};
/* a person / actor: little circle head + body, with a label */
g.actor=function(x,y,label,c='blue',o={}){const s=o.s||1;return `<g style="${o.op!=null?'opacity:'+o.op:''}"><circle cx="${f1(x)}" cy="${f1(y-14*s)}" r="${9*s}" style="fill:color-mix(in srgb,var(--${c}) 30%,var(--mixbase));stroke:var(--edge);stroke-width:1.5"/><path d="M${f1(x-15*s)},${f1(y+14*s)} q0,-19 ${f1(15*s)},-19 q${f1(15*s)},0 ${f1(15*s)},19 z" style="fill:color-mix(in srgb,var(--${c}) 30%,var(--mixbase));stroke:var(--edge);stroke-width:1.5"/>${label?g.T(x,y+30*s,label,{a:'middle',cls:'b'}):''}${o.sub?g.T(x,y+30*s+13,o.sub,{a:'middle',cls:'m'}):''}</g>`};
/* coin */
g.coin=function(x,y,t='$',c='yellow',r=11){return `<g><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:color-mix(in srgb,var(--${c}) 45%,var(--mixbase));stroke:var(--edge);stroke-width:1.4"/><text x="${f1(x)}" y="${f1(y+4)}" text-anchor="middle" style="font:800 ${r}px var(--font);fill:var(--ink)">${esc(t)}</text></g>`};
/* gauge: value 0..1 on a semicircle */
g.gauge=function(x,y,r,v,label,c='blue',txt){const a=Math.PI*(1-U.clamp(v,0,1));const ex=x+r*Math.cos(a),ey=y-r*Math.sin(a);
  return `<g><path d="M${x-r},${y} A${r},${r} 0 0 1 ${x+r},${y}" style="fill:none;stroke:var(--line2);stroke-width:12;stroke-linecap:round"/><path d="M${x-r},${y} A${r},${r} 0 0 1 ${f1(ex)},${f1(ey)}" style="fill:none;stroke:var(--${c});stroke-width:12;stroke-linecap:round"/><line x1="${x}" y1="${y}" x2="${f1(x+(r-18)*Math.cos(a))}" y2="${f1(y-(r-18)*Math.sin(a))}" style="stroke:var(--edge);stroke-width:2.5;stroke-linecap:round"/><circle cx="${x}" cy="${y}" r="5" style="fill:var(--edge)"/>${g.T(x,y+22,txt||'',{a:'middle',cls:'b'})}${g.T(x,y+38,label,{a:'middle',cls:'m'})}</g>`};
})();
