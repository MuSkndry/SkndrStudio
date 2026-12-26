// The playful layer: dots that scatter, a grid that behaves like cloth, a jelly pointer, and projects thrown by a shaken mouse.
// One loop drives all of it, and it stops as soon as everything is at rest.
const FX=(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const jobs=new Set();let raf=0,last=0;
const loop=t=>{const dt=Math.min(.034,(t-last)/1000||.016);last=t;for(const j of[...jobs])if(!j(dt,t))jobs.delete(j);raf=jobs.size?requestAnimationFrame(loop):0};
const go=j=>{jobs.add(j);if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
const P={x:-999,y:-999,vx:0,vy:0,sp:0}; // the pointer, in the window

/* ---------- the mark in dots, inside the banner ---------- */
const dots=(()=>{
  let cv,g,box,W=0,H=0,D=1,n=0,x,y,hx,hy,vx,vy,size=0,shape=[],ink='#fff',on=false,over=null,cx=0,cy=0,R=0,spot=null,big=false;
  function sample(){const c=document.createElement('canvas'),N=innerWidth>860?58:46,s=8;c.width=N*s;c.height=N*s;const q=c.getContext('2d',{willReadFrequently:true});q.scale(N*s/93,N*s/93);q.translate(-69,-66.5);q.fill(new Path2D(GEO.icon));const d=q.getImageData(0,0,N*s,N*s).data;shape=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0;for(const[u,v]of[[2,2],[6,2],[4,4],[2,6],[6,6]])a+=d[((j*s+v)*N*s+i*s+u)*4+3]>127;if(a>=3)shape.push([(i+.5)/N-.5,(j+.5)/N-.5])}
    n=shape.length;x=new Float32Array(n);y=new Float32Array(n);hx=new Float32Array(n);hy=new Float32Array(n);vx=new Float32Array(n);vy=new Float32Array(n);return N}
  let N=0;
  function layout(){const r=box.getBoundingClientRect();if(!r.width)return;const was=n;if(!n)N=sample();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,W>860?1.5:2);cv.width=W*D;cv.height=H*D;
    const wide=W>720,rtl=document.documentElement.dir==='rtl';R=wide?Math.min(H*.74,W*.36):Math.min(H*.5,W*.62);cx=wide?(rtl?W*.27:W*.73):W/2;cy=wide?H*.5:H*.32;
    // a banner with a portrait keeps a small place for the mark above its title
    if(spot&&spot.isConnected&&!big){const s=spot.getBoundingClientRect(),b=spot.closest('.sl').getBoundingClientRect();R=s.width;cx=s.left-b.left+R/2;cy=s.top-b.top+R/2}else if(spot){R=Math.min(H,W)*.78;cx=W/2;cy=H/2}
    size=R/N;
    for(let i=0;i<n;i++){hx[i]=cx+shape[i][0]*R;hy[i]=cy+shape[i][1]*R;if(!was||still){x[i]=hx[i];y[i]=hy[i]}}if(on){still?draw():go(tick)}}
  function draw(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.fillStyle=ink;const s=size*(size<4?.88:.74);for(let i=0;i<n;i++){const d=Math.abs(x[i]-hx[i])+Math.abs(y[i]-hy[i]),z=s*(1+Math.min(1.3,d/170));g.fillRect(x[i]-z/2,y[i]-z/2,z,z)}}
  function tick(dt){if(!on)return false;let e=0;const k=70,c=Math.exp(-6.2*dt),rr=innerWidth>860?105:80;
    for(let i=0;i<n;i++){let ax=(hx[i]-x[i])*k,ay=(hy[i]-y[i])*k;
      if(over){const dx=x[i]-over.x,dy=y[i]-over.y,d=Math.hypot(dx,dy)||1;if(d<rr){const f=(1-d/rr)**2*17000;ax+=dx/d*f+over.vx*(1-d/rr)*16;ay+=dy/d*f+over.vy*(1-d/rr)*16}}
      vx[i]=(vx[i]+ax*dt)*c;vy[i]=(vy[i]+ay*dt)*c;x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;e+=vx[i]*vx[i]+vy[i]*vy[i]}
    if(over){over.vx*=.8;over.vy*=.8}draw();if(e/n<.6){if(!over){x.set(hx);y.set(hy);draw()}return false}return true}
  return{init(c,b){cv=c;box=b;g=c.getContext('2d');layout();
      const at=e=>{const r=box.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
      box.addEventListener('pointermove',e=>{if(!on||still)return;const[a,b]=at(e),o=over||{x:a,y:b};over={x:a,y:b,vx:(a-o.x)*30,vy:(b-o.y)*30};go(tick)},{passive:true});
      for(const k of['pointerleave','pointercancel'])box.addEventListener(k,()=>over=null);box.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')over=null})},
    show(v,color,place){on=v;ink=color||ink;if(place!==spot){spot=place;if(n)this.layout()}cv.style.opacity=v?1:0;if(v&&n){still?draw():go(tick)}},
    hit(px,py,p=1500){if(still||!on)return;for(let i=0;i<n;i++){const dx=x[i]-px,dy=y[i]-py,d=Math.hypot(dx,dy)||1,f=p*Math.exp(-d/190)*(.6+Math.random()*.8);vx[i]+=dx/d*f;vy[i]+=dy/d*f}go(tick)},
    onMark:(px,py)=>on&&Math.abs(px-cx)<R*.6&&Math.abs(py-cy)<R*.6,
    // the dots leave the small icon of the loader and grow into the big mark
    from(px,py,s,hold){if(still||!on)return;if(hold){big=true;layout();setTimeout(()=>{big=false;layout()},hold)}for(let i=0;i<n;i++){x[i]=px+shape[i][0]*s;y[i]=py+shape[i][1]*s;const a=Math.random()*6.28,f=Math.random()*900;vx[i]=Math.cos(a)*f;vy[i]=Math.sin(a)*f}go(tick)},
    layout,get at(){return[cx,cy]}}})();

/* ---------- the grid of the page behaves like cloth near the mouse ---------- */
const cloth=(()=>{
  const cv=document.getElementById('cloth'),K=22,G=40;if(!mouse||still||innerWidth<861){cv.remove();return{hit(){},paint(){}}}
  const M=K+1,g=cv.getContext('2d',{alpha:false}),D=Math.min(2,devicePixelRatio||1),dx=new Float32Array(M*M),dy=new Float32Array(M*M),vx=new Float32Array(M*M),vy=new Float32Array(M*M);
  cv.width=cv.height=K*G*D;cv.style.width=cv.style.height=K*G+'px';let ox=1e9,oy=0,bg,ln,live=false,mx=0,my=0,shown=false;
  const paint=()=>{const s=getComputedStyle(document.documentElement);bg=s.getPropertyValue('--bg').trim();ln=s.getPropertyValue('--ln').trim();if(shown)draw()};
  function place(){const nx=Math.round(mx/G)-K/2,ny=Math.max(0,Math.round(my/G)-K/2);if(nx===ox&&ny===oy)return;const sx=nx-ox,sy=ny-oy;
    for(const a of[dx,dy,vx,vy]){const b=a.slice();for(let j=0;j<M;j++)for(let i=0;i<M;i++){const u=i+sx,v=j+sy;a[j*M+i]=u>=0&&u<M&&v>=0&&v<M?b[v*M+u]:0}}
    ox=nx;oy=ny;cv.style.transform=`translate(${ox*G}px,${oy*G}px)`}
  const px=[],py=[];
  function draw(){g.setTransform(D,0,0,D,0,0);g.fillStyle=bg;g.fillRect(0,0,K*G,K*G);
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=j*M+i,q=Math.min(i,j+(oy===0?99:0),K-i,K-j),m=Math.min(1,q/4);px[k]=i*G+.5+dx[k]*m;py[k]=j*G+.5+dy[k]*m}
    const lx=mx-ox*G,ly=my-oy*G;if(live){g.fillStyle='#4169e1';for(let j=0;j<K;j++)for(let i=0;i<K;i++){const d=Math.hypot((i+.5)*G-lx,(j+.5)*G-ly);if(d<170){const k=j*M+i;g.globalAlpha=(1-d/170)**2*.3;g.beginPath();g.moveTo(px[k],py[k]);g.lineTo(px[k+1],py[k+1]);g.lineTo(px[k+M+1],py[k+M+1]);g.lineTo(px[k+M],py[k+M]);g.fill()}}g.globalAlpha=1}
    g.strokeStyle=ln;g.lineWidth=1;g.beginPath();
    for(let j=0;j<K;j++){g.moveTo(px[j*M],py[j*M]);for(let i=1;i<M;i++)g.lineTo(px[j*M+i],py[j*M+i])}
    for(let i=0;i<K;i++){g.moveTo(px[i],py[i]);for(let j=1;j<M;j++)g.lineTo(px[j*M+i],py[j*M+i])}g.stroke()}
  function tick(dt){let e=0;const c=Math.exp(-4.6*dt),lx=mx-ox*G,ly=my-oy*G,push=Math.min(1.5,.5+P.sp*.55);
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=j*M+i;let ax=-dx[k]*150,ay=-dy[k]*150;
      // neighbours pull on each other, so a push travels
      let sx=0,sy=0,q=0;if(i){sx+=dx[k-1];sy+=dy[k-1];q++}if(i<K){sx+=dx[k+1];sy+=dy[k+1];q++}if(j){sx+=dx[k-M];sy+=dy[k-M];q++}if(j<K){sx+=dx[k+M];sy+=dy[k+M];q++}ax+=(sx-q*dx[k])*95;ay+=(sy-q*dy[k])*95;
      if(live){const ux=i*G+dx[k]-lx,uy=j*G+dy[k]-ly,d=Math.hypot(ux,uy)||1;if(d<210){const f=(1-d/210)**2*11000*push;ax+=ux/d*f;ay+=uy/d*f}}
      vx[k]=(vx[k]+ax*dt)*c;vy[k]=(vy[k]+ay*dt)*c;dx[k]+=vx[k]*dt;dy[k]+=vy[k]*dt;e=Math.max(e,Math.abs(vx[k])+Math.abs(vy[k]),live?0:Math.abs(dx[k])*4)}
    draw();if(e<1.2){if(!live){cv.style.opacity=0;shown=false;dx.fill(0);dy.fill(0);vx.fill(0);vy.fill(0)}return false}return true}
  const wake=()=>{if(!shown){shown=true;cv.style.opacity=1}go(tick)};paint();
  addEventListener('scroll',()=>{if(live){live=false;go(tick)}},{passive:true});document.documentElement.addEventListener('pointerleave',()=>{live=false;if(shown)go(tick)});
  return{paint,move(){if(document.querySelector('dialog[open]'))return;mx=P.x+scrollX;my=P.y+scrollY;live=true;place();wake()},
    hit(p=900){if(!shown)return;const lx=mx-ox*G,ly=my-oy*G;for(let k=0;k<M*M;k++){const ux=(k%M)*G-lx,uy=(k/M|0)*G-ly,d=Math.hypot(ux,uy)||1,f=p*Math.exp(-d/130);vx[k]+=ux/d*f;vy[k]+=uy/d*f}wake()}}})();

