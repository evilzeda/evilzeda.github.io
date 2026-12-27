/* LLM additions: mixture of experts, fast inference, reasoning models, evaluation, prompting & structured output, distillation & synthetic data, interpretability, vision-language & speech */
(function(){const U=ML.U,ST=ML.ST;const pct=(v,d=1)=>(v*100).toFixed(d)+'%';const rowsT=ST.rowsT;

/* ======================================================= 12.7 mixture of experts */
ML.add({id:'mixture-of-experts',title:'Mixture of Experts',min:12,lvl:'Advanced',lab:'moe',
sub:'Many feed-forward “experts”, a router that picks two per token: huge capacity, small compute per token.',
keys:'mixture of experts moe sparse model router gating top k load balancing expert capacity switch transformer mixtral deepseek active parameters',
learn:['Dense vs sparse feed-forward layers','The router and top-k gating','Total vs active parameters','Load balancing and capacity','Trade-offs: memory and communication'],
cheat:['MoE replaces the transformer’s feed-forward block with N experts + a router.','Each token goes to its top-k experts (k = 1 or 2); outputs mixed by router weights.','Total parameters ≫ active parameters per token (e.g. Mixtral 8×7B: ~47B total, ~13B active).','Auxiliary load-balancing loss stops the router from overusing a few experts.','All experts must sit in memory; experts are spread across GPUs (expert parallelism).'],
met:[['total','Total params','db'],['active','Active per token','bolt'],['note','Note','book']],
hero:1,
setup(){this.toks=['The','cat','sat','on','3.14','×','2','def','print','(',')','Paris'];const r=U.rng(4);this.W=this.toks.map((t,i)=>{const e=U.range(8).map(j=>U.gauss(r)+(i<4&&j<2?2:0)+(i>=4&&i<7&&(j===3||j===4)?2.2:0)+(i>=7&&i<11&&(j===5||j===6)?2.2:0)+(i===11&&j===7?2.5:0));return U.softmax(e)})},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Inside one transformer block (lesson 13.1)',{cls:'h'}),g.box(180,150,200,50,'attention','blue'),g.A(280,150,350,150),g.box(470,150,200,50,'feed-forward (MLP)','orange',{sub:'≈ 2/3 of the parameters'}));
    s.push(g.T(60,260,'Dense model: every token uses the whole feed-forward block.',{cls:'b'}),g.T(60,285,'To grow knowledge you grow this block, and compute grows with it.',{cls:'m'}));
    s.push(g.panel(60,320,'Idea (Shazeer et al. 2017)',['split the feed-forward block into many smaller "experts"','route each token to only a few of them → more parameters, same compute per token'],'green',{w:620}))}
  else if(si===1){s.push(g.T(60,40,'Router probabilities: each token picks its top-2 of 8 experts',{cls:'b'}));const M=this.W.map(w=>{const t=w.slice().sort((a,b)=>b-a)[1];return w.map(v=>v>=t?v:v*.25)});s.push(g.heat(150,70,M,{cs:32,c:'orange',max:.6,vals:false,rows:this.toks,cols:U.range(8).map(i=>'E'+(i+1))}));
    this.W.forEach((w,i)=>{const o=w.map((v,j)=>[v,j]).sort((a,b)=>b[0]-a[0]).slice(0,2);s.push(g.T(420,90+i*32,o.map(([v,j])=>`E${j+1} ${v.toFixed(2)}`).join('  '),{cls:'m',size:9.5}))});
    s.push(g.panel(640,80,'Specialisation',['experts end up favouring','token types: punctuation,','numbers, code, names…','','not neat "topics":','routing is learned','and fine-grained'],'orange'))}
  else if(si===2){s.push(g.T(60,50,'Total vs active parameters',{cls:'h'}),g.bars(100,90,520,260,[47,13,70],{labels:['MoE total','MoE active / token','dense 70B'],c:['purple','green','gray'],fmt:v=>v+'B',max:75}));
    s.push(g.panel(660,80,'Mixtral 8×7B (2024)',['8 experts, top-2','~47B parameters stored','~13B used per token','','quality near a much','larger dense model at','the speed of a 13B one'],'green'))}
  else if(si===3){const loads=[[.31,.27,.12,.1,.08,.06,.04,.02],[.13,.13,.12,.13,.12,.13,.12,.12]];loads.forEach((L,k)=>{s.push(g.T(60+k*400,70,k?'with load-balancing loss':'router collapse (no balancing)',{cls:'b',c:k?'green':'red'}),g.bars(60+k*400,90,330,220,L,{labels:U.range(8).map(i=>'E'+(i+1)),c:k?'green':'red',fmt:v=>pct(v,0),max:.35}))});
    s.push(g.panel(60,360,'Keeping experts busy',['without help, the router sends most tokens to a few experts that get better and get chosen more','auxiliary loss rewards even usage; experts have a capacity limit (overflow tokens are dropped or rerouted)'],'yellow',{w:720}))}
  else{s.push(g.T(60,50,'Trade-offs',{cls:'h'}),rowsT(g,60,90,[['+ Cheap tokens','compute per token ≈ a much smaller dense model','green'],['− Memory','all experts must be loaded (big GPU footprint)','red'],['− Communication','experts on different GPUs → all-to-all traffic','orange'],['− Fine-tuning quirks','instability, uneven expert use','yellow'],['Who uses it','Switch, GLaM, Mixtral, DeepSeek-V3, many frontier models','blue']],{bw:200}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Where the parameters live',short:'Dense FFN',m:{total:'—',active:'= total'},
  b:'In a transformer block (lesson 13.1) the feed-forward network holds most of the parameters and much of the stored knowledge. In a dense model every token passes through all of it, so bigger models mean proportionally more compute per token.\n\n<b>Mixture of experts</b> (MoE) breaks that link.'},
 {k:'solution',t:'The router picks experts',short:'Routing',m:{total:'8 experts',active:'top-2'},
  b:'Replace the one big feed-forward block with N smaller <b>experts</b> and a tiny <b>router</b>: a linear layer plus softmax that scores the experts for each token. Only the top-k (usually 1 or 2) run, and their outputs are mixed by the router weights.\n\nDifferent tokens take different paths. Experts drift toward specialities such as punctuation, numbers or code, though rarely clean human “topics”.',
  tip:['Try it','The Lab’s MoE router lets you change the number of experts, top-k and the balancing strength, and watch the load spread.']},
 {k:'insight',t:'Total vs active parameters',short:'Active',m:{total:'≈ 47B',active:'≈ 13B',note:'Mixtral 8×7B'},
  b:'An MoE model stores many parameters but uses few per token. Mixtral 8×7B has about 47 billion parameters (the attention layers are shared) but activates about 13 billion per token, approaching much larger dense models at a fraction of the inference cost.\n\nSwitch Transformer, GLaM, DeepSeek-V3 and many current frontier models use MoE layers.'},
 {k:'problem',t:'Load balancing',short:'Balancing',m:{note:'auxiliary loss'},
  b:'Left alone, the router collapses: a few experts get most tokens, learn faster, and get chosen even more, while others starve. Training adds an <b>auxiliary load-balancing loss</b> that rewards even usage, and each expert has a <b>capacity</b> limit per batch.\n\nRecent designs also add shared always-on experts and bias-based balancing instead of a loss.'},
 {k:'tradeoff',t:'What MoE costs',short:'Trade-offs',m:{note:'memory & communication'},
  b:'Compute per token is cheap, but every expert must be held in memory, and when experts live on different GPUs each layer needs all-to-all communication. Fine-tuning can be less stable.\n\nMoE trades memory and engineering complexity for quality per unit of compute, a good deal at large scale (lesson 13.6 on scaling).'}
]});

/* ======================================================= 12.8 fast inference */
ML.add({id:'fast-inference',title:'Fast LLM Inference',min:13,lvl:'Advanced',lab:'specdec',
sub:'Why generation is memory-bound, and the tricks that make serving fast: batching, PagedAttention, FlashAttention, speculative decoding.',
keys:'llm inference serving latency throughput prefill decode memory bandwidth continuous batching paged attention vllm flash attention speculative decoding draft model kv cache',
learn:['Prefill vs decode','Why decoding is memory-bound','Continuous batching and PagedAttention','FlashAttention','Speculative decoding'],
cheat:['Prefill: process the whole prompt in parallel (compute-bound). Decode: one token at a time (memory-bound).','Each decode step reads all weights + the KV cache from memory → batch many users per read.','Continuous batching: swap finished requests out every step.','PagedAttention (vLLM): KV cache in fixed-size blocks, like OS virtual memory → little waste.','FlashAttention: tile attention in fast on-chip memory; exact, much less memory traffic.','Speculative decoding: a small draft proposes k tokens, the big model verifies them in one pass; output distribution unchanged.'],
met:[['phase','Phase','layers'],['tps','Tokens / step','bolt'],['note','Note','book']],
hero:4,
setup(){const r=U.rng(3);this.spec=U.range(8).map(()=>{let k=0;while(k<4&&r()<.72)k++;return k})},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Two phases of generation',{cls:'h'}));const ch=g.chips(80,110,['Explain','why','the','sky','is','blue'],{c:'blue'});s.push(ch.svg,g.T(80,160,'prefill: all prompt tokens in ONE parallel pass → fills the KV cache (lesson 13.4)',{cls:'b'}));
    ['It','is','due','to','Rayleigh'].forEach((t,i)=>{const c=g.chips(80+i*90,220,[t],{c:'orange'});s.push(c.svg,g.T(80+i*90+20,265,'step '+(i+1),{cls:'m',size:9.5}))});s.push(g.T(80,300,'decode: one token per step, each step a full pass through the model',{cls:'b'}));
    s.push(g.panel(60,330,'Two latency numbers',['time to first token (prefill)  ·  time per output token (decode)'],'gray',{w:520}))}
  else if(si===1){s.push(g.T(60,50,'Why decoding is slow: memory, not maths',{cls:'h'}),g.box(170,170,200,80,'GPU memory (HBM)','purple',{sub:'weights 140 GB + KV cache'}),g.A(270,170,430,170,{c:'red',w:3,l:'every step: read it ALL'}),g.box(560,170,180,80,'compute cores','green',{sub:'mostly idle'}));
    s.push(g.panel(60,280,'Arithmetic intensity',['one token × all weights = very few FLOPs per byte read','~3 TB/s of bandwidth ÷ 140 GB ≈ 20 steps per second for ONE user','fix: batch many users per weight read; make reads smaller (quantisation, 13.3)'],'red',{w:640}))}
  else if(si===2){s.push(g.T(60,50,'Batching and PagedAttention',{cls:'h'}));U.range(4).forEach(u=>{const len=[9,5,12,7][u];U.range(14).forEach(t=>s.push(g.R(80+t*26,90+u*34,24,26,{rx:3,fill:t<len?`color-mix(in srgb,var(--${['blue','orange','green','purple'][u]}) 45%,var(--mixbase))`:t<len+2?'var(--gray-bg)':'var(--bg)',stroke:'var(--line2)'})))});
    s.push(g.T(80,240,'static batch: short requests wait for the longest (grey = wasted)',{cls:'m'}));
    U.range(16).forEach(b=>{const c=['blue','orange','green','blue','purple','orange','green','blue','purple','green','orange','blue','green','purple','orange','blue'][b];s.push(g.R(520+(b%4)*60,90+Math.floor(b/4)*36,54,30,{rx:4,fill:`color-mix(in srgb,var(--${c}) 45%,var(--mixbase))`,stroke:'var(--edge)'}),g.T(547+(b%4)*60,110+Math.floor(b/4)*36,'blk '+b,{a:'middle',size:9}))});
    s.push(g.T(520,250,'PagedAttention: KV cache in fixed blocks,',{cls:'m'}),g.T(520,266,'any request can use any free block',{cls:'m'}));
    s.push(g.panel(60,290,'Serving engines (vLLM, TGI, TensorRT-LLM, SGLang)',['continuous batching: add/remove requests at every decode step','PagedAttention (Kwon et al. 2023): near-zero KV-cache fragmentation → 2–4× more concurrent users','prefix caching: reuse the KV cache of shared system prompts'],'blue',{w:720}))}
  else if(si===3){s.push(g.T(60,50,'FlashAttention: same maths, less memory traffic',{cls:'h'}));const grid=(x,y,hl)=>{for(let i=0;i<6;i++)for(let j=0;j<6;j++)s.push(g.R(x+j*30,y+i*30,28,28,{rx:3,fill:hl(i,j)?'var(--orange-bg)':'var(--bg)',stroke:'var(--line2)'}))};
    grid(80,100,()=>true);s.push(g.T(80,290,'standard: write the full n×n score',{cls:'m'}),g.T(80,306,'matrix to slow memory, read it back',{cls:'m'}));grid(420,100,(i,j)=>i<2&&j<2);s.push(g.R(418,98,62,62,{stroke:'var(--red)',sw:2.5}),g.T(420,290,'Flash: load small tiles into fast',{cls:'m'}),g.T(420,306,'on-chip SRAM, online softmax',{cls:'m'}));
    s.push(g.panel(60,330,'Dao et al. 2022',['exact attention, never materialises n×n in HBM → 2–4× faster, memory linear in n','enables long context windows; now standard in training and inference'],'orange',{w:620}))}
  else{s.push(g.T(60,40,'Speculative decoding: draft fast, verify in one pass',{cls:'h'}));this.spec.forEach((k,i)=>{const y=80+i*42;s.push(g.T(60,y+17,'step '+(i+1),{cls:'m'}));for(let j=0;j<4;j++){const ok=j<k,rej=j===k;s.push(g.R(130+j*48,y,44,26,{rx:5,fill:ok?'var(--green-bg)':rej?'var(--red-bg)':'var(--bg)',stroke:ok?'var(--green)':rej?'var(--red)':'var(--line2)'}),g.T(152+j*48,y+17,ok?'✓':rej?'✗':'',{a:'middle',cls:'b'}))}s.push(g.R(130+4*48,y,44,26,{rx:5,fill:'var(--blue-bg)',stroke:'var(--blue)'}),g.T(152+4*48,y+17,'+1',{a:'middle',cls:'b'}),g.T(380,y+17,`${k+1} tokens from one big-model pass`,{cls:'m'}))});
    s.push(g.panel(620,60,'How it works',['a small draft model guesses','4 tokens (cheap)','the big model checks all 4','in ONE forward pass','accept the agreeing prefix','(✓), fix the first miss,','plus one bonus token','',`avg ${ST.mean(this.spec.map(k=>k+1)).toFixed(1)} tokens per pass`,'same output distribution'],'green'))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Prefill and decode',short:'Two phases',m:{phase:'prefill → decode'},
  b:'Serving an LLM has two phases. <b>Prefill</b> runs the whole prompt through the model in one parallel pass and fills the KV cache (lesson 13.4); it sets the time to first token. <b>Decode</b> then produces one token per step, each step a full pass through the model; it sets the speed of the stream.'},
 {k:'problem',t:'Decoding is memory-bound',short:'Memory wall',m:{phase:'decode',tps:'1 per pass'},
  b:'Each decode step must read every weight (and the KV cache) from GPU memory to produce a single token. That is very few arithmetic operations per byte, so the compute units sit mostly idle, waiting on memory bandwidth.\n\nTwo levers follow: share each weight read across many requests (<b>batching</b>), and make reads smaller (<b>quantisation</b>, lesson 14.9).'},
 {k:'solution',t:'Continuous batching and PagedAttention',short:'Batching',m:{phase:'serving',note:'vLLM'},
  b:'Static batches wait for their longest request. <b>Continuous batching</b> swaps finished requests out and new ones in at every decode step.\n\nThe KV cache is the other bottleneck. <b>PagedAttention</b> (vLLM, 2023) stores it in fixed-size blocks like an operating system’s virtual memory, so little space is wasted and many more requests fit. Shared prompt prefixes can reuse cached blocks.'},
 {k:'solution',t:'FlashAttention',short:'Flash',m:{phase:'attention kernel'},
  b:'Standard attention writes the full n×n score matrix to slow GPU memory and reads it back. <b>FlashAttention</b> (Dao et al., 2022) computes attention tile by tile in fast on-chip memory with a running (online) softmax, never storing the full matrix.\n\nThe result is exact, 2–4× faster and uses memory linear in sequence length, one reason long context windows became practical.'},
 {k:'solution',t:'Speculative decoding',short:'Speculative',m:{phase:'decode',tps:'≈ 3 per pass'},
  b:'A small, fast <b>draft</b> model guesses the next few tokens. The big model scores all of them in a single forward pass (as cheap as one decode step, since decoding is memory-bound). It accepts the longest prefix that its own sampling agrees with and corrects the first mismatch.\n\nWith a clever acceptance rule (Leviathan et al., 2023), the output distribution is <i>exactly</i> the big model’s, but several tokens arrive per expensive pass.',
  tip:['Try it','The Lab’s speculative-decoding playground lets you set draft length and acceptance rate and see the speed-up.']}
]});

