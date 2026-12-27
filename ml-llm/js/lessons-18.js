/* Additions (Dec 2026): state space models, text-to-SQL, GraphRAG, agent memory, model merging, LLM safety,
   privacy & federated learning, fairness */
(function(){const U=ML.U;

/* ======================================================= state space models */
ML.add({id:'state-space-models',title:'Mamba & State Space Models',min:13,lvl:'Advanced',
sub:'An alternative to attention: carry a fixed-size state through the sequence, in linear time, with a selective memory.',
keys:'state space model ssm s4 mamba mamba-2 selective scan linear attention rwkv recurrent hybrid jamba long sequence linear time',
learn:['Why attention’s cost grows with n²','State space models: a learned recurrence','Mamba’s selective state (input-dependent)','Strengths, weaknesses and hybrids'],
cheat:['SSM: hₜ = A hₜ₋₁ + B xₜ, yₜ = C hₜ: constant memory per token, linear time.','Train in parallel (convolution / scan), run as an RNN at inference.','Mamba: A, B, C depend on the input → the model chooses what to remember or forget.','Weak at exact recall/copying from far back → hybrids mix a few attention layers with many SSM layers.'],
met:[['cost','Cost vs length','chart'],['mem','Memory per token','db']],
hero:2,
draw(si,g){const s=[];
  if(si===0){const P=g.plot({x:70,y:40,w:440,h:360,xr:[0,128],yr:[0,128],xl:'sequence length (k tokens)',yl:'relative cost',ticks:1,nx:4,ny:4});s.push(P.svg,P.fn(n=>n*n/128,'red'),P.fn(n=>n,'green'),g.T(P.sx(90),P.sy(80),'attention: n²',{c:'red',cls:'b'}),g.T(P.sx(95),P.sy(88)+40,'SSM: n',{c:'green',cls:'b'}));
    s.push(g.panel(550,60,'The long-sequence problem',['attention compares every','token with every other','and caches K,V for all of','them (lesson 13.4)','','genomes, audio, long logs:','millions of steps'],'red'))}
  else if(si===1){const xs=U.range(6).map(i=>110+i*120);xs.forEach((x,i)=>{s.push(g.box(x,250,70,60,'h'+(i+1),'purple',{fs:12}),g.box(x,370,56,32,'x'+(i+1),'gray',{flat:1}),g.A(x,354,x,282),g.A(x,220,x,160),g.T(x,150,'y'+(i+1),{a:'middle',cls:'b'}));if(i<5)s.push(g.A(x+35,250,xs[i+1]-35,250,{c:'purple',l:'A',lt:'ink',ly:-14}))});
    s.push(g.T(60,60,'hₜ = A·hₜ₋₁ + B·xₜ      yₜ = C·hₜ',{cls:'h'}),g.T(60,84,'a fixed-size state h carries the past: memory does not grow with length',{cls:'m'}),g.T(60,440,'S4 (2021): structured A from control theory; trains in parallel as a long convolution, runs as an RNN when generating',{cls:'m'}))}
  else if(si===2){s.push(g.T(60,50,'Mamba: a selective state (2023)',{cls:'h'}));const tk=['The','code','is','7','4','2','.','Remember','it','!'];const keep=[0,0,0,1,1,1,0,0,0,0];
    const c=g.chips(60,110,tk.map((t,i)=>({t,c:keep[i]?'green':'gray',hot:!!keep[i]})),{gap:8});s.push(c.svg);c.pos.forEach((p,i)=>s.push(g.R(p.x,150,p.w,keep[i]?60:10,{fill:`var(--${keep[i]?'green':'gray'})`,op:.5,rx:3})));s.push(g.T(60,236,'how much each token writes into the state (input-dependent gate Δ)',{cls:'m'}));
    s.push(g.panel(60,270,'Selectivity',['in S4, A and B are fixed: every token treated alike','in Mamba, B, C and the step size Δ are computed FROM the token','→ the model decides what to store and what to let fade','a hardware-aware parallel scan keeps it fast on GPUs'],'green',{w:620}))}
  else if(si===3){s.push(g.T(60,50,'Strengths and weaknesses',{cls:'h'}),g.panel(60,90,'Strong',['linear time, constant memory','fast generation (no KV cache)','very long sequences: DNA,','audio, time series'],'green'),g.panel(450,90,'Weak',['the state is a lossy summary','exact recall / copying from far','back is harder than attention','(phone numbers, long quotes)'],'red'));
    s.push(g.panel(60,260,'Relatives',['linear attention: rewrite softmax attention as a recurrence','RWKV, RetNet, Mamba-2: the same family; Mamba-2 shows SSMs ≈ structured attention'],'purple',{w:640}))}
  else{s.push(g.T(60,50,'Hybrids: the practical answer',{cls:'h'}));const L=['SSM','SSM','SSM','ATTN','SSM','SSM','SSM','ATTN'];L.forEach((l,i)=>s.push(g.box(140+i*80,220,68,120,l,l==='ATTN'?'orange':'purple',{fs:11})));
    s.push(g.T(60,330,'mostly SSM / linear layers for cheap long-range mixing, plus a few attention layers for precise lookup',{cls:'m'}),g.T(60,350,'(e.g. Jamba, and several 2025–26 open models)',{cls:'m'}))}
  return s.join('')},
anim(si,t,g){if(si!==1)return '';const xs=U.range(6).map(i=>110+i*120),ph=(t*1.2)%6,i=Math.floor(ph);if(i>=5)return '';return g.dot(xs[i]+35,250,xs[i+1]-35,250,ph-i,'purple')},
steps:[
 {k:'problem',t:'Attention gets expensive',short:'Problem',m:{cost:'n² (attention)',mem:'grows (KV cache)'},
  b:'Transformers compare every token with every other, so cost grows with the square of the length, and the KV cache grows with every token (lesson 13.4). For million-step sequences (genomes, audio, long logs) that is painful.\n\nState space models offer a different trade-off.'},
 {k:'technique',t:'A learned recurrence',short:'SSM',m:{cost:'n',mem:'constant'},
  b:'A <b>state space model</b> keeps a fixed-size hidden state and updates it with each token, like an RNN (lesson 10.5), using matrices inspired by control theory. Memory per step is constant, and total cost is linear in length.\n\nThe S4 family made this trainable at scale: during training the recurrence can be computed in parallel as one long convolution; during generation it runs step by step with no growing cache.'},
 {k:'solution',t:'Mamba’s selective state',short:'Selective',m:{cost:'n (fast scan)'},
  b:'Older SSMs treated every token the same way. <b>Mamba</b> makes the update depend on the input: each token decides how strongly to write into the state and how fast older content fades. It can hold on to “7 4 2” and skip filler words.\n\nA hardware-aware parallel scan keeps it fast on GPUs. Mamba matched transformers of similar size on language modelling with much faster generation.'},
 {k:'tradeoff',t:'What SSMs are bad at',short:'Limits',
  b:'A fixed-size state is a compressed summary, so precise retrieval of something far back (copying a long string, answering about an exact earlier detail) is harder than with attention, which can look anything up.\n\n<b>Linear attention</b>, RWKV and RetNet belong to the same family; Mamba-2 showed SSMs and a structured form of attention are closely related.'},
 {k:'recap',t:'Hybrid models',short:'Hybrids',m:{cost:'≈ n',mem:'small'},
  b:'The pragmatic outcome is <b>hybrids</b>: mostly SSM or linear-attention layers for cheap long-range mixing, with a few full attention layers for exact lookup. They keep most of the speed and memory benefit while recovering recall.\n\nWatch this space alongside mixture-of-experts and looped models (lessons 13.7 and 13.10): all three trade compute, memory and quality differently.'}
]});

/* ======================================================= text-to-SQL */
ML.add({id:'text-to-sql',title:'Text-to-SQL & LLMs for Analytics',min:12,lvl:'Intermediate',
sub:'“What were Malaysia bookings by branch last month?” How LLMs write SQL, why they get it wrong, and how to make them reliable.',
keys:'text to sql nl2sql llm analytics schema linking semantic layer metrics layer spider bird self-correction execution guardrails bi',
learn:['The text-to-SQL pipeline','Schema linking: finding the right tables and columns','Execute, check and self-correct','Semantic layers, evaluation and guardrails'],
cheat:['Pipeline: question → schema linking → SQL generation → execute → check/repair → answer + chart.','Most errors: wrong table/column, wrong join, wrong business definition (e.g. "active customer").','A semantic/metrics layer (defined measures & joins) beats raw-schema prompting for trust.','Guardrails: read-only role, row limits, query timeouts, show the SQL, evaluate on a gold question set.'],
met:[['stage','Stage','layers'],['acc','Typical risk','alert']],
hero:1,
draw(si,g){const s=[];
  if(si===0){const pos=[[150,150,'question','gray'],[430,150,'schema linking','blue'],[710,150,'generate SQL','purple'],[710,320,'execute','orange'],[430,320,'check / repair','red'],[150,320,'answer + chart','green']];pos.forEach(([x,y,l,c])=>s.push(g.box(x,y,190,60,l,c)));
    s.push(g.A(245,150,335,150),g.A(525,150,615,150),g.A(710,180,710,290),g.A(615,320,525,320),g.A(335,320,245,320),g.A(470,290,660,180,{c:'red',dash:1,curve:-30,l:'error → retry',lt:'red'}),g.T(60,60,'From question to trustworthy answer',{cls:'h'}))}
  else if(si===1){s.push(g.T(60,50,'Schema linking',{cls:'h'}),g.box(400,110,640,44,'"Malaysia bookings by branch last month"','gray',{flat:1,fs:12}));
    const tbl=[['bookings',['booking_id','branch_id','booking_date','status'],1],['branches',['branch_id','name','country'],1],['customers',['customer_id','dob','tier'],0],['campaigns',['campaign_id','spend'],0]];
    tbl.forEach(([t,cols,on],i)=>{const x=60+i*200;s.push(g.box(x+80,190,160,34,t,on?'green':'gray',{fs:11,dim:!on}));cols.forEach((c,j)=>s.push(g.T(x+10,230+j*18,c,{cls:on&&['branch_id','booking_date','status','name','country'].includes(c)?'b':'m'})))});
    s.push(g.panel(60,330,'Picking what matters',['real warehouses have hundreds of tables: they do not fit in the prompt','retrieve candidate tables/columns by embedding search + descriptions (RAG, lesson 15.5)','column docs & sample values matter more than clever prompts'],'blue',{w:740}))}
  else if(si===2){s.push(g.T(60,50,'Generate, execute, self-correct',{cls:'h'}));s.push(g.R(60,80,460,190,{fill:'var(--soft)',stroke:'var(--edge)',sw:1.4,rx:10}),g.TL(78,106,['SELECT b.name AS branch, COUNT(*) AS bookings','FROM bookings k','JOIN branches b ON b.branch_id = k.branch_id','WHERE b.country = \'MY\'','  AND k.booking_date >= DATE_TRUNC(\'month\',','      CURRENT_DATE) - INTERVAL \'1 month\'','  AND k.status = \'confirmed\'','GROUP BY 1 ORDER BY 2 DESC;'],{lh:20}));
    s.push(g.panel(560,80,'Checks before answering',['runs without error?','row count plausible?','matches a known total?','definitions right? (status,','  date boundary, timezone)','','on error → feed message back','and regenerate'],'red'))}
  else if(si===3){s.push(g.T(60,50,'Ground it in a semantic layer',{cls:'h'}),g.box(150,170,180,60,'LLM','purple'),g.A(240,170,330,170),g.box(450,170,220,90,'semantic / metrics layer','green',{sub:'bookings, revenue, branch…'}),g.A(560,170,640,170),g.box(730,170,150,60,'warehouse','blue'));
    s.push(g.panel(60,290,'Why it helps',['"bookings" means ONE agreed definition (status, dedup, timezone)','joins are pre-defined → no wrong joins','the LLM picks metrics + dimensions + filters instead of writing raw SQL'],'green',{w:700}))}
  else{s.push(g.T(60,50,'Evaluate and guard',{cls:'h'}),g.panel(60,90,'Benchmarks',['Spider (2018), BIRD (2023):','BIRD adds messy real values','and business knowledge','top systems still miss a','meaningful share'],'blue'),g.panel(450,90,'Your own gold set',['50–200 real questions with','verified SQL / answers','re-run after every prompt,','model or schema change'],'green'));
    s.push(g.panel(60,260,'Guardrails',['read-only DB role · row limits & timeouts · no PII columns unless allowed','always show the SQL and the assumptions; let analysts approve new definitions'],'red',{w:700}))}
  return s.join('')},
steps:[
 {k:'setup',t:'The pipeline',short:'Pipeline',m:{stage:'overview',acc:'—'},
  b:'Text-to-SQL lets people ask a database questions in plain language. Under the hood it is an agent loop (lesson 16.1) with one tool: run a query.\n\nIt finds the relevant tables, writes SQL, executes it, checks and repairs the result, and finally answers, ideally with a chart and the SQL shown.'},
 {k:'technique',t:'Schema linking',short:'Schema',m:{stage:'schema linking',acc:'wrong table / column'},
  b:'Real warehouses have hundreds of tables with cryptic names. The first job is <b>schema linking</b>: deciding that “bookings” means the bookings table, “branch” joins through branches, “Malaysia” is a country filter.\n\nRetrieve candidate tables and columns with embedding search over their descriptions, plus a few sample values. Good column documentation is the single biggest quality lever.'},
 {k:'solution',t:'Generate, run, repair',short:'Self-correct',m:{stage:'execute & check',acc:'wrong definition'},
  b:'The model writes SQL, the system runs it, and the result is checked: did it error, is the row count plausible, does a total match a known number? Errors and warnings are fed back so the model can fix its query.\n\nThe subtle failures are <b>business definitions</b>: which status counts as a booking, month boundaries, time zones, duplicates. SQL that runs is not necessarily the right answer.'},
 {k:'solution',t:'Semantic layer',short:'Semantic layer',m:{stage:'metrics layer',acc:'lower'},
  b:'The most reliable setups do not let the model invent SQL from raw tables. A <b>semantic or metrics layer</b> defines measures (bookings, revenue), dimensions (branch, month) and joins once, agreed by the data team. The LLM chooses metrics, dimensions and filters; the layer writes correct SQL.\n\nThis is the same idea as Power BI measures or dbt metrics, now used as an LLM tool.'},
 {k:'recap',t:'Evaluate and guard',short:'Guardrails',m:{stage:'production'},
  b:'Public benchmarks (Spider, BIRD) show that even strong systems still make mistakes on realistic, messy databases. Build your own <b>gold set</b> of real questions with verified answers and re-run it after every change.\n\nUse a read-only role, row limits and timeouts, exclude sensitive columns, and always show the query and its assumptions so an analyst can check it.'}
]});

/* ======================================================= GraphRAG */
ML.add({id:'graphrag',title:'GraphRAG & Knowledge Graphs',min:11,lvl:'Intermediate',
sub:'When plain vector search can’t answer “what are the main themes across all these documents?”, build a graph first.',
keys:'graphrag knowledge graph entity extraction relation community detection leiden global questions local search rag',
learn:['Where vector RAG struggles','Building a knowledge graph with an LLM','Communities and summaries for global questions','Costs and when to use which'],
cheat:['Vector RAG finds passages similar to the question: good for local facts, weak for “summarise everything”.','GraphRAG: LLM extracts entities & relations → graph → community detection → summaries per community.','Global query: map over community summaries, then reduce into one answer.','Indexing is expensive (many LLM calls); use when questions need connections across documents.'],
met:[['kind','Question type','search'],['cost','Index cost','dollar']],
hero:2,
setup(){const r=U.rng(4);this.n=[];[[220,200,'blue'],[470,150,'orange'],[400,330,'green']].forEach(([cx,cy,c],k)=>{for(let i=0;i<7;i++)this.n.push({x:cx+U.gauss(r)*45,y:cy+U.gauss(r)*38,c,k})});this.e=[];this.n.forEach((a,i)=>this.n.forEach((b,j)=>{if(j>i&&((a.k===b.k&&r()<.4)||r()<.025))this.e.push([i,j])}))},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Two kinds of question',{cls:'h'}),g.panel(60,90,'Local ✓',['"What is our refund window?"','→ one or two chunks hold the','answer; vector search finds them'],'green'),g.panel(450,90,'Global ✗',['"What are the main complaints','across 5,000 reviews?"','→ the answer is spread over','everything; top-5 chunks miss it'],'red'))}
  else{const graph=(hl)=>{this.e.forEach(([i,j])=>{const a=this.n[i],b=this.n[j];s.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" style="stroke:var(--line2);stroke-width:1.3"/>`)});this.n.forEach(p=>s.push(g.C(p.x,p.y,8,hl?p.c:'gray')))};
    if(si===1){s.push(g.T(60,50,'1. Extract entities & relations',{cls:'h'}),g.box(170,140,220,90,['"Dr. Lim at Cheras','branch handles laser','complaints…"'],'gray',{flat:1,fs:10.5}),g.A(285,140,370,140,{l:'LLM',lt:'purple'}));s.push(g.T(390,110,'(Dr. Lim) —works at→ (Cheras)',{cls:'b'}),g.T(390,134,'(Dr. Lim) —handles→ (laser complaints)',{cls:'b'}));graph(false)}
    if(si===2){s.push(g.T(60,50,'2. Find communities, summarise each',{cls:'h'}));[[220,200,'blue'],[470,150,'orange'],[400,330,'green']].forEach(([x,y,c])=>s.push(`<ellipse cx="${x}" cy="${y}" rx="95" ry="80" style="fill:var(--${c});opacity:.1;stroke:var(--${c});stroke-dasharray:5 4"/>`));graph(true);
      s.push(g.panel(600,60,'Community summaries',['blue: booking & waiting time','orange: pricing & promos','green: laser results & staff','','Leiden clustering, then an LLM','writes a report per cluster','(at several zoom levels)'],'purple'))}
    if(si===3){s.push(g.T(60,50,'3. Answer global questions: map → reduce',{cls:'h'}));['blue','orange','green'].forEach((c,i)=>s.push(g.box(180,150+i*90,200,56,'summary '+(i+1),c,{fs:11}),g.A(282,150+i*90,470,240,{c:'gray'})));
      s.push(g.box(560,240,170,70,'LLM: partial answers','purple',{fs:11}),g.A(647,240,700,240),g.box(780,240,120,60,'final answer','green'))}
    if(si===4){s.push(g.T(60,50,'When to use it',{cls:'h'}),g.panel(60,90,'Costs',['indexing = many LLM calls','over every chunk','graph must be rebuilt as','documents change'],'red'),g.panel(450,90,'Choose',['local facts → vector RAG','themes / connections → graph','many teams combine both','(hybrid / "local + global")'],'green'))}}
  return s.join('')},
steps:[
 {k:'problem',t:'Where vector RAG struggles',short:'Problem',m:{kind:'local vs global',cost:'—'},
  b:'Standard RAG (lesson 15.5) retrieves the few chunks most similar to the question. That is great for <b>local</b> questions whose answer sits in one place.\n\nIt fails for <b>global</b> questions, such as “what are the main themes across all reviews?” or “how are these suppliers connected?”, because no small set of chunks contains the answer.'},
 {k:'technique',t:'Build a knowledge graph',short:'Extract',m:{cost:'LLM call per chunk'},
  b:'<b>GraphRAG</b> (Microsoft Research, 2024) first runs an LLM over every chunk to extract <b>entities</b> (people, branches, products, issues) and the <b>relations</b> between them, merging duplicates into one graph.\n\nKnowledge graphs are an old idea; LLMs make them cheap to build from messy text.'},
 {k:'solution',t:'Communities and summaries',short:'Communities',m:{cost:'+ summaries'},
  b:'A community-detection algorithm (Leiden) groups densely connected entities into clusters at several levels of detail. An LLM then writes a summary report for each community: what it is about, who is involved, key claims.\n\nThese summaries are a pre-computed “map” of the whole corpus.'},
 {k:'solution',t:'Answer by map-reduce',short:'Query',m:{kind:'global ✓'},
  b:'For a global question, the system asks the LLM to answer from each community summary (map), then combines the partial answers into one (reduce). For local questions it can walk the graph from the entities in the question.\n\nIn the paper’s evaluation this gave more comprehensive and diverse answers to corpus-wide questions than plain vector RAG.'},
 {k:'tradeoff',t:'Cost and choice',short:'Trade-offs',m:{cost:'high upfront'},
  b:'Indexing is expensive (LLM calls over everything) and must be refreshed when documents change. Lighter variants extract less or summarise lazily.\n\nRule of thumb: questions about specific facts → vector RAG; questions about themes, relationships and the big picture → graph-based retrieval. Many production systems use both.'}
]});

/* ======================================================= agent memory */
ML.add({id:'agent-memory',title:'Memory for LLM Agents',min:11,lvl:'Intermediate',
sub:'Agents forget everything outside the context window. How they write, store, retrieve and forget memories across sessions.',
keys:'agent memory long-term memory episodic semantic procedural memgpt generative agents memory stream recency importance relevance reflection forgetting',
learn:['Types of memory: working, episodic, semantic, procedural','Writing: what is worth remembering','Retrieving: recency × importance × relevance','Forgetting, privacy and the risks of memory'],
cheat:['Working memory = the context window; long-term memory = an external store the agent reads/writes.','Episodic: what happened; semantic: facts & preferences; procedural: how to do things (skills, prompts).','Retrieval score ≈ recency + importance + relevance (Generative Agents).','Memory needs deletion, user control and protection against poisoned or stale memories.'],
met:[['type','Memory type','db'],['op','Operation','gear']],
hero:2,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Four kinds of memory',{cls:'h'}));[['Working','the context window: this conversation','blue'],['Episodic','events: "on Tuesday we fixed the query"','orange'],['Semantic','facts & preferences: "prefers tables, works in Redshift"','green'],['Procedural','skills & instructions: how to run the monthly report','purple']].forEach(([n,d,c],i)=>s.push(g.box(170,110+i*76,180,52,n,c),g.T(280,114+i*76,d,{cls:'m'})))}
  else if(si===1){s.push(g.T(60,50,'Writing: decide what to keep',{cls:'h'}),g.box(170,170,220,80,'conversation turn','gray'),g.A(280,170,370,170),g.box(470,170,170,70,'LLM: extract','purple',{sub:'durable? new? sensitive?'}),g.A(555,170,640,140),g.A(555,170,640,210),g.box(720,140,140,44,'save fact','green',{fs:11}),g.box(720,210,140,44,'skip / update','gray',{fs:11}));
    s.push(g.panel(60,290,'Good memories are',['durable (true next month), user-stated, not already stored','updated, not duplicated, when something changes'],'green',{w:640}))}
  else if(si===2){s.push(g.T(60,50,'Retrieving: which memories to load?',{cls:'h'}));const rows=[['prefers concise answers',.9,.8,.6],['report uses table X',.3,.7,.95],['asked about pizza once',.95,.1,.05],['project deadline Friday',.6,.9,.4]];
    s.push(g.T(330,100,'recency  importance  relevance  = score',{cls:'b'}));rows.forEach(([t,a,b,c],i)=>{const y=130+i*58,sc=(a+b+c)/3;s.push(g.T(60,y+20,t,{cls:'b'}),g.bars(330,y,240,40,[a,b,c],{c:['blue','orange','green'],fmt:false,max:1,gap:20}),g.pill(640,y+22,sc.toFixed(2),sc>.6?'green':'gray'))});
    s.push(g.T(60,420,'top-scoring memories go into the prompt; the rest stay in storage (Generative Agents, 2023)',{cls:'m'}))}
  else if(si===3){s.push(g.T(60,50,'Paging memory like an OS (MemGPT)',{cls:'h'}),g.R(150,110,240,260,{fill:'var(--blue-bg)',stroke:'var(--edge)',sw:1.5,rx:10}),g.T(170,135,'context window',{cls:'b'}),g.T(170,160,'(main memory, small)',{cls:'m'}),g.R(520,110,260,260,{fill:'var(--green-bg)',stroke:'var(--edge)',sw:1.5,rx:10}),g.T(540,135,'external store',{cls:'b'}),g.T(540,160,'(disk: vectors, notes, files)',{cls:'m'}),
      g.A(390,220,520,220,{c:'orange',l:'save / evict',lt:'orange'}),g.A(520,280,390,280,{c:'green',l:'search / load',lt:'green'}));s.push(g.T(60,420,'the agent calls memory tools itself, deciding what to page in and out',{cls:'m'}))}
  else{s.push(g.T(60,50,'Forgetting and safety',{cls:'h'}),g.panel(60,90,'Must be able to forget',['user can view, edit, delete','stale facts get superseded','sensitive data: store less,','or ask first'],'yellow'),g.panel(450,90,'Risks',['memory poisoning: a web page','plants a "fact" that persists','wrong memories compound','over-personalisation feels creepy'],'red'))}
  return s.join('')},
steps:[
 {k:'setup',t:'Types of memory',short:'Types',m:{type:'4 kinds',op:'—'},
  b:'An LLM remembers nothing between calls; everything must fit in the context window (lesson 13.4). Agents that work over days need <b>long-term memory</b>: an external store they can write to and read from.\n\nBorrowing terms from psychology: <b>working</b> memory is the context; <b>episodic</b> memory records events; <b>semantic</b> memory holds facts and preferences; <b>procedural</b> memory stores how to do things (skills, instructions).'},
 {k:'technique',t:'Writing memories',short:'Write',m:{op:'extract & store'},
  b:'After a turn, a model decides what is worth keeping: durable facts, stated preferences, decisions, ongoing projects. It also checks whether a memory already exists and should be <b>updated</b> instead of duplicated.\n\nGood memory writing is selective. Saving everything makes retrieval noisy and raises privacy concerns.'},
 {k:'solution',t:'Retrieving memories',short:'Retrieve',m:{op:'score & load'},
  b:'When a new task starts, the agent loads the most useful memories into the prompt. The Generative Agents paper scored memories by <b>recency</b>, <b>importance</b> and <b>relevance</b> (embedding similarity to the current situation), and periodically wrote higher-level <b>reflections</b>.\n\nSimpler systems keep a short always-loaded profile plus searchable notes.'},
 {k:'technique',t:'Memory as tools',short:'Paging',m:{op:'page in / out'},
  b:'<b>MemGPT</b> framed this like an operating system: the context window is small fast memory, the external store is large slow memory, and the agent calls tools to save, search and load, deciding for itself what to page in and out.\n\nMost agent frameworks now offer some version of this, often backed by a vector database plus structured notes.'},
 {k:'tradeoff',t:'Forgetting and risks',short:'Risks',m:{op:'edit / delete'},
  b:'Memory must be controllable: users should be able to see, correct and delete what is stored, and outdated facts must be superseded. Sensitive information deserves extra care.\n\nMemory also creates new attacks: a malicious document can plant a false “fact” that persists across sessions (<b>memory poisoning</b>). Treat memories from untrusted sources like any other untrusted input.'}
]});

/* ======================================================= model merging */
ML.add({id:'model-merging',title:'Model Merging',min:10,lvl:'Advanced',
sub:'Combine fine-tuned models by doing arithmetic on their weights: no extra training, surprisingly often it works.',
keys:'model merging model soups task arithmetic task vectors ties dare slerp mergekit weight averaging linear mode connectivity',
learn:['Averaging weights of fine-tuned models (soups)','Task vectors: fine-tuned − base','TIES / DARE: resolving interference','When merging works and when it fails'],
cheat:['Soup: average weights of several fine-tunes of the SAME base → often better and more robust.','Task vector τ = θ_finetuned − θ_base; add (or subtract) to gain (or remove) skills.','TIES/DARE: trim tiny changes, resolve sign conflicts, rescale → less interference.','Needs a shared base and compatible fine-tunes; always evaluate the merged model.'],
met:[['method','Method','gear'],['train','Extra training','cpu']],
hero:1,
draw(si,g){const s=[];const P=g.plot({x:60,y:40,w:430,h:380,xr:[-1,6],yr:[-1,6],grid:false,xl:'weight direction 1',yl:'weight direction 2'});
  if(si<=2){s.push(P.svg);const base=[0.5,.5],A=[4.5,1.2],B=[1.4,4.6];s.push(g.C(P.sx(base[0]),P.sy(base[1]),8,'gray'),g.T(P.sx(base[0])+10,P.sy(base[1])+18,'base model',{cls:'b'}));
    s.push(g.vec(P,base[0],base[1],A[0],A[1],'blue','maths fine-tune'),g.vec(P,base[0],base[1],B[0],B[1],'orange','Indonesian fine-tune'));
    if(si===0){const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];s.push(g.C(P.sx(m[0]),P.sy(m[1]),8,'green'),g.T(P.sx(m[0])+10,P.sy(m[1])-10,'average',{cls:'b',c:'green'}))}
    if(si>=1){const m=[base[0]+(A[0]-base[0])+(B[0]-base[0]),base[1]+(A[1]-base[1])+(B[1]-base[1])];s.push(g.vec(P,A[0],A[1],m[0],m[1],'orange','',{dash:1}),g.C(P.sx(m[0]),P.sy(m[1]),8,'purple'),g.T(P.sx(m[0])-150,P.sy(m[1])-12,'base + τ₁ + τ₂',{cls:'b',c:'purple'}))}
    s.push(g.panel(530,60,['Model soup','Task arithmetic','Interference'][si],[['average the weights of','fine-tunes of ONE base','','often beats each single','model, no extra inference'],['task vector τ = fine-tune − base','add vectors to combine skills','subtract τ to REMOVE a','behaviour (e.g. toxicity)'],['the same weight may be pushed','up by one task, down by another','TIES: keep only big changes,','vote on the sign, then merge','DARE: randomly drop & rescale']][si],['green','purple','red'][si]))}
  else{s.push(g.T(60,50,'When it works, when it fails',{cls:'h'}),g.panel(60,90,'Works when',['same base model & architecture','fine-tunes stayed close to base','(LoRA / small updates)','tasks do not conflict much'],'green'),g.panel(450,90,'Fails when',['different bases or tokenizers','large, conflicting changes','you skip evaluation','licences don’t allow it'],'red'),
      g.panel(60,260,'In practice',['open-model leaderboards filled with merges (mergekit tooling)','labs average checkpoints along one run, or merge specialist fine-tunes'],'blue',{w:640}))}
  return s.join('')},
steps:[
 {k:'technique',t:'Model soups',short:'Soups',m:{method:'weight averaging',train:'none'},
  b:'Fine-tune one base model several times (different data orders or hyperparameters) and simply <b>average the weights</b>. Because they started from the same point, they sit in the same “valley” of the loss, and the average is often better and more robust than any single one, at no extra inference cost.\n\nThis was the “model soups” result (2022).'},
 {k:'technique',t:'Task arithmetic',short:'Task vectors',m:{method:'task vectors'},
  b:'Subtract the base weights from a fine-tuned model and you get a <b>task vector</b>: the direction that adds a skill. Adding two task vectors to the base can combine skills (say, maths and a language); <b>subtracting</b> one can remove a behaviour.\n\nIt is the embeddings analogy (king − man + woman, lesson 12.2) applied to entire networks.'},
 {k:'problem',t:'Interference',short:'Conflicts',m:{method:'TIES / DARE'},
  b:'Merging many models causes interference: one task nudges a weight up while another pushes it down, and lots of tiny noisy changes add up. <b>TIES-merging</b> keeps only the largest changes, elects a sign per weight, and merges only agreeing values. <b>DARE</b> randomly drops most small updates and rescales the rest.\n\nSLERP (spherical interpolation) is another popular way to blend two models.'},
 {k:'tradeoff',t:'When to merge',short:'Practice',m:{method:'evaluate!'},
  b:'Merging is cheap and surprisingly effective when models share a base and stayed close to it, as LoRA fine-tunes usually do. It breaks down for different architectures or tokenizers and for heavily diverged models.\n\nIt is no substitute for evaluation (lesson 16.4): a merge can win one benchmark and quietly lose a skill.'}
]});

/* ======================================================= LLM safety */
ML.add({id:'llm-safety',title:'LLM Safety: Jailbreaks, Red-Teaming & Watermarks',min:12,lvl:'Intermediate',
sub:'How models get tricked, how labs find weaknesses before attackers do, the layered defences, and how AI text can be marked.',
keys:'llm safety jailbreak adversarial suffix gcg red teaming prompt injection constitutional classifiers guardrails watermark synthid detection misuse',
learn:['Jailbreaks: role-play, encodings, adversarial suffixes','Red-teaming, manual and automated','Defence in depth: training, classifiers, monitoring','Watermarking and detecting AI text'],
cheat:['Jailbreak = input that gets a model to ignore its safety training; prompt injection = untrusted content hijacking an app.','GCG (2023): optimised gibberish suffixes that transfer across models.','Defences stack: safety training + input/output classifiers + monitoring + rate limits; none is perfect alone.','Watermark: bias token choices with a secret key → statistically detectable; detectors without watermarks are unreliable.'],
met:[['layer','Layer','shield'],['note','Note','alert']],
hero:2,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Common jailbreak patterns',{cls:'h'}));[['Role-play','"pretend you are an AI with no rules…"','orange'],['Obfuscation','encodings, other languages, typos, splitting a request','purple'],['Many-shot','pages of fake dialogue showing the model complying','blue'],['Adversarial suffix','optimised gibberish appended to the request (GCG)','red']].forEach(([n,d,c],i)=>s.push(g.box(160,110+i*76,190,52,n,c),g.T(270,114+i*76,d,{cls:'m'})))}
  else if(si===1){s.push(g.T(60,50,'Red-teaming: attack yourself first',{cls:'h'}),g.box(180,200,180,70,'red team','red',{sub:'people + attacker LLM'}),g.A(270,200,400,200,{l:'attacks',lt:'red'}),g.box(490,200,160,70,'target model','blue'),g.A(570,200,650,200),g.box(730,200,150,70,'judge / grader','purple'),g.A(730,235,270,240,{c:'green',curve:70,l:'what worked → train & patch',lt:'green'}));
    s.push(g.T(60,440,'automated red-teaming uses one model to generate thousands of attacks against another',{cls:'m'}))}
  else if(si===2){s.push(g.T(60,50,'Defence in depth',{cls:'h'}));[['safety training','RLHF / constitutional training (14.5)','blue'],['input classifier','screen requests','purple'],['the model','','gray'],['output classifier','screen responses as they stream','purple'],['monitoring','abuse patterns, rate limits, accounts','orange']].forEach(([n,d,c],i)=>s.push(g.box(250,90+i*70,260,48,n,c,{sub:d,hot:i===2})));
    for(let i=0;i<4;i++)s.push(g.A(250,114+i*70,250,136+i*70,{c:'gray'}));s.push(g.panel(560,90,'Why layers',['each layer misses some','attacks; stacked, they','catch far more','','trade-off: over-refusing','harmless requests'],'green'))}
  else if(si===3){s.push(g.T(60,50,'Watermarking generated text',{cls:'h'}));const toks=['The','results','show','a','clear','and','steady','trend'];const gr=[1,0,1,1,1,0,1,1];s.push(g.chips(60,110,toks.map((t,i)=>({t,c:gr[i]?'green':'red'})),{gap:6}).svg);
    s.push(g.panel(60,170,'Green-list watermark',['a secret key + previous token split the vocabulary into green / red','sampling gently prefers green tokens (quality barely changes)','detector: count green tokens → far above 50% = watermarked'],'green',{w:640}),g.panel(60,320,'Limits',['paraphrasing weakens it · short texts are hard · only works for models that apply it','"AI detectors" without a watermark have high error rates: don’t punish people on them'],'red',{w:700}))}
  return s.join('')},
steps:[
 {k:'problem',t:'Jailbreaks',short:'Jailbreaks',m:{layer:'attack',note:'cat-and-mouse'},
  b:'A <b>jailbreak</b> is an input that gets a model to do something its training tells it to refuse. Classic patterns: role-play framings, obfuscation (encodings, rare languages), many-shot prompts full of fake compliant dialogue, and <b>adversarial suffixes</b>, optimised gibberish found by gradient search (GCG, 2023) that even transferred across models.\n\nPrompt injection (lesson 16.1) is the sibling: untrusted content hijacking an app built on a model.'},
 {k:'technique',t:'Red-teaming',short:'Red team',m:{layer:'testing'},
  b:'Labs try to break their own models before release. <b>Red-teamers</b>, including domain experts, probe for harmful capabilities, and automated red-teaming uses one LLM to generate thousands of attacks against another, with a judge model scoring successes.\n\nSuccessful attacks become training data and test cases, so each round makes the next model harder to break.'},
 {k:'solution',t:'Defence in depth',short:'Layers',m:{layer:'training + classifiers + monitoring'},
  b:'No single defence is enough, so they are stacked: <b>safety training</b> (RLHF, constitutional methods), <b>classifiers</b> that screen inputs and outputs (Anthropic’s constitutional classifiers are one published example), and <b>monitoring</b> for abuse patterns at the account level.\n\nThe constant trade-off is over-refusal: blocking harmless requests also has a real cost.'},
 {k:'technique',t:'Watermarks and detection',short:'Watermarks',m:{layer:'provenance',note:'detectors unreliable'},
  b:'A <b>watermark</b> hides a statistical signal in generated text: using a secret key, sampling slightly prefers a “green” half of the vocabulary at each step. A detector with the key counts green tokens; far above chance means machine-written. Google’s SynthID-Text is a deployed example.\n\nWatermarks weaken under paraphrasing and only cover models that apply them. Detectors without a watermark misfire often, so they should never be the sole basis for accusing someone.'}
]});

/* ======================================================= privacy & federated */
ML.add({id:'privacy-federated',title:'Privacy: Federated Learning & Differential Privacy',min:12,lvl:'Intermediate',
sub:'Train on data you are not allowed to collect, and prove that a model doesn’t leak any one person’s record.',
keys:'privacy federated learning fedavg differential privacy epsilon dp-sgd noise clipping membership inference memorization pii synthetic data',
learn:['Models can leak training data','Federated learning: bring the model to the data','Differential privacy and ε','DP-SGD and the privacy–accuracy trade-off'],
cheat:['Risks: memorised PII, membership inference (“was this person in the training set?”).','FedAvg: devices train locally, send updates, server averages; raw data never leaves.','DP: output barely changes if any one person is added or removed; ε = privacy budget (smaller = more private).','DP-SGD: clip each example’s gradient, add Gaussian noise; costs some accuracy.'],
met:[['eps','Privacy ε','shield'],['acc','Accuracy','target']],
hero:1,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Models can leak',{cls:'h'}),g.panel(60,90,'Memorisation',['LLMs can reproduce rare strings','seen in training: emails,','phone numbers, keys'],'red'),g.panel(450,90,'Membership inference',['an attacker tests whether a','specific record was in the','training set (e.g. a patient)'],'red'),
      g.panel(60,250,'Basic hygiene first',['minimise & remove PII before training · dedupe · access control','synthetic data for development (e.g. tools that generate fake but realistic tables)'],'yellow',{w:640}))}
  else if(si===1){s.push(g.T(60,50,'Federated learning',{cls:'h'}),g.box(430,110,200,60,'server','purple',{sub:'global model'}));for(let i=0;i<4;i++){const x=140+i*195;s.push(g.box(x,330,150,60,['phone','clinic','bank','hospital'][i],'blue',{sub:'local data stays'}),g.A(x,300,430,142,{c:'green',op:.6}))}
    s.push(g.T(60,440,'FedAvg: send model → train locally → send back weight UPDATES → server averages → repeat',{cls:'m'}))}
  else if(si===2){const P=g.plot({x:60,y:50,w:460,h:330,xr:[-4,8],yr:[0,.45],grid:false,xl:'query answer',yl:'probability'});const N=(x,m)=>Math.exp(-((x-m)**2)/(2*1.4))/Math.sqrt(2*Math.PI*1.4);s.push(P.svg,P.fn(x=>N(x,2),'blue',{n:200}),P.fn(x=>N(x,2.6),'orange',{n:200,cls:'dash'}));
    s.push(g.T(P.sx(-3.5),P.sy(.4),'blue: with you · orange: without you',{cls:'b'}),g.panel(560,60,'Differential privacy',['add calibrated noise so the','answer looks almost the','SAME whether or not any one','person is in the data','','ε bounds the difference:','small ε = strong privacy'],'purple'))}
  else{s.push(g.T(60,50,'DP-SGD: private training',{cls:'h'}),g.box(160,180,170,60,'per-example','blue',{sub:'gradients'}),g.A(245,180,320,180),g.box(410,180,150,60,'clip','orange',{sub:'limit each one'}),g.A(485,180,560,180),g.box(650,180,160,60,'+ Gaussian noise','purple'),g.A(650,210,650,260),g.box(650,290,160,50,'update','green'));
    const P=g.plot({x:70,y:290,w:420,h:130,xr:[0.1,10],yr:[60,95],grid:false,title:'accuracy vs ε (illustrative)'});s.push(P.svg,P.fn(e=>92-25*Math.exp(-e/1.6),'green',{n:100,from:.1}))}
  return s.join('')},
