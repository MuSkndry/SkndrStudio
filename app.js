// Motion uses transform and opacity. Page content (projects, banners, numbers) comes from data/site.json.
(async()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], root=document.documentElement;
const still=FX.still, phone=matchMedia('(pointer:coarse)').matches;
const O='cubic-bezier(.16,1,.3,1)', E='cubic-bezier(.7,0,.2,1)', SP='cubic-bezier(.3,1.35,.5,1)', wait=ms=>new Promise(r=>setTimeout(r,ms));
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}, read=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let lang=root.lang==='en'?'en':'ar', L=T[lang];const flip=(i,n)=>lang==='ar'?n-1-i:i;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), tx=o=>o?(o[lang]||o.ar||o.en||''):'';
const rich=s=>esc(s).replace(/«([A-Za-z][^»]*)»/g,'«<bdi>$1</bdi>»');
const col=(c,d='#4169e1')=>/^#[0-9a-f]{6}$/i.test(c)?c:d, url=u=>/^(https?:\/\/|#|mailto:)/i.test(u||'')?u:'', pic=(s,z='')=>/^(blob|data):/.test(s)?s:s.replace(/(\.\w+)$/,z+'$1');
const dark=c=>{const n=parseInt(col(c).slice(1),16);return ((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000<165};
history.scrollRestoration='manual';

/* ---------- content; the control panel shows an unsaved draft here through ?preview ---------- */
const preview=location.search==='?preview'&&parent!==window;let D;
try{D=preview?parent.SKNDR_DRAFT():await fetch('data/site.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()})}catch(e){root.classList.remove('loading');$('#load').remove();$('#slides').innerHTML=`<p class="fail">${T[lang].fail}</p>`;return}
const today=new Date().toLocaleDateString('en-CA'), W=D.projects.filter(p=>p.show&&p.pics.length), BN=D.banners.filter(b=>b.show&&(!b.until||b.until>=today));
const meta=p=>[tx(p.kind),p.year].filter(Boolean).map(esc).join(L.sep), byId=id=>W.find(p=>p.id===id);
FX.covers=W.map(p=>({src:pic(p.pics[0].src,'-t'),w:p.pics[0].w,h:p.pics[0].h,color:col(p.color)}));

/* ---------- sound: on by default on phones; browsers only allow it after the first touch ---------- */
const snd=$('#snd'),setSnd=v=>{SND.set(v);snd.setAttribute('aria-pressed',v)};{const s=read('skndr-sound');setSnd(s?s==='1':phone&&!preview)}
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,()=>SND.wake(),{passive:true,capture:true});
snd.onclick=()=>{const v=!SND.on;setSnd(v);save('skndr-sound',v?'1':'0');if(v)setTimeout(()=>SND.play('ok'),60)};
const own='#snd,#play,[data-p],.x,#mode,#lang,.four button,.state button,#copy,#draft';
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a');if(b&&!b.matches(own))setTimeout(()=>SND.play('tap'),0)});

/* ---------- the mark ---------- */
const LINE='M'+GEO.line.map(([x,y])=>`${-y} ${x}`).join('L'),BODY=GEO.sub.slice(0,4).join(' '),HOLE=GEO.sub[1];
$('#logo').setAttribute('d',GEO.icon+' '+GEO.letters.join(' '));$$('.ln').forEach(p=>p.setAttribute('d',LINE));$$('.bd').forEach(p=>p.setAttribute('d',BODY));$('.pl').setAttribute('d',HOLE);
const icon=$('#icon'),il=$('.ln',icon),mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
async function drawIcon(){icon.classList.add('ing');il.style.strokeWidth=34;
  await il.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:620,easing:'cubic-bezier(.5,0,.3,1)'}).finished;
  il.style.strokeWidth=GEO.w;await il.animate([{strokeWidth:'34px'},{strokeWidth:GEO.w+'px'}],{duration:170,easing:O}).finished;icon.classList.remove('ing');
  icon.animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:420,easing:SP});await $('i',icon).animate([{transform:'translateX(-110%)'},{transform:'translateX(110%)'}],{duration:420,easing:'ease-out'}).finished}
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


