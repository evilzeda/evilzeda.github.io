/* Dec 2026 gap-fill (part 1): maths for ML (linear algebra, calculus, information theory),
   feature engineering, linear & integer programming, Gaussian processes, ML forecasting */
(function(){const U=ML.U;
const H=(g,t)=>g.T(60,50,t,{cls:'h'});
const LIST=(g,items,o={})=>{const x=o.x||180,w=o.w||220,y0=o.y||105,dy=o.dy||66;return items.map(([n,d,c],i)=>g.box(x,y0+i*dy,w,48,n,c,{fs:11})+g.T(x+w/2+14,y0+i*dy+4,d,{cls:'m'})).join('')};

/* ======================================================= linear algebra */
ML.add({id:'linear-algebra',title:'Linear Algebra for ML',min:13,lvl:'Beginner',
sub:'Vectors, dot products, matrices as transformations, eigenvectors and the SVD: the language every model is written in.',
keys:'linear algebra vector dot product cosine similarity matrix multiplication transformation eigenvector eigenvalue svd singular value decomposition rank low-rank',
learn:['Vectors as lists of numbers and as arrows','Dot product, length and cosine similarity','A matrix as a transformation of space','Eigenvectors, the SVD and low-rank approximation'],
cheat:['A data row, an embedding, a weight row: all vectors. Length ‖v‖ = √(v·v).','a·b = Σ aᵢbᵢ = ‖a‖‖b‖cos θ → cosine similarity = a·b / (‖a‖‖b‖).','Matrix × vector = a transformation (rotate, stretch, project). A layer of a network is Wx + b.','Eigenvector: Av = λv (direction kept). SVD: A = UΣVᵀ for ANY matrix; keep the top-k singular values → best rank-k approximation (PCA, LoRA, compression).'],
met:[['obj','Object','layers'],['shape','Shape','hash']],
hero:2,
draw(si,g){const s=[H(g,['Vectors','The dot product','A matrix transforms space','Eigenvectors','SVD and low rank','Where it shows up'][si])];
  if(si===0){const P=g.plot({x:70,y:80,w:340,h:340,xr:[-1,7],yr:[-1,7],ticks:true,nx:8,ny:8});s.push(P.svg,g.vec(P,0,0,3,2,'blue','v = [3, 2]'),g.vec(P,0,0,1,4,'orange','w = [1, 4]'),g.vec(P,3,2,4,6,'orange','',{dash:1,op:.5}),g.vec(P,0,0,4,6,'green','v + w',{dash:1}));
    s.push(g.panel(460,90,'A vector is…',['an arrow from the origin, or','a list of numbers: [3, 2]','','a house: [m², rooms, age]','a word: 768 embedding numbers','','v + w = [4, 6] (tip to tail)','2·v = [6, 4] (stretch)'],'blue'))}
  else if(si===1){const P=g.plot({x:70,y:80,w:340,h:340,xr:[-1,5],yr:[-1,5],ticks:true,nx:6,ny:6});const a=[4,1],b=[2,3];s.push(P.svg,g.vec(P,0,0,a[0],a[1],'blue','a'),g.vec(P,0,0,b[0],b[1],'orange','b'));
    const k=(a[0]*b[0]+a[1]*b[1])/(a[0]**2+a[1]**2);s.push(`<line x1="${P.sx(b[0])}" y1="${P.sy(b[1])}" x2="${P.sx(a[0]*k)}" y2="${P.sy(a[1]*k)}" style="stroke:var(--faint);stroke-dasharray:4 4"/>`,g.C(P.sx(a[0]*k),P.sy(a[1]*k),5,'green'));
    const cos=(a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b);
    s.push(g.panel(460,90,'Dot product',['a·b = 4·2 + 1·3 = 11','    = ‖a‖ ‖b‖ cos θ','‖a‖ = √17 ≈ 4.12, ‖b‖ = √13 ≈ 3.61',`cos θ = 11 / 14.9 ≈ ${cos.toFixed(2)}`,'','same direction → cos ≈ 1','perpendicular → 0','opposite → −1','→ cosine similarity of embeddings'],'orange'))}
  else if(si===2){const P=g.plot({x:60,y:80,w:330,h:330,xr:[-3,3],yr:[-3,3],grid:false});const Q=g.plot({x:470,y:80,w:330,h:330,xr:[-3,3],yr:[-3,3],grid:false});s.push(P.svg,Q.svg);
    const M=[[1.5,.6],[.2,1]],tf=(x,y)=>[M[0][0]*x+M[0][1]*y,M[1][0]*x+M[1][1]*y];
    for(let i=-2;i<=2;i++){s.push(P.line([[i,-2],[i,2]],'gray',{op:.4}),P.line([[-2,i],[2,i]],'gray',{op:.4}));s.push(Q.line([tf(i,-2),tf(i,2)],'purple',{op:.5}),Q.line([tf(-2,i),tf(2,i)],'purple',{op:.5}))}
    s.push(g.vec(P,0,0,1,0,'blue','e₁'),g.vec(P,0,0,0,1,'orange','e₂'),g.vec(Q,0,0,...tf(1,0),'blue','Ae₁'),g.vec(Q,0,0,...tf(0,1),'orange','Ae₂'),g.A(400,245,460,245,{c:'edge',l:'A',lt:'purple'}),g.T(470,440,'A = [[1.5, 0.6], [0.2, 1.0]] · columns = where e₁, e₂ land',{cls:'m'}))}
  else if(si===3){const P=g.plot({x:70,y:80,w:330,h:330,xr:[-3,3],yr:[-3,3],grid:false});s.push(P.svg);const M=[[2,1],[1,2]];
    for(let k=0;k<16;k++){const t=k/16*2*Math.PI,x=Math.cos(t),y=Math.sin(t);const X=M[0][0]*x+M[0][1]*y,Y=M[1][0]*x+M[1][1]*y;const eig=Math.abs(Math.abs(x)-Math.abs(y))<.08;s.push(g.vec(P,0,0,X*.9,Y*.9,eig?'red':'gray',eig?'':'',{op:eig?1:.35,w:eig?2.6:1.4}))}
    s.push(g.T(P.sx(2),P.sy(2.1),'λ = 3',{cls:'b',c:'red'}),g.T(P.sx(.6),P.sy(-1.2),'λ = 1',{cls:'b',c:'red'}));
    s.push(g.panel(450,90,'Eigenvectors: Av = λv',['A = [[2, 1], [1, 2]] turns most','vectors; these two only stretch','','[1, 1]  → × 3   (λ = 3)','[1, −1] → × 1   (λ = 1)','','covariance matrix eigenvectors','= principal components (PCA)','PageRank = top eigenvector'],'red'))}
  else if(si===4){const r=U.rng(4);const sv=[9,5.5,2.2,.9,.5,.3,.2,.1];s.push(g.bars(80,120,330,220,sv,{c:sv.map((v,i)=>i<3?'purple':'gray'),labels:sv.map((v,i)=>'σ'+(i+1)),fmt:v=>v}),g.T(80,100,'singular values of a 8×8 data matrix',{cls:'b'}));
    s.push(g.panel(460,90,'SVD: A = U Σ Vᵀ',['works for ANY matrix (any shape)','U, V: rotations · Σ: stretches σ₁ ≥ σ₂ ≥ …','','keep the top k → A ≈ Uₖ Σₖ Vₖᵀ','the BEST rank-k approximation','(Eckart–Young theorem)','','here k = 3 keeps ~96% of the energy','(Σσᵢ² of the top 3 / total)'],'purple'))}
  else s.push(LIST(g,[['Linear layer','y = Wx + b: every neuron is a dot product','blue'],['Attention','QKᵀ: dot products between every token pair','orange'],['Embeddings','similar meaning → high cosine similarity','green'],['PCA','eigenvectors of the covariance matrix','purple'],['LoRA','weight update ΔW = BA, a rank-r matrix','red']]));
  return s.join('')},
steps:[
 {k:'setup',t:'Vectors',short:'Vectors',m:{obj:'vector',shape:'d numbers'},
  b:'A <b>vector</b> is a list of numbers, which you can also picture as an arrow. A customer with features [age, visits, spend] is a vector; so is a word embedding with 768 numbers.\n\nVectors add tip to tail and scale by multiplying each number. Almost every ML input, output and parameter is a vector or a stack of them.'},
 {k:'math',t:'The dot product',short:'Dot product',m:{obj:'a·b',shape:'scalar'},
  b:'Multiply matching entries and add: a·b = Σ aᵢbᵢ. Geometrically it equals ‖a‖ ‖b‖ cos θ, so it measures how much two vectors point the same way.\n\nDivide by both lengths and you get <b>cosine similarity</b>, between −1 and 1. That one number powers semantic search, recommendations and attention scores.'},
 {k:'insight',t:'A matrix transforms space',short:'Matrices',m:{obj:'matrix A',shape:'m × n'},
  b:'A <b>matrix</b> is a function on vectors: Ax rotates, stretches, shears or projects x. Its columns tell you where the basic directions land, and multiplying matrices composes the transformations.\n\nA neural-network layer is exactly this, y = Wx + b, followed by a non-linearity. Stacking layers stacks transformations.'},
 {k:'technique',t:'Eigenvectors',short:'Eigen',m:{obj:'Av = λv',shape:'n directions'},
  b:'Most vectors change direction when multiplied by A. <b>Eigenvectors</b> keep their direction and are only scaled by their <b>eigenvalue</b> λ.\n\nFor a covariance matrix, the eigenvectors are the directions of greatest spread: these are the principal components of PCA (lesson 9.4). Google’s original PageRank was the top eigenvector of the web’s link matrix.'},
 {k:'technique',t:'SVD and low rank',short:'SVD',m:{obj:'A = UΣVᵀ',shape:'rank k'},
  b:'The <b>singular value decomposition</b> splits any matrix into rotation × stretch × rotation. The stretches σ₁ ≥ σ₂ ≥ … say how important each direction is.\n\nKeeping only the top k gives the best possible rank-k approximation. This idea underlies PCA, recommender matrix factorisation, image compression and LoRA, which learns a low-rank weight update (lesson 14.9).'},
 {k:'recap',t:'Where it shows up',short:'Uses',
  b:'Linear layers are matrix–vector products; attention is a big matrix of dot products; embeddings are compared with cosine similarity; PCA uses eigenvectors; LoRA and compression use low rank.\n\nIf you can picture a matrix as “a transformation” and a dot product as “how aligned”, most model diagrams become readable.'}
]});

/* ======================================================= calculus */
ML.add({id:'calculus-chain-rule',title:'Calculus for ML: Gradients & the Chain Rule',min:12,lvl:'Beginner',
sub:'Derivatives as slopes, gradients as the steepest-uphill direction, and the chain rule that makes backpropagation possible.',
keys:'calculus derivative slope gradient partial derivative chain rule jacobian backpropagation automatic differentiation autodiff hessian curvature',
learn:['A derivative is a local slope','Partial derivatives and the gradient vector','The chain rule for nested functions','Automatic differentiation and curvature'],
cheat:['f′(x) = limit of (f(x+h) − f(x)) / h: the slope at x.','Gradient ∇f = vector of partial derivatives; points steepest uphill. Gradient descent steps along −∇f.','Chain rule: d/dx f(g(x)) = f′(g(x))·g′(x). Backprop = chain rule applied layer by layer, from the loss backwards.','Frameworks (PyTorch, JAX) compute gradients automatically (reverse-mode autodiff). Second derivative / Hessian = curvature.'],
met:[['val','Value','hash'],['slope','Slope','chart']],
hero:2,
draw(si,g){const s=[H(g,['A derivative is a slope','Gradients in many dimensions','The chain rule','Automatic differentiation','Curvature'][si])];
  if(si===0){const f=x=>.25*x*x*x-1.2*x+2,df=x=>.75*x*x-1.2;const P=g.plot({x:70,y:80,w:440,h:340,xr:[-3,3],yr:[-1,6],ticks:true});s.push(P.svg,P.fn(f,'blue',{w:2.5}));
    [-2,0,1.6].forEach((x0,i)=>{const c=['orange','green','red'][i];s.push(P.line([[x0-.8,f(x0)-.8*df(x0)],[x0+.8,f(x0)+.8*df(x0)]],c,{w:2}),g.C(P.sx(x0),P.sy(f(x0)),6,c),g.T(P.sx(x0)+8,P.sy(f(x0))-10,`slope ${df(x0).toFixed(2)}`,{cls:'b',c}))});
    s.push(g.panel(560,90,'Derivative f′(x)',['zoom in until the curve','looks like a line;','its slope is f′(x)','','f′ > 0: going up','f′ < 0: going down','f′ = 0: flat (min / max)'],'blue'))}
  else if(si===1){const P=g.plot({x:70,y:70,w:360,h:360,xr:[-3,3],yr:[-3,3],grid:false});const f=(x,y)=>x*x+2*y*y;s.push(P.svg);
    [.5,1.5,3,5,8].forEach(c=>{const pts=[];for(let k=0;k<=64;k++){const t=k/64*2*Math.PI;pts.push([Math.sqrt(c)*Math.cos(t),Math.sqrt(c/2)*Math.sin(t)])}s.push(P.line(pts,'purple',{op:.6}))});
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(!i&&!j)continue;const gx=2*i*.18,gy=4*j*.18*.5;s.push(g.vec(P,i,j,i-gx,j-gy,'orange','',{hs:5,w:1.6}))}
    s.push(g.panel(470,80,'f(x, y) = x² + 2y²',['∂f/∂x = 2x   ∂f/∂y = 4y','∇f = [2x, 4y]','','∇f points steepest UPHILL','orange arrows: −∇f, the','gradient-descent step','(lesson 6.3)','','a model has millions of','parameters → a gradient','with millions of entries'],'orange'))}
  else if(si===2){s.push(g.box(110,200,90,56,'x = 2','gray'),g.A(155,200,235,200),g.box(300,200,120,56,'u = 3x','blue',{sub:'u = 6'}),g.A(360,200,440,200),g.box(510,200,120,56,'y = u²','purple',{sub:'y = 36'}),g.A(570,200,650,200),g.box(700,200,90,56,'loss','red'));
    s.push(g.A(440,250,360,250,{c:'orange',curve:-20,l:'dy/du = 2u = 12',lt:'orange'}),g.A(235,250,155,250,{c:'orange',curve:-20,l:'du/dx = 3',lt:'orange'}));
    s.push(g.panel(110,320,'Chain rule',['dy/dx = dy/du × du/dx = 12 × 3 = 36','','backpropagation = this, layer by layer, starting at the loss','each layer multiplies the incoming gradient by its own local derivative'],'orange',{w:640}))}
  else if(si===3){s.push(g.R(60,85,400,200,{fill:'var(--soft)',stroke:'var(--edge)',sw:1.4,rx:10}),g.TL(76,110,['import torch','w = torch.tensor(2.0, requires_grad=True)','loss = (3 * w) ** 2','loss.backward()      # reverse-mode autodiff','print(w.grad)        # tensor(36.)'],{lh:24,size:11}));
    s.push(g.panel(500,85,'Autodiff',['records every operation','in a graph on the way forward,','then applies the chain rule','backwards: one backward pass','≈ cost of ~2 forward passes,','whatever the number of','parameters'],'blue'),g.T(60,330,'no symbolic algebra, no finite differences: exact gradients for any program built from differentiable ops',{cls:'m'}))}
  else{const P=g.plot({x:70,y:80,w:380,h:320,xr:[-3,3],yr:[0,6],grid:false});s.push(P.svg,P.fn(x=>.3*x*x+.5,'green',{w:2.5}),P.fn(x=>2.5*x*x+.5,'red',{w:2.5,from:-1.48,to:1.48}),g.T(P.sx(-2.9),P.sy(3.6),'flat bowl: small 2nd derivative',{cls:'b',c:'green'}),g.T(P.sx(-.6),P.sy(5.6),'steep bowl',{cls:'b',c:'red'}));
    s.push(g.panel(490,90,'Second derivative / Hessian',['how fast the slope changes','= curvature','','steep valley: small steps needed','flat valley: big steps OK','different curvature per direction','→ why Adam rescales each','parameter (lesson 10.3)'],'green'))}
  return s.join('')},
steps:[
 {k:'setup',t:'A derivative is a slope',short:'Derivative',m:{val:'f(x)',slope:'f′(x)'},
  b:'The <b>derivative</b> f′(x) is the slope of f at a point: how much the output changes per tiny change in the input. Positive means going up, negative means going down, zero means a flat spot such as a minimum.\n\nTraining a model means finding parameters where the loss is at a minimum, so slopes tell us which way to move.'},
 {k:'technique',t:'Gradients in many dimensions',short:'Gradient',m:{val:'f(x, y)',slope:'∇f = [2x, 4y]'},
  b:'With many inputs, take a <b>partial derivative</b> for each one while holding the others fixed. Stack them into the <b>gradient</b> ∇f: a vector pointing in the direction of steepest increase.\n\nGradient descent (lesson 6.3) steps the opposite way, −∇f. A neural network’s gradient has one entry per parameter: billions for an LLM.'},
 {k:'math',t:'The chain rule',short:'Chain rule',m:{val:'y = (3x)²',slope:'dy/dx = 36'},
  n:['Forward: compute each intermediate value','Backward: start with dloss/dy','Multiply by each local derivative','Arrive at the gradient for x'],
  b:'Models are functions of functions. The <b>chain rule</b> says the derivative of a composition is the product of the local derivatives: d/dx f(g(x)) = f′(g(x)) · g′(x).\n\n<b>Backpropagation</b> (lesson 10.2) is the chain rule run backwards through the network, reusing intermediate results so every parameter’s gradient comes out of a single backward pass.'},
 {k:'solution',t:'Automatic differentiation',short:'Autodiff',m:{slope:'w.grad = 36'},
  b:'You never write derivatives by hand. Frameworks such as PyTorch and JAX record the operations of the forward pass and apply the chain rule automatically: <b>reverse-mode automatic differentiation</b>.\n\nOne backward pass costs about as much as a couple of forward passes, however many parameters there are. That efficiency is what makes training huge models feasible.'},
 {k:'insight',t:'Curvature',short:'Curvature',m:{slope:'f″(x)'},
  b:'The <b>second derivative</b> (the Hessian matrix in many dimensions) measures curvature: how quickly the slope changes. In steep, narrow valleys a large step overshoots; in flat ones small steps crawl.\n\nLoss surfaces have very different curvature in different directions. Adaptive optimisers like Adam (lesson 10.3) partly compensate by scaling each parameter’s step separately.'}
]});

/* ======================================================= information theory */
ML.add({id:'information-theory',title:'Information Theory: Entropy, Cross-Entropy & KL',min:12,lvl:'Intermediate',
sub:'Measuring surprise and uncertainty: the quantities behind classification losses, LLM perplexity, decision trees and RLHF.',
keys:'information theory entropy surprise bits cross-entropy loss kl divergence relative entropy perplexity mutual information information gain',
learn:['Surprise and entropy, measured in bits','Cross-entropy: the loss of classifiers and LLMs','KL divergence: the gap between two distributions','Perplexity, information gain and mutual information'],
cheat:['Surprise of an event = −log₂ p. Entropy H(p) = Σ −p log p = average surprise.','Cross-entropy H(p, q) = Σ −p log q: average surprise when reality is p but you predict q. Classification and LLM loss.','KL(p‖q) = H(p, q) − H(p) ≥ 0, zero only when q = p; not symmetric.','Perplexity = e^(cross-entropy in nats): "as unsure as choosing among N options". Information gain (trees) and mutual information = entropy reduction.'],
met:[['h','Entropy / CE','hash'],['unit','Unit','info']],
hero:1,
draw(si,g){const s=[H(g,['Surprise and entropy','Cross-entropy','KL divergence','Perplexity and information gain'][si])];
  if(si===0){const P=g.plot({x:70,y:80,w:360,h:320,xr:[0,1],yr:[0,1.05],ticks:true,xl:'p(heads)',yl:'entropy (bits)'});s.push(P.svg,P.fn(p=>p<=0||p>=1?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p)),'purple',{w:2.6,from:.001,to:.999}),g.C(P.sx(.5),P.sy(1),6,'purple'),g.T(P.sx(.5),P.sy(1)+18,'fair coin: 1 bit',{a:'middle',cls:'b'}),g.C(P.sx(.95),P.sy(.286),6,'orange'),g.T(P.sx(.93),P.sy(.286)-10,'0.29 bits',{a:'end',cls:'b',c:'orange'}));
    s.push(g.panel(480,90,'Surprise = −log₂ p',['p = 1/2  → 1 bit','p = 1/8  → 3 bits','p = 1    → 0 bits (no news)','','Entropy H = Σ −p log₂ p','= AVERAGE surprise','= minimum bits per symbol','to encode outcomes'],'purple'))}
  else if(si===1){const cls=['cat','dog','fox','owl'],p=[0,1,0,0],qa=[.1,.7,.15,.05],qb=[.3,.25,.25,.2];s.push(g.T(80,100,'true label: dog',{cls:'b'}));
    [[qa,'model A (confident, right)','green'],[qb,'model B (unsure)','orange']].forEach(([q,l,c],r)=>{const x=80+r*390;s.push(g.T(x,135,l,{cls:'b',c}),g.bars(x,150,300,150,q,{c:q.map((v,i)=>i===1?c:'gray'),labels:cls,max:1,fmt:v=>v.toFixed(2)}),g.T(x,345,`loss = −log q(dog) = −ln ${q[1]} = ${(-Math.log(q[1])).toFixed(2)}`,{cls:'b'}))});
    s.push(g.T(80,400,'cross-entropy H(p, q) = Σ −p log q; with a one-hot label it is just −log(probability given to the right answer)',{cls:'m'}))}
  else if(si===2){const xs=U.range(41).map(i=>i/40*6-3);const pn=x=>Math.exp(-x*x/2),qn=x=>Math.exp(-((x-1)**2)/(2*1.5*1.5))/1.5;const P=g.plot({x:70,y:80,w:420,h:300,xr:[-3,3],yr:[0,1.1],grid:false});
    s.push(P.svg,P.fn(pn,'blue',{w:2.5}),P.fn(qn,'orange',{w:2.5}),g.T(P.sx(-1.9),P.sy(.75),'p (reality)',{cls:'b',c:'blue'}),g.T(P.sx(1.6),P.sy(.6),'q (model)',{cls:'b',c:'orange'}));
    s.push(g.panel(530,90,'KL(p ‖ q)',['= Σ p log (p / q)','= H(p, q) − H(p)','= extra surprise from using q','','≥ 0, = 0 only if q = p','KL(p‖q) ≠ KL(q‖p)','','used in: VAEs, distillation,','the RLHF "stay close" penalty'],'orange'))}
  else s.push(LIST(g,[['Perplexity','e^(cross-entropy): "choosing among N words" (lower = better)','purple'],['Information gain','entropy drop from a tree split (lesson 8.1)','green'],['Mutual information','how much knowing X reduces uncertainty in Y','blue'],['Label smoothing','soften one-hot targets → less over-confidence','orange'],['Compression = prediction','a better LM = fewer bits per character','red']]));
  return s.join('')},
steps:[
 {k:'setup',t:'Surprise and entropy',short:'Entropy',m:{h:'1 bit (fair coin)',unit:'bits'},
  b:'An unlikely event is more surprising, and Shannon measured surprise as −log₂ p bits. <b>Entropy</b> is the average surprise of a distribution: a fair coin has 1 bit, a 95/5 coin only about 0.29 bits, a certain outcome 0.\n\nEntropy is also the minimum average number of bits needed to encode outcomes, which ties prediction to compression.'},
 {k:'math',t:'Cross-entropy: the standard loss',short:'Cross-entropy',m:{h:'0.36 vs 1.39 nats',unit:'nats (ln)'},
  b:'<b>Cross-entropy</b> H(p, q) = Σ −p log q is the average surprise when reality follows p but you predict q. With a one-hot label it reduces to −log of the probability the model gave the right answer.\n\nThis is the loss for logistic regression (lesson 7.2), every classifier with a softmax, and LLM pretraining, where the “label” is the actual next token.'},
 {k:'technique',t:'KL divergence',short:'KL',m:{h:'KL ≥ 0'},
  b:'<b>KL divergence</b> KL(p‖q) = H(p, q) − H(p) is the extra surprise caused by using q instead of the true p. It is never negative and is zero only when the distributions match. It is not symmetric, so it is not a true distance.\n\nKL appears in VAEs, knowledge distillation (matching a teacher’s distribution), and RLHF, where a KL penalty keeps the tuned model close to the original.'},
 {k:'recap',t:'Perplexity and information gain',short:'Uses',m:{h:'perplexity = e^CE'},
  b:'<b>Perplexity</b> is e raised to the cross-entropy: a perplexity of 10 means the model is as unsure as if choosing uniformly among 10 tokens. <b>Information gain</b>, the entropy drop after a split, is how decision trees choose questions. <b>Mutual information</b> measures how much one variable tells you about another.\n\nA model that predicts text better also compresses it better: the two are the same problem.'}
]});

