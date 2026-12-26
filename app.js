// Motion uses transform and opacity, and runs only in answer to a tap, a swipe or a card landing.
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, phone=matchMedia('(pointer:coarse)').matches;
const O='cubic-bezier(.16,1,.3,1)', E='cubic-bezier(.7,0,.2,1)', SP='cubic-bezier(.3,1.35,.5,1)', wait=ms=>new Promise(r=>setTimeout(r,ms));
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}, read=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let lang=root.lang==='en'?'en':'ar', L=T[lang];const nm=()=>lang==='ar'?0:1, flip=(i,n)=>lang==='ar'?n-1-i:i;
history.scrollRestoration='manual';
const wide=innerWidth*Math.min(2,devicePixelRatio||1)>1500?'':'-s';

/* ---------- sound: on by default on phones; browsers only allow it after the first touch ---------- */
const snd=$('#snd'),setSnd=v=>{SND.set(v);snd.setAttribute('aria-pressed',v)};{const s=read('skndr-sound');setSnd(s?s==='1':phone)}
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,()=>SND.wake(),{passive:true,capture:true});
snd.onclick=()=>{const v=!SND.on;setSnd(v);save('skndr-sound',v?'1':'0');if(v)setTimeout(()=>SND.play('ok'),60)};
const own='#snd,#icon,#play,.pj,.x,#mode,#lang,.steps,.four button,.state button,#copy,#draft';
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a');if(b&&!b.matches(own))setTimeout(()=>SND.play('tap'),0)});

/* ---------- a wave of light runs through the grid cells ---------- */
const rip=document.createElement('div');rip.id='rip';rip.setAttribute('aria-hidden','true');$('main').before(rip);
function wave(x,y,R=5,p=.22){if(still)return;const S=innerWidth>860?80:innerWidth/6,cx=Math.floor(x/S),cy=Math.floor((y+scrollY)/S),box=document.createDocumentFragment(),all=[];
  for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const d=Math.hypot(i,j),X=(cx+i)*S;if(d>R+.3||X<0||X>innerWidth-S+1||cy+j<0)continue;const e=document.createElement('i');e.style.cssText=`left:${X+2}px;top:${(cy+j)*S+2}px;width:${S-3}px;height:${S-3}px`;box.append(e);all.push([e,d])}
  rip.append(box);all.forEach(([e,d])=>e.animate([{opacity:0,transform:'scale(.6)'},{opacity:p*(1-d/(R+2)),transform:'none',offset:.3},{opacity:0,transform:'none'}],{duration:760,delay:d*62,easing:'ease-out'}).onfinish=()=>e.remove())}
const mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};

/* ---------- the mark ---------- */
const LINE='M'+GEO.line.map(([x,y])=>`${-y} ${x}`).join('L'),BODY=GEO.sub.slice(0,4).join(' '),HOLE=GEO.sub[1];
$('#logo').setAttribute('d',GEO.icon+' '+GEO.letters.join(' '));$$('.ln').forEach(p=>p.setAttribute('d',LINE));$$('.bd').forEach(p=>p.setAttribute('d',BODY));$('.pl').setAttribute('d',HOLE);
const icon=$('#icon'),il=$('.ln',icon);let drawing=false;
async function drawIcon(){icon.classList.add('ing');il.style.strokeWidth=34;
  await il.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:620,easing:'cubic-bezier(.5,0,.3,1)'}).finished;
  il.style.strokeWidth=GEO.w;await il.animate([{strokeWidth:'34px'},{strokeWidth:GEO.w+'px'}],{duration:170,easing:O}).finished;icon.classList.remove('ing');
  icon.animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:520,easing:SP});$('i',icon).animate([{transform:'translateX(-110%)'},{transform:'translateX(110%)'}],{duration:800,easing:'ease-out'});wave(...mid(icon),6,.26)}
icon.onclick=async()=>{if(drawing)return;drawing=true;SND.play('draw');if(!still)await drawIcon();drawing=false};
const nodes=[];for(const d of GEO.sub.slice(0,4))for(const m of d.matchAll(/[MLC]([^MLCZ]*)/g)){const n=m[1].trim().split(/\s+/).map(Number);nodes.push([-n[n.length-1],n[n.length-2]])}
$('.nd').innerHTML=nodes.map(([x,y])=>`<rect x="${x-12}" y="${y-12}" width="24" height="24" rx="6"/>`).join('');
const draft=$('#draft'),four=$('.four'),steps=$$('button',four),dl=$('.ln',draft);let run=0,cs4=4;
const stepText=()=>$('#stepT').textContent=(lang==='en'?EN:AR)[`s${cs4}p`];
function step(s,loud){cs4=s;draft.dataset.s=s;steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===s-1));four.style.setProperty('--k',flip(s-1,4));stepText();dl.style.strokeWidth=s>=3?GEO.w:9;dl.getAnimations().forEach(a=>a.cancel());if(loud)SND.play('step',s-1);if(still)return;
  if(s===1)$$('.gd path').forEach((p,i)=>p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:380,delay:i*25,easing:E,fill:'backwards'}));
  if(s===2)dl.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:600,easing:'cubic-bezier(.5,0,.3,1)'});
  if(s===3)dl.animate([{strokeWidth:'9px'},{strokeWidth:GEO.w+'px'}],{duration:300,easing:O});
  if(s===4)$('.pl').animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'none'}],{duration:480,easing:SP})}
