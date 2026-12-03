/* 08 · Case Study: Restructuring a two-brand clinic group.
   All names, countries and figures are fictional and rounded; the case is built for teaching, not drawn from any real company's accounts. */
(function(){const U=ML.U,CF=ML.CF,F=CF.F;
const K=(v,dp=0)=>(v<0?'−':'')+'$'+F.n(Math.abs(v),dp)+'k';
const P=v=>F.p(v,0);
/* ---------------------------------------------------------------- the case model ($k per month) */
const GRP='Meridian Care Group',A='Kidwell Therapy',B='Glowline Clinics';
/* Kidwell: child-development therapy, 8 clinics in Highland */
const KW={rev:180,ads:47,staff:97,rent:12.5,util:7.5,supp:5.5,clinics:8,prepaid:355,idle:28};
KW.con=KW.rev-KW.ads-KW.staff-KW.rent-KW.util-KW.supp;
/* Glowline: aesthetic clinics in Lowland; consumables are a share of revenue */
const GL={cons:.20,prepaid:158};
const clinic=(rev,ads,staff,rent=5.4,util=1.7)=>({rev,ads,staff,rent,util,cons:GL.cons*rev,con:rev-ads-staff-rent-util-GL.cons*rev});
const MAT=clinic(107,29,34),NEW=clinic(39,19,21),PRE=clinic(0,.5,12.5);
GL.rev=MAT.rev+NEW.rev+PRE.rev;GL.ads=MAT.ads+NEW.ads+PRE.ads;GL.con=MAT.con+NEW.con+PRE.con;
/* shared head office: 50 people */
const HOR=[['Leaders',4,3.3,'purple'],['Leads',8,1.7,'blue'],['Specialists',20,1.03,'green'],['CC & admin',18,.61,'orange']];
const ONC=1.19,OFFICE=3.75;
const HOpay=HOR.reduce((s,[,n,w])=>s+n*w,0)*ONC,HO=HOpay+OFFICE,HN=HOR.reduce((s,[,n])=>s+n,0);
const avgCost=HOpay/HN,avgWage=avgCost/ONC;
const NET=KW.con+GL.con-HO,REV=KW.rev+GL.rev;
/* head-office cuts: the people let go earn ~85% of the average; severance ~3.5 months' wage each */
const cut=n=>{const save=n*avgCost*.85,sev=n*avgWage*3.5;return {n,save,sev,pay:sev/save,share:save/-NET}};
const CUTS=[10,15,20].map(cut),C15=cut(15);
/* expansion: one new clinic */
const CAP=[116,270],CAPM=(CAP[0]+CAP[1])/2,RAMP=10;
const rampCon=m=>m<1?PRE.con:m>=RAMP?MAT.con:NEW.con+(MAT.con-NEW.con)*(m-1)/(RAMP-1);
const jcurve=()=>{const a=[];let c=-CAPM+PRE.con;a.push([0,c]);for(let m=1;m<=36;m++){c+=rampCon(m);a.push([m,c])}return a};
const JC=jcurve(),JMIN=Math.min(...JC.map(p=>p[1])),JPAY=(JC.find(p=>p[1]>=0)||[37])[0];
const NEWN=7,HO35=HO*(35/HN),NET10=10*MAT.con-HO35,GLALONE=GL.con-HO35;
const CAPEX7=[NEWN*CAP[0],NEWN*CAP[1]],RAMPLOSS=NEWN*-(JMIN+CAPM);
/* stylised monthly revenue, Jan–Nov ($k) */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
const TA=[52,84,118,140,124,141,176,170,165,188,180],TB=[18,24,28,32,57,62,80,90,99,132,146];
const legend=(g,x,y,items)=>items.map(([l,c],i)=>g.R(x+i*170,y,12,12,{fill:`var(--${c})`})+g.T(x+i*170+18,y+10,l,{cls:'m'})).join('');

/* ======================================================= 1. the case */
ML.add({id:'case-setup',title:'The Case: One Group, Two Clinic Brands',min:8,lvl:'Intermediate',
sub:'A therapy chain that has stopped growing, a skin-clinic chain that is still investing, and one head office paying for both.',
keys:'case study restructuring consolidation clinic group business units shared services head office',
learn:['The two businesses and the shared head office','How their revenue paths differ','Why the board is asking the question now','The three options on the table'],
cheat:['Look at each business unit on its own before looking at the group.','A flat business and a growing one need different things from the same cash.','Shared head office costs hide which unit really pays its way.'],
met:[['ra','Kidwell revenue / mo','trend'],['rb','Glowline revenue / mo','trend'],['ho','Head office / mo','brief']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.box(430,80,260,60,GRP,'gray',{sub:'one owner, one head office',hot:1}));
    s.push(g.box(220,260,250,80,A,'blue',{sub:`${KW.clinics} clinics · Highland · child therapy`,hot:1}),g.box(640,260,250,80,B,'pink',{sub:'3 clinics · Lowland · aesthetics',hot:1}));
    s.push(g.A(380,112,250,218,{c:'blue'}),g.A(480,112,610,218,{c:'pink'}));
    s.push(g.box(430,400,300,56,`Shared head office · ${HN} people`,'yellow',{sub:`${K(HO,1)} a month`}));
    s.push(g.A(330,372,250,302,{c:'yellow',dash:1}),g.A(530,372,610,302,{c:'yellow',dash:1}));
  }else if(si===1){
    s.push(g.table(70,70,[{t:'November, $k per month',w:250,a:'l'},{t:A,w:170},{t:B,w:170}],[
      {c:['Revenue',K(KW.rev),K(GL.rev)],b:1},
      {c:['Ad spend',K(KW.ads),K(GL.ads)]},
      {c:['Ad spend ÷ revenue',P(KW.ads/KW.rev),P(GL.ads/GL.rev)],tone:'yellow'},
      {c:['Clinics',`${KW.clinics}`,'3 (1 opening)']},
      {c:['Prepaid sessions not yet delivered',K(KW.prepaid),K(GL.prepaid)]},
      {c:['Revenue trend','flat since mid-year','up 8× this year'],b:1}],{rh:34}));
  }else if(si===2){
    const Pl=g.plot({x:90,y:60,w:600,h:330,xr:[0,10],yr:[0,200],nx:10,ny:4,ticks:0});
    s.push(Pl.svg,g.T(90,44,'Revenue, $k per month, 2026',{cls:'b'}),legend(g,470,34,[[A,'blue'],[B,'pink']]));
    s.push(Pl.line(TA.map((v,i)=>[i,v]),'blue',{w:3}),Pl.line(TB.map((v,i)=>[i,v]),'pink',{w:3}));
    MON.forEach((m,i)=>s.push(g.T(Pl.sx(i),408,m,{a:'middle',cls:'m'})));
    [0,50,100,150,200].forEach(v=>s.push(g.T(82,Pl.sy(v)+4,String(v),{a:'end',cls:'m'})));
    s.push(g.T(Pl.sx(10)+8,Pl.sy(TA[10])+4,K(TA[10]),{cls:'b',c:'blue'}),g.T(Pl.sx(10)+8,Pl.sy(TB[10])+4,K(TB[10]),{cls:'b',c:'pink'}));
    s.push(g.L([[Pl.sx(9),Pl.y],[Pl.sx(9),Pl.y+Pl.h]],'gray',{cls:'dash'}),g.T(Pl.sx(9)-6,Pl.y+16,'2nd clinic opens',{a:'end',cls:'m'}));
  }else{
    s.push(g.panel(40,80,'Option A · status quo',['keep both brands','keep the head office as is'],'gray',{w:250}));
    s.push(g.panel(305,80,'Option B · merge back offices',['one shared team','cut duplicated roles'],'blue',{w:250}));
    s.push(g.panel(570,80,'Option C · close and grow',[`close ${A.split(' ')[0]}`,`grow ${B.split(' ')[0]} to 10 clinics`],'pink',{w:250}));
    s.push(g.T(430,260,'The next three lessons price each option with the same numbers.',{a:'middle',cls:'b'}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'One owner, two very different chains',short:'The group',m:{ho:K(HO,1)},
  b:`${GRP} owns two clinic brands. <b>${A}</b> runs ${KW.clinics} child-development therapy clinics in the (fictional) country of Highland. <b>${B}</b> runs aesthetic clinics in neighbouring Lowland. A shared head office of ${HN} people runs marketing, the contact centre, finance, HR and data for both.`},
 {k:'setup',t:'Side by side',short:'Snapshot',m:{ra:K(KW.rev),rb:K(GL.rev)},
  b:`${A} is still the larger business, at ${K(KW.rev)} a month. ${B} brings in ${K(GL.rev)}, but spends ${P(GL.ads/GL.rev)} of it on ads, against ${P(KW.ads/KW.rev)} at ${A}. Both carry prepaid packages that customers have paid for but not yet used.`},
 {k:'insight',t:'One curve is flat, one is climbing',short:'Trend',
  b:`${A} has hovered around ${K(KW.rev)} a month since mid-year. ${B} has grown about 8× in eleven months and has just opened a second clinic. One business has run out of growth; the other is growing but costs money to grow.`},
 {k:'problem',t:'The board’s question',short:'Options',
  b:'With cash limited, the board weighs three options: leave things as they are, merge the two back offices, or close the flat business and put the money into expanding the growing one. To compare them you need unit economics, the size of any synergies, and the cash curve of new clinics.'}
]});

/* ======================================================= 2. unit economics */
ML.add({id:'case-unit-economics',title:'Unit Economics: Who Pays Their Way?',min:10,lvl:'Intermediate',
sub:'Contribution by business and by clinic, before and after the shared head office.',
keys:'unit economics contribution margin clinic profitability ramp up head office allocation four wall',
learn:['Contribution = revenue minus the costs a unit controls','Why a mature clinic and a new one look so different','How the head office turns a small profit into a loss','Which numbers are estimates'],
cheat:['Clinic contribution = revenue − ads − clinic staff − rent − utilities − consumables.','Judge new sites on their ramp, not on month two.','Group result = Σ unit contributions − shared head office.'],
met:[['ca','Kidwell contribution','layers'],['cm','Mature Glowline clinic','check'],['cg','Glowline total','alert'],['net','Group / month','dollar']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(60,44,`${A}: from revenue to contribution, $k per month`,{cls:'b'}));
    s.push(g.wf(60,70,740,300,[['Revenue',KW.rev,'t'],['Ads',-KW.ads],['Clinic\nstaff',-KW.staff],['Rent',-KW.rent],['Utilities',-KW.util],['Supplies',-KW.supp],['Contri-\nbution',KW.con,'t']],{fmt:v=>F.n(v,1),gap:18}));
  }else if(si===1){
    s.push(g.T(60,44,`A mature ${B} clinic, $k per month`,{cls:'b'}));
    s.push(g.wf(60,70,740,300,[['Revenue',MAT.rev,'t'],['Ads',-MAT.ads],['Clinic\nstaff',-MAT.staff],['Rent',-MAT.rent],['Utilities',-MAT.util],['Consum-\nables',-MAT.cons],['Contri-\nbution',MAT.con,'t']],{fmt:v=>F.n(v,1),gap:18}));
  }else if(si===2){
    s.push(g.T(60,44,`${B} by clinic, contribution $k per month`,{cls:'b'}));
    s.push(g.wf(60,80,520,280,[['Mature',MAT.con],['New\n(month 2)',NEW.con],['Opening\n(no sales)',PRE.con],[B,GL.con,'t']],{fmt:v=>F.n(v,1),gap:34}));
    s.push(g.panel(620,90,'Why the new one loses',['ads run ahead of sales','full team before full diary','rent from day one'],'pink',{w:220}));
  }else if(si===3){
    s.push(g.T(60,44,'The group, $k per month',{cls:'b'}));
    s.push(g.wf(60,80,560,280,[[A,KW.con],[B,GL.con],['Head\noffice',-HO],['Group',NET,'t']],{fmt:v=>F.n(v,1),gap:40}));
    s.push(g.panel(650,90,'Head office',[`${HN} people`,`${K(HO,1)} / month`,`${P(HO/REV)} of revenue`],'yellow',{w:180}));
  }else{
    s.push(g.table(70,70,[{t:'Input',w:250,a:'l'},{t:'Source in this case',w:420,a:'l'}],[
      {c:['Revenue and ad spend','actual run-rate (stylised)']},
      {c:['Clinic staff, rent, utilities','market salary and rent benchmarks']},
      {c:['Consumables',`assumed ${P(GL.cons)} of aesthetic revenue`],tone:'yellow'},
      {c:['Head office',`${HN} people × typical wages × ${ONC} on-costs`]},
      {c:['Not included','tax, depreciation, software, payment fees']}],{rh:34}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Kidwell covers its own costs, just',short:'Kidwell',m:{ca:K(KW.con,1)},
  b:`Take ${K(KW.rev)} of revenue and subtract what the clinics themselves spend. Staff is the biggest line at ${K(KW.staff)}. What is left, <b>${K(KW.con,1)}</b> (${P(KW.con/KW.rev)} of revenue), is the clinics’ contribution to the head office and profit.`},
 {k:'math',t:'A mature Glowline clinic earns well',short:'Mature clinic',m:{cm:K(MAT.con,1)},
  b:`A single established aesthetic clinic turns ${K(MAT.rev)} of revenue into <b>${K(MAT.con,1)}</b> of contribution, about ${P(MAT.con/MAT.rev)}. That margin is what makes expansion attractive.`},
 {k:'problem',t:'But new clinics lose money first',short:'By clinic',m:{cg:K(GL.con,1)},
  b:`The clinic opened two months ago loses ${K(-NEW.con,1)} a month, and the one still being fitted out loses ${K(-PRE.con,1)} with no sales at all. Together they turn the brand’s total to <b>${K(GL.con,1)}</b>. Expansion always looks worse before it looks better.`},
 {k:'insight',t:'The head office decides the answer',short:'Group',m:{net:K(NET,1)},
  b:`Add the two brands and subtract the shared head office of ${K(HO,1)}: the group loses about <b>${K(-NET,1)}</b> a month. The head office costs ${P(HO/REV)} of revenue, which is why it is the first place a restructuring looks.`},
 {k:'tradeoff',t:'Know which numbers are estimates',short:'Inputs',
  b:'Revenue and ads are measured. Costs here are built from market benchmarks, and consumables are an assumption. A real decision would use the management accounts; the method is the same either way.'}
]});

/* ======================================================= 3. shared-service synergies */
ML.add({id:'case-synergies',title:'Merging Back Offices: Synergies and Severance',min:10,lvl:'Intermediate',
sub:'How much a shared head office saves, what the cuts cost up front, and why savings alone do not close the gap.',
keys:'cost synergies shared services head office headcount reduction severance payback restructuring cost one-off',
learn:['Where the head office cost sits','Savings vs one-off severance','Payback on a headcount cut','What synergies cannot fix'],
cheat:['Run-rate saving = people cut × fully loaded monthly cost.','One-off cost = severance + notice + handover; it comes first.','Payback (months) = one-off cost ÷ monthly saving.','Compare the saving with the size of the gap, not just with zero.'],
met:[['hc','Head office','user'],['sv','Saving (15 people)','dollar'],['pb','Payback','clock'],['gap','Share of loss closed','pie']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.stack(120,60,120,340,HOR.map(([l,n,w,c])=>[`${l} · ${n}`,n*w*ONC,c]),{fmt:v=>F.n(v,1),title:`${HN} people · ${K(HOpay,1)}/mo in pay`}));
    s.push(g.panel(520,80,'Duplicated today',['two marketing teams','two contact-centre teams','separate data & reporting','separate admin'],'yellow',{w:240}));
  }else if(si===1){
    s.push(g.table(70,70,[{t:'Cut',w:120,a:'l'},{t:'People',w:100},{t:'Saving / month',w:150},{t:'One-off severance',w:170},{t:'Payback',w:120}],
      CUTS.map(c=>({c:[P(c.n/HN),String(c.n),K(c.save,1),K(c.sev,1),`${c.pay.toFixed(1)} mo`],hi:c.n===15})),{rh:38}));
    s.push(g.T(70,260,`Assumes those cut earn ~85% of the average fully loaded cost (${K(avgCost,2)}) and get ~3.5 months’ wages.`,{cls:'m'}));
  }else if(si===2){
    const Pl=g.plot({x:100,y:50,w:600,h:320,xr:[0,12],yr:[-80,160],nx:12,ny:6,ticks:1,xl:'months after the cut',yl:'cumulative cash ($k)'});
    s.push(Pl.svg,Pl.line([[0,0],[12,0]],'gray',{cls:'dash'}),Pl.fn(m=>-C15.sev+C15.save*m,'green',{w:3,from:0,to:12}));
    s.push(g.C(Pl.sx(C15.pay),Pl.sy(0),7,'green',{cls:'big'}),g.T(Pl.sx(C15.pay)+10,Pl.sy(0)-10,`breaks even at ${C15.pay.toFixed(1)} months`,{cls:'b'}));
    s.push(g.T(Pl.sx(0)+10,Pl.sy(-C15.sev)+16,`severance ${K(-C15.sev,1)}`,{cls:'m'}));
  }else{
    s.push(g.wf(60,80,520,280,[['Group\ntoday',NET,'t'],['Cut 15\npeople',C15.save],['Still\nmissing',NET+C15.save,'t']],{fmt:v=>F.n(v,1),gap:60}));
    s.push(g.panel(610,90,'Synergies can’t fix',['new clinics still ramping','ad cost rising per customer','a flat brand stays flat'],'red',{w:230}));
  }
  return s.join('');
},
steps:[
 {k:'setup',t:'Where the head office money goes',short:'Head office',m:{hc:`${HN} people`},
  b:`The ${HN}-person head office costs ${K(HOpay,1)} a month in pay plus ${K(OFFICE,2)} of office costs. Each brand has its own marketing, contact-centre, data and admin people, which is the duplication a merger targets.`},
 {k:'math',t:'Savings and the up-front cost',short:'Scenarios',m:{sv:K(C15.save,1)},
  b:`Cutting 15 roles (30%) saves about <b>${K(C15.save,1)}</b> a month. The bill arrives first: severance of roughly ${K(C15.sev,1)} at around 3.5 months’ wages each. Larger cuts save more but cost proportionally more up front.`},
 {k:'math',t:'Payback in a few months',short:'Payback',m:{pb:`${C15.pay.toFixed(1)} mo`},
  b:`One-off cost ÷ monthly saving = <b>${C15.pay.toFixed(1)} months</b>. After that the saving is pure gain, as long as the work those people did is really absorbed, and not just left undone.`},
 {k:'insight',t:'Not enough on its own',short:'The gap',m:{gap:P(C15.share)},
  b:`The saving closes only about <b>${P(C15.share)}</b> of the ${K(-NET,1)} monthly loss. The rest comes from the clinics themselves: the new ones still ramping and the flat brand not growing. That is why the board also looks at a bigger move.`,
  ch:['- Cuts that remove capacity the growing brand needs are false savings','+ Shared tooling makes one team for both brands realistic']}
]});