/* ======================================================= feature engineering */
ML.add({id:'feature-engineering',title:'Feature Engineering',min:12,lvl:'Beginner',
sub:'Turning raw tables, dates, text and events into inputs a model can use: encoding, scaling, interactions, aggregates and time features.',
keys:'feature engineering encoding one-hot target encoding scaling standardization log transform binning interaction features aggregation rfm date features cyclical encoding text features tf-idf missing values',
learn:['Numeric transforms: scaling, logs, bins','Encoding categories','Aggregates, ratios and time-based features','What to engineer and what to leave to the model'],
cheat:['Scale for distance/gradient models (kNN, SVM, linear, NN); trees don’t care. Log-transform skewed money/counts.','Categories: one-hot (few levels), target/mean encoding with out-of-fold fitting (many levels), or embeddings.','Biggest wins usually: aggregates per entity (RFM: recency, frequency, monetary), ratios, time since X, rolling windows.','Dates: day-of-week, month, holiday flags; cyclical sin/cos for hour/month. Fit every transform on training folds only (leakage, lesson 6.6).'],
met:[['type','Feature type','layers'],['for','Helps','target']],
hero:2,
draw(si,g){const s=[H(g,['Numeric transforms','Encoding categories','Aggregates: the big wins','Time and text features','What to engineer'][si])];
  if(si===0){const r=U.rng(5);const v=U.range(300).map(()=>Math.exp(U.gauss(r)*.9+4));const hist=(a,lo,hi,n)=>{const h=Array(n).fill(0);a.forEach(x=>{const i=Math.floor((x-lo)/(hi-lo)*n);if(i>=0&&i<n)h[i]++});return h};
    s.push(g.T(80,100,'spend (raw): long right tail',{cls:'b'}),g.bars(80,115,320,200,hist(v,0,600,20),{c:'orange',fmt:false,gap:2}),g.T(460,100,'log(spend): roughly bell-shaped',{cls:'b'}),g.bars(460,115,320,200,hist(v.map(Math.log),1,7,20),{c:'green',fmt:false,gap:2}));
    s.push(g.panel(80,350,'Numeric toolkit',['standardise (x − mean) / sd → for kNN, SVM, linear models, neural nets (trees don’t need it)','log / Box-Cox for skewed money & counts · clip or winsorise outliers · bins for non-linear effects'],'yellow',{w:700}))}
  else if(si===1){s.push(g.heat(150,120,[[1,0,0],[0,1,0],[0,0,1],[1,0,0]],{rows:['Jakarta','Surabaya','Bandung','Jakarta'],cols:['JKT','SBY','BDG'],cs:40,vals:true,dp:0,c:'blue'}),g.T(150,95,'one-hot',{cls:'b'}));
    s.push(g.heat(460,120,[[.32],[.18],[.25],[.32]],{rows:['Jakarta','Surabaya','Bandung','Jakarta'],cols:['avg conv'],cs:40,c:'orange'}),g.T(400,95,'target (mean) encoding',{cls:'b'}));
    s.push(g.panel(560,110,'Choosing',['few levels → one-hot','many levels (SKU, zip) →','  target encoding, fitted','  OUT-OF-FOLD (else leakage)','  or frequency / hashing','neural nets → learned','  embeddings (lesson 12.2)'],'blue'))}
  else if(si===2){s.push(g.heat(90,120,[[1,1,0,0,1],[0,0,0,1,0],[1,1,1,1,1]],{rows:['cust A','cust B','cust C'],cols:['W1','W2','W3','W4','W5'],cs:34,vals:false,c:'green'}),g.T(90,95,'raw events (visits per week)',{cls:'b'}),g.A(280,170,340,170));
    s.push(g.heat(420,120,[[1,3,.6],[2,1,.2],[1,5,1]],{rows:['A','B','C'],cols:['recency','freq','monetary'],cs:52,c:'orange',fmt:v=>v}),g.T(420,95,'per-customer features',{cls:'b'}));
    s.push(g.panel(90,300,'Aggregates usually beat clever models',['per entity: count, sum, mean, max, last value, days since last event (RFM)','ratios: spend per visit, conversion rate · rolling windows: last 7 / 30 / 90 days','always computed AS OF the prediction date, using only past data'],'green',{w:720}))}
  else if(si===3){const P=g.plot({x:80,y:90,w:280,h:280,xr:[-1.2,1.2],yr:[-1.2,1.2],grid:false,title:'hour as (sin, cos): 23:00 sits next to 00:00'});s.push(P.svg);for(let h=0;h<24;h++){const t=h/24*2*Math.PI;s.push(g.C(P.sx(Math.sin(t)),P.sy(Math.cos(t)),h%6?4:7,h>=22||h<=1?'red':'blue'));if(h%6===0)s.push(g.T(P.sx(Math.sin(t)*1.0)+10,P.sy(Math.cos(t)*1.0)+4,h+':00',{cls:'m'}))}
    s.push(g.panel(420,90,'Time & text',['dates → day of week, month,','  holiday / payday flags,','  days to an event','cyclical → sin & cos','','text → length, keyword flags,','  TF-IDF, or embeddings','  from a pretrained model','  (lesson 15.2)'],'purple'))}
  else s.push(LIST(g,[['Domain knowledge','"days since last purchase" beats any algorithm tweak','green'],['Trees','handle scale & interactions; still need aggregates','yellow'],['Linear models','need transforms, interactions and encodings by hand','blue'],['Deep nets','learn features from raw text/images, less from small tables','purple'],['Leakage check','no feature may use information from after the prediction','red']]));
  return s.join('')},
steps:[
 {k:'setup',t:'Numeric transforms',short:'Numbers',m:{type:'numeric',for:'linear, kNN, NN'},
  b:'Models see numbers, and how you present them matters. <b>Standardise</b> features for distance- and gradient-based models (kNN, SVM, linear models, neural nets); trees don’t need it. <b>Log</b>-transform skewed quantities like money and counts, and clip extreme outliers.\n\nBinning can capture non-linear effects for linear models, at the cost of some detail.'},
 {k:'technique',t:'Encoding categories',short:'Categories',m:{type:'categorical',for:'all models'},
  b:'<b>One-hot</b> encoding gives each level its own 0/1 column: fine for a handful of levels. For hundreds of levels (product IDs, postcodes), <b>target encoding</b> replaces each level with its average outcome, but it must be computed out-of-fold or it leaks the label.\n\nAlternatives: frequency encoding, hashing, or learned embeddings in neural networks.'},
 {k:'insight',t:'Aggregates are the big wins',short:'Aggregates',m:{type:'aggregates (RFM)',for:'tabular models'},
  b:'On real business data, the largest gains usually come from summarising event histories per entity: <b>recency, frequency, monetary</b> value (RFM), counts and sums over rolling windows, ratios like spend per visit, and time since the last event.\n\nCompute each one <b>as of the prediction date</b>, using only data available then. Otherwise you leak the future (lesson 6.6).'},
 {k:'technique',t:'Time and text features',short:'Time & text',m:{type:'dates, text',for:'seasonality'},
  b:'From dates: day of week, month, holidays, paydays, days until an event. For cyclical values like hour or month, use sin and cos so that 23:00 sits next to midnight.\n\nFrom text: simple counts and keyword flags, TF-IDF vectors, or embeddings from a pretrained model, which often work best with little effort.'},
 {k:'recap',t:'What to engineer',short:'Strategy',
  b:'Domain knowledge beats algorithm tweaks: “days since last purchase” often matters more than the model choice. Linear models need the most hand-made features; gradient-boosted trees handle scale and interactions but still benefit from aggregates; deep nets learn features from raw text and images.\n\nFor every feature, ask: would I actually know this value at prediction time?'}
]});