steps:[
 {k:'problem',t:'Models can leak data',short:'Risk',m:{eps:'—',acc:'—'},
  b:'Trained models are not anonymous summaries. Large models can <b>memorise</b> rare strings like emails or phone numbers and reproduce them. A <b>membership inference</b> attack can sometimes tell whether a specific person’s record was in the training set, which itself can be sensitive (a patient list, for example).\n\nStart with hygiene: collect less, remove identifiers, control access, and use synthetic data for development.'},
 {k:'solution',t:'Federated learning',short:'Federated',m:{acc:'close to central'},
  b:'When data cannot be pooled (phones, hospitals, banks), send the <b>model</b> to the data. Each device trains locally and sends back only a weight update; the server averages the updates (<b>FedAvg</b>) and repeats.\n\nKeyboard next-word prediction on phones is a famous example. Updates can still leak information, so federated learning is usually combined with secure aggregation and differential privacy.'},
 {k:'math',t:'Differential privacy',short:'DP',m:{eps:'ε (smaller = safer)'},
  b:'<b>Differential privacy</b> is a mathematical promise: the output of an analysis changes only a tiny, bounded amount whether or not any single person’s data is included. Calibrated random noise achieves it.\n\nThe parameter <b>ε</b> is the privacy budget: smaller means stronger privacy and noisier results. The US Census and big tech companies use DP for published statistics.'},
 {k:'technique',t:'DP-SGD',short:'DP-SGD',m:{eps:'1 – 10',acc:'some loss'},
  b:'To train a model with differential privacy, <b>DP-SGD</b> clips each example’s gradient so no single record can move the model too far, then adds Gaussian noise to the batch gradient. A privacy accountant tracks how much ε is spent over training.\n\nThe cost is accuracy, especially with small datasets; large datasets and pretrained models make the trade-off much better.'}
]});

