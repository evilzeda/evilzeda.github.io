/* 12 · Payout Policy: Dividends & Buybacks. Uses Kopi Kita Corp from the live model (FY26E figures). $M unless stated.
   Tax rates in the dividend-vs-buyback lesson are illustrative; real rates differ by country and investor. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F,S=CF.S,o=S.o;
const P=v=>F.p(v,1),P0=v=>F.p(v,0),M=v=>F.m(v),M1=v=>F.m(v,1),$=v=>F.d(v,2),X=v=>F.x(v,1);
const SH=S.dil,PX=o.price,MC=SH*PX,NI=S.ni1,EPS=NI/SH,minCash=25;
/* ---------- cash available to return ---------- */
const capex1=S.capex[1],fcfe=S.cfo+S.cfi,afterDebt=fcfe-o.amort,excess=o.cash-minCash,avail=afterDebt+excess;
/* ---------- dividend ---------- */
const DPS=0.40,DIV=DPS*SH,payout=DIV/NI,yld=DPS/PX;
/* ---------- buyback ---------- */
const BB=45,rc=.04,BBsh=BB/PX,SH2=SH-BBsh,lostInt=BB*rc*(1-o.tax),EPS2=(NI-lostInt)/SH2,IV=S.dcfPx,EQI=IV*SH;
const vps=p=>(EQI-BB)/(SH-BB/p);
/* ---------- equivalence: an investor with 1% ---------- */
const own=.01,inv0=own*SH*1e6,px1=PX-DPS;
/* ---------- Lintner smoothing ---------- */
const EP=[0.80,0.92,0.70,0.95,1.04,0.86,1.10,1.22,1.05,1.30],TP=.40,SPD=.3;
const DV=[];EP.forEach((e,i)=>{const prev=i?DV[i-1]:0.30;DV.push(prev+SPD*(TP*e-prev))});
/* ---------- leveraged recap ---------- */
const RD=300,lev0=o.debt/S.ebitda[0],lev1=(o.debt+RD)/S.ebitda[0],SPEC=RD/SH,shield=RD*o.tax,pxEx=PX-SPEC+shield/SH;
const int0=o.debt*o.kd,int1=int0+RD*.075,cov0=S.ebitda[0]/int0,cov1=S.ebitda[0]/int1;