steps.forEach((b,i)=>b.onclick=()=>{run++;step(i+1,true)});draft.onclick=()=>{run++;step(cs4%4+1,true)};
async function build4(){const r=++run;for(const [s,ms] of [[1,430],[2,680],[3,420],[4,0]]){if(r!==run)return;step(s,true);await wait(ms)}}

/* ---------- the deck of projects ---------- */
const deck=$('#deck'),tabs=$$('[data-set]');let set=0,cards=[],land=[],landed=0;
function build(){deck.innerHTML=WORKS[set].map((w,i)=>`<button type="button" class="pj card" style="--i:${i};--c:${w[7]}"><span class="in" style="display:block"><span class="pic"><img class="fit" style="--ar:1.333" src="img/${w[6][0]}-s.webp" alt="" ${i>1?'loading="lazy"':''} decoding="async"></span><span class="cap"><b></b><i></i></span><em></em></span></button>`).join('');
  cards=[...deck.children];cards.forEach((c,i)=>{c.onclick=()=>openPro(i);const im=$('img',c),ar=()=>im.style.setProperty('--ar',im.naturalWidth/im.naturalHeight);im.complete&&im.naturalWidth?ar():im.addEventListener('load',ar,{once:true})});label();measure()}
const label=()=>cards.forEach((c,i)=>{const w=WORKS[set][i],k=nm();$('b',c).textContent=w[k];$('.cap i',c).textContent=w[2+k];$('em',c).textContent=w[4+k]});
// where each card lands, worked out once so scrolling costs nothing
function measure(){if(!cards.length)return;let y=deck.getBoundingClientRect().top+scrollY;const gap=parseFloat(getComputedStyle(cards[0]).marginBottom);land=cards.map((c,i)=>{const t=y-16-i*7;y+=c.offsetHeight+gap;return t});
  cards.forEach((c,i)=>{if(i<cards.length-1){c.style.setProperty('--a',land[i]+'px');c.style.setProperty('--b',land[i+1]+'px')}else{c.style.setProperty('--a','9999999px');c.style.setProperty('--b','9999999px')}});landed=land.filter(t=>t<=scrollY).length}
addEventListener('scroll',()=>{const n=land.filter(t=>t<=scrollY).length;if(n!==landed){if(Math.abs(n-landed)===1)SND.play('card',Math.max(0,n-1),90);landed=n}},{passive:true});
tabs.forEach(b=>b.onclick=()=>{const s=+b.dataset.set;if(s===set)return;set=s;tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));b.parentElement.style.setProperty('--k',flip(set,2));build();const top=$('#work').getBoundingClientRect().top;if(top<0)$('#work').scrollIntoView({behavior:'instant'});
  if(!still)cards.slice(0,2).forEach((c,i)=>$('.in',c).animate([{opacity:0,transform:'translateY(40px) scale(.96)'},{opacity:1,transform:'none'}],{duration:560,delay:i*70,easing:O,fill:'backwards'}))});