/* ======================================================= 4. close or grow */
ML.add({id:'case-close-or-grow',title:'Close One, Grow the Other',min:12,lvl:'Advanced',
sub:'Closing the flat brand, the J-curve of a new clinic, and what a 10-clinic network could earn.',
keys:'business closure divestment expansion capex ramp up j curve payback deferred revenue prepaid liability portfolio decision',
learn:['What closing a business really removes','Prepaid sessions as a liability','The J-curve and payback of one new clinic','The cash needed to reach 10 clinics'],
cheat:['Closing a unit removes its contribution, not just its costs.','Prepaid, undelivered services are a liability: deliver, transfer or refund.','New-site cash: capex + ramp losses first, then contribution; payback = first month cumulative cash ≥ 0.','Steady state = clinics × mature contribution − head office.'],
met:[['cl','Glowline alone','alert'],['pp','Prepaid to honour','layers'],['pay','Payback, one clinic','clock'],['ss','10 clinics, steady','trend']],
draw(si,g){
  const s=[];
  if(si===0){
    s.push(g.T(60,44,`Close ${A}: the monthly picture, $k`,{cls:'b'}));
    s.push(g.wf(60,80,560,280,[['Group\ntoday',NET,'t'],[`Lose ${A.split(' ')[0]}\ncontribution`,-KW.con],['Smaller head\noffice (35)',HO-HO35],[`${B.split(' ')[0]}\nalone`,GLALONE,'t']],{fmt:v=>F.n(v,1),gap:34}));
    s.push(g.panel(650,90,'One-off',[`prepaid ${K(KW.prepaid)}`,'severance & notice','lease exits'],'red',{w:190}));
  }else if(si===1){
    s.push(g.stack(140,70,120,320,[['Delivered within 180 days',KW.prepaid-KW.idle,'blue'],['Idle > 180 days',KW.idle,'gray']],{fmt:v=>F.n(v),title:`${A} prepaid · ${K(KW.prepaid)}`}));
    s.push(g.panel(480,90,'Three ways to honour it',['deliver before closing','transfer customers to a partner','refund the unused value'],'yellow',{w:280}),g.T(480,250,'Either way it is cash the closure must fund.',{cls:'b'}));
  }else if(si===2){
    const Pl=g.plot({x:100,y:50,w:620,h:320,xr:[0,36],yr:[-350,250],nx:12,ny:6,ticks:1,xl:'months after the decision to open',yl:'cumulative cash ($k)'});
    s.push(Pl.svg,Pl.line([[0,0],[36,0]],'gray',{cls:'dash'}),Pl.line(JC,'pink',{w:3}));
    const lo=JC.find(p=>p[1]===JMIN);s.push(g.C(Pl.sx(lo[0]),Pl.sy(lo[1]),6,'red'),g.T(Pl.sx(lo[0])+8,Pl.sy(lo[1])+16,`low point ${K(JMIN)}`,{cls:'m'}));
    if(JPAY<=36)s.push(g.C(Pl.sx(JPAY),Pl.sy(0),7,'green',{cls:'big'}),g.T(Pl.sx(JPAY)-8,Pl.sy(0)-12,`payback ≈ month ${JPAY}`,{a:'end',cls:'b'}));
  }else if(si===3){
    s.push(g.T(60,44,`${B} at 10 mature clinics, $k per month`,{cls:'b'}));
    s.push(g.wf(60,80,480,280,[['10 mature\nclinics',10*MAT.con,'t'],['Head office\n(35 people)',-HO35],['Network',NET10,'t']],{fmt:v=>F.n(v,1),gap:50}));
    s.push(g.panel(580,90,'Cash to get there',[`devices ${K(CAPEX7[0])}–${K(CAPEX7[1])}`,`ramp losses ≈ ${K(RAMPLOSS)}`,'(7 new clinics)','before fit-out & deposits'],'pink',{w:250}));
  }else{
    s.push(g.table(60,70,[{t:'Option',w:250,a:'l'},{t:'Monthly result',w:160},{t:'Up-front cash',w:180},{t:'Main risk',w:150,a:'l'}],[
      {c:['A · status quo',K(NET,1),'none','slow drain']},
      {c:['B · merge back offices',K(NET+C15.save,1),K(C15.sev,1),'lost capacity']},
      {c:['C · close & grow (year 1)',K(GLALONE,1),'prepaid + capex','ramp speed'],tone:'pink'},
      {c:['C · at 10 mature clinics',K(NET10,1),'—','execution'],b:1}],{rh:38}));
  }
  return s.join('');
},
steps:[
 {k:'math',t:'Closing removes more than costs',short:'Close',m:{cl:K(GLALONE,1)},
  b:`Closing ${A} gives up its ${K(KW.con,1)} contribution but lets the head office shrink to about 35 people. ${B} on its own would still lose about <b>${K(-GLALONE,1)}</b> a month today, because two of its three clinics are not yet mature.`},
 {k:'problem',t:'Prepaid sessions are a liability',short:'Prepaid',m:{pp:K(KW.prepaid)},
  b:`Customers have paid ${K(KW.prepaid)} for therapy sessions they have not yet received. A closure has to deliver them, hand customers to someone who will, or refund the unused value. On the balance sheet this is deferred revenue; in a closure it becomes cash going out.`},
 {k:'technique',t:'The J-curve of one new clinic',short:'J-curve',m:{pay:`month ${JPAY}`},
  b:`Opening a clinic costs about ${K(CAPM)} in devices, then losses while the diary fills. Cumulative cash bottoms out near ${K(JMIN)} before monthly contribution climbs to ${K(MAT.con,1)}. Here it reaches zero around <b>month ${JPAY}</b>.`},
 {k:'insight',t:'What 10 clinics could earn',short:'Steady state',m:{ss:K(NET10,1)},
  b:`Ten clinics at mature contribution, less a 35-person head office, would earn about <b>${K(NET10,1)}</b> a month. Getting there means funding ${K(CAPEX7[0])}–${K(CAPEX7[1])} of devices and roughly ${K(RAMPLOSS)} of ramp losses: the kind of bill that usually needs an outside investor.`},
 {k:'recap',t:'Comparing the options',short:'Decision',
  b:'Option B is cheap and quick but only narrows the gap. Option C is a bet on the growing brand: worse in year one, much better at maturity. Its key risks are how fast new clinics fill, whether ad costs keep rising, and keeping enough people to run, measure and support a network three times the size.'}
]});
})();
