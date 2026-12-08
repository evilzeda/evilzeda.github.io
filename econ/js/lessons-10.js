/* 10 · Central Banks: How They Operate
   Bank Indonesia figures (Nov 2026): BI-Rate 6.00%, Deposit Facility 5.25%, Lending Facility 6.75%; rupiah GWM 9% → 8% (Nov) → 7% (Dec 2026). See sources.js. */
(function(){const U=ML.U,E=ML.EC,F=E.F;
const ta=(g,x,y,w,title,L,R,o={})=>{const h=o.h||200,hf=w/2;let s=g.R(x,y,w,h,{rx:10,fill:'var(--bg)',stroke:'var(--edge)',sw:1.5})+g.T(x+hf,y+22,title,{a:'middle',cls:'b'})+g.L([[x+10,y+32],[x+w-10,y+32]],'ink')+g.L([[x+hf,y+32],[x+hf,y+h-10]],'ink')+g.T(x+hf/2,y+50,'Assets',{a:'middle',cls:'m'})+g.T(x+hf*1.5,y+50,'Liabilities',{a:'middle',cls:'m'});
  const col=t=>/[+]/.test(t)?'green':/−/.test(t)?'red':null;
  L.forEach((l,i)=>s+=g.T(x+12,y+76+i*22,l,{cls:'b',size:10.5,c:col(l)}));R.forEach((l,i)=>s+=g.T(x+hf+12,y+76+i*22,l,{cls:'b',size:10.5,c:col(l)}));return s};

/* ======================================================= roles & mandate */
ML.add({id:'cb-roles',title:'What a Central Bank Does',min:9,lvl:'Beginner',
sub:'Issuer of money, banker to banks and to the government, guardian of prices and of the financial system.',
keys:'central bank functions mandate independence bank indonesia federal reserve ECB dual mandate inflation target',
learn:['The core functions','Mandates: what it is told to achieve','Why independence matters','Bank Indonesia, the Fed and the ECB compared'],
cheat:['Functions: monetary policy · issue currency · bank to the banks (reserves, payments) · bank to the government · lender of last resort · manage FX reserves · financial stability.','Mandates: Fed = maximum employment + stable prices; ECB = price stability; Bank Indonesia = rupiah stability (inflation target 2.5% ± 1%), plus payment-system and financial-system stability.','<b>Independence</b>: governments are tempted to print money before elections; an independent central bank makes low inflation believable.'],
met:[['f','Functions','layers']],
draw(si,g){
  if(si===0){const F7=[['Monetary policy','sets the policy rate','orange'],['Currency','prints notes & coins','yellow'],['Bankers’ bank','reserves & payments','blue'],['Government’s bank','holds its account','green'],['Lender of last resort','lends in panics','red'],['FX reserves','manages & intervenes','pink'],['Financial stability','macroprudential','purple']];return F7.map(([t,sub,c],i)=>{const a=i/7*Math.PI*2-Math.PI/2;return g.box(430+Math.cos(a)*300,240+Math.sin(a)*170,170,54,t,c,{hot:1,sub})}).join('')+g.box(430,240,170,70,'Central bank','gray',{hot:1})}
  if(si===1)return g.table(90,90,[{t:'Central bank',w:200,a:'l'},{t:'Main mandate',w:300,a:'l'},{t:'Target',w:180,a:'l'}],[{c:['Federal Reserve (US)','max employment + stable prices','2% inflation (PCE)']},{c:['ECB (euro area)','price stability','2% inflation']},{c:['Bank Indonesia','rupiah stability, payment & financial','2.5% ± 1% inflation'],tone:'yellow'},{c:['','  system stability, sustainable growth','']}],{rh:44});
  return g.panel(110,100,'Without independence',['print to fund the government','cut rates before elections','→ people expect inflation','→ it arrives'],'red',{w:300})+g.panel(460,100,'With independence',['clear target, published decisions','government can’t order printing','→ expectations stay anchored'],'green',{w:300});
},
steps:[
 {k:'setup',t:'Seven jobs',short:'Functions',m:{f:'7'},
  b:'A central bank sets the policy rate, issues banknotes, keeps the accounts that banks use to settle payments (lesson 9.7), keeps the government’s account, lends to banks in a panic, manages the country’s foreign-currency reserves and watches the stability of the whole financial system.'},
 {k:'technique',t:'Mandates',short:'Mandate',
  b:'Each central bank has a legal <b>mandate</b>. The Fed has a dual mandate (maximum employment and stable prices). The ECB’s is price stability. Bank Indonesia’s is rupiah stability (both prices and the exchange rate) with an inflation target of 2.5% ± 1%, alongside payment-system and financial-system stability, updated by the 2023 financial-sector law (UU P2SK) to support sustainable growth.'},
 {k:'insight',t:'Why independence',short:'Independence',
  b:'Printing money is tempting for any government that wants to spend before an election. If people expect that, they expect inflation, and inflation follows (lesson 4.3). So most countries give their central bank legal independence: it sets rates on its own, publishes its reasoning and is accountable to parliament. Bank Indonesia’s independence is written into law (since 1999, after the 1998 crisis).'}
]});

/* ======================================================= central bank balance sheet */
ML.add({id:'cb-balance-sheet',title:'The Central Bank’s Balance Sheet',min:10,lvl:'Intermediate',
sub:'Its liabilities are the economy’s base money: banknotes and bank reserves. It creates them by buying assets.',
keys:'central bank balance sheet base money currency in circulation reserves government account FX reserves seigniorage',
learn:['Assets: bonds, FX reserves, loans to banks','Liabilities: banknotes, reserves, government account','How base money is created','Seigniorage'],
cheat:['Assets: government bonds/securities, <b>FX reserves</b> and gold, loans to banks.','Liabilities: <b>banknotes</b> in circulation, <b>bank reserves</b>, the government’s account, central-bank securities (e.g. Bank Indonesia’s SRBI).','When the central bank buys an asset it pays by crediting a bank’s reserve account: new base money.','<b>Seigniorage</b>: profit from issuing money that pays little or no interest.'],
met:[['m0','Base money','dollar']],
draw(si,g){
  if(si===0)return ta(g,140,80,580,'Central Bank of Nusa ($B)',['Government bonds  120','FX reserves & gold  150','Loans to banks  10'],['Banknotes  110','Bank reserves  110','Government account  30','CB securities  20','Capital  10'],{h:240});
  if(si===1)return ta(g,60,80,370,'Central Bank of Nusa',['Government bonds  +5'],['Bank Nusa reserves  +5'])+ta(g,460,80,370,'Bank Nusa',['Government bonds  −5','Reserves at CB  +5'],[])+g.T(430,330,'CB buys $5B of bonds from Bank Nusa: reserves created from nothing.',{a:'middle',cls:'b'});
  return ta(g,60,80,370,'Central Bank of Nusa',['FX reserves  +2'],['Bank reserves  +2'])+ta(g,460,80,370,'Exporter’s bank',['Reserves at CB  +2'],['Exporter deposit  +2'])+g.T(430,330,'CB buys $2B of dollars from an exporter: base money grows.',{a:'middle',cls:'b'});
},
steps:[
 {k:'setup',t:'One balance sheet, the whole base',short:'Balance sheet',m:{m0:'$220B'},
  b:'The Central Bank of Nusa owns government bonds, foreign-currency reserves and gold, and some loans to banks. Its liabilities are special: <b>banknotes</b> and the <b>reserves</b> banks keep with it. Together those are base money (M0, lesson 3.3). It also holds the government’s account and has issued its own short-term securities to soak up spare cash.'},
 {k:'technique',t:'Creating base money',short:'Creation',
  b:'When the central bank buys $5B of bonds from Bank Nusa, it pays by typing $5B into Bank Nusa’s reserve account. No money existed before; now it does. Selling bonds does the reverse and destroys reserves. This is the basic move behind open market operations (lesson 10.4) and QE (lesson 10.9).'},
 {k:'insight',t:'FX operations change it too',short:'FX',
  b:'Buying foreign currency works the same way: when the central bank buys $2B of dollars from an exporter’s bank, it pays in new reserves. FX reserves go up on the asset side, base money on the liability side. Because notes pay no interest, the central bank earns <b>seigniorage</b> on the assets they fund, which usually goes to the treasury.'}
]});

/* ======================================================= the interest-rate corridor */
const BI={rate:.06,df:.0525,lf:.0675};
ML.add({id:'rate-corridor',title:'Steering the Rate: the Corridor',min:12,lvl:'Advanced',
sub:'The central bank sets a ceiling (lending facility) and a floor (deposit facility), then steers the overnight interbank rate between them.',
keys:'interest rate corridor deposit facility lending facility standing facilities BI-Rate IndONIA interbank rate floor system IORB ON RRP fed funds',
learn:['The interbank market for reserves','Ceiling and floor: standing facilities','Steering inside the corridor','Corridor vs floor systems'],
cheat:['Banks lend reserves to each other overnight: the <b>interbank rate</b> (Indonesia: IndONIA; US: fed funds/SOFR).','<b>Lending facility</b> = ceiling (banks can always borrow from the CB there). <b>Deposit facility</b> = floor (banks can always park reserves there).','Bank Indonesia, Nov 2026: BI-Rate 6.00% (7-day reverse repo), DF 5.25%, LF 6.75%.','<b>Floor system</b> (Fed since 2008): reserves are plentiful, so the rate sits near the interest paid on reserves (IORB), with ON RRP as a sub-floor.'],
met:[['ib','Interbank rate','scale'],['res','Reserves','bank']],
hero:1,
draw(si,g){
  const P=g.plot({x:110,y:50,w:560,h:330,xr:[0,10],yr:[.045,.075],nx:5,ny:6,xl:'reserves in the banking system'});
  const dem=x=>U.clamp(BI.lf-.0032*(x-1.2)*(x>1.2?1:0)-(x>1.2?0:0),BI.df,BI.lf),demand=x=>BI.df+(BI.lf-BI.df)/(1+Math.exp(1.25*(x-4.5)));
  let s=P.svg+P.line([[0,BI.lf],[10,BI.lf]],'red',{w:2.2})+P.line([[0,BI.df],[10,BI.df]],'blue',{w:2.2})+P.line([[0,BI.rate],[10,BI.rate]],'orange',{cls:'dash'});
  s+=g.T(P.sx(10)+6,P.sy(BI.lf)+4,'Lending facility 6.75%',{cls:'b',c:'red'})+g.T(P.sx(10)+6,P.sy(BI.df)+4,'Deposit facility 5.25%',{cls:'b',c:'blue'})+g.T(P.sx(10)+6,P.sy(BI.rate)+4,'BI-Rate 6.00%',{cls:'b',c:'orange'});
  if(si>=1)s+=P.fn(demand,'purple',{w:3,from:0,to:10})+g.T(P.sx(6.2),P.sy(demand(6.2))-14,'banks’ demand for reserves',{cls:'b',c:'purple'});
  const x0=si===1?4.5:si===2?2.8:si===3?8.5:4.5;
  if(si>=1)s+=P.line([[x0,.045],[x0,.075]],'green',{w:2.4})+P.pts([{x:x0,y:demand(x0),c:'yellow',r:7}],7)+g.pill(P.sx(x0),P.sy(.075)+14,si===2?'drain reserves → rate ↑':si===3?'flood reserves → rate at floor':'supply set by the CB','green');
  [.045,.05,.055,.06,.065,.07,.075].forEach(v=>s+=g.T(P.x-6,P.sy(v)+3,F.p(v,1),{a:'end',cls:'m'}));
  return s;
},
steps:[
 {k:'setup',t:'The ceiling and the floor',short:'Corridor',m:{ib:'between 5.25% and 6.75%'},
  b:'Banks that end the day short of reserves borrow from banks with spare ones, overnight. Bank Indonesia caps that rate with a <b>lending facility</b>: any bank can borrow from BI at 6.75% against collateral, so nobody pays more. It floors it with a <b>deposit facility</b>: any bank can park reserves at BI and earn 5.25%, so nobody lends for less. These are BI’s settings from November 2026, with the <b>BI-Rate</b> at 6.00% in the middle.'},
 {k:'technique',t:'Supply meets demand',short:'Market',m:{res:'just right',ib:'≈ 6.00%'},
  b:'Inside the corridor the overnight rate is set by supply and demand for reserves. Banks need reserves for payments and requirements (purple curve). The central bank decides the supply (green line) through its operations. Supply the right amount and the market rate lands on the policy rate.'},
 {k:'insight',t:'Drain to tighten',short:'Tighten',m:{res:'scarcer',ib:'↑ toward ceiling'},
  b:'To push rates up without changing the corridor, the central bank <b>drains</b> reserves, for example by selling securities or offering attractive deposits (Bank Indonesia uses instruments such as SRBI and term deposits). Fewer reserves, banks bid harder for them, the rate rises. Adding reserves does the opposite. These are open market operations (next lesson).'},
 {k:'insight',t:'The floor system',short:'Floor',m:{res:'abundant',ib:'≈ floor'},
  b:'Since 2008 the Fed and several others run a <b>floor system</b>: QE left reserves so plentiful that the market rate sits on the floor, the interest paid on reserves (IORB), with an overnight reverse repo facility (ON RRP) for non-banks just below. The policy rate is then simply moved by moving the floor. Bank Indonesia runs a corridor, steering inside it with daily operations.',
  ch:['+ Corridor: rate set by managing scarcity','+ Floor: rate set by what reserves earn']}
]});

/* ======================================================= open market operations */
ML.add({id:'open-market-ops',title:'Open Market Operations & Repos',min:10,lvl:'Intermediate',
sub:'The day-to-day tool: buying, selling and lending against securities to add or drain reserves.',
keys:'open market operations repo reverse repo SRBI term deposit liquidity injection absorption monetary operations',
learn:['Outright purchases and sales','Repos: temporary injections','Reverse repos: temporary drains','Bank Indonesia’s toolkit'],
cheat:['<b>Outright</b> purchase = permanent reserve injection; sale = permanent drain.','<b>Repo</b> (CB view): the CB lends reserves against securities for a few days → temporary injection.','<b>Reverse repo</b>: the CB borrows reserves, giving securities → temporary drain. The BI-Rate is the 7-day reverse repo rate.','BI also absorbs liquidity with SRBI (Sekuritas Rupiah Bank Indonesia) and term deposits; injects with repos and FX swaps.'],
met:[['op','Operation','repeat'],['res','Reserves','bank']],
draw(si,g){
  if(si===0)return ta(g,60,80,370,'Central Bank of Nusa',['Govt bonds  +10'],['Bank reserves  +10'])+ta(g,460,80,370,'Banks',['Govt bonds  −10','Reserves  +10'],[])+g.T(430,320,'Outright purchase: reserves up permanently',{a:'middle',cls:'b'});
  if(si===1)return g.timeline(150,180,560,[['Day 0','CB lends $10B','reserves +10'],['Days 1–6','banks use cash',''],['Day 7','banks repay + interest','reserves −10']],{on:0,done:2,c:'green'})+g.T(430,320,'Repo: a temporary injection, collateralised',{a:'middle',cls:'b'});
  if(si===2)return g.timeline(150,180,560,[['Day 0','banks place $10B','reserves −10'],['Days 1–6','earning 6.00%',''],['Day 7','CB repays + interest','reserves +10']],{on:0,done:2,c:'blue'})+g.T(430,320,'Reverse repo: a temporary drain. BI-Rate = 7-day reverse repo rate.',{a:'middle',cls:'b'});
  return g.table(110,80,[{t:'Bank Indonesia tool',w:260,a:'l'},{t:'Adds or drains reserves',w:200,a:'l'},{t:'Horizon',w:180,a:'l'}],[{c:['Reverse repo (BI-Rate)','drains','7 days']},{c:['Deposit facility','drains','overnight']},{c:['SRBI, term deposits','drains','weeks–months']},{c:['Repo, lending facility','adds','overnight–weeks']},{c:['FX swaps','adds rupiah','weeks–months']},{c:['Outright bond buy/sell','adds / drains','permanent']}],{rh:40});
},
steps:[
 {k:'technique',t:'Outright operations',short:'Outright',m:{op:'buy bonds',res:'+$10B'},
  b:'The simplest operation: the central bank buys government bonds from banks and pays in new reserves (lesson 10.2). Selling drains them. Outright operations change the amount of base money permanently.'},
 {k:'technique',t:'Repos: lending against collateral',short:'Repo',m:{op:'repo',res:'+$10B for a week'},
  b:'Most daily fine-tuning uses <b>repos</b>: the central bank buys securities from a bank and agrees to sell them back after, say, 7 days at a slightly higher price. In effect it lends reserves against collateral for a week. When the week ends the reserves disappear again.'},
 {k:'technique',t:'Reverse repos: absorbing cash',short:'Reverse repo',m:{op:'reverse repo',res:'−$10B for a week'},
  b:'A <b>reverse repo</b> runs the other way: banks lend spare reserves to the central bank against securities and earn interest. It temporarily drains liquidity. Bank Indonesia’s policy rate, the BI-Rate, is officially its 7-day reverse repo rate: the rate it pays banks to absorb their spare rupiah.'},
 {k:'recap',t:'The toolkit',short:'Toolkit',
  b:'Bank Indonesia also issues <b>SRBI</b> (its own rupiah securities, launched in 2023) and term deposits to absorb liquidity for longer, and offers repos and FX swaps to inject it. All of these are used every day to keep the overnight rate inside the corridor, close to the BI-Rate.'}
]});

/* ======================================================= reserve requirements */
const GWM=[['Before Nov 2026','9%'],['From 1 Nov 2026','8%'],['From 1 Dec 2026','7%']];
ML.add({id:'reserve-requirements',title:'Reserve Requirements (GWM)',min:8,lvl:'Intermediate',
sub:'A rule that banks must hold a share of deposits at the central bank. Indonesia uses it actively; the US set it to zero.',
keys:'reserve requirement giro wajib minimum GWM reserve ratio RRR liquidity tool bank indonesia federal reserve zero',
learn:['What a reserve requirement is','Bank Indonesia’s GWM','Using it as a liquidity tool','Why the Fed dropped it'],
cheat:['A <b>reserve requirement</b> obliges banks to keep a % of deposits as reserves at the central bank.','Indonesia’s rupiah <b>GWM</b> for conventional banks: 9% → 8% (1 Nov 2026) → 7% (1 Dec 2026), to support lending.','Bank Indonesia estimates each 1-point cut releases about Rp90 trillion of liquidity.','The Fed cut its requirement to 0% in March 2020; in a floor system it is not needed to steer rates.'],
met:[['gwm','Rupiah GWM','scale'],['rel','Liquidity released','dollar']],
draw(si,g){
  if(si===0){const b=E.bankInit();return g.stack(330,60,200,360,[['Required reserves (7%)',b.D*.07,'blue'],['Lendable',b.D*.93,'green']],{title:`Bank Nusa deposits $${b.D}M`,fmt:v=>'$'+F.n(v)})}
  if(si===1)return g.table(220,100,[{t:'Rupiah GWM (conventional banks)',w:280,a:'l'},{t:'Ratio',w:120}],GWM.map((r,i)=>({c:r,hi:i===2})),{rh:46})+g.panel(240,290,'Each 1-point cut',['≈ Rp90 trillion of liquidity released','(Bank Indonesia estimate)'],'green',{w:380});
  return g.panel(110,100,'Indonesia, China, many EMs',['use reserve ratios actively','to add or drain liquidity','in large, slow steps'],'yellow',{w:300})+g.panel(460,100,'US (since March 2020)',['requirement = 0%','plenty of reserves anyway','rates steered by IORB (floor)'],'blue',{w:300});
},
steps:[
 {k:'setup',t:'The rule',short:'Rule',m:{gwm:'7%'},
  b:'A <b>reserve requirement</b> says banks must keep a set share of their deposits as reserves at the central bank. With a 7% requirement Bank Nusa must keep about $60M of its $850M deposits parked there. In the textbook money multiplier this limits lending (lesson 3.2); in practice it is mainly a liquidity tool.'},
 {k:'history',t:'Indonesia’s GWM',short:'GWM',m:{gwm:'9% → 7%',rel:'≈ Rp90T per point'},
  b:'In Indonesia it is called <b>Giro Wajib Minimum</b> (GWM). In October 2026 Bank Indonesia announced a cut in the rupiah GWM for conventional banks from 9% to 7%, in two steps on 1 November and 1 December 2026, to give banks more room to lend. BI estimates each 1-point cut frees roughly Rp90 trillion.'},
 {k:'tradeoff',t:'Active tool, or none at all',short:'Compare',
  b:'Many emerging-market central banks, including Bank Indonesia and the People’s Bank of China, move reserve ratios as a big, slow liquidity lever. The Fed went the other way: in March 2020 it cut its requirement to zero, because in a floor system with abundant reserves (lesson 10.3) the requirement was no longer doing anything useful.'}
]});

/* ======================================================= lender of last resort */
ML.add({id:'lolr-ops',title:'Lender of Last Resort in Practice',min:9,lvl:'Intermediate',
sub:'How central banks actually lend in a panic: standing windows, emergency facilities, collateral and haircuts.',
keys:'lender of last resort discount window primary credit PLJP collateral haircut BTFP emergency lending moral hazard',
learn:['Standing lending windows','Collateral and haircuts','Emergency facilities','The moral hazard problem'],
cheat:['Every day: a standing window (Fed discount window, BI lending facility) lends to sound banks against collateral.','<b>Haircut</b>: a $100 loan portfolio might support only $70–90 of borrowing, protecting the central bank.','Bank Indonesia’s <b>PLJP</b> provides short-term liquidity loans to solvent banks in difficulty.','Crisis facilities: e.g. the Fed’s 2023 Bank Term Funding Program after SVB. Risk: <b>moral hazard</b> (banks take more risk if rescue is certain).'],
met:[['col','Collateral','lock'],['loan','Can borrow','dollar']],
draw(si,g){
  if(si===0)return g.box(220,200,240,80,'Bank Nusa','blue',{hot:1,sub:'short of cash, still solvent'})+g.A(340,200,520,200,{c:'orange',w:2.2,l:'pledges loans & bonds'})+g.box(640,200,240,80,'Central Bank','orange',{hot:1,sub:'lending facility'})+g.A(520,240,340,240,{c:'green',w:2.2,l:'reserves at penalty rate'});
  if(si===1)return g.table(160,90,[{t:'Collateral',w:240,a:'l'},{t:'Value',w:120},{t:'Haircut',w:100},{t:'Can borrow',w:120}],[{c:['Government bonds','$100M','2%','$98M']},{c:['High-grade corporate bonds','$100M','10%','$90M']},{c:['Business loans','$100M','30%','$70M']}],{rh:46});
  return g.panel(110,100,'Why lend',['stop runs on solvent banks','avoid fire sales and contagion'],'green',{w:300})+g.panel(460,100,'Moral hazard',['if rescue is certain,','banks hold less liquidity','→ penalty rates, collateral,','  tough supervision, wipe out','  shareholders of failed banks'],'red',{w:300});
},
steps:[
 {k:'setup',t:'The standing window',short:'Window',m:{loan:'at the ceiling rate'},
  b:'A sound bank that is short of cash can always borrow from the central bank’s standing facility, at the top of the corridor: the Fed’s discount window, Bank Indonesia’s lending facility (6.75% in November 2026). It must pledge collateral. In a wider liquidity problem Bank Indonesia can also give a solvent bank a short-term liquidity loan, called <b>PLJP</b>.'},
 {k:'technique',t:'Collateral and haircuts',short:'Haircuts',m:{col:'$100M of loans',loan:'≈ $70M'},
  b:'The central bank protects itself with <b>haircuts</b>: it lends less than the collateral is worth, more for safe government bonds, less for business loans. This is Bagehot’s “good collateral” in practice (lesson 7.5), and why holding government bonds makes a bank easier to rescue.'},
 {k:'tradeoff',t:'Emergency facilities and moral hazard',short:'Moral hazard',
  b:'In a big panic central banks invent new facilities, as the Fed did in 2008 and again in March 2023 with the Bank Term Funding Program after SVB failed. The cost is <b>moral hazard</b>: if banks know they will be rescued, they take more risk. The answers are penalty rates, strict collateral, tough supervision and letting shareholders of failed banks lose everything.'}
]});

/* ======================================================= FX operations */
ML.add({id:'fx-ops',title:'FX Reserves & Currency Intervention',min:10,lvl:'Intermediate',
sub:'How a central bank uses its foreign-currency reserves to calm the exchange rate, and why it has to sterilise.',
keys:'foreign exchange intervention FX reserves sterilization triple intervention DNDF rupiah bank indonesia import cover',
learn:['Why hold FX reserves','Selling dollars to support the currency','Sterilisation','Bank Indonesia’s triple intervention'],
cheat:['FX reserves are a war chest; a common benchmark is ≥ 3 months of imports.','To support the rupiah, BI <b>sells dollars</b> and buys rupiah → rupiah liquidity shrinks.','<b>Sterilisation</b>: offsetting operations (e.g. buying bonds or cutting SRBI) so the intervention doesn’t also tighten money.','Bank Indonesia’s <b>triple intervention</b>: spot FX, domestic non-deliverable forwards (DNDF), and buying government bonds in the secondary market.'],
met:[['rp','Rupiah per $','dollar'],['fx','FX reserves','bank']],
draw(si,g){
  if(si===0)return g.box(430,120,260,70,'Rupiah under pressure','red',{hot:1,sub:'investors selling rupiah'})+g.A(430,158,430,230,{c:'edge'})+g.box(430,260,300,70,'Bank Indonesia sells $','orange',{hot:1,sub:'buys rupiah from the market'})+g.panel(110,330,'Effect',['more $ supply → rupiah steadier','FX reserves ↓','rupiah liquidity ↓'],'yellow',{w:250})+g.panel(500,330,'Limit',['reserves are finite','can’t defend a peg forever (1997)'],'red',{w:250});
  if(si===1)return ta(g,140,80,580,'Central Bank: intervention + sterilisation',['FX reserves  −2','Govt bonds  +2 (sterilise)'],['Bank reserves  −2','Bank reserves  +2'],{h:160})+g.T(430,300,'Net effect: fewer dollars held, but rupiah liquidity unchanged',{a:'middle',cls:'b'});
  return [['Spot FX','sell $ now','orange'],['DNDF','rupiah-settled hedges','blue'],['Bond market','buy what foreigners sell','green']].map(([t,s2,c],i)=>g.box(170+i*260,220,230,90,t,c,{hot:1,sub:s2})).join('')+g.T(430,120,'Bank Indonesia’s triple intervention',{a:'middle',cls:'b',size:16});
},
steps:[
 {k:'setup',t:'Leaning against a falling currency',short:'Intervene',m:{rp:'Rp18,245 (17 Nov 2026)',fx:'≈ 3+ months of imports target'},
  b:'When investors dump rupiah, Bank Indonesia can sell some of its dollar reserves and buy rupiah, adding dollar supply to the market. The rupiah stood at Rp18,245 per dollar on 17 November 2026, and BI raised its rate partly to support it. Reserves are finite, so intervention smooths moves; it can’t hold a level forever (lesson 7.7).'},
 {k:'technique',t:'Sterilisation',short:'Sterilise',
  b:'Buying rupiah from banks drains rupiah reserves, which would push money-market rates above the BI-Rate. To avoid tightening by accident, the central bank <b>sterilises</b>: it offsets the drain, for example by buying government bonds or issuing fewer SRBI. FX reserves fall, but domestic liquidity stays where policy wants it.'},
 {k:'history',t:'Triple intervention',short:'Triple',
  b:'Bank Indonesia acts in three markets at once: the <b>spot</b> FX market, <b>DNDF</b> (rupiah-settled forward contracts that let firms hedge without dollars changing hands) and the secondary <b>government bond</b> market, buying bonds when foreign investors sell. Together these calm the rupiah, bond yields and liquidity at the same time.'}
]});

/* ======================================================= case study: Japan's reserves, 2026 */
const JR=[[0,1359.4],[1,1369.8],[3,1410.7],[4,1374.7],[5,1383.0],[6,1305.9],[7,1287.5],[8,1287.1],[9,1207.5],[10,1178.4],[11,1179.1]],JRN=[12,1168.4];
const JMO=['Nov 25','Dec','Jan 26','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
ML.add({id:'japan-reserves',title:'Case Study: Japan’s Shrinking Reserves (2026)',min:11,lvl:'Intermediate',
sub:'Japan holds one of the largest piles of foreign reserves in the world. In 2026 it spent record sums defending the yen, and reserves fell from about $1.4 trillion to under $1.2 trillion. What reserves are made of, why they move even when nobody intervenes, and how much is enough.',
keys:'japan foreign exchange reserves yen intervention ministry of finance bank of japan 2026 record intervention joint intervention united states treasuries gold SDR IMF reserve position valuation effect settlement reserve adequacy carry trade',
learn:['What a country’s reserves are made of','Japan’s 2026 yen defence','Why reserves change without intervention','How much is enough'],
cheat:['Reserves = foreign-currency securities (mostly US Treasuries) + deposits + gold + SDRs + IMF reserve position.','In Japan the <b>Ministry of Finance</b> decides intervention and owns the reserves; the <b>Bank of Japan</b> executes the trades as its agent.','2026: ¥11.7T spent Apr 28–May 27, then a record ¥15.4T Jul 30–Aug 3, incl. ¥7.98T on Jul 30 alone and a joint operation with the US on Jul 31 (first since 1998).','Reserve change = intervention + <b>valuation</b> (gold price, bond prices, non-dollar currencies) + interest earned. Trades settle two days later, so they can land in the next month.','Japan is in no danger of running out; the limit is that selling dollars cannot cancel a wide US–Japan interest-rate gap for long.'],
met:[['res','Japan reserves','bank'],['int','Intervention','dollar']],
hero:1,
draw(si,g){
  if(si===0){const rows=[['Foreign securities',834.6,'blue','mostly US Treasuries'],['Deposits',150.7,'green','at foreign central banks & BIS'],['Gold',106.4,'yellow','27.2 million troy ounces'],['SDRs',60.6,'purple','IMF reserve asset'],['Other',15.7,'gray',''],['IMF reserve position',11.2,'orange','']];
    const P=g.plot({x:240,y:60,w:420,h:300,xr:[0,900],yr:[0,6],nx:9,ny:6,title:'Japan’s reserves, end of October 2026 ($ billion)'});
    let o=P.svg;rows.forEach(([l,v,c,n],i)=>{const y0=P.sy(5.8-i),y1=P.sy(5.2-i);o+=g.R(P.sx(0),y0,P.sx(v)-P.sx(0),y1-y0,{rx:4,fill:'var(--'+c+')',stroke:'var(--edge)',sw:1})+g.T(P.x-8,(y0+y1)/2+4,l,{a:'end',cls:'b'})+g.T(P.sx(v)+8,(y0+y1)/2+4,'$'+v.toFixed(0)+'B'+(n?'  · '+n:''),{cls:'m'});});
    return o+g.pill(450,395,'Total ≈ $1,179 billion','blue');}
  if(si===1||si===3){const P=g.plot({x:80,y:40,w:si===3?480:640,h:320,xr:[0,12],yr:[1100,1450],nx:12,ny:7,title:'Japan official reserve assets ($ billion, month-end)'});
    let o=P.svg+g.band(P,5,6.2,'red','¥11.7T sold',{ly:12})+g.band(P,8,9.1,'red','¥15.4T sold',{ly:12})+P.line(JR,'blue',{w:3})+P.line([JR[JR.length-1],JRN],'blue',{w:3,cls:'dash'})+P.pts(JR.map(([x,y])=>({x,y,c:'blue'})),4)+P.pts([{x:JRN[0],y:JRN[1],c:'orange'}],5);
    JMO.forEach((m,i)=>{if(i%2===0||i===12)o+=g.T(P.sx(i),P.y+P.h+14,m,{a:'middle',cls:'m',size:10})});
    for(let v=1100;v<=1450;v+=50)o+=g.T(P.x-6,P.sy(v)+3,v,{a:'end',cls:'m'});
    o+=g.T(P.sx(12)-4,P.sy(1168)+20,'Nov: $1,168B (reported)',{a:'end',cls:'b',c:'orange'})+g.T(P.sx(3)+8,P.sy(1410.7)-8,'Feb peak ≈ $1,411B',{cls:'b'});
    if(si===3)o+=g.panel(590,80,'How much is enough?',['Japan: still among the','  world’s largest holders','each record round used','  ~5–7% of the pile','limit = rate gap, not','  running out'],'green',{w:220});
    return o;}
  return g.table(70,60,[{t:'Month (2026)',w:120,a:'l'},{t:'Intervention',w:240,a:'l'},{t:'Reserves change',w:150},{t:'Why it differs',w:270,a:'l'}],[
    {c:['May','¥11.7T (≈ $74B), Apr 28–May 27','−$77B','plus valuation losses']},
    {c:['July','¥13.5T traded Jul 30–31','−$0.4B','trades settle 2 days later → August'],tone:'orange'},
    {c:['August','¥1.9T on Aug 3 + July trades settling','−$80B (record)','both rounds land here'],tone:'red'},
    {c:['September','none','−$29B','valuation and other changes']},
    {c:['October','none','+$0.7B','securities up, gold −$7B (price)'],tone:'green'},
    {c:['November','none reported','−$10.7B (reported)','gold −$7.1B, securities down']}],{rh:42})
    +g.panel(130,378,'Reserve change =',['intervention  +  valuation (gold, bond prices, euro etc.)  +  interest earned'],'blue',{w:600});
},
steps:[
 {k:'setup',t:'What reserves are made of',short:'The pile',m:{res:'$1,179B (Oct 2026)'},
  b:'A country’s official reserves are the foreign assets its authorities can use at short notice. At the end of October 2026 Japan held about <b>$1,179 billion</b>: about $835 billion of foreign securities (mostly US Treasuries), $151 billion of deposits at other central banks and the BIS, $106 billion of gold (27.2 million troy ounces), $61 billion of SDRs and smaller IMF and other items. In Japan the <b>Ministry of Finance</b> owns the reserves and decides on intervention; the <b>Bank of Japan</b> carries out the trades for it.'},
 {k:'history',t:'The 2026 yen defence',short:'Intervention',m:{int:'¥11.7T + ¥15.4T'},
  b:'The yen slid toward <b>164</b> per dollar, a four-decade low, because Japanese interest rates stayed far below US rates and investors borrowed cheap yen to invest elsewhere. Tokyo sold dollars and bought yen: a record <b>¥11.7 trillion</b> (about $74 billion) between 28 April and 27 May, then <b>¥15.4 trillion</b> (about $97 billion) on 30–31 July and 3 August, including ¥7.98 trillion on 30 July alone, the biggest single day ever. On 31 July the United States joined in, the first joint yen operation since 1998. Reserves fell from about $1.41 trillion in February to $1.18 trillion by September.',
  ch:['Same mechanics as Bank Indonesia selling dollars (lesson 10.7), on a far bigger scale']},
 {k:'math',t:'Why the numbers don’t match',short:'Valuation',m:{res:'Nov: −$10.7B (reported)'},
  b:'Reserves don’t move one-for-one with intervention. First, FX trades <b>settle two days later</b>, so the 30–31 July operations show up in August, which is why July barely moved and August fell a record $80 billion. Second, reserves are marked to market: when <b>gold</b> or bond prices fall, or the euro weakens against the dollar, the dollar value of the pile drops with no trade at all. Gold has been the swing factor lately: down about $7 billion in October on the same 27.2 million ounces, and, by the reported November figures, down another $7.1 billion, most of that month’s $10.7 billion fall.'},
 {k:'insight',t:'How much is enough?',short:'Adequacy',
  b:'For Indonesia the usual test is import cover (lesson 10.7) and having enough to repay short-term dollar debt, because running out is what turned 1997 into a crisis (lesson 7.7). Japan is different: it borrows in its own currency, is a large net creditor to the world, and even after 2026 still holds well over $1 trillion, with access to a Fed facility that lends dollars against Treasuries instead of selling them. Its real limit is that each round of selling dollars only buys time while the interest-rate gap that weakens the yen remains. That is why intervention works best alongside a change in interest rates.'}
]});

/* ======================================================= QE / QT mechanics */
ML.add({id:'qe-qt',title:'QE, QT & Burden Sharing',min:11,lvl:'Advanced',
sub:'Large-scale bond buying swells the central bank’s balance sheet and bank reserves; quantitative tightening shrinks them.',
keys:'quantitative easing quantitative tightening balance sheet fed $9 trillion burden sharing bank indonesia 2020 monetisation',
learn:['QE step by step','Why reserves balloon','QT: letting bonds run off','Bank Indonesia’s burden sharing (2020–22)'],
cheat:['<b>QE</b>: the central bank buys bonds at scale with new reserves → long-term yields ↓, asset prices ↑, bank reserves ↑ (lesson 6.5).','The Fed’s balance sheet grew from under $1 trillion before 2008 to about $9 trillion by 2022.','<b>QT</b>: let bonds mature without replacing them → reserves shrink.','Indonesia: an emergency 2020 law let Bank Indonesia buy government bonds directly to fund the COVID response (“burden sharing”), a time-limited form of monetisation.'],
met:[['bs','Balance sheet','dollar']],
draw(si,g){
  if(si===0)return ta(g,60,80,370,'Central bank',['Govt bonds  +500'],['Bank reserves  +500'])+ta(g,460,80,370,'Investors & banks',['Bonds  −500','Deposits / reserves  +500'],[])+g.T(430,320,'QE: swap bonds for reserves, at scale',{a:'middle',cls:'b'});
  if(si===1){const P=g.plot({x:100,y:50,w:620,h:330,xr:[2007,2026],yr:[0,10],nx:19,ny:5,title:'Fed total assets ($ trillion, approx.)'});const pts=[[2007,.9],[2008.8,2.2],[2010,2.3],[2011.5,2.9],[2013,3.6],[2014.8,4.5],[2017.8,4.45],[2019.6,3.8],[2020.3,6.6],[2021,7.4],[2022.3,8.95],[2023.5,8.2],[2024.5,7.2],[2025.9,6.6]];let s=P.svg+P.line(pts,'green',{w:3});[2008,2012,2016,2020,2024].forEach(y=>s+=g.T(P.sx(y),P.y+P.h+14,y,{a:'middle',cls:'m'}));[0,2,4,6,8,10].forEach(v=>s+=g.T(P.x-6,P.sy(v)+3,'$'+v+'T',{a:'end',cls:'m'}));return s+g.pill(P.sx(2009),P.sy(2.6)-14,'QE1','green')+g.pill(P.sx(2020.3),P.sy(6.6)-14,'COVID','green')+g.pill(P.sx(2023.5),P.sy(8.2)-16,'QT','red')}
  return g.panel(110,100,'QE by a large reserve-currency CB',['buys bonds in the market','from investors','temporary, reversible (QT)'],'green',{w:300})+g.panel(460,100,'Indonesia 2020–22: burden sharing',['emergency law (2020)','BI buys govt bonds directly','funds health & social spending','time-limited, then ended'],'orange',{w:300});
},
steps:[
 {k:'technique',t:'QE step by step',short:'QE',m:{bs:'+$500B'},
  b:'In QE the central bank buys bonds by the hundreds of billions, paying with new reserves. The bonds leave investors’ portfolios, pushing long-term yields down and prices up (lesson 3.5); investors move into other assets (lesson 4.6). The banking system ends up holding enormous reserves, which is why the Fed had to move to a floor system (lesson 10.3).'},
 {k:'history',t:'The Fed’s balance sheet',short:'Fed',m:{bs:'≈ $0.9T → $9T'},
  b:'The Fed held under $1 trillion of assets before 2008. QE after the 2008 crisis and again in 2020 took it to about $9 trillion by 2022. Since then <b>QT</b> (quantitative tightening) has let bonds mature without reinvesting, shrinking it. Figures on the chart are approximate; FRED series WALCL has the exact weekly data.'},
 {k:'history',t:'Indonesia’s burden sharing',short:'Indonesia',
  b:'In 2020 an emergency law allowed Bank Indonesia to buy government bonds directly to help pay for the COVID-19 response, sharing the cost with the treasury (“burden sharing”). It was a time-limited form of monetisation (lesson 6.5) for an emerging economy that cannot print the world’s currency (lesson 8.6), and it was wound down as the emergency ended.',
  ch:['! Same tool, different risk: an EM printing for its government risks the currency more than the Fed does']}
]});
})();
