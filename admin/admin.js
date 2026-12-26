// Control panel. It edits data/site.json and the pictures, then saves them to the repository as one commit.
// The GitHub key stays in this browser and is sent to api.github.com only.
(()=>{
const OWNER='MuSkndry',REPO='SkndrStudio',BRANCH='main',FILE='data/site.json',API=`https://api.github.com/repos/${OWNER}/${REPO}`;
const $=s=>document.querySelector(s), el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p)){if(a==='class')e.className=v;else if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else if(a in e&&a!=='list')e[a]=v;else e.setAttribute(a,v)}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const store=(k,v)=>{for(const s of[localStorage,sessionStorage])try{if(v===undefined){const r=s.getItem(k);if(r)return r}else s.removeItem(k)}catch(e){}return ''};
let D=null,base='',saved='',tab='projects',token=store('skndr-key'),busy=false;const added=new Map(),done=new Set(); // blob address -> files waiting to be saved
const dirty=()=>D&&JSON.stringify(D)!==saved;
const say=t=>$('#state').textContent=t;let tt;function toast(t,label,act){const o=$('#toast');o.replaceChildren(el('span',{},t));if(label)o.append(el('button',{type:'button',onclick(){o.classList.remove('on');act()}},label));if(o.showPopover){try{o.hidePopover()}catch(e){}o.showPopover()}o.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>o.classList.remove('on'),label?8000:4500)}
const touch=()=>{$('#pub').disabled=busy||!dirty();if(!busy)say(dirty()?'فيه تعديلات لسه ما اتنشرتش':'')};
addEventListener('beforeunload',e=>{if(dirty()||busy)e.preventDefault()});
window.SKNDR_DRAFT=()=>JSON.parse(JSON.stringify(D));
const src=s=>!s?'':/^blob:/.test(s)?s:'../'+s, thumb=s=>/^blob:/.test(s)?s:'../'+s.replace(/(\.\w+)$/,'-t$1');

/* ---------- GitHub ---------- */
async function gh(path,o={}){let r;try{r=await fetch(API+(path&&'/'+path),{method:o.method||'GET',cache:'no-store',headers:{Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+token},body:o.body?JSON.stringify(o.body):undefined})}catch(e){throw new Error('مفيش اتصال بـ GitHub. اتأكد من الإنترنت وجرّب تاني.')}
  if(!r.ok){const e=new Error(r.status===401?'المفتاح غلط أو انتهت مدته. اعمل مفتاح جديد.':r.status===403||r.status===404?'المفتاح مش مسموح له يعدّل على SkndrStudio. اتأكد إنك اخترت المستودع وإن Contents مكتوب عليها Read and write.':`GitHub رفض الطلب (${r.status}). جرّب تاني بعد شوية.`);e.status=r.status;throw e}return o.raw?r.text():r.json()}
const remote=ref=>gh(`contents/${FILE}?ref=${ref||BRANCH}`,{raw:true});
const load=t=>{base=t;D=JSON.parse(t);saved=JSON.stringify(D)};

/* ---------- pictures: resized here, so the site stays quick ---------- */
async function shrink(img,max,color,clear){const k=Math.min(1,max/Math.max(img.width,img.height)),w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k)),c=el('canvas',{width:w,height:h}),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);
  const blob=q=>new Promise(r=>c.toBlob(r,q,.84));let b=await blob('image/webp');if((!b||b.type!=='image/webp')&&clear)b=await blob('image/png');else if(!b||b.type!=='image/webp'){g.globalCompositeOperation='destination-over';g.fillStyle=color||'#ffffff';g.fillRect(0,0,w,h);b=await blob('image/jpeg')}return{b,w,h}}
