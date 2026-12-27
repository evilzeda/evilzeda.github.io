/* Attack Surface Lab: hands-on simulations on the same models as the lessons (js/kit.js). Everything runs inside this page; nothing is sent anywhere.
   #/lab/cipher    Break a cipher: Caesar and substitution by letter frequency
   #/lab/hash      Hash playground: real SHA-256, avalanche, mini proof of work
   #/lab/password  Password strength: patterns, bits, cracking time by storage method
   #/lab/firewall  Firewall builder: order rules, pass the traffic test
   #/lab/sqli      SQL injection sandbox: a toy database in memory, unsafe vs parameterized
   #/lab/phish     Phishing inbox: judge eight messages
   #/lab/outbreak  Outbreak: a worm in a 24-machine office
   #/lab/soc       Night shift: tune a detector, then triage */
(function(){'use strict';
const g=ML.g,U=ML.U,C=ML.CS,F=C.F,icon=ML.icon,esc=ML.esc;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let timer=null;
ML.labStop=()=>{if(timer){clearInterval(timer);timer=null}};
const TABS=[['cipher','key','Break a cipher'],['hash','hash','Hash playground'],['password','lock','Password strength'],['firewall','shield','Firewall builder'],['sqli','db','SQL injection'],['phish','mail','Phishing inbox'],['outbreak','bug','Outbreak'],['soc','alert','Night shift']];
const svg=(inner,h=g.VH)=>`<svg viewBox="0 0 ${g.VW} ${h}" preserveAspectRatio="xMidYMid meet"><defs><pattern id="dotl" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" style="fill:var(--grid)"/></pattern></defs><rect width="${g.VW}" height="${h}" fill="url(#dotl)"/><g class="sx">${inner}</g></svg>`;
const slider=(id,label,min,max,step,val,help,fmt)=>`<div class="sl"><label for="${id}">${esc(label)}<b id="${id}V">${fmt?fmt(val):val}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">${help?`<small>${help}</small>`:''}</div>`;
const bind=(id,fmt,fn)=>{$('#'+id).oninput=e=>{const v=+e.target.value;$('#'+id+'V').textContent=fmt?fmt(v):v;fn(v)}};
const field=(id,label,val,help,ta)=>`<label class="fld">${esc(label)}${ta?`<textarea id="${id}" rows="${ta}" spellcheck="false">${esc(val)}</textarea>`:`<input id="${id}" value="${esc(val).replace(/"/g,'&quot;')}" spellcheck="false" autocomplete="off">`}${help?`<small>${help}</small>`:''}</label>`;
const kpi=a=>a.map(([l,v])=>`<div><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join('');
const verdict=(ok,t,s)=>`<div class="verdict v-${ok===true?'beautiful':ok===false?'inflationary':'painful'}"><b>${t}</b>${s}</div>`;
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;

ML.lab=function(el,tab){
  ML.labStop();if(!TABS.find(t=>t[0]===tab))tab='cipher';
  el.innerHTML=`<section class="card lhead"><div class="crumbs">Lab <span>/</span> hands-on simulations</div><h1>The Security Lab</h1>
    <p class="sub">Break and defend toy systems. They exist only in this page: nothing you type leaves your browser. Outside this page, test only what you own or have written permission to test (lesson 8.4).</p>
    <div class="lab-tabs">${TABS.map(([id,ic,l])=>`<a href="#/lab/${id}" class="${id===tab?'on':''}">${icon(ic,14)}${l}</a>`).join('')}</div></section>
    <div class="lab-grid"><section class="card lab-stage" id="labStage"></section><section class="card lab-ctl" id="labCtl"></section></div>`;
  ({cipher,hash,password,firewall,sqli,phish,outbreak,soc})[tab]($('#labStage'),$('#labCtl'));
};

/* ================================================================== 1. break a cipher */
function cipher(st,ctl){
  const AZ=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const M=['The secret ingredient is a pinch of palm sugar added just before the milk. Never write this down where the competition can see it.','Tomorrow at sunrise the truck leaves the warehouse with the best beans of the season. Tell nobody except the driver.','Every lock can be opened by someone patient enough. The trick is to make them need more patience than they have time.'];
  let i=0,key=7,k=0,ct=C.caesar(M[0],key);
  function draw(){
    const pt=C.caesar(ct,-k),f=C.freq(ct),shifted=AZ.map((_,j)=>f[(j+k)%26]);
    let o=g.T(40,34,'Decrypted with your key',{cls:'b'});const words=pt.split(' ');let line='',y=60;
    words.forEach((w,n)=>{if((line+w).length>108){o+=g.T(40,y,line);y+=19;line=''}line+=w+' ';if(n===words.length-1)o+=g.T(40,y,line)});
    o+=g.T(40,150,'Letter frequencies: bars = this text after undoing your key, line = normal English',{cls:'b'});
    o+=g.bars(40,175,780,230,shifted,{labels:AZ,fmt:false,c:'orange',gap:6,max:16});
    const bw=(780-6*25)/26;o+=g.L(C.EN.map((v,j)=>[40+j*(bw+6)+bw/2,405-v/16*230]),'blue',{w:2.4});
    o+=g.T(430,452,'When the bars follow the line, you have the key.',{a:'middle',cls:'m'});
    st.innerHTML=svg(o);
    const err=shifted.reduce((a,v,j)=>a+Math.abs(v-C.EN[j]),0),ok=k===key;
    $('#cv').innerHTML=ok?verdict(true,'You broke it',`The key was ${key}. A computer does this in microseconds, by checking which shift looks most like a language.`):verdict(null,'Not yet',`Distance from English: ${err.toFixed(0)} (lower is better).`);
  }
  function build(){ctl.innerHTML=`<h3>${icon('key',15)} Break a Caesar cipher</h3><p>Slide the key until the text makes sense, or let the frequencies tell you (lesson 3.1).</p>
    ${field('cT','Ciphertext',ct,'Paste your own, or load another message.',4)}${slider('cK','Key to undo',0,25,1,k,'Only 26 options, and 0 does nothing.')}
    <div class="lab-btns"><button class="btn" id="cG">${icon('bolt',13)}Solve by frequency</button><button class="btn" id="cN">${icon('repeat',13)}New message</button></div><div id="cv"></div>`;
    $('#cT').oninput=e=>{ct=e.target.value.slice(0,600);key=C.guessShift(ct);draw()};
    bind('cK',null,v=>{k=v;draw()});
    $('#cG').onclick=()=>{k=C.guessShift(ct);$('#cK').value=k;$('#cKV').textContent=k;draw()};
    $('#cN').onclick=()=>{i=(i+1)%M.length;key=1+Math.floor(Math.random()*25);ct=C.caesar(M[i],key);k=0;build();draw()}}
  build();draw();
}

/* ================================================================== 2. hash playground */
function hash(st,ctl){
  let a='Kopi Nusa',b='Kopi nusa',zeros=2,mined=null;
  function draw(){
    const x=C.sha256(a),y=C.sha256(b),bx=C.hexBits(x),by=C.hexBits(y),d=C.bitDiff(x,y);
    const gr=(X,Y,s,o)=>[...s].map((c,i)=>`<rect x="${X+(i%32)*11}" y="${Y+Math.floor(i/32)*11}" width="10" height="10" style="fill:var(--${o&&o[i]!==c?'red':c==='1'?'blue':'line'})"/>`).join('');
    let o=g.T(230,30,`SHA-256(“${cut(a,30)}”)`,{a:'middle',cls:'b'})+g.T(630,30,`SHA-256(“${cut(b,30)}”)`,{a:'middle',cls:'b'})+gr(54,46,bx)+gr(454,46,by,bx);
    [x,y].forEach((h,i)=>{o+=g.T(230+i*400,158,h.slice(0,32),{a:'middle',cls:'m'})+g.T(230+i*400,174,h.slice(32),{a:'middle',cls:'m'})});
    o+=g.pill(430,206,a===b?'same input, same hash':`${d} of 256 bits differ (${F.p(d/256)})`,a===b?'green':'red',{fs:13});
    o+=g.T(40,252,'Mining: find a number so that the hash starts with zeros',{cls:'b'})+g.hbars(40,264,520,[1,2,3,4].map(n=>[n+(n>1?' zeros':' zero'),n]),{lw:80,rh:26,hi:zeros-1,c:'purple',fmt:n=>F.n(Math.pow(16,n))+' tries'});
    o+=g.T(40,392,mined?`found after ${F.n(mined.n+1)} tries:  “${cut(a,24)}#${mined.n}”`:'press “Mine” to search',{cls:mined?'b':'m'})+(mined?g.T(40,414,mined.h,{c:'green',cls:'b'}):'');
    o+=g.panel(590,262,'Why it is hard',['no shortcut: just try','each extra zero = 16×','→ this secures Bitcoin'],'yellow',{w:230});
    st.innerHTML=svg(o,440)}
  ctl.innerHTML=`<h3>${icon('hash',15)} Hash playground</h3><p>Real SHA-256, written in plain JavaScript. Change one character and watch the right side (lesson 3.3).</p>${field('hA','Text A',a)}${field('hB','Text B',b)}${slider('hZ','Zeros to mine',1,4,1,zeros,'Uses text A plus a counter.')}<div class="lab-btns"><button class="btn" id="hM">${icon('bolt',13)}Mine</button><button class="btn" id="hS">Copy A to B</button></div><p><b>Try:</b> add a space at the end. Then try to find two texts with the same first two characters in the hash.</p>`;
  $('#hA').oninput=e=>{a=e.target.value;mined=null;draw()};$('#hB').oninput=e=>{b=e.target.value;draw()};$('#hS').onclick=()=>{b=a;$('#hB').value=a;draw()};
  bind('hZ',null,v=>{zeros=v;mined=null;draw()});
  $('#hM').onclick=()=>{const t='0'.repeat(zeros);for(let n=0;n<2e6;n++){const h=C.sha256(a.slice(0,200)+'#'+n);if(h.startsWith(t)){mined={n,h};break}}draw()};
  draw();
}

