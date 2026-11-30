/* 07 · Transfer Pricing: internal (management) and international (tax). Countries are fictional on purpose. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F,C=CF.S,o=C.o;
const M=v=>F.n(v,1),M0=v=>F.n(v,0),$=v=>'$'+v.toFixed(2);
/* the case: Lowland roastery (80% owned) sells roasted beans to Highland cafés */
const TP={V:15,vc:5.0,fc:6.0,opex:.5,cafeProfit:180,mkt:8.05,outside:8.30,tH:.25,tL:.10,min:.15,cur:9.50,nci:.2};
const roP=p=>(p-TP.fc)*TP.V,caP=p=>TP.cafeProfit-p*TP.V,grp=TP.cafeProfit-TP.fc*TP.V;
const tax=(p,mn)=>TP.tH*Math.max(0,caP(p))+Math.max(mn?TP.min:TP.tL,TP.tL)*Math.max(0,roP(p));
const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y),i=(b.length-1)*p,l=Math.floor(i);return b[l]+(b[Math.ceil(i)]-b[l])*(i-l)};
const CUPS=[7.40,7.70,7.90,8.00,8.10,8.30,8.60,8.90],cLo=q(CUPS,.25),cMed=q(CUPS,.5),cHi=q(CUPS,.75);
const RPM={resale:14,gmLo:.25,gmHi:.35},CPM={lo:.20,hi:.40},TNMM={lo:.08,med:.11,hi:.15};
const PS={combined:60,brand:.7};
const adj=(TP.cur-cMed)*TP.V,adjTax=adj*TP.tH,dblTax=adj*TP.tL,pen=.2,openYrs=3,exposure=openYrs*adjTax*(1+pen);
const barsPair=(g,x,y,w,h,rows,mx)=>{let s='';const bw=(w-40)/rows.length;rows.forEach(([l,a,b],i)=>{const X=x+i*bw,sc=h/mx;s+=g.R(X+6,y+h-a*sc,bw/2-10,a*sc,{fill:'color-mix(in srgb,var(--orange) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.2})+g.R(X+bw/2,y+h-b*sc,bw/2-10,b*sc,{fill:'color-mix(in srgb,var(--green) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.2})+g.T(X+bw/4+1,y+h-a*sc-5,M0(a),{a:'middle',cls:'b'})+g.T(X+bw*.75-5,y+h-b*sc-5,M0(b),{a:'middle',cls:'b'})+g.T(X+bw/2-2,y+h+16,l,{a:'middle',cls:'m'})});return s+`<line x1="${x}" y1="${y+h}" x2="${x+w-40}" y2="${y+h}" style="stroke:var(--edge);stroke-width:1.3"/>`};
const legend2=(g,x,y)=>g.R(x,y,12,12,{fill:'var(--orange)'})+g.T(x+18,y+10,'Roastery (Lowland)',{cls:'m'})+g.R(x+170,y,12,12,{fill:'var(--green)'})+g.T(x+188,y+10,'Cafés (Highland)',{cls:'m'});

/* ======================================================= what is transfer pricing */
ML.add({id:'transfer-pricing',title:'What Is Transfer Pricing?',min:9,lvl:'Beginner',
sub:'The price one part of a group charges another. It never changes group profit, but it decides where the profit shows up.',
keys:'transfer pricing intercompany intragroup related party controlled transaction divisions subsidiaries',
learn:['What an intercompany (controlled) transaction is','How the transfer price splits group profit','Why group profit does not change','Who cares: managers, minority owners, tax authorities'],
cheat:['Transfer price = price charged between divisions or subsidiaries of the same group.','Total group profit is unchanged; only its location moves.','Matters for divisional performance, bonuses, minority shareholders, customs and tax.'],
met:[['p','Transfer price','dollar'],['r','Roastery profit','layers'],['c','Café profit','trend'],['g','Group profit','check']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,220,220,80,'Roastery','orange',{sub:'Lowland · 80% owned',hot:1}),g.box(660,220,220,80,'Cafés','green',{sub:'Highland',hot:1}));
    s.push(g.A(312,200,548,200,{c:'orange',l:`${TP.V}M kg of beans a year`,lt:'orange'}),g.A(548,240,312,240,{c:'green',l:'$ transfer price per kg',lt:'green'}));
    s.push(g.T(430,360,'Same owner on both sides: nobody is forced to agree a fair price.',{a:'middle',cls:'b'}));
  }else if(si===1){
    s.push(g.T(430,40,'Move the price: profit moves, the total does not',{a:'middle',cls:'b'}));
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[6,10],yr:[0,100],nx:8,ny:5,ticks:1,xl:'transfer price ($/kg)',yl:'profit ($M)'});
    s.push(P.svg,P.fn(roP,'orange',{w:3}),P.fn(caP,'green',{w:3}),P.fn(()=>grp,'blue',{w:3,cls:'dash'}));
    s.push(g.T(P.sx(9.9),P.sy(roP(9.9))-8,'roastery',{a:'end',cls:'b',c:'orange'}),g.T(P.sx(6.1),P.sy(caP(6.1))+16,'cafés',{cls:'b',c:'green'}),g.T(P.sx(9.9),P.sy(grp)-8,`group ${F.m(grp)} (always)`,{a:'end',cls:'b',c:'blue'}));
  }else{
    const who=[['Division managers','bonuses depend on divisional profit','orange'],['Minority owners','own 20% of the roastery’s profit only','pink'],['Tax authorities','each country taxes its local profit','red'],['Customs','import duty is charged on the declared price','gray']];
    who.forEach(([t,d,c],i)=>s.push(g.box(190,95+i*80,220,50,t,c,{hot:1}),g.T(320,100+i*80,d,{cls:'m'})));
  }
  return s.join('');
},
anim(si,t,g){
  if(si===0){const p=(t%2.4)/2.4;return g.dot(312,200,548,200,p,'orange')+g.dot(548,240,312,240,p,'green')}
  if(si!==1)return '';
  const p=U.lerp(6.5,9.5,(Math.sin(t*.8)+1)/2),r=roP(p),c=caP(p),sc=320/grp,y0=420;
  let s=g.pill(430,80,`transfer price ${$(p)}/kg`,'yellow',{fs:13});
  s+=g.R(200,y0-r*sc,150,r*sc,{fill:'color-mix(in srgb,var(--orange) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.3})+g.T(275,y0-r*sc-6,F.m(r,1),{a:'middle',cls:'b'})+g.T(275,y0+16,'Roastery',{a:'middle',cls:'m'});
  s+=g.R(510,y0-c*sc,150,c*sc,{fill:'color-mix(in srgb,var(--green) 55%,var(--mixbase))',stroke:'var(--edge)',sw:1.3})+g.T(585,y0-c*sc-6,F.m(c,1),{a:'middle',cls:'b'})+g.T(585,y0+16,'Cafés',{a:'middle',cls:'m'});
  s+=g.T(430,250,`total ${F.m(r+c)}`,{a:'middle',cls:'h'});
  return s;
},
steps:[
 {k:'setup',t:'Selling to yourself',short:'Idea',m:{g:F.m(grp)},
  b:`${o.name}’s roastery, an 80%-owned subsidiary in the (fictional) country of <b>Lowland</b>, sells ${TP.V}M kg of roasted beans a year to the group’s cafés in <b>Highland</b>. Both sides belong to the same group, so the price is not set by a market. It is a <b>transfer price</b>.`},
 {k:'insight',t:'The price splits the profit',short:'The split',m:{p:'$6.50–9.50',r:'moves',c:'moves'},
  b:`Every extra dollar per kg moves ${F.m(TP.V)} of profit from the cafés to the roastery. Watch the bars: one side grows, the other shrinks, and the total stays at ${F.m(grp)}.`},
 {k:'math',t:'Group profit never changes',short:'Total',
  b:`Roastery profit = (price − $${TP.fc.toFixed(2)} cost) × ${TP.V}M kg. Café profit = $${TP.cafeProfit}M − price × ${TP.V}M kg. Add them and the price cancels out: <b>${F.m(grp)}</b> whatever price is chosen, before tax.`},
 {k:'problem',t:'So why does anyone care?',short:'Stakes',
  b:'Because almost everything except the pre-tax total depends on where the profit lands: managers’ bonuses, the 20% minority owners’ share, customs duty, and above all how much tax each country collects. The next lessons look at the internal side, then the tax side.'}
]});

