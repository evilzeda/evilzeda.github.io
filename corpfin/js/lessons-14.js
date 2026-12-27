/* 14 · Venture Capital & Startup Rounds. BrewBot (fictional) builds robot baristas and raises a SAFE, then Series A, B and C.
   All figures are fictional and rounded. $M and millions of shares unless stated. Terms are simplified market conventions. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F;
const P=v=>F.p(v,1),P0=v=>F.p(v,0),M=v=>F.m(v),M1=v=>F.m(v,1),$=v=>F.d(v,2),X=v=>F.x(v,1),SH=v=>F.n(v,2)+'M';
/* ---------- fund economics ---------- */
const FUND=100,FEES=20,INV=FUND-FEES,NCO=25,TICK=INV/NCO;
const OUT=[[0,13,'red'],[1,6,'gray'],[3,4,'yellow'],[10,1,'blue'],[50,1,'green']];
const gross=OUT.reduce((s,[m,n])=>s+m*n*TICK,0),carry=Math.max(0,(gross-FUND)*.2),net=gross-carry;
/* ---------- rounds (solved iteratively: pool and SAFE shares depend on the price) ---------- */
const FOUND=8.0,SAFE={inv:1.5,cap:8,disc:.2};
function round(pre,inv,poolT,base){
  const before=Object.values(base.sh).reduce((a,b)=>a+b,0)+base.pool;let price=pre/before,poolAdd=0,safeSh=0;
  for(let i=0;i<200;i++){const npre=before+poolAdd+safeSh;price=pre/npre;if(base.safe)safeSh=base.safe.inv/Math.min(base.safe.cap/before,price*(1-base.safe.disc));poolAdd=poolT?Math.max(0,poolT*(npre+inv/price)-base.pool):0}
  return {pre,inv,post:pre+inv,price,safeSh,poolAdd,newSh:inv/price,before};
}
const T={sh:{Founders:FOUND},pool:0,safe:SAFE},tot=()=>Object.values(T.sh).reduce((a,b)=>a+b,0)+T.pool;
const HIST=[];const snap=(n,post)=>{const t=tot();HIST.push({n,post,t,f:T.sh.Founders/t,seed:(T.sh.Seed||0)/t,a:(T.sh.A||0)/t,b:(T.sh.B||0)/t,c:(T.sh.C||0)/t,pool:T.pool/t})};
snap('Founding',null);
const RA=round(16,6,.10,T);T.sh.Seed=RA.safeSh;T.pool+=RA.poolAdd;T.sh.A=RA.newSh;delete T.safe;snap('Series A',RA.post);
const capPx=SAFE.cap/FOUND,discPx=RA.price*(1-SAFE.disc);
const RB=round(60,20,0,T);T.sh.B=RB.newSh;snap('Series B',RB.post);
const RC=round(180,45,0,T);T.sh.C=RC.newSh;snap('Series C',RC.post);
const SHC={...T.sh,Pool:T.pool},TOT=tot();
/* option pool shuffle: what the founders would own if the pool came out of the post-money instead */
const noShufflePx=16/(FOUND+RA.safeSh),effPre=RA.price*(FOUND+RA.safeSh);
/* ---------- VC method ---------- */
const EXREV=100,EXX=4,EXV=EXREV*EXX,TGT=10,RET=(1-.25)*(1-.20),justPost=EXV*RET/TGT;
/* ---------- liquidation preferences (1x, non-participating, pari passu) ---------- */
const PREF=[['Seed',SAFE.inv,SHC.Seed],['Series A',RA.inv,SHC.A],['Series B',RB.inv,SHC.B],['Series C',RC.inv,SHC.C]];
const COMMON=SHC.Founders+SHC.Pool;
function water(E,part){
  if(part){const pr=PREF.reduce((s,p)=>s+p[1],0),pp=Math.min(E,pr),rest=Math.max(0,E-pr);
    const out=PREF.map(p=>pp*p[1]/pr+rest*p[2]/TOT);return {pref:out,founders:rest*SHC.Founders/TOT}}
  let conv=PREF.map(()=>false);
  for(let it=0;it<10;it++){
    const prefSum=PREF.reduce((s,p,i)=>s+(conv[i]?0:p[1]),0),paid=Math.min(E,prefSum),rest=E-paid;
    const csh=COMMON+PREF.reduce((s,p,i)=>s+(conv[i]?p[2]:0),0);
    const nc=PREF.map((p,i)=>rest/csh*p[2]>p[1]||(conv[i]&&rest/csh*p[2]>=p[1]*.999));
    if(nc.every((v,i)=>v===conv[i]))break;conv=nc}
  const prefSum=PREF.reduce((s,p,i)=>s+(conv[i]?0:p[1]),0),paid=Math.min(E,prefSum),rest=E-paid,csh=COMMON+PREF.reduce((s,p,i)=>s+(conv[i]?p[2]:0),0);
  return {pref:PREF.map((p,i)=>conv[i]?rest/csh*p[2]:paid*p[1]/(prefSum||1)),founders:rest/csh*SHC.Founders,conv};
}
const prefTot=PREF.reduce((s,p)=>s+p[1],0),EX0=100;
/* ---------- down round & anti-dilution ---------- */
const DPRE=120,DINV=30,Dpx=DPRE/TOT,Cpx=RC.price,Bsh=DINV/Cpx,Csh=DINV/Dpx,WApx=Cpx*(TOT+Bsh)/(TOT+Csh);
const cNew={none:SHC.C,wa:RC.inv/WApx,fr:RC.inv/Dpx};
const fAfter=k=>SHC.Founders/(TOT-SHC.C+cNew[k]+Csh);