/* ---------- a jelly drop follows the mouse, stretches with speed and names what a press will do ---------- */
const blob=(()=>{const el=document.getElementById('blob');if(!mouse||still){el.remove();return{move(){}}}
  const dot=el.firstChild,tag=el.lastChild;let x=0,y=0,vx=0,vy=0,lab='',first=true;
  function tick(dt){const k=260,c=Math.exp(-25*dt);vx=(vx+(P.x-x)*k*dt)*c;vy=(vy+(P.y-y)*k*dt)*c;x+=vx*dt*4;y+=vy*dt*4;const s=Math.min(1.5,Math.hypot(vx,vy)/420),a=Math.atan2(vy,vx);
    el.style.transform=`translate(${x}px,${y}px)`;dot.style.transform=`rotate(${a}rad) scale(${1+s},${1-s*.38})`;return Math.abs(P.x-x)+Math.abs(P.y-y)+Math.abs(vx)+Math.abs(vy)>.6}
  return{move(t){if(first){x=P.x;y=P.y;first=false}el.classList.add('on');const h=t&&t.closest?t.closest('[data-cur]'):null,l=h?FX.words[h.dataset.cur]||'':'';if(l!==lab){lab=l;if(l)tag.textContent=l;el.classList.toggle('say',!!l)}el.classList.toggle('dim',!l&&!!(t&&t.closest&&t.closest('button,a,textarea,.card')));go(tick)},hide(){el.classList.remove('on')}}})();