/* ======================================================= uses of cash */
ML.add({id:'payout-uses',title:'What to Do With Spare Cash',min:9,lvl:'Beginner',
sub:'Invest first, keep a buffer, repay debt to target, then return the rest to shareholders.',
keys:'payout policy capital allocation free cash flow to equity excess cash dividends buybacks reinvest debt paydown hierarchy',
learn:['The capital allocation ladder','Free cash flow to equity','How much Kopi Kita can return','Why payout does not create value by itself'],
cheat:['Order: fund projects with NPV > 0, keep a liquidity buffer, meet debt targets, then return the rest.','FCFE = cash from operations − capex − debt repayment (+ new borrowing).','Hoarding cash a company cannot invest well destroys value (cash earns less than the cost of equity).','In a perfect market, paying out cash does not change total shareholder value (Miller–Modigliani); taxes, signals and discipline do.'],
met:[['fcfe','FCFE after debt repayment','dollar'],['ex','Excess cash','bank'],['av','Available to return','check']],
draw(si,g){
  const s=[];
  if(si===0){
    const R=[['1','Invest in projects with NPV > 0','new cafés, roastery (module 06)','green'],['2','Keep a cash buffer','$25M minimum for bad months','blue'],['3','Repay debt to target','scheduled $50M a year','orange'],['4','Return the rest','dividends or buybacks','purple']];
    R.forEach(([n,t,sub,c],i)=>{const y=70+i*90,x=120+i*60;s.push(g.box(x+180,y+30,360,62,t,c,{sub}),g.C(x-20,y+30,16,c),g.T(x-20,y+35,n,{a:'middle',cls:'b'}))});
  }else if(si===1){
    s.push(g.wf(70,60,620,300,[['Cash from\noperations',S.cfo,'t'],['Capex',-capex1],['Debt\nrepayment',-o.amort],['FCFE',afterDebt,'t'],['Excess\ncash',excess],['Available',avail,'t']],{fmt:v=>F.n(v,1),gap:24}));
    s.push(g.T(70,410,`Kopi Kita FY26E. Excess cash = cash ${M(o.cash)} − ${M(minCash)} buffer.`,{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Miller–Modigliani (1961)',['perfect markets: value comes','from investments, not from','how cash is handed out','pay $1 → share price falls $1'],'blue',{w:340}),g.panel(450,80,'Real world differences',['taxes on dividends vs gains','signals to the market','discipline: less cash to waste','flexibility and EPS optics'],'orange',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'technique',t:'The capital allocation ladder',short:'Ladder',
  b:'Every year Kopi Kita’s board decides where cash goes. First fund every project worth more than it costs (NPV > 0). Then keep a buffer for bad months and meet the debt plan. Only what is left belongs back with shareholders.'},
 {k:'math',t:'How much can be returned?',short:'Capacity',m:{fcfe:M1(afterDebt),ex:M(excess),av:M1(avail)},
  b:`In FY26E operations bring in ${M1(S.cfo)}. After ${M1(capex1)} of capex and ${M(o.amort)} of scheduled debt repayment, <b>free cash flow to equity</b> is ${M1(afterDebt)}. Add ${M(excess)} of cash above the buffer: about <b>${M(avail)}</b> could go back to shareholders this year.`},
 {k:'insight',t:'Payout does not create value by itself',short:'M&M',
  b:'Miller and Modigliani showed that in a perfect market the payout decision is irrelevant: a $1 dividend lowers the share price by $1. Value comes from the investments. What matters in practice are the frictions, covered in the next lessons: taxes, signals, flexibility and discipline.'}
]});

/* ======================================================= dividends */
ML.add({id:'dividends',title:'Dividends: Mechanics, Yield & Payout Ratio',min:9,lvl:'Beginner',
sub:'Declaration, ex-dividend, record and payment dates; the price drop on the ex-date; regular vs special dividends.',
keys:'dividend per share payout ratio dividend yield declaration date ex-dividend date record date payment date special dividend scrip dividend',
learn:['The four dividend dates','Why the price drops on the ex-date','Payout ratio and dividend yield','Regular, special and scrip dividends'],
cheat:['Dividend per share (DPS) × shares = total dividend.','Payout ratio = dividends ÷ net income. Dividend yield = DPS ÷ share price.','Buy before the ex-dividend date to receive the dividend; on the ex-date the price drops by about the dividend.','Special dividends are one-offs; scrip dividends pay in new shares instead of cash.'],
met:[['dps','Dividend per share','dollar'],['po','Payout ratio','pie'],['yl','Dividend yield','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.timeline(110,200,640,[['Declaration','board announces'],['Ex-dividend','buyers no longer\nentitled'],['Record','register checked'],['Payment','cash arrives']],{done:3,c:'green'}));
    s.push(g.T(110,110,`Kopi Kita declares ${$(DPS)} per share`,{cls:'b'}));
  }else if(si===1){
    const Pl=g.plot({x:90,y:60,w:600,h:300,xr:[0,10],yr:[14,15.6],nx:10,ny:8,xl:'trading days',title:'share price ($)'});
    const pts=[[0,15.02],[1,15.05],[2,14.98],[3,15.03],[4,15.0],[5,14.6],[6,14.62],[7,14.58],[8,14.63],[9,14.6],[10,14.61]];
    s.push(Pl.svg,Pl.line(pts,'blue',{w:2.5}),Pl.line([[5,14],[5,15.6]],'red',{cls:'dash'}),g.T(Pl.sx(5)+6,Pl.sy(15.5),'ex-dividend date',{cls:'b',c:'red'}),g.A(Pl.sx(4.6),Pl.sy(15),Pl.sx(4.6),Pl.sy(14.62),{c:'red',l:'−$0.40',lt:'red'}));
    [14,14.4,14.8,15.2,15.6].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,v.toFixed(2),{a:'end',cls:'m'})));
  }else if(si===2){
    s.push(g.table(80,70,[{t:'',w:280,a:'l'},{t:'Kopi Kita FY26E',w:200}],[{c:['Net income',M1(NI)]},{c:['Diluted shares (M)',F.n(SH,0)]},{c:['Dividend per share',$(DPS)]},{c:['Total dividend',M1(DIV)],b:1},{c:['Payout ratio',P0(payout)],tone:'green'},{c:['Dividend yield at $15',P(yld)],tone:'green'}],{rh:36}));
    s.push(g.panel(620,80,'Typical ranges',['utilities: 60–80%','consumer staples: 40–60%','growth tech: 0%'],'blue',{w:210}));
  }else{
    s.push(g.table(70,70,[{t:'Type',w:180,a:'l'},{t:'What it is',w:320,a:'l'},{t:'Signal',w:220,a:'l'}],[{c:['Regular','same or rising every period','“we can sustain this”']},{c:['Special','one-off, e.g. after an asset sale','“extra cash, not repeatable”']},{c:['Scrip','new shares instead of cash','keeps cash in the company']},{c:['Cut / suspended','lower or no dividend','often read as distress']}],{rh:42}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Four dates',short:'Dates',m:{dps:$(DPS)},
  b:`The board <b>declares</b> ${$(DPS)} a share. Anyone holding before the <b>ex-dividend date</b> gets it; the company checks its register on the <b>record date</b> and sends the cash on the <b>payment date</b>.`},
 {k:'insight',t:'The price drops on the ex-date',short:'Ex-date',
  b:'On the ex-dividend date the shares stop carrying the right to the dividend, so the price falls by roughly the dividend. Shareholders are no richer: value moved from the share price into their bank accounts.'},
 {k:'math',t:'Payout ratio and yield',short:'Ratios',m:{po:P0(payout),yl:P(yld)},
  b:`${$(DPS)} × ${F.n(SH)}M shares = ${M1(DIV)}, a <b>payout ratio</b> of ${P0(payout)} of net income and a <b>dividend yield</b> of ${P(yld)} at $15. Mature, stable businesses pay out more; fast-growing ones reinvest.`},
 {k:'tradeoff',t:'Kinds of dividend',short:'Types',
  b:'Regular dividends are a promise markets take seriously, so boards raise them only when they can sustain them. One-off windfalls go out as <b>special</b> dividends; <b>scrip</b> dividends hand out shares to preserve cash.'}
]});

/* ======================================================= buybacks */
ML.add({id:'buybacks',title:'Share Buybacks: EPS, Value & Price Paid',min:11,lvl:'Intermediate',
sub:'Buying back shares raises EPS, but only buying below intrinsic value helps the shareholders who stay.',
keys:'share buyback repurchase open market tender offer accelerated share repurchase eps accretion intrinsic value wealth transfer',
learn:['How a buyback works','Why EPS goes up','When a buyback creates value for remaining holders','Open market, tender offer, ASR'],
cheat:['Shares bought = amount ÷ price. Fewer shares → higher EPS, even if value is unchanged.','Lost interest on the cash used reduces net income slightly.','Buying below intrinsic value transfers value from sellers to remaining holders; buying above does the reverse.','Methods: open-market purchases over months, a tender offer at a fixed premium, or an accelerated share repurchase (ASR) through a bank.'],
met:[['sh','Shares bought (M)','hash'],['eps','EPS change','trend'],['iv','Intrinsic value / share','target']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(180,90,140,300,[['Shares held by others',SH2,'blue'],['Bought back',BBsh,'orange']],{title:`${F.n(SH)}M shares`,side:'l',fmt:v=>F.n(v,1)+'M'}));
    s.push(g.table(450,110,[{t:'',w:190,a:'l'},{t:'Before',w:90},{t:'After',w:90}],[{c:['Shares (M)',F.n(SH,1),F.n(SH2,1)]},{c:['Net income',M1(NI),M1(NI-lostInt)]},{c:['EPS',$(EPS),$(EPS2)],b:1,tone:'green'}],{rh:36}));
    s.push(g.T(450,280,`Net income falls ${M1(lostInt)}:`,{cls:'m'}),g.T(450,296,'interest no longer earned on the cash.',{cls:'m'}));
  }else if(si===1){
    const Pl=g.plot({x:90,y:60,w:600,h:300,xr:[10,22],yr:[15.3,16.0],nx:12,ny:7,title:'intrinsic value per remaining share ($), by buyback price paid'});
    s.push(Pl.svg,Pl.fn(vps,'blue',{w:2.5}),Pl.line([[IV,15.3],[IV,16.0]],'gray',{cls:'dash'}),Pl.line([[10,IV],[22,IV]],'gray',{cls:'dot'}));
    [10,12,14,16,18,20,22].forEach(v=>s.push(g.T(Pl.sx(v),Pl.y+Pl.h+14,'$'+v,{a:'middle',cls:'m'})));
    [15.4,15.6,15.8,16.0].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,v.toFixed(1),{a:'end',cls:'m'})));
    s.push(g.T(Pl.sx(IV)+6,Pl.y+16,`intrinsic ${$(IV)}`,{cls:'b'}),g.T(Pl.sx(11.2),Pl.sy(vps(11))+26,'cheap: stayers gain',{cls:'b',c:'green'}),g.T(Pl.sx(21.6),Pl.sy(vps(21))+26,'expensive: stayers lose',{a:'end',cls:'b',c:'red'}),g.C(Pl.sx(PX),Pl.sy(vps(PX)),7,'orange'),g.T(Pl.sx(PX)+10,Pl.sy(vps(PX))-10,'at $15',{cls:'b',c:'orange'}));
  }else{
    s.push(g.table(70,70,[{t:'Method',w:210,a:'l'},{t:'How',w:300,a:'l'},{t:'Good for',w:220,a:'l'}],[{c:['Open market','broker buys on the exchange over months','flexibility, small programmes']},{c:['Tender offer','offer to buy at a fixed premium','large, fast, signals confidence']},{c:['Accelerated (ASR)','bank delivers shares upfront, buys later','immediate EPS effect']},{c:['Direct / private','buy from one big holder','exiting a stake']}],{rh:42}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Fewer shares, higher EPS',short:'EPS',m:{sh:F.n(BBsh,1),eps:'+'+P((EPS2/EPS)-1)},
  b:`Kopi Kita spends ${M(BB)} buying shares at $15: ${F.n(BBsh,1)}M shares disappear. Net income dips slightly (no interest on the cash) but is shared among fewer shares, so EPS rises from ${$(EPS)} to <b>${$(EPS2)}</b> (+${P(EPS2/EPS-1)}). Higher EPS alone does not mean shareholders are richer.`},
 {k:'insight',t:'Price paid decides who wins',short:'Value',m:{iv:$(IV)},
  b:`The DCF puts intrinsic value at ${$(IV)} a share. Buying below that hands value from selling shareholders to those who stay; buying above it does the opposite. At $15 the buyback adds a little value for remaining holders. Many buybacks are done after shares have risen, which is exactly backwards.`},
 {k:'technique',t:'How companies buy back',short:'Methods',
  b:'Most programmes buy on the open market a little each day. A <b>tender offer</b> buys a large block quickly at a premium; an <b>accelerated share repurchase</b> lets a bank hand over shares today and buy them in the market over the following months.'}
]});