/* ======================================================= the VC model */
ML.add({id:'vc-model',title:'How Venture Capital Works',min:9,lvl:'Beginner',
sub:'A fund backs many risky start-ups knowing most will fail. One or two huge winners pay for everything.',
keys:'venture capital fund limited partners general partners management fee carried interest 2 and 20 power law portfolio returns',
learn:['Who is in a VC fund','Fees and carried interest','The power law of returns','What VCs look for'],
cheat:['Limited partners (pension funds, endowments) commit money; general partners (the VC firm) invest it over ~10 years.','“2 and 20”: about 2% a year management fee and 20% of profits (carried interest).','Returns follow a power law: most start-ups fail and one or two outliers return the whole fund.','So VCs back companies that could become very large, not ones likely to be modestly profitable.'],
met:[['gm','Gross multiple','trend'],['nm','Net to LPs','dollar'],['top','Best company’s share','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(130,140,180,64,'Limited partners','blue',{sub:'pensions, endowments'}),g.box(430,140,200,64,'VC fund','purple',{sub:`${M(FUND)}, 10 years`,hot:1}),g.box(430,320,220,64,`${NCO} start-ups`,'green',{sub:`~${M1(TICK)} each`}),g.box(740,140,180,64,'General partners','orange',{sub:'the VC firm'}));
    s.push(g.A(222,140,328,140,{c:'blue',l:'capital',lt:'blue'}),g.A(430,174,430,286,{c:'green',l:'invest',lt:'green'}),g.A(648,140,532,140,{c:'orange',l:'pick & advise',lt:'orange'}));
  }else if(si===1){
    s.push(g.wf(70,60,560,300,[['Committed',FUND,'t'],['Fees (2% × 10)',-FEES],['Invested',INV,'t']],{fmt:v=>F.n(v,0),gap:50}));
    s.push(g.panel(660,80,'Carried interest',['20% of profits','above the capital','returned to LPs','= GPs’ real payday'],'orange',{w:180}));
  }else if(si===2){
    const vals=[];OUT.forEach(([m,n,c])=>{for(let i=0;i<n;i++)vals.push([m*TICK,c])});
    s.push(g.T(60,45,`Cash returned by each of the ${NCO} start-ups ($M)`,{cls:'b'}),g.bars(60,70,760,300,vals.map(v=>v[0]),{c:vals.map(v=>v[1]),fmt:v=>v?F.n(v,0):'0',gap:6,max:170}));
    s.push(g.panel(110,90,'Power law',['13 fail, 6 return their money','one 50x company returns',`${M(50*TICK)}: more than the fund`],'green',{w:300}));
  }else{
    s.push(g.table(80,60,[{t:'',w:300,a:'l'},{t:'$M',w:140}],[{c:['Returned by start-ups',M1(gross)]},{c:['Less carried interest (20% of profit)',M1(-carry)],cc:[null,'red']},{c:['To LPs',M1(net)],b:1,top:1},{c:['Net multiple',X(net/FUND)],tone:'green',b:1}],{rh:40}));
    s.push(g.panel(560,70,'So VCs ask',['can this be a $1B+','  company?','is the market huge?','why this team?'],'blue',{w:220}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Who is in a fund',short:'Structure',
  b:`Pension funds and endowments (<b>limited partners</b>) commit ${M(FUND)} to a fund run by a VC firm (the <b>general partners</b>). Over a few years the GPs invest in about ${NCO} start-ups, help them grow, and return the cash when they are sold or listed, typically within 10–12 years.`},
 {k:'math',t:'Fees and carry',short:'2 and 20',
  b:`A 2% annual fee over ten years uses ${M(FEES)} of the fund, so only ${M(INV)} is invested. The GPs also keep 20% of profits, the <b>carried interest</b>. To return a good multiple net of fees, the investments must do much better than that.`},
 {k:'insight',t:'The power law',short:'Outcomes',m:{gm:X(gross/INV),top:P0(50*TICK/gross)},
  b:`Most start-ups fail. In this fund 13 return nothing and only five do better than 1x, but one company returns 50x: ${M(50*TICK)}, ${P0(50*TICK/gross)} of all the money back. A VC’s job is to own the outliers, so every investment must have a chance of becoming one.`},
 {k:'recap',t:'What LPs get',short:'Net',m:{nm:X(net/FUND)},
  b:`After carry, LPs get ${M(net)}: <b>${X(net/FUND)}</b> their money, a good result for a 10-year illiquid fund. That is why VCs prefer a small chance of a huge win to a high chance of a modest one, and why start-up valuations look strange to someone trained on DCFs.`}
]});

/* ======================================================= pre & post money */
ML.add({id:'pre-post-money',title:'Pre-Money, Post-Money & the Option Pool',min:10,lvl:'Intermediate',
sub:'Post-money = pre-money + new money. The investor’s share is new money ÷ post-money. Watch where the option pool comes from.',
keys:'pre-money valuation post-money valuation price per share fully diluted shares option pool shuffle employee stock options series a',
learn:['Pre-money and post-money','Price per share on a fully diluted basis','Ownership after the round','The option pool shuffle'],
cheat:['Post-money = pre-money + investment. Investor ownership = investment ÷ post-money.','Price per share = pre-money ÷ fully diluted shares before the round (including options and the pool).','Investors usually require an employee option pool sized on the post-money but created before the round.','So the pool dilutes only the existing holders: the effective pre-money is lower than the headline.'],
met:[['pre','Pre-money','dollar'],['post','Post-money','dollar'],['own','Series A owns','pie'],['px','Price / share','hash']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(160,200,200,70,'Pre-money','blue',{sub:M(RA.pre)}),g.box(330,200,36,36,'+','gray',{flat:1}),g.box(490,200,200,70,'New money','green',{sub:M(RA.inv)}),g.box(660,200,36,36,'=','gray',{flat:1}),g.box(770,200,150,70,'Post-money','purple',{sub:M(RA.post),hot:1}));
    s.push(g.T(430,320,`Series A owns ${M(RA.inv)} ÷ ${M(RA.post)} = ${P(RA.inv/RA.post)}`,{a:'middle',cls:'b'}));
  }else if(si===1){
    s.push(g.table(80,60,[{t:'Fully diluted, after Series A',w:260,a:'l'},{t:'Shares (M)',w:120},{t:'%',w:100},{t:'Value at $'+RA.price.toFixed(2),w:150}],[
      ...[['Founders',FOUND],['SAFE (seed)',RA.safeSh],['New option pool',RA.poolAdd],['Series A',RA.newSh]].map(([n,v])=>({c:[n,F.n(v,2),P(v/(RA.before+RA.safeSh+RA.poolAdd+RA.newSh)),M1(v*RA.price)],hi:n==='Series A'})),
      {c:['Total',F.n(RA.before+RA.safeSh+RA.poolAdd+RA.newSh,2),'100%',M(RA.post)],b:1,top:1}],{rh:38}));
    s.push(g.T(80,325,`Price per share = pre-money ${M(RA.pre)} ÷ ${F.n(RA.before+RA.safeSh+RA.poolAdd,2)}M shares before the money = ${$(RA.price)}`,{cls:'m'}));
  }else{
    s.push(g.bars(130,80,300,280,[RA.pre,effPre],{labels:['Headline pre-money','Effective pre-money'],c:['blue','orange'],fmt:v=>M1(v),gap:60,max:20}));
    s.push(g.panel(500,90,'Option pool shuffle',[`pool = 10% of post-money`,`created before the round:`,`its ${M1(RA.poolAdd*RA.price)} comes out of`,`the founders’ pre-money`,`→ effective pre ${M1(effPre)}`],'orange',{w:300}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Pre plus new money',short:'Post-money',m:{pre:M(RA.pre),post:M(RA.post),own:P(RA.inv/RA.post)},
  b:`BrewBot agrees a Series A at a <b>pre-money</b> valuation of ${M(RA.pre)}. Investors put in ${M(RA.inv)}, so the <b>post-money</b> value is ${M(RA.post)} and they own ${M(RA.inv)} ÷ ${M(RA.post)} = <b>${P(RA.inv/RA.post)}</b>.`},
 {k:'math',t:'From valuation to price per share',short:'Price',m:{px:$(RA.price)},
  b:`The price per share is the pre-money divided by all shares that exist just before the money arrives, counted <b>fully diluted</b>: founders, the converting SAFE (next lesson) and the new option pool. That gives <b>${$(RA.price)}</b>; Series A buys ${F.n(RA.newSh,2)}M new shares.`},
 {k:'problem',t:'The option pool shuffle',short:'Pool',
  b:`Investors require a pool for future hires equal to 10% of the post-money, created <i>before</i> they invest. The ${F.n(RA.poolAdd,2)}M pool shares dilute only the founders and seed investor, so the headline ${M(RA.pre)} pre-money is effectively <b>${M1(effPre)}</b> for them. Founders negotiate the pool size as hard as the valuation.`}
]});

/* ======================================================= SAFEs */
ML.add({id:'safes',title:'SAFEs & Convertible Notes',min:9,lvl:'Intermediate',
sub:'Early money without setting a price: it converts into shares at the next round, at a capped or discounted price.',
keys:'safe simple agreement for future equity convertible note valuation cap discount conversion seed funding',
learn:['What a SAFE is','Valuation cap vs discount','How BrewBot’s SAFE converts','Convertible notes: the debt version'],
cheat:['SAFE: money now for shares later, at the next priced round. No interest, no maturity.','Valuation cap: converts as if the company were worth at most the cap. Discount: converts at e.g. 20% below the round price.','The investor gets whichever gives the lower price (more shares).','Convertible notes are similar but are loans with interest and a maturity date.'],
met:[['cp','Cap price','target'],['dp','Discount price','scale'],['ss','Shares received','hash']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.timeline(110,170,640,[['SAFE signed','$1.5M, cap $8M'],['Company grows','no price set'],['Series A','priced round'],['SAFE converts','into shares']],{done:3,c:'purple'}));
    s.push(g.T(110,90,'BrewBot raises seed money without agreeing a valuation',{cls:'b'}));
  }else if(si===1){
    s.push(g.bars(130,80,320,280,[capPx,discPx,RA.price],{labels:['Cap price','Discount price','Series A price'],c:['green','orange','gray'],fmt:v=>$(v),gap:40,max:1.8}));
    s.push(g.panel(510,90,'Two prices',[`cap: $8M ÷ ${F.n(FOUND,1)}M = ${$(capPx)}`,`discount: ${$(RA.price)} × 80% = ${$(discPx)}`,'SAFE takes the lower:',`→ ${$(Math.min(capPx,discPx))}`],'blue',{w:290}));
  }else{
    s.push(g.table(80,70,[{t:'',w:280,a:'l'},{t:'SAFE investor',w:160}],[{c:['Invested',M1(SAFE.inv)]},{c:['Conversion price',$(Math.min(capPx,discPx))]},{c:['Shares received',SH(RA.safeSh)]},{c:['Worth at Series A price',M1(RA.safeSh*RA.price)],b:1,tone:'green'},{c:['Paper gain',X(RA.safeSh*RA.price/SAFE.inv)]}],{rh:38}));
    s.push(g.panel(560,80,'Convertible note',['a loan that converts','+ interest (e.g. 6%)','+ maturity date','same cap & discount'],'orange',{w:220}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Money now, price later',short:'SAFE',
  b:`At the seed stage nobody can value BrewBot sensibly. A <b>SAFE</b> (simple agreement for future equity) lets an angel invest ${M1(SAFE.inv)} now and receive shares at the next priced round. It protects the early investor with a <b>valuation cap</b> of $8M and a <b>20% discount</b>.`},
 {k:'math',t:'Cap or discount?',short:'Conversion',m:{cp:$(capPx),dp:$(discPx)},
  b:`At Series A the cap implies ${$(capPx)} a share (cap ÷ shares before the round), the discount ${$(discPx)}. The investor gets the lower price. The cap wins because BrewBot’s value grew well beyond $8M: the reward for backing it early.`},
 {k:'recap',t:'The result',short:'Shares',m:{ss:SH(RA.safeSh)},
  b:`The SAFE converts into ${SH(RA.safeSh)} shares worth ${M1(RA.safeSh*RA.price)} at the Series A price. A <b>convertible note</b> works the same way but is formally a loan, so it also accrues interest and has a maturity date.`}
]});

/* ======================================================= cap table */
ML.add({id:'cap-table',title:'The Cap Table Through Series A, B and C',min:10,lvl:'Intermediate',
sub:'Each round sells a slice of the company. Founders own less of a much bigger pie.',
keys:'cap table capitalization table dilution series a series b series c ownership founders stake up round valuation step-up',
learn:['Building a cap table round by round','Dilution per round','Founders’ stake: smaller share, bigger value','Price per share step-ups'],
cheat:['Each round: new shares = investment ÷ price per share; everyone else is diluted proportionally.','Dilution per round = investment ÷ post-money (plus any pool top-up).','In an up round, the founders’ percentage falls but the value of their stake rises.','Step-up = this round’s price ÷ last round’s price.'],
met:[['fo','Founders own','pie'],['fv','Founders’ stake worth','dollar'],['su','Price step-up','trend']],
draw(si,g){
  const s=[];
  const parts=[['Founders','f','blue'],['Seed','seed','yellow'],['Series A','a','green'],['Series B','b','orange'],['Series C','c','purple'],['Option pool','pool','gray']];
  const show=si===0?2:si===1?3:4;
  HIST.slice(0,show).forEach((h,i)=>{const x=110+i*190;s.push(g.stack(x,70,90,300,parts.map(([l,k,c])=>[l,h[k],c]).filter(p=>p[1]>0),{title:h.n,labels:false,fmt:v=>P0(v),total:1}),g.T(x+45,392,h.post?'post '+M(h.post):'',{a:'middle',cls:'m'}))});
  parts.forEach(([l,k,c],i)=>s.push(g.R(110+i*115,430,12,12,{fill:`var(--${c})`}),g.T(128+i*115,440,l,{cls:'m'})));
  return s.join('');
},
steps:[
 {k:'setup',t:'After the Series A',short:'Series A',m:{fo:P(HIST[1].f),fv:M1(HIST[1].f*RA.post)},
  b:`The founders started with 100%. After the SAFE converts, the pool is created and Series A invests, they own <b>${P(HIST[1].f)}</b>, worth ${M1(HIST[1].f*RA.post)} at the post-money valuation.`},
 {k:'math',t:'Series B',short:'Series B',m:{fo:P(HIST[2].f),fv:M1(HIST[2].f*RB.post),su:X(RB.price/RA.price)},
  b:`BrewBot raises ${M(RB.inv)} at ${M(RB.pre)} pre-money. The price per share rises from ${$(RA.price)} to ${$(RB.price)} (${X(RB.price/RA.price)} step-up). Everyone is diluted by ${P0(RB.inv/RB.post)}: founders now own ${P(HIST[2].f)}, worth ${M1(HIST[2].f*RB.post)}.`},
 {k:'insight',t:'Series C: less of a bigger pie',short:'Series C',m:{fo:P(HIST[3].f),fv:M1(HIST[3].f*RC.post),su:X(RC.price/RB.price)},
  b:`A ${M(RC.inv)} Series C at ${M(RC.pre)} pre-money leaves the founders with <b>${P(HIST[3].f)}</b>, but their stake is now worth <b>${M1(HIST[3].f*RC.post)}</b> on paper. Dilution is fine when the value per share rises faster. The next lessons show why “on paper” matters.`}
]});

/* ======================================================= VC method */
ML.add({id:'vc-method',title:'The VC Method of Valuation',min:9,lvl:'Intermediate',
sub:'Work backwards from a possible exit: what can the investor pay today and still make its target multiple?',
keys:'vc method venture capital valuation exit value target return multiple retention ratio dilution post-money first chicago method',
learn:['Estimating an exit value','Target multiples by stage','Allowing for future dilution','From exit to today’s post-money'],
cheat:['Exit value = exit-year revenue (or earnings) × a multiple from comparable companies.','Target multiple reflects the high failure rate: often 10x+ at Series A, 3–5x at later stages.','Retention = share of ownership left after future rounds (e.g. 75% × 80%).','Post-money today = exit value × retention ÷ target multiple.'],
met:[['ev','Exit value','trend'],['jp','Justified post-money','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,140,200,64,'Year-6 revenue','blue',{sub:M(EXREV)}),g.box(330,140,36,36,'×','gray',{flat:1}),g.box(480,140,180,64,'Exit multiple','orange',{sub:EXX+'x revenue'}),g.box(630,140,36,36,'=','gray',{flat:1}),g.box(750,140,160,64,'Exit value','green',{sub:M(EXV),hot:1}));
    s.push(g.T(430,260,'Multiple from comparable listed robotics and food-tech companies (module 06.9).',{a:'middle',cls:'m'}));
  }else{
    s.push(g.wf(70,60,580,300,[['Exit value',EXV,'t'],['Dilution from\nB and C',-(EXV*(1-RET))],['Series A\nshare base',EXV*RET,'t'],['÷ 10x target',-(EXV*RET-justPost)],['Justified\npost-money',justPost,'t']],{fmt:v=>F.n(v,0),gap:24}));
    if(si===2)s.push(g.panel(680,80,'Negotiated',[`post-money ${M(RA.post)}`,`implied multiple`,`  ${X(EXV*RET/RA.post)}`],'blue',{w:160}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Start from the exit',short:'Exit',m:{ev:M(EXV)},
  b:`A DCF of a loss-making start-up is mostly guesswork. The VC method starts at the end: if BrewBot reaches ${M(EXREV)} of revenue in six years and sells at ${EXX}x revenue, it could be worth <b>${M(EXV)}</b>.`},
 {k:'math',t:'Work backwards',short:'Backwards',m:{jp:M(justPost)},
  b:`Series A expects to be diluted by later rounds (about 25% in B, 20% in C), keeping ${P0(RET)} of its stake. It targets 10x because most of its bets fail. So today’s post-money can be at most ${M(EXV)} × ${P0(RET)} ÷ 10 = <b>${M(justPost)}</b>.`},
 {k:'tradeoff',t:'Negotiation sets the price',short:'Deal',
  b:`The round closed at ${M(RA.post)} post-money: inside the investor’s limit, implying ${X(EXV*RET/RA.post)} if the plan works. Competition between VCs for hot companies pushes prices up; scarce funding pushes them down.`}
]});

/* ======================================================= liquidation preferences */
ML.add({id:'liquidation-preference',title:'Liquidation Preferences: Who Gets Paid in an Exit',min:11,lvl:'Advanced',
sub:'Preferred shares get their money back before common shares. In a modest exit that can leave founders with little.',
keys:'liquidation preference 1x non-participating participating preferred stock common stock exit waterfall founders payout seniority pari passu',
learn:['Preferred vs common shares','1x non-participating preference','Participating preference','The exit waterfall'],
cheat:['VC shares are preferred: on a sale they first get back their investment (1x), before common holders (founders, staff).','Non-participating: each investor takes the larger of its preference or its share as if converted to common.','Participating: takes the preference AND its share of what is left (“double dip”).','Headline valuations assume everyone is common; in a sale below the last post-money, payouts differ a lot.'],
met:[['ex','Exit value','dollar'],['fp','Founders receive','user'],['fs','Founders’ share of exit','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    const w=water(EX0,false);
    s.push(g.table(60,60,[{t:`Sale for ${M(EX0)}`,w:220,a:'l'},{t:'Invested',w:110},{t:'Owns',w:90},{t:'Takes',w:120},{t:'Receives',w:120}],[
      ...PREF.map((p,i)=>({c:[p[0],M1(p[1]),P0(p[2]/TOT),w.conv[i]?'converts':'1x pref',M1(w.pref[i])]})),
      {c:['Founders (common)','—',P0(SHC.Founders/TOT),'what is left',M1(w.founders)],b:1,tone:'yellow'},{c:['Option pool (common)','—',P0(SHC.Pool/TOT),'what is left',M1(EX0-w.pref.reduce((a,b)=>a+b,0)-w.founders)]}],{rh:36}));
    s.push(g.T(60,348,`Preferences total ${M1(prefTot)}. Founders own ${P0(SHC.Founders/TOT)} but get ${P0(w.founders/EX0)} of the money.`,{cls:'b'}));
  }else{
    const Pl=g.plot({x:100,y:60,w:540,h:300,xr:[0,400],yr:[0,140],nx:8,ny:7,title:'founders receive ($M), by sale price'});
    s.push(Pl.svg,g.T(Pl.x+Pl.w,Pl.y+Pl.h+30,'sale price ($M) →',{a:'end',cls:'m'}));
    [0,100,200,300,400].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,F.n(v),{a:'middle',cls:'m'})));[0,35,70,105,140].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,F.n(v),{a:'end',cls:'m'})));
    s.push(Pl.fn(e=>e*SHC.Founders/TOT,'gray',{cls:'dash'}),g.T(Pl.sx(390),Pl.sy(390*SHC.Founders/TOT)-8,'if all common',{a:'end',cls:'m'}));
    s.push(Pl.fn(e=>water(e,false).founders,'blue',{w:2.5,n:200}),g.T(Pl.sx(400)+6,Pl.sy(water(400,false).founders)+4,'1x non-part.',{cls:'b',c:'blue'}));
    if(si===2)s.push(Pl.fn(e=>water(e,true).founders,'red',{w:2.5,n:200}),g.T(Pl.sx(400)+6,Pl.sy(water(400,true).founders)+14,'participating',{cls:'b',c:'red'}));
    s.push(Pl.line([[prefTot,0],[prefTot,140]],'orange',{cls:'dot'}),g.T(Pl.sx(prefTot)+4,Pl.y+14,`prefs ${M1(prefTot)}`,{cls:'m',c:'orange'}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'A disappointing sale',short:'Waterfall',m:{ex:M(EX0),fp:M1(water(EX0,false).founders),fs:P0(water(EX0,false).founders/EX0)},
  b:`BrewBot stalls and is sold for ${M(EX0)}, less than half the ${M(RC.post)} Series C post-money. Investors hold <b>preferred</b> shares with a 1x preference: each takes its money back first, unless converting to common pays more. Founders own ${P0(SHC.Founders/TOT)} but receive only <b>${M1(water(EX0,false).founders)}</b>.`},
 {k:'insight',t:'Payout across exit values',short:'Payoff',
  b:`Below ${M1(prefTot)} the founders get nothing. Above it they receive the leftovers, and as the price rises investors convert one by one until, in a big exit, everyone shares pro rata as if all common (dashed line). Preferences matter in modest outcomes, which are the most common ones.`},
 {k:'tradeoff',t:'Participating preferred',short:'Participating',
  b:'With <b>participating</b> preferred, investors take their money back <i>and</i> their share of the rest, so founders get less at every exit value. Founder-friendly markets use 1x non-participating; tough markets bring participation, multiples above 1x, or senior preferences for the latest round.'}
]});