document.documentElement.addEventListener('pointerleave',()=>blob.hide&&blob.hide());

/* ---------- the picture that follows the mouse over the list ---------- */
const peek=(()=>{const el=document.getElementById('peek');if(!mouse||still){el.remove();return{show(){},hide(){}}}
  let x=0,y=0,r=0,on=false;function tick(dt){const f=1-Math.exp(-11*dt),dx=P.x-x,dy=P.y-y;x+=dx*f;y+=dy*f;r+=(Math.max(-14,Math.min(14,dx*.09))-r)*f;el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;return Math.abs(dx)+Math.abs(dy)>.3||Math.abs(r)>.2}
  return{show(src,c){if(!on){x=P.x;y=P.y}on=true;el.classList.add('on');let im=[...el.children].find(i=>i.dataset.s===src);if(!im){im=new Image();im.dataset.s=src;im.src=src;im.style.background=c;el.append(im);if(el.children.length>8)el.firstChild.remove()}else el.append(im);im.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0)'}],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'});go(tick)},move(){if(on)go(tick)},hide(){on=false;el.classList.remove('on')}}})();

/* ---------- a shaken mouse, or a tap on the mark, throws the projects ---------- */
let busy=0;const toss=(px,py)=>{const now=performance.now();if(still||now-busy<1400||!FX.covers.length)return;busy=now;SND.play('toss');const box=document.getElementById('toss'),w=innerWidth>860?128:84,floor=innerHeight-10;
  const list=FX.covers.slice(0,16).map((c,i)=>{const e=new Image();e.src=c.src;const h=w*c.h/c.w;e.style.cssText=`width:${w}px;height:${h}px;background:${c.color}`;box.append(e);const a=-Math.PI/2+(Math.random()-.5)*2.3,v=(innerWidth>860?1150:900)*(.55+Math.random()*.65);return{e,h,x:px-w/2,y:py-h/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:0,vr:(Math.random()-.5)*620,b:0,t:0}});
  go(dt=>{let any=false;for(const o of list){if(!o.e)continue;any=true;o.t+=dt;o.vy+=2300*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=o.vr*dt;
      if((o.x<0&&o.vx<0)||(o.x>innerWidth-w&&o.vx>0))o.vx*=-.7;
      if(o.y>floor-o.h&&o.vy>0&&o.b<3){o.y=floor-o.h;o.vy*=-.52;o.vx*=.8;o.vr*=-.55;o.b++;if(o.b===1)SND.play('drop',list.indexOf(o)%7,55)}
      if(o.y>innerHeight+260){o.e.remove();o.e=null;continue}
      o.e.style.transform=`translate(${o.x}px,${o.y}px) rotate(${o.r}deg) scale(${Math.min(1,o.t*7)})`}return any})};