/* ---------- banner ---------- */
const banner=$('#banner'),slides=$('#slides'),pips=$('#pips');let bi=0;
const words=(b,h,t,x,u,top)=>`<div class="tx">${top}${tx(b.tag)?`<p class="tag">${esc(tx(b.tag))}</p>`:''}${t?`<${h}>${esc(t)}</${h}>`:''}${x?`<p>${esc(x)}</p>`:''}${u&&tx(b.btn)?`<p class="row"><a class="btn" href="${esc(u)}"${/^http/.test(u)?' target="_blank" rel="noopener"':''}>${esc(tx(b.btn))}</a></p>`:''}</div>`;
function banners(){banner.hidden=!BN.length;slides.innerHTML=BN.map((b,i)=>{const im=b.img||b.imgM,t=tx(b.title),x=tx(b.text),u=url(b.link),any=tx(b.tag)||t||x||tx(b.btn),h='h2',orb=b.layout==='orbit'&&b.img,side=im&&!orb&&b.layout==='side';if(orb&&ORBIT.ok)return `<div class="sl orb${dark(b.color)?'':' lt'}">${words(b,h,t,x,u,'')}</div>`;
    return `<div class="sl${im?' ph':''}${side?' side':im&&any?' sc':''}${im&&!side||dark(b.color)?'':' lt'}" style="--c:${col(b.color)}">${im?`<picture>${b.imgM?`<source media="(max-width:720px)" srcset="${esc(b.imgM)}">`:''}<img src="${esc(b.img||b.imgM)}" alt="${any?'':esc(t)}" ${i?'loading="lazy"':''} decoding="async"></picture>`:''}${any?words(b,h,t,x,u,side?'<i class="mk"></i>':''):u?`<a class="full" href="${esc(u)}" aria-label="${esc(u)}"></a>`:''}</div>`}).join('');
  pips.innerHTML=BN.length>1?BN.map((_,i)=>`<button type="button" aria-label="${i+1}"></button>`).join(''):'';[...pips.children].forEach((b,i)=>b.onclick=()=>slides.scrollTo({left:slides.clientWidth*i*(lang==='ar'?-1:1),behavior:still?'instant':'smooth'}));slide(bi)}
const isOrb=b=>!!b&&b.layout==='orbit'&&!!b.img&&ORBIT.ok;
// the cards: selected projects first, then the rest, each with its own thumbnail
function orbit(b){const n=innerWidth>860?12:10,l=[...W.filter(p=>p.featured),...W.filter(p=>!p.featured)].slice(0,n);return ORBIT.set(l.map(p=>({id:p.id,src:pic(p.pics[0].src,'-s'),color:col(p.color),name:tx(p.name),kind:tx(p.kind)})),b.img,col(b.color),lang==='ar')}
function slide(i){bi=i;const b=BN[i];if(!b)return;const orb=isOrb(b),im=orb||!!(b.img||b.imgM)&&b.layout!=='side';banner.classList.toggle('orb',orb);if(orb)orbit(b);ORBIT.show(orb);banner.style.setProperty('--c',col(b.color));banner.classList.toggle('lt',(orb||!im)&&!dark(b.color));FX.dots.show(!im,dark(b.color)?'#fff':'#17181b',$('.mk',slides.children[i]));$('#hint').textContent=still?'':orb?L.spin:im?'':FX.mouse?L.hint:L.hintT;[...pips.children].forEach((p,j)=>j===i?p.setAttribute('aria-current','true'):p.removeAttribute('aria-current'))}
slides.addEventListener('scroll',()=>{const n=Math.round(Math.abs(slides.scrollLeft)/Math.max(1,slides.clientWidth));if(n!==bi&&BN[n]){slide(n);SND.play('swipe')}},{passive:true});
const at=e=>{const r=banner.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},off=e=>e.target.closest('a,button');let slid=false;
banner.addEventListener('pointermove',e=>{if(!isOrb(BN[bi]))return;const h=off(e)?null:ORBIT.move(...at(e));if(h&&e.pointerType==='mouse')banner.dataset.cur='cOpen';else delete banner.dataset.cur},{passive:true});
banner.addEventListener('pointerleave',()=>{ORBIT.leave();delete banner.dataset.cur});
banner.addEventListener('pointerdown',e=>{slid=false;if(isOrb(BN[bi])&&!off(e)&&(e.pointerType==='mouse'||BN.length<2)){ORBIT.down(at(e)[0]);if(e.pointerType==='mouse')e.preventDefault()}});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(ORBIT.up()&&k==='pointerup'){slid=true;SND.play('swipe')}if(e.pointerType!=='mouse')ORBIT.leave()});
banner.addEventListener('click',e=>{if(off(e))return;const [x,y]=at(e);if(isOrb(BN[bi])){if(slid)return;const h=ORBIT.hit(x,y);if(h)openPro(h.id,{getBoundingClientRect:()=>h.rect});else if(ORBIT.onFace(x,y))FX.toss(e.clientX,e.clientY);return}
  if(FX.dots.onMark(x,y)){FX.dots.hit(x,y,2300);FX.toss(e.clientX,e.clientY)}else{FX.dots.hit(x,y);SND.play('hit')}});

