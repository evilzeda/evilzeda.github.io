/* 09 · Commercial Banks: How They Operate
   Bank Nusa numbers come from the bank model in kit.js ($ millions). Indonesian rules cited in sources.js. */
(function(){const U=ML.U,E=ML.EC,F=E.F;
const B0=E.bankInit(),R0=E.bankRatios(B0),B1=E.bankStep(B0,{}),R1=E.bankRatios(B1);
const tacct=(g,x,y,w,title,L,R,o={})=>{const h=o.h||230,half=w/2;let s=g.R(x,y,w,h,{rx:10,fill:'var(--bg)',stroke:'var(--edge)',sw:1.5})+g.T(x+half,y+24,title,{a:'middle',cls:'b'})+g.L([[x+10,y+36],[x+w-10,y+36]],'ink')+g.L([[x+half,y+36],[x+half,y+h-10]],'ink')+g.T(x+half/2,y+56,'Assets',{a:'middle',cls:'m'})+g.T(x+half*1.5,y+56,'Liabilities & equity',{a:'middle',cls:'m'});
  L.forEach(([l,v,c],i)=>{s+=g.T(x+12,y+84+i*24,l,{cls:'b',c,size:11})+g.T(x+half-10,y+84+i*24,v,{a:'end',cls:'b',size:11})});
  R.forEach(([l,v,c],i)=>{s+=g.T(x+half+12,y+84+i*24,l,{cls:'b',c,size:11})+g.T(x+w-12,y+84+i*24,v,{a:'end',cls:'b',size:11})});return s};
const bsL=b=>[['Reserves at CB',F.n(b.R),'blue'],['Government bonds',F.n(b.S),'purple'],['Loans',F.n(b.L),'green'],['Other',F.n(b.O),null]],bsR=b=>[['Deposits',F.n(b.D),'orange'],['Borrowings',F.n(b.B),'pink'],['Equity (capital)',F.n(b.K),'red']];

/* ======================================================= what banks do */
ML.add({id:'what-banks-do',title:'What a Commercial Bank Does',min:9,lvl:'Beginner',
sub:'Banks take deposits, make loans and move payments. Along the way they transform short, safe savings into long, risky loans.',
keys:'commercial bank intermediation maturity transformation liquidity transformation payments bri mandiri bca bni bpr',
learn:['The three jobs of a bank','The three transformations','Kinds of banks','Why banks are special'],
cheat:['Jobs: take <b>deposits</b>, make <b>loans</b>, run <b>payments</b>.','Transformations: <b>maturity</b> (short deposits → long loans), <b>liquidity</b> (cash on demand → illiquid loans), <b>risk & size</b> (many small safe savings → fewer big risky loans).','Kinds in Indonesia: commercial banks (bank umum), rural banks (BPR), Islamic banks (bank syariah), digital banks.','Banks are special because their deposits are money (lesson 3.2) and runs can spread.'],
met:[['job','Job','check']],
draw(si,g){
  if(si===0){return g.actor(150,240,'savers','orange',{s:1.3,sub:'deposit $'})+g.box(430,240,200,90,'Bank Nusa','blue',{hot:1,sub:'deposits · loans · payments'})+g.actor(710,240,'borrowers','green',{s:1.3,sub:'Sari, firms, homes'})+g.A(210,220,325,220,{c:'orange',l:'deposits'})+g.A(535,220,650,220,{c:'green',l:'loans'})+g.A(650,270,535,270,{c:'green',l:'repay + interest'})+g.A(325,270,210,270,{c:'orange',l:'interest'})}
  if(si===1){return [['Maturity','deposits: on demand','loans: 5–20 years','purple'],['Liquidity','deposits: cash any time','loans: hard to sell','blue'],['Risk & size','many small, safe savings','fewer, bigger, risky loans','red']].map(([t,a,b,c],i)=>g.box(160+i*270,150,230,64,t,c,{hot:1})+g.T(160+i*270,230,a,{a:'middle',cls:'m'})+g.A(160+i*270,240,160+i*270,280,{c:'edge'})+g.T(160+i*270,300,b,{a:'middle',cls:'b'})).join('')}
  return g.table(120,90,[{t:'Type (Indonesia)',w:220,a:'l'},{t:'What it does',w:400,a:'l'}],[{c:['Commercial bank (bank umum)','deposits, loans, payments, FX for everyone']},{c:['Rural bank (BPR)','small local loans and savings']},{c:['Islamic bank (bank syariah)','profit-sharing and sale contracts instead of interest']},{c:['Digital bank','same licence, branch-free, app-based']}],{rh:46});
},
steps:[
 {k:'setup',t:'Three jobs',short:'Jobs',m:{job:'deposits · loans · payments'},
  b:'Bank Nusa does three things. It takes <b>deposits</b> from savers and pays them interest. It makes <b>loans</b> to Sari, to firms and to home buyers and charges them more interest. And it moves <b>payments</b> between accounts. The gap between the two interest rates is most of its income (lesson 9.3).'},
 {k:'insight',t:'Three transformations',short:'Transform',
  b:'Savers want their money safe and available any day. Borrowers want big sums for many years. A bank sits in between and transforms one into the other: <b>maturity</b> (short to long), <b>liquidity</b> (cash on demand to loans that are hard to sell) and <b>risk</b> (many small safe savings into a few risky loans). That is useful for the economy, and it is exactly what makes banks fragile (lesson 9.6).'},
 {k:'recap',t:'Kinds of banks',short:'Kinds',
  b:'In Indonesia, commercial banks (bank umum) do all of this at national scale; rural banks (BPR) serve local communities; Islamic banks replace interest with profit-sharing and sale contracts; digital banks run the same business through an app. Their deposits are money (lesson 3.2), which is why banks are regulated more heavily than almost any other business (lesson 9.8).'}
]});

/* ======================================================= balance sheet */
ML.add({id:'bank-balance-sheet',title:'A Bank’s Balance Sheet',min:10,lvl:'Beginner',
sub:'Everything a bank owns and owes on one page. Deposits are its debts; loans are its assets; capital is the thin cushion between.',
keys:'bank balance sheet assets liabilities equity reserves loans deposits leverage',
learn:['Assets: reserves, bonds, loans','Liabilities: deposits and borrowings','Equity: the cushion','Leverage: why a small loss matters'],
cheat:['<b>Assets</b>: reserves at the central bank (cash), government bonds, loans, other.','<b>Liabilities</b>: deposits (owed to customers), borrowings (from other banks, bonds).','<b>Equity / capital</b> = assets − liabilities. Shareholders lose first.','Banks are highly leveraged: a typical bank funds most of its assets with borrowed money, so equity is a thin slice.'],
met:[['A','Total assets','dollar'],['K','Equity','lock'],['lev','Equity ÷ assets','scale']],
draw(si,g){
  if(si<=1)return tacct(g,150,90,560,'Bank Nusa ($ millions)',bsL(B0).map((r,i)=>si===0||i<4?r:r),si===0?[]:bsR(B0))+(si===0?g.T(430,360,`Total assets: $${F.n(R0.A)}M`,{a:'middle',cls:'b'}):g.T(430,360,`$${F.n(R0.A)}M = $${F.n(B0.D)}M + $${F.n(B0.B)}M + $${F.n(B0.K)}M`,{a:'middle',cls:'b'}));
  if(si===2)return g.stack(200,60,150,360,[['Reserves',B0.R,'blue'],['Bonds',B0.S,'purple'],['Loans',B0.L,'green'],['Other',B0.O,'gray']],{title:'Assets',side:'l',fmt:v=>'$'+v})+g.stack(510,60,150,360,[['Deposits',B0.D,'orange'],['Borrowings',B0.B,'pink'],['Equity',B0.K,'red']],{title:'Liabilities & equity',hi:2,fmt:v=>'$'+v});
  return g.stack(200,60,150,360,[['Assets after a 5% loan loss',R0.A-35,'green']],{total:1000,fmt:v=>'$'+F.n(v)})+g.stack(510,60,150,360,[['Deposits',B0.D,'orange'],['Borrowings',B0.B,'pink'],['Equity left',B0.K-35,'red']],{total:1000,hi:2,fmt:v=>'$'+v})+g.panel(680,120,'5% of loans lost',['= $35M','equity $90M → $55M','that is −39%'],'red',{w:170});
},
steps:[
 {k:'setup',t:'What the bank owns',short:'Assets',m:{A:`$${F.n(R0.A)}M`},
  b:`Bank Nusa’s <b>assets</b>: $${B0.R}M of reserves at the Central Bank of Nusa (its cash), $${B0.S}M of government bonds, $${B0.L}M of loans, and $${B0.O}M of buildings and other things. Loans are the biggest item and earn the most, but they are the hardest to turn into cash.`},
 {k:'technique',t:'What it owes',short:'Liabilities',m:{K:`$${B0.K}M`},
  b:`Where did the money come from? <b>Deposits</b> ($${B0.D}M) are the bank’s debts to its customers. <b>Borrowings</b> ($${B0.B}M) are loans from other banks or bonds it issued. What is left, $${B0.K}M, is <b>equity</b>: the shareholders’ stake. Assets always equal liabilities plus equity.`},
 {k:'insight',t:'A thin cushion',short:'Leverage',m:{lev:F.p(R0.lev,0)},
  b:`Equity is only ${F.p(R0.lev,0)} of assets. In other words Bank Nusa runs about ${(1/R0.lev).toFixed(0)}× <b>leverage</b>. That is normal for banks, and far more than for a typical company.`},
 {k:'problem',t:'Why a small loss matters',short:'Losses',m:{K:'$90M → $55M'},
  b:'If 5% of loans go bad ($35M), the losses come out of equity first, because depositors must be repaid in full. Equity drops by 39% from a 5% loan loss. Lose 13% of loans and the shareholders are wiped out. That is why capital rules exist (lesson 9.5).',
  ch:['! Leverage magnifies profits and losses alike']}
]});

/* ======================================================= how banks make money */
ML.add({id:'bank-profit',title:'How a Bank Makes Money',min:10,lvl:'Intermediate',
sub:'Interest earned minus interest paid, plus fees, minus costs and loan losses. The key number is the net interest margin.',
keys:'net interest income net interest margin NIM fee income operating costs provisions ROE ROA bank profitability',
learn:['Net interest income','Net interest margin (NIM)','From NII to net profit','ROA and ROE'],
cheat:['<b>Net interest income (NII)</b> = interest earned on loans & bonds − interest paid on deposits & borrowings.','<b>NIM</b> = NII ÷ assets. Indonesian banks’ NIMs are relatively high by regional standards.','Net profit = NII + fees − operating costs − <b>provisions</b> for bad loans − tax.','<b>ROA</b> = profit ÷ assets (≈1–3%); <b>ROE</b> = profit ÷ equity (≈ ROA × leverage).'],
met:[['nim','NIM','scale'],['np','Net profit','dollar'],['roe','ROE','trend']],
hero:1,
draw(si,g){
  const P=E.BK0,ie=B0.L*P.rL+B0.S*P.rS+B0.R*P.df*.8,ip=B0.D*P.rD+B0.B*P.rB;
  if(si===0)return g.table(110,80,[{t:'',w:230,a:'l'},{t:'Balance',w:120},{t:'Rate',w:100},{t:'Interest ($M)',w:150}],[{c:['Loans',F.n(B0.L),F.p(P.rL,1),F.n(B0.L*P.rL,1)]},{c:['Government bonds',F.n(B0.S),F.p(P.rS,1),F.n(B0.S*P.rS,1)]},{c:['Reserves at CB',F.n(B0.R),F.p(P.df*.8,1),F.n(B0.R*P.df*.8,1)]},{c:['Deposits',F.n(B0.D),F.p(P.rD,1),'−'+F.n(B0.D*P.rD,1)],cc:[null,null,null,'red']},{c:['Borrowings',F.n(B0.B),F.p(P.rB,1),'−'+F.n(B0.B*P.rB,1)],cc:[null,null,null,'red']},{c:['Net interest income','','',F.n(ie-ip,1)],b:1,top:1,tone:'green'}],{rh:40});
  if(si===1)return g.wf(90,70,680,300,[['NII',B1.nii,'t'],['Fees',B1.fee],['Costs',-B1.opex],['Provisions',-B1.prov],['Tax',-B1.tax],['Net profit',B1.np,'t']],{dp:1,fmt:v=>'$'+v.toFixed(1)});
  return g.table(130,90,[{t:'Ratio',w:200,a:'l'},{t:'Formula',w:260,a:'l'},{t:'Bank Nusa',w:140}],[{c:['NIM','NII ÷ assets',F.p(R1.nim,2)]},{c:['ROA','profit ÷ assets',F.p(R1.roa,2)]},{c:['ROE','profit ÷ equity',F.p(R1.roe,1)],tone:'green'},{c:['Leverage','assets ÷ equity',(1/R1.lev).toFixed(1)+'×']}],{rh:44});
},
steps:[
 {k:'math',t:'The spread',short:'NII',m:{nim:F.p(R1.nim,2)},
  b:'Bank Nusa charges 9% on loans and earns on its bonds and reserves, but pays 3.5% on deposits and 6% on borrowings. The difference is <b>net interest income</b>, the engine of most banks. Divide it by total assets and you get the <b>net interest margin</b> (NIM).'},
 {k:'math',t:'From NII to profit',short:'Waterfall',m:{np:`$${B1.np.toFixed(1)}M`},
  b:`Add fees (transfers, cards, FX), subtract operating costs (staff, branches, IT), subtract <b>provisions</b> for loans expected to go bad (lesson 9.4) and 22% tax. In its first model year Bank Nusa earns <b>$${B1.np.toFixed(1)}M</b>.`},
 {k:'insight',t:'ROA and ROE',short:'Returns',m:{roe:F.p(R1.roe,1)},
  b:`A return on assets near ${F.p(R1.roa,1)} sounds small, but because the bank is ~${(1/R1.lev).toFixed(0)}× levered, shareholders earn a return on equity of about <b>${F.p(R1.roe,0)}</b>. Leverage is how banks turn thin margins into attractive returns, and why regulators cap it.`,
  ch:['+ When the central bank raises rates, loan rates often reprice faster than deposit rates → NIM widens, for a while']}
]});

/* ======================================================= credit risk */
ML.add({id:'credit-risk',title:'Lending & Credit Risk',min:10,lvl:'Intermediate',
sub:'Deciding who gets a loan, pricing the risk, and setting money aside for the loans that will go bad.',
keys:'credit risk underwriting 5 Cs expected loss PD LGD EAD provisions non-performing loan NPL IFRS 9',
learn:['Underwriting: the 5 Cs','Expected loss = PD × LGD × EAD','Provisions and NPLs','Why fast lending growth is a warning sign'],
cheat:['Underwriting checks the <b>5 Cs</b>: character, capacity (income vs payments), capital, collateral, conditions.','<b>Expected loss</b> = probability of default × loss given default × exposure at default.','Banks book <b>provisions</b> (IFRS 9 expected-credit-loss rules) before losses happen.','<b>NPL ratio</b> = non-performing loans ÷ total loans. In Indonesia OJK caps net NPL at 5%.'],
met:[['el','Expected loss','alert'],['rate','Risk-based rate','scale']],
draw(si,g){
  if(si===0)return [['Character','track record','blue'],['Capacity','income vs payments','green'],['Capital','own money in','purple'],['Collateral','what can be sold','orange'],['Conditions','economy, sector','red']].map(([t,s2,c],i)=>g.box(110+i*160,220,140,74,t,c,{hot:1,sub:s2})).join('')+g.T(430,140,'Should Bank Nusa lend Sari $100,000?',{a:'middle',cls:'b',size:15});
  if(si===1)return g.T(430,90,'Expected loss = PD × LGD × EAD',{a:'middle',cls:'b',size:18})+g.table(170,130,[{t:'',w:260,a:'l'},{t:'Sari’s loan',w:260}],[{c:['Probability of default (PD)','2% a year']},{c:['Loss given default (LGD)','40% (collateral covers 60%)']},{c:['Exposure at default (EAD)','$100,000']},{c:['Expected loss','$800 a year (0.8%)'],b:1,top:1,tone:'red'}],{rh:42})+g.panel(240,360,'Pricing',['funding 3.5% + costs 2% + expected loss 0.8%','+ return on capital → loan rate ≈ 9%'],'yellow',{w:380});
  const bad=E.bankInit(),runs=[.07,.25].map(gr=>{let b=bad,arr=[[0,bad.lossRate]];for(let y=1;y<=5;y++){b=E.bankStep(b,{g:gr});arr.push([y,b.lossRate])}return arr});
  const P=g.plot({x:100,y:50,w:600,h:320,xr:[0,5],yr:[0,.08],nx:5,ny:4,title:'Loan-loss rate'});
  return P.svg+P.line(runs[0],'green',{w:3})+P.clip(P.line(runs[1],'red',{w:3}))+g.T(P.sx(5)+6,P.sy(runs[0][5][1])+4,'7% growth',{cls:'b',c:'green'})+g.T(P.sx(5)+6,P.sy(Math.min(.08,runs[1][5][1]))+4,'25% growth',{cls:'b',c:'red'})+[0,.02,.04,.06,.08].map(v=>g.T(P.x-6,P.sy(v)+3,F.p(v,0),{a:'end',cls:'m'})).join('')+[0,1,2,3,4,5].map(y=>g.T(P.sx(y),P.y+P.h+14,'yr '+y,{a:'middle',cls:'m'})).join('');
},
steps:[
 {k:'setup',t:'Underwriting',short:'5 Cs',
  b:'Before lending, Bank Nusa checks the <b>5 Cs</b>: Sari’s <b>character</b> (repayment history, credit bureau data such as OJK’s SLIK), <b>capacity</b> (can her income carry the payments?, lesson 2.5), <b>capital</b> (how much of her own money is in), <b>collateral</b> and the <b>conditions</b> in her sector.'},
 {k:'math',t:'Pricing the risk',short:'Expected loss',m:{el:'0.8% a year',rate:'≈ 9%'},
  b:'If loans like Sari’s default 2% of the time and the bank loses 40% when they do, the <b>expected loss</b> is 0.8% a year. The loan rate must cover funding (3.5%), running costs (~2%), that expected loss, and a return on the capital the bank must hold against the loan. Riskier borrowers pay more.'},
 {k:'problem',t:'Growing too fast',short:'Warning sign',
  b:'In Bank Nusa’s model, pushing loan growth to 25% a year means lending to weaker borrowers, and loan losses climb a couple of years later. Fast credit growth is the most reliable early-warning sign of banking trouble, in a single bank and in a whole economy (lesson 7.9). Banks book <b>provisions</b> for expected losses in advance, and track the share of loans no longer being repaid (the <b>NPL ratio</b>).'}
]});

/* ======================================================= capital */
ML.add({id:'bank-capital',title:'Bank Capital & Basel Rules',min:11,lvl:'Intermediate',
sub:'Capital is the loss-absorbing cushion. International Basel rules set how much banks must hold against their risky assets.',
keys:'bank capital basel III CET1 risk weighted assets capital adequacy ratio CAR leverage ratio buffers',
learn:['Why capital matters','Risk-weighted assets','Basel III minimums','What happens when losses hit'],
cheat:['<b>Capital ratio</b> = capital ÷ <b>risk-weighted assets</b> (RWA). Safe assets (government bonds, reserves) count less; loans count more.','Basel III minimums: CET1 4.5%, Tier 1 6%, total 8%, plus a 2.5% conservation buffer (CET1 7% in practice), more for big banks.','Indonesian banks hold far more: the system CAR was 24.10% in August 2026.','Losses reduce capital; below the minimum, regulators restrict dividends and can close the bank.'],
met:[['cet1','CET1 ratio','lock'],['rwa','Risk-weighted assets','scale']],
hero:1,
draw(si,g){
  if(si===0)return g.table(130,80,[{t:'Asset',w:220,a:'l'},{t:'Amount',w:120},{t:'Risk weight',w:120},{t:'RWA',w:120}],[{c:['Reserves at CB',F.n(B0.R),'0%','0']},{c:['Government bonds',F.n(B0.S),'0%','0']},{c:['Loans',F.n(B0.L),'100%',F.n(B0.L)]},{c:['Other',F.n(B0.O),'100%',F.n(B0.O)]},{c:['Total','$'+F.n(R0.A),'','$'+F.n(R0.rwa)],b:1,top:1},{c:['Capital ÷ RWA',`$${B0.K} ÷ $${R0.rwa}`,'',F.p(R0.cet1,1)],b:1,tone:'green'}],{rh:40});
  if(si===1)return g.stack(200,60,140,360,[['CET1 minimum',4.5,'red'],['Conservation buffer',2.5,'orange'],['Other Tier 1',1.5,'yellow'],['Tier 2',2,'blue']],{total:12,title:'Basel III (% of RWA)',fmt:v=>v+'%'})+g.panel(470,100,'In practice',['CET1 ≥ 7% for any bank','big “systemic” banks: +1–3.5%','counter-cyclical buffer: 0–2.5%','leverage ratio: Tier 1 ≥ 3% of all assets'],'blue',{w:300});
  const run=k=>{let b=E.bankInit(),a=[[0,E.bankRatios(b).cet1]];for(let y=1;y<=6;y++){b=E.bankStep(b,{},y===2?k:null);a.push([y,E.bankRatios(b).cet1])}return a};
  const base=run(null),rec=run('recession'),P=g.plot({x:100,y:50,w:600,h:320,xr:[0,6],yr:[0,.16],nx:6,ny:4,yl:'capital ÷ RWA'});
  return P.svg+P.line([[0,.045],[6,.045]],'red',{cls:'dash'})+P.line([[0,.07],[6,.07]],'orange',{cls:'dash thin'})+P.line(base,'green',{w:3})+P.line(rec,'blue',{w:3})+g.T(P.sx(6)+6,P.sy(base[6][1])+4,'normal',{cls:'b',c:'green'})+g.T(P.sx(6)+6,P.sy(rec[6][1])+4,'recession yr 2',{cls:'b',c:'blue'})+g.T(P.sx(.1),P.sy(.045)-6,'4.5% minimum',{cls:'b',c:'red'})+[0,.04,.08,.12,.16].map(v=>g.T(P.x-6,P.sy(v)+3,F.p(v,0),{a:'end',cls:'m'})).join('')+[0,2,4,6].map(y=>g.T(P.sx(y),P.y+P.h+14,'yr '+y,{a:'middle',cls:'m'})).join('');
},
steps:[
 {k:'math',t:'Risk-weighted assets',short:'RWA',m:{rwa:`$${R0.rwa}M`,cet1:F.p(R0.cet1,1)},
  b:`Not all assets are equally risky. Rules give each a <b>risk weight</b>: reserves and domestic government bonds 0%, ordinary loans 100% (mortgages and others are in between under the full rules). Bank Nusa’s $1,000M of assets become $${R0.rwa}M of <b>risk-weighted assets</b>, and its capital ratio is $${B0.K}M ÷ $${R0.rwa}M = <b>${F.p(R0.cet1,1)}</b>.`},
 {k:'technique',t:'The Basel III minimums',short:'Basel III',
  b:'The Basel Committee at the Bank for International Settlements sets global standards, which each country turns into law. After 2008 it raised the bar: at least 4.5% of RWA in the highest-quality capital (CET1, mostly shares and retained profits), plus a 2.5% buffer, plus extra for big banks. Indonesian banks hold much more than this: the banking system’s capital adequacy ratio was <b>24.10%</b> in August 2026.'},
 {k:'insight',t:'Capital absorbs the shock',short:'Shock',m:{cet1:'dips, survives'},
  b:'Run Bank Nusa through a recession in year 2: loan losses produce a loss year and the capital ratio drops, but stays well above the minimum and rebuilds from profits. With thinner capital the same shock would push it below 4.5%, and regulators would stop dividends or close it. Try it in the Lab’s “Run a bank”.',
  ch:['+ Capital protects depositors and taxpayers','- More capital means lower ROE, which is why banks lobby against it']}
]});

/* ======================================================= liquidity */
ML.add({id:'bank-liquidity',title:'Liquidity & Bank Runs',min:11,lvl:'Intermediate',
sub:'A bank can be solvent but still fail if it runs out of cash. Liquidity rules and the central bank stand in the way.',
keys:'bank liquidity maturity mismatch bank run LCR NSFR loan to deposit ratio solvency vs liquidity fire sale',
learn:['Solvency vs liquidity','How a run drains a bank','Liquidity rules: LCR and NSFR','Why the central bank is the backstop'],
cheat:['<b>Solvent</b>: assets worth more than liabilities. <b>Liquid</b>: able to pay what is due today. You can be one without the other.','A run forces <b>fire sales</b> of assets at a discount, which can turn a liquidity problem into a solvency one.','Basel III: <b>LCR</b> ≥ 100% (enough high-quality liquid assets for 30 days of stressed outflows); <b>NSFR</b> ≥ 100% (stable funding for long assets).','Backstops: deposit insurance (lesson 9.8) and central-bank lending (lesson 10.6).'],
met:[['dep','Deposits','dollar'],['cash','Cash + bonds','lock'],['res','Result','alert']],
draw(si,g){
  if(si===0)return g.panel(110,100,'Insolvent',['assets < liabilities','losses ate all the capital','fix: recapitalise or close'],'red',{w:300})+g.panel(460,100,'Illiquid',['assets > liabilities','but can’t pay today','fix: borrow against good assets'],'blue',{w:300})+g.T(430,330,'Runs can turn the second into the first.',{a:'middle',cls:'b'});
  const b=E.bankInit(),run=E.bankStep(b,{lolr:false},'run'),saved=E.bankStep(b,{lolr:true},'run');
  if(si===1)return g.stack(200,60,150,360,[['Reserves',b.R,'blue'],['Bonds',b.S,'purple'],['Loans (hard to sell)',b.L,'green'],['Other',b.O,'gray']],{title:'Before the run',side:'l',total:1000,fmt:v=>'$'+v})+g.stack(510,60,150,360,[['Deposits',b.D,'orange'],['Borrowings',b.B,'pink'],['Equity',b.K,'red']],{title:'',total:1000,fmt:v=>'$'+v})+g.panel(690,90,'35% of deposits leave',[`= $${F.n(b.D*.35,0)}M`,`cash + bonds: $${b.R+b.S}M`,'loans can’t be sold fast'],'red',{w:165});
  if(si===2)return g.table(110,90,[{t:'',w:260,a:'l'},{t:'No backstop',w:180},{t:'Central bank lends',w:200}],[{c:['Bonds fire-sold',`$${F.n(b.S,0)}M`,`$${F.n(b.S,0)}M`]},{c:['Cash still short',F.d(-run.R,0)+'M','$0']},{c:['Borrowed from central bank','—',F.d(saved.lolr,0)+'M']},{c:['Outcome',run.failed?'fails (illiquid)':'survives',saved.failed?'fails':'survives'],b:1,cc:[null,'red','green'],tone:'yellow'}],{rh:44});
  return g.table(110,90,[{t:'Rule',w:160,a:'l'},{t:'Asks',w:340,a:'l'},{t:'Minimum',w:120}],[{c:['LCR','liquid assets ÷ 30 days of stressed outflows','100%']},{c:['NSFR','stable funding ÷ funding needed over a year','100%']},{c:['Reserve requirement','cash held at the central bank (lesson 10.5)','set locally']},{c:['Loan-to-deposit ratio','loans ÷ deposits (watched in Indonesia)','guide']}],{rh:46});
},
steps:[
 {k:'setup',t:'Solvent vs liquid',short:'Two problems',
  b:'A bank is <b>solvent</b> if what it owns is worth more than what it owes. It is <b>liquid</b> if it can pay what is due today. Loans are valuable but slow to sell, so a perfectly solvent bank can still run out of cash.'},
 {k:'problem',t:'A run',short:'Run',m:{dep:'−35%',cash:`$${B0.R+B0.S}M`},
  b:`Rumours spread and 35% of Bank Nusa’s depositors want their money: about $${F.n(B0.D*.35,0)}M. It holds only $${B0.R+B0.S}M in reserves and bonds. Its loans are fine, but nobody can buy $700M of small business loans by tomorrow.`},
 {k:'problem',t:'Fire sale or backstop',short:'Outcome',m:{res:'fails, or saved by CB'},
  b:'Without help, Bank Nusa fire-sells its bonds at a discount (losing capital on the way) and still falls short: it fails, even though it was solvent the day before. If the central bank will lend against its good loans (Bagehot’s rule, lesson 7.5), it pays every depositor, the panic ends, and it repays the central bank later.',
  ch:['! SVB (2023) and the 1930s banks failed like this']},
 {k:'solution',t:'Liquidity rules',short:'Rules',
  b:'After 2008 Basel III added liquidity rules: the <b>liquidity coverage ratio</b> (enough liquid assets to survive 30 days of a stress scenario) and the <b>net stable funding ratio</b> (long-term assets funded by stable money). Central banks add reserve requirements and watch loan-to-deposit ratios.'}
]});

/* ======================================================= payments */
ML.add({id:'payments',title:'How Payments Move Between Banks',min:11,lvl:'Intermediate',
sub:'When Sari pays Budi at another bank, deposits move between customers and reserves move between banks at the central bank.',
keys:'payment system settlement clearing RTGS BI-RTGS BI-FAST QRIS fedwire fednow interbank transfer reserves',
learn:['What happens to deposits in a transfer','Settlement in central-bank reserves','Gross vs net settlement','Indonesia’s payment rails'],
cheat:['A transfer between banks: payer’s deposit ↓, payee’s deposit ↑, and the payer’s bank sends <b>reserves</b> to the payee’s bank at the central bank.','<b>Clearing</b> = exchanging payment instructions; <b>settlement</b> = final transfer of central-bank money.','<b>RTGS</b> settles each large payment one by one in real time (BI-RTGS, Fedwire); retail systems may net many payments.','Indonesia: BI-RTGS (large), SKNBI (bulk clearing), BI-FAST (real-time retail), QRIS (standard QR code).'],
met:[['dep','Deposits','repeat'],['res','Reserves','bank']],
draw(si,g){
  const ac=(x,title,L,R,c)=>g.R(x,90,320,170,{rx:10,fill:'var(--bg)',stroke:'var(--edge)',sw:1.5})+g.T(x+160,114,title,{a:'middle',cls:'b'})+g.L([[x+10,124],[x+310,124]],'ink')+g.L([[x+160,124],[x+160,250]],'ink')+L.map((l,i)=>g.T(x+14,150+i*24,l,{cls:'b',size:11,c:l.includes('−')?'red':l.includes('+')?'green':null})).join('')+R.map((l,i)=>g.T(x+174,150+i*24,l,{cls:'b',size:11,c:l.includes('−')?'red':l.includes('+')?'green':null})).join('');
  if(si===0)return g.actor(200,200,'Sari','orange',{s:1.2,sub:'Bank Nusa'})+g.A(260,200,600,200,{c:'yellow',w:2.4,l:'pays $1,000 for rice'})+g.actor(660,200,'Budi','green',{s:1.2,sub:'Bank Laut'})+g.T(430,330,'Two banks, one payment. What actually moves?',{a:'middle',cls:'b'});
  if(si===1)return ac(80,'Bank Nusa',['Reserves −$1,000'],['Sari −$1,000'])+ac(460,'Bank Laut',['Reserves +$1,000'],['Budi +$1,000'])+g.panel(250,300,'Central Bank of Nusa',['moves $1,000 of reserves','from Bank Nusa’s account to Bank Laut’s'],'orange',{w:360});
  if(si===2)return g.panel(110,90,'Gross (RTGS)',['each payment settled','instantly, one by one','no build-up of risk','needs more reserves'],'blue',{w:300})+g.panel(460,90,'Net (clearing)',['payments added up','only the difference settles','  at set times','needs fewer reserves'],'purple',{w:300});
  return g.table(110,80,[{t:'Indonesia',w:160,a:'l'},{t:'For',w:280,a:'l'},{t:'Similar in the US',w:200,a:'l'}],[{c:['BI-RTGS','large, urgent payments, real time','Fedwire']},{c:['SKNBI','bulk retail clearing (net)','ACH']},{c:['BI-FAST','instant retail transfers, 24/7','FedNow']},{c:['QRIS','one QR code for every app & bank','—']}],{rh:46});
},
steps:[
 {k:'setup',t:'A transfer between banks',short:'Transfer',m:{dep:'Sari → Budi'},
  b:'Sari (Bank Nusa) pays Budi (Bank Laut) $1,000. On their phones it looks instant. Underneath, two banks have to settle up.'},
 {k:'technique',t:'Deposits and reserves move',short:'Settlement',m:{res:'Nusa → Laut'},
  b:'Bank Nusa reduces Sari’s deposit; Bank Laut increases Budi’s. Bank Laut now owes Budi $1,000 more, so Bank Nusa must give Bank Laut $1,000 of something final: <b>central-bank reserves</b>. The Central Bank of Nusa moves them between the two banks’ accounts. This is why every bank keeps an account at the central bank, and why reserves are “the money banks use”.'},
 {k:'tradeoff',t:'Gross or net',short:'Gross vs net',
  b:'Large payments settle <b>gross</b> in real time (RTGS): final immediately, but banks need plenty of reserves during the day. Small payments are often <b>netted</b>: thousands of payments added up and only the difference settled, which saves reserves but leaves banks exposed to each other until settlement.'},
 {k:'history',t:'Indonesia’s rails',short:'Indonesia',
  b:'Bank Indonesia runs BI-RTGS for large payments, SKNBI for bulk clearing and BI-FAST for instant retail transfers, while QRIS puts every e-wallet and bank behind one QR code. The US equivalents are Fedwire, ACH and FedNow. Running these systems is one of a central bank’s jobs (lesson 10.1).'}
]});

/* ======================================================= oversight & safety net */
ML.add({id:'bank-oversight',title:'Who Watches the Banks',min:9,lvl:'Beginner',
sub:'Supervisors, deposit insurance and the central bank form a safety net. In Indonesia: OJK, LPS and Bank Indonesia.',
keys:'bank supervision regulation OJK LPS deposit insurance Rp 2 billion KSSK FDIC $250,000 stress test safety net',
learn:['Micro-supervision: is each bank safe?','Deposit insurance','Macroprudential policy: is the system safe?','Indonesia’s safety net'],
cheat:['<b>Supervisor</b> licenses banks, checks capital, liquidity and lending. Indonesia: <b>OJK</b> (since 2014; before that Bank Indonesia). US: Fed, OCC, FDIC.','<b>Deposit insurance</b>: Indonesia’s <b>LPS</b> covers up to Rp2 billion per depositor per bank (rates above LPS’s guaranteed rate are not covered). US FDIC: $250,000.','<b>Macroprudential</b> policy (Bank Indonesia): limits on the whole system, e.g. loan-to-value caps, buffers.','<b>KSSK</b> (Ministry of Finance, BI, OJK, LPS) coordinates in a crisis.'],
met:[['who','Who','user']],
draw(si,g){
  const n=si===3?4:si+1,items=[['OJK','supervises each bank','purple',150,140],['LPS','insures deposits up to Rp2B','green',710,140],['Bank Indonesia','system-wide rules, lender of last resort','orange',150,330],['Ministry of Finance','fiscal backstop','blue',710,330]];
  let s=g.box(430,235,200,70,'Banks','gray',{hot:1});
  items.slice(0,n).forEach(([t,sub,c,x,y])=>{s+=g.box(x,y,240,70,t,c,{hot:1,sub})+g.A(x+(430-x)*.35,y+(235-y)*.35,x+(430-x)*.62,y+(235-y)*.62,{c:'edge'})});
  if(si===3)s+=g.T(430,440,'Together: KSSK, the Financial System Stability Committee',{a:'middle',cls:'b'});
  return s;
},
steps:[
 {k:'setup',t:'Is each bank safe?',short:'Supervision',m:{who:'OJK'},
  b:'Because banks are highly leveraged and their deposits are money, they need a licence and constant supervision: capital, liquidity, lending standards, management. In Indonesia <b>OJK</b> (Otoritas Jasa Keuangan) has supervised banks since 2014, taking over from Bank Indonesia. In the US the job is shared by the Fed, the OCC and the FDIC.'},
 {k:'solution',t:'Deposit insurance',short:'LPS',m:{who:'LPS · Rp2B'},
  b:'Deposit insurance stops runs before they start: if small depositors know they will be repaid, they have no reason to queue. Indonesia’s <b>LPS</b> guarantees up to <b>Rp2 billion per depositor per bank</b>, provided the deposit’s interest rate is not above LPS’s guaranteed rate. The US FDIC covers $250,000. The US created the FDIC in 1933 after the bank runs of the Great Depression (lesson 7.6).'},
 {k:'insight',t:'Is the whole system safe?',short:'Macroprudential',m:{who:'Bank Indonesia'},
  b:'One bank can look safe while the system as a whole is building risk (everyone lending against the same rising house prices). <b>Macroprudential</b> policy, run by Bank Indonesia, targets the system: loan-to-value limits, counter-cyclical buffers and liquidity requirements. Bank Indonesia is also the lender of last resort.'},
 {k:'recap',t:'The safety net',short:'KSSK',
  b:'In a crisis the four institutions coordinate through the <b>KSSK</b>, the Financial System Stability Committee: the Ministry of Finance, Bank Indonesia, OJK and LPS. Most of it was built after 1998 (lesson 7.7): Indonesia entered that crisis with no deposit insurance (a blanket government guarantee was rushed in during January 1998) and no clear crisis plan.'}
]});
})();