/* ======================================================= internal (management) transfer pricing */
const IM=[['Variable cost',TP.vc],['Full cost',TP.fc],['Cost + 20%',TP.fc*1.2],['Negotiated',7.6],['Market',TP.mkt]];
ML.add({id:'internal-tp',title:'Internal Transfer Pricing',min:11,lvl:'Intermediate',
sub:'Inside the group: market, cost-based and negotiated prices, and how each one changes managers’ decisions.',
keys:'internal transfer pricing management accounting divisions market based cost based negotiated dual pricing goal congruence opportunity cost',
learn:['Market, cost-based and negotiated transfer prices','How each method splits divisional profit','The acceptable price range','Goal congruence and minority owners'],
cheat:['Market-based: best when a competitive outside market exists.','Cost-based (variable, full, cost-plus): simple, but can hide inefficiency.','Minimum price = incremental cost + opportunity cost; maximum = buyer’s outside price.','A good transfer price makes each manager’s best decision also the group’s best decision (goal congruence).'],
met:[['m','Method','list'],['rg','Acceptable range','scale']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,80,[{t:'Method',w:180,a:'l'},{t:'How the price is set',w:330,a:'l'},{t:'$/kg',w:100}],[{c:['Market-based','what independent roasters charge',$(TP.mkt)]},{c:['Full cost','roastery’s total cost per kg',$(TP.fc)]},{c:['Cost-plus','full cost + 20% markup',$(TP.fc*1.2)]},{c:['Variable cost','only beans, energy, packaging',$(TP.vc)]},{c:['Negotiated','managers bargain','$7.60']}],{rh:38}));
  }else if(si===1){
    s.push(g.T(60,50,'Profit by division under each method ($M)',{cls:'b'}),legend2(g,480,40));
    s.push(barsPair(g,60,80,780,300,IM.map(([l,p])=>[l,Math.max(0,roP(p)),caP(p)]),Math.max(...IM.map(([,p])=>caP(p)))*1.1));
    s.push(g.T(430,450,`Variable cost gives the roastery a loss of ${F.m(-roP(TP.vc))}, shown as 0. Total is always ${F.m(grp)}.`,{a:'middle',cls:'m'}));
  }else if(si===2){
    const P={x:100,w:660},sx=v=>P.x+(v-4.5)/(9-4.5)*P.w;
    s.push(g.L([[P.x,240],[P.x+P.w,240]],'ink',{w:1.5}));[5,6,7,8,9].forEach(v=>s.push(g.L([[sx(v),234],[sx(v),246]],'ink'),g.T(sx(v),264,'$'+v,{a:'middle',cls:'m'})));
    s.push(g.R(sx(TP.vc),190,sx(TP.outside)-sx(TP.vc),36,{fill:'var(--green-bg)',stroke:'var(--green)',sw:1.5,rx:6}),g.T((sx(TP.vc)+sx(TP.outside))/2,213,'spare capacity: any price here makes both better off',{a:'middle',cls:'b',c:'green'}));
    s.push(g.R(sx(TP.mkt),130,sx(TP.outside)-sx(TP.mkt),36,{fill:'var(--orange-bg)',stroke:'var(--orange)',sw:1.5,rx:6}),g.T(sx(TP.mkt)-6,153,'at full capacity: only this narrow band',{a:'end',cls:'b',c:'orange'}));
    s.push(g.T(sx(TP.vc),300,'minimum = variable cost',{a:'middle',cls:'m'}),g.T(sx(TP.vc),316,'(+ lost outside sales)',{a:'middle',cls:'m'}),g.T(sx(TP.outside),300,'maximum = cafés’ outside',{a:'middle',cls:'m'}),g.T(sx(TP.outside),316,'price incl. delivery',{a:'middle',cls:'m'}));
  }else if(si===3){
    s.push(g.panel(70,70,'Goal congruence fails when…',['price set at market $8.05, but','roastery has idle capacity','café can buy at $7.90 outside','→ café buys outside (saves $0.15)','→ group loses $2.90/kg','  (pays $7.90 instead of $5.00)'],'red',{w:340}),g.panel(450,70,'Fixes',['dual pricing: roastery credited','  at market, café charged cost','negotiate inside the range','central rule: buy inside when','  there is spare capacity'],'green',{w:340}));
  }else{
    const lo=TP.fc*1.2,hi=TP.mkt;
    s.push(g.table(80,80,[{t:'Price',w:150,a:'l'},{t:'Roastery profit',w:160},{t:'Minority 20% share',w:180},{t:'Group keeps',w:150}],[[$(lo),lo],[$(hi),hi],[$(TP.cur),TP.cur]].map(([l,p])=>({c:[l,M(roP(p)),M(roP(p)*TP.nci),M(grp-roP(p)*TP.nci)]})),{rh:36}));
    s.push(g.T(80,250,'Minority owners of the roastery want a high transfer price; the parent keeps more with a low one.',{cls:'b'}),g.T(80,270,'Their protection: the arm’s-length principle, and company law on related-party deals.',{cls:'m'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Five ways to set the price',short:'Methods',m:{m:'5 options'},
  b:'Inside a group the price can be based on the <b>market</b>, on <b>cost</b> (variable, full or cost-plus), or <b>negotiated</b> between the managers. Each sends different signals.'},
 {k:'insight',t:'Each method picks a winner',short:'Profit split',
  b:'At variable cost the roastery reports a loss and looks like a failure; at market price it looks like a star. Same beans, same group profit, very different bonuses.',
  ch:['- Cost-based prices pass the seller’s inefficiency on to the buyer','+ Market prices reward efficient divisions']},
 {k:'technique',t:'The acceptable range',short:'Range',m:{rg:`${$(TP.vc)}–${$(TP.outside)}`},
  b:`The roastery should never accept less than what it gives up: its variable cost, plus any profit lost on outside sales. The cafés will never pay more than buying elsewhere (${$(TP.outside)} including delivery). With spare capacity the range is wide; at full capacity it shrinks to the market price.`},
 {k:'problem',t:'Goal congruence',short:'Congruence',
  b:'A rigid market price can push the cafés to buy outside even when the roastery has idle machines, making each manager look better while the group loses money. A good system makes the manager’s best choice also the group’s best choice.'},
 {k:'tradeoff',t:'Minority owners care too',short:'Minority',
  b:`Because the roastery is only 80% owned, every dollar of its profit is shared with outside owners. Moving profit into or out of it moves value between them and the parent, which is why related-party prices are scrutinised by boards and auditors as well as tax authorities.`}
]});