/* ======================================================= dividend vs buyback */
const TD=.25,TG=.15,BASIS=10;
ML.add({id:'div-vs-buyback',title:'Dividend or Buyback?',min:10,lvl:'Intermediate',
sub:'For an investor they are equivalent before tax. Taxes, flexibility and signals tip the balance.',
keys:'dividend vs buyback homemade dividend tax efficiency capital gains signalling flexibility miller modigliani equivalence',
learn:['Proving the two are equivalent','Homemade dividends','Tax differences (illustrative rates)','Flexibility, signals and incentives'],
cheat:['A shareholder who wants cash from a buyback can sell a few shares: a “homemade dividend”.','Before tax, a dividend and a buyback of the same size leave shareholders equally wealthy.','Dividends are usually taxed in full; selling shares is taxed only on the gain, and only if you sell.','Dividends are sticky (cutting is punished); buybacks can be switched off quietly.'],
met:[['w','Investor wealth','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    const nS=own*SH*1e6,shBB=own*SH*1e6,pxBB=(MC-DIV)/(SH-DIV/PX);
    s.push(g.table(60,70,[{t:'Investor owns 1% of Kopi Kita',w:260,a:'l'},{t:'Before',w:130},{t:'Dividend',w:130},{t:'Buyback',w:130}],[
      {c:['Shares held',F.n(nS),F.n(nS),F.n(shBB)]},{c:['Share price',$(PX),$(px1),$(pxBB)]},{c:['Value of shares',F.d(nS*PX/1e6,2)+'M',F.d(nS*px1/1e6,2)+'M',F.d(shBB*pxBB/1e6,2)+'M']},{c:['Cash received','—',F.d(nS*DPS/1e6,2)+'M','—']},{c:['Total wealth',F.d(nS*PX/1e6,2)+'M',F.d((nS*px1+nS*DPS)/1e6,2)+'M',F.d(shBB*pxBB/1e6,2)+'M'],b:1,top:1,tone:'green'}],{rh:36}));
    s.push(g.T(60,330,`Same ${M1(DIV)} returned both ways. In the buyback the investor’s stake rises slightly as others sell.`,{cls:'m'}));
  }else if(si===1){
    const cash=own*DIV,sellSh=cash/PX,gain=sellSh*(PX-BASIS);
    s.push(g.bars(120,90,300,260,[cash*TD,gain*TG],{labels:['Dividend tax','Tax on selling shares'],c:['red','green'],fmt:v=>'$'+F.n(v*1e6/1e3,0)+'k',gap:60,max:cash*TD*1.2}));
    s.push(g.panel(480,90,'Illustrative rates',[`dividends ${P0(TD)} on the whole amount`,`gains ${P0(TG)} on the profit only`,`bought at $${BASIS}, sells at $${PX}`,`cash wanted: ${F.d(cash,3)}M`],'blue',{w:320}));
  }else{
    s.push(g.table(70,70,[{t:'',w:220,a:'l'},{t:'Dividend',w:250,a:'l'},{t:'Buyback',w:250,a:'l'}],[{c:['Tax (most investors)','taxed when paid','taxed only on gain, when sold']},{c:['Flexibility','sticky: cuts punished','turn on and off quietly']},{c:['Signal','confidence in steady cash','“we think shares are cheap”']},{c:['Who gets cash','every holder','only sellers']},{c:['Management incentive','neutral','raises EPS, can flatter bonuses']}],{rh:40}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Equivalent before tax',short:'Equivalence',m:{w:F.d(own*MC,2)+'M'},
  b:`An investor owning 1% of Kopi Kita has ${F.d(own*MC,2)}M. With a ${$(DPS)} dividend she gets cash and the price drops; with a buyback of the same ${M1(DIV)} she keeps her shares at an unchanged price. Her wealth is the same either way, and she can sell a few shares to create a <b>homemade dividend</b>.`},
 {k:'tradeoff',t:'Taxes break the tie',short:'Taxes',
  b:`With illustrative rates of ${P0(TD)} on dividends and ${P0(TG)} on capital gains, the investor raising the same cash by selling shares pays tax only on the profit, a fraction of the dividend tax. Rates and rules vary widely by country and investor type; tax-exempt funds may not care at all.`},
 {k:'recap',t:'Choosing the mix',short:'Mix',
  b:'Many companies pay a steady, modest dividend they can always afford and return the variable rest through buybacks. That keeps the signal of a reliable dividend while keeping flexibility for bad years.'}
]});

/* ======================================================= smoothing & signalling */
ML.add({id:'dividend-smoothing',title:'Dividend Smoothing & Signalling',min:8,lvl:'Intermediate',
sub:'Companies move dividends slowly toward a target payout. Markets read changes as news about the future.',
keys:'dividend smoothing lintner model target payout ratio speed of adjustment signalling dividend cut information asymmetry',
learn:['The Lintner model of dividend policy','Target payout and speed of adjustment','Why cuts are so painful','Signals and information'],
cheat:['Lintner (1956): DPS(t) = DPS(t−1) + speed × (target payout × EPS(t) − DPS(t−1)).','Managers raise dividends only when they believe higher earnings will last.','Because dividends are smoothed, a cut signals bad news and the price usually falls sharply.','Signalling: management knows more than investors, so payout choices reveal information.'],
met:[['tp','Target payout','pie'],['sp','Speed of adjustment','timer']],
draw(si,g){
  const s=[];
  const Pl=g.plot({x:80,y:60,w:540,h:300,xr:[0,9],yr:[0,1.4],nx:9,ny:7,xl:'year',title:'$ per share'});
  s.push(Pl.svg,Pl.line(EP.map((e,i)=>[i,e]),'orange',{w:2.5}),Pl.pts(EP.map((e,i)=>({x:i,y:e,c:'orange'})),4),g.T(Pl.sx(9)+6,Pl.sy(EP[9])+4,'EPS',{cls:'b',c:'orange'}));
  [0,.4,.8,1.2].forEach(v=>s.push(g.T(Pl.x-8,Pl.sy(v)+4,v.toFixed(1),{a:'end',cls:'m'})));
  if(si>=1)s.push(Pl.line(EP.map((e,i)=>[i,TP*e]),'gray',{cls:'dash'}),g.T(Pl.sx(9)+6,Pl.sy(TP*EP[9])-6,'40% of EPS',{cls:'m'}));
  if(si>=1)s.push(Pl.line(DV.map((d,i)=>[i,d]),'green',{w:3}),Pl.pts(DV.map((d,i)=>({x:i,y:d,c:'green'})),4),g.T(Pl.sx(9)+6,Pl.sy(DV[9])+14,'dividend',{cls:'b',c:'green'}));
  if(si===2)s.push(g.panel(705,150,'A cut',['read as “earnings','will stay low”','price falls far','more than the','cash saved'],'red',{w:148}));
  return s.join('');
},
steps:[
 {k:'setup',t:'Earnings jump around',short:'EPS',
  b:'Kopi Kita’s earnings per share move with coffee prices, weather and openings. If the dividend were a fixed share of each year’s earnings, it would jump up and down too.'},
 {k:'technique',t:'The Lintner model',short:'Lintner',m:{tp:P0(TP),sp:P0(SPD)},
  b:`Boards instead aim at a <b>target payout</b> (here ${P0(TP)} of EPS) but close only part of the gap each year (here ${P0(SPD)}). The dividend line is smooth and rises steadily, even in years when earnings dip.`},
 {k:'insight',t:'Dividends as signals',short:'Signals',
  b:'Because boards smooth dividends, a raise says “we expect higher earnings to last” and a cut says the opposite. Markets react strongly, so boards avoid cuts unless they have no choice: one more reason to set the regular dividend at a level the business can always afford.'}
]});

/* ======================================================= leveraged recap */
ML.add({id:'leveraged-recap',title:'Special Dividends & Leveraged Recapitalisations',min:10,lvl:'Advanced',
sub:'Borrow to pay a large one-off dividend: more tax shield and discipline, more risk.',
keys:'leveraged recapitalization dividend recap special dividend debt tax shield trade-off theory financial distress private equity',
learn:['What a leveraged recap is','Effect on leverage and coverage','Tax shield vs distress risk','Dividend recaps by private equity owners'],
cheat:['Leveraged recap: borrow and pay the proceeds out as a special dividend or buyback.','Benefit: interest is tax-deductible (tax shield) and debt disciplines management.','Cost: higher leverage, lower coverage, less room for bad years (trade-off theory).','PE owners use dividend recaps to return cash to their fund before selling the company.'],
met:[['nd','New borrowing','bank'],['sp','Special dividend / share','dollar'],['lv','Debt / EBITDA','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(150,220,180,70,'Lenders','orange',{sub:'new term loan'}),g.box(430,220,180,70,'Kopi Kita','blue',{hot:1}),g.box(710,220,180,70,'Shareholders','green',{sub:'special dividend'}));
    s.push(g.A(242,220,338,220,{c:'orange',l:M(RD),lt:'orange'}),g.A(522,220,618,220,{c:'green',l:$(SPEC)+' / share',lt:'green'}),g.A(338,250,242,250,{c:'red',dash:1,l:'interest for years',lt:'red',ly:16}));
  }else if(si===1){
    s.push(g.table(80,70,[{t:'',w:250,a:'l'},{t:'Before',w:140},{t:'After recap',w:140}],[{c:['Debt',M(o.debt),M(o.debt+RD)]},{c:['Debt / EBITDA',X(lev0),X(lev1)],cc:[null,null,'orange']},{c:['Interest a year',M1(int0),M1(int1)]},{c:['EBITDA / interest',X(cov0),X(cov1)],cc:[null,null,'orange']},{c:['Debt limit (module 04 example)','4.5x','only 1.0x headroom'],cc:[null,null,'red']}],{rh:38}));
  }else if(si===2){
    s.push(g.wf(80,60,520,300,[['Price\nbefore',PX,'t'],['Special\ndividend',-SPEC],['Tax shield\n(per share)',shield/SH],['Price\nafter',pxEx,'t']],{fmt:v=>v.toFixed(2),gap:40,min:0,max:16}));
    s.push(g.panel(640,80,'Trade-off theory',['+ tax shield','+ discipline','− distress costs','− less flexibility'],'blue',{w:190}));
  }else{
    s.push(g.panel(70,80,'Dividend recap (PE)',['sponsor borrows at the','portfolio company and pays','itself a dividend','→ locks in returns early','→ raises MOIC and IRR'],'purple',{w:340}),g.panel(450,80,'When it goes wrong',['earnings fall, debt stays','see BeanBox in module 11','lenders now demand limits','  (restricted payments','   covenants)'],'red',{w:340}));
  }
  return s.join('');
},
steps:[
 {k:'deal',t:'Borrow to pay out',short:'Recap',m:{nd:M(RD),sp:$(SPEC)},
  b:`In a <b>leveraged recapitalisation</b> Kopi Kita borrows ${M(RD)} and pays it straight out as a special dividend of <b>${$(SPEC)}</b> a share. The business is unchanged; only its financing is.`},
 {k:'problem',t:'More debt, less room',short:'Leverage',m:{lv:X(lev1)},
  b:`Leverage rises from ${X(lev0)} to <b>${X(lev1)}</b> EBITDA and interest coverage falls from ${X(cov0)} to ${X(cov1)}. Headroom under a 4.5x debt limit shrinks to 1.0x of EBITDA: one bad year and the company can no longer borrow or pay dividends.`},
 {k:'math',t:'Tax shield vs distress',short:'Trade-off',
  b:`Interest is tax-deductible, so the new debt adds a tax shield worth roughly ${M(shield)} (debt × tax rate, if permanent): the share price after the dividend is ${$(pxEx)}, not ${$(PX-SPEC)}. Against that sits a higher chance of financial distress. The <b>trade-off theory</b> says the right leverage balances the two.`},
 {k:'recap',t:'Private equity’s favourite',short:'Recap',
  b:'Sponsors often run dividend recaps on their portfolio companies to pay their fund back early, which lifts IRR. Lenders protect themselves with restricted-payments covenants. Taken too far, a recap leaves a company that cannot survive a downturn, as BeanBox showed.'}
]});
})();