/* ---------- numbers count up once, when they come into view ---------- */
const st=$('#stats');let counted=preview||still;const fmt=n=>Math.round(n).toLocaleString('en-US');
function stats(){st.innerHTML=D.stats.map(s=>`<div><b dir="ltr"><i>+</i><span style="min-width:${fmt(s.n).length*.62}em">${counted?fmt(s.n):0}</span></b><p>${esc(tx(s.label))}</p></div>`).join('')}
function count(){if(counted)return;counted=true;$$('span',st).forEach((s,i)=>{const n=D.stats[i].n,t0=performance.now()+i*130,ms=1500;const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/ms)),v=n*(1-Math.pow(1-k,4));s.textContent=fmt(v);if(k<1){if(!i||i===2)SND.play('count',Math.round(k*12),85);requestAnimationFrame(f)}else{s.parentNode.animate([{transform:'scale(1.14)'},{transform:'none'}],{duration:520,easing:SP});SND.play('step',i%4)}};requestAnimationFrame(f)})}

/* ---------- the main project: a section of its own, with its audience growing dot by dot ---------- */
const flag=$('#flag'),FP=W.find(p=>p.flag),lines=o=>tx(o).split('\n').map(t=>t.trim()).filter(Boolean),aud=p=>!!(p.growth&&p.growth.to>0);let fg=null,grown=preview||still;
const counter=p=>`<p class="cnt"><b dir="ltr"><span>${fmt(p.growth.from)}</span></b><small>${esc(tx(p.growth.label))}</small></p>`, scope=p=>p.scope&&lines(p.scope).length?`<ul class="scope">${lines(p.scope).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'';
const note=p=>`<p class="key">${L.dots(p.growth.from)}</p>`, insta=p=>url(p.insta)?`<a class="btn line" href="${esc(url(p.insta))}" target="_blank" rel="noopener">${L.insta}</a>`:'';
// the canvas and its number work as a pair, here and on the project's own page
function growth(box,p){const out=$('.cnt span',box),n=p.growth;let v=-1,beat=0;return GROW.make($('canvas',box),{from:n.from,to:n.to,shape:n.shape,onCount(x){const t=fmt(x);if(t===v)return;v=t;out.textContent=t;out.parentNode.classList.toggle('full',x>=n.to);if(x<n.to&&x>n.from)SND.play('count',Math.min(12,++beat>>2),85)},onEnd(){if(beat){beat=0;SND.play('ok')}}})}
function feature(){flag.hidden=!FP;if(!FP)return;const p=FP,g=aud(p),seen={},pics=[p.pics[0],...p.pics.slice(1).filter(x=>x.w>700&&x.part&&!seen[x.part]&&(seen[x.part]=1))].slice(0,4);flag.style.setProperty('--c',col(p.color));flag.classList.toggle('lt',!dark(p.color));
  flag.innerHTML=`<div class="fx${g?'':' solo'}"><div class="tx"><p class="tag">${L.flag}</p><h2>${esc(tx(p.name))}</h2>${g?counter(p):''}<p>${rich(tx(p.story).split('\n')[0]||tx(p.line))}</p>${scope(p)}<p class="row"><button type="button" class="btn white" data-p="${esc(p.id)}">${L.full}</button>${insta(p)}</p></div>${g?`<div class="cv"><canvas aria-hidden="true"></canvas>${note(p)}</div>`:''}</div><div class="strip">${pics.map(x=>`<button type="button" data-p="${esc(p.id)}" data-cur="cOpen" aria-label="${esc(tx(p.name))}"><img src="${esc(pic(x.src,'-s'))}" alt="" loading="lazy" decoding="async"${x.w>x.h*2?' style="object-position:22% 50%"':''}></button>`).join('')}</div>`;
  if(g){fg=growth(flag,p);if(grown)fg.rest();else fg.start()}}

/* ---------- the deck of selected projects ---------- */
const deck=$('#deck');let cards=[],land=[],landed=0;const F=W.filter(p=>p.featured&&p!==FP);
function build(){deck.innerHTML=F.map((p,i)=>`<button type="button" class="pj card" data-p="${esc(p.id)}" data-cur="cOpen" style="--i:${i};--c:${col(p.color)}"><span class="in"><span class="pic"><img class="fit" style="--ar:${p.pics[0].w/p.pics[0].h}" src="${esc(pic(p.pics[0].src,'-s'))}" alt="" ${i>1?'loading="lazy"':''} decoding="async"></span><span class="say"><span class="cap"><b>${esc(tx(p.name))}</b><i>${meta(p)}</i></span><em>${esc(tx(p.line))}</em><span class="story">${rich(tx(p.story).split('\n').slice(0,2).join(' '))}</span><u>${L.more}</u></span></span></button>`).join('');
  cards=[...deck.children];cards.forEach(c=>FX.tilt($('.pic',c),$('.fit',c),7));measure()}
// where each card lands, worked out once so scrolling costs nothing
function measure(){if(!cards.length)return;let y=deck.getBoundingClientRect().top+scrollY;const gap=parseFloat(getComputedStyle(cards[0]).marginBottom);land=cards.map((c,i)=>{const t=y-16-i*7;y+=c.offsetHeight+gap;return t});
  cards.forEach((c,i)=>{const e=i===cards.length-1;c.style.setProperty('--a',e?'9999999px':land[i]+'px');c.style.setProperty('--b',e?'9999999px':land[i+1]+'px')});landed=land.filter(t=>t<=scrollY).length}
addEventListener('scroll',()=>{const n=land.filter(t=>t<=scrollY).length;if(n!==landed){if(Math.abs(n-landed)===1)SND.play('card',Math.max(0,n-1),90);landed=n}},{passive:true});

/* ---------- all projects, in a list ---------- */
const list=$('#list'),flt=$('.flt');let fi='';
function index(anim){const G=D.groups.filter(g=>W.some(p=>p.group===g.id));flt.innerHTML=G.length>1?[{id:'',name:{ar:T.ar.all,en:T.en.all}},...G].map(g=>`<button type="button" data-g="${esc(g.id)}" aria-pressed="${g.id===fi}">${esc(tx(g.name))}</button>`).join(''):'';
  list.innerHTML=W.filter(p=>!fi||p.group===fi).map(p=>`<button type="button" class="li" data-p="${esc(p.id)}" data-cur="cOpen"><img src="${esc(pic(p.pics[0].src,'-t'))}" alt="" loading="lazy" decoding="async" style="background:${col(p.color)}"><b>${esc(tx(p.name))}</b><i>${esc(tx(p.kind))}</i><small>${esc(p.year)}</small><s>${L.shots(p.pics.length)}</s></button>`).join('');
  if(anim&&!still)[...list.children].forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*28,easing:O,fill:'backwards'}))}
flt.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.g!==fi){fi=b.dataset.g;index(true);$(`[data-g="${fi}"]`,flt).focus()}};
list.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.li');if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget))){const p=byId(b.dataset.p);FX.peek.show(pic(p.pics[0].src,'-s'),col(p.color))}});list.addEventListener('pointerleave',()=>FX.peek.hide());

/* ---------- services and logos ---------- */
function services(){const k=lang==='ar'?0:1;$('#srv').innerHTML=SERVICES.map(s=>`<div class="card pad"><h3>${s[k]}</h3><p>${s[2+k]}</p><p class="row">${s[4].map(id=>id==='reel'?`<button type="button" class="mini" data-reel>${(lang==='ar'?AR:EN).reelN}</button>`:byId(id)?`<button type="button" class="mini" data-p="${id}">${esc(tx(byId(id).name))}</button>`:'').join('')}</p></div>`).join('')}
$('#wall').innerHTML=LOGOS.map(([k,n])=>`<div role="img" aria-label="${n}"><i style="--m:url(logos/${k}.webp)"></i></div>`).join('');

/* ---------- one project, with its own address (#p/name) ---------- */
const pro=$('#pro'),sheet=$('#sheet');let cur=null,closing=false,pushed=false;
const grow=(img,a,back)=>{const r=img.getBoundingClientRect(),k=[{transform:`translate(${a.left-r.left}px,${a.top-r.top}px) scale(${a.width/r.width},${a.height/r.height})`},{transform:'none'}];if(back)k.reverse();return img.animate(k,{duration:back?300:560,easing:back?E:O,fill:back?'forwards':'none'}).finished};
const seen=r=>r&&r.width&&r.bottom>0&&r.top<innerHeight;
// pictures can be sorted into named parts; small old pictures sit in a tighter grid so they stay sharp
const shots=p=>{const parts=[...(p.parts||[]),{id:''}],known=new Set(parts.map(x=>x.id)),rest=p.pics.slice(1);return parts.map(t=>{const l=rest.filter(x=>t.id?x.part===t.id:!x.part||!known.has(x.part));if(!l.length)return '';const sm=l.every(x=>x.w<=700);
  return `${t.id?`<h3 class="part">${esc(tx(t.name))}</h3>`:''}<div class="shots${sm?' sm':''}">${l.map(x=>`<img src="${esc(pic(x.src,'-s'))}" srcset="${esc(pic(x.src,'-s'))} ${Math.min(900,x.w)}w${x.w>900?`, ${esc(x.src)} ${x.w}w`:''}" sizes="${sm?'(max-width:860px) 50vw, 260px':'(max-width:860px) 100vw, 540px'}" width="${x.w}" height="${x.h}" style="background:${col(p.color)}" alt="" loading="lazy" decoding="async">`).join('')}</div>`}).join('')};
function fill(p){cur=p;const i=W.indexOf(p),n=W[(i+1)%W.length],h=p.pics[0],u=url(p.link),g=D.groups.find(g=>g.id===p.group);$('#pn').textContent=tx(p.name);$('#pk').innerHTML=meta(p);
  const rows=[[L.year,p.year],[L.kind,tx(p.kind)],[L.field,g?tx(g.name):'']].filter(r=>r[1]);
  sheet.innerHTML=`<div class="hero" style="--c:${col(p.color)}"><img src="${esc(pic(h.src,'-s'))}" width="${h.w}" height="${h.h}" style="--ar:${h.w/h.h}" alt="${esc(tx(p.name))}"></div><div class="case"><div><h2>${esc(tx(p.line))}</h2>${tx(p.story).split('\n').filter(Boolean).map(t=>`<p>${rich(t)}</p>`).join('')}${scope(p)}${u||url(p.insta)?`<p class="row">${u?`<a class="btn dark" href="${esc(u)}" target="_blank" rel="noopener">${/behance\.net/.test(u)?L.beh:p.insta?L.site:L.visit}</a>`:''}${insta(p)}</p>`:''}</div><dl>${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div>${aud(p)?`<div class="grow${dark(p.color)?'':' lt'}" style="--c:${col(p.color)}"><div class="tx">${counter(p)}${note(p)}</div><canvas aria-hidden="true"></canvas></div>`:''}${shots(p)}<button type="button" class="nx" data-p="${esc(n.id)}"><span>${L.next}</span><b>${esc(tx(n.name))}</b><img src="${esc(pic(n.pics[0].src,'-t'))}" alt="" style="background:${col(n.color)}"></button>`;
  const im=$('.hero img',sheet),big=new Image();if(!/^blob:/.test(h.src)&&innerWidth*Math.min(2,devicePixelRatio||1)>900){big.src=h.src;big.decode().then(()=>{if(cur===p)im.src=big.src}).catch(()=>{})}sheet.scrollTop=0;return im}
// called once the page is open, because the canvas needs its size
function grows(p){const b=$('.grow',sheet);if(!b)return;const g=growth(b,p);g.start();if(!still)new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();g.play()}},{root:sheet,threshold:.45}).observe(b)}
function openPro(id,from,push=true){const p=byId(id);if(!p)return;SND.play('open');FX.peek.hide();const was=pro.open,im=fill(p);
  if(push&&!preview){if(was)history.replaceState(null,'','#p/'+id);else{history.pushState(null,'','#p/'+id);pushed=true}}
  if(!was)pro.showModal();sheet.focus({preventScroll:true});grows(p);if(still)return;const a=from&&from.getBoundingClientRect();
  if(!was)pro.animate([{opacity:0},{opacity:1}],{duration:200});if(seen(a))grow(im,a);else im.animate([{opacity:0,transform:'translateY(50px) scale(.95)'},{opacity:1,transform:'none'}],{duration:560,easing:O});
  $('.case',sheet).animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:620,delay:140,easing:O,fill:'backwards'})}
async function shut(){if(closing||!pro.open)return;closing=true;SND.play('close');if(!still){const c=$(`:is(#flag,#deck) [data-p="${CSS.escape(cur.id)}"] img`),a=c&&c.getBoundingClientRect();if(sheet.scrollTop<60&&seen(a)){$('.case',sheet).style.opacity=0;await grow($('.hero img',sheet),a,true)}else await pro.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(40px) scale(.97)'}],{duration:220,easing:'ease-in'}).finished}pro.close();sheet.innerHTML='';closing=false}
const closePro=()=>{if(pushed){pushed=false;history.back()}else{if(location.hash.startsWith('#p/'))history.replaceState(null,'',location.pathname+location.search);shut()}};
const route=()=>{const m=location.hash.match(/^#p\/(.+)$/);if(m){let id=m[1];try{id=decodeURIComponent(id)}catch(e){}if(!pro.open||cur.id!==id)openPro(id,null,false)}else{pushed=false;shut()}};addEventListener('popstate',route);
$('.x',pro).onclick=closePro;pro.addEventListener('cancel',e=>{e.preventDefault();closePro()});
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-p]:not(textarea)');if(b)openPro(b.dataset.p,$('img',b));else if(e.target.closest&&e.target.closest('[data-reel]'))playReel()});

/* ---------- showreel ---------- */
const reel=$('#reel'),vid=$('video',reel),play=$('#play');
function playReel(){SND.play('open');vid.play().catch(()=>{});const r=play.getBoundingClientRect();reel.showModal();if(!still&&seen(r))reel.animate([{clipPath:`inset(${Math.max(0,r.top)}px ${Math.max(0,innerWidth-r.right)}px ${Math.max(0,innerHeight-r.bottom)}px ${Math.max(0,r.left)}px round 24px)`},{clipPath:'inset(0px round 0px)'}],{duration:480,easing:O})}
play.onclick=playReel;FX.tilt(play,play,3);$('.x',reel).onclick=()=>{SND.play('close');reel.close()};reel.addEventListener('close',()=>vid.pause());

/* ---------- principles, contact ---------- */
const sw=$$('.state button');let pi=0;const mean=(i,loud)=>{pi=i;sw.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));const p=PILLARS[i],m=$('#mean');m.textContent=lang==='ar'?`${p[1]}: ${p[2]}`:p[3];if(loud){SND.play('card',i);if(!still)m.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:O})}};sw.forEach((b,i)=>b.onclick=()=>mean(i,true));
const idea=$('#idea'),pick={need:0,mood:0},text=()=>L.msg(L.need[pick.need],L.mood[pick.mood],idea.value.trim());
const writeMsg=()=>$('#mail').href='mailto:muhammadlskndry@gmail.com?subject='+encodeURIComponent(L.subject)+'&body='+encodeURIComponent(text());
function chips(){$$('#contact .chips').forEach(c=>{const k=c.dataset.k;c.innerHTML=L[k].map((t,i)=>`<button type="button" aria-pressed="${i===pick[k]}"></button>`).join('');[...c.children].forEach((b,i)=>{b.textContent=L[k][i];b.onclick=()=>{pick[k]=i;[...c.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));writeMsg()}})});writeMsg()}
idea.addEventListener('input',writeMsg);const dock=$('nav');idea.addEventListener('focus',()=>phone&&dock.classList.add('off'));idea.addEventListener('blur',()=>dock.classList.remove('off'));
$('#copy').onclick=async()=>{const b=$('#copy');let ok=true;try{await navigator.clipboard.writeText(text())}catch(e){const t=document.createElement('textarea');t.value=text();t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(x){ok=false}t.remove()}if(ok){SND.play('ok');b.textContent=L.copied;setTimeout(()=>b.textContent=(lang==='ar'?AR:EN).copy,2000)}};