/* ======================================================= 13.6 reasoning models */
ML.add({id:'reasoning-models',title:'Reasoning Models & Chain-of-Thought',min:12,lvl:'Intermediate',
sub:'Let the model think before it answers: chain-of-thought, self-consistency, and reinforcement learning on verifiable rewards.',
keys:'reasoning models chain of thought cot self consistency majority vote test time compute thinking tokens reinforcement learning verifiable rewards grpo o1 r1 process reward model',
learn:['Chain-of-thought prompting','Self-consistency: sample and vote','Test-time compute as a new scaling axis','Training reasoning with RL on verifiable rewards','Limits and faithfulness'],
cheat:['CoT: produce intermediate steps before the answer; each token is extra computation.','Self-consistency: sample many reasoning paths, majority-vote the final answer.','Accuracy rises with thinking tokens / samples: test-time compute scaling.','Reasoning models are trained with RL where answers can be checked (math, code, tests).','Reasoning text is not guaranteed to be a faithful account of how the answer was reached.'],
met:[['method','Method','tool'],['acc','Accuracy','target'],['cost','Cost','dollar']],
hero:2,
setup(){const r=U.rng(8);const p=.45;this.vote=[1,3,5,9,15,25,41].map(k=>{let w=0;const T=3000;for(let t=0;t<T;t++){const c={};let right=0;for(let i=0;i<k;i++){if(r()<p)right++;else{const a=Math.floor(r()*6);c[a]=(c[a]||0)+1}}if(right>Math.max(0,...Object.values(c)))w++}return [k,w/T]})},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Q: A shop sells pens at 3 for $2. How much do 12 pens cost?',{cls:'b'}),g.panel(60,90,'Direct answer',['A: $6   ✗'],'red',{w:300}),g.panel(420,90,'Chain-of-thought',['12 pens = 4 groups of 3','each group costs $2','4 × $2 = $8','A: $8   ✓'],'green',{w:360}));
    s.push(g.panel(60,280,'Why it helps (Wei et al. 2022)',['each generated token is another forward pass of computation','writing steps lets later tokens attend to intermediate results','"Let’s think step by step" alone boosted large models a lot'],'blue',{w:720}))}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,42],yr:[0,1],xl:'number of sampled reasoning paths',yl:'accuracy of the majority answer',ticks:1,nx:6,ny:5});s.push(P.svg,P.line(this.vote,'green',{w:3}),P.pts(this.vote.map(([x,y])=>({x,y,c:'green'})),5),P.line([[0,.45],[42,.45]],'gray',{cls:'dash'}),g.T(P.sx(30),P.sy(.45)+16,'single sample: 45%',{c:'gray',cls:'b'}));
    s.push(g.panel(580,50,'Self-consistency',['sample many chains with','temperature > 0','','wrong answers scatter;','right ones agree','','majority vote climbs','well above one sample','(Wang et al. 2023)','','cost: k× the tokens'],'green'))}
  else if(si===2){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,5],yr:[0,1],xl:'log₁₀ thinking tokens per problem',yl:'accuracy on hard math',grid:false});s.push(P.svg,P.fn(x=>U.sigmoid(1.5*(x-2.6)),'purple',{w:3}),ST.xt(g,P,[1,2,3,4,5],v=>'10^'+v));
    s.push(g.panel(580,50,'Test-time compute',['pretraining scaling','(lesson 13.6) spends','compute before release','','reasoning models also','spend it per question:','think longer → better,','roughly log-linear','','price: latency & tokens'],'purple'))}
  else if(si===3){s.push(g.T(60,50,'Training reasoning with reinforcement learning',{cls:'h'}),g.box(150,160,170,60,'problem with a','gray',{sub:'checkable answer'}),g.A(235,160,300,160),g.box(410,160,190,60,'model writes long','purple',{sub:'chain + final answer'}),g.A(505,160,570,160),g.box(670,160,160,60,'verifier','green',{sub:'math check / unit tests'}));
    s.push(g.A(670,195,410,215,{c:'orange',curve:-40,l:'reward → update policy (RL, lesson 11.1)'}));
    s.push(g.panel(60,290,'What emerged (e.g. DeepSeek-R1, 2025)',['longer chains, self-checking, backtracking ("wait, that’s wrong…") arise from reward alone','GRPO-style RL compares several samples per problem (no separate value model)','works best where answers can be verified: math, code, logic'],'blue',{w:720}))}
  else{s.push(g.T(60,50,'Limits',{cls:'h'}),rowsT(g,60,90,[['Faithfulness','the written chain may not be the real reason for the answer','red'],['Overthinking','easy questions burn thousands of tokens','orange'],['Unverifiable domains','RL needs a checker; open-ended tasks are harder','yellow'],['Evaluation','report accuracy at a stated token budget (16.4)','blue']],{bw:200}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Chain-of-thought',short:'CoT',m:{method:'step by step',acc:'↑',cost:'more tokens'},
  b:'Asked directly, models often blurt a wrong answer to a multi-step question. Asked to write the steps first, they do much better: <b>chain-of-thought</b> prompting (Wei et al., 2022).\n\nEvery generated token is another full forward pass, so writing out steps literally buys extra computation, and later tokens can attend to intermediate results.'},
 {k:'technique',t:'Self-consistency: sample and vote',short:'Voting',m:{method:'majority of k samples'},
  b:'Sample many reasoning paths at a non-zero temperature (lesson 13.3) and take the most common final answer. Wrong paths tend to disagree with each other; right ones converge.\n\nAccuracy climbs well above a single sample, at k times the cost. It is the CLT and majority-vote logic of module 01 applied to text.'},
 {k:'insight',t:'Test-time compute',short:'Think longer',m:{method:'thinking tokens'},
  b:'Pretraining scaling laws (lesson 13.6) spend compute once, before release. Reasoning models add a second axis: spend more compute <i>per question</i> by thinking longer.\n\nOn hard math and coding problems, accuracy rises roughly with the logarithm of thinking tokens. The cost is latency and price per query.'},
 {k:'solution',t:'RL on verifiable rewards',short:'Training',m:{method:'RL with verifiers'},
  b:'Reasoning models (OpenAI o1, DeepSeek-R1 and successors) are trained with reinforcement learning (lesson 11.1) on problems whose answers can be checked automatically: math with known answers, code with unit tests.\n\nRewarding only correct final answers, the models learned to write longer chains, check their work and backtrack. DeepSeek’s paper describes a GRPO-style method that compares several samples per problem.'},
 {k:'tradeoff',t:'Limits',short:'Limits',m:{method:'—'},
  b:'The written reasoning is not guaranteed to be a faithful record of how the model reached its answer. Models can overthink simple questions, and RL is hardest where no automatic checker exists.\n\nWhen comparing reasoning models, report accuracy together with the token budget used (lesson 16.4).'}
]});