/* ======================================================= LP / IP */
ML.add({id:'linear-integer-programming',title:'Optimisation: Linear & Integer Programming',min:13,lvl:'Intermediate',
sub:'When the decision itself is the output: allocate budgets, schedule shifts and route deliveries under constraints, with LP and MIP solvers.',
keys:'linear programming integer programming mixed integer milp mip optimization operations research objective constraints feasible region simplex branch and bound solver highs or-tools gurobi pulp budget allocation scheduling',
learn:['Decisions, an objective and constraints','The feasible region and why the optimum is at a corner','Integer decisions and branch-and-bound','Combining ML predictions with optimisation'],
cheat:['LP: maximise/minimise a linear objective subject to linear constraints; continuous variables. Solved fast (simplex, interior point).','The optimum of an LP lies at a vertex of the feasible region.','MIP: some variables must be integers (yes/no, counts) → NP-hard in general, solved by branch-and-bound + cuts; good solvers handle large real problems.','Predict-then-optimise: ML forecasts demand/response → solver chooses actions. Tools: HiGHS, OR-Tools, Gurobi, PuLP, Pyomo.'],
met:[['prob','Problem','target'],['opt','Optimum','check']],
hero:1,
draw(si,g){const s=[H(g,['Formulating a problem','The feasible region','Integer decisions','Predict, then optimise'][si])];
  if(si===0){s.push(g.panel(70,90,'Ad budget: TikTok (x) vs Meta (y), in $k',['maximise   leads = 30x + 20y','subject to','  x + y ≤ 10          (total budget)','  x ≤ 6               (TikTok inventory cap)','  y ≥ 2               (keep brand presence)','  x, y ≥ 0'],'blue',{w:420}),g.panel(530,90,'Three ingredients',['decision variables','  what you control','objective','  what you maximise / minimise','constraints','  limits that must hold'],'green'));
    s.push(g.T(70,380,'If the objective and constraints are linear, this is a linear program (LP).',{cls:'b'}))}
  else if(si===1){const P=g.plot({x:80,y:70,w:360,h:360,xr:[0,11],yr:[0,11],ticks:true,nx:11,ny:11,xl:'x: TikTok $k',yl:'y: Meta $k'});s.push(P.svg);
    s.push(g.poly([[P.sx(0),P.sy(2)],[P.sx(6),P.sy(2)],[P.sx(6),P.sy(4)],[P.sx(0),P.sy(10)]],'green',.25,{stroke:1}));
    s.push(P.line([[0,10],[10,0]],'blue'),P.line([[6,0],[6,11]],'orange'),P.line([[0,2],[11,2]],'purple'));
    [[0,2],[6,2],[6,4],[0,10]].forEach(([x,y])=>s.push(g.C(P.sx(x),P.sy(y),5,'gray')));s.push(g.C(P.sx(6),P.sy(4),8,'red'),g.T(P.sx(6)+10,P.sy(4)-8,'optimum (6, 4): 260 leads',{cls:'b',c:'red'}));
    s.push(P.line([[2,10],[8.67,0]],'red',{op:.4}));
    s.push(g.panel(480,80,'Why a corner',['constraints cut out a polygon','(the feasible region)','','the objective is a flat slope;','push its level line as far as','possible → it leaves at a vertex','','corners: (0,2)=40 (6,2)=220','(6,4)=260 ✓ (0,10)=200'],'green'))}
  else if(si===2){s.push(g.box(430,100,170,44,'LP relaxation: 7.4 trucks','gray',{fs:11}));[[260,'trucks ≤ 7','blue',190],[600,'trucks ≥ 8','orange',190]].forEach(([x,l,c,y])=>s.push(g.A(430,122,x,y-22),g.box(x,y,160,44,l,c,{fs:11})));
    [[170,'cost 9.1k ✓','green'],[350,'infeasible','red']].forEach(([x,l,c])=>s.push(g.A(260,212,x,268),g.box(x,290,130,40,l,c,{fs:10.5})));s.push(g.A(600,212,600,268),g.box(600,290,140,40,'cost 9.4k (worse)','gray',{fs:10.5}));
    s.push(g.panel(80,350,'Mixed-integer programming (MIP)',['yes/no and whole-number decisions (open a store? how many staff?) make problems NP-hard in general','branch-and-bound: solve relaxed LPs, split on fractional values, prune branches that cannot win'],'orange',{w:720}))}
  else s.push(LIST(g,[['1. Predict','ML forecasts demand, response curves, travel times','blue'],['2. Formulate','variables, objective, business constraints','purple'],['3. Solve','HiGHS / OR-Tools (free), Gurobi, CPLEX (commercial)','orange'],['4. Check','sensitivity: which constraints bind? shadow prices','yellow'],['5. Act & learn','run it, measure, feed outcomes back','green']]));
  return s.join('')},
steps:[
 {k:'setup',t:'Formulating a problem',short:'Formulate',m:{prob:'max 30x + 20y',opt:'—'},
  b:'Many business questions are not “predict” but “decide”: how to split a budget, staff shifts, route trucks. <b>Mathematical optimisation</b> writes them down as decision variables, an objective to maximise or minimise, and constraints that must hold.\n\nWhen everything is linear, it is a <b>linear program</b> (LP). Here: split $10k between two ad channels to maximise leads under caps and minimums.'},
 {k:'insight',t:'The feasible region',short:'Feasible region',m:{prob:'LP, 2 variables',opt:'(6, 4) → 260 leads'},
  b:'Each constraint cuts the plane in half; together they leave a polygon of allowed decisions, the <b>feasible region</b>. The objective is a tilted plane, so pushing it as high as possible always ends at a <b>corner</b>.\n\nThe simplex method walks from corner to corner; interior-point methods cut through the middle. Modern solvers handle millions of variables.'},
 {k:'technique',t:'Integer decisions',short:'Integers',m:{prob:'MIP',opt:'7 trucks, 9.1k'},
  b:'Real decisions are often whole numbers or yes/no: open a branch or not, how many staff. That makes a <b>mixed-integer program</b> (MIP), which is much harder in general.\n\n<b>Branch-and-bound</b> solves the relaxed LP, then splits on fractional values (≤ 7 or ≥ 8), pruning branches that cannot beat the best solution found. Good solvers still solve large practical problems in seconds to minutes.'},
 {k:'recap',t:'Predict, then optimise',short:'Pipeline',m:{prob:'ML + solver'},
  b:'ML and optimisation work together: models predict demand, response curves or travel times; the solver turns those predictions into the best feasible plan. Check which constraints bind and how much relaxing them is worth (shadow prices).\n\nFree solvers: HiGHS and Google OR-Tools; commercial: Gurobi and CPLEX. Modelling layers: PuLP, Pyomo, CVXPY.'}
]});

