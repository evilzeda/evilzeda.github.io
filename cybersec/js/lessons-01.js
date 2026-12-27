/* 01 · How Computers Work, Just Enough */
(function(){const C=ML.CS,F=C.F,U=ML.U;

C.add({id:'bits',title:'Bits, Bytes and Encodings',min:7,lvl:'Beginner',
sub:'Everything a computer stores is numbers. Security starts with knowing what those numbers mean, and what hides nothing.',
keys:'bit byte binary hex hexadecimal ascii utf-8 base64 encoding',
learn:['A byte is 8 bits: a number from 0 to 255','Text is numbers plus an agreed table','Hex is a short way to write bytes','Encoding is not encryption'],
cheat:['<b>1 byte = 8 bits</b> = 256 possible values. n bits give 2ⁿ values.','<b>Hex</b>: one byte is two characters, 00 to ff.','<b>Encoding</b> (ASCII, UTF-8, Base64) changes the format. Anyone can reverse it.','<b>Encryption</b> needs a secret key to reverse. Base64 is never protection.'],
met:[['bits','Bits','hash'],['vals','Possible values','grid']],hero:1,
v:[
 g=>{const b=[0,1,0,0,1,0,1,1],s=[g.T(430,60,'One byte: eight switches, each worth twice the one on its right',{a:'middle',cls:'b'})];
  b.forEach((v,i)=>{const x=150+i*80;s.push(g.box(x,170,62,70,String(v),v?'orange':'gray',{hot:v,fs:22}),g.T(x,232,String(128>>i),{a:'middle',cls:'m'}))});
  s.push(g.T(430,300,'64 + 8 + 2 + 1 = 75',{a:'middle',cls:'h'}),g.T(430,330,'On switches are added up. The highest a byte can hold is 255.',{a:'middle',cls:'m'}));return s},
 g=>{const s=[g.T(430,50,'The word KOPI as the computer stores it',{a:'middle',cls:'b'})];
  s.push(g.table(180,80,[{t:'Letter',w:110,a:'l'},{t:'Number',w:110},{t:'Binary',w:160},{t:'Hex',w:120}],[...'KOPI'].map(ch=>{const b=ch.charCodeAt(0);return {c:[ch,b,C.bin(b),b.toString(16)],b:1}}),{rh:38,hc:'blue'}));
  s.push(g.panel(180,320,'The table is the agreement',['ASCII says 75 means K. UTF-8 extends the same idea','to every script and emoji, using 1 to 4 bytes each.'],'yellow',{w:500}));return s},
 g=>{const n=[1,4,8,16,32],s=[g.T(430,50,'Each extra bit doubles the possibilities',{a:'middle',cls:'b'})];
  s.push(g.bars(110,90,640,250,n,{labels:n.map(x=>x+(x>1?' bits':' bit')),fmt:v=>F.big(Math.pow(2,v)),c:'purple'}));
  s.push(g.T(430,400,'Bar height = bits. The label on top = how many different values.',{a:'middle',cls:'m'}));
  s.push(g.T(430,424,'128 bits: 340 followed by 36 zeros. That is why 128-bit keys cannot be guessed.',{a:'middle',cls:'b'}));return s},
 g=>[g.box(150,120,200,70,'password=kopi','blue'),g.A(250,120,400,120,{l:'Base64',ly:-18}),g.box(560,120,300,70,btoa('password=kopi'),'yellow'),
  g.A(560,160,150,162,{curve:-70,c:'red',l:'anyone can undo it',ly:14}),
  g.table(130,270,[{t:'',w:170,a:'l'},{t:'Purpose',w:240,a:'l'},{t:'Secret needed?',w:180,a:'l'}],[{c:['Encoding','fit data into a format','no'],cc:[,,'red']},{c:['Hashing','fingerprint, one way','no, but cannot be undone']},{c:['Encryption','keep it unreadable','yes, a key'],cc:[,,'green']}],{rh:32})]
],
steps:[
 {k:'setup',t:'Eight switches make a byte',short:'Byte',m:{bits:'8',vals:'256'},b:'A <b>bit</b> is one switch: off (0) or on (1). Eight in a row make a <b>byte</b>. Each position is worth double its neighbor, so a byte can hold any number from 0 to 255.\n\nFiles, photos, passwords and programs are all long rows of bytes.'},
 {k:'technique',t:'Text is numbers plus a table',short:'Text',b:'To store “KOPI” the computer stores 75, 79, 80, 73. The letters exist only because everyone agrees on the same table.\n\n<b>Hexadecimal</b> writes each byte as two characters, so <code>4b 4f 50 49</code> is the same word. Security tools show hex everywhere.',tip:['Why it matters','Many attacks work because two programs read the <b>same bytes</b> in different ways.']},
 {k:'math',t:'Doubling gets big fast',short:'2ⁿ',m:{bits:'32',vals:'4.3 billion'},b:'Every added bit <b>doubles</b> the number of possible values: 8 bits give 256, 32 bits give 4.3 billion.\n\nThis one fact powers cryptography. A secret key is safe when there are too many possible keys to try.'},
 {k:'insight',t:'Encoding is not encryption',short:'Not a secret',b:'Base64 turns <code>password=kopi</code> into something that looks scrambled. It is only a different format, with no key, and any browser can reverse it.\n\nIf you can undo it without a secret, so can everyone else.',ch:['+ Encoding: for compatibility','+ Encryption: for secrecy','- “It looks unreadable” is not a security property']}
]});

C.add({id:'programs',title:'Programs, Memory and Permission',min:8,lvl:'Beginner',
sub:'What happens when you double-click an app, and who stops it from reading everything.',
keys:'cpu memory ram process kernel operating system privilege user mode root administrator isolation',
learn:['Disk, memory and CPU','A process is a running program with its own memory','The kernel is the gatekeeper','Programs run with their user’s permissions'],
cheat:['<b>Process</b> = a running program with private memory and an owner.','<b>Kernel</b> = the core of the operating system. Every file, network or device access goes through it.','A program can do <b>whatever its user can do</b>, including malware you started.','<b>Privilege escalation</b> = getting from a normal account to administrator/root.'],
met:[['who','Running as','user'],['can','Can touch','lock']],hero:2,
v:[
 g=>[g.host(150,170,'db','Disk','gray',{sub:'program asleep',s:80}),g.host(430,170,'layers','Memory (RAM)','blue',{sub:'program loaded',s:80}),g.host(710,170,'cpu','CPU','orange',{sub:'runs one step at a time',s:80}),g.A(195,170,385,170,{l:'load',ly:-16}),g.A(475,160,665,160,{l:'instructions',ly:-16}),g.A(665,185,475,185,{l:'results',ly:18}),
  g.panel(190,310,'Key fact',['Instructions and data sit in the same memory, as bytes.','If an attacker’s data gets treated as instructions,','→ the attacker controls the program.'],'yellow',{w:480})],
 g=>{const s=[g.T(430,40,'Each process gets its own walled-off memory',{a:'middle',cls:'b'})];[['Browser','globe','blue'],['Cashier app','dollar','green'],['Music','play','purple']].forEach(([l,i,c],k)=>{const x=170+k*260;s.push(g.R(x-105,70,210,200,{fill:`var(--${c}-bg)`,stroke:'var(--edge)',sw:1.5,rx:12}),g.host(x,140,i,l,c),g.T(x,235,'own memory',{a:'middle',cls:'m'}))});
  s.push(g.A(280,330,370,280,{c:'red'}),g.pill(270,345,'browser reads cashier memory?','red'),g.pill(610,345,'blocked by the kernel','green'),g.A(390,345,520,345,{dash:1}));return s},
 g=>[g.host(120,120,'user','Budi','green',{sub:'normal user'}),g.host(330,120,'doc','Report app','blue',{sub:'runs as Budi'}),g.A(150,120,300,120),g.R(470,50,340,360,{fill:'var(--orange-bg)',stroke:'var(--edge)',sw:1.5,rx:12}),g.T(640,78,'KERNEL checks every request',{a:'middle',cls:'b'}),g.A(360,110,490,130),
  g.pill(640,125,'open budi/report.xlsx  ✓','green'),g.pill(640,185,'open sari/salary.xlsx  ✗','red'),g.pill(640,245,'connect to the internet  ✓','green'),g.pill(640,305,'install a driver  ✗','red'),g.pill(640,365,'read system passwords  ✗','red'),
  g.panel(60,270,'The rule',['The app is not asked who it is.','→ It inherits everything Budi may do.'],'yellow',{w:330})],
 g=>[g.table(110,60,[{t:'If malware runs as…',w:250,a:'l'},{t:'Normal user',w:180,a:'l'},{t:'Administrator',w:200,a:'l'}],[{c:['Read that user’s files','yes','yes'],cc:[,'red','red']},{c:['Read everyone’s files','no','yes'],cc:[,'green','red']},{c:['Turn off the antivirus','no','yes'],cc:[,'green','red']},{c:['Hide inside the system','no','yes'],cc:[,'green','red']},{c:['Spread to other machines','harder','easier'],cc:[,'orange','red']}],{rh:40,hc:'yellow'}),
  g.panel(180,340,'Privilege escalation',['The jump from the first column to the second.','Attackers almost always try it. Do not hand it to them.'],'red',{w:480})]
],
steps:[
 {k:'setup',t:'From disk to CPU',short:'Loading',m:{who:'—'},b:'A program on disk is just a file. Opening it copies its bytes into <b>memory</b>, and the <b>CPU</b> reads them one instruction at a time.\n\nMemory holds both the program’s instructions and the data it works on. Module 6 shows what happens when the two get mixed up.'},
 {k:'solution',t:'Walls between processes',short:'Processes',m:{can:'its own memory'},b:'A running program is a <b>process</b>. The operating system gives each one a private view of memory, so a buggy website tab cannot simply read your cashier app.\n\nThis wall is called <b>isolation</b>, and it is the oldest security control on your computer.'},
 {k:'insight',t:'The kernel asks: who is running this?',short:'Kernel',m:{who:'Budi',can:'what Budi can'},b:'Opening a file, using the network or the camera: a process must ask the <b>kernel</b>. The kernel looks at <b>which user</b> the process belongs to and says yes or no.\n\nIt does not judge whether the program is nice. A fake invoice app that Budi opens gets all of Budi’s access.'},
 {k:'risk',t:'Why running as administrator is risky',short:'Admin',m:{who:'Administrator',can:'everything'},b:'On an administrator account, one bad click hands over the whole machine. On a normal account, the damage stops at that user’s files.\n\nThis is <b>least privilege</b>, and it returns in almost every module.',ch:['+ Daily work on a normal account','+ A separate admin account, used only when needed','- “Run as administrator” to make a problem go away']}
]});

C.add({id:'networks',title:'Networks: Addresses, Packets, Ports',min:8,lvl:'Beginner',
sub:'How a message crosses the internet through machines you have never met.',
keys:'network ip address packet port router tcp udp layers lan internet',
learn:['IP addresses and ports','Messages are cut into packets','Routers in the middle can see and change packets','Layers: each solves one problem'],
cheat:['<b>IP address</b> = which machine. <b>Port</b> = which program on it (443 = HTTPS, 22 = SSH, 53 = DNS).','<b>Packet</b> = a small piece of data with from/to addresses on the outside.','<b>TCP</b> checks everything arrived in order. <b>UDP</b> just sends.','The network itself promises <b>no secrecy and no proof of sender</b>. That has to be added on top.'],
met:[['src','From','laptop'],['dst','To','server'],['hops','Hops','link']],hero:1,
v:[
 g=>[g.host(130,180,'laptop','Budi’s laptop','blue',{sub:'192.0.2.10',s:70}),g.host(560,180,'server','Shop server','orange',{sub:'203.0.113.5',s:70}),g.A(170,180,520,180,{w:2}),...[['443','website','green'],['22','remote login','yellow'],['5432','database','red']].map(([p,l,c],i)=>g.box(730,100+i*80,170,54,'port '+p,c,{sub:l})),
  g.panel(130,320,'Like an office building',['IP address = the street address of the building','port       = the room number inside it'],'yellow',{w:420})],
 g=>{const s=[g.host(80,200,'laptop','You','blue')],p=[[80,200],[240,110],[400,240],[560,130],[760,200]];p.slice(1,-1).forEach((q,i)=>s.push(g.host(q[0],q[1],'repeat','Router '+(i+1),'gray')));s.push(g.host(760,200,'server','Server','orange'));for(let i=0;i<4;i++)s.push(g.A(p[i][0]+30,p[i][1],p[i+1][0]-30,p[i+1][1]));
  s.push(g.chips(270,360,[{t:'1/4 One',c:'blue'},{t:'2/4 kopi',c:'green'},{t:'3/4 susu',c:'orange'},{t:'4/4 please',c:'purple'}]).svg,g.T(430,410,'One message, four packets. Each finds its own way and is put back in order at the end.',{a:'middle',cls:'m'}));return s},
 g=>[g.code(60,70,350,'A packet, as a router sees it',['from:     192.0.2.10','to:       203.0.113.5','port:     80','contents: user=budi','          pass=arabica77'],{3:'red',4:'red'}),
  g.panel(470,70,'Everyone on the path can…',['· read it, if it is not encrypted','· copy it','· delay or drop it','· change it, if nothing checks'],'red',{w:320}),
  g.panel(470,230,'And the sender can lie',['“from” is just a field someone filled in,','like the return address on a letter.'],'yellow',{w:320}),
  g.T(430,400,'The internet was built to deliver, not to protect.',{a:'middle',cls:'h'})],
 g=>{const L=[['Application','HTTP, DNS, email: what you want to say','pink'],['Security (TLS)','encryption and proof of identity','green'],['Transport','TCP / UDP: ports, ordering, resending','purple'],['Internet','IP: addresses and routing','blue'],['Link','Wi-Fi, cable: the next machine over','gray']];
  return [...L.map(([t,d,c],i)=>g.box(300,80+i*74,400,58,t,c,{sub:d,hot:i===1})),g.A(560,70,560,390,{l:'wrapped on the way down',lx:120}),g.T(585,120,'optional, and the one',{cls:'b'}),g.T(585,136,'that keeps you safe',{cls:'b'})]}
],
a:{1:[[80,200,240,110],[240,110,400,240],[400,240,560,130],[560,130,760,200]]},
steps:[
 {k:'setup',t:'Which machine, which program',short:'Address',m:{src:'192.0.2.10',dst:'203.0.113.5:443'},b:'An <b>IP address</b> says which machine. A <b>port</b> says which program on that machine: 443 for a secure website, 22 for remote login.\n\nEvery open port is a door that anyone who can reach the machine may knock on.'},
 {k:'technique',t:'Cut into packets, passed hand to hand',short:'Packets',m:{hops:'4'},b:'Your message is cut into <b>packets</b>. Each is passed from router to router until it arrives. You do not choose the routers and do not know who runs them.',n:['Your laptop hands it to the first router (often your Wi-Fi)','Your internet provider passes it on','Another network carries it','It reaches the server']},
 {k:'problem',t:'The network protects nothing',short:'No secrecy',b:'A plain packet is a postcard. Anyone carrying it can read it, and nothing on it proves who wrote it.\n\nThis is not a bug to be fixed in the routers. It is why protection must be added by the two ends.',tip:['Rule of thumb','Assume the network is hostile, even your own Wi-Fi.']},
 {k:'insight',t:'Layers, and where security fits',short:'Layers',b:'Networking is stacked in <b>layers</b>. Each does one job and trusts the one below to do its own.\n\n<b>TLS</b> slots in between and encrypts what the application says. Module 3 builds it piece by piece.'}
]});

const web=C.seq([['Browser','blue','laptop'],['DNS','yellow','book'],['Web server','orange','server'],['Database','purple','db']],[
 [0,1,'where is shop.kopinusa.example?','yellow','Ask DNS for the address of the shop'],[1,0,'203.0.113.5','yellow','DNS answers with an IP address'],[0,2,'GET /menu','blue','The browser asks the server for a page'],[2,3,'SELECT * FROM menu','purple','The server asks its database'],[3,2,'rows','purple','The database returns the rows'],[2,0,'200 OK + HTML','green','The server builds the page and sends it back']]);
C.add({id:'web-request',title:'What Happens When You Open a Website',min:8,lvl:'Beginner',
sub:'Follow one click from browser to database. Every arrow is a place where something can go wrong.',
keys:'http dns url web server database browser request response cookie frontend backend',
learn:['DNS turns names into addresses','HTTP: a request and a response','The browser belongs to the user, not to you','Every arrow is a trust decision'],
cheat:['<b>DNS</b> = the phone book: name → IP address.','<b>HTTP request</b> = method + path + headers + body. The user controls <b>all of it</b>.','Checks in the browser are for convenience. Checks on the <b>server</b> are for security.','<b>Trust boundary</b> = a line where data passes from someone you do not control to you.'],
met:[['req','Request','arrow'],['trust','Trusted?','shield']],hero:0,
v:[web,
 g=>[g.code(50,60,370,'HTTP request (from the browser)',['POST /order HTTP/1.1','Host: shop.kopinusa.example','Cookie: session=9f2c…','','item=kopi-susu&qty=2&price=25000'],{2:'yellow',4:'red'}),g.code(460,60,350,'HTTP response (from the server)',['HTTP/1.1 200 OK','Content-Type: text/html','','<h1>Thanks, Budi!</h1>'],{0:'green'}),
  g.panel(50,250,'Look at the last line',['The price came from the browser.','What if someone sends price=1 ?'],'red',{w:370})],
 g=>[g.R(40,50,370,330,{fill:'var(--red-bg)',stroke:'var(--edge)',sw:1.5,rx:12}),g.R(450,50,370,330,{fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.5,rx:12}),g.T(225,80,'USER’S SIDE: they control it',{a:'middle',cls:'b'}),g.T(635,80,'YOUR SIDE: you control it',{a:'middle',cls:'b'}),
  g.host(130,160,'laptop','Browser','blue'),g.host(310,160,'tool','Other tools','red',{sub:'any program can'}),g.pill(225,280,'page code, form checks, hidden fields'),g.pill(225,320,'all can be edited or skipped','red'),
  g.host(540,160,'server','Server','orange'),g.host(730,160,'db','Database','purple'),g.pill(635,280,'look up the real price here','green'),g.pill(635,320,'check who is asking here','green'),g.T(430,415,'trust boundary',{a:'middle',cls:'b'}),g.L([[430,50],[430,395]],'red',{cls:'dash'})],
 g=>[g.table(60,50,[{t:'Arrow',w:230,a:'l'},{t:'What can go wrong',w:320,a:'l'},{t:'Lesson',w:190,a:'l'}],[{c:['Browser → DNS','sent to the wrong address','5.1 Eavesdropping']},{c:['Browser → server','read or changed on the way','3.6 TLS']},{c:['Login','someone else’s password','4.1 Passwords']},{c:['Cookie','stolen session','4.4 Sessions']},{c:['Server → database','input becomes a command','6.1 SQL injection']},{c:['Server → browser','a comment becomes code','6.2 XSS']},{c:['The person clicking','convinced to help','7.1 Phishing']}],{rh:42,hc:'blue'})]
],
steps:[
 {k:'setup',t:'One click, six messages',short:'The trip',m:{req:'GET /menu'},b:'You type a name. <b>DNS</b> turns it into an address, the browser sends an <b>HTTP request</b>, the server asks its database, and a page comes back.\n\nMost of what people call “the cloud” is this picture, repeated.'},
 {k:'technique',t:'A request is just text',short:'HTTP',m:{req:'POST /order'},b:'An HTTP request is a few lines of text. The browser normally writes it, but nothing forces that: any program can send any text.\n\nHere the shop made a classic mistake and let the browser state the price.'},
 {k:'insight',t:'The trust boundary',short:'Boundary',m:{trust:'server side only'},b:'Everything on the user’s side can be changed by the user. Checks in the page help honest people avoid typos. They stop no one else.\n\nDraw the line where outside data enters your system. <b>Check everything that crosses it.</b>',tip:['Most useful sentence in this course','Never trust input just because your own page sent it.']},
 {k:'recap',t:'A map of the course',short:'Map',b:'Now you have the foundation: bytes, programs, networks and one web request. Each remaining module protects one part of this picture.'}
]});
})();