/* ======================================================= 13.7 LLM evaluation */
ML.add({id:'llm-evaluation',title:'Evaluating LLMs',min:13,lvl:'Intermediate',
sub:'Benchmarks, contamination, LLM-as-judge, arena rankings, and the statistics needed to tell if model B is really better.',
keys:'llm evaluation benchmark mmlu gsm8k humaneval contamination llm as a judge position bias pairwise elo bradley terry arena confidence interval eval set',
learn:['Benchmarks and what they measure','Contamination and saturation','LLM-as-judge and its biases','Pairwise comparisons and Elo / Bradley–Terry','Confidence intervals for eval scores'],
cheat:['Benchmarks: fixed questions with checkable answers (MMLU, GSM8K, HumanEval, SWE-bench…).','Contamination: test items leaked into training data → inflated scores.','LLM-as-judge: scalable, but position-, length- and self-preference biases; randomise order, calibrate with humans.','Arena: humans vote between two anonymous answers; Bradley–Terry/Elo turns votes into ratings.','A score on n questions has SE ≈ √(p(1−p)/n): 200 questions → ±7 pts at 95%. Use paired tests.'],
met:[['n','Questions','hash'],['ci','95% CI','scale'],['note','Note','book']],
hero:4,
setup(){this.steps[4].m={n:'200 → 2,000',ci:'± 6.9 → ± 2.2 pts'}},
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'What benchmarks test',{cls:'h'}),rowsT(g,60,90,[['Knowledge (MMLU)','multiple choice across 57 subjects','blue'],['Math (GSM8K, MATH, AIME)','exact final answers','purple'],['Code (HumanEval, SWE-bench)','unit tests pass / real GitHub issues fixed','green'],['Agents & tools','multi-step tasks in sandboxes','orange'],['Safety & honesty','refusals, jailbreaks, calibration','red']],{bw:240}))}
  else if(si===1){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[2019,2026],yr:[0,1],xl:'year',yl:'best model score (illustrative)',grid:false});s.push(P.svg,P.fn(x=>U.sigmoid(1.6*(x-2021.8)),'blue',{w:3}),P.line([[2019,.9],[2026,.9]],'gray',{cls:'dash'}),g.T(P.sx(2019.2),P.sy(.9)-8,'≈ human expert / label noise ceiling',{c:'gray',cls:'b'}),ST.xt(g,P,[2019,2021,2023,2025]));
    s.push(g.panel(580,50,'Saturation & contamination',['popular benchmarks fill','up within a few years','','web-scale training data','may contain the test','questions (leakage, 5.5)','','fixes: fresh held-out','sets, canary strings,','rephrased variants'],'red'))}
  else if(si===2){s.push(g.T(60,50,'LLM-as-judge',{cls:'h'}),g.box(170,150,180,60,'answer A','blue'),g.box(170,250,180,60,'answer B','orange'),g.A(260,180,420,200),g.A(260,280,420,220),g.box(530,210,190,70,'judge model','purple',{sub:'"which is better?"'}),g.pill(530,300,'B wins','green'));
    s.push(g.panel(60,340,'Known biases (Zheng et al. 2023)',['position bias: prefers the first (or second) answer → ask twice with swapped order','verbosity bias: prefers longer answers · self-preference for its own style','check agreement with human labels on a sample before trusting it'],'yellow',{w:720}))}
  else if(si===3){const rt=[['Model A',1290],['Model B',1255],['Model C',1248],['Model D',1180]];s.push(g.T(60,50,'Arena-style ratings from pairwise votes',{cls:'h'}),g.hbars(80,90,560,rt.map(([n,v])=>[n,v-1100]),{c:['purple','blue','blue','gray'],lw:90,fmt:v=>String(v+1100),max:220}));
    s.push(g.panel(80,230,'Bradley–Terry / Elo',['P(A beats B) = 1 / (1 + 10^((R_B − R_A)/400))','fit ratings to thousands of human votes on anonymous pairs','B and C: 7 points apart, CIs overlap → effectively tied'],'purple',{w:560}))}
  else{const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[0,2000],yr:[0,.15],xl:'number of test questions',yl:'95% margin of error (± accuracy)',ticks:1,nx:4,ny:3});s.push(P.svg,P.fn(n=>1.96*Math.sqrt(.25/n),'red',{w:3,from:30}));[[200,'200'],[500,'500'],[2000,'2,000']].forEach(([n,l])=>s.push(g.C(P.sx(n),P.sy(1.96*Math.sqrt(.25/n)),5,'orange'),g.T(P.sx(n)+8,P.sy(1.96*Math.sqrt(.25/n))-8,`${l}: ±${(196*Math.sqrt(.25/n)).toFixed(1)} pts`,{cls:'b'})));
    s.push(g.panel(580,50,'Evals are experiments',['a 2-point gain on 200','questions is noise','','same questions for both','models → PAIRED test','(McNemar / paired','bootstrap, lesson 2.2)','','many benchmarks →','multiple testing (2.6)'],'blue'))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Benchmarks',short:'Benchmarks',m:{n:'fixed test sets'},
  b:'Benchmarks are fixed question sets with checkable answers: MMLU for broad knowledge, GSM8K and MATH for maths, HumanEval and SWE-bench for code, plus agent, safety and long-context suites.\n\nThey are cheap and comparable, but each measures a narrow slice of what users care about.'},
 {k:'problem',t:'Saturation and contamination',short:'Leaks',m:{note:'test data on the web'},
  b:'Popular benchmarks saturate within a few years, and because models train on huge web scrapes, test questions can leak into the training data: <b>contamination</b>, the LLM version of leakage (lesson 6.6).\n\nDefences include private held-out sets, freshly written questions, rephrased variants and canary strings that reveal leaks.'},
 {k:'technique',t:'LLM-as-judge',short:'Judges',m:{note:'scalable but biased'},
  b:'Open-ended answers have no single correct string, so a strong model is often used as the <b>judge</b>. It scales cheaply but has known biases: favouring one position, longer answers, or its own style.\n\nRandomise and swap answer order, give the judge a clear rubric, and measure its agreement with human ratings on a sample before relying on it.'},
 {k:'technique',t:'Pairwise ratings',short:'Arena',m:{note:'Bradley–Terry'},
  b:'Arena-style leaderboards show users two anonymous answers and ask which is better. A <b>Bradley–Terry</b> (Elo-like) model turns thousands of votes into ratings, where a rating gap maps to a win probability.\n\nThe ratings come with confidence intervals; models whose intervals overlap are effectively tied.'},
 {k:'insight',t:'Evals are experiments',short:'Statistics',
  b:'An accuracy measured on n questions is a proportion with standard error √(p(1 − p)/n) (lesson 1.4). On 200 questions the 95% margin is about ±7 points, so a 2-point “improvement” is noise.\n\nCompare models on the same questions with <b>paired</b> tests, report intervals, and remember multiple testing when you scan dozens of benchmarks (lesson 2.6). Everything in modules 01–03 applies.'}
]});