let turns=[],dir=0,lt=0;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const t=e.timeStamp,dt=Math.max(1,t-lt),dx=e.clientX-P.x,dy=e.clientY-P.y;if(P.x>-900){P.sp=P.sp*.7+Math.hypot(dx,dy)/dt*.3;
    const s=Math.abs(dx)>6?Math.sign(dx):0;if(s&&s!==dir){dir=s;if(P.sp>1.1)turns.push(t);turns=turns.filter(q=>t-q<750);if(turns.length>=5&&!document.querySelector('dialog[open]')){turns=[];toss(e.clientX,e.clientY);cloth.hit(1500)}}}
  lt=t;P.x=e.clientX;P.y=e.clientY;cloth.move&&cloth.move();blob.move(e.target);peek.move&&peek.move()},{passive:true});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')cloth.hit()},{passive:true});

/* ---------- cards lean towards the mouse ---------- */
const tilt=(el,inner=el,k=5)=>{if(!mouse||still)return;el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;inner.style.transform=`perspective(1100px) rotateX(${-y*k}deg) rotateY(${x*k}deg)`},{passive:true});el.addEventListener('pointerleave',()=>inner.style.transform='')};
return{dots,cloth,blob,peek,toss,tilt,mouse,still,words:{},covers:[]}})();
