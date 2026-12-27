/* 02 · Thinking Like a Defender */
(function(){const C=ML.CS,F=C.F,U=ML.U;

C.add({id:'cia',title:'What “Secure” Means: C, I, A',min:6,lvl:'Beginner',
sub:'Three goals that every control and every attack comes down to.',
keys:'cia triad confidentiality integrity availability security goals authentication',
learn:['Confidentiality: only the right people can read','Integrity: nobody changed it unnoticed','Availability: it works when needed','The three can pull against each other'],
cheat:['<b>Confidentiality</b>: only the right people can read it. Broken by leaks and eavesdropping.','<b>Integrity</b>: it is correct and unchanged. Broken by tampering.','<b>Availability</b>: it is there when you need it. Broken by outages and ransomware.','Ask “secure against <b>what</b>, for <b>which</b> of the three?”'],
met:[['c','Confidentiality','eye'],['i','Integrity','check'],['a','Availability','clock']],
v:[
 g=>[...[['Confidentiality','eye','blue','Only the right people','can read it'],['Integrity','check','green','Nobody changed it','without you knowing'],['Availability','clock','orange','It works when','you need it']].map(([t,i,c,a,b],k)=>g.host(160+k*270,150,i,'',c,{s:90})+g.T(160+k*270,225,t,{a:'middle',cls:'h'})+g.T(160+k*270,250,a,{a:'middle',cls:'m'})+g.T(160+k*270,267,b,{a:'middle',cls:'m'})),g.T(430,360,'Kopi Nusa’s customer list, prices and website each need a different mix.',{a:'middle',cls:'b'})],
 g=>g.table(50,60,[{t:'What happened at Kopi Nusa',w:380,a:'l'},{t:'C',w:120,a:'l'},{t:'I',w:120,a:'l'},{t:'A',w:120,a:'l'}],[{c:['Customer list posted online','broken','ok','ok'],cc:[,'red','green','green']},{c:['Supplier’s bank account number edited','ok','broken','ok'],cc:[,'green','red','green']},{c:['Website down on payday','ok','ok','broken'],cc:[,'green','green','red']},{c:['Ransomware: files stolen, then locked','broken','broken','broken'],cc:[,'red','red','red']},{c:['Laptop falls in the sea, no backup','ok','ok','broken'],cc:[,'green','green','red']}],{rh:50,hc:'yellow'}),
 g=>[g.T(430,45,'How much does each asset need? (Kopi Nusa’s own judgment, 1 to 5)',{a:'middle',cls:'b'}),g.heat(330,100,[[5,3,2],[1,5,4],[3,5,5],[5,5,3]],{cs:70,max:5,dp:0,rows:['Customer data','Public price list','Cashier system','Payroll'],cols:['C','I','A'],c:'purple'}),g.panel(580,130,'Price list',['public, so C hardly matters','but a wrong price costs money'],'yellow',{w:250})],
 g=>[g.box(150,130,210,70,'Lock everything','blue',{sub:'C up'}),g.A(260,130,390,130),g.box(500,130,210,70,'Cashier locked out','red',{sub:'A down'}),g.box(150,250,210,70,'Copies everywhere','orange',{sub:'A up'}),g.A(260,250,390,250),g.box(500,250,210,70,'More places to steal from','red',{sub:'C down',fs:11}),g.panel(210,340,'So',['Security is choosing the right balance for each asset,','not turning every dial to maximum.'],'green',{w:440})]
],
steps:[
 {k:'setup',t:'Three promises',short:'C · I · A',b:'“Is it secure?” is too vague to answer. Security people split it into three promises: <b>confidentiality</b>, <b>integrity</b> and <b>availability</b>.\n\nEvery attack breaks at least one. Every control protects at least one.'},
 {k:'technique',t:'Sort incidents by what broke',short:'Incidents',m:{c:'leaks',i:'tampering',a:'outages'},b:'Notice the second row. Nobody stole anything, but one changed number sends real money to a stranger. Integrity failures are quiet, and often the most expensive.\n\nNotice the last row too: an accident with no attacker is still a security problem.'},
 {k:'insight',t:'Different assets, different needs',short:'Assets',b:'A public price list needs no secrecy, but it must be <b>right</b>. Payroll needs secrecy and correctness, yet can be offline for an evening.\n\nScoring each asset tells you where to spend effort.'},
 {k:'tradeoff',t:'They pull against each other',short:'Trade-offs',b:'Stricter locks can stop real work, and people then find ways around them. More copies keep you running but give thieves more targets.',ch:['+ Decide per asset','- A control people bypass every day protects nothing']}
]});

C.add({id:'threat-model',title:'Threat Modeling: Four Questions',min:9,lvl:'Beginner',
sub:'Find the problems on a whiteboard, before anyone finds them in production.',
keys:'threat model stride attacker assets data flow diagram trust boundary shostack spoofing tampering repudiation',
learn:['The four questions','Drawing the system with trust boundaries','STRIDE as a checklist','Four things to do with a threat'],
cheat:['Four questions: <b>What are we building? What can go wrong? What will we do about it? Did we do a good job?</b>','<b>STRIDE</b>: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.','For each threat: <b>reduce, avoid, transfer or accept</b> it, and write down which.','Know your attacker: a bored teenager, a criminal group and a government need different answers.'],
met:[['q','Question','search'],['found','Threats found','alert']],hero:1,
v:[
 g=>g.timeline(130,190,600,[['What are we\nbuilding?','draw it'],['What can\ngo wrong?','STRIDE'],['What will we\ndo about it?','controls'],['Did we do a\ngood job?','test, repeat']],{on:0})+g.T(430,360,'A bakery needs ten minutes for this. A bank needs weeks. Same four questions.',{a:'middle',cls:'m'}),
 g=>[g.T(430,36,'Kopi Nusa online ordering, with trust boundaries (red)',{a:'middle',cls:'b'}),g.host(100,200,'user','Customer','blue'),g.host(330,200,'globe','Web shop','orange'),g.host(560,130,'db','Orders DB','purple'),g.host(560,300,'bank','Payment firm','gray'),g.host(760,130,'user','Staff admin','green'),g.A(135,200,298,200,{l:'order',lx:34,ly:-16}),g.A(360,185,528,140),g.A(360,215,528,290),g.A(728,130,592,130),
  g.L([[215,70],[215,390]],'red',{cls:'dash'}),g.L([[445,250],[445,390],[700,390]],'red',{cls:'dash'}),g.L([[670,60],[670,220]],'red',{cls:'dash'}),g.pill(215,415,'internet','red'),g.pill(570,415,'another company','red')],
 g=>g.table(30,40,[{t:'STRIDE',w:215,a:'l'},{t:'Breaks',w:150,a:'l'},{t:'At the web shop',w:435,a:'l'}],[['Spoofing','identity','log in as Sari with a stolen password'],['Tampering','integrity','change the price in the request'],['Repudiation','accountability','“I never placed that order”, and no log to check'],['Information leak','confidentiality','change order number 1001 to 1002, see a stranger’s'],['Denial of service','availability','flood the shop on payday'],['Elevation of privilege','authorization','a customer reaches the staff admin page']].map(r=>({c:r})),{rh:52,hc:'red'}),
 g=>[...[['Reduce','shield','green','Add a control:','MFA for staff'],['Avoid','x','red','Do not do it:','never store card numbers'],['Transfer','bank','blue','Let others carry it:','payment firm, insurance'],['Accept','check','yellow','Live with it, in writing:','menu page may be copied']].map(([t,i,c,a,b],k)=>g.host(120+k*207,140,i,'',c,{s:70})+g.T(120+k*207,205,t,{a:'middle',cls:'h'})+g.T(120+k*207,230,a,{a:'middle',cls:'m',size:10.5})+g.T(120+k*207,247,b,{a:'middle',cls:'m',size:10.5})),g.panel(200,320,'The fifth option is the dangerous one',['Ignoring it: accepting a risk without telling anyone.'],'red',{w:460})]
],
steps:[
 {k:'setup',t:'Four questions',short:'Questions',m:{q:'1 of 4'},b:'Dewi just joined Kopi Nusa as its first security engineer. Before buying any tool she asks four questions, a method popularized by Adam Shostack.\n\nThey fit on a napkin and work for a bakery or a bank.'},
 {k:'technique',t:'Draw it, then mark the boundaries',short:'Draw',m:{q:'2 of 4'},b:'Boxes for parts, arrows for data. Then draw a line wherever data comes from <b>someone you do not control</b>.\n\nMost serious problems sit where an arrow crosses a red line.'},
 {k:'technique',t:'STRIDE: a checklist for imagination',short:'STRIDE',m:{found:'6'},b:'“What can go wrong?” is hard to answer on an empty page. <b>STRIDE</b> gives six prompts. Walk along each arrow and ask all six.'},
 {k:'solution',t:'Decide, and write it down',short:'Decide',m:{q:'3 of 4'},b:'Every threat gets one of four answers. The best is often <b>avoid</b>: data you never collect cannot leak.\n\nThe fourth question, “did we do a good job?”, is why you come back when the system changes.'}
]});

C.add({id:'risk',title:'Risk: Spending Where It Counts',min:8,lvl:'Beginner',
sub:'You cannot fix everything. Likelihood times impact tells you what to fix first.',
keys:'risk likelihood impact expected loss ale sle aro matrix return on control',
learn:['Risk = likelihood × impact','Expected yearly loss','When a control is worth its price','What the number hides'],
cheat:['<b>Risk = likelihood × impact.</b>','<b>Yearly expected loss</b> = cost per incident × incidents per year.','A control is worth it when <b>loss avoided &gt; cost of the control</b>.','Averages hide disasters. If one event could end the company, do not decide on the average alone.'],
met:[['loss','Yearly loss','dollar'],['cost','Control cost','tool'],['net','Net benefit','trend']],hero:0,
v:[
 g=>{const T=[['Phishing',.8,.55,'red'],['Ransomware',.36,.88,'red'],['Lost laptop',.6,.3,'yellow'],['Site defaced',.25,.25,'green'],['Datacenter fire',.05,.9,'yellow'],['Spam',.95,.08,'green']];const P=g.plot({x:110,y:50,w:560,h:340,xr:[0,1],yr:[0,1],xl:'likelihood in a year →',yl:'impact →',nx:4,ny:4});
  return [P.svg,P.field((x,y)=>x*y>.25?'red':x*y>.08?'yellow':'green',28,.16),...T.map(([l,x,y,c])=>g.C(P.sx(x),P.sy(y),8,c,{cls:'big'})+g.T(P.sx(x),P.sy(y)-14,l,{a:x>.9?'end':x<.1?'start':'middle',cls:'b'})),g.T(690,90,'red: act now',{c:'red',cls:'b'}),g.T(690,115,'yellow: plan',{c:'yellow',cls:'b'}),g.T(690,140,'green: accept',{c:'green',cls:'b'})]},
 g=>[g.table(70,60,[{t:'Kopi Nusa, million rupiah',w:280,a:'l'},{t:'Per incident',w:140},{t:'Per year',w:120},{t:'Yearly loss',w:160}],[{c:['Phished staff account','40','3','120']},{c:['Lost laptop','15','2','30']},{c:['Ransomware','2,000','0.1','200'],hi:1},{c:['= Total','','','350'],b:1,top:1}],{rh:44,hc:'yellow'}),g.panel(150,330,'Example numbers',['Invented for this course. Real ones come from your own','incident history, insurers and industry reports.'],'blue',{w:520})],
 g=>[g.wf(110,70,600,290,[['Loss\nnow',350,'t'],['MFA',-90],['Backups',-140],['Patching',-40],['Loss\nafter',80,'t']],{tc:'orange',dc:'green',max:380}),g.T(430,430,'Cost of the three controls: 100 a year. Loss avoided: 270. Net benefit: 170.',{a:'middle',cls:'b'})],
 g=>{const r=U.rng(9),a=[];for(let y=0;y<20;y++)a.push(r()<.1?2000:0);a[13]=2000;return [g.T(430,45,'Twenty possible years of ransomware: average 200 a year, but no year looks like 200',{a:'middle',cls:'b'}),g.bars(80,90,700,250,a,{labels:a.map((_,i)=>i+1),fmt:v=>v?'2,000':'0',c:'red',max:2200}),g.L([[80,340-200/2200*250],[780,340-200/2200*250]],'blue',{cls:'dash'}),g.T(784,322,'avg',{c:'blue',cls:'b'}),g.T(430,410,'Can Kopi Nusa survive one red bar? That matters more than the average.',{a:'middle',cls:'m'})]}
],
steps:[
 {k:'setup',t:'Two dials',short:'Matrix',b:'Some threats happen every day and barely hurt. Others are rare and can end the company. <b>Risk</b> combines both: likelihood × impact.\n\nThe map gives a first sorting: act on the red corner, plan for yellow, live with green.'},
 {k:'math',t:'Put a number on it',short:'Expected loss',m:{loss:'350M/yr'},b:'Multiply the cost of one incident by how often it happens per year. Ransomware once in ten years at 2 billion rupiah is <b>200 million a year</b> on average.\n\nRough is fine. The aim is to compare, not to predict.'},
 {k:'solution',t:'Is the control worth it?',short:'Controls',m:{cost:'100M/yr',net:'+170M/yr'},b:'Now Dewi can talk to Sari in the language of the business: spend 100, avoid 270.\n\nThe same sum also tells you when to stop. A control that costs more than it saves is waste.'},
 {k:'tradeoff',t:'What the average hides',short:'Averages',b:'Nobody ever pays “200 a year” for ransomware. You pay nothing for years, then 2,000 at once.\n\nFor events that could close the business, plan for the <b>worst case</b>, not the average.',ch:['+ Use numbers to rank and explain','! Treat them as rough estimates','- Do not hide behind two decimal places']}
]});

const L4=[['Email filter',.2,'blue'],['Trained staff',.3,'yellow'],['MFA',.1,'purple'],['Least privilege',.4,'green'],['Monitoring',.3,'orange']];
C.add({id:'defense-depth',title:'Defense in Depth and Attack Surface',min:8,lvl:'Beginner',
sub:'Every control has holes. Stack several, and give attackers less to aim at.',
keys:'defense in depth swiss cheese attack surface layers hardening least privilege fail safe',
learn:['No control is perfect','Layers multiply','Only if their holes are different','Shrinking the attack surface'],
cheat:['<b>Defense in depth</b>: assume each layer fails sometimes, and put another behind it.','If layers fail independently, the chances <b>multiply</b>: 20% × 30% × 10% = 0.6%.','Layers that share a weakness (one admin password for all) count as <b>one</b> layer.','<b>Attack surface</b> = everything an attacker can reach. Turn off what you do not use.'],
met:[['in','Attempts','target'],['out','Get through','alert'],['rate','Success rate','pie']],hero:1,
v:[
 g=>[g.T(430,50,'1,000 phishing emails against one good filter',{a:'middle',cls:'b'}),g.host(110,200,'mail','1,000 emails','red',{s:70}),g.A(150,200,380,200,{c:'red',w:3}),g.box(430,200,70,240,'Filter','blue',{sub:'stops 80%'}),g.A(470,200,660,200,{c:'red',w:2}),g.host(710,200,'user','200 arrive','orange',{s:70}),g.T(430,380,'80% sounds strong. Two hundred attempts still land.',{a:'middle',cls:'h'})],
 g=>{let n=1000;const s=[g.T(430,40,'The same 1,000 emails through five imperfect layers',{a:'middle',cls:'b'})],mx=180;L4.forEach(([l,p,c],i)=>{const x=150+i*140,h=Math.max(3,Math.sqrt(n/1000)*mx);s.push(g.R(x-104,210-h/2,70,h,{fill:'var(--red)',op:.55}),g.T(x-69,210-h/2-8,F.n(n,n<10?1:0),{a:'middle',cls:'b'}),g.box(x,210,54,230,'',c),g.T(x,350,l,{a:'middle',cls:'b',size:10.5}),g.T(x,366,'lets '+F.p(p)+' by',{a:'middle',cls:'m',size:10}));n*=p});s.push(g.pill(805,210,n.toFixed(2),'green'),g.T(430,420,'1,000 × 0.2 × 0.3 × 0.1 × 0.4 × 0.3 = '+n.toFixed(2),{a:'middle',cls:'h'}));return s},
 g=>[g.box(150,120,170,64,'Email filter','blue'),g.box(350,120,170,64,'MFA','purple'),g.box(550,120,170,64,'Backups','green'),...[150,350,550].map(x=>g.A(350,265,x,156,{c:'red'})),g.host(350,300,'key','One shared admin password','red',{s:60}),g.panel(620,240,'Common cause',['Three layers on paper.','One stolen password','→ all three fall together'],'red',{w:220})],
 g=>[g.T(230,45,'Before',{a:'middle',cls:'h'}),g.T(640,45,'After',{a:'middle',cls:'h'}),...[['website 443',1],['remote desktop 3389',0],['database 5432',0],['old test site 8080',0],['camera admin 80',0],['file share 445',0]].map(([l,k],i)=>g.pill(230,85+i*44,l,k?'green':'red')+(k?g.pill(640,85+i*44,l,'green'):g.T(640,89+i*44,l+': closed',{a:'middle',cls:'m'}))),g.A(360,195,500,195,{w:3}),g.T(430,390,'Six doors to guard became one. The cheapest control is removing the target.',{a:'middle',cls:'b'})]
],
steps:[
 {k:'problem',t:'One wall is never enough',short:'One layer',m:{in:'1,000',out:'200',rate:'20%'},b:'Kopi Nusa’s email filter catches 80% of phishing. That is useful, but attackers send thousands of messages because they need only one to work.'},
 {k:'math',t:'Layers multiply',short:'Layers',m:{out:'0.72',rate:'0.07%'},b:'Put five ordinary controls in a row. None is impressive alone, but an attack must slip through <b>all</b> of them.\n\nThe chances multiply, and 1,000 attempts shrink to less than one.',tip:['The Swiss cheese picture','Each slice has holes. Stack enough and no hole goes all the way through.']},
 {k:'risk',t:'Unless the holes line up',short:'Shared holes',b:'The multiplication only works if layers fail for <b>different reasons</b>. If one admin password controls the filter, the MFA settings and the backups, you have one layer painted three colors.',ch:['+ Different vendors, accounts, people','- One password, one admin, one network for everything']},
 {k:'solution',t:'Give them less to aim at',short:'Attack surface',b:'The <b>attack surface</b> is every door an attacker can reach: open ports, forgotten test sites, old accounts, unused plugins.\n\nBefore adding a new lock, ask whether the door needs to exist.'}
]});
})();