/* ======================================================= 13.8 prompting & structured output */
ML.add({id:'prompting-structured-output',title:'Prompting, Structured Output & Function Calling',min:11,lvl:'Beginner',
sub:'Getting reliable behaviour without training: instructions, examples, schemas, and constrained decoding that guarantees valid JSON.',
keys:'prompt engineering system prompt few shot zero shot in context learning structured output json schema constrained decoding grammar function calling tool calling',
learn:['System, user and assistant roles','Zero-shot vs few-shot prompting','Structured output with schemas','Constrained decoding','Function calling'],
cheat:['Be specific: role, task, context, constraints, output format, examples.','Few-shot: a handful of input→output examples steer format and style (in-context learning).','Ask for JSON matching a schema; validate it.','Constrained decoding masks tokens that would break the grammar → always valid.','Function calling: the model emits {name, arguments}; your code runs it and returns the result.'],
met:[['tech','Technique','tool'],['valid','Valid output','check'],['note','Note','book']],
hero:3,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'A chat is one long token sequence with roles',{cls:'h'}),g.panel(60,90,'system',['You are a support assistant for Nusa Bank.','Answer in Bahasa Indonesia, under 80 words.','Never ask for a full card number.'],'purple',{w:560}),g.panel(60,210,'user',['Kartu saya terblokir, bagaimana membukanya?'],'blue',{w:560}),g.panel(60,290,'assistant',['(generated here, conditioned on everything above)'],'green',{w:560}))}
  else if(si===1){s.push(g.T(60,50,'Few-shot: show, don’t just tell',{cls:'h'}),g.panel(60,90,'prompt',['Classify the review as POS, NEG or MIXED.','','"Fast delivery, broken lid" → MIXED','"Love it!" → POS','"Never again." → NEG','','"Tasty but overpriced" →'],'blue',{w:420}),g.panel(530,90,'why it works',['in-context learning:','examples fix the format,','labels and edge cases','','no training needed','','pick diverse examples;','order and balance matter'],'green'))}
  else if(si===2){s.push(g.T(60,50,'Structured output: a schema the model must fill',{cls:'h'}),g.panel(60,90,'schema',['{ "sentiment": "POS"|"NEG"|"MIXED",','  "aspects": [string],','  "refund_requested": boolean }'],'purple',{w:420}),g.panel(60,220,'output',['{ "sentiment": "MIXED",','  "aspects": ["taste", "price"],','  "refund_requested": false }'],'green',{w:420}),g.panel(530,90,'benefits',['downstream code can','parse it directly','','validate against the','schema; retry on error','','or guarantee it with','constrained decoding'],'blue'))}
  else if(si===3){s.push(g.T(60,50,'Constrained decoding: mask tokens that would break the grammar',{cls:'h'}));const toks=[['"MIXED"',.31,1],['"POS"',.22,1],['"NEG"',.18,1],['Mixed',.12,0],['{',.08,0],['I think',.09,0]];
    s.push(g.T(60,90,'next token after  { "sentiment": ',{cls:'b'}));toks.forEach(([t,p,ok],i)=>{const y=110+i*44;s.push(g.R(60,y,140,34,{rx:6,fill:ok?'var(--green-bg)':'var(--red-bg)',stroke:'var(--edge)'}),g.T(130,y+22,t,{a:'middle',cls:'b'}),g.R(220,y+6,p*800,22,{rx:4,fill:ok?'var(--green)':'var(--red)',op:ok?.8:.25}),g.T(230+p*800,y+22,ok?pct(p,0):'masked',{cls:'m'}))});
    s.push(g.panel(560,320,'Grammar → token mask',['at each step, allowed tokens','come from the JSON grammar','others get probability 0','→ output always parses'],'green'))}
  else{s.push(g.T(60,50,'Function (tool) calling',{cls:'h'}),g.box(150,150,200,56,['user:','weather in Bandung?'],'blue',{fs:10.5}),g.A(250,150,318,150),g.box(430,150,220,56,'model emits a call','purple',{sub:'get_weather(city="Bandung")'}),g.A(540,150,600,150),g.box(700,150,150,56,'your code runs it','green',{sub:'→ 24°C, rain'}),g.A(700,180,430,240,{c:'orange',curve:30}),g.box(430,260,220,56,'model answers','purple',{sub:'"24°C with rain, bring…"'}));
    s.push(g.panel(60,320,'The basis of agents (lesson 16.1)',['tools are described by JSON schemas; the model picks one and fills the arguments','validate arguments, confirm risky actions, treat tool output as untrusted'],'yellow',{w:720}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Roles and the system prompt',short:'Roles',m:{tech:'system prompt'},
  b:'A chat model sees one token sequence with role markers: a <b>system</b> prompt with standing instructions, then alternating <b>user</b> and <b>assistant</b> turns. The model continues the sequence (lesson 13.2).\n\nGood prompts are specific: who the assistant is, the task, relevant context, constraints, and the exact output format.'},
 {k:'technique',t:'Few-shot prompting',short:'Few-shot',m:{tech:'examples in the prompt'},
  b:'Showing a few input→output examples (<b>few-shot</b>) steers format, labels and edge cases far better than describing them. This <b>in-context learning</b> was the headline finding of GPT-3 (Brown et al., 2020): no weights change.\n\nUse diverse, balanced examples; their order and wording can matter.'},
 {k:'technique',t:'Structured output',short:'JSON',m:{tech:'schema',valid:'usually'},
  b:'When code consumes the answer, ask for <b>JSON matching a schema</b>: allowed values, types, required fields. Parse and validate it, and retry on errors.\n\nMost model APIs now accept a JSON schema directly and enforce it.'},
 {k:'solution',t:'Constrained decoding',short:'Constrained',m:{tech:'token masking',valid:'always'},
  b:'Enforcement works by <b>constrained decoding</b>: at each step, a grammar derived from the schema lists which tokens are legal next, and all others get probability zero before sampling (lesson 13.3).\n\nThe output is then guaranteed to parse. Libraries such as Outlines, llguidance and XGrammar implement this efficiently.'},
 {k:'solution',t:'Function calling',short:'Tools',m:{tech:'tool calls',note:'agents build on this'},
  b:'Describe functions (name, purpose, argument schema) to the model. When useful, it emits a structured call instead of prose; your code executes it and returns the result, and the model writes the final answer.\n\nThis loop is the foundation of agents (lesson 16.1). Validate arguments, confirm risky actions, and treat tool output as untrusted input that may contain prompt injection.'}
]});

