// The first banner: a portrait with curved glass cards flying around it, one card for each project.
// Everything is drawn in one WebGL picture: far cards, the portrait, then near cards that blur what is behind them.
const ORBIT=(()=>{
const VS=`#version 300 es
in vec2 a;uniform float th,y,rad,roll,pop;uniform vec2 hs;uniform mat3 M;uniform vec3 C;uniform vec2 V;out vec2 q;out float z;
void main(){q=a*1.22;vec2 s=q*hs*pop;s=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*s;float g=th+s.x/rad;vec3 p=M*vec3(sin(g)*rad,y+s.y,cos(g)*rad);z=p.z;
float w=(3.6-p.z)/3.6;vec2 c=C.xy+vec2(p.x,-p.y)*C.z/w;vec2 n=vec2(c.x/V.x*2.-1.,1.-c.y/V.y*2.);gl_Position=vec4(n*w,-p.z*.1*w,w);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;in float z;uniform vec2 hs;uniform sampler2D T,B;uniform float side,on,A,th;uniform vec4 HR;uniform vec2 V;uniform vec3 bg;uniform float dpr;out vec4 o;
float sd(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;vec2 m=max(d,0.);return pow(pow(m.x,2.5)+pow(m.y,2.5),.4)+min(max(d.x,d.y),0.)-r;}
void main(){if(z*side<0.)discard;vec2 p=q*hs;float r=hs.y*.3,d=sd(p,hs,r),aa=fwidth(d)*.8,m=1.-smoothstep(-aa,aa,d);
float near=smoothstep(0.,.32,z);vec2 uv=q*.5+.5;uv.y=1.-uv.y;if(gl_FrontFacing)uv.x=1.-uv.x;vec4 t=texture(T,clamp(uv,0.,1.),-.5)*on;
vec2 s=vec2(gl_FragCoord.x,V.y*dpr-gl_FragCoord.y)/dpr,h=(s-HR.xy)/HR.zw;vec4 b=texture(B,clamp(h,0.,1.));b*=step(0.,h.x)*step(h.x,1.)*step(0.,h.y)*step(h.y,1.);
vec3 un=b.rgb+bg*(1.-b.a);float milk=mix(.38,.74,smoothstep(.45,.95,uv.y));
vec4 g=vec4(mix(mix(bg,un,near),vec3(1.),milk),mix(.5,1.,near));g.rgb*=g.a;
vec4 c=t*.97+g*(1.-t.a*.97);
// light: a bright rim, stronger towards the top left, and a soft sheen that slides as the card turns
vec2 nn=normalize(vec2(dFdx(d),dFdy(d))+1e-5);float rim=smoothstep(-.02,-.003,d);float lit=.35+.65*max(0.,dot(nn,normalize(vec2(-.6,.8))));c.rgb+=(vec3(1.)*c.a-c.rgb)*rim*lit*.95;
float w=uv.x*.8+uv.y*.6-.5-sin(th)*.9;c.rgb+=(vec3(1.)*c.a-c.rgb)*exp(-w*w*26.)*.2;
float far=smoothstep(.1,-1.,z);c.rgb=mix(c.rgb,bg*c.a,far*.5);c*=1.-far*.35;
vec2 so=p+vec2(0.,hs.y*.16);float sh=smoothstep(hs.y*.42,-hs.y*.3,sd(so,hs,r))*.3*near;
o=(c*m+vec4(0.,0.,0.,sh)*(1.-m*c.a))*A;}`;
const HV=`#version 300 es
in vec2 a;uniform vec4 HR;uniform vec2 V;out vec2 u;void main(){u=a*.5+.5;vec2 c=HR.xy+u*HR.zw;gl_Position=vec4(c.x/V.x*2.-1.,1.-c.y/V.y*2.,0.,1.);}`;
const HF=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D T;uniform float A;out vec4 o;void main(){o=texture(T,u,-.4)*A;}`;
const LV=`#version 300 es
in float a;uniform float y,rad;uniform mat3 M;uniform vec3 C;uniform vec2 V;out float z;void main(){vec3 p=M*vec3(sin(a)*rad,y,cos(a)*rad);z=p.z;float w=(3.6-p.z)/3.6;vec2 c=C.xy+vec2(p.x,-p.y)*C.z/w;gl_Position=vec4(vec2(c.x/V.x*2.-1.,1.-c.y/V.y*2.)*w,0.,w);}`;
const LF=`#version 300 es
precision highp float;in float z;uniform float side,A;out vec4 o;void main(){if(z*side<0.)discard;o=vec4(.09,.1,.12,1.)*.2*A;}`;
const N=26,TW=768,TH=512,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cv,gl,box,P={},buf={},head=null,ht,bt,cards=[],W=0,H=0,D=1,C=[0,0,1],HR=[0,0,1,1],on=false,vis=true,raf=0,last=0,ang=-2.3,vel=0,burst=1,mx=0,my=0,px=0,py=0,hot=null,drag=null,BG=[.94,.945,.95],rtl=true,frozen=false,M=[];
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const tex=(src,old)=>{const t=old||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function setup(){gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return false;P={c:prog(VS,FS),h:prog(HV,HF),l:prog(LV,LF)};const strip=[];for(let i=0;i<=N;i++)strip.push(i/N*2-1,-1,i/N*2-1,1);const ring=[];for(let i=0;i<=160;i++)ring.push(i/160*Math.PI*2);
  for(const[k,d]of[['c',strip],['h',[-1,-1,-1,1,1,-1,1,1]],['l',ring]]){buf[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW)}gl.enableVertexAttribArray(0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true}
function setHead(im){head=im;ht=tex(im,ht);// a tiny copy, softened, is what the glass shows of the face behind it
  const a=canvas(40,Math.round(40*im.naturalHeight/im.naturalWidth)),g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,a.width,a.height);const b=canvas(160,Math.round(160*a.height/a.width)),q=b.getContext('2d');q.imageSmoothingQuality='high';q.globalAlpha=.2;for(const[x,y]of[[0,0],[-5,0],[5,0],[0,-5],[0,5]]){q.globalAlpha=1/(1+['0,0','-5,0','5,0','0,-5','0,5'].indexOf(x+','+y));q.drawImage(a,x,y,b.width,b.height)}bt=tex(b,bt)}
// one card: the thumbnail melts into glass at the bottom, where the name sits
function paint(c){const k=canvas(TW,TH),g=k.getContext('2d'),im=c.im,r=Math.max(TW/im.naturalWidth,TH/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;g.imageSmoothingQuality='high';g.fillStyle=c.color;g.fillRect(0,0,TW,TH);g.drawImage(im,(TW-w)/2,(TH-h)/2,w,h);
  g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,TH*.56,0,TH*.82);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,TW,TH);g.globalCompositeOperation='source-over';
  g.direction=rtl?'rtl':'ltr';g.textAlign='start';const x=rtl?TW-50:50;g.fillStyle='#14151a';g.font='600 46px Readex, sans-serif';g.fillText(c.name,x,TH*.83,TW-100);g.fillStyle='rgba(20,21,26,.72)';g.font='400 29px Readex, sans-serif';g.fillText(c.kind,x,TH*.925,TW-100);c.t=tex(k,c.t);c.on=still||frozen?1:0;c.ready=true;kick()}
function layout(){const r=box.getBoundingClientRect();if(!r.width||!gl)return;W=r.width;H=r.height;const wide=W>720;D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);const ar=head?head.naturalWidth/head.naturalHeight:1.13;
  if(frozen){const h=H*.96,w=h*ar;HR=[W/2-w*.6,H-h,w,h];C=[W/2,H*.45,W*.335]}
  else if(wide){const h=H*.96,w=h*ar;HR=[W*.335-w*.6,H-h,w,h];C=[W*.335,H*.47,Math.min(W*.262,H*.56)]}
  else{const w=W*1.02,h=w/ar;HR=[W*.5-w*.6,H*.7-h,w,h];C=[W*.5,HR[1]+h*.47,W*.49]}
  // pictures and labels sit on two rows, a little uneven, so they feel in flight
  const n=cards.length;cards.forEach((c,i)=>{c.base=i/n*Math.PI*2+(frozen?.2:0);c.y=(i%2?-.2:.22)+Math.sin(i*2.4)*.06;c.rad=1+Math.sin(i*1.7)*.07;c.roll=Math.sin(i*3.1)*.05});kick()}
const mat=(p,r)=>{const a=Math.cos(p),b=Math.sin(p),c=Math.cos(r),s=Math.sin(r);return[c,s,0,-s*a,c*a,b,s*b,-c*b,a]};
const size=()=>{const w=W>720?.27:.33;return[w,w/1.5]};
function draw(t){const wide=W>720;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);M=mat(.4+py*.12,.13+px*.05);const c3=[C[0]+px*14,C[1]+py*8,C[2]*(.2+.8*burst)],hs=size();
  const L=cards.filter(c=>c.ready).map(c=>{const th=c.base+ang;return{c,th,y:c.y+Math.sin(t*.0007+c.base*3)*.022,z:Math.cos(th)}}).sort((a,b)=>a.z-b.z);
  const pass=side=>{gl.useProgram(P.l.p);let u=P.l.u;gl.bindBuffer(gl.ARRAY_BUFFER,buf.l);gl.vertexAttribPointer(0,1,gl.FLOAT,false,0,0);gl.uniformMatrix3fv(u.M,false,M);gl.uniform3fv(u.C,c3);gl.uniform2f(u.V,W,H);gl.uniform1f(u.side,side);gl.uniform1f(u.A,burst);for(const[y,r]of[[.02,1.16]]){gl.uniform1f(u.y,y);gl.uniform1f(u.rad,r);gl.drawArrays(gl.LINE_STRIP,0,161)}
    gl.useProgram(P.c.p);u=P.c.u;gl.bindBuffer(gl.ARRAY_BUFFER,buf.c);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniformMatrix3fv(u.M,false,M);gl.uniform3fv(u.C,c3);gl.uniform2f(u.V,W,H);gl.uniform4fv(u.HR,HR);gl.uniform2fv(u.hs,hs);gl.uniform3fv(u.bg,BG);gl.uniform1f(u.dpr,D);gl.uniform1f(u.side,side);gl.uniform1i(u.T,0);gl.uniform1i(u.B,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bt);gl.activeTexture(gl.TEXTURE0);
    for(const{c,th,y,z}of L){if(side>0?z<-.45:z>.45)continue;gl.bindTexture(gl.TEXTURE_2D,c.t);gl.uniform1f(u.th,th);gl.uniform1f(u.y,y);gl.uniform1f(u.rad,c.rad);gl.uniform1f(u.roll,c.roll);gl.uniform1f(u.pop,1+c.pop*.1);gl.uniform1f(u.on,1);gl.uniform1f(u.A,c.on);gl.drawArrays(gl.TRIANGLE_STRIP,0,(N+1)*2)}};
  pass(-1);if(head){gl.useProgram(P.h.p);gl.bindBuffer(gl.ARRAY_BUFFER,buf.h);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniform4f(P.h.u.HR,HR[0]+px*5,HR[1],HR[2],HR[3]);gl.uniform2f(P.h.u.V,W,H);gl.uniform1f(P.h.u.A,1);gl.uniform1i(P.h.u.T,0);gl.bindTexture(gl.TEXTURE_2D,ht);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}pass(1)}
function frame(t){const dt=Math.min(.04,(t-last)/1000||.016);last=t;if(!drag){vel*=Math.exp(-2.2*dt);ang+=(vel+(hot?.03:.13))*dt}burst+=(1-burst)*(1-Math.exp(-3.4*dt));const f=1-Math.exp(-5*dt);px+=(mx-px)*f;py+=(my-py)*f;for(const c of cards){if(c.ready)c.on=Math.min(1,c.on+dt*2.4);c.pop+=((c===hot?1:0)-c.pop)*(1-Math.exp(-12*dt))}
  draw(t);raf=run()?requestAnimationFrame(frame):0}
const run=()=>on&&vis&&!still&&!frozen&&!document.hidden&&!document.querySelector('dialog[open]');
function kick(){if(!gl||!on||raf)return;if(run()){last=performance.now();raf=requestAnimationFrame(frame)}else if(still||frozen)draw(0)}
// where a card is on the screen, for pressing it
function quad(c){const hs=size(),th=c.base+ang,o=[];for(const[u,v]of[[-1,-1],[0,-1],[1,-1],[1,1],[0,1],[-1,1]]){const g=th+u*hs[0]/c.rad,x=Math.sin(g)*c.rad,y=c.y+v*hs[1],z=Math.cos(g)*c.rad,X=M[0]*x+M[3]*y+M[6]*z,Y=M[1]*x+M[4]*y+M[7]*z,Z=M[2]*x+M[5]*y+M[8]*z,w=(3.6-Z)/3.6;o.push([C[0]+px*14+X*C[2]/w,C[1]+py*8-Y*C[2]/w,Z])}return o}
const inside=(q,x,y)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r};
function pick(x,y){if(!gl||!on||!M.length)return null;const hx=(x-HR[0])/HR[2],hy=(y-HR[1])/HR[3],face=hx>.2&&hx<.95&&hy>.06&&hy<1;return cards.filter(c=>c.ready).sort((a,b)=>Math.cos(b.base+ang)-Math.cos(a.base+ang)).find(c=>{const f=Math.cos(c.base+ang)>0;return(f||!face)&&Math.cos(c.base+ang)>-.75&&inside(quad(c),x,y)})||null}
return{
 init(c,b){cv=c;box=b;try{if(!setup())return false}catch(e){gl=null;return false}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0});cv.addEventListener('webglcontextrestored',()=>{ht=bt=null;setup();if(head)setHead(head);cards.forEach(c=>{c.t=null;if(c.ready)paint(c)});layout()});
  new IntersectionObserver(v=>{vis=v[0].isIntersecting;kick()}).observe(box);document.addEventListener('visibilitychange',kick);document.addEventListener('close',()=>setTimeout(kick,0),true);
  return true},
 get ok(){return!!gl},
 // list: [{id,src,color,name,kind}]; pictures arrive one by one and each card fades in
 set(list,portrait,color,dirRtl){if(!gl)return;rtl=dirRtl;const n=parseInt(color.slice(1),16);BG=[(n>>16)/255,(n>>8&255)/255,(n&255)/255];const old=new Map(cards.map(c=>[c.src,c]));cards=list.map(x=>{const o=old.get(x.src);return{...x,im:o&&o.im,t:o&&o.t,on:o?o.on:0,pop:0,ready:false}});
  const wait=[document.fonts.load('600 40px Readex','مس SK'),document.fonts.load('400 26px Readex','مس SK')];const mine=cards;
  const pic=(s,f)=>{const im=new Image();im.src=s;return im.decode().then(()=>f(im)).catch(()=>{})};
  const all=mine.map(c=>Promise.all([c.im||pic(c.src,im=>c.im=im),...wait]).then(()=>{if(cards===mine&&c.im){const o=c.on;paint(c);c.on=Math.max(c.on,o)}}));
  const h=head&&head.dataset.s===portrait?0:pic(portrait,im=>{im.dataset.s=portrait;setHead(im);layout();kick()});layout();return Promise.all([h,...(frozen?all:[])])},
 show(v){on=v;cv.style.opacity=v?1:0;kick()},layout,
 burst(){if(still)return;burst=0;vel=3.4;kick()},
 freeze(a){frozen=true;ang=a;burst=1},
 move(x,y){mx=x/W*2-1;my=y/H*2-1;if(drag){const d=x-drag.x;drag.x=x;drag.sum+=Math.abs(d);const k=d/(C[2]*.9);ang+=k;vel=vel*.6+k*60*.4;return}hot=pick(x,y);return hot},
 leave(){mx=my=0;hot=null;drag=null},
 down(x){drag={x,sum:0}},up(){const d=drag;drag=null;vel=Math.max(-7,Math.min(7,vel));return!!d&&d.sum>8},
 hit(x,y){const c=pick(x,y);if(!c)return null;const q=quad(c),r=box.getBoundingClientRect(),X=q.map(p=>p[0]),Y=q.map(p=>p[1]),l=Math.min(...X),t=Math.min(...Y);return{id:c.id,rect:new DOMRect(r.left+l,r.top+t,Math.max(...X)-l,Math.max(...Y)-t)}},
 onFace:(x,y)=>{const u=(x-HR[0])/HR[2],v=(y-HR[1])/HR[3];return u>.2&&u<.97&&v>0&&v<1}}})();