/* ---------- one project ---------- */
const pro=$('#pro'),track=$('#track'),dots=$('#dots');let ci=0,at=0;
const here=()=>Math.round(Math.abs(track.scrollLeft)/Math.max(1,track.clientWidth)), goTo=n=>track.scrollTo({left:track.clientWidth*n*(lang==='ar'?-1:1),behavior:still?'instant':'smooth'});
const mark=()=>[...dots.children].forEach((d,i)=>i===at?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));
const grow=(img,a,back)=>{const r=img.getBoundingClientRect(),k=[{transform:`translate(${a.left-r.left}px,${a.top-r.top}px) scale(${a.width/r.width},${a.height/r.height})`},{transform:'none'}];if(back)k.reverse();return img.animate(k,{duration:back?300:520,easing:back?E:O,fill:back?'forwards':'none'}).finished};
function openPro(i){ci=i;at=0;const w=WORKS[set][i],k=nm(),card=$('img',cards[i]),a=card.getBoundingClientRect();SND.play('open');
  track.innerHTML=w[6].map((f,j)=>`<div><span><img class="fit" style="--ar:${j?1.5:getComputedStyle(card).getPropertyValue('--ar')}" src="img/${f}-s.webp" alt="" draggable="false"></span></div>`).join('');
  $$('img',track).forEach((im,j)=>{im.alt=w[k];const ar=()=>im.style.setProperty('--ar',im.naturalWidth/im.naturalHeight);im.complete&&im.naturalWidth?ar():im.addEventListener('load',ar,{once:true});if(!wide){const h=new Image();h.src=`img/${w[6][j]}.webp`;h.decode().then(()=>im.src=h.src).catch(()=>{})}});
  $('#pn').textContent=w[k];$('#pk').textContent=w[2+k];$('#pd').textContent=w[4+k];dots.innerHTML=w[6].map((_,j)=>`<button type="button" aria-label="${j+1}"></button>`).join('');[...dots.children].forEach((d,j)=>d.onclick=()=>goTo(j));mark();
  pro.showModal();track.scrollTo({left:0,behavior:'instant'});track.focus({preventScroll:true});if(still)return;$$('.top,.bot',pro).forEach((e,j)=>e.animate([{opacity:0,transform:`translateY(${j?24:-24}px)`},{opacity:1,transform:'none'}],{duration:460,delay:120,easing:O,fill:'backwards'}));grow($('img',track),a)}
track.addEventListener('scroll',()=>{const n=here();if(n!==at&&n<dots.children.length){at=n;mark();SND.play('swipe')}},{passive:true});
let closing=false;async function closePro(){if(closing)return;closing=true;SND.play('close');if(!still){const e=$$('.top,.bot',pro).map(e=>e.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}));if(at===0)await grow($('img',track),$('img',cards[ci]).getBoundingClientRect(),true);else await pro.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:240,easing:'ease-in'}).finished;e.forEach(a=>a.cancel())}pro.close();closing=false}
$('.x',pro).onclick=closePro;pro.addEventListener('cancel',e=>{e.preventDefault();closePro()});
pro.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();goTo(Math.min(dots.children.length-1,Math.max(0,here()+d*(lang==='ar'?-1:1))))}});

/* ---------- showreel ---------- */
const reel=$('#reel'),vid=$('video',reel);
$('#play').onclick=()=>{SND.play('open');vid.play().catch(()=>{});const r=$('#play').getBoundingClientRect();reel.showModal();if(!still)reel.animate([{clipPath:`inset(${Math.max(0,r.top)}px ${Math.max(0,innerWidth-r.right)}px ${Math.max(0,innerHeight-r.bottom)}px ${Math.max(0,r.left)}px round 24px)`},{clipPath:'inset(0px round 0px)'}],{duration:480,easing:O})};
$('.x',reel).onclick=()=>{SND.play('close');reel.close()};reel.addEventListener('close',()=>vid.pause());

/* ---------- principles, contact ---------- */
const sw=$$('.state button');let pi=0;const mean=(i,loud)=>{pi=i;sw.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));const p=PILLARS[i],m=$('#mean');m.textContent=lang==='ar'?`${p[1]}: ${p[2]}`:p[3];if(loud){SND.play('card',i);if(!still)m.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:O})}};sw.forEach((b,i)=>b.onclick=()=>mean(i,true));
const idea=$('#idea'),pick={need:0,mood:0},text=()=>L.msg(L.need[pick.need],L.mood[pick.mood],idea.value.trim());
const writeMsg=()=>$('#mail').href='mailto:muhammadlskndry@gmail.com?subject='+encodeURIComponent(L.subject)+'&body='+encodeURIComponent(text());
function chips(){$$('.chips').forEach(c=>{const k=c.dataset.k;c.innerHTML=L[k].map((t,i)=>`<button type="button" aria-pressed="${i===pick[k]}"></button>`).join('');[...c.children].forEach((b,i)=>{b.textContent=L[k][i];b.onclick=()=>{pick[k]=i;[...c.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));writeMsg()}})});writeMsg()}
idea.addEventListener('input',writeMsg);const dock=$('nav');idea.addEventListener('focus',()=>phone&&dock.classList.add('off'));idea.addEventListener('blur',()=>dock.classList.remove('off'));
$('#copy').onclick=async()=>{const b=$('#copy');let ok=true;try{await navigator.clipboard.writeText(text())}catch(e){const t=document.createElement('textarea');t.value=text();t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(x){ok=false}t.remove()}if(ok){SND.play('ok');b.textContent=L.copied;setTimeout(()=>b.textContent=(lang==='ar'?AR:EN).copy,2000)}};