/* ======================================================= 13.9 distillation & synthetic data */
ML.add({id:'distillation-synthetic-data',title:'Distillation & Synthetic Data',min:11,lvl:'Intermediate',
sub:'Teach a small model with a big one: soft labels, generated training data, and the risks of training on model output.',
keys:'knowledge distillation teacher student soft labels temperature dark knowledge synthetic data self instruct model collapse small language models',
learn:['Teacher and student models','Soft labels and temperature','Distilling LLMs with generated data','Filtering synthetic data','Model collapse and licensing'],
cheat:['Distillation: train a small student to match a big teacher’s outputs.','Soft labels (full probability vectors, softened by temperature T) carry “dark knowledge” about similarities.','LLM distillation: teacher writes answers / reasoning traces; student is fine-tuned on them.','Filter synthetic data with verifiers, tests or reward models.','Recursively training on model output without fresh data → model collapse (tails disappear).'],
met:[['size','Student size','cpu'],['T','Temperature','gear'],['note','Note','book']],
hero:1,
draw(si,g){const s=[];const labs=['cat','tiger','dog','car','plane'],lg=[6,4.5,3,0,-1];
  if(si===0){s.push(g.T(60,50,'Teacher → student',{cls:'h'}),g.box(220,180,220,120,'teacher','purple',{sub:'large, slow, accurate'}),g.A(340,180,500,180,{c:'edge',l:'its outputs'}),g.box(610,180,170,80,'student','green',{sub:'10× smaller, fast'}));
    s.push(g.panel(60,300,'Why',['serve on phones, at lower cost and latency','students trained on teacher outputs beat students trained on raw labels alone','Hinton, Vinyals & Dean 2015'],'blue',{w:620}))}
  else if(si===1){[[1,'T = 1 (hard-ish)'],[4,'T = 4 (soft)']].forEach(([T,t],k)=>{const p=U.softmax(lg,T);s.push(g.T(80+k*400,80,t,{cls:'b'}),g.bars(80+k*400,100,330,240,p,{labels:labs,c:['blue','blue','blue','gray','gray'],fmt:v=>pct(v,0),max:1}))});
    s.push(g.panel(80,400,'Dark knowledge',['soft labels say "a cat looks a bit like a tiger, nothing like a plane":','far more signal per example than a one-hot label'],'yellow',{w:720}))}
  else if(si===2){s.push(g.T(60,50,'Distilling LLMs with generated data',{cls:'h'}),g.box(150,160,180,56,'seed prompts','gray',{sub:'or seed tasks'}),g.A(240,160,300,160),g.box(410,160,190,56,'teacher LLM','purple',{sub:'answers + reasoning'}),g.A(505,160,570,160),g.box(670,160,170,56,'filter','orange',{sub:'verify, dedupe, score'}),g.A(670,188,670,250),g.box(670,280,170,56,'student fine-tune','green'));
    s.push(g.panel(60,330,'Examples',['Self-Instruct / Alpaca (2023): model-written instructions for instruction tuning','reasoning traces from a big reasoning model distilled into small open models','synthetic textbooks and code exercises for small-model pretraining'],'blue',{w:560}))}
  else if(si===3){const P=ST.plot(g,{x:70,y:40,w:480,h:380,xr:[-4,4],yr:[0,1.05],xl:'value',grid:false});s.push(P.svg);[[1,'blue','real data',-1.9],[.7,'orange','gen 3',-1.25],[.4,'red','gen 6',.45]].forEach(([sd,c,l,lx])=>s.push(P.fn(x=>ST.npdf(x,0,sd),c,{w:2.6,n:300}),g.T(P.sx(lx),P.sy(ST.npdf(lx,0,sd))-8,l,{a:lx<0?'end':'start',c,cls:'b'})));
    s.push(g.panel(580,50,'Model collapse',['train generation n+1 only','on generation n’s output','','rare cases (the tails)','are under-sampled each','round and vanish','','keep real data in the mix,','track provenance'],'red'))}
  else{s.push(g.T(60,50,'Using synthetic data well',{cls:'h'}),rowsT(g,60,90,[['Verify','tests, solvers, reward models, human spot checks','green'],['Diversify','vary seeds, personas, difficulty; dedupe','blue'],['Mix with real data','anchor the distribution, avoid collapse','orange'],['Check licences','some model terms forbid training competitors','red'],['Evaluate fairly','synthetic data can leak benchmark items (16.4)','purple']],{bw:200}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Teacher and student',short:'Distillation',m:{size:'small',T:'—'},
  b:'<b>Knowledge distillation</b> trains a small, fast <b>student</b> to imitate a large <b>teacher</b>. The student serves on cheaper hardware or devices with lower latency, and usually ends up much better than the same small model trained on the original labels alone (Hinton, Vinyals & Dean, 2015).'},
 {k:'math',t:'Soft labels and temperature',short:'Soft labels',m:{T:'1 → 4'},
  b:'A one-hot label says only “cat”. The teacher’s probability vector says “cat, somewhat tiger, a little dog, not a plane”: <b>dark knowledge</b> about similarities. Raising the softmax temperature T (lesson 13.3) softens it so the small probabilities carry signal.\n\nThe student minimises cross-entropy (or KL divergence) to these soft targets, often mixed with the true labels.'},
 {k:'technique',t:'Distilling LLMs with generated data',short:'LLM distill',m:{size:'1–8B',note:'teacher writes data'},
  b:'For LLMs, distillation is usually done through <b>generated data</b>: the teacher writes answers, explanations or full reasoning traces for many prompts, and the student is fine-tuned on them.\n\nSelf-Instruct and Alpaca (2023) bootstrapped instruction data this way; small reasoning models are commonly distilled from large reasoning models’ traces (lesson 14.7).'},
 {k:'problem',t:'Model collapse',short:'Collapse',m:{note:'tails vanish'},
  b:'Train each generation only on the previous generation’s output and the distribution narrows: rare events are under-sampled, then disappear. Shumailov et al. (2024) called this <b>model collapse</b>.\n\nKeep real data in the mix and track where training data came from.'},
 {k:'recap',t:'Synthetic data, responsibly',short:'Practice',m:{note:'verify & mix'},
  b:'Filter synthetic examples with verifiers (math checkers, unit tests, reward models), deduplicate and diversify them, and mix them with real data. Check model licences, as some forbid using outputs to train competing models.\n\nWatch for benchmark items leaking into generated data, which inflates evaluations (lesson 16.4).'}
]});

/* ======================================================= 13.10 interpretability */
ML.add({id:'interpretability',title:'Mechanistic Interpretability',min:12,lvl:'Advanced',
sub:'Opening the black box: polysemantic neurons, superposition, sparse autoencoders that find features, and steering models with them.',
keys:'mechanistic interpretability neurons polysemantic superposition sparse autoencoder dictionary learning features circuits steering probing activation patching',
learn:['Why single neurons are hard to read','Superposition: more features than neurons','Sparse autoencoders find interpretable features','Steering and circuits','Limits and uses for safety'],
cheat:['Neurons are often polysemantic: one neuron fires for unrelated things.','Superposition: models pack more features than dimensions as nearly-orthogonal directions.','Sparse autoencoder: rewrite activations as a sparse sum of many learned feature directions.','Features can be inspected (what text activates them) and used to steer behaviour.','Circuits: trace which components cause a behaviour (activation patching).'],
met:[['unit','Unit of analysis','eye'],['count','Features','grid'],['note','Note','book']],
hero:2,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'What does neuron #1,337 do?',{cls:'h'}));[['the Golden Gate Bridge',.92],['academic citations',.81],['Korean text',.77],['HTTP requests',.69],['a recipe for soup',.12]].forEach(([t,v],i)=>s.push(g.T(80,110+i*40,t,{cls:'b'}),g.R(330,95+i*40,v*360,22,{rx:4,fill:'var(--orange)',op:.75})));
    s.push(g.panel(60,320,'Polysemantic neurons',['one neuron fires strongly for several unrelated concepts','so reading the model neuron by neuron is confusing'],'red',{w:560}))}
  else if(si===1){const a0=-Math.PI/2;s.push(g.T(60,50,'Superposition: 5 features in a 2-D space',{cls:'h'}));U.range(5).forEach(i=>{const a=a0+i*2*Math.PI/5;s.push(g.A(300,250,300+Math.cos(a)*150,250+Math.sin(a)*150,{c:['blue','orange','green','purple','red'][i],w:3}),g.T(300+Math.cos(a)*175,254+Math.sin(a)*175,'f'+(i+1),{a:'middle',cls:'b'}))});
    s.push(g.panel(520,90,'Toy models (Elhage et al. 2022)',['if features are SPARSE','(rarely active together),','a model can store more','features than it has','neurons as nearly-','orthogonal directions','','small interference is','worth the capacity'],'purple'))}
  else if(si===2){s.push(g.T(60,50,'Sparse autoencoder: find the features',{cls:'h'}),g.box(130,200,140,140,'activation','blue',{sub:'4,096 dims (dense)'}),g.A(200,200,290,200),g.R(300,90,40,220,{rx:6,fill:'var(--bg)',stroke:'var(--edge)',sw:1.5}));
    const r=U.rng(5);U.range(22).forEach(i=>{const on=[3,9,15].includes(i);s.push(g.R(306,96+i*9.6,28,7,{rx:2,fill:on?'var(--green)':'var(--line)'}))});s.push(g.T(320,330,'features (millions, ~20 active)',{a:'middle',cls:'m'}),g.A(340,200,430,200),g.box(500,200,140,140,'reconstruction','blue',{sub:'≈ original'}));
    s.push(g.panel(600,70,'Training objective',['reconstruct the activation','+ L1 penalty: few features','active at once','','each feature then tends','to mean ONE thing:','"Golden Gate Bridge",','"code bug", "sycophancy"'],'green'))}
  else if(si===3){s.push(g.T(60,50,'Using features',{cls:'h'}),g.panel(60,90,'Inspect',['list the texts that most activate a feature','Anthropic (2024) found millions of features in a production model,','many multilingual and multimodal'],'blue',{w:720}),g.panel(60,200,'Steer',['add a feature direction to the activations →','the "Golden Gate Bridge" feature turned up made the model','talk about the bridge in every answer'],'orange',{w:720}),g.panel(60,310,'Trace circuits',['activation patching: swap one component’s activation between two prompts','and see which components carry the behaviour'],'purple',{w:720}))}
  else{s.push(g.T(60,50,'Why it matters, and the limits',{cls:'h'}),rowsT(g,60,90,[['Safety','detect deception, bias or unsafe knowledge from the inside','green'],['Debugging','find why a model fails on a class of inputs','blue'],['Incomplete','SAEs miss features; reconstructions lose some behaviour','orange'],['Expensive','training SAEs on big models takes large compute','yellow'],['Probes','simpler: train a linear classifier on activations','purple']],{bw:200}))}
  return s.join('');
},
steps:[
 {k:'problem',t:'Polysemantic neurons',short:'Neurons',m:{unit:'neuron'},
  b:'Explanations like SHAP (lesson 7.10) describe inputs and outputs. <b>Mechanistic interpretability</b> asks what the computation inside means. The natural first unit, a single neuron, is often <b>polysemantic</b>: it fires for bridges, citations and Korean text alike.\n\nReading a model neuron by neuron is therefore confusing.'},
 {k:'insight',t:'Superposition',short:'Superposition',m:{unit:'directions',count:'> neurons'},
  b:'Why polysemantic? Models need far more concepts than they have neurons. If concepts are <b>sparse</b> (rarely active together), they can be stored as nearly-orthogonal <i>directions</i> in activation space, with a little interference.\n\nAnthropic’s toy-model experiments (Elhage et al., 2022) showed networks doing exactly this: <b>superposition</b>.'},
 {k:'solution',t:'Sparse autoencoders',short:'SAEs',m:{unit:'feature',count:'millions'},
  b:'A <b>sparse autoencoder</b> learns to rewrite each activation vector as a sum of a few directions chosen from a large dictionary, with an L1 penalty keeping most coefficients at zero (dictionary learning, related to lesson 11.2).\n\nThe learned directions, or <b>features</b>, are far more interpretable than neurons: one for a specific landmark, one for buggy code, one for flattering the user.'},
 {k:'technique',t:'Inspecting and steering',short:'Steering',m:{note:'“Golden Gate Claude”'},
  b:'Each feature can be inspected by listing the inputs that activate it most. In 2024 Anthropic extracted millions of features from a production model, many multilingual and multimodal. Adding a feature’s direction during generation <b>steers</b> behaviour: amplifying a Golden Gate Bridge feature made the model bring up the bridge constantly.\n\n<b>Activation patching</b> traces which components cause a behaviour, mapping <b>circuits</b>.'},
 {k:'tradeoff',t:'Promise and limits',short:'Limits',m:{note:'young field'},
  b:'The hope is to audit models from the inside: detect deception or unsafe knowledge, and debug failures. But SAEs do not capture everything the model computes, are expensive to train on large models, and choosing what a feature “means” is still partly human judgement.\n\nSimpler <b>linear probes</b>, classifiers trained on activations, remain a useful baseline.'}
]});