/* ======================================================= down rounds */
ML.add({id:'anti-dilution',title:'Down Rounds & Anti-Dilution Protection',min:10,lvl:'Advanced',
sub:'When a new round prices below the last one, earlier investors’ protection shifts dilution onto founders and staff.',
keys:'down round anti-dilution full ratchet broad-based weighted average conversion price price protection series d recapitalization pay to play',
learn:['What a down round is','Full ratchet','Broad-based weighted average','Who bears the dilution'],
cheat:['Down round: new shares priced below the previous round’s price.','Anti-dilution lowers the earlier investors’ conversion price, giving them more shares.','Full ratchet: conversion price falls all the way to the new price (harsh).','Broad-based weighted average: CP₂ = CP₁ × (A + B) ÷ (A + C), with A = shares before, B = shares the new money would buy at CP₁, C = shares actually issued (the market norm).'],
met:[['cp','Series C price','hash'],['dp','Series D price','alert'],['fo','Founders after','user']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.bars(130,80,360,280,[RA.price,RB.price,RC.price,Dpx],{labels:['Series A','Series B','Series C','Series D'],c:['green','orange','purple','red'],fmt:v=>$(v),gap:30,max:10}));
    s.push(g.panel(560,90,'Series D',[`pre-money ${M(DPRE)}`,`raise ${M(DINV)}`,`price ${$(Dpx)}`,`${P0(1-Dpx/Cpx)} below Series C`],'red',{w:240}));
  }else if(si===1){
    s.push(g.table(60,70,[{t:'Series C protection',w:260,a:'l'},{t:'New conversion price',w:170},{t:'Series C shares (M)',w:160},{t:'Founders own',w:140}],[
      {c:['None',$(Cpx),F.n(cNew.none,2),P(fAfter('none'))]},
      {c:['Broad-based weighted average',$(WApx),F.n(cNew.wa,2),P(fAfter('wa'))],tone:'yellow'},
      {c:['Full ratchet',$(Dpx),F.n(cNew.fr,2),P(fAfter('fr'))],cc:[null,null,null,'red']}],{rh:42}));
    s.push(g.T(60,260,`Weighted average: ${$(Cpx)} × (${F.n(TOT,1)} + ${F.n(Bsh,1)}) ÷ (${F.n(TOT,1)} + ${F.n(Csh,1)}) = ${$(WApx)}`,{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Ways out',['new pool grants to keep staff','“pay-to-play”: investors who','  skip the round lose protection','recap: reset the cap table'],'blue',{w:340}),g.panel(450,80,'Lessons',['high valuations are not free:','they raise the bar for the next','round and arm the protections','that bite in a down round'],'orange',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'A down round',short:'Down round',m:{cp:$(Cpx),dp:$(Dpx)},
  b:`Growth slows and BrewBot needs ${M(DINV)} more. The best offer values it at ${M(DPRE)} pre-money: <b>${$(Dpx)}</b> a share, ${P0(1-Dpx/Cpx)} below the Series C price of ${$(Cpx)}. Series C bought at a price the company has not lived up to.`},
 {k:'math',t:'Anti-dilution kicks in',short:'Protection',m:{fo:P(fAfter('wa'))},
  b:`Series C’s terms lower its conversion price. With the usual <b>broad-based weighted average</b> it falls to ${$(WApx)}, giving Series C ${F.n(cNew.wa-cNew.none,2)}M extra shares; founders drop to ${P(fAfter('wa'))}. Under a <b>full ratchet</b> it would fall all the way to ${$(Dpx)}, and founders to ${P(fAfter('fr'))}.`},
 {k:'recap',t:'Living with it',short:'Recap',
  b:'The extra shares come out of founders, staff and any investor without protection. Companies respond with fresh option grants, pay-to-play terms or a full recapitalisation. The bigger the last valuation, the harder the fall.'}
]});
})();