/* ================================================================== 3. password strength */
function password(st,ctl){
  let pw='P@ssw0rd1';const W='anggur badak cemara danau embun fajar gajah hujan intan jambu kapal lampu mangga nanas ombak padi rusa senja teluk ufuk warung yoyo zamrud awan bambu cabai dadu elang gitar kolam lebah melati pagar rotan sungai tebu udang waduk biola delima'.split(' ');
  const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
  function draw(){
    const e=C.entropy(pw),R=C.RATE;let o=g.T(430,36,'Average time to guess it',{a:'middle',cls:'h'});
    const lg=s=>U.clamp((Math.log10(Math.max(1e-3,s))+3)/21,0.01,1);
    [['online','blue'],['bcrypt','green'],['sha256','orange'],['md5','red']].forEach(([k,c],i)=>{const t=C.crack(e.bits,R[k][0]),y=70+i*62;o+=g.T(40,y+12,R[k][1],{cls:'b'})+g.T(40,y+28,F.big(R[k][0])+' guesses / s',{cls:'m'})+g.R(300,y,400,30,{fill:'var(--bg)',stroke:'var(--line2)',rx:6})+g.R(300,y,400*lg(t),30,{fill:`color-mix(in srgb,var(--${c}) 60%,var(--mixbase))`,stroke:'var(--edge)',sw:1.3,rx:6})+g.T(712,y+19,F.t(t),{cls:'b'})});
    [[0,'1 s'],[5,'1 day'],[7.5,'1 year'],[10.5,'1,000 y'],[17.6,'age of universe']].forEach(([v,l])=>{const x=300+400*(v+3)/21;o+=g.L([[x,60],[x,318]],'gray',{cls:'thin dash',op:.7})+g.T(x,334,l,{a:'middle',cls:'m',size:9.5})});
    o+=g.T(430,376,e.how,{a:'middle',cls:'b'})+g.T(430,400,'An estimate. Real attackers know more patterns than this page does.',{a:'middle',cls:'m'});
    st.innerHTML=svg(o,420);
    $('#pk').innerHTML=kpi([['Strength',e.bits.toFixed(0)+' bits'],['Length',pw.length]]);
    $('#pv').innerHTML=e.bits<40?verdict(false,'Weak','Falls quickly if the site stored it badly, and it is probably on a list.'):e.bits<60?verdict(null,'So-so','Fine behind a rate-limited login. Not for your email or password manager.'):verdict(true,'Strong','If it is random and used on one site only.')}
  ctl.innerHTML=`<h3>${icon('lock',15)} Password strength</h3><p>Nothing is sent or saved. Still, a good habit: <b>do not type a password you really use</b>. Make one like it.</p>${field('pI','Example password',pw)}<div class="lab-btns">${['kopi123','Jakarta2026!','hhhhhhhhhhhh'].map(p=>`<button class="btn" data-p="${p}">${p}</button>`).join('')}<button class="btn" id="pR">${icon('dice',13)}16 random</button><button class="btn" id="pW">${icon('dice',13)}5 words</button></div><div class="lab-kpis" id="pk"></div><div id="pv"></div><p>The 5-word button uses a short demo list, so it only shows the style. For real use, take a list of 7,776 words (Diceware) or your password manager.</p>`;
  const set=v=>{pw=v;$('#pI').value=v;draw()};$('#pI').oninput=e=>{pw=e.target.value.slice(0,100);draw()};$$('[data-p]').forEach(b=>b.onclick=()=>set(b.dataset.p));
  $('#pR').onclick=()=>set(U.range(16).map(()=>String.fromCharCode(33+rnd(94))).join(''));$('#pW').onclick=()=>set(U.range(5).map(()=>W[rnd(W.length)]).join(' '));
  draw();
}