async function take(file,name,sizes,color,clear){let im;try{im=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){throw new Error('الصورة دي مش مقروءة. استخدم JPG أو PNG أو WebP.')}
  const out=[],stem=`img/${name}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;let first;for(const[z,max]of sizes){const r=await shrink(im,max,color,clear),ext={'image/webp':'webp','image/png':'png'}[r.b.type]||'jpg';first=first||{...r,ext};out.push({path:`${stem}${z}.${ext}`,blob:r.b})}im.close&&im.close();
  const u=URL.createObjectURL(first.b);added.set(u,out);return{src:u,w:first.w,h:first.h}}
const picker=(multi,cb)=>{const i=el('input',{type:'file',accept:'image/*',multiple:multi});i.onchange=async()=>{const f=[...i.files];if(!f.length)return;say('بجهّز الصور...');try{await cb(f)}catch(e){toast(e.message)}touch()};i.click()};
const PROJ=[['',1600],['-s',900],['-t',260]];

/* ---------- fields ---------- */
const field=(label,o,k,p={})=>{const{area,type,...x}=p;const i=el(area?'textarea':'input',{value:o[k]??'',...(area?{rows:area}:{type:type||'text'}),...x,oninput(){o[k]=type==='number'?Math.max(0,Math.floor(+i.value||0)):i.value;touch()}});return el('label',{},label,i)};
const two=(label,o,k,p={})=>field(label,o[k],'ar',p), eng=(label,o,k,p={})=>field(label,o[k],'en',{dir:'ltr',...p});
const sw=(label,o,k,cb)=>{const i=el('input',{type:'checkbox',checked:!!o[k],onchange(){o[k]=i.checked;touch();cb&&cb()}});return el('label',{class:'sw'},i,label)};
const choose=(label,o,k,opts)=>{const s=el('select',{onchange(){o[k]=s.value;touch()}},opts.map(([v,t])=>el('option',{value:v},t)));s.value=o[k];return el('label',{},label,s)};
const more=(t,...k)=>el('details',{},el('summary',{},t),el('div',{class:'st'},k));

/* ---------- lists ---------- */
const TABS={projects:'المشاريع',banners:'البانر',stats:'الأرقام'};
function draw(){$('#tabs').replaceChildren(...Object.entries(TABS).map(([k,t])=>{const b=el('button',{type:'button',onclick(){tab=k;draw()}},t);if(k===tab)b.setAttribute('aria-current','page');return b}));$('#view').replaceChildren(...{projects:vProjects,banners:vBanners,stats:vStats}[tab]());touch()}
const mover=(a,i)=>{const go=d=>{const[x]=a.splice(i,1);a.splice(i+d,0,x);draw()};return el('div',{class:'mv'},el('button',{type:'button',ariaLabel:'لفوق',disabled:!i,onclick:()=>go(-1)},'↑'),el('button',{type:'button',ariaLabel:'لتحت',disabled:i===a.length-1,onclick:()=>go(1)},'↓'))};
const pict=s=>s?el('img',{src:s,alt:'',loading:'lazy'}):el('div',{class:'no'});
function vProjects(){return[el('div',{class:'hd'},el('h2',{},`المشاريع (${D.projects.length})`),el('button',{class:'b main',type:'button',onclick:newProject},'أضف مشروع'),el('p',{},'الترتيب هنا هو نفسه ترتيب الموقع. "مختار" يعني يظهر كارت كبير في أول الأعمال.')),
  ...D.projects.map((p,i)=>el('div',{class:'it'+(p.show?'':' off')},mover(D.projects,i),pict(p.pics[0]&&thumb(p.pics[0].src)),el('div',{},el('b',{},p.name.ar||p.name.en||'مشروع بدون اسم'),el('small',{},[p.kind.ar,p.year].filter(Boolean).join('، '))),el('div',{class:'do'},sw('ظاهر',p,'show',draw),p.flag?el('small',{},'رئيسي'):sw('مختار',p,'featured'),el('button',{class:'b',type:'button',onclick:()=>edProject(p)},'عدّل'))))]}
function vBanners(){const add=(tag,ph)=>()=>{const b={id:'b'+Date.now().toString(36),show:true,until:'',tag:{ar:tag,en:''},title:{ar:'',en:''},text:{ar:'',en:''},btn:{ar:'',en:''},link:'#contact',color:'#4169e1',img:'',imgM:'',layout:'full'};D.banners.unshift(b);draw();edBanner(b)};
  return[el('div',{class:'hd'},el('h2',{},'البانر الرئيسي'),el('div',{class:'row'},el('button',{class:'b main',type:'button',onclick:add('عرض')},'أضف عرض'),el('button',{class:'b',type:'button',onclick:add('ورشة')},'أضف ورشة'),el('button',{class:'b',type:'button',onclick:add('إعلان')},'أضف إعلان')),el('p',{},'أول بانر ظاهر هو اللي الزائر يشوفه الأول، والباقي بالسحب.')),
  ...D.banners.map((b,i)=>el('div',{class:'it'+(b.show?'':' off')},mover(D.banners,i),b.img||b.imgM?pict(src(b.img||b.imgM)):el('div',{class:'no',style:'background:'+b.color}),el('div',{},el('b',{},b.title.ar||b.tag.ar||'بانر بدون عنوان'),el('small',{},b.until?(b.until<new Date().toLocaleDateString('en-CA')?'انتهى في '+b.until:'لحد '+b.until):b.tag.ar)),el('div',{class:'do'},sw('ظاهر',b,'show',draw),el('button',{class:'b',type:'button',onclick:()=>edBanner(b)},'عدّل'))))]}
function vStats(){return[el('div',{class:'hd'},el('h2',{},'أرقام العداد'),el('p',{},'علامة + بتتضاف لوحدها قبل كل رقم.')),...D.stats.map(s=>el('div',{class:'it',style:'grid-template-columns:1fr 1.4fr 1.4fr'},field('الرقم',s,'n',{type:'number',min:0,inputMode:'numeric'}),two('الوصف',s,'label'),eng('الوصف بالإنجليزي',s,'label')))]}

/* ---------- editors ---------- */
const ed=$('#edit');function panel(title,del,...k){const t=ed.open?ed.scrollTop:0;ed.replaceChildren(el('div',{class:'top'},el('h2',{},title),el('div',{class:'row'},del&&el('button',{class:'b red',type:'button',onclick:del},'احذف'),el('button',{class:'b main',type:'button',onclick:()=>ed.close()},'تمام'))),el('div',{class:'st'},k));if(!ed.open)ed.showModal();ed.scrollTop=t}
ed.addEventListener('close',draw);
const remove=(a,x,t)=>()=>{const i=a.indexOf(x);a.splice(i,1);ed.close();toast(t,'رجّعه',()=>{a.splice(i,0,x);draw()})};
function newProject(){const p={id:'',show:true,featured:true,group:D.groups[0].id,name:{ar:'',en:''},year:String(new Date().getFullYear()),kind:{ar:'',en:''},line:{ar:'',en:''},story:{ar:'',en:''},link:'',color:'#4169e1',pics:[]};
  p.id='p'+Date.now().toString(36);D.projects.unshift(p);edProject(p)}
// the main project has its own section on the home page, so only one can hold that place
function setFlag(p){if(p.flag){for(const x of D.projects)if(x!==p)delete x.flag;p.scope=p.scope||{ar:'',en:''};p.insta=p.insta||'';p.growth=p.growth||{from:1,to:0,label:{ar:'متابع',en:'followers'}}}else delete p.flag;touch();edProject(p)}
const parts=p=>el('div',{class:'st'},el('h3',{},'أقسام الصور'),el('p',{class:'note'},'لو المشروع كبير، قسّم صوره (تغليف، موقع، فعاليات) واختار لكل صورة قسمها من فوق.'),(p.parts||[]).map((t,i)=>el('div',{class:'pt'},two('اسم القسم',t,'name'),eng('Part name',t,'name'),el('button',{class:'b red',type:'button',onclick(){p.parts.splice(i,1);for(const x of p.pics)if(x.part===t.id)delete x.part;touch();edProject(p)}},'شيله'))),
  el('div',{},el('button',{class:'b',type:'button',onclick(){(p.parts=p.parts||[]).push({id:'s'+Date.now().toString(36),name:{ar:'',en:''}});touch();edProject(p)}},'أضف قسم')));
const partOf=(p,x)=>{const s=el('select',{ariaLabel:'قسم الصورة',onchange(){if(s.value)x.part=s.value;else delete x.part;touch()}},el('option',{value:''},'بدون قسم'),p.parts.map(t=>el('option',{value:t.id},t.name.ar||t.name.en||'قسم بدون اسم')));s.value=x.part||'';return s};
function edProject(p){const up=(multi,cb)=>picker(multi,async f=>{const r=[];for(const x of f)r.push(await take(x,p.id,PROJ,p.color));cb(r);edProject(p)});
  panel('مشروع',remove(D.projects,p,'المشروع اتحذف من القائمة'),
    el('div',{class:'cover'},p.pics[0]?el('img',{src:src(p.pics[0].src),alt:'الثامبنيل'}):el('div',{class:'no'},'لسه مفيش صورة'),el('div',{},el('button',{class:'b main',type:'button',onclick:()=>up(false,r=>p.pics.unshift(...r))},p.pics[0]?'غيّر الثامبنيل':'ارفع الثامبنيل'),el('p',{},p.pics[0]?'الثامبنيل القديم بينزل مع صور المشروع، وتقدر تشيله من تحت.':'المشروع بيظهر في الموقع بعد ما ترفع له صورة. أحسن مقاس 1600×1200.'))),
    two('اسم المشروع',p,'name'),el('div',{class:'g2'},field('السنة',p,'year',{inputMode:'numeric',maxLength:9}),two('نوع الشغل',p,'kind',{placeholder:'هوية بصرية'})),
    two('جملة واحدة عن الفكرة',p,'line',{area:2}),two('قصة المشروع',p,'story',{area:6,placeholder:'العميل مين، والفكرة جت منين، واتنفذت إزاي'}),
    el('h3',{},'صور المشروع'),el('div',{class:'pics'},p.pics.map((x,i)=>el('div',{},el('img',{src:thumb(x.src),alt:'',loading:'lazy'}),el('div',{class:'row'},i?el('button',{type:'button',onclick(){p.pics.splice(i,1);p.pics.unshift(x);touch();edProject(p)}},'خليها الثامبنيل'):el('span',{class:'note'},'الثامبنيل'),el('button',{type:'button',ariaLabel:'شيل الصورة',onclick(){p.pics.splice(i,1);touch();edProject(p)}},'شيل')),i&&p.parts&&p.parts.length?partOf(p,x):null))),
    el('div',{},el('button',{class:'b',type:'button',onclick:()=>up(true,r=>p.pics.push(...r))},'أضف صور')),
    el('div',{class:'g2'},choose('المجال',p,'group',D.groups.map(g=>[g.id,g.name.ar])),field('لون الخلفية ورا الصورة',p,'color',{type:'color'})),
    parts(p),
    field('رابط المشروع (بيهانس أو موقع)',p,'link',{type:'url',dir:'ltr',placeholder:'https://'}),
    el('div',{class:'row'},sw('ظاهر في الموقع',p,'show'),sw('مختار في أول الأعمال',p,'featured'),sw('المشروع الرئيسي (له قسم لوحده في الرئيسية)',p,'flag',()=>setFlag(p))),
    p.flag&&el('div',{class:'st'},el('h3',{},'المشروع الرئيسي'),el('div',{class:'g2'},field('المتابعين في البداية',p.growth,'from',{type:'number',min:1,inputMode:'numeric'}),field('المتابعين دلوقتي',p.growth,'to',{type:'number',min:0,inputMode:'numeric'})),two('الكلام تحت الرقم',p.growth,'label'),two('اللي اتعمل في المشروع (كل حاجة في سطر)',p,'scope',{area:6}),field('رابط إنستغرام',p,'insta',{type:'url',dir:'ltr',placeholder:'https://www.instagram.com/'}),el('p',{class:'note'},'لو رقم المتابعين دلوقتي صفر، القسم بيظهر من غير العداد والنقط.')),
    more('النسخة الإنجليزية (اختياري)',el('p',{class:'note'},'لو سبتها فاضية، الموقع الإنجليزي بيعرض العربي مكانها.'),eng('Project name',p,'name'),eng('Type of work',p,'kind'),eng('One line',p,'line',{area:2}),eng('Story',p,'story',{area:6}),p.flag&&eng('Words under the number',p.growth,'label'),p.flag&&eng('What was made (one per line)',p,'scope',{area:6})))}
function edBanner(b){const up=(k,max)=>()=>picker(false,async f=>{b[k]=(await take(f[0],'banner',[['',max]],b.color,b.layout==='orbit')).src;edBanner(b)});
  const slot=(k,t,size,max)=>el('div',{class:'cover'},b[k]?el('img',{src:src(b[k]),alt:''}):el('div',{class:'no'},'بدون صورة'),el('div',{},el('h3',{},t),el('div',{class:'row',style:'margin-top:8px'},el('button',{class:'b',type:'button',onclick:up(k,max)},b[k]?'غيّرها':'ارفع صورة'),b[k]&&el('button',{class:'b red',type:'button',onclick(){b[k]='';touch();edBanner(b)}},'شيلها')),el('p',{},size)));
  panel('بانر',remove(D.banners,b,'البانر اتحذف من القائمة'),
    slot('img','صورة الكمبيوتر','2240×1120. سيب الكلام المهم في النص لأن الأطراف ممكن تتقص. لو اخترت شكل الكروت، ارفع صورتك PNG من غير خلفية.',2240),slot('imgM','صورة الجوال','1080×1440. لو سبتها فاضية بنستخدم صورة الكمبيوتر.',1440),
    choose('شكل الصورة',b,'layout',[['full','تملا البانر كله'],['side','جنب الكلام'],['orbit','صورة مفرّغة وحولها كروت المشاريع']]),
    el('p',{class:'note'},'لو التصميم مكتوب عليه كل حاجة، سيب الكلام تحت فاضي وحط الرابط بس. ولو مفيش صورة، البانر بيظهر بلونك وعلامتك المتحركة.'),
    two('كلمة صغيرة في الأول',b,'tag'),two('العنوان',b,'title',{placeholder:'خصم 20% على الهويات البصرية'}),two('التفاصيل',b,'text',{area:3}),
    el('div',{class:'g2'},two('كلام الزر',b,'btn',{placeholder:'احجز مكانك'}),field('الزر يفتح إيه',b,'link',{dir:'ltr',placeholder:'https://',list:'links'})),el('datalist',{id:'links'},[['#contact','قسم التواصل'],['#work','قسم الأعمال'],['https://wa.me/','واتساب: اكتب رقمك بعدها']].map(([v,t])=>el('option',{value:v},t))),
    el('div',{class:'g2'},field('آخر يوم للبانر (اختياري)',b,'until',{type:'date'}),field('لون الخلفية',b,'color',{type:'color'})),sw('ظاهر في الموقع',b,'show'),
    more('النسخة الإنجليزية (اختياري)',eng('Small word',b,'tag'),eng('Title',b,'title'),eng('Details',b,'text',{area:3}),eng('Button',b,'btn')))}

/* ---------- preview: the real site, reading the draft ---------- */
$('#see').onclick=()=>{$('#stage').replaceChildren(el('iframe',{src:'../?preview',title:'معاينة الموقع'}));$('#show').showModal()};
$('#shut').onclick=()=>$('#show').close();$('#show').addEventListener('close',()=>$('#stage').replaceChildren());
$('#phone').onclick=e=>{const on=$('#stage').classList.toggle('ph');e.target.setAttribute('aria-pressed',on)};

/* ---------- key ---------- */
$('#mk').href='https://github.com/settings/personal-access-tokens/new?'+new URLSearchParams({name:'SKNDR control panel',description:'Lets the SKNDR Studio control panel save projects, banners and numbers',target_name:OWNER,expires_in:'366',contents:'write'});
let then=null;const ask=cb=>{then=cb;$('#kerr').textContent='';$('#tok').value='';$('#key').showModal()};$('#kno').onclick=()=>$('#key').close();
$('#keyf').onsubmit=async e=>{e.preventDefault();const t=$('#tok').value.trim();if(!t){$('#kerr').textContent='الصق المفتاح الأول.';return}const old=token;token=t;$('#kgo').disabled=true;$('#kerr').textContent='';
  try{const r=await gh('');if(!r.permissions||!r.permissions.push)throw new Error('المفتاح مش مسموح له يعدّل على SkndrStudio. اتأكد إن Contents مكتوب عليها Read and write.');store('skndr-key',null);try{($('#keep').checked?localStorage:sessionStorage).setItem('skndr-key',t)}catch(x){}$('#key').close();then&&then()}catch(x){token=old;$('#kerr').textContent=x.message}$('#kgo').disabled=false};

/* ---------- publish: every change goes up as one commit ---------- */
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.onerror=()=>j(new Error('الصورة ما اتقرتش. ارفعها تاني.'));f.readAsDataURL(b)});
function check(){for(const p of D.projects)if(p.show&&!(p.name.ar.trim()||p.name.en.trim()))return'فيه مشروع ظاهر من غير اسم. اكتب اسمه أو اخفيه.';for(const p of D.projects)if(p.show&&!p.pics.length)return`مشروع "${p.name.ar||p.name.en}" من غير ثامبنيل. ارفع صورة أو اخفيه.`;for(const p of D.projects)if(p.insta&&!/^https:\/\//i.test(p.insta))return`الرابط "${p.insta}" لازم يبدأ بـ https://`;for(const o of[...D.projects,...D.banners])if(o.link&&!/^(https?:\/\/|#|mailto:)/i.test(o.link))return`الرابط "${o.link}" لازم يبدأ بـ https://`;return''}
async function publish(force){if(busy)return;const bad=check();if(bad)return toast(bad);if(!token)return ask(()=>publish());busy=true;touch();
  try{say('بتأكد من آخر نسخة...');let head=(await gh('git/ref/heads/'+BRANCH)).object.sha;const now=await remote(head);
    if(now!==base&&JSON.stringify(JSON.parse(now))!==saved&&!force){busy=false;touch();toast('المحتوى اتغيّر من جهاز أو مكان تاني.','انشر نسختي',()=>publish(true));return}
    let text=JSON.stringify(D,null,1);const files=[];for(const[u,f]of added)if(text.includes(u)){text=text.split(u).join(f[0].path);if(!done.has(u))files.push(...f)}
    const tree=[{path:FILE,mode:'100644',type:'blob',content:text}];let n=0;for(const f of files){say(`برفع الصور ${++n} من ${files.length}...`);tree.push({path:f.path,mode:'100644',type:'blob',sha:(await gh('git/blobs',{method:'POST',body:{content:await b64(f.blob),encoding:'base64'}})).sha})}
    say('بنشر التعديلات...');const root=(await gh('git/commits/'+head)).tree.sha,t=await gh('git/trees',{method:'POST',body:{base_tree:root,tree}}),c=await gh('git/commits',{method:'POST',body:{message:'Update site content from the control panel',tree:t.sha,parents:[head]}});
    await gh('git/refs/heads/'+BRANCH,{method:'PATCH',body:{sha:c.sha,force:false}});
    // keep the local pictures on screen until the site has the new ones, but remember what was saved
    added.forEach((f,u)=>text.includes(f[0].path)&&done.add(u));base=text;const sent=JSON.stringify(D);saved=sent;busy=false;touch();say('اتنشر. الموقع بيتحدّث في دقيقة تقريبًا...');live(text)}
  catch(e){busy=false;touch();if(e.status===401||e.status===403||e.status===404){toast(e.message,'غيّر المفتاح',()=>ask(()=>publish()))}else toast(e.status===422||e.status===409?'حصل تعديل تاني في نفس اللحظة. اضغط انشر مرة تانية.':e.message)}}
async function live(text){for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,5000));if(base!==text)return;try{const r=await fetch('../data/site.json',{cache:'no-store'});if(r.ok&&await r.text()===text){if(!dirty())say('الموقع اتحدّث');toast('التعديلات ظهرت على الموقع','افتح الموقع',()=>open('../','_blank','noopener'));return}}catch(e){}}if(!dirty())say('اتنشر. لو ما ظهرش، حدّث الموقع بعد كام دقيقة.')}
$('#pub').onclick=()=>publish();

(async()=>{say('بحمّل المحتوى...');try{let t=null;if(token)try{t=await remote()}catch(e){if(e.status===401)toast(e.message,'غيّر المفتاح',()=>ask())}if(t===null){const r=await fetch('../data/site.json',{cache:'no-cache'});if(!r.ok)throw 0;t=await r.text()}load(t);draw()}catch(e){say('المحتوى ما اتحمّلش. حدّث الصفحة.')}})();
})();