/* ---------- bottom bar ---------- */
const dk=$$('a',dock);let di=0;const setDock=()=>{dock.style.setProperty('--k',flip(di,5));dk.forEach((a,i)=>i===di?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
const eye=new IntersectionObserver(v=>{for(const e of v)if(e.isIntersecting){di=+e.target.dataset.n;setDock()}},{rootMargin:'-45% 0px -54.9% 0px'});
['#hero','#work','#mark','#about','#contact'].forEach((s,i)=>{$(s).dataset.n=i;eye.observe($(s))});dk[0].onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:still?'instant':'smooth'})};
// cards below the deck rise into place once
const up=new IntersectionObserver(v=>v.forEach(e=>{if(e.isIntersecting){up.unobserve(e.target);if(!still&&!root.classList.contains('loading'))e.target.animate([{opacity:.2,transform:'translateY(46px) scale(.96)'},{opacity:1,transform:'none'}],{duration:640,easing:O})}}),{rootMargin:'0px 0px -4% 0px'});

/* ---------- language and mode ---------- */
const AR={s1p:'حدود ومحور واحد تتزن حوله العلامة.',s2p:'مسار متصل يقطع نفسه، من أوله إلى آخره.',s3p:'سماكة واحدة على طول المسار كله.',s4p:'الفراغ في الوسط هو المعنى: ميديا تبدأ بضغطة.'};
$$('[data-i]').forEach(e=>AR[e.dataset.i]=e.innerHTML.trim());$$('[data-l]').forEach(e=>AR[e.dataset.l]=e.getAttribute('aria-label'));$$('[data-p]').forEach(e=>AR[e.dataset.p]=e.placeholder);$$('[data-alt]').forEach(e=>AR[e.dataset.alt]=e.alt);
function setLang(l){lang=l;L=T[l];const X=l==='en'?EN:AR;root.lang=l;root.dir=l==='en'?'ltr':'rtl';document.title=L.title;
  $$('[data-i]').forEach(e=>e.innerHTML=X[e.dataset.i]);$$('[data-l]').forEach(e=>e.setAttribute('aria-label',X[e.dataset.l]));$$('[data-p]').forEach(e=>e.placeholder=X[e.dataset.p]);$$('[data-alt]').forEach(e=>e.alt=X[e.dataset.alt]);
  const b=$('#lang');b.textContent=l==='en'?'ع':'EN';b.lang=l==='en'?'ar':'en';b.setAttribute('aria-label',l==='en'?'التبديل إلى العربية':'Switch to English');
  const v=l==='en'?'':'-ar';if(!vid.getAttribute('src').endsWith(`reel${v}.mp4`)){vid.poster=`reel-poster${v}.jpg`;vid.src=`reel${v}.mp4`}
  if(cards.length)label();tabs[0].parentElement.style.setProperty('--k',flip(set,2));four.style.setProperty('--k',flip(cs4-1,4));chips();mean(pi);stepText();setDock();measure()}
// the new look opens in a circle out of the button that was pressed
function reveal(b,f){if(!document.startViewTransition||still)return f();const [x,y]=mid(b),r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));document.startViewTransition(f).ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:520,easing:E,pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
$('#lang').onclick=e=>{SND.play('mode',0);reveal(e.currentTarget,()=>{const l=lang==='ar'?'en':'ar';save('skndr-lang',l);setLang(l)})};
$('#mode').onclick=e=>{const m=root.dataset.mode==='dark'?'light':'dark';SND.play('mode',m==='dark'?1:0);reveal(e.currentTarget,()=>{root.dataset.mode=m;save('skndr-mode',m)})};
new MutationObserver(()=>{const m=root.getAttribute('data-theme');if(m==='dark'||m==='light')root.dataset.mode=m}).observe(root,{attributes:true,attributeFilter:['data-theme']});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;measure()}});addEventListener('load',measure);document.fonts.ready.then(measure);

/* ---------- opening ---------- */
async function opening(){const open=()=>root.classList.remove('loading');if(still){open();return}
  icon.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:420,easing:SP});
  const ready=Promise.race([Promise.all([document.fonts.ready,$('#play img').decode().catch(()=>{})]),wait(2200)]);const d=drawIcon();await Promise.all([ready,wait(800)]);open();
  [$('header'),...$('.tx').children,$('#play')].forEach((e,i)=>e.animate([{opacity:0,transform:`translateY(${i>4?60:20}px) scale(${i>4?.94:1})`},{opacity:1,transform:'none'}],{duration:i>4?800:560,delay:60+i*55,easing:O,fill:'backwards'}));await d}
step(4);build();setLang(lang);scrollTo(0,0);
opening().then(()=>{measure();$$('.duo>.card').forEach(e=>up.observe(e));if(!still)new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();build4()}},{threshold:.7}).observe(draft)});
}