/* ================================================================== 4. firewall builder */
function firewall(st,ctl){
  const T=[['internet',443,'allow','Customer opens the shop'],['internet',22,'deny','Stranger tries remote login'],['office',22,'allow','Dewi maintains the server'],['guest wifi',22,'deny','Visitor’s phone tries remote login'],['web server',5432,'allow','Shop asks its database'],['internet',5432,'deny','Stranger tries the database'],['office',5432,'deny','Budi’s laptop tries the database'],['guest wifi',443,'allow','Visitor looks at the menu']];
  const SRC=['any','internet','office','guest wifi','web server'],PORT=['any','443','22','5432'];let rules=[{src:'any',port:'any',act:'allow'}];
  const opt=(a,v)=>a.map(x=>`<option${String(x)===String(v)?' selected':''}>${x}</option>`).join('');
  function draw(){let ok=0,o=g.T(40,30,'Traffic test',{cls:'h'})+g.T(480,30,'wanted',{a:'middle',cls:'m'})+g.T(660,30,'your firewall',{a:'middle',cls:'m'});
    T.forEach(([s,p,w,l],i)=>{const r=C.firewall(rules,{src:s,port:p}),good=r.act===w;ok+=good;const y=62+i*48;o+=g.T(40,y,l,{cls:'b'})+g.T(40,y+15,`${s} → port ${p}`,{cls:'m'})+g.pill(480,y+3,w,w==='allow'?'green':'red')+g.pill(660,y+3,r.act+(r.i<0?' (default)':` (rule ${r.i+1})`),r.act==='allow'?'green':'red')+g.T(800,y+9,good?'✓':'✗',{a:'middle',cls:'h',c:good?'green':'red'})});
    st.innerHTML=svg(o,450);const wide=rules.some(r=>r.src==='any'&&r.port==='any'&&r.act==='allow');
    $('#fv').innerHTML=ok===T.length?verdict(true,`All ${T.length} correct`,`With ${rules.length} rule${rules.length>1?'s':''}. ${rules.length>3?'It can be done with 3. Fewer rules are easier to check.':'Short and clear. Default deny does the rest.'}`):verdict(ok>5?null:false,`${ok} of ${T.length} correct`,wide?'“Allow any, any” lets everybody in. Start by removing it.':'Look for the red ✗ and ask which rule decided.')}
  function list(){$('#fr').innerHTML=rules.map((r,i)=>`<div class="fwr"><select data-i="${i}" data-k="src" aria-label="From">${opt(SRC,r.src)}</select><select data-i="${i}" data-k="port" aria-label="Port">${opt(PORT,r.port)}</select><select data-i="${i}" data-k="act" aria-label="Action">${opt(['allow','deny'],r.act)}</select><span><button data-up="${i}" aria-label="Move up" title="Move up">↑</button><button data-x="${i}" aria-label="Delete" title="Delete">×</button></span></div>`).join('')||'<p>No rules: everything is denied.</p>';
    $$('#fr select').forEach(s=>s.onchange=()=>{rules[+s.dataset.i][s.dataset.k]=s.value;draw()});$$('[data-x]').forEach(b=>b.onclick=()=>{rules.splice(+b.dataset.x,1);list();draw()});$$('[data-up]').forEach(b=>b.onclick=()=>{const i=+b.dataset.up;if(i){[rules[i-1],rules[i]]=[rules[i],rules[i-1]];list();draw()}})}
  ctl.innerHTML=`<h3>${icon('shield',15)} Firewall builder</h3><p>Someone left “allow any” in place. Make all eight tests pass. Top to bottom, first match wins, and anything unmatched is <b>denied</b> (lesson 5.2).</p><p>443 = website · 22 = remote login · 5432 = database</p><div id="fr"></div><div class="lab-btns"><button class="btn" id="fA">+ Add rule</button><button class="btn" id="fS">Show a solution</button></div><div id="fv"></div>`;
  $('#fA').onclick=()=>{if(rules.length<8)rules.push({src:'internet',port:'443',act:'allow'});list();draw()};$('#fS').onclick=()=>{rules=[{src:'any',port:'443',act:'allow'},{src:'office',port:'22',act:'allow'},{src:'web server',port:'5432',act:'allow'}];list();draw()};
  list();draw();
}