/* ---------- bottom bar ---------- */
const dk=$$('a',dock);let di=0;const setDock=()=>{dock.style.setProperty('--k',flip(di,5));dk.forEach((a,i)=>i===di?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
const eye=new IntersectionObserver(v=>{for(const e of v)if(e.isIntersecting){di=+e.target.dataset.n;setDock()}},{rootMargin:'-45% 0px -54.9% 0px'});
[['#banner',0],['#stats',0],['#flag',1],['#work',1],['#all',1],['#serve',2],['#logos',2],['#mark',2],['#about',3],['#contact',4]].forEach(([s,i])=>{$(s).dataset.n=i;eye.observe($(s))});dk[0].onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:still?'instant':'smooth'})};
// blocks rise into place once
const up=new IntersectionObserver(v=>v.forEach(e=>{if(e.isIntersecting){up.unobserve(e.target);if(!still)e.target.animate([{opacity:.2,transform:'translateY(46px) scale(.97)'},{opacity:1,transform:'none'}],{duration:640,easing:O})}}),{rootMargin:'0px 0px -4% 0px'});

/* ---------- language and mode ---------- */
const AR={s1p:'حدود ومحور واحد تتزن حوله العلامة.',s2p:'مسار متصل يقطع نفسه، من أوله إلى آخره.',s3p:'سماكة واحدة على طول المسار كله.',s4p:'الفراغ في الوسط هو المعنى: ميديا تبدأ بضغطة.'};
$$('[data-i]').forEach(e=>AR[e.dataset.i]=e.innerHTML.trim());$$('[data-l]').forEach(e=>AR[e.dataset.l]=e.getAttribute('aria-label'));AR.ph=idea.placeholder;AR.lMe=$('#about img').alt;AR.lEye=$('#contact img').alt;
function setLang(l){lang=l;L=T[l];const X=l==='en'?EN:AR;root.lang=l;root.dir=l==='en'?'ltr':'rtl';document.title=L.title;FX.words={cOpen:L.cOpen,cPlay:L.cPlay};
  $$('[data-i]').forEach(e=>e.innerHTML=X[e.dataset.i]);$$('[data-l]').forEach(e=>e.setAttribute('aria-label',X[e.dataset.l]));idea.placeholder=X.ph;$('#about img').alt=X.lMe;$('#contact img').alt=X.lEye;
  const b=$('#lang');b.textContent=l==='en'?'ع':'EN';b.lang=l==='en'?'ar':'en';b.setAttribute('aria-label',l==='en'?'التبديل إلى العربية':'Switch to English');
  const v=l==='en'?'':'-ar';if(!vid.getAttribute('src').endsWith(`reel${v}.mp4`)){vid.src=`reel${v}.mp4`}vid.poster=$('img',play).src=`reel-poster${v}.jpg`;
  bi=0;banners();slides.scrollTo({left:0,behavior:'instant'});stats();feature();build();index();services();four.style.setProperty('--k',flip(cs4-1,4));chips();mean(pi);stepText();setDock();FX.dots.layout();ORBIT.layout();measure()}