/* ======================================================= tax: profit shifting */
ML.add({id:'tp-tax',title:'Transfer Pricing and Tax',min:10,lvl:'Intermediate',
sub:'Different countries, different tax rates: the transfer price decides which government gets paid.',
keys:'transfer pricing tax profit shifting tax rate differential base erosion beps low tax jurisdiction',
learn:['Two countries, two tax rates','How the price changes the group’s tax bill','Why tax authorities push back','Base erosion and profit shifting (BEPS)'],
cheat:['Group tax = Σ local profit × local tax rate.','Each $1/kg higher price moves V × $1 of profit to the low-tax country.','Tax authorities protect their base with the arm’s-length principle, documentation and audits.'],
met:[['th','Highland tax','bank'],['tl','Lowland tax','bank'],['tt','Group tax at $9.50','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(220,200,260,90,'Lowland','orange',{sub:`roastery · tax ${F.p(TP.tL,0)}`,hot:1}),g.box(640,200,260,90,'Highland','green',{sub:`cafés & HQ · tax ${F.p(TP.tH,0)}`,hot:1}));
    s.push(g.T(430,350,'Fictional countries, so the example never goes out of date.',{a:'middle',cls:'m'}));
  }else if(si===1){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[6,10],yr:[10,25],nx:8,ny:5,ticks:1,xl:'transfer price ($/kg)',yl:'group tax ($M)'});
    s.push(P.svg,P.fn(p=>tax(p),'red',{w:3}));
    [[TP.mkt,'market'],[TP.cur,'KOPI today']].forEach(([p,l])=>s.push(g.C(P.sx(p),P.sy(tax(p)),7,'red',{cls:'big'}),g.T(P.sx(p)+8,P.sy(tax(p))-10,`${l} ${$(p)}: ${F.m(tax(p),1)}`,{cls:'b'})));
    s.push(g.panel(670,70,'Slope',[`−${F.m(TP.V*(TP.tH-TP.tL),2)} tax`,'per +$1/kg','',`${TP.V}M kg × (25% − 10%)`],'red',{w:175}));
  }else if(si===2){
    s.push(g.T(60,50,'Profit and tax at the market price vs today’s $9.50 ($M)',{cls:'b'}),legend2(g,520,40));
    s.push(barsPair(g,60,80,520,300,[['profit @ $8.05',roP(TP.mkt),caP(TP.mkt)],['profit @ $9.50',roP(TP.cur),caP(TP.cur)]],110));
    s.push(g.panel(620,100,'Group tax',[`@ $8.05  ${F.m(tax(TP.mkt),2)}`,`@ $9.50  ${F.m(tax(TP.cur),2)}`,`saving   ${F.m(tax(TP.mkt)-tax(TP.cur),2)}`,'','Highland loses that','revenue'],'red',{w:220}));
  }else{
    s.push(g.panel(70,80,'BEPS',['“base erosion and profit shifting”','OECD/G20 project since 2013','aligns taxable profit with where','value is actually created'],'blue',{w:340}),g.panel(450,80,'The toolkit',['arm’s-length principle (next)','transfer pricing methods','documentation & CbC reports','global minimum tax (Pillar Two)'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Two countries, two tax rates',short:'Countries',m:{th:F.p(TP.tH,0),tl:F.p(TP.tL,0)},
  b:`Highland taxes profit at ${F.p(TP.tH,0)}, Lowland at ${F.p(TP.tL,0)}. Both are fictional: real rates and rules change often, but the mechanics are the same everywhere.`},
 {k:'math',t:'The price sets the tax bill',short:'Tax curve',m:{tt:F.m(tax(TP.cur),2)},
  b:`Each $1/kg increase moves ${F.m(TP.V)} of profit from 25% Highland to 10% Lowland, saving the group ${F.m(TP.V*(TP.tH-TP.tL),2)} of tax. At ${o.name}’s current ${$(TP.cur)}/kg the group pays ${F.m(tax(TP.cur),2)}.`},
 {k:'problem',t:'Highland’s loss',short:'Who loses',
  b:`Compared with the market price, today’s ${$(TP.cur)} shifts ${F.m(roP(TP.cur)-roP(TP.mkt),2)} of profit to Lowland and cuts the group’s tax by ${F.m(tax(TP.mkt)-tax(TP.cur),2)} a year. That is exactly what Highland’s tax authority will challenge.`},
 {k:'insight',t:'Base erosion and profit shifting',short:'BEPS',
  b:'Shifting profit through intercompany prices, royalties and loans became a major policy issue. The OECD/G20 BEPS project answered with stronger transfer pricing rules, standard documentation and, more recently, a global minimum tax.'}
]});

/* ======================================================= arm's length principle */
ML.add({id:'arms-length',title:'The Arm’s-Length Principle',min:10,lvl:'Intermediate',
sub:'Price intercompany deals as if the two sides were strangers: the global standard behind transfer pricing rules.',
keys:'arms length principle oecd guidelines article 9 comparability analysis interquartile range functions assets risks',
learn:['What “arm’s length” means','The comparability factors','Functions, assets and risks','The interquartile range of comparables'],
cheat:['Related parties must use the price independent parties would agree in comparable circumstances.','Source: OECD Model Tax Convention Art. 9 and the OECD Transfer Pricing Guidelines.','Comparability: product/service, functions-assets-risks, contract terms, economic circumstances, business strategies.','Results inside the interquartile range of comparables are usually accepted; outside, adjusted (often to the median).'],
met:[['iq','Interquartile range','scale'],['md','Median','target'],['in','KOPI in range?','alert']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(200,150,230,70,'Related parties','red',{sub:'roastery → own cafés'}),g.box(660,150,240,70,'Independent parties','green',{sub:'roaster → unrelated café'}));
    s.push(g.A(320,150,535,150,{c:'gray',l:'same deal, same terms?',lt:'yellow'}));
    s.push(g.panel(200,260,'The test',['would strangers agree this price','under comparable conditions?'],'yellow',{w:460}));
  }else if(si===1){
    s.push(g.table(60,70,[{t:'Comparability factor',w:270,a:'l'},{t:'For the roastery',w:460,a:'l'}],[{c:['Product characteristics','specialty-grade roasted arabica']},{c:['Functions, assets, risks','roasting, quality control; owns roasters; inventory risk']},{c:['Contract terms','volume, delivery, payment terms']},{c:['Economic circumstances','same market, same year, similar volumes']},{c:['Business strategies','market penetration pricing?']}],{rh:40}));
  }else if(si===2){
    const P=g.plot({x:80,y:120,w:680,h:150,xr:[7,10],yr:[0,1],nx:6,ny:1});
    s.push(P.svg,g.R(P.sx(cLo),P.y+15,P.sx(cHi)-P.sx(cLo),P.h-30,{fill:'var(--green-bg)',stroke:'var(--green)',sw:1.5,rx:6}));
    CUPS.forEach((c,i)=>s.push(g.C(P.sx(c),P.sy(.5)+(i%2?-12:12),7,'blue')));
    s.push(g.L([[P.sx(cMed),P.y],[P.sx(cMed),P.y+P.h]],'green',{w:2.5}),g.T(P.sx(cMed),P.y-10,`median ${$(cMed)}`,{a:'middle',cls:'b',c:'green'}));
    s.push(g.C(P.sx(TP.cur),P.sy(.5),9,'red',{cls:'big'}),g.T(P.sx(TP.cur),P.y+P.h+22,`KOPI ${$(TP.cur)}: outside`,{a:'middle',cls:'b',c:'red'}));
    [7,7.5,8,8.5,9,9.5,10].forEach(v=>s.push(g.T(P.sx(v),P.y+P.h+40,'$'+v.toFixed(1),{a:'middle',cls:'m'})));
    s.push(g.T(80,90,`Prices charged by 8 independent roasters for comparable beans ($/kg). Green band = interquartile range ${$(cLo)}–${$(cHi)}.`,{cls:'m'}));
  }else{
    s.push(g.panel(70,80,'Strengths',['one standard most countries accept','treats group & independent','  firms alike','avoids double taxation via treaties'],'green',{w:330}),g.panel(450,80,'Limits',['true comparables are rare,','  especially for brands & IP','“strangers” would never have','  this exact deal','data is expensive'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'As if they were strangers',short:'Principle',
  b:'The <b>arm’s-length principle</b> says a transaction between related companies should be priced as if they were independent. It is set out in Article 9 of the OECD Model Tax Convention and explained in the OECD Transfer Pricing Guidelines; most countries apply it.'},
 {k:'technique',t:'What makes deals comparable',short:'Comparability',
  b:'A comparison only works if the deals are alike. The Guidelines list five factors. The most important is usually the <b>functions performed, assets used and risks assumed</b> by each side: a roaster that bears inventory and quality risk earns more than one that roasts to order.'},
 {k:'math',t:'A range, not a point',short:'Range',m:{iq:`${$(cLo)}–${$(cHi)}`,md:$(cMed),in:'no'},
  b:`Comparables rarely agree exactly, so practitioners use a range, commonly the <b>interquartile range</b>. ${o.name}’s ${$(TP.cur)} is above it: a tax authority would likely adjust it, often to the median of ${$(cMed)}.`},
 {k:'tradeoff',t:'Strengths and limits',short:'Limits',
  b:'The principle gives countries a shared standard and is built into tax treaties. Its weakness is finding true comparables, especially for brands, patents and other unique assets, which is where the profit-based methods come in.'}
]});

/* ======================================================= traditional methods */
ML.add({id:'tp-traditional',title:'CUP, Resale Price & Cost Plus',min:11,lvl:'Intermediate',
sub:'The three traditional transaction methods: compare the price, the reseller’s margin, or the supplier’s markup.',
keys:'cup comparable uncontrolled price resale price method cost plus method gross margin markup traditional transaction methods',
learn:['Comparable uncontrolled price (CUP)','Resale price method','Cost plus method','When each one fits'],
cheat:['CUP: compare directly with prices in comparable independent deals. Most direct; needs very close comparables.','Resale price: resale price × (1 − arm’s-length gross margin). For distributors.','Cost plus: cost × (1 + arm’s-length markup). For manufacturers / service providers.'],
met:[['cup','CUP range','dollar'],['rp','Resale price','dollar'],['cp','Cost plus','dollar']],
draw(si,g){
  const s=[];
  const rng=(lo,hi,c,l,mk=true)=>{const sx=v=>100+(v-6)/(11-6)*660;return g.R(sx(lo),220,sx(hi)-sx(lo),46,{fill:`var(--${c}-bg)`,stroke:`var(--${c})`,sw:1.5,rx:6})+g.T((sx(lo)+sx(hi))/2,248,`${$(lo)} – ${$(hi)}`,{a:'middle',cls:'b'})+g.T(100,200,l,{cls:'b'})+[6,7,8,9,10,11].map(v=>g.T(sx(v),300,'$'+v,{a:'middle',cls:'m'})).join('')+(mk?g.L([[sx(TP.cur),190],[sx(TP.cur),280]],'red',{w:2.5,cls:'dash'})+g.T(sx(TP.cur)+4,186,`KOPI café beans ${$(TP.cur)}`,{cls:'b',c:'red'}):'')};
  if(si===0){
    s.push(g.table(60,60,[{t:'Independent deal',w:260,a:'l'},{t:'$/kg',w:100}],CUPS.map((c,i)=>({c:[`Roaster ${String.fromCharCode(65+i)} → unrelated café`,$(c)]})),{rh:28}));
    s.push(g.panel(470,80,'CUP',['same product, same terms:',`IQR ${$(cLo)}–${$(cHi)}`,'','adjust for differences','(volume, delivery, quality)'],'blue',{w:260}));
  }else if(si===1){
    s.push(g.box(150,110,190,60,'Roastery','orange',{sub:'packaged bags'}),g.box(430,110,190,60,'KOPI distributor','green',{sub:'Highland'}),g.box(710,110,190,60,'Supermarkets','gray',{sub:`buy at $${RPM.resale}/kg`}));
    s.push(g.A(247,110,333,110,{c:'orange'}),g.A(527,110,613,110,{c:'green'}));
    s.push(rng(RPM.resale*(1-RPM.gmHi),RPM.resale*(1-RPM.gmLo),'green',`Resale price: $${RPM.resale} × (1 − ${F.p(RPM.gmLo,0)}–${F.p(RPM.gmHi,0)} gross margin of comparable distributors)`,false));
  }else if(si===2){
    s.push(rng(TP.fc*(1+CPM.lo),TP.fc*(1+CPM.hi),'orange',`Cost plus: $${TP.fc.toFixed(2)} cost × (1 + ${F.p(CPM.lo,0)}–${F.p(CPM.hi,0)} markup earned by independent contract roasters)`));
    s.push(g.T(100,360,'The markup must be measured on the same cost base as the comparables (here: cost of goods).',{cls:'m'}));
  }else{
    s.push(g.table(60,80,[{t:'Method',w:170,a:'l'},{t:'Tested side',w:180,a:'l'},{t:'Best for',w:220,a:'l'},{t:'Range',w:150}],[{c:['CUP','the price itself','commodities, loans, royalties',`${$(cLo)}–${$(cHi)}`]},{c:['Resale price','the distributor','buy-and-resell, little value added',`${$(RPM.resale*(1-RPM.gmHi))}–${$(RPM.resale*(1-RPM.gmLo))}`]},{c:['Cost plus','the supplier','manufacturing, routine services',`${$(TP.fc*(1+CPM.lo))}–${$(TP.fc*(1+CPM.hi))}`]}],{rh:40}));
    s.push(g.T(60,260,'Note: the packaged-bag ranges are for a different product (packaged retail coffee), so they differ from the café beans.',{cls:'m'}));
  }
  return s.join('');
},
anim(si,t,g){if(si===1){const p=(t%2.4)/2.4;return g.dot(247,110,333,110,p,'orange')+g.dot(527,110,613,110,p,'green')}return ''},
steps:[
 {k:'technique',t:'Comparable uncontrolled price',short:'CUP',m:{cup:`${$(cLo)}–${$(cHi)}`},
  b:'The most direct method: find independent deals for the same product on similar terms and compare the price. It is preferred when reliable comparables exist (commodities, interest rates, standard goods), but small differences in quality or volume can make prices hard to compare.'},
 {k:'technique',t:'Resale price method',short:'Resale price',m:{rp:`${$(RPM.resale*(1-RPM.gmHi))}–${$(RPM.resale*(1-RPM.gmLo))}`},
  b:`Start from what the distributor sells for and subtract the gross margin a comparable independent distributor would keep. ${o.name}’s packaged coffee resells at $${RPM.resale}/kg; with comparable margins of ${F.p(RPM.gmLo,0)}–${F.p(RPM.gmHi,0)}, the arm’s-length purchase price is the band shown.`},
 {k:'technique',t:'Cost plus method',short:'Cost plus',m:{cp:`${$(TP.fc*(1+CPM.lo))}–${$(TP.fc*(1+CPM.hi))}`},
  b:`Start from the supplier’s costs and add the markup independent suppliers earn for similar work. Contract roasters mark up ${F.p(CPM.lo,0)}–${F.p(CPM.hi,0)} on cost. Today’s ${$(TP.cur)} sits above that band too.`},
 {k:'recap',t:'Choosing among them',short:'Choice',
  b:'Each method tests a different party: CUP the price, resale price the distributor, cost plus the producer. The Guidelines ask for the <b>most appropriate method</b> for the facts, not a fixed order.'}
]});

/* ======================================================= profit methods: TNMM & profit split */
const tnmmPrice=m=>(TP.fc+TP.opex)*(1+m)-TP.opex;
ML.add({id:'tp-profit-methods',title:'TNMM & Profit Split',min:11,lvl:'Advanced',
sub:'When prices and gross margins cannot be compared, test net profit, or split the combined profit by contribution.',
keys:'tnmm transactional net margin method profit split net cost plus profit level indicator tested party intangibles',
learn:['The tested party and profit level indicators','TNMM with a net cost-plus range','The profit split method','Why intangibles make transfer pricing hard'],
cheat:['TNMM: compare a net profit indicator (e.g. operating profit ÷ total costs) of the simpler party with comparables. The most widely used method in practice.','Profit split: divide the combined profit by each party’s relative contribution; for highly integrated operations or unique intangibles on both sides.','Tested party = the less complex entity with reliable comparables.'],
met:[['tn','TNMM price range','scale'],['ps','Lowland share','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(220,170,240,80,'Roastery','orange',{sub:'routine: roasts to spec',hot:1}),g.box(640,170,240,80,'Cafés & brand','green',{sub:'complex: brand, stores, marketing'}));
    s.push(g.pill(220,290,'tested party: simpler, easy to compare','orange'),g.T(430,360,'Test the simpler side; the complex side keeps the residual profit.',{a:'middle',cls:'m'}));
  }else if(si===1){
    s.push(g.table(60,60,[{t:'Roastery, per kg',w:300,a:'l'},{t:'at 8% NCP',w:120},{t:'at 15% NCP',w:120},{t:'at $9.50',w:120}],[{c:['Cost of goods',$(TP.fc),$(TP.fc),$(TP.fc)]},{c:['Operating expenses',$(TP.opex),$(TP.opex),$(TP.opex)]},{c:['Total costs',$(TP.fc+TP.opex),$(TP.fc+TP.opex),$(TP.fc+TP.opex)],b:1,top:1}, {c:['Operating profit',$(tnmmPrice(TNMM.lo)-TP.fc),$(tnmmPrice(TNMM.hi)-TP.fc),$(TP.cur-TP.fc-TP.opex)]},{c:['Net cost plus (profit ÷ total costs)',F.p(TNMM.lo,0),F.p(TNMM.hi,0),F.p((TP.cur-TP.fc-TP.opex)/(TP.fc+TP.opex))],cc:[null,null,null,'red']},{c:['Implied transfer price',$(tnmmPrice(TNMM.lo)),$(tnmmPrice(TNMM.hi)),$(TP.cur)],b:1,hi:1}],{rh:34}));
    s.push(g.T(60,330,`Comparable contract roasters earn ${F.p(TNMM.lo,0)}–${F.p(TNMM.hi,0)} on total costs (interquartile range).`,{cls:'m'}));
  }else if(si===2){
    s.push(g.stack(200,60,150,360,[['Cafés & brand (Highland)',PS.combined*PS.brand,'green'],['Roasting (Lowland)',PS.combined*(1-PS.brand),'orange']],{title:`Combined profit ${F.m(PS.combined)}`,side:'l',fmt:v=>F.m(v)}));
    s.push(g.panel(430,90,'Packaged coffee: profit split',['brand, marketing, retail deals','  in Highland','unique roast profiles &','  blends in Lowland','','split by relative value of','contributions (e.g. people,','assets, R&D spend): 70 / 30'],'yellow',{w:330}));
  }else{
    s.push(g.panel(70,80,'Why intangibles are hard',['brands, recipes, data, know-how','have no market price','easy to move to a low-tax company','  on paper'],'red',{w:330}),g.panel(450,80,'Rules respond',['DEMPE: who Develops, Enhances,','  Maintains, Protects, Exploits','  the asset earns its return','legal ownership alone is not enough'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Test the simpler side',short:'Tested party',
  b:'When no close price comparables exist, look at <b>profits</b> instead. Pick the <b>tested party</b>: the less complex side, whose functions can be benchmarked. The roastery roasts to the cafés’ specification, so it is the tested party; the brand-owning cafés keep the rest.'},
 {k:'math',t:'TNMM: net cost plus',short:'TNMM',m:{tn:`${$(tnmmPrice(TNMM.lo))}–${$(tnmmPrice(TNMM.hi))}`},
  b:`The <b>transactional net margin method</b> compares a net profit ratio, here operating profit ÷ total costs, with comparable independent companies. A ${F.p(TNMM.lo,0)}–${F.p(TNMM.hi,0)} range implies ${$(tnmmPrice(TNMM.lo))}–${$(tnmmPrice(TNMM.hi))}/kg. At ${$(TP.cur)} the roastery earns ${F.p((TP.cur-TP.fc-TP.opex)/(TP.fc+TP.opex))} on cost: far above.\n\nTNMM is the most widely used method because net margin data is easier to find than prices.`},
 {k:'technique',t:'Profit split',short:'Profit split',m:{ps:F.p(1-PS.brand,0)},
  b:`When both sides make unique, valuable contributions, for example Lowland’s signature roast profiles and Highland’s brand in the packaged-coffee business, neither can be benchmarked alone. The <b>profit split</b> method divides the combined profit by each side’s relative contribution: here 70/30.`},
 {k:'insight',t:'Intangibles',short:'Intangibles',
  b:'Most transfer pricing disputes are about intangibles: who really created the brand or the recipe, and who should earn its returns. Under the current Guidelines, the return follows the people and decisions that develop and manage the asset, not just the legal title.'}
]});

/* ======================================================= documentation, audits, adjustments */
ML.add({id:'tp-documentation',title:'Documentation, Audits & Double Tax',min:11,lvl:'Intermediate',
sub:'Master file, local file, country-by-country report, and what happens when a tax authority adjusts the price.',
keys:'transfer pricing documentation master file local file country by country report cbcr beps action 13 audit adjustment double taxation map apa',
learn:['The three-tier documentation standard','What a transfer pricing adjustment does','Double taxation and corresponding adjustments','Advance pricing agreements'],
cheat:['BEPS Action 13: master file (group overview), local file (local transactions & analysis), CbC report (revenue, profit, tax, employees per country) for groups with consolidated revenue ≥ €750M.','Primary adjustment raises taxable profit in one country; without a corresponding adjustment, the same profit is taxed twice.','MAP (mutual agreement procedure) resolves disputes between countries; APAs agree the method in advance.'],
met:[['ad','Adjustment','alert'],['tx','Extra Highland tax','bank'],['dt','Double-taxed','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    [['Master file','group overview: business, value chain, intangibles, financing, TP policies','blue'],['Local file','each country: local intercompany deals, comparability analysis, method','green'],['CbC report','per country: revenue, profit, tax paid, employees, assets','purple']].forEach(([t,d,c],i)=>{s.push(g.docu(150+i*280,200,190,230,t,c));s.push(g.T(150+i*280,345,d.split(': ')[0]+':',{a:'middle',cls:'b'}));d.split(': ')[1].match(/.{1,30}(\s|$)/g).forEach((l,j)=>s.push(g.T(150+i*280,363+j*15,l.trim(),{a:'middle',cls:'m'})))});
  }else if(si===1){
    s.push(g.wf(60,60,500,320,[['Highland\nprofit filed',caP(TP.cur),'t'],['Adjust price\nto median',adj],['Highland\nprofit audited',caP(TP.cur)+adj,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(600,80,'Primary adjustment',[`(${$(TP.cur)} − ${$(cMed)}) × ${TP.V}M kg`,`= ${F.m(adj,2)} more profit`,`× ${F.p(TP.tH,0)} = ${F.m(adjTax,2)} tax`,`+ ${F.p(pen,0)} penalty, ${openYrs} open years`,`≈ ${F.m(exposure,1)} exposure`],'red',{w:240}));
  }else if(si===2){
    s.push(g.box(220,140,240,70,'Highland','green',{sub:`taxes the ${F.m(adj,2)}`}),g.box(640,140,240,70,'Lowland','orange',{sub:'already taxed it too?'}));
    s.push(g.pill(430,250,`same ${F.m(adj,2)} taxed twice: ${F.m(dblTax,2)} extra in Lowland`,'red',{fs:13}));
    s.push(g.panel(150,300,'Fixes',['corresponding adjustment: Lowland refunds its share','MAP: the two tax authorities negotiate under the treaty','APA: agree the method with one or both countries in advance'],'green',{w:560}));
  }else{
    s.push(g.timeline(90,190,680,[['Set policy','documented'],['File returns','local file ready'],['Audit','questions'],['Adjustment','+ penalty'],['MAP / APA','relief']],{on:3,done:3,c:'red',alt:1}));
    s.push(g.T(430,330,'Good documentation shifts the burden of proof and often reduces penalties.',{a:'middle',cls:'m'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'The three-tier standard',short:'Three files',
  b:'Under BEPS Action 13, multinationals prepare a <b>master file</b> (the group’s big picture), a <b>local file</b> in each country (the local intercompany deals and the arm’s-length analysis) and, for groups with consolidated revenue of at least €750M, a <b>country-by-country report</b> that tax authorities exchange with each other.\n\n'+o.name+'’s roughly $1B of revenue puts it around that threshold, so assume it files.'},
 {k:'problem',t:'A transfer pricing adjustment',short:'Adjustment',m:{ad:F.m(adj,2),tx:F.m(adjTax,2)},
  b:`Highland’s auditors compare ${$(TP.cur)} with the comparables and move the price to the median ${$(cMed)}. That adds ${F.m(adj,2)} to Highland profit and ${F.m(adjTax,2)} of tax a year. With penalties over ${openYrs} open years, the exposure is about <b>${F.m(exposure,1)}</b>.`},
 {k:'problem',t:'Double taxation',short:'Double tax',m:{dt:F.m(dblTax,2)},
  b:`Lowland already taxed that profit. Unless it agrees a <b>corresponding adjustment</b>, the group pays tax on the same ${F.m(adj,2)} twice. Tax treaties provide a <b>mutual agreement procedure</b> (MAP) for the two authorities to resolve it.`},
 {k:'solution',t:'Prevention',short:'APA',
  b:'An <b>advance pricing agreement</b> (APA) fixes the method with one or more tax authorities for future years. It costs time and fees but buys certainty, which is why large groups with big intercompany flows use them.'}
]});

/* ======================================================= Pillar Two */
const top=Math.max(0,TP.min-TP.tL);
ML.add({id:'pillar-two',title:'The Global Minimum Tax (Pillar Two)',min:10,lvl:'Advanced',
sub:'A 15% floor on large groups’ effective tax rate in every country: what it does to profit shifting.',
keys:'pillar two globe global minimum tax 15% top-up tax effective tax rate income inclusion rule qdmtt 750 million',
learn:['Who is in scope','How the top-up tax works','How it shrinks the gain from shifting profit','What it does not change'],
cheat:['Applies to groups with consolidated revenue ≥ €750M (in at least 2 of the last 4 years).','If a country’s effective tax rate (ETR) is below 15%, a top-up tax brings it to 15%.','Collected by the low-tax country itself (domestic top-up) or by the parent / other countries (IIR, UTPR).','Simplified here: ignores the substance-based income exclusion and safe harbours; implementation varies by country.'],
met:[['etr','Lowland ETR','scale'],['tu','Top-up rate','alert'],['gain','Gain per $1/kg','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.bars(150,90,400,280,[TP.tL,TP.min,TP.tH],{labels:['Lowland rate','minimum','Highland rate'],c:['orange','red','green'],fmt:v=>F.p(v,0),max:.3,gap:50}));
    s.push(g.panel(600,100,'In scope',['groups with ≥ €750M','consolidated revenue','','(same threshold as','CbC reporting)'],'yellow',{w:220}));
  }else if(si===1){
    const pr=roP(TP.cur);
    s.push(g.wf(60,60,520,320,[['Tax at\nLowland 10%',pr*TP.tL,'t'],['Top-up\nto 15%',pr*top],['Total\nLowland tax',pr*TP.min,'t']],{fmt:v=>F.n(v,2),gap:50}));
    s.push(g.panel(620,80,'Top-up',[`roastery profit ${F.m(pr,1)}`,`ETR ${F.p(TP.tL,0)} < 15%`,`top-up ${F.p(top,0)} × profit`,`= ${F.m(pr*top,2)}`],'red',{w:220}));
  }else if(si===2){
    const P=g.plot({x:90,y:50,w:560,h:320,xr:[6,10],yr:[10,25],nx:8,ny:5,ticks:1,xl:'transfer price ($/kg)',yl:'group tax ($M)'});
    s.push(P.svg,P.fn(p=>tax(p),'red',{w:3,cls:'dash'}),P.fn(p=>tax(p,1),'purple',{w:3}));
    s.push(g.T(P.sx(9.9),P.sy(tax(9.9))+18,'before: 10% Lowland',{a:'end',cls:'b',c:'red'}),g.T(P.sx(9.9),P.sy(tax(9.9,1))-10,'with 15% minimum',{a:'end',cls:'b',c:'purple'}));
    s.push(g.panel(670,70,'Gain per +$1/kg',[`before ${F.m(TP.V*(TP.tH-TP.tL),2)}`,`after  ${F.m(TP.V*(TP.tH-TP.min),2)}`],'purple',{w:175}));
  }else{
    s.push(g.panel(70,80,'What changes',['very low-tax locations lose appeal','tax incentives below 15% are','  partly clawed back','big new compliance burden'],'green',{w:330}),g.panel(450,80,'What does not',['transfer pricing rules still apply','  first: they set local profit','25% vs 15% gap remains','smaller groups out of scope','country rules differ & keep evolving'],'red',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'A floor under tax rates',short:'Scope',m:{etr:F.p(TP.tL,0)},
  b:'Under the OECD/G20 <b>Pillar Two</b> rules, large multinational groups (consolidated revenue of at least €750M) should pay an effective tax rate of at least <b>15%</b> in every country where they operate. Lowland’s 10% is below the floor.'},
 {k:'math',t:'The top-up tax',short:'Top-up',m:{tu:F.p(top,0)},
  b:`If the effective rate in a country is below 15%, a top-up tax makes up the difference. On the roastery’s ${F.m(roP(TP.cur),1)} profit at today’s price, that is ${F.p(top,0)} × profit = <b>${F.m(roP(TP.cur)*top,2)}</b>, often collected by Lowland itself through a domestic top-up tax.\n\n(Simplified: the real rules exclude a return on payroll and tangible assets, and offer safe harbours.)`},
 {k:'insight',t:'Shifting is worth less',short:'Effect',m:{gain:`${F.m(TP.V*(TP.tH-TP.tL),2)} → ${F.m(TP.V*(TP.tH-TP.min),2)}`},
  b:`Before, each +$1/kg saved the group ${F.m(TP.V*(TP.tH-TP.tL),2)}; with the minimum, only ${F.m(TP.V*(TP.tH-TP.min),2)}. The incentive to shift profit shrinks by a third here, but does not vanish, because Highland’s 25% is still above 15%.`},
 {k:'tradeoff',t:'What it does and does not do',short:'Limits',
  b:'Pillar Two sits on top of transfer pricing; it does not replace it. The arm’s-length price still decides how much profit each country taxes. Adoption and details vary by country and continue to change, so check the current rules for any real case.'}
]});

/* ======================================================= TP in valuation & deals */
const atALP={ro:roP(cMed),ca:caP(cMed),tax:tax(cMed)},atCur={ro:roP(TP.cur),ca:caP(TP.cur),tax:tax(TP.cur)};
const extraTax=atALP.tax-atCur.tax,pvExtra=extraTax*(1-TP.min*0)/(C.wacc-C.tg),nciLoss=(atCur.ro-atALP.ro)*(1-TP.tL)*TP.nci;
ML.add({id:'tp-valuation',title:'Transfer Pricing in Valuation & Deals',min:10,lvl:'Advanced',
sub:'How an aggressive transfer price shows up in a DCF, the EV bridge, due diligence and minority interest.',
keys:'transfer pricing valuation tax due diligence tax exposure debt-like item effective tax rate dcf minority interest indemnity',
learn:['Using a sustainable tax rate in the DCF','Historic exposure as a debt-like item','Effect on minority interest','How buyers protect themselves'],
cheat:['Forecast tax on an arm’s-length basis, not on today’s aggressive structure.','Past exposure (adjustments, interest, penalties) = debt-like item in the EV bridge or an escrow/indemnity.','Correcting a price moves profit between majority- and minority-owned entities.','Tax due diligence reviews TP policies, documentation and open audits alongside the QoE.'],
met:[['xt','Extra tax / year','bank'],['pv','Value impact','dollar'],['ex','Past exposure','alert'],['nci','Minority loss / year','user']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.table(80,70,[{t:'$M per year',w:240,a:'l'},{t:`today ${$(TP.cur)}`,w:150},{t:`arm’s length ${$(cMed)}`,w:180}],[{c:['Roastery profit (Lowland)',M(atCur.ro),M(atALP.ro)]},{c:['Café profit (Highland)',M(atCur.ca),M(atALP.ca)]},{c:['Group tax',M(atCur.tax),M(atALP.tax)],b:1,hi:1},{c:['Effective tax rate',F.p(atCur.tax/grp),F.p(atALP.tax/grp)]}],{rh:36}));
    s.push(g.T(80,280,`A buyer models the ${F.p(atALP.tax/grp)} rate, not ${F.p(atCur.tax/grp)}: the low rate may not survive an audit.`,{cls:'b'}));
  }else if(si===1){
    s.push(g.box(170,180,200,70,'Extra tax a year','red',{sub:F.m(extraTax,2)}),g.box(325,180,36,36,'÷','gray',{flat:1}),g.box(480,180,200,70,'WACC − g','blue',{sub:`${F.p(C.wacc)} − ${F.p(C.tg)}`}),g.box(635,180,36,36,'=','gray',{flat:1}),g.box(770,180,160,70,'Lower EV','red',{sub:F.m(pvExtra),hot:1}));
    s.push(g.T(430,310,`≈ ${$(pvExtra/C.dil)} per share, if the price has to move to arm’s length.`,{a:'middle',cls:'b'}));
  }else if(si===2){
    s.push(g.wf(60,60,620,320,[['Enterprise\nvalue',C.ev,'t'],['− Net debt\n& claims',-(o.debt+o.pref+o.nci-o.cash)],['− TP\nexposure',-exposure],['Equity\nvalue',C.ev-(o.debt+o.pref+o.nci-o.cash)-exposure,'t']],{fmt:v=>F.n(v,0),gap:40}));
    s.push(g.panel(700,80,'Or protect via',['escrow','tax indemnity','price reduction'],'yellow',{w:150}));
  }else if(si===3){
    s.push(g.bars(150,90,420,280,[atCur.ro*(1-TP.tL)*TP.nci,atALP.ro*(1-TP.tL)*TP.nci],{labels:['minority share today','at arm’s length'],c:['pink','pink'],fmt:v=>F.m(v,2),gap:90}));
    s.push(g.panel(610,100,'Minority interest',['20% outside owners lose',`${F.m(nciLoss,2)} a year of`,'after-tax profit when the','price is corrected'],'pink',{w:230}));
  }else{
    s.push(g.panel(70,80,'Tax due diligence checks',['TP policy vs actual invoices','local files & CbC report on time?','open audits and past adjustments','APAs, rulings, Pillar Two status'],'blue',{w:340}),g.panel(450,80,'Deal protections',['specific tax indemnity','escrow for open years','W&I insurance (often excludes','  known TP issues)'],'green',{w:330}));
  }
  return s.join('');
},
steps:[
 {k:'problem',t:'A rate that may not last',short:'Tax rate',m:{xt:F.m(extraTax,2)},
  b:`At today’s ${$(TP.cur)} price this chain of business pays ${F.p(atCur.tax/grp)} tax; priced at arm’s length it would pay ${F.p(atALP.tax/grp)}, ${F.m(extraTax,2)} more a year. A careful valuation forecasts the <b>sustainable</b> arm’s-length tax, not the most favourable one.`},
 {k:'math',t:'Effect on value',short:'Value',m:{pv:F.m(pvExtra)},
  b:`Capitalise that extra tax like any perpetual cash flow: ${F.m(extraTax,2)} ÷ (${F.p(C.wacc)} − ${F.p(C.tg)}) ≈ <b>${F.m(pvExtra)}</b> off enterprise value, about ${$(pvExtra/C.dil)} per share.`},
 {k:'technique',t:'Past exposure is debt-like',short:'EV bridge',m:{ex:F.m(exposure,1)},
  b:`Open tax years carry a risk of adjustments, interest and penalties: about ${F.m(exposure,1)} here. Buyers treat it like debt in the EV bridge, or hold back part of the price in escrow, or ask the seller for a tax indemnity.`},
 {k:'insight',t:'Minority owners again',short:'Minority',m:{nci:F.m(nciLoss,2)},
  b:`Because the roastery is 80% owned, correcting the price also moves value away from its minority owners: ${F.m(nciLoss,2)} less after-tax profit for them each year. In the EV bridge, the minority interest claim shrinks accordingly.`},
 {k:'recap',t:'Where it is checked',short:'Diligence',
  b:'Tax due diligence runs alongside the Quality of Earnings review: it tests the transfer pricing policy, the documentation and any open audits, and turns what it finds into price adjustments or contract protections.'}
]});
})();