/* ================================================================== 5. SQL injection sandbox */
function sqli(st,ctl){
  let u='budi',p='arabica77',safe=false;
  function draw(){
    const q=safe?"SELECT * FROM users WHERE name = ? AND pass = ?":`SELECT * FROM users WHERE name = '${u}' AND pass = '${p}'`;
    const r=safe?{rows:C.USERS.filter(x=>x.name===u&&x.pass===p)}:C.where(q,C.USERS);
    let o=g.T(40,30,'The query your server sends',{cls:'h'});
    if(safe){o+=g.code(40,46,780,'command',[q],{0:'green'})+g.code(40,118,780,'values, sent separately',[`1: ${cut(u,95)}`,`2: ${cut(p,95)}`],{0:'yellow',1:'yellow'})}
    else{o+=g.R(40,46,780,100,{fill:'var(--bg)',stroke:'var(--edge)',sw:1.5,rx:9});let x=54,y=72;const L=C.lex(q);L.out.concat(L.err?[{k:'bad',t:'⟵ '+L.err}]:[]).forEach(t=>{const c={str:'yellow',cmt:'gray',bad:'red'}[t.k]||(t.k==='id'&&/^(or)$/i.test(t.t)?'red':t.k==='id'&&/^(select|from|where|and)$/i.test(t.t)?'blue':null),s=cut(t.t,100),w=s.length*7.2+(c?10:2);if(x+w>812){x=54;y+=26}if(c)o+=g.R(x-3,y-14,w,20,{fill:`var(--${c}-bg)`,rx:4});o+=g.T(x+2,y,s,{cls:t.k==='bad'?'b':''});x+=w+6});o+=g.T(40,166,'blue = command words · yellow = text values · red = something changed the meaning · gray = ignored comment',{cls:'m',size:10})}
    o+=g.T(40,214,'What comes back',{cls:'h'});
    if(r.err)o+=g.pill(200,250,'database error: '+cut(r.err,40),'red')+g.T(40,284,'An error is also a clue: your quote reached the command.',{cls:'m'});
    else o+=r.rows.length?g.table(40,230,[{t:'id',w:60,a:'l'},{t:'name',w:140,a:'l'},{t:'role',w:140,a:'l'}],r.rows.map(x=>({c:[x.id,x.name,x.role]})),{rh:30,hc:'purple'}):g.pill(130,250,'0 rows: login refused','gray');
    const legit=C.USERS.some(x=>x.name===u&&x.pass===p),inj=!r.err&&r.rows.length&&!legit;
    o+=g.panel(440,226,inj?'Logged in without a password':r.err?'Broken, not in yet':r.rows.length?'Normal login':'Refused',inj?[`as ${r.rows[0].name} (${r.rows[0].role})`,'the input became part of the command']:safe?['whatever you type stays a value','the structure cannot change']:['try a quote ( \' ) in one of the boxes'],inj?'red':safe?'green':'yellow',{w:380});
    st.innerHTML=svg(o,390);
    $('#qv').innerHTML=inj?verdict(false,'Injection worked','Now switch to parameterized and press nothing else. Same input, different result.'):safe?verdict(true,'Parameterized','This one change is the whole fix.'):verdict(null,'Unsafe code','Goal: log in as sari without knowing her password.')}
  ctl.innerHTML=`<h3>${icon('db',15)} SQL injection sandbox</h3><p>A three-row pretend database written in JavaScript. Learn how it breaks, so you never write it (lesson 6.1).</p><div class="lab-btns"><button class="btn on" id="qU">Glued string</button><button class="btn" id="qS">Parameterized</button></div>${field('qN','Name',u)}${field('qP','Password',p)}<div class="lab-btns"><button class="btn" data-q="0">Normal</button><button class="btn" data-q="1">O’Neil</button><button class="btn" data-q="2">Always true</button><button class="btn" data-q="3">Comment</button></div><div id="qv"></div><p><b>Notice:</b> O’Neil is a real name, and the glued version cannot even handle him.</p>`;
  const EX=[['budi','arabica77'],["O'Neil",'secret'],['x',"' OR '1'='1"],["sari' --",'anything']];
  const set=(a,b)=>{u=a;p=b;$('#qN').value=a;$('#qP').value=b;draw()};$('#qN').oninput=e=>{u=e.target.value.slice(0,120);draw()};$('#qP').oninput=e=>{p=e.target.value.slice(0,120);draw()};$$('[data-q]').forEach(b=>b.onclick=()=>set(...EX[+b.dataset.q]));
  const mode=s=>{safe=s;$('#qU').classList.toggle('on',!s);$('#qS').classList.toggle('on',s);draw()};$('#qU').onclick=()=>mode(false);$('#qS').onclick=()=>mode(true);
  draw();
}

