/* 11 · Financial Frictions & Macro-Banking
   Based on the research topics of Jamilov, "Banking and Financial Macroeconomics" (Stockholm, 2026): financial accelerator,
   macro-banking (Gertler–Kiyotaki/Karadi), heterogeneous banks. All charts are toy versions computed in kit.js. */
(function(){const U=ML.U,E=ML.EC,F=E.F;
const ax=(g,P,ys,fmt,xs,xl)=>ys.map(v=>g.T(P.x-6,P.sy(v)+3,fmt(v),{a:'end',cls:'m',size:9.5})).join('')+xs.map(x=>g.T(P.sx(x),P.y+P.h+14,(xl!=null?xl:'Q')+x,{a:'middle',cls:'m',size:9.5})).join('');
const ON=E.accel({}),OFF=E.accel({nu:0}),NWON=E.accel({shock:'networth'}),NWOFF=E.accel({shock:'networth',nu:0});

/* ======================================================= external finance premium */
ML.add({id:'finance-premium',title:'Why Borrowing Costs More Than Saving',min:10,lvl:'Intermediate',
sub:'Lenders can’t see inside a borrower’s business, so outside money costs extra. That extra, the external finance premium, shrinks as the borrower’s own stake grows.',
keys:'external finance premium costly state verification townsend agency costs net worth collateral asymmetric information bernanke gertler',
learn:['Why lenders charge a premium','Costly state verification','Net worth lowers the premium','Why this matters for the whole economy'],
cheat:['Borrowers know more about their project than lenders (<b>asymmetric information</b>).','Townsend (1979): checking a borrower’s results costs money (<b>costly state verification</b>), so debt contracts audit only when the borrower says it can’t pay.','<b>External finance premium</b> = cost of outside funds − safe rate. It <b>falls as the borrower’s net worth rises</b> (more skin in the game).','Bernanke & Gertler (1989): net worth is procyclical → the premium is countercyclical → this amplifies cycles.'],
met:[['prem','Premium','scale'],['nw','Own stake','lock']],
draw(si,g){
  if(si===0)return g.actor(200,250,'Sari','orange',{s:1.4,sub:'knows her café’s real profits'})+g.actor(660,250,'Bank Nusa','blue',{s:1.4,sub:'sees only what Sari reports'})+g.A(270,230,590,230,{c:'gray',l:'“we made a loss this year”',w:2})+g.T(430,380,'To check, the bank must pay for an audit: that cost is priced into the loan.',{a:'middle',cls:'b'});
  const P=g.plot({x:110,y:50,w:560,h:330,xr:[0,1],yr:[0,.08],nx:5,ny:4,xl:'borrower’s own money ÷ project cost',yl:''});
  let s=P.svg+P.fn(x=>.07*Math.exp(-3.2*x)+.002,'red',{w:3,from:0,to:1})+ax(g,P,[0,.02,.04,.06,.08],v=>F.p(v,0),[],'')+[0,.25,.5,.75,1].map(x=>g.T(P.sx(x),P.y+P.h+14,F.p(x,0),{a:'middle',cls:'m',size:9.5})).join('')+g.T(P.x+4,P.y-8,'External finance premium (loan rate − safe rate)',{cls:'b'});
  if(si>=1)s+=P.pts([{x:.2,y:.07*Math.exp(-.64)+.002,c:'red'},{x:.6,y:.07*Math.exp(-1.92)+.002,c:'green'}],7)+g.pill(P.sx(.2)+50,P.sy(.07*Math.exp(-.64))-14,'thin stake: +3.9 pts','red')+g.pill(P.sx(.6)+30,P.sy(.07*Math.exp(-1.92))-18,'big stake: +1.2 pts','green');
  if(si===2)s+=g.panel(450,90,'Over the cycle',['boom: profits & asset prices ↑','→ net worth ↑ → premium ↓','bust: the reverse'],'yellow',{w:280});
  return s;
},
steps:[
 {k:'setup',t:'The lender can’t see inside',short:'Information',
  b:'Sari knows exactly how her café is doing; Bank Nusa only knows what she tells it. If she says “bad year, I can’t pay in full”, the bank must pay accountants to check. Robert Townsend (1979) called this <b>costly state verification</b>: the best contract is ordinary debt, with an audit only when the borrower defaults. Lenders price the expected audit and default costs into the loan.'},
 {k:'insight',t:'Skin in the game lowers the premium',short:'Net worth',m:{prem:'3.9 → 1.2 pts',nw:'20% → 60%'},
  b:'The extra cost of borrowing over the safe rate is the <b>external finance premium</b>. The more of her own money Sari puts in (her <b>net worth</b>), the less likely a default and audit, so the smaller the premium. In this illustrative curve, funding 20% herself costs about 3.9 points over the safe rate; funding 60% costs about 1.2.'},
 {k:'insight',t:'Why it matters for the cycle',short:'Cycle',
  b:'Net worth rises in booms (profits, higher asset prices) and falls in busts. So the premium is low exactly when things are good and high when they are bad. Bernanke and Gertler (1989) showed this makes investment swing more than it otherwise would. The next lesson puts a number on it.',
  ch:['+ Same mechanism as creditworthiness (lesson 2.5), now with a price on it']}
]});

/* ======================================================= financial accelerator */
ML.add({id:'financial-accelerator',title:'The Financial Accelerator',min:12,lvl:'Advanced',
sub:'Small shocks, big swings: asset prices move net worth, net worth moves the borrowing premium, the premium moves investment, and investment moves asset prices.',
keys:'financial accelerator BGG bernanke gertler gilchrist 1999 net worth amplification propagation monetary policy investment',
learn:['The accelerator loop','A rate cut with and without it','A pure net-worth shock','What BGG (1999) found'],
cheat:['Loop: rate cut → asset prices ↑ → borrowers’ <b>net worth</b> ↑ → premium ↓ → investment ↑ → asset prices ↑…','Bernanke, Gertler & Gilchrist (1999) built this into a New Keynesian model. A 25 bp rate cut raised output on impact by about 1.45% with the accelerator vs 0.77% without.','A transfer of wealth to borrowers moves the economy only when the accelerator is on.','Policy implication: watching credit spreads and balance sheets tells you how strong policy will be.'],
met:[['y','Output on impact','trend'],['amp','Amplification','scale']],
hero:1,
draw(si,g){
  if(si===0)return ['rate cut','asset prices ↑','net worth ↑','premium ↓','investment ↑'].map((t,i)=>{const a=i/5*Math.PI*2-Math.PI/2;return g.box(430+Math.cos(a)*230,240+Math.sin(a)*160,170,54,t,['orange','purple','green','red','blue'][i],{hot:1})}).join('')+g.T(430,245,'the accelerator',{a:'middle',cls:'b'});
  const ser=si===2?[NWOFF,NWON]:[OFF,ON],k=si===2?'y':'y',yr=si===2?[-.6,.1]:[0,.6];
  const P1=g.plot({x:80,y:40,w:330,h:330,xr:[0,16],yr,nx:4,ny:4,title:si===2?'Output after a hit to net worth (%)':'Output after a 25 bp cut (%)'});
  const P2=g.plot({x:480,y:40,w:330,h:330,xr:[0,16],yr:si===2?[-1.6,.2]:[0,1.6],nx:4,ny:4,title:'Investment (%)'});
  let s=P1.svg+P2.svg;
  ser.forEach((S,i)=>{const c=i?'green':'gray';s+=P1.line(S.slice(0,17).map(x=>[x.t,x.y]),c,{w:3,cls:i?'':'dash'})+P2.line(S.slice(0,17).map(x=>[x.t,x.inv]),c,{w:3,cls:i?'':'dash'})});
  s+=g.T(P1.sx(16)-4,P1.y+16,'— with accelerator',{a:'end',cls:'b',c:'green',size:10.5})+g.T(P1.sx(16)-4,P1.y+32,'- - without',{a:'end',cls:'b',c:'gray',size:10.5});
  s+=ax(g,P1,U.range(5).map(i=>yr[0]+(yr[1]-yr[0])*i/4),v=>v.toFixed(2),[0,4,8,12,16])+ax(g,P2,U.range(5).map(i=>(si===2?-1.6:0)+(si===2?1.8:1.6)*i/4),v=>v.toFixed(1),[0,4,8,12,16]);
  return s;
},
anim(si,t,g){if(si!==0)return '';const a=(t*.6)%(Math.PI*2)-Math.PI/2;return g.C(430+Math.cos(a)*140,240+Math.sin(a)*100,8,'yellow')},
steps:[
 {k:'setup',t:'The loop',short:'Loop',
  b:'Combine the premium from the last lesson with asset prices and you get a loop. A rate cut raises asset prices; borrowers’ net worth rises with them; the premium falls; firms invest more; more investment demand raises asset prices further. Bernanke, Gertler and Gilchrist (1999) called this the <b>financial accelerator</b>.'},
 {k:'insight',t:'A rate cut, with and without',short:'Rate cut',m:{y:`${ON[0].y.toFixed(2)}% vs ${OFF[0].y.toFixed(2)}%`,amp:`≈ ${(ON[0].y/OFF[0].y).toFixed(1)}×`},
  b:`In our toy version a 25 bp cut lifts output on impact by <b>${ON[0].y.toFixed(2)}%</b> with the accelerator and ${OFF[0].y.toFixed(2)}% without, and investment by about ${(ON[0].inv/OFF[0].inv).toFixed(1)}× as much. In the full BGG model the same cut raised output on impact by <b>1.45%</b> with the accelerator versus <b>0.77%</b> without: credit markets nearly double the punch of monetary policy.`},
 {k:'insight',t:'A shock that only works through balance sheets',short:'Net-worth shock',m:{y:`${NWON[2].y.toFixed(2)}% vs 0%`},
  b:'Now take wealth away from borrowers (a stock crash, a currency loss on dollar debt). With no financial frictions nothing happens: who owns wealth doesn’t change what gets produced. With the accelerator, the premium jumps and investment falls for years. In BGG, wealth transfers to entrepreneurs have no effect without the accelerator. This is also Fisher’s debt-deflation idea (lesson 4.4) in modern form.'},
 {k:'tradeoff',t:'What the model leaves out',short:'Limits',
  b:'In BGG the friction sits between firms and lenders, and banks are passive pipes. Real crises, like 2008, hit the banks themselves. The next lessons put the banks’ own balance sheets at the centre.',
  tip:['Lab','The Lab’s “Financial accelerator” tab lets you turn the accelerator up and down and add central-bank credit policy.']}
]});

/* ======================================================= credit spreads & risk shocks */
const GZ=[[2000,.4],[2001,.9],[2002,.6],[2003,-.3],[2004,-.4],[2005,-.2],[2006,-.3],[2007,.4],[2008,2.8],[2009,.6],[2010,-.1],[2011,.3],[2012,-.1],[2014,-.4],[2015,.5],[2016,.2],[2018,-.2],[2020,1.2],[2021,-.4],[2022,.4]];
ML.add({id:'credit-spreads',title:'Credit Spreads & Risk Shocks',min:9,lvl:'Advanced',
sub:'The gap between corporate and government borrowing costs is a thermometer for financial stress, and it moves before recessions.',
keys:'credit spreads excess bond premium gilchrist zakrajsek 2012 risk shocks christiano motto rostagno recession predictor',
learn:['What a credit spread measures','The excess bond premium','Risk shocks','Using spreads as an early warning'],
cheat:['<b>Credit spread</b> = yield on corporate bonds − yield on government bonds of the same maturity.','Gilchrist & Zakrajšek (2012) split it into expected default and an <b>excess bond premium</b> (lenders’ risk appetite). The EBP rises before recessions.','Christiano, Motto & Rostagno (2014): <b>risk shocks</b> (wider uncertainty about borrowers’ outcomes) widen spreads and drive a large share of business cycles in their model.','Spreads are the price version of the external finance premium.'],
met:[['ebp','Excess bond premium','alert']],
draw(si,g){
  if(si===0)return g.stack(200,60,150,360,[['Government bond yield',4,'blue'],['Expected default losses',1,'orange'],['Excess bond premium',.8,'red']],{total:6,title:'Corporate bond yield',fmt:v=>v+'%'})+g.panel(470,120,'Two parts of the spread',['expected losses: will firms default?','excess premium: how scared','  are lenders right now?'],'yellow',{w:320});
  const P=g.plot({x:90,y:50,w:640,h:330,xr:[2000,2022],yr:[-1,3],nx:11,ny:4,title:'Excess bond premium, US (stylised, percentage points)'});
  let s=P.svg+g.band(P,2001.2,2001.9,'gray','')+g.band(P,2007.9,2009.5,'gray','')+g.band(P,2020.1,2020.4,'gray','')+P.line([[2000,0],[2022,0]],'gray',{cls:'dash thin'})+P.line(GZ,'red',{w:3});
  s+=ax(g,P,[-1,0,1,2,3],v=>v,[2000,2004,2008,2012,2016,2020],'');
  if(si===2)s+=g.panel(110,70,'Risk shock',['outcomes become more uncertain','→ lenders demand more','→ spreads widen, investment falls'],'red',{w:280});
  return s+g.T(P.sx(2008.7),P.y+P.h-8,'recessions shaded',{a:'middle',cls:'m',size:9.5});
},
steps:[
 {k:'setup',t:'The spread',short:'Spread',m:{ebp:'+0.8 pt'},
  b:'A firm borrowing for 10 years pays more than the government does. Part of that gap covers expected defaults. Gilchrist and Zakrajšek (2012) showed that the rest, the <b>excess bond premium</b>, reflects how much risk lenders are willing to bear, and is the part that predicts the economy.'},
 {k:'history',t:'It moves first',short:'Early warning',m:{ebp:'spikes before & in recessions'},
  b:'The excess bond premium rose ahead of the 2001 recession, exploded in 2008 and jumped in 2020. When lenders become cautious, credit becomes expensive for everyone, investment drops, and a recession follows. (The chart is a stylised version of the published series; the Fed publishes the real one.)'},
 {k:'insight',t:'Risk shocks',short:'Risk shocks',
  b:'Christiano, Motto and Rostagno (2014) added <b>risk shocks</b> to a BGG model: news that borrowers’ outcomes have become more spread out, even with the same average. Lenders demand more, spreads widen and investment falls. In their estimates these shocks explain a large share of US business cycles.'}
]});

/* ======================================================= banks' net worth (Gertler-Kiyotaki) */
ML.add({id:'bank-net-worth',title:'When Banks’ Own Capital Is the Bottleneck',min:12,lvl:'Advanced',
sub:'Banks can only borrow a multiple of their own capital. Losses force them to shrink, fire sales lower prices, and losses grow again.',
keys:'gertler kiyotaki 2010 bank net worth leverage constraint moral hazard fire sale spiral intermediary asset pricing he krishnamurthy brunnermeier sannikov',
learn:['Why depositors limit bank leverage','A loss and the deleveraging spiral','Credit spreads come from bank capital','Intermediary asset pricing'],
cheat:['Gertler & Kiyotaki (2010): a banker could divert part of the assets, so depositors lend only if the bank keeps enough of its own capital → <b>assets ≤ φ × net worth</b>.','A loss of 2% of assets at 10× leverage wipes out 20% of capital → assets must shrink → fire sales lower prices → more losses.','When banks are short of capital, credit spreads rise for everyone.','He & Krishnamurthy (2013), Brunnermeier & Sannikov (2014): asset prices depend on intermediaries’ capital; crises are non-linear.'],
met:[['nw','Bank capital','lock'],['a','Bank lending','dollar']],
hero:1,
draw(si,g){
  if(si===0)return g.box(220,200,240,80,'Banker','blue',{hot:1,sub:'could run off with λ of assets'})+g.box(640,200,240,80,'Depositors','orange',{hot:1,sub:'lend only if that never pays'})+g.panel(240,300,'Result',['the bank must keep enough of its own capital','→ assets ≤ φ × net worth (here φ = 10)'],'yellow',{w:380});
  const S=E.bankSpiral({}),C=E.bankSpiral({cp:.5});
  const P1=g.plot({x:80,y:40,w:330,h:330,xr:[0,8],yr:[0,1.05],nx:4,ny:4,title:'Bank capital (start = 1)'}),P2=g.plot({x:480,y:40,w:330,h:330,xr:[0,8],yr:[0,11],nx:4,ny:4,title:'Credit to the economy'});
  let s=P1.svg+P2.svg+P1.line(S.map(r=>[r.r,r.N]),'red',{w:3})+P2.line(S.map(r=>[r.r,r.credit]),'red',{w:3});
  if(si===3)s+=P1.line(C.map(r=>[r.r,r.N]),'green',{w:3})+P2.line(C.map(r=>[r.r,r.credit]),'green',{w:3})+g.T(P2.sx(8)-4,P2.sy(C[8].credit)-8,'with central-bank credit',{a:'end',cls:'b',c:'green',size:10.5});
  s+=g.T(P2.sx(8)-4,P2.sy(S[S.length-1].credit)+18,'no help',{a:'end',cls:'b',c:'red',size:10.5});
  s+=ax(g,P1,[0,.25,.5,.75,1],v=>v.toFixed(2),[0,2,4,6,8],'round ')+ax(g,P2,[0,2.75,5.5,8.25,11],v=>v.toFixed(1),[0,2,4,6,8],'round ');
  if(si===2)s+=g.panel(120,250,'Spiral',['loss → sell assets','→ prices fall → more losses'],'red',{w:250});
  return s;
},
steps:[
 {k:'setup',t:'Why bank leverage is limited',short:'Constraint',
  b:'In Gertler and Kiyotaki’s model (2010) a banker could walk away with part of the bank’s assets. Depositors know this, so they only lend if the banker has enough of their own capital at stake that running away never pays. The result: a bank can hold assets of at most φ times its <b>net worth</b>. Bank capital becomes the bottleneck for credit to the whole economy.'},
 {k:'problem',t:'A small loss, a big shrink',short:'Loss',m:{nw:'−20%',a:'must shrink'},
  b:'At 10× leverage, a loss of just 2% of assets wipes out 20% of bank capital. To get back under the limit, banks must cut assets by far more than the loss: they stop lending and sell securities.'},
 {k:'problem',t:'The fire-sale spiral',short:'Spiral',m:{nw:`→ ${E.bankSpiral({}).slice(-1)[0].N.toFixed(2)}`},
  b:`When every bank sells at once, asset prices fall, which creates new losses on what they still hold, which forces more selling. In this toy run bank capital ends at about <b>${(E.bankSpiral({}).slice(-1)[0].N*100).toFixed(0)}%</b> of where it started and credit to the economy shrinks by more than half. He and Krishnamurthy (2013) and Brunnermeier and Sannikov (2014) show why such crises are non-linear: calm for years, then sudden collapse once bank capital is thin.`},
 {k:'solution',t:'The central bank steps in',short:'Credit policy',m:{a:'falls far less'},
  b:'If the central bank buys half of what banks are forced to sell, prices fall much less, bank capital survives better, and credit to the economy holds up (green). This is the idea behind <b>credit policy</b>, the next lesson.'}
]});

/* ======================================================= credit policy */
ML.add({id:'credit-policy',title:'Unconventional Policy: Central Bank Credit',min:10,lvl:'Advanced',
sub:'When banks are crippled, the central bank can lend to the economy itself. Gertler and Karadi model when that helps and what it costs.',
keys:'gertler karadi 2011 unconventional monetary policy credit policy central bank intermediation liquidity facilities del negro great escape',
learn:['Why policy rates are not enough in a bank crisis','The central bank as a lender','Efficiency costs','Evidence from 2008'],
cheat:['Gertler & Karadi (2011): the central bank can raise funds (reserves) and lend to firms directly or buy private assets; it isn’t limited by its own net worth the way banks are.','It is less efficient than banks at choosing borrowers, so it should do this <b>only in crises</b> when spreads are wide.','Del Negro, Eggertsson, Ferrero & Kiyotaki (2017): the Fed’s liquidity facilities in 2008 prevented a much deeper fall in output and prices in their model.','Difference from QE on government bonds (lesson 10.9): here the central bank takes <b>private credit risk</b>.'],
met:[['who','Lender','bank']],
draw(si,g){
  if(si===0)return g.box(200,150,220,64,'Savers','orange',{hot:1})+g.box(430,150,180,64,'Banks','blue',{hot:1,sub:'capital wiped out'})+g.box(660,150,200,64,'Firms','green',{hot:1})+g.A(310,150,340,150,{c:'edge'})+g.A(520,150,560,150,{c:'red',l:'✕'})+g.box(430,330,260,70,'Central bank','orange',{hot:1,sub:'lends or buys private debt'})+g.A(520,330,620,190,{c:'green',w:2.2,l:'credit'});
  if(si===1)return g.panel(110,100,'Benefit in a crisis',['not limited by its own net worth','spreads fall, investment recovers'],'green',{w:300})+g.panel(460,100,'Cost',['worse than banks at picking','  borrowers (efficiency cost)','risk on the central bank’s books','hard to exit'],'red',{w:300})+g.T(430,330,'Rule: use it when spreads are high, withdraw when they normalise.',{a:'middle',cls:'b'});
  return g.table(100,90,[{t:'2008–09 Fed facility (examples)',w:330,a:'l'},{t:'What it bought or lent against',w:320,a:'l'}],[{c:['Commercial Paper Funding Facility','firms’ short-term IOUs']},{c:['Term Asset-Backed Securities Loan Facility','car, student, card loans']},{c:['Mortgage-backed securities purchases','home loans (agency MBS)']},{c:['2020: Main Street Lending, corporate bond facilities','mid-size firm loans, corporate bonds']}],{rh:46});
},
steps:[
 {k:'setup',t:'When banks can’t lend',short:'Problem',m:{who:'banks: no'},
  b:'If bank capital is the bottleneck, cutting the policy rate doesn’t help much: banks still can’t expand. Gertler and Karadi (2011) asked: what if the central bank lends to the economy itself? It funds itself with reserves (lesson 10.2) and isn’t limited by a net-worth constraint the way banks are.'},
 {k:'tradeoff',t:'Benefits and costs',short:'Trade-off',m:{who:'central bank'},
  b:'Central-bank credit brings spreads down and props up investment, but the central bank is worse than banks at choosing good borrowers and takes credit risk onto its own books. In their model it pays to use it only in crises, when spreads are very high, and to withdraw it as they fall.'},
 {k:'history',t:'It happened',short:'2008 & 2020',
  b:'In 2008–09 and again in 2020 the Fed lent against or bought commercial paper, consumer-loan securities, mortgage bonds and even corporate bonds. Del Negro, Eggertsson, Ferrero and Kiyotaki (2017) estimate that without these liquidity facilities the 2008 recession would have been far deeper, with serious deflation.'}
]});

/* ======================================================= bank lending channel & heterogeneity */
ML.add({id:'bank-lending-channel',title:'The Bank Lending Channel & Heterogeneous Banks',min:10,lvl:'Advanced',
sub:'Monetary policy hits small, illiquid, thinly capitalised banks harder, and the mix of banks shapes the whole credit cycle.',
keys:'bank lending channel kashyap stein 2000 heterogeneous banks coimbra rey deposit market power egan hortacsu matvos bewley banks',
learn:['The bank lending channel','Why small, illiquid banks react more','Heterogeneous intermediaries and risk-taking','Deposit competition and fragility'],
cheat:['Kashyap & Stein (2000), using about a million bank observations: after a tightening, banks with <b>less liquid balance sheets</b> (especially small ones) cut lending more.','Coimbra & Rey (2024): when rates fall, riskier intermediaries grow their share; the <b>distribution</b> of banks drives financial cycles and stability.','Egan, Hortaçsu & Matvos (2017): deposit competition and uninsured depositors make some banks fragile.','Modern models (“Bewley banks”, HBANK) treat banks like heterogeneous households: each with its own capital and shocks.'],
met:[['cut','Lending cut after a hike','alert']],
draw(si,g){
  if(si===0)return g.bars(160,90,520,280,[1.2,3.4],{labels:['large, liquid bank','small, illiquid bank'],c:['blue','red'],fmt:v=>'−'+v.toFixed(1)+'%',gap:120,max:4})+g.T(430,70,'Loan growth after a 1-point rate hike (illustrative)',{a:'middle',cls:'b'});
  if(si===1)return g.bars(160,90,520,280,[30,45],{labels:['riskier banks’ share, high rates','riskier banks’ share, low rates'],c:['blue','red'],fmt:v=>v+'%',gap:120,max:60})+g.T(430,70,'Low rates shift lending toward risk-takers (illustrative)',{a:'middle',cls:'b'});
  return g.panel(110,100,'One “representative bank”',['every bank identical','policy hits all equally','no failures, no tails'],'gray',{w:300})+g.panel(460,100,'Heterogeneous banks',['size, capital, liquidity differ','weak tail fails first','policy has distributional effects','  across banks and regions'],'green',{w:300});
},
steps:[
 {k:'technique',t:'The bank lending channel',short:'Channel',m:{cut:'small banks: ≈ 3×'},
  b:'Beyond raising borrowing costs, a rate hike drains banks’ cheap deposits. Banks that can easily raise other funding or sell liquid securities keep lending; others must cut. Kashyap and Stein (2000) found the effect concentrated in banks with less liquid balance sheets, especially small ones. (Numbers in the chart are illustrative.)'},
 {k:'insight',t:'Who grows when rates are low',short:'Risk-taking',
  b:'Coimbra and Rey (2024) model many intermediaries that differ in how much risk they take. Low rates let the riskier ones expand faster, so the system as a whole becomes riskier even if no single bank changes its behaviour. The <b>mix</b> of banks, not just the average, matters for stability.'},
 {k:'recap',t:'From one bank to many',short:'Heterogeneity',
  b:'Older models had one representative bank. Newer ones (Corbae & D’Erasmo 2021; Begenau & Landvoigt 2022; Jamilov & Monacelli’s “Bewley banks”) give each bank its own capital, deposits and shocks, so some fail while others thrive. That lets policymakers ask who gets hurt by a rate hike or a capital rule, which a single bank can’t answer.'}
]});

/* ======================================================= reversal rate */
const RV=U.range(41).map(i=>{const r=.03-i*.001;return [r,E.reversal(r).lending]});
const RVpeak=RV.reduce((a,b)=>b[1]>a[1]?b:a),RVzero=RV.find(x=>x[0]<RVpeak[0]&&x[1]<0);
ML.add({id:'reversal-rate',title:'The Reversal Interest Rate',min:10,lvl:'Advanced',
sub:'Cut rates too far and banks’ margins collapse, their capital shrinks, and lending falls. Below the reversal rate, easing becomes tightening.',
keys:'reversal interest rate abadi brunnermeier koby negative rates bank margins deposit rates zero bound net interest income',
learn:['Two effects of a rate cut on banks','Why deposit rates get stuck at zero','Where the reversal rate is','What it means for negative rates and QE'],
cheat:['A rate cut gives banks <b>capital gains</b> on bonds but <b>squeezes margins</b> once deposit rates can’t fall further (people won’t accept much below 0%).','Abadi, Brunnermeier & Koby (2023): the <b>reversal interest rate</b> is the rate below which further cuts reduce bank lending.','It depends on bond holdings, how strict capital rules are, deposit-rate pass-through and initial bank capital.','It is not necessarily zero, and it creeps up the longer rates stay low. QE raises it, so use QE after rate cuts are exhausted.'],
met:[['rr','Reversal rate (toy)','scale']],
hero:1,
draw(si,g){
  if(si===0)return g.panel(110,100,'Good for banks',['bonds they hold gain value','borrowers default less'],'green',{w:300})+g.panel(460,100,'Bad for banks',['loan rates fall…','…but deposit rates are stuck near 0%','→ net interest margin shrinks'],'red',{w:300});
  const P=g.plot({x:100,y:50,w:600,h:330,xr:[-.01,.03],yr:[-1,.6],nx:4,ny:4,xl:'policy rate after the cut (start: 3%)',title:'Change in bank lending (%)'});
  let s=P.svg+P.line([[-.01,0],[.03,0]],'gray',{cls:'dash thin'})+P.line(RV,'purple',{w:3});
  s+=ax(g,P,[-1,-.6,-.2,.2,.6],v=>v.toFixed(1),[],'')+[-.01,0,.01,.02,.03].map(x=>g.T(P.sx(x),P.y+P.h+14,F.p(x,0),{a:'middle',cls:'m',size:9.5})).join('');
  if(si>=2&&RVzero)s+=g.R(P.sx(RVzero[0]),P.y,2,P.h,{fill:'var(--red)'})+g.pill(P.sx(RVzero[0]),P.y+16,'reversal ≈ '+F.p(RVzero[0],1),'red')+g.pill(P.sx(RVpeak[0]),P.sy(RVpeak[1])-16,'most lending','green');
  return s;
},
steps:[
 {k:'setup',t:'Two sides of a cut',short:'Effects',
  b:'A rate cut helps banks by raising the value of bonds they own. But it also lowers what they earn on loans, while the rate they pay depositors can’t go much below zero. Once deposit rates hit that floor, every further cut eats into the <b>net interest margin</b> (lesson 9.3).'},
 {k:'math',t:'Lending first rises, then falls',short:'Curve',
  b:'In this toy bank, cutting from 3% to 2% raises lending: cheaper credit plus bond gains. Below that, deposit rates are stuck at zero and the margin squeeze starts to dominate. Bank capital falls, and because lending depends on capital (lesson 11.4), lending falls.'},
 {k:'problem',t:'The reversal rate',short:'Reversal',m:{rr:RVzero?F.p(RVzero[0],1):'—'},
  b:`Abadi, Brunnermeier and Koby (2023) call the point where a cut becomes contractionary for lending the <b>reversal interest rate</b>. In this toy example it is about <b>${RVzero?F.p(RVzero[0],1):'—'}</b>, above zero. They show it depends on banks’ bond holdings, capital rules, deposit pass-through and starting capital, and that it creeps up the longer rates stay low. It is one reason the ECB and others were careful with negative rates.`}
]});

/* ======================================================= procyclical capital */
ML.add({id:'procyclical-capital',title:'Procyclical Capital Rules & Buffers',min:9,lvl:'Advanced',
sub:'Risk-based capital rules ask for more capital exactly when banks are losing it. Counter-cyclical buffers try to fix that.',
keys:'procyclicality capital regulation repullo suarez countercyclical capital buffer CCyB basel III macroprudential corbae derasmo twin defaults',
learn:['Why risk-weighted rules are procyclical','The credit crunch effect','The counter-cyclical buffer','Trade-offs in setting capital'],
cheat:['In a downturn, loans look riskier → higher risk weights → banks need <b>more</b> capital just as losses shrink it → they cut lending (Repullo & Suarez 2013).','<b>Counter-cyclical capital buffer</b> (Basel III, 0–2.5%): build it in booms, release it in busts.','Corbae & D’Erasmo (2021), Begenau & Landvoigt (2022): higher requirements make banks safer but can push lending to the unregulated shadow sector.','Mendicino et al. (2026): “twin defaults” of firms and banks raise the value of capital buffers.'],
met:[['req','Required capital','lock']],
draw(si,g){
  if(si===0)return ['recession','loans look riskier','risk weights ↑','need more capital','cut lending'].map((t,i)=>g.box(110+i*160,230,140,64,t,['blue','orange','red','purple','red'][i],{hot:1})+(i?g.A(110+i*160-82,230,110+i*160-72,230,{c:'edge'}):'')).join('')+g.T(430,140,'Procyclical capital requirements',{a:'middle',cls:'b',size:15});
  const P=g.plot({x:100,y:50,w:600,h:330,xr:[0,10],yr:[0,.14],nx:5,ny:4,title:'Capital requirement vs actual capital (% of risk-weighted assets)'});
  const req=x=>.08+(x>6?.02:0)+(si===2?(x<6?.025*Math.min(1,x/4):Math.max(0,.025-.025*(x-6))):0),act=x=>x<6?.11+x*.002:.11-(x-6)*.012;
  let s=P.svg+g.band(P,6,10,'gray','recession',{ly:P.h-10})+P.fn(act,'green',{w:3,from:0,to:10})+P.fn(req,'red',{w:3,from:0,to:10})+g.T(P.sx(1),P.sy(act(1))-10,'bank capital',{cls:'b',c:'green'})+g.T(P.sx(1),P.sy(req(1))+16,'requirement',{cls:'b',c:'red'});
  return s+ax(g,P,[0,.035,.07,.105,.14],v=>F.p(v,1),[0,2,4,6,8,10],'yr ');
},
steps:[
 {k:'problem',t:'The procyclical loop',short:'Problem',
  b:'Basel rules weight loans by their risk (lesson 9.5). In a recession borrowers look riskier, so the same loans need more capital, just as losses are eating capital. Banks respond by cutting lending, which deepens the recession. Repullo and Suarez (2013) showed risk-sensitive rules make this credit crunch worse.'},
 {k:'problem',t:'Squeezed from both sides',short:'Squeeze',m:{req:'rises in the bust'},
  b:'In the chart, capital (green) falls in the recession while the requirement (red) rises. When the lines get close, the only way to keep the ratio is to stop lending.'},
 {k:'solution',t:'The counter-cyclical buffer',short:'Buffer',m:{req:'+2.5% in boom, released in bust'},
  b:'Basel III added a <b>counter-cyclical capital buffer</b> of up to 2.5%: regulators raise it when credit is booming and release it in a downturn, so banks can absorb losses without cutting loans. Many countries released theirs in 2020. Research on heterogeneous banks (Corbae & D’Erasmo 2021; Begenau & Landvoigt 2022) also warns of the other side: very high requirements can push lending into less regulated shadow banks.'}
]});
})();