// the new look opens in a circle out of the button that was pressed
function reveal(b,f){if(!document.startViewTransition||still)return f();const [x,y]=mid(b),r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));document.startViewTransition(f).ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:520,easing:E,pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
$('#lang').onclick=e=>{SND.play('mode',0);reveal(e.currentTarget,()=>{const l=lang==='ar'?'en':'ar';save('skndr-lang',l);setLang(l)})};
$('#mode').onclick=e=>{const m=root.dataset.mode==='dark'?'light':'dark';SND.play('mode',m==='dark'?1:0);reveal(e.currentTarget,()=>{root.dataset.mode=m;save('skndr-mode',m);FX.cloth.paint()})};
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;measure();FX.dots.layout();ORBIT.layout();fg&&fg.layout()}});addEventListener('load',measure);document.fonts.ready.then(measure);

/* ---------- opening: the icon is drawn, becomes the banner, and its dots grow into the big mark ---------- */
async function opening(){const load=$('#load'),open=()=>{root.classList.remove('loading');load.remove()};if(still||preview){open();return}
  icon.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:420,easing:SP});
  const im=isOrb(BN[0])?new Image():$('.sl img',slides);if(im&&isOrb(BN[0]))im.src=BN[0].img;await Promise.all([drawIcon(),Promise.race([Promise.all([document.fonts.ready,im?im.decode().catch(()=>{}):0]),wait(2200)])]);
  const a=icon.getBoundingClientRect(),r=banner.getBoundingClientRect();open();
  if(BN.length){banner.animate([{clipPath:`inset(${a.top-r.top}px ${r.right-a.right}px ${r.bottom-a.bottom}px ${a.left-r.left}px round 25px)`},{clipPath:'inset(0px round 28px)'}],{duration:820,easing:E});FX.dots.from(a.left-r.left+a.width/2,a.top-r.top+a.height/2,56,$('.sl:first-child .mk',slides)?1150:0);if(isOrb(BN[0])){banner.classList.add('in');setTimeout(()=>banner.classList.remove('in'),1000);ORBIT.burst()}}
  [$('header'),...$$('.sl:first-child .tx>*',slides),st].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:600,delay:(BN.length?420:0)+i*60,easing:O,fill:'backwards'}));await wait(700)}
ORBIT.init($('#orbit'),banner);FX.dots.init($('#dots'),banner);step(4);setLang(lang);scrollTo(0,0);
await opening();measure();$$('#srv>.card,.duo>.card,#wall,#play').forEach(e=>up.observe(e));
new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();count()}},{threshold:.5}).observe(st);
if(fg&&!grown)new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();grown=true;fg.play()}},{threshold:.6}).observe($('.cv',flag));
if(!still)new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){o.disconnect();build4()}},{threshold:.7}).observe($('#draft'));
if(location.hash.startsWith('#p/'))route();else if(/^#[a-z]+$/.test(location.hash)&&$(location.hash))$(location.hash).scrollIntoView({behavior:'instant'});
})();