/* ======================================================= 14.4 vision-language & speech */
ML.add({id:'vision-language-speech',title:'Vision-Language & Speech Models',min:12,lvl:'Intermediate',
sub:'How an LLM sees images and hears audio: patches and spectrograms become tokens, projected into the same space as words.',
keys:'vision language model vlm vit patches image tokens projector llava multimodal speech recognition asr whisper spectrogram text to speech tts audio tokens',
learn:['Vision transformers: images as patch tokens','Connecting a vision encoder to an LLM','Speech recognition with Whisper','Audio tokens and speech generation','Native multimodal models'],
cheat:['ViT: split the image into 16×16 patches, embed each as a token (Dosovitskiy et al. 2020).','VLM: vision encoder → projector → LLM sees image tokens next to text tokens (LLaVA).','Whisper: log-Mel spectrogram → transformer encoder → text decoder; trained on 680k hours.','Audio codecs turn speech into discrete tokens an LM can generate (TTS, voice chat).','Native multimodal models train on interleaved text, image and audio tokens from the start.'],
met:[['mod','Modality','eye'],['tok','Tokens','hash'],['note','Note','book']],
hero:1,
draw(si,g){const s=[];
  if(si===0){s.push(g.T(60,50,'Vision transformer: an image becomes a sequence',{cls:'h'}));for(let i=0;i<4;i++)for(let j=0;j<4;j++)s.push(g.R(80+j*46,90+i*46,44,44,{rx:3,fill:`color-mix(in srgb,var(--${['blue','green','yellow','orange'][(i+j)%4]}) ${30+((i*4+j)*7)%40}%,var(--mixbase))`,stroke:'var(--edge)'}));
    s.push(g.A(280,180,340,180));U.range(8).forEach(k=>s.push(g.R(350+k*44,165,40,30,{rx:5,fill:'var(--blue-bg)',stroke:'var(--edge)'}),g.T(370+k*44,185,'p'+(k+1),{a:'middle',cls:'b',size:10})));s.push(g.T(350,215,'… 16 patch tokens + position embeddings (lesson 12.5)',{cls:'m'}));
    s.push(g.panel(60,300,'ViT (2020)',['224×224 image, 16×16 patches → 196 tokens','then a standard transformer, exactly as for text'],'blue',{w:560}))}
  else if(si===1){s.push(g.T(60,50,'Plugging vision into an LLM',{cls:'h'}),g.box(130,190,150,60,'image','gray'),g.A(205,190,255,190),g.box(340,190,150,60,'vision encoder','blue',{sub:'e.g. CLIP ViT'}),g.A(415,190,460,190),g.box(530,190,120,60,'projector','orange',{sub:'small MLP'}),g.A(590,190,630,190));
    const ch=g.chips(660,175,['[img]','[img]','what?'],{c:'purple'});s.push(ch.svg,g.box(740,290,160,50,'LLM','purple'),g.A(740,205,740,265));
    s.push(g.panel(60,320,'LLaVA-style VLMs (2023)',['image tokens live in the same embedding space as words','train the projector first, then fine-tune on image–instruction data','high-res images → many tiles → many tokens (context cost, 12.4)'],'orange',{w:620}))}
  else if(si===2){const P=g.plot({x:60,y:60,w:420,h:220,xr:[0,1],yr:[0,1],grid:false,title:'log-Mel spectrogram of "halo" (time × frequency)'});const r=U.rng(3);s.push(P.svg);for(let i=0;i<40;i++)for(let j=0;j<20;j++){const v=Math.max(0,Math.sin(i/6)*Math.exp(-((j-6-Math.sin(i/5)*3)**2)/8)+r()*.2);s.push(`<rect x="${(P.x+i*P.w/40).toFixed(1)}" y="${(P.y+P.h-(j+1)*P.h/20).toFixed(1)}" width="${(P.w/40+.5).toFixed(1)}" height="${(P.h/20+.5).toFixed(1)}" style="fill:var(--purple);opacity:${Math.min(.9,v).toFixed(2)}"/>`)}
    s.push(g.A(480,170,540,170),g.box(610,130,150,50,'encoder','blue'),g.box(610,220,150,50,'text decoder','green'),g.A(610,155,610,195),g.T(560,320,'→ "halo, apa kabar?"',{cls:'b'}));
    s.push(g.panel(60,330,'Whisper (2022)',['680,000 hours of multilingual audio with transcripts','robust to accents and noise; also translates to English'],'purple',{w:440}))}
  else if(si===3){s.push(g.T(60,50,'Speaking: audio as tokens',{cls:'h'}),g.box(150,170,160,56,'waveform','gray'),g.A(230,170,300,170),g.box(410,170,180,56,'neural codec','orange',{sub:'EnCodec / SoundStream'}),g.A(500,170,570,170));U.range(6).forEach(k=>s.push(g.R(580+k*36,155,32,30,{rx:5,fill:'var(--orange-bg)',stroke:'var(--edge)'}),g.T(596+k*36,175,String([812,77,301,9,640,215][k]),{a:'middle',size:9,cls:'b'})));
    s.push(g.panel(60,280,'Then it is language modelling again',['an LM predicts audio tokens instead of word tokens → text-to-speech, voice cloning','voice assistants: speech in → tokens → speech out, in one model, with low latency'],'blue',{w:720}))}
  else{s.push(g.T(60,50,'Two architectures',{cls:'h'}),rowsT(g,60,90,[['Stitched','pretrained vision/audio encoders + projector + LLM','blue'],['Native multimodal','one model trained on interleaved text, image, audio tokens','purple'],['Output side','image/audio generation via diffusion (18.1) or tokens','orange'],['Cost','images and audio are token-hungry: tiling, pooling','yellow'],['Risks','hallucinated details in images; voice deepfakes','red']],{bw:200}))}
  return s.join('');
},
steps:[
 {k:'setup',t:'Images as tokens',short:'ViT',m:{mod:'image',tok:'196 patches'},
  b:'The <b>vision transformer</b> (Dosovitskiy et al., 2020) cuts an image into 16×16-pixel patches, flattens and embeds each into a vector, adds position embeddings (lesson 12.5), and feeds the sequence to an ordinary transformer.\n\nWith enough data it matches or beats CNNs (lesson 10.4), and it puts images in the same token form as text.'},
 {k:'solution',t:'Connecting vision to an LLM',short:'VLM',m:{mod:'image + text',tok:'image tokens + words'},
  b:'A typical <b>vision-language model</b> takes a pretrained image encoder (often CLIP’s, lesson 10.6), maps its patch embeddings into the LLM’s embedding space with a small <b>projector</b>, and inserts them into the prompt like words. LLaVA (2023) showed this recipe works well.\n\nTraining aligns the projector first, then fine-tunes on image–instruction pairs. High-resolution images are tiled into many tokens, which costs context (lesson 13.4).'},
 {k:'technique',t:'Listening: speech recognition',short:'Whisper',m:{mod:'audio → text'},
  b:'Speech is turned into a <b>log-Mel spectrogram</b>, an image-like grid of energy per frequency band over time. <b>Whisper</b> (Radford et al., 2022) encodes it with a transformer and decodes text token by token.\n\nTrained on 680,000 hours of multilingual audio, it is robust to accents and noise and can also translate.'},
 {k:'technique',t:'Speaking: audio tokens',short:'Audio out',m:{mod:'text → audio',tok:'codec tokens'},
  b:'Neural audio codecs (SoundStream, EnCodec) compress waveforms into sequences of discrete tokens. A language model can then <b>generate</b> audio tokens just like words, which a decoder turns back into sound: modern text-to-speech and voice cloning.\n\nVoice assistants that take speech in and produce speech out in a single model use this to cut latency.'},
 {k:'recap',t:'Stitched vs native multimodal',short:'Architectures',m:{note:'everything becomes tokens'},
  b:'Some systems stitch pretrained encoders onto an LLM; others train one <b>native multimodal</b> model on interleaved text, image and audio tokens from the start, which helps cross-modal reasoning.\n\nImages and audio are token-hungry, and they bring their own failures: hallucinated image details and convincing voice deepfakes.'}
]});
})();