/* ================================================================== 6. phishing inbox (all senders fictional) */
const MAILS=[
 {f:'Nusa Pay <security@nusapay.example.account-verify.example>',s:'Your account will be closed in 2 hours',b:'We noticed unusual activity. Confirm your identity now or your balance will be frozen.',l:['Verify my account','https://nusapay.example.account-verify.example/login'],bad:1,c:['The owner of the address is account-verify.example, not nusapay.example','A two-hour deadline','A threat about your money']},
 {f:'Kopi Nusa HR <hr@kopinusa.example>',s:'Holiday calendar 2027',b:'Hi all, the calendar for next year is on the intranet, in the usual place under HR > Calendar. No action needed.',bad:0,c:['The real company domain','No link, no attachment, no hurry','It points to a place you already know']},
 {f:'Sari <sari.kopinusa@freemail.example>',s:'Quick favor',b:'Are you at your desk? I need 5 gift cards for a client, right now. Send me photos of the codes. I am in a meeting, so do not call.',bad:1,c:['The boss writing from a private address','Gift card codes are cash that cannot be traced','“Do not call” removes your best check']},
 {f:'Code Hosting <noreply@codehost.example>',s:'New sign-in from Bandung',b:'We noticed a new sign-in to your account. If this was you, you can ignore this email. If not, open the site and review your sessions in Settings.',bad:0,c:['It does not ask you to click or enter anything','It sends you to the site you already use','Still wise: open the site yourself and look']},
 {f:'Beans Supplier <finance@berkahbeans.example>',s:'Re: Re: Invoice 2291',b:'Thank you for the order. Please note that our bank account has changed. Kindly use the new number in the attachment for this and future invoices.',bad:1,c:['Changed payment details are always confirmed by phone','The address can be real: their mailbox may be hacked','Call the number from your own records, not from this email']},
 {f:'Courier Nusantara <info@courier-nusantara.example>',s:'Package held: pay Rp 12,000',b:'Your package could not be delivered. Pay a small customs fee to release it. Please install our app to continue.',l:['Install tracking app (.apk)','https://courier-nusantara.example/track.apk'],bad:1,c:['A tiny fee is bait for your card details','An app outside the official store can read your SMS codes','Were you expecting a package?']},
 {f:'Dewi <dewi@kopinusa.example>',s:'Lunch on Thursday?',b:'Team lunch at 12:30 at the warung next door. Reply if you are coming so I can book a table.',bad:0,c:['A known colleague and an ordinary request','Nothing to open, pay or log in to']},
 {f:'IT Support <it@kopinusa.example>',s:'MFA problem',b:'We are fixing a login issue. You will get a prompt on your phone in a minute. Please approve it, and send us the 6-digit code if it asks for one.',bad:1,c:['No real support team needs your code or approval','The sender’s name and even the address can be forged or hacked','Report it: someone probably already has your password']}
];
function phish(st,ctl){
  let i=0,score=0,ans=null,log=[];
  function draw(){
    if(i>=MAILS.length){st.innerHTML=`<div class="mail"><div class="mb"><h2>${score} of ${MAILS.length} correct</h2><p>${score>=7?'Sharp. The habit that carries over: judge the <b>request</b>, then check through a channel you already trust.':'Good practice. Go again and look first at who owns the address, then at what the message wants from you.'}</p>${log.map(([m,ok])=>`<div>${ok?'✓':'✗'} ${esc(m.s)} <small>(${m.bad?'phishing':'genuine'})</small></div>`).join('')}</div></div>`;ctlDraw();return}
    const m=MAILS[i];st.innerHTML=`<div class="mail"><div class="mh"><div><b>From:</b> ${esc(m.f)}</div><div><b>Subject:</b> ${esc(m.s)}</div></div><div class="mb">${esc(m.b)}${m.l?`<br><span class="lk">${esc(m.l[0])}<small>${esc(m.l[1])}</small></span>`:''}</div>${ans!=null?`<div class="clue"><b>${ans===m.bad?'Correct':'Not this time'}: ${m.bad?'phishing':'genuine'}</b><ul>${m.c.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>`:''}</div>`;ctlDraw()}
  function ctlDraw(){const end=i>=MAILS.length;ctl.innerHTML=`<h3>${icon('mail',15)} Phishing inbox</h3><p>${end?'All companies here are invented.':`Message ${i+1} of ${MAILS.length}. The link target is shown under the button, as if you hovered over it. Not everything is an attack: false alarms cost time too.`}</p><div class="lab-btns">${end?'<button class="btn" id="mR">Start again</button>':ans==null?'<button class="btn" id="mB">Phishing, report it</button><button class="btn" id="mG">Genuine</button>':'<button class="btn on" id="mN">Next message →</button>'}</div><div class="lab-kpis">${kpi([['Score',score+' / '+log.length],['Left',Math.max(0,MAILS.length-log.length)]])}</div><p><b>Two questions:</b> who owns the address, and what does it want me to do? (lesson 7.1)</p>`;
    const pick=v=>{ans=v;const ok=v===MAILS[i].bad;score+=ok;log.push([MAILS[i],ok]);draw()};
    if(end)$('#mR').onclick=()=>{i=0;score=0;ans=null;log=[];draw()};else if(ans==null){$('#mB').onclick=()=>pick(1);$('#mG').onclick=()=>pick(0)}else $('#mN').onclick=()=>{i++;ans=null;draw()}}
  draw();
}

/* ================================================================== 7. outbreak */
function outbreak(st,ctl){
  const o={patched:.2,seg:false,detect:0};let seed=4,t=0,H,avg;
  const hit=h=>h.filter(x=>x==='inf'||x==='iso').length;
  function sim(){H=C.outbreak({...o,seed});avg=0;for(let s=1;s<=300;s++)avg+=hit(C.outbreak({...o,seed:s})[20])/300}
  function draw(){const h=H[t];let s=g.T(40,28,`Step ${t} of 20`,{cls:'h'});
    U.range(4).forEach(z=>{const X=40+(z%2)*215,Y=44+Math.floor(z/2)*200;s+=g.R(X,Y,205,190,{fill:o.seg?'var(--soft)':'none',stroke:o.seg?'var(--edge)':'var(--line2)',sw:o.seg?2.5:1,rx:10,dash:o.seg?null:'5 5'})+g.T(X+102,Y+20,C.ZONES[z],{a:'middle',cls:'m'});U.range(6).forEach(i=>{const x=X+44+(i%3)*59,y=Y+65+Math.floor(i/3)*72,k=h[z*6+i];s+=g.host(x,y,k==='inf'?'bug':k==='iso'?'x':k==='safe'?'shield':'laptop','',{inf:'red',iso:'gray',safe:'green',vuln:'blue'}[k],{s:42,hot:k==='inf'})})});
    const P=g.plot({x:520,y:60,w:300,h:220,xr:[0,20],yr:[0,24],nx:4,ny:4,ticks:1,title:'Machines hit so far'});s+=P.svg+(t?P.line(H.slice(0,t+1).map((q,i)=>[i,hit(q)]),'red',{w:2.8}):'')+g.C(P.sx(t),P.sy(hit(h)),5,'red');
    [['blue','open to attack'],['green','patched'],['red','infected'],['gray','isolated by detection']].forEach(([c,l],i)=>{s+=g.C(530+(i%2)*150,340+Math.floor(i/2)*28,7,c)+g.T(544+(i%2)*150,344+Math.floor(i/2)*28,l,{cls:'m',size:10})});
    s+=g.T(520,412,`Average over 300 runs: ${avg.toFixed(1)} of 24`,{cls:'b'});st.innerHTML=svg(s,460);
    $('#ok').innerHTML=kpi([['Hit now',hit(h)+' of 24'],['Average outcome',avg.toFixed(1)]]);$('#ov').innerHTML=avg>16?verdict(false,'The office is gone','Nothing slows it down.'):avg>5?verdict(null,'Painful','Better, but Monday will be long.'):verdict(true,'Contained','A few machines to reinstall. Everyone else keeps working.')}
  const play=()=>{ML.labStop();t=0;draw();timer=setInterval(()=>{if(t>=20){ML.labStop();return}t++;draw()},350)};
  const re=()=>{ML.labStop();sim();t=20;draw()};
  ctl.innerHTML=`<h3>${icon('bug',15)} Outbreak</h3><p>One laptop in the office opens a bad attachment. Every infected machine tries two random others per step (lesson 7.2).</p>${slider('oP','Machines patched',0,95,5,o.patched*100,'Patched machines cannot be infected.',v=>v+'%')}${slider('oD','Detection',0,60,5,o.detect*100,'Chance per step that an infected machine is noticed and isolated.',v=>v+'%')}<div class="lab-btns"><button class="btn" id="oS">Segment the network</button></div><div class="lab-btns"><button class="btn" id="oG">${icon('play',13)}Run</button><button class="btn" id="oN">${icon('dice',13)}Other luck</button></div><div class="lab-kpis" id="ok"></div><div id="ov"></div><p><b>Try:</b> which single control helps most? Then find the cheapest pair that brings the average under 5.</p>`;
  bind('oP',v=>v+'%',v=>{o.patched=v/100;re()});bind('oD',v=>v+'%',v=>{o.detect=v/100;re()});$('#oS').onclick=e=>{o.seg=!o.seg;e.currentTarget.classList.toggle('on',o.seg);re()};$('#oG').onclick=play;$('#oN').onclick=()=>{seed=1+Math.floor(Math.random()*9999);sim();play()};
  sim();draw();
}

/* ================================================================== 8. night shift: base rates */
function soc(st,ctl){
  let th=2,ev=1e5,bad=5,cap=40;const N=(x)=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
  const pdf=(x,m)=>Math.exp(-(x-m)*(x-m)/2)/2.5066;
  function draw(){const tpr=1-N(th-4),fpr=1-N(th),a=C.alerts({events:ev,bad,tpr,fpr}),seen=Math.min(1,cap/Math.max(a.total,1e-9)),found=a.tp*seen;
    const P=g.plot({x:60,y:44,w:740,h:190,xr:[-4,8],yr:[0,.45],nx:6,ny:2,title:'How suspicious each event looks (shapes only: attacks are really far rarer)',xl:'suspicion score →'});
    const area=(m,c)=>g.poly([[P.sx(th),P.sy(0)],...U.range(60).map(i=>{const x=th+(8-th)*i/59;return [P.sx(x),P.sy(pdf(x,m))]}),[P.sx(8),P.sy(0)]],c,.35);
    let o=P.svg+area(0,'yellow')+area(4,'red')+P.fn(x=>pdf(x,0),'green',{w:2.6})+P.fn(x=>pdf(x,4),'red',{w:2.6})+g.L([[P.sx(th),P.y],[P.sx(th),P.y+P.h]],'ink',{w:2.4})+g.T(P.sx(0),P.y+16,'harmless',{a:'middle',c:'green',cls:'b'})+g.T(P.sx(4),P.y+16,'attacks',{a:'middle',c:'red',cls:'b'})+g.pill(P.sx(th),P.y+P.h-14,'alert above this','yellow');
    o+=g.table(60,290,[{t:'Tonight',w:260,a:'l'},{t:'',w:130}],[{c:['Attacks that raise an alert',`${a.tp.toFixed(1)} of ${bad}`]},{c:['False alarms',F.n(a.fp,a.fp<10?1:0)]},{c:['Chance an alert is real',F.p(a.prec,a.prec<.1?2:0)],b:1},{c:['Alerts one analyst can read',cap]}],{rh:27,head:false});
    o+=g.gauge(650,400,85,found/bad,'attacks really found tonight',found/bad>.6?'green':found/bad>.25?'yellow':'red',`${found.toFixed(1)} of ${bad}`);st.innerHTML=svg(o,460);
    const r=found/bad;$('#sv').innerHTML=r>.6?verdict(true,'Good balance','Few enough alerts to read, and most attacks are among them.'):a.total>cap?verdict(false,'Drowning in alerts',`${F.n(a.total)} alerts, time for ${cap}. The real ones are in there, unread.`):a.total>cap*.6?verdict(null,'Best of a hard night','With this many events, no single line catches most of them. This is why teams combine signals.'):verdict(null,'Too quiet','The analyst has free time, and attacks slip under the line.')}
  ctl.innerHTML=`<h3>${icon('alert',15)} Night shift</h3><p>Move the alert line. Too low and Dewi drowns, too high and attacks pass silently (lesson 8.1).</p>${slider('sT','Alert line',0,6,.1,th,'The score at which an alarm rings.',v=>v.toFixed(1))}${slider('sE','Events tonight',3,6,.5,5,'More events, same number of attacks.',v=>F.n(Math.round(Math.pow(10,v))))}${slider('sC','Alerts an analyst can read',10,200,10,cap,'')}<div id="sv"></div><p><b>Try:</b> find the best line for 100,000 events, then raise the events to 1,000,000 and find it again.</p>`;
  bind('sT',v=>v.toFixed(1),v=>{th=v;draw()});bind('sE',v=>F.n(Math.round(Math.pow(10,v))),v=>{ev=Math.pow(10,v);draw()});bind('sC',null,v=>{cap=v;draw()});draw();
}
})();