/* ======================================================= Gaussian processes */
ML.add({id:'gaussian-processes',title:'Gaussian Processes & Bayesian Optimisation',min:13,lvl:'Advanced',
sub:'A distribution over functions that gives predictions with honest uncertainty, and uses it to find the best settings in as few expensive trials as possible.',
keys:'gaussian process gp kernel rbf squared exponential length scale posterior mean variance uncertainty bayesian optimization acquisition function expected improvement ucb hyperparameter tuning surrogate model',
learn:['A prior over smooth functions, set by a kernel','The posterior: mean and uncertainty after seeing data','Kernels and their hyperparameters','Bayesian optimisation with acquisition functions'],
cheat:['GP: any finite set of function values is jointly Gaussian; the kernel k(x, x′) says how similar nearby outputs are.','Posterior: exact mean and variance at every x; uncertainty shrinks near data, grows away from it.','RBF kernel: length scale ℓ (wiggliness) and variance; fit by maximising marginal likelihood. Cost O(n³) → fine up to ~10k points.','Bayesian optimisation: fit GP to trials, pick next x by an acquisition function (Expected Improvement, UCB) balancing explore/exploit.'],
met:[['pts','Observations','db'],['unc','Uncertainty','alert']],
hero:1,
setup(){const r=U.rng(11);this.f=x=>Math.sin(x)+.3*Math.sin(3*x)+.1*x;this.X=[-3.5,-1.2,.8,2.5,4];this.Y=this.X.map(x=>this.f(x)+U.gauss(r)*.05)},
gp(X,Y,ell=1,sf=1,sn=.05){const k=(a,b)=>sf*sf*Math.exp(-((a-b)**2)/(2*ell*ell));const n=X.length;const K=X.map((a,i)=>X.map((b,j)=>k(a,b)+(i===j?sn*sn:0)));
  const inv=M=>{const n=M.length,A=M.map((r,i)=>[...r,...r.map((_,j)=>i===j?1:0)]);for(let i=0;i<n;i++){let p=A[i][i];for(let j=0;j<2*n;j++)A[i][j]/=p;for(let r=0;r<n;r++)if(r!==i){const f=A[r][i];for(let j=0;j<2*n;j++)A[r][j]-=f*A[i][j]}}return A.map(r=>r.slice(n))};
  const Ki=n?inv(K):[];const al=Ki.map(r=>r.reduce((s,v,j)=>s+v*Y[j],0));
  return x=>{const ks=X.map(a=>k(x,a));const m=ks.reduce((s,v,i)=>s+v*al[i],0);const v=sf*sf-ks.reduce((s,v,i)=>s+v*Ki[i].reduce((t,w,j)=>t+w*ks[j],0),0);return [m,Math.sqrt(Math.max(v,1e-9))]}},
draw(si,g){const s=[H(g,['A prior over functions','The posterior','Kernels set the shape','Bayesian optimisation'][si])];
  const band=(P,fn,c)=>{const up=[],lo=[];for(let i=0;i<=80;i++){const x=-5+i/8;const [m,sd]=fn(x);up.push([P.sx(x),P.sy(m+2*sd)]);lo.push([P.sx(x),P.sy(m-2*sd)])}return g.poly([...up,...lo.reverse()],c,.18)};
  if(si===0){const P=g.plot({x:70,y:80,w:500,h:320,xr:[-5,5],yr:[-3,3],grid:false,xl:'x',yl:'f(x)'});s.push(P.svg,band(P,()=>[0,1],'blue'));
    const r=U.rng(2);for(let k=0;k<4;k++){const pts=[];let ph=[r()*6,r()*6,r()*6],a=[U.gauss(r),U.gauss(r)*.6,U.gauss(r)*.4];for(let i=0;i<=80;i++){const x=-5+i/8;pts.push([x,(a[0]*Math.sin(x*.8+ph[0])+a[1]*Math.sin(x*1.3+ph[1])+a[2]*Math.sin(x*2+ph[2]))*.8])}s.push(P.line(pts,['purple','orange','green','red'][k],{op:.75}))}
    s.push(g.panel(600,90,'GP prior',['before data: any smooth','function is plausible','band = mean ± 2 sd','','kernel k(x, x′):','nearby x → similar f(x)'],'blue'))}
  else if(si===1||si===2){const ells=si===1?[1]:[.4,2.5];const P=g.plot({x:70,y:80,w:500,h:320,xr:[-5,5],yr:[-3,3],grid:false,xl:'x',yl:'f(x)'});s.push(P.svg);
    ells.forEach((ell,i)=>{const fn=this.gp(this.X,this.Y,ell);const c=si===1?'blue':['orange','purple'][i];s.push(band(P,fn,c));const pts=[];for(let j=0;j<=80;j++){const x=-5+j/8;pts.push([x,fn(x)[0]])}s.push(P.line(pts,c,{w:2.4}))});
    s.push(P.fn(this.f,'gray',{cls:'dash'}));this.X.forEach((x,i)=>s.push(g.C(P.sx(x),P.sy(this.Y[i]),6,'red')));
    s.push(si===1?g.panel(600,90,'After 5 points',['mean: best guess (blue)','band: ± 2 sd','','narrow near data,','wide in the gaps','','dashed: true function'],'blue'):g.panel(600,90,'Length scale ℓ',['orange ℓ = 0.4:','  wiggly, reverts fast','purple ℓ = 2.5:','  smooth, confident','','fit ℓ by maximising the','marginal likelihood','other kernels: Matérn,','periodic, linear, sums'],'orange'))}
  else{const X=[-3.5,-1.2,2.5,4],Y=X.map(this.f),fn=this.gp(X,Y,1);const P=g.plot({x:70,y:92,w:500,h:210,xr:[-5,5],yr:[-2.5,2.5],grid:false,title:'GP surrogate of an expensive objective (e.g. validation score vs learning rate)'});s.push(P.svg,band(P,fn,'blue'));
    const pts=[],ucb=[];for(let j=0;j<=80;j++){const x=-5+j/8,[m,sd]=fn(x);pts.push([x,m]);ucb.push([x,m+2*sd])}s.push(P.line(pts,'blue',{w:2.4}));X.forEach((x,i)=>s.push(g.C(P.sx(x),P.sy(Y[i]),6,'red')));
    const best=ucb.reduce((a,b)=>b[1]>a[1]?b:a);const Q=g.plot({x:70,y:330,w:500,h:110,xr:[-5,5],yr:[0,4.5],grid:false,title:'acquisition: upper confidence bound (mean + 2 sd)'});s.push(Q.svg,Q.line(ucb.map(([x,u])=>[x,u+1.6]),'orange',{w:2.2}),g.C(Q.sx(best[0]),Q.sy(best[1]+1.6),7,'orange'),`<line x1="${P.sx(best[0])}" y1="${P.y}" x2="${P.sx(best[0])}" y2="${Q.y+Q.h}" style="stroke:var(--orange);stroke-dasharray:5 4"/>`);
    s.push(g.panel(600,80,'The loop',['1. fit GP to trials so far','2. maximise acquisition','   (EI or UCB) → next x','3. run the expensive trial','4. repeat','','explores where unsure,','exploits where promising','(like bandits, lesson 3.4)'],'orange'))}
  return s.join('')},
steps:[
 {k:'setup',t:'A prior over functions',short:'Prior',m:{pts:'0',unc:'wide everywhere'},
  b:'A <b>Gaussian process</b> is a probability distribution over functions. Any finite set of function values is jointly Gaussian, with correlations set by a <b>kernel</b>: points close in x get similar f(x).\n\nBefore seeing data, many smooth functions are plausible. The band shows the mean ± 2 standard deviations.'},
 {k:'solution',t:'The posterior',short:'Posterior',m:{pts:'5',unc:'small near data'},
  b:'Conditioning on observations gives an exact <b>posterior</b>: a mean prediction and an uncertainty at every x. The band pinches near observed points and widens in the gaps and beyond the data.\n\nThis honest “I don’t know here” is the main reason to use a GP: ideal for small, expensive datasets in science, engineering and calibration.'},
 {k:'tradeoff',t:'Kernels set the shape',short:'Kernels',m:{pts:'5',unc:'depends on ℓ'},
  b:'The kernel encodes assumptions. The RBF kernel has a <b>length scale</b> ℓ: short means wiggly functions that revert to the prior quickly; long means smooth, confident extrapolation. Matérn, periodic and linear kernels, and their sums, express other shapes.\n\nKernel hyperparameters are fitted by maximising the marginal likelihood. Exact GPs cost O(n³), so they suit up to roughly ten thousand points; sparse approximations go further.'},
 {k:'technique',t:'Bayesian optimisation',short:'Bayes opt',m:{pts:'4 trials',unc:'guides the next trial'},
  n:['Fit a GP to the trials so far','Compute the acquisition function','Run the trial at its maximum','Refit and repeat'],
  b:'When each evaluation is expensive (training a model, running a lab experiment, an ad test), fit a GP as a cheap <b>surrogate</b> and choose the next trial with an <b>acquisition function</b> such as Expected Improvement or the Upper Confidence Bound.\n\nIt explores uncertain regions and exploits promising ones, finding good settings in far fewer trials than grid or random search. Hyperparameter tuners (lesson 6.8) use this idea or close relatives such as TPE.'}
]});

