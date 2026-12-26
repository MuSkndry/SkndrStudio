// A project's audience drawn as dots: the first followers are single dots, then every dot stands for 100 more.
// They pack like seeds while the number climbs, then settle into the project's own mark. Nothing runs once they rest.
const GROW=(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, GA=2.399963, PER=100;
const ease=x=>x<0?0:x>1?1:x*x*x*(x*(x*6-15)+10), clamp=x=>x<0?0:x>1?1:x;
// evenly spaced points inside the mark: the spacing is searched until enough of them fit
function points(d,n){const c=document.createElement('canvas').getContext('2d'),p=new Path2D(d),nums=d.match(/-?\d+(\.\d+)?/g).map(Number),xs=nums.filter((_,i)=>!(i%2)),ys=nums.filter((_,i)=>i%2),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const at=s=>{const o=[],h=s*.866;let r=0;for(let y=y0+s*.45;y<y1;y+=h,r++)for(let x=x0+(r%2?s*.5:0);x<x1;x+=s)if(c.isPointInPath(p,x,y))o.push([x,y]);return o};
  let a=1,b=(x1-x0)/4,best=at(a);for(let i=0;i<16;i++){const m=(a+b)/2,q=at(m);if(q.length>=n){a=m;best=q}else b=m}
  const k=2/Math.max(x1-x0,y1-y0),out=best.length-n,drop=new Set();for(let i=0;i<out;i++)drop.add(Math.floor((i+.5)*best.length/out));
  return{s:a*k,p:best.filter((_,i)=>!drop.has(i)).slice(0,n).map(([x,y])=>[(x-(x0+x1)/2)*k,(y-(y0+y1)/2)*k])}}
function make(cv,{from,to,shape,ink='#fff',first='#ffd166',onCount,onEnd}){
  const a=Math.max(1,Math.min(12,from)),n=a+Math.min(3000,Math.round(to/PER)),g=cv.getContext('2d'),seed=Array.from({length:n},(_,i)=>{const r=Math.sqrt((i+.5)/n),t=i*GA;return[Math.cos(t)*r,Math.sin(t)*r]});
  // each dot takes the free place nearest to it, so the change of shape reads as one move
  let goal=null;function aim(){if(goal)return;let m=null;if(shape)try{m=points(shape,n)}catch(e){}if(!m||m.p.length<n){goal={s:1.7/Math.sqrt(n),p:seed.map(([x,y])=>[x*.95,y*.95])};return}
    const by=(q,f)=>q.map((_,i)=>i).sort((i,j)=>f(q[i])-f(q[j])),cols=Math.round(Math.sqrt(n)),A=by(seed,p=>p[0]),B=by(m.p,p=>p[0]),out=[];for(let i=0;i<n;i+=cols){const u=A.slice(i,i+cols).sort((x,y)=>seed[x][1]-seed[y][1]),v=B.slice(i,i+cols).sort((x,y)=>m.p[x][1]-m.p[y][1]);u.forEach((x,k)=>out[x]=m.p[v[k]])}goal={s:m.s,p:out}}
  let W=0,H=0,D=1,raf=0,t0=0,state=0,seen=true,mx=-1e4,my=-1e4;const X=new Float32Array(n),Y=new Float32Array(n),VX=new Float32Array(n),VY=new Float32Array(n);
  const RISE=2900,HOLD=520,TURN=1100,ALL=HOLD+RISE+TURN+500;
  const size=()=>{const r=cv.getBoundingClientRect();if(!r.width)return false;D=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;return true};
  function dots(list,r){g.beginPath();for(const i of list){const x=X[i],y=Y[i],q=r(i);if(q<=0)continue;g.moveTo(x+q,y);g.arc(x,y,q,0,6.2832)}g.fill()}
  const early=[...Array(a).keys()],rest=[...Array(n-a).keys()].map(i=>i+a);
  function paint(r){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.fillStyle=ink;dots(rest,r);g.fillStyle=first;dots(early,i=>r(i)*1.25)}
  function pose(t){aim();const R=Math.min(W,H)*.46,cx=W/2,cy=H/2,k=clamp((t-HOLD)/RISE),e=k*k*(3-2*k),shown=a*Math.pow(n/a,e),pack=R/Math.sqrt(shown+1.5)*Math.sqrt(n),m0=HOLD+RISE;
    onCount&&onCount(k>=1?to:from*Math.pow(to/Math.max(1,from),e));
    const rs=R/Math.sqrt(shown+1.5)*.5,rg=goal.s*R*.4;
    for(let i=0;i<n;i++){const m=ease((t-m0-(goal.p[i][0]+1)*220)/TURN),x=seed[i][0]*pack,y=seed[i][1]*pack;X[i]=cx+x+(goal.p[i][0]*R-x)*m;Y[i]=cy+y+(goal.p[i][1]*R-y)*m}
    const mm=ease((t-m0)/(TURN+440)),base=rs+(rg-rs)*mm,pop=clamp(t/360);paint(i=>i<a?base*(t<HOLD?pop*(1+.5*Math.sin(pop*3.14)):1):base*Math.max(mm,clamp((shown-i)/Math.max(1,shown*.12))))}
  // at rest the dots move away from the pointer and come back
  function loose(){const R=Math.min(W,H)*.46,cx=W/2,cy=H/2,rad=Math.max(38,R*.3);let e=0;for(let i=0;i<n;i++){const gx=cx+goal.p[i][0]*R,gy=cy+goal.p[i][1]*R,dx=X[i]-mx,dy=Y[i]-my,d=Math.hypot(dx,dy);let ax=(gx-X[i])*.09,ay=(gy-Y[i])*.09;if(d<rad){const f=(1-d/rad)*3.4/(d||1);ax+=dx*f;ay+=dy*f}VX[i]=(VX[i]+ax)*.8;VY[i]=(VY[i]+ay)*.8;X[i]+=VX[i];Y[i]+=VY[i];e=Math.max(e,Math.abs(VX[i])+Math.abs(VY[i]))}
    paint(()=>goal.s*R*.4);return e>.04}
  function frame(now){raf=0;if(!cv.isConnected||!seen)return;if(state===1){if(!t0)t0=now;const t=now-t0;pose(t);if(t<ALL)raf=requestAnimationFrame(frame);else{state=2;VX.fill(0);VY.fill(0);onEnd&&onEnd()}}else if(state===2&&loose())raf=requestAnimationFrame(frame)}
  const go=()=>{if(!raf&&seen)raf=requestAnimationFrame(frame)};
  const api={play(){if(!size())return;if(still)return api.rest();aim();state=1;t0=0;go()},
    rest(){if(!size())return;aim();state=2;pose(1e6);onEnd&&onEnd()},
    start(){if(!size())return;pose(still?1e6:0);if(still){state=2;onEnd&&onEnd()}},
    layout(){if(!size())return;if(state===2)pose(1e6);else if(!state)pose(0)}};
  // off screen the picture waits; when it returns it goes on, or is shown finished
  new IntersectionObserver((v,o)=>{if(!cv.isConnected){o.disconnect();return}const s=v[v.length-1].isIntersecting;if(s===seen)return;seen=s;if(s&&state===1&&!t0)go();else if(s&&state===1){state=2;pose(1e6);onEnd&&onEnd()}}).observe(cv);
  if(!still){cv.addEventListener('pointermove',e=>{if(state!==2)return;const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;go()},{passive:true});for(const k of['pointerleave','pointerup','pointercancel'])cv.addEventListener(k,()=>{mx=my=-1e4;if(state===2)go()});cv.addEventListener('click',()=>{if(state===2)api.play()})}
  return api}
return{make,PER}})();