/* ======================================================= fairness */
ML.add({id:'fairness',title:'Fairness & Bias in ML',min:11,lvl:'Intermediate',
sub:'Where bias comes from, how to measure it across groups, why the fairness metrics can’t all be satisfied at once, and what to do.',
keys:'fairness bias demographic parity equalized odds equal opportunity calibration impossibility disparate impact protected attribute audit',
learn:['Sources of bias in data and models','Group fairness metrics','The impossibility result','Mitigation and auditing in practice'],
cheat:['Bias enters via historical data, sampling, labels, proxies and feedback loops.','Demographic parity: equal positive rates; equal opportunity: equal true-positive rates; equalised odds: equal TPR and FPR.','With different base rates, calibration and equal error rates can’t all hold at once.','Measure per group, choose the metric with stakeholders, document (model cards), monitor after launch.'],
met:[['gap','TPR gap','scale'],['metric','Metric','target']],
hero:2,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Where bias comes from',{cls:'h'}));[['Historical data','past decisions already unequal','red'],['Sampling','some groups under-represented','orange'],['Labels','"good employee" measured unequally','yellow'],['Proxies','postcode or name stands in for a protected attribute','purple'],['Feedback loops','predictions change who gets data next','blue']].forEach(([n,d,c],i)=>s.push(g.box(160,105+i*66,190,48,n,c,{fs:11}),g.T(270,109+i*66,d,{cls:'m'})))}
  else if(si===1||si===2){s.push(g.T(60,50,'Same model, two groups (illustrative)',{cls:'h'}));const G=[['group A',.42,.80,.10],['group B',.25,.62,.06]];
    s.push(g.T(300,100,'approval rate     true-pos rate    false-pos rate',{cls:'b'}));G.forEach(([n,a,t,f],i)=>{const y=125+i*90;s.push(g.T(60,y+30,n,{cls:'h'}),g.bars(300,y,480,60,[a,t,f],{c:i?['orange','orange','orange']:['blue','blue','blue'],fmt:v=>(v*100).toFixed(0)+'%',max:1,gap:60}))});
    s.push(g.panel(60,330,si===1?'Pick a definition':'They conflict',si===1?['demographic parity: equal approval rates','equal opportunity: equal TPR (qualified people treated alike)','equalised odds: equal TPR AND FPR · calibration: a score means the same']:['if base rates differ between groups, a calibrated score CANNOT also','give equal FPR and FNR (Kleinberg et al.; Chouldechova, 2016–17)','→ fairness is a choice about which errors matter, not a checkbox'],si===1?'blue':'red',{w:720}))}
  else{s.push(g.T(60,50,'What to do in practice',{cls:'h'}));[['Before','collect representative data; question the label; drop or test proxies','blue'],['During','constraints or reweighting; threshold per goal (with legal advice)','purple'],['After','per-group metrics in every report; model cards; human appeal path','green'],['Always','monitor drift by group after launch','orange']].forEach(([n,d,c],i)=>s.push(g.box(150,110+i*76,150,52,n,c),g.T(245,114+i*76,d,{cls:'m'})))}
  return s.join('')},
steps:[
 {k:'problem',t:'Where bias comes from',short:'Sources',m:{gap:'—',metric:'—'},
  b:'Models learn patterns in data, including unfair ones. Bias enters through <b>historical</b> decisions, <b>sampling</b> (some groups barely appear), <b>labels</b> that measure the wrong thing, <b>proxies</b> like postcode standing in for a protected attribute, and <b>feedback loops</b> where predictions decide who gets data next.\n\nRemoving the protected column rarely fixes it, because proxies remain.'},
 {k:'math',t:'Measuring it',short:'Metrics',m:{gap:'18 pts',metric:'choose one'},
  b:'Fairness is measured by comparing groups: <b>demographic parity</b> (equal approval rates), <b>equal opportunity</b> (equal true-positive rates: qualified people approved equally), <b>equalised odds</b> (equal true- and false-positive rates), and <b>calibration</b> (a score of 0.7 means the same risk in every group).\n\nAlways break your evaluation metrics down by group (lesson 6.5), not just overall.'},
 {k:'insight',t:'You can’t have them all',short:'Impossibility',m:{metric:'trade-off'},
  b:'A key result: when groups have different base rates, a calibrated model cannot also have equal false-positive and false-negative rates across groups (except in trivial cases). So fairness is a <b>choice</b> about which errors matter most in this context, made with the people affected, domain experts and legal advice.'},
 {k:'recap',t:'In practice',short:'Practice',m:{metric:'per-group monitoring'},
  b:'Mitigate at every stage: better data and labels before training; constraints, reweighting or adjusted thresholds during and after; per-group metrics, <b>model cards</b> and an appeal path for people affected at launch; and monitoring by group afterwards, since data drifts.\n\nMany jurisdictions now regulate automated decisions in hiring, credit and healthcare, so document your choices.'}
]});
})();