/* ======================================================= ML forecasting */
ML.add({id:'ml-forecasting',title:'Forecasting with Machine Learning',min:13,lvl:'Intermediate',
sub:'Beyond ARIMA: lag features with gradient boosting, global models across many series, deep and foundation forecasting models, and honest backtesting.',
keys:'forecasting machine learning lag features rolling window gradient boosting lightgbm global model m5 backtesting rolling origin walk-forward deepar n-beats tft patchtst timesfm chronos foundation model probabilistic forecast quantile hierarchical',
learn:['Forecasting as supervised learning with lag features','Global models over thousands of series','Backtesting without leaking the future','Deep, foundation and probabilistic forecasts'],
cheat:['Turn a series into rows: target y(t+h), features = lags, rolling means, calendar, promotions, prices.','One "global" GBDT across all SKUs/stores often beats per-series ARIMA (LightGBM won the M5 retail competition).','Backtest with rolling-origin (walk-forward) splits, never random K-fold; compare against a seasonal-naive baseline.','Deep: DeepAR, N-BEATS, TFT, PatchTST. Foundation (zero-shot): TimesFM, Chronos, Moirai. Report quantiles (P10/P50/P90) for planning.'],
met:[['model','Model','chart'],['eval','Evaluation','check']],
hero:1,
setup(){const r=U.rng(8);this.y=U.range(84).map(t=>20+t*.12+6*Math.sin(t/7*2*Math.PI)+(t%30>25?8:0)+U.gauss(r)*1.6)},
draw(si,g){const s=[H(g,['Forecasting as supervised learning','Global models','Backtesting','Deep & foundation models','Probabilistic forecasts'][si])];const y=this.y;
  if(si===0){const P=g.plot({x:70,y:80,w:440,h:200,xr:[0,84],yr:[5,50],grid:false,xl:'day',yl:'sales'});s.push(P.svg,P.line(y.map((v,t)=>[t,v]),'blue'));const t0=60;s.push(g.R(P.sx(t0-7),P.y,P.sx(t0)-P.sx(t0-7),P.h,{fill:'var(--orange)',op:.15}),g.C(P.sx(t0+1),P.sy(y[t0+1]),6,'red'),g.T(P.sx(t0+2),P.sy(y[t0+1])-10,'target y(t+1)',{cls:'b',c:'red'}),g.T(P.sx(t0-7),P.y-6,'lags',{cls:'b',c:'orange'}));
    s.push(g.heat(150,345,[[.5,.62,.58,.7,0],[.62,.58,.7,.66,1]],{rows:['row t','row t+1'],cols:['lag1','lag7','mean7','dow','promo'],cs:58,c:'orange',vals:false}),g.T(150,322,'each time step becomes one training row',{cls:'b'}),g.panel(560,90,'Features',['lags: y(t−1), y(t−7), …','rolling mean / sd','calendar: dow, month,','  holidays, paydays','known future: price,','  promo, events','→ any regressor, often','  LightGBM / XGBoost'],'orange'))}
  else if(si===1){s.push(g.panel(70,90,'Local: one model per series',['10,000 SKUs × stores → 10,000 ARIMA fits','each sees only its own short history','new products: nothing to learn from'],'gray',{w:330}),g.panel(450,90,'Global: one model for all',['stack every series into one table','add series features (category, store)','learns shared seasonality & promo','effects; new SKUs borrow strength'],'green',{w:340}));
    s.push(g.hbars(70,260,700,[['seasonal naive',1.0],['per-series ETS / ARIMA',.92],['global LightGBM',.8],['ensemble of top methods',.77]],{c:['gray','blue','green','purple'],lw:200,max:1.1,fmt:v=>v.toFixed(2)+' (rel. error)',rh:34}),g.T(70,420,'illustrative, in the spirit of M5 (2020), where gradient-boosted global models dominated the accuracy track',{cls:'m'}))}
  else if(si===2){for(let f=0;f<4;f++){const yy=110+f*56;s.push(g.T(60,yy+20,'fold '+(f+1),{cls:'b'}),g.R(130,yy,300+f*90,30,{fill:'var(--blue)',op:.55,rx:3}),g.R(130+300+f*90,yy,90,30,{fill:'var(--orange)',op:.75,rx:3}))}
    s.push(g.T(130,95,'train (past)',{cls:'b',c:'blue'}),g.T(600,95,'test (next period)',{cls:'b',c:'orange'}),g.panel(60,350,'Rolling-origin (walk-forward) backtest',['never shuffle time: random K-fold trains on the future · features must be computable at forecast time','always beat a seasonal-naive baseline · metric to match the decision: WAPE, MASE, pinball loss'],'yellow',{w:740}))}
  else if(si===3)s.push(LIST(g,[['DeepAR','RNN, probabilistic, global across series (Amazon)','blue'],['N-BEATS / N-HiTS','stacked MLP blocks: trend + seasonality','purple'],['TFT','attention + known future inputs, interpretable','orange'],['PatchTST','transformer on patches of the series','red'],['Foundation models','TimesFM, Chronos, Moirai: zero-shot, no training','green']]),g.T(60,450,'deep models shine with many related series and rich covariates; on small data, GBDTs and classics remain strong',{cls:'m'}));
  else{const P=g.plot({x:70,y:80,w:520,h:320,xr:[50,98],yr:[5,55],grid:false,xl:'day',yl:'sales'});s.push(P.svg,P.line(y.slice(50).map((v,t)=>[t+50,v]),'blue'));
    const m=t=>20+t*.12+6*Math.sin(t/7*2*Math.PI);const band=(z,c,op)=>{const up=[],lo=[];for(let t=84;t<=98;t++){const w=1.6*z*Math.sqrt(1+(t-84)*.35);up.push([P.sx(t),P.sy(m(t)+w)]);lo.push([P.sx(t),P.sy(m(t)-w)])}return g.poly([...up,...lo.reverse()],c,op)};
    s.push(band(1.28,'orange',.18),band(.5,'orange',.25),P.line(U.range(15).map(i=>[84+i,m(84+i)]),'orange',{w:2.4}));s.push(g.panel(620,90,'Quantiles',['P50: the median plan','P10–P90: 80% band','','stock to P80–P90 if','stock-outs are costly','','train with pinball','(quantile) loss'],'orange'))}
  return s.join('')},
steps:[
 {k:'setup',t:'Forecasting as supervised learning',short:'Lag features',m:{model:'any regressor',eval:'—'},
  b:'Classical methods (lesson 4.2) model a single series. The ML approach turns forecasting into ordinary regression: each time step becomes a row whose target is the value h steps ahead, and whose features are <b>lags</b>, rolling statistics, calendar effects and known future inputs such as price or promotions.\n\nAny regressor can then be used, most often gradient-boosted trees (lesson 8.3).'},
 {k:'solution',t:'Global models',short:'Global',m:{model:'one LightGBM for all series'},
  b:'With thousands of products and stores, fitting one model per series wastes data. A <b>global model</b> stacks all series into one table with series-level features, learning shared seasonality and promotion effects. New products borrow strength from similar ones.\n\nIn the M5 retail forecasting competition (2020), gradient-boosted global models dominated the accuracy track.'},
 {k:'problem',t:'Backtesting honestly',short:'Backtest',m:{eval:'rolling origin'},
  b:'Random K-fold cross-validation trains on the future and leaks. Use <b>rolling-origin</b> (walk-forward) backtests: train on the past, test on the next period, slide forward, repeat.\n\nAlways compare against a <b>seasonal-naive</b> baseline (same day last week). Choose a metric that matches the business decision, such as WAPE or MASE, or pinball loss for quantiles.'},
 {k:'technique',t:'Deep and foundation models',short:'Deep models',m:{model:'DeepAR · TFT · TimesFM'},
  b:'Deep forecasters include <b>DeepAR</b> (probabilistic RNN), <b>N-BEATS</b>/N-HiTS (stacked MLP blocks), the <b>Temporal Fusion Transformer</b> (attention with known future inputs) and <b>PatchTST</b>. <b>Foundation models</b> such as TimesFM, Chronos and Moirai are pretrained on huge collections of series and forecast new ones zero-shot.\n\nThey shine with many related series and rich covariates; on small datasets, gradient boosting and classical models stay competitive.'},
 {k:'recap',t:'Probabilistic forecasts',short:'Quantiles',m:{model:'quantile forecasts',eval:'pinball loss'},
  b:'Plans need ranges, not just a point. Forecast quantiles (P10, P50, P90) by training with <b>pinball loss</b> or using probabilistic models. Stock to a high quantile when stock-outs are costly, a lower one when holding cost dominates.\n\nFor product–store–region hierarchies, reconcile forecasts so the levels add up.'}
]});
})();
