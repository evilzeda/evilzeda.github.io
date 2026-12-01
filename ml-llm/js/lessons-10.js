/* 10 · Images & video: text-to-image, text-to-video, creative platforms */
(function(){const U=ML.U;

/* ---------- a 16×16 pixel "scene" that can be shown with any amount of noise ---------- */
const PAL=['blue','yellow','green','brown','red','gray','orange','purple','pink'];
function scene(i,j){const sun=(i-4)**2+(j-11)**2<6;if(sun)return 1;if(i>=9&&i<=11&&j>=3&&j<=6)return i===11&&j===5?3:4;if(i===8&&j>=4&&j<=5)return 4;const hill=i>9-2.2*Math.sin(j/3.2)-(j>8?1:0);if(i>=12)return 2;if(hill)return(i+j)%5===0?3:2;return 0}
function pix(g,x,y,cs,noise,seed=1,o={}){const r=U.rng(seed);let s='';for(let i=0;i<16;i++)for(let j=0;j<16;j++){const k=scene(i,j);const nz=r()<noise;const c=nz?PAL[Math.floor(r()*PAL.length)]:PAL[k];const sat=o.sat==null?62:o.sat;s+=`<rect x="${(x+j*cs).toFixed(1)}" y="${(y+i*cs).toFixed(1)}" width="${cs+.4}" height="${cs+.4}" style="fill:color-mix(in srgb,var(--${c}) ${nz?40+Math.floor(r()*40):sat}%,var(--mixbase))"/>`}return `<g>${s}<rect x="${x}" y="${y}" width="${cs*16}" height="${cs*16}" rx="3" style="fill:none;stroke:var(--edge);stroke-width:1.5"/></g>`}
ML.pix=pix;

/* ======================================================= text-to-image */
ML.add({id:'text-to-image',title:'How Text-to-Image Works',min:14,lvl:'Intermediate',
sub:'From a prompt to a picture: a text encoder, a latent space, a denoiser that listens to words, and guidance.',
keys:'text to image stable diffusion dall-e imagen midjourney flux clip latent diffusion vae u-net dit cross-attention classifier-free guidance flow matching controlnet lora dreambooth',
learn:['The full pipeline from prompt to pixels','CLIP / T5: turning the prompt into vectors','Latent space: why generation runs on a compressed image','Cross-attention, the sampling loop and guidance','Modern models: diffusion transformers, flow matching, and control'],
cheat:['Pipeline: text encoder → denoiser in VAE latent space (many steps) → VAE decoder → pixels.','CLIP learns a shared space for images and captions by contrastive training.','Cross-attention: image patches are queries, prompt tokens are keys/values: that is how words land in the right place.','Guidance scale w trades prompt-following for variety. Newer models: DiT/MMDiT backbones + flow matching (SD3, FLUX).'],
met:[['stage','Stage','layers'],['size','Tensor size','grid'],['steps','Steps','repeat']],
hero:4,
draw(si,g){
  const s=[];
  if(si===0){const st=[['"a red house under','a yellow sun"','gray'],['text','encoder','purple'],['denoiser','(U-Net / DiT)','orange'],['VAE','decoder','green']];
    s.push(g.box(110,150,170,70,st[0].slice(0,2),'gray',{flat:1,fs:11}),g.A(196,150,250,150),g.box(320,150,130,60,['text','encoder'],'purple'),g.A(386,150,440,190),
      g.box(110,300,170,60,'random noise','gray',{sub:'latent 64×64×4'}),g.A(196,300,440,260),g.box(520,230,150,80,['denoiser','× 20–50 steps'],'orange',{hot:1}),g.A(596,230,650,230),g.box(720,230,120,60,['VAE','decoder'],'green'));
    s.push(pix(g,680,300,7,0,1),g.T(60,60,'The whole pipeline',{cls:'h'}),g.T(60,430,'prompt vectors steer every denoising step; only the final latent is decoded to pixels',{cls:'m'}))}
  else if(si===1){s.push(g.T(60,50,'CLIP: one space for pictures and words',{cls:'h'}));const caps=['a dog on grass','a red car','a bowl of ramen','a city at night'];const M=caps.map((_,i)=>caps.map((_,j)=>i===j?.92:.08+((i*7+j*3)%5)*.03));
    s.push(g.heat(260,110,M,{cs:58,rows:['🖼 dog','🖼 car','🖼 ramen','🖼 city'],cols:caps.map(c=>c.split(' ').slice(-1)[0]),c:'purple'}));
    s.push(g.panel(540,100,'Contrastive training',['400 M image–caption pairs','pull matching pairs together','(diagonal), push others apart','','text encoder → prompt vectors','image encoder → used to judge'],'purple'),g.T(60,400,'newer models add a large language-model encoder (T5) to understand long, detailed prompts',{cls:'m'}))}
  else if(si===2){s.push(g.T(60,50,'Work in a compressed latent space',{cls:'h'}),pix(g,60,90,16,0,1),g.T(60,370,'pixels: 512 × 512 × 3',{cls:'b'}),g.T(60,388,'= 786,432 numbers',{cls:'m'}));
    s.push(g.A(330,220,410,220,{l:'VAE encoder',lt:'green',ly:-16}));const r=U.rng(4);for(let k=3;k>=0;k--)for(let i=0;i<8;i++)for(let j=0;j<8;j++)s.push(g.R(450+k*14+j*16,110-k*14+i*16+30,15,15,{fill:`color-mix(in srgb,var(--${['purple','blue','orange','green'][k]}) ${30+Math.floor(r()*50)}%,var(--mixbase))`,stroke:'var(--bg)',sw:.5}));
    s.push(g.T(450,330,'latent: 64 × 64 × 4',{cls:'b'}),g.T(450,348,'= 16,384 numbers (48× fewer)',{cls:'m'}),g.panel(450,370,'Latent diffusion (2021)',['diffusion runs here: far cheaper; the VAE decoder','adds back fine detail at the very end'],'green',{w:380}))}
  else if(si===3){s.push(g.T(60,50,'Cross-attention: words find their place',{cls:'h'}));const toks=['a','red','house','yellow','sun'];const c=g.chips(470,100,toks.map((t,i)=>({t,c:i===1||i===2?'red':i>=3?'yellow':'gray',hot:i===2||i===4})),{gap:8});s.push(c.svg);
    s.push(pix(g,60,90,18,.15,7),g.T(60,400,'image patches = QUERIES',{cls:'b'}),g.T(470,90,'prompt tokens = KEYS & VALUES',{cls:'b'}));
    s.push(g.panel(470,160,'Inside every denoiser block',['each patch asks: which words','describe ME?','softmax(QKᵀ/√d)·V, as in lesson 11.3','','patches near the roof attend','to "red house", the corner','to "yellow sun"'],'orange'))}
  else if(si===4){s.push(g.T(60,50,'The sampling loop',{cls:'h'}),g.panel(520,90,'Each step',['denoiser predicts the noise','(or the direction to the data)','subtract a little of it','','20–50 steps for a typical','diffusion model; distilled','"turbo" models use 1–4'],'orange'))}
  else if(si===5){s.push(g.T(60,50,'Classifier-free guidance scale',{cls:'h'}));[[1,30,'w = 1: loose'],[7,62,'w ≈ 7: balanced'],[15,90,'w = 15: over-cooked']].forEach(([w,sat,l],i)=>{s.push(pix(g,60+i*270,100,13,i===0?.18:0,3,{sat}),g.T(60+i*270+104,330,l,{a:'middle',cls:'b'}))});
    s.push(g.panel(60,360,'ε = ε_uncond + w · (ε_prompt − ε_uncond)',['run the denoiser twice (with and without the prompt), push along the difference','low w: varied, ignores details · high w: follows the prompt, saturated & stiff'],'yellow',{w:740}))}
  else if(si===6){const P=g.plot({x:60,y:60,w:420,h:360,xr:[0,10],yr:[0,10],grid:false,title:'paths from noise (left) to images (right)'});s.push(P.svg);const r=U.rng(9);
    for(let k=0;k<6;k++){const y0=1+r()*8,y1=1.5+r()*7;s.push(P.fn(x=>y0+(y1-y0)*(x-.3)/9.4+Math.sin(Math.PI*(x-.3)/9.4)*Math.sin(x*1.1+k*2)*2.2,'red',{from:.3,to:9.7,cls:'thin'}),P.line([[.3,y0],[9.7,y1]],'green',{w:2}),g.C(P.sx(.3),P.sy(y0),5,'gray'),g.C(P.sx(9.7),P.sy(y1),5,'blue'))}
    s.push(g.panel(520,60,'2022 → today',['red: classic diffusion paths','  curve → need many steps','green: flow matching /','  rectified flow: straight','  → fewer steps (SD3, FLUX)','','backbone: U-Net → Diffusion','Transformer (DiT / MMDiT):','scales like an LLM'],'green'))}
  else{s.push(g.T(60,50,'Steering beyond the prompt',{cls:'h'}));[['ControlNet','follow an edge map, depth map or pose skeleton','blue'],['LoRA / DreamBooth','teach a new face, product or style from ~5–20 images','orange'],['Image prompts (IP-Adapter)','use a reference picture as a "style word"','purple'],['Inpainting / editing','regenerate only a masked region, keep the rest','green'],['Prompt rewriting','an LLM expands a short prompt into a detailed caption','red']].forEach(([n,d,c],i)=>s.push(g.box(190,100+i*68,250,48,n,c,{fs:11}),g.T(330,104+i*68,d,{cls:'m'})))}
  return s.join('');
},
anim(si,t,g){if(si===4){const n=24,k=Math.min(n,Math.floor((t*6)%(n+8)));const noise=1-k/n;return pix(g,60,90,20,noise,1+k%3)+g.pill(220,430,`step ${k} / ${n}  ·  noise ${Math.round(noise*100)}%`,'orange')}
  if(si===0){const p=(t%3)/3;return g.dot(196,300,440,260,p,'gray')+g.dot(386,150,440,190,p,'purple')+(p>.5?g.dot(596,230,650,230,(p-.5)*2,'green'):'')}return ''},
steps:[
 {k:'setup',t:'Prompt to pixels',short:'Pipeline',m:{stage:'overview'},
  n:['Encode the prompt into vectors','Start from random noise (in latent space)','Denoise step by step, guided by the prompt','Decode the final latent into pixels'],
  b:'Text-to-image models like Stable Diffusion, DALL·E, Imagen, Midjourney and FLUX all share the same recipe, built on the diffusion idea from lesson 10.3.\n\nA <b>text encoder</b> turns the prompt into vectors. A <b>denoiser</b> starts from pure noise and removes it over many steps while looking at those vectors. A <b>VAE decoder</b> turns the result into pixels.'},
 {k:'technique',t:'Understanding the prompt',short:'Text encoder',m:{stage:'text encoder',size:'77 × 768 vectors'},
  b:'The prompt is tokenised and embedded (module 11) by a text encoder. A popular choice is <b>CLIP</b>, trained on hundreds of millions of image–caption pairs to place a picture and its caption close together in one shared space.\n\nNewer models add or switch to a large language-model encoder such as T5, which handles long prompts, counting and text-in-image much better.'},
 {k:'technique',t:'A compressed latent space',short:'Latent',m:{stage:'VAE latent',size:'64 × 64 × 4'},
  b:'Denoising a full 512×512 image is expensive. <b>Latent diffusion</b> first trains a VAE (lesson 10.2) that squeezes an image into a much smaller grid of latent values, about 48× fewer numbers, while keeping it reconstructable.\n\nAll the generation happens in this latent space. Only at the end does the decoder paint in the fine pixel detail.'},
 {k:'insight',t:'Cross-attention: where words go',short:'Cross-attn',m:{stage:'denoiser'},
  b:'How does “red” end up on the house and not the sun? Inside the denoiser, <b>cross-attention</b> layers let every image patch (as a query) attend to the prompt tokens (as keys and values), the same attention from lesson 11.3.\n\nPatches around the roof attend strongly to “red house”; patches in the corner attend to “yellow sun”. Maps of these weights are how editing tools like prompt-to-prompt work.'},
 {k:'solution',t:'The sampling loop',short:'Sampling',m:{steps:'20 – 50',size:'64 × 64 × 4'},
  n:['Start from pure noise','Predict the noise given the prompt','Remove a little of it','Repeat; structure appears coarse to fine'],
  b:'Generation starts from random latent noise. At each step the denoiser predicts the noise (conditioned on the prompt and the step number), and the sampler removes a portion of it. Large shapes and layout appear first, details last.\n\nA different random seed gives a different image for the same prompt. Distilled “turbo” or “lightning” models do it in 1 to 4 steps.'},
 {k:'tradeoff',t:'Guidance scale',short:'Guidance',m:{steps:'×2 passes'},
  b:'<b>Classifier-free guidance</b> runs the denoiser twice per step, with and without the prompt, and pushes the result further in the direction the prompt suggests. The <b>guidance scale</b> w sets how hard.\n\nToo low and the image drifts from the prompt; too high and it becomes over-saturated and stiff. Around 4 to 8 is typical.'},
 {k:'insight',t:'Modern architectures',short:'DiT & flows',m:{stage:'DiT + flow matching',steps:'fewer'},
  b:'Two upgrades define recent models. The U-Net denoiser is being replaced by a <b>Diffusion Transformer</b> (DiT): the latent is cut into patches and processed like tokens, so it scales with the same tricks as LLMs. Stable Diffusion 3 and FLUX mix image and text tokens in one stream (MMDiT).\n\nAnd <b>flow matching</b> (rectified flow) trains straighter paths from noise to data, which need fewer sampling steps.'},
 {k:'recap',t:'Control and personalisation',short:'Control',m:{stage:'adapters'},
  b:'Prompts alone are imprecise, so a toolbox grew around them. <b>ControlNet</b> follows a pose, depth or edge map. <b>LoRA</b> and <b>DreamBooth</b> teach a specific face, product or style from a handful of images (lesson 13.3). <b>IP-Adapter</b> uses a reference image as a prompt. <b>Inpainting</b> regenerates only a masked area.\n\nThese same tools reappear in video platforms, as the last lesson shows.'}
]});

/* ======================================================= text-to-video */
ML.add({id:'text-to-video',title:'How Text-to-Video Works',min:13,lvl:'Advanced',
sub:'Add time: compress space and time, cut video into spacetime patches, and denoise them all together with a transformer.',
keys:'text to video sora veo kling wan seedance hunyuan movie gen video diffusion spacetime patches 3d vae temporal attention image to video camera control world model',
learn:['Why video is much harder than images','Video VAEs that compress space and time','Spacetime patches and diffusion transformers','Conditioning on text, images, cameras and audio, and the current limits'],
cheat:['Video = images + time: models must keep objects, faces and physics consistent across frames.','A causal 3D VAE compresses ~4× in time and 8×8 in space.','The latent is cut into spacetime patches → tokens → a diffusion transformer with full or factorised (space, then time) attention.','Image-to-video and camera control add extra conditioning; recaptioned training data and prompt rewriting make prompts follow well.'],
met:[['frames','Frames','img'],['tokens','Tokens','grid'],['cond','Conditioning','filter']],
hero:2,
draw(si,g){
  const s=[];
  if(si===0){s.push(g.T(60,50,'Why video is hard',{cls:'h'}));for(let k=5;k>=0;k--)s.push(`<g transform="translate(${80+k*26} ${90+k*12})">${pix(g,0,0,9,0,1)}</g>`);
    s.push(g.T(80,330,'5 s × 24 fps = 120 frames',{cls:'b'}),g.T(80,348,'each one must agree with its neighbours',{cls:'m'}));
    s.push(g.panel(470,90,'Three new problems',['1. size: 120× the pixels of one image','2. consistency: same face, same','   shirt, same room, every frame','3. motion & physics: things must','   move plausibly (gravity, collisions)'],'red'))}
  else if(si===1){s.push(g.T(60,50,'Compress space AND time',{cls:'h'}));const cube=(x,y,w,h,d,c,l,sub)=>{s.push(g.poly([[x,y],[x+w,y],[x+w+d,y-d*.6],[x+d,y-d*.6]],c,.35,{stroke:1}),g.poly([[x+w,y],[x+w+d,y-d*.6],[x+w+d,y+h-d*.6],[x+w,y+h]],c,.5,{stroke:1}),g.R(x,y,w,h,{fill:`color-mix(in srgb,var(--${c}) 25%,var(--mixbase))`,stroke:'var(--edge)',sw:1.5}),g.T(x+w/2,y+h+22,l,{a:'middle',cls:'b'}),g.T(x+w/2,y+h+38,sub,{a:'middle',cls:'m'}))};
    cube(70,180,190,150,150,'blue','pixels: 120 × 720 × 1280 × 3','≈ 330 million numbers');s.push(g.A(430,230,500,230,{l:'3D VAE',lt:'green',ly:-16}));cube(530,210,90,70,60,'purple','latent: 30 × 90 × 160 × 16','4× time · 8×8 space')}
  else if(si===2){s.push(g.T(60,50,'Spacetime patches → tokens',{cls:'h'}));for(let k=0;k<5;k++)for(let i=0;i<5;i++)for(let j=0;j<7;j++){const hot=k===2&&i===2&&j===3;s.push(g.R(80+k*30+j*30,90+k*24+i*30,28,28,{fill:`color-mix(in srgb,var(--${hot?'orange':['blue','purple','green','blue','purple'][k]}) ${hot?75:25+((i+j+k)%3)*12}%,var(--mixbase))`,stroke:'var(--edge)',sw:hot?2.2:.8,rx:3}))}
    s.push(g.T(80,380,'one patch = a small block across a few frames',{cls:'b'}),g.T(80,398,'flattened into a sequence, like words in a sentence',{cls:'m'}));
    s.push(g.panel(470,90,'"Video as a language"',['every patch becomes a token','a diffusion TRANSFORMER denoises','all of them together','','any length, resolution or aspect','ratio = just a different number','of tokens (Sora report, 2024)'],'orange'))}
  else if(si===3){s.push(g.T(60,50,'Attention across space and time',{cls:'h'}));const grid=(x,y,lab,mode)=>{for(let f=0;f<4;f++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){const q=f===1&&i===1&&j===1;const on=mode==='full'||(mode==='space'?f===1:(i===1&&j===1));s.push(g.R(x+f*80+j*22,y+i*22,20,20,{fill:q?'var(--orange)':on?'color-mix(in srgb,var(--blue) 55%,var(--mixbase))':'var(--gray-bg)',stroke:'var(--edge)',sw:.8,rx:2}))}s.push(g.T(x,y-10,lab,{cls:'b'}))};
    grid(60,110,'full 3D attention: every patch sees every patch','full');grid(60,230,'factorised: spatial (same frame) …','space');grid(60,330,'… then temporal (same spot, other frames)','time');
    s.push(g.panel(430,100,'Trade-off',['full attention: best coherence,','cost grows with (frames × area)²','','factorised: much cheaper,','consistency a little weaker','','long clips: generate in chunks','and extend'],'yellow'))}
  else if(si===4){s.push(g.T(60,50,'Teaching models to follow prompts',{cls:'h'}));s.push(g.box(160,140,200,60,'raw video','gray',{sub:'web scale'}),g.A(260,140,330,140),g.box(420,140,170,60,'captioner model','purple',{sub:'writes rich captions'}),g.A(505,140,575,140),g.box(670,140,170,60,'(video, caption)','green',{sub:'training pairs'}));
    s.push(g.box(160,300,200,50,'"cat on a roof"','gray',{flat:1,fs:11}),g.A(260,300,330,300),g.box(420,300,170,60,'LLM rewriter','blue',{sub:'at generation time'}),g.A(505,300,575,300),g.box(690,300,210,80,['"A ginger cat sits on a','terracotta roof at golden','hour, slow dolly-in…"'],'yellow',{flat:1,fs:9.5}));
    s.push(g.T(60,420,'train on detailed captions, then expand short user prompts to match (DALL·E 3, Sora, Veo all do this)',{cls:'m'}))}
  else if(si===5){s.push(g.T(60,50,'More than text: extra conditioning',{cls:'h'}));[['First / last frame','image-to-video: the clip starts (or ends) on your picture','blue'],['Reference images','keep a character, product or outfit consistent','purple'],['Camera trajectory','pan, dolly, orbit encoded as numbers per frame','orange'],['Motion / pose video','copy movement from another clip','green'],['Audio','some models now generate synced sound & speech','red']].forEach(([n,d,c],i)=>s.push(g.box(180,100+i*66,230,48,n,c,{fs:11}),g.T(310,104+i*66,d,{cls:'m'})))}
  else{s.push(g.T(60,50,'Where video models are, and are not, yet',{cls:'h'}));s.push(g.panel(60,90,'Getting good',['photoreal short clips (≈5–20 s)','camera moves, lighting, style','native audio in newer models','image-to-video consistency'],'green'),g.panel(450,90,'Still hard',['long stories with many shots','hands, text, counting','exact physics & cause/effect','precise editing of one detail'],'red'));
    s.push(g.panel(60,260,'Open vs closed',['closed (Sora, Veo, Kling, Seedance): architectures only partly published','open (Wan, HunyuanVideo, CogVideoX) and Meta’s Movie Gen paper: full details'],'blue',{w:720}),g.T(60,400,'Some researchers frame these as early "world simulators": learning physics by predicting video.',{cls:'m'}))}
  return s.join('');
},
anim(si,t,g){if(si===0){const k=Math.floor(t*6)%6;return `<g transform="translate(${80+k*26} ${90+k*12})"><rect width="144" height="144" rx="3" style="fill:none;stroke:var(--orange);stroke-width:3"/></g>`}return ''},
steps:[
 {k:'problem',t:'Video is images plus time',short:'The problem',m:{frames:'120 (5 s)',tokens:'—',cond:'text'},
  b:'A five-second clip at 24 frames per second is 120 images that must agree with each other: the same face, the same jacket, the same room, with motion that obeys physics.\n\nThat multiplies the compute, and makes <b>temporal consistency</b> the central problem. Early approaches generated frames one by one and flickered.'},
 {k:'technique',t:'A video VAE',short:'3D VAE',m:{tokens:'latent'},
  b:'As with images, generation runs in a compressed latent space, but the VAE now compresses <b>time</b> as well as space: typically about 4× fewer frames and 8×8 smaller in each frame.\n\nThe encoder is “causal” in time, so the first frame can be encoded alone. That lets the same model handle both still images and videos.'},
 {k:'solution',t:'Spacetime patches',short:'Patches',m:{tokens:'tens of thousands'},
  b:'The latent video is cut into small blocks that span a few pixels and a few frames: <b>spacetime patches</b>. Each patch becomes a token, and the whole clip becomes a long token sequence.\n\nA <b>diffusion transformer</b> denoises all the tokens together. OpenAI’s Sora report described this “patches as tokens” approach; open models such as Wan and HunyuanVideo publish similar designs.'},
 {k:'tradeoff',t:'Attention over space and time',short:'Attention',m:{tokens:'→ cost ∝ n²'},
  b:'With <b>full 3D attention</b>, every patch can look at every other patch in every frame, which gives the best consistency but explodes in cost for long, high-resolution clips (lesson 12.4’s n² problem).\n\n<b>Factorised</b> attention alternates: first within each frame (space), then across frames at the same position (time). Most systems mix the two and generate long videos in chunks.'},
 {k:'technique',t:'Captions and prompt rewriting',short:'Captions',m:{cond:'rich captions'},
  b:'Web videos come with poor captions, so labs run a <b>captioning model</b> over the training videos to write long, precise descriptions. The model learns to follow detailed prompts.\n\nAt generation time an <b>LLM rewrites</b> your short prompt into that detailed style. This trick, introduced for DALL·E 3, is now standard for image and video models.'},
 {k:'technique',t:'Images, cameras, audio',short:'Conditioning',m:{cond:'text + image + camera + audio'},
  b:'Video models accept more than text. <b>Image-to-video</b> fixes the first (or last) frame. <b>Reference images</b> keep a character consistent. Camera paths can be fed in as numbers per frame (as in CameraCtrl). Some newer models also generate <b>synchronised audio</b>.\n\nThese extra inputs are exactly what creative platforms turn into buttons and presets.'},
 {k:'recap',t:'State of the art and limits',short:'Limits',m:{frames:'≈ 5–20 s clips'},
  b:'Today’s models make convincing short clips with controllable camera work, but long multi-shot stories, hands and text, and precise physics remain hard.\n\nMost top commercial models (Sora, Veo, Kling, Seedance) publish only partial architecture details. Open models and Meta’s Movie Gen paper are the best places to see the full engineering.'}
]});

/* ======================================================= creative platforms */
ML.add({id:'video-platforms',title:'Inside a Creative AI Platform',min:12,lvl:'Intermediate',
sub:'How products like Higgsfield are built on top of video models: routing, planning, presets, character consistency and the job pipeline.',
keys:'higgsfield platform architecture model routing orchestration presets camera control dop soul id character consistency job queue credits system design runway',
learn:['The model layer vs the product layer','A planner that turns an idea into shots','Presets as structured conditioning','Character consistency and the serving pipeline'],
cheat:['Platform = many models (in-house + partner) behind one interface; value is in workflow and control.','A planner LLM expands intent into a shot plan (camera, pacing, style) before any generation.','A preset is a reusable bundle: prompt template + camera/motion parameters + model choice.','Generation is async: job queue → model adapters → storage/CDN, with per-model credit costs.'],
met:[['layer','Layer','layers'],['models','Models','cpu'],['ctrl','Control','gear']],
hero:1,
draw(si,g){
  const s=[];
  if(si===0){s.push(g.T(60,50,'Two layers',{cls:'h'}));s.push(g.R(60,90,740,110,{fill:'var(--orange-bg)',stroke:'var(--edge)',sw:1.5,rx:12}),g.T(80,115,'PRODUCT LAYER (the platform)',{cls:'b'}));
    ['planner','presets','characters','editing','upscaling','team / credits'].forEach((l,i)=>s.push(g.box(130+i*118,160,104,40,l,'orange',{fs:10.5,flat:1})));
    s.push(g.R(60,240,740,140,{fill:'var(--blue-bg)',stroke:'var(--edge)',sw:1.5,rx:12}),g.T(80,265,'MODEL LAYER',{cls:'b'}));
    [['Sora 2','gray'],['Veo 3.1','gray'],['Kling 3.0','gray'],['Seedance','gray'],['Wan','gray'],['own: DoP','purple'],['own: Soul','purple']].forEach(([l,c],i)=>s.push(g.box(118+i*104,320,92,44,l,c,{fs:10.5})));
    s.push(g.T(60,420,'grey = partner models, purple = in-house models (examples from Higgsfield’s own listings)',{cls:'m'}))}
  else if(si===1){const st=[[110,'idea','gray'],[270,'planner LLM','purple'],[430,'shot plan','yellow'],[590,'router','blue'],[750,'model','orange']];
    st.forEach(([x,l,c])=>s.push(g.box(x,140,130,56,l,c)));for(let i=0;i<4;i++)s.push(g.A(st[i][0]+66,140,st[i+1][0]-66,140));
    s.push(g.panel(380,220,'shot plan (illustrative)',['shot 1  wide, slow dolly-in, 4 s','shot 2  close-up, rack focus, 3 s','shot 3  crane up, golden hour, 5 s','style   35 mm film, warm grade','cast    character "Mira" (ref ×3)'],'yellow'));
    s.push(g.T(60,440,'the platform plans narrative, camera and consistency BEFORE spending compute on generation',{cls:'m'}))}
  else if(si===2){s.push(g.T(60,50,'A preset is structured conditioning',{cls:'h'}));s.push(g.box(160,150,180,70,'"Crash zoom"','orange',{sub:'one button',hot:1}),g.A(250,150,330,150));
    s.push(g.panel(340,90,'what it expands into',['prompt template   "…sudden fast zoom','                   into {subject}…"','camera params     zoom 1.0 → 3.5 in 0.6 s','motion strength   high','model             image-to-video model','negative prompt   "static, jitter"'],'blue'));
    s.push(g.panel(60,300,'Why it works',['users think in film language, models need parameters','a preset encodes expert prompting + settings once, reused millions of times'],'green',{w:620}))}
  else if(si===3){s.push(g.T(60,50,'Keeping a character consistent',{cls:'h'}));for(let i=0;i<3;i++)s.push(g.box(110,120+i*80,90,60,'ref '+(i+1),'pink',{sub:'photo'}),g.A(155,120+i*80,280,200,{c:'gray'}));
    s.push(g.box(360,200,150,70,'identity','purple',{sub:'embedding / LoRA'}),g.A(435,200,520,140),g.A(435,200,520,200),g.A(435,200,520,260));
    ['shot 1 · model A','shot 2 · model B','shot 3 · model A'].forEach((l,i)=>s.push(g.box(620,140+i*60,190,44,l,'blue',{fs:10.5})));
    s.push(g.T(60,420,'general techniques: LoRA fine-tune on the person, reference-image adapters (IP-Adapter), face-ID encoders',{cls:'m'}),g.T(60,438,'(commercial platforms do not publish their exact method)',{cls:'m'}))}
  else if(si===4){s.push(g.T(60,50,'The serving pipeline (system design)',{cls:'h'}));const B=[[100,140,'web / app','gray'],[260,140,'API + auth','blue'],[420,140,'job queue','yellow'],[580,90,'adapter: vendor API','orange'],[580,190,'adapter: own GPUs','purple'],[760,140,'storage + CDN','green']];
    B.forEach(([x,y,l,c])=>s.push(g.box(x,y,l.length>12?150:120,48,l,c,{fs:10.5})));s.push(g.A(160,140,200,140),g.A(320,140,360,140),g.A(480,140,505,100),g.A(480,140,505,180),g.A(655,90,700,130),g.A(655,190,700,150));
    s.push(g.panel(60,240,'Design choices',['async jobs + webhooks: a clip takes 30 s – minutes','credits: each model costs a different amount per second of video','adapters: one interface over many vendor APIs → add a new model "day one"','moderation & watermarking on inputs and outputs'],'blue',{w:640}))}
  else{s.push(g.T(60,50,'Strategy: interface-first',{cls:'h'}));s.push(g.panel(60,90,'Strengths',['pick the best model per shot','workflow & presets save expert time','fast to add new models'],'green'),g.panel(450,90,'Risks',['depends on partners’ models','partners sell competing apps','models commoditise → price war'],'red'));
    s.push(g.panel(60,260,'The same pattern elsewhere',['LLM apps routing between Claude, GPT, Gemini; image apps over SD / FLUX;','the durable value sits in data, workflow, control and distribution'],'purple',{w:640}))}
  return s.join('');
},
anim(si,t,g){if(si===1){const xs=[110,270,430,590,750],i=Math.floor((t/1)%4),k=(t/1)%1;return g.dot(xs[i]+66,140,xs[i+1]-66,140,k,'orange')}
  if(si===4){const p=(t%3)/3;return g.dot(320,140,360,140,Math.min(1,p*3),'blue')+(p>.33?g.dot(480,140,505,100,Math.min(1,(p-.33)*3),'yellow'):'')+(p>.66?g.dot(655,90,700,130,(p-.66)*3,'orange'):'')}return ''},
steps:[
 {k:'setup',t:'Model layer vs product layer',short:'Layers',m:{layer:'both',models:'15+',ctrl:'—'},
  b:'Platforms like Higgsfield, Runway or Freepik do not rely on a single model. Higgsfield describes itself as a multi-model platform for video, images and editing, and offers partner models such as Sora 2, Kling 3.0, Veo 3.1 and Wan alongside its own.\n\nIt also builds in-house models: according to the company these include Soul (photorealistic images) and DoP (cinematic image-to-video). The product’s value is the layer on top: planning, control, consistency and workflow.'},
 {k:'technique',t:'Planning before generating',short:'Planner',m:{layer:'product',ctrl:'shot plan'},
  n:['User describes an idea','A planner LLM writes a shot plan','A router picks a model per shot','Models generate; results are assembled'],
  b:'Generation is expensive, so planning comes first. Higgsfield says its reasoning engine orchestrates in-house and partner models, planning narrative structure, camera logic and visual consistency before anything is generated.\n\nIn system terms this is the agent pattern from lesson 13.5: an LLM turns a vague request into structured calls (shots, camera moves, references), and a router sends each to the most suitable model.'},
 {k:'solution',t:'Presets: film language as parameters',short:'Presets',m:{ctrl:'preset → params'},
  b:'Users think in film terms like “crash zoom” or “bullet time”; models need prompts and numbers. A <b>preset</b> bundles a prompt template, camera and motion settings, a model choice and negative prompts behind one button.\n\nHiggsfield describes each DoP preset as a motion blueprint that defines the camera logic or effect of the clip. Reported coverage says DoP was refined with reinforcement learning on camera work, lighting and scene structure after diffusion training, in the spirit of lesson 13.2.'},
 {k:'technique',t:'Consistent characters',short:'Characters',m:{ctrl:'identity across shots'},
  b:'A story needs the same person in every shot, even across different models. The general recipe is to learn an <b>identity representation</b> from a few reference photos (a LoRA fine-tune, a reference-image adapter like IP-Adapter, or a face-ID encoder) and inject it into every generation.\n\nHiggsfield markets this as Soul ID. Like most commercial platforms, it does not publish exactly how it works, so treat the techniques above as the general toolbox.'},
 {k:'technique',t:'The serving pipeline',short:'System design',m:{layer:'infrastructure'},
  b:'Under the hood it is classic system design (see the System Design course): an API accepts a request, a <b>job queue</b> holds it because a clip can take minutes, <b>adapters</b> translate one internal format into each vendor’s API or the platform’s own GPU cluster, and results land in storage behind a CDN.\n\nCredits price each model differently, and moderation and watermarking wrap inputs and outputs. The adapter layer is what lets a platform offer a new model on its release day.'},
 {k:'tradeoff',t:'Interface-first strategy',short:'Strategy',m:{layer:'business'},
  b:'Being model-agnostic lets a platform use the best model for each shot, but its partners also sell their own apps, and as models become interchangeable, competition can shift to price.\n\nThe durable advantages are workflow, presets, character and data assets, and distribution. The same pattern shows up in LLM apps that route between several model providers.'}
]});
})();
