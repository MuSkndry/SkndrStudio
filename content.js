// Fixed page text. Arabic is in index.html; its English twin is EN below. Projects, banners and numbers are in data/site.json (edited from /admin/).
const EN={nHome:'Home',nWork:'Work',nServe:'Services',nAbout:'About',nContact:'Contact',
workT:'Selected work',workP:'Press any project to read its idea and see every picture.',allT:'All work',srvT:'What I offer',logT:'Logos I designed',lBanner:'Main banner',lStats:'Numbers',
markT:'How the mark is built',s1:'Axes',s1p:'Limits, and one axis the mark balances on.',s2:'One line',s2p:'A continuous path that crosses itself, from start to end.',s3:'Weight',s3p:'One thickness along the whole path.',s4:'Play',s4p:'The space in the middle is the meaning: media that starts with a press.',
nameT:'Five principles in one sentence',
say:'I am Muhammad Skndry, an art director and science teacher living in Saudi Arabia. I look for the one idea a brand can own, then remove whatever gets in its way.',
abP:'I have more than 16 years of experience. I work on a brand from the first idea to the last application: the mark, the system around it, the packaging, the poster and the motion. For my pupils I design games and tools they learn with. AI is part of how I work. Choosing is still my job.',
conT:'Start your project',q1:'What do you need?',q2:'What is the character of the brand?',q3:'One line about your idea',copy:'Copy the message',mail:'Send it by email',
foot:'Muhammad Skndry, Art Director',close:'Close',
lDock:'Site sections',lMode:'Dark or light mode',lDraft:'Construction drawing of the mark',lMe:'Muhammad Skndry with the Russian word for search repeated around him',lEye:'An eye behind glasses with the line: Your vision, our creative support',lReel:'Showreel',reelN:'Showreel',sec:'32 seconds',lSnd:'Motion sounds',lOpen:'Play the showreel',ph:'For example: a new café that needs an identity and packaging'};

const T={ar:{title:'محمد سكندري، مدير فني | SKNDR Studio',copied:'تم النسخ',cOpen:'افتح',cPlay:'شغّل',cPick:'اختر',hint:'هزّ الماوس بسرعة',hintT:'اضغط على العلامة',spin:'اسحب الكروت أو اضغط على واحد',all:'الكل',more:'اقرأ عن المشروع',year:'السنة',kind:'النوع',field:'المجال',next:'المشروع التالي',visit:'افتح الرابط',site:'زُر الموقع',insta:'الحساب على إنستغرام',flag:'من أهم مشاريع حياتي',full:'اقرأ القصة كاملة',dots:n=>`النقاط المضيئة أول ${n} متابعين، وكل نقطة بعدها 100.`,beh:'المشروع على بيهانس',shots:n=>n>10?n+' صورة':n>2?n+' صور':n===2?'صورتان':'صورة واحدة',sep:'، ',fail:'تعذّر تحميل المحتوى. حدّث الصفحة.',
  need:['هوية بصرية','تغليف','حملة','موشن','تعليق صوتي','شيء آخر'],mood:['جريء','هادئ','حيوي','بسيط'],
  msg:(n,m,i)=>`مرحبًا محمد،\nأحتاج إلى: ${n}.\nوطابع العلامة: ${m}.${i?'\n'+i:''}\nبانتظار ردّك.`,subject:'مشروع جديد'},
 en:{title:'Muhammad Skndry, Art Director | SKNDR Studio',copied:'Copied',cOpen:'Open',cPlay:'Play',cPick:'Pick',hint:'Shake the mouse',hintT:'Tap the mark',spin:'Drag the cards, or press one',all:'All',more:'Read about it',year:'Year',kind:'Type',field:'Field',next:'Next project',visit:'Open the link',site:'Visit the site',insta:'See it on Instagram',flag:'One of the most important projects of my life',full:'Read the full story',dots:n=>`The bright dots are the first ${n} followers. Every other dot is 100 more.`,beh:'See it on Behance',shots:n=>n===1?'1 picture':n+' pictures',sep:', ',fail:'The content did not load. Refresh the page.',
  need:['a brand identity','packaging','a campaign','motion','a voice-over','something else'],mood:['bold','calm','lively','simple'],
  msg:(n,m,i)=>`Hi Muhammad,\nWhat I need: ${n}.\nThe character of the brand: ${m}.${i?'\n'+i:''}\nLooking forward to your reply.`,subject:'New project'}};

const PILLARS=[
 ['Storytelling','السرد','خط واحد يحكي من أوله إلى آخره.','One line, told from beginning to end.'],
 ['Knowledge','المعرفة','طبقة فوق طبقة، من الأرض إلى فوق.','Layer on layer, from the ground up.'],
 ['Novelty','التجديد','قائمان متوقعان، ومائل لا يتوقعه أحد.','Two uprights you expect, one diagonal you do not.'],
 ['Design','التصميم','خطوط إرشاد ونقاط تصير شكلًا.','Guides and anchor points become form.'],
 ['Revolution','الثورة','دورة كاملة، ثم أثر يبقى.','One full turn, then the impact stays.']];


// title (ar, en) | one line (ar, en) | projects that show it
const SERVICES=[
 ['الهوية البصرية','Brand identity','الشعار، والنظام الذي يعيش حوله: لون وخط وشبكة وتطبيقات.','The mark and the system that lives around it: colour, type, grid and applications.',['alboon','egytal','naxu']],
 ['التغليف','Packaging','عبوة تشرح المنتج من نظرة، وتُقرأ من آخر المحل.','A pack that explains the product in one glance, from across the shop.',['alboon','cuscino','bakery']],
 ['الحملات والإخراج الفني','Campaigns and art direction','فكرة واحدة تمشي من البوستر إلى الشاشة بالشكل نفسه.','One idea that carries from the poster to the screen.',['alboon','samaa']],
 ['الموشن','Motion','حركة للشعار والإعلان والشوريل، لها سبب وإيقاع.','Motion for logos, ads and showreels, with a reason and a rhythm.',['reel']],
 ['ألعاب وأدوات تعليمية','Learning games and tools','تجارب يتعلّم بها الطلاب وهم يلعبون.','Experiences pupils learn from while they play.',['league','smallworld','motqin']],
 ['إخراج بالذكاء الاصطناعي','AI-powered direction','الذكاء الاصطناعي يوسّع الاحتمالات، والاختيار شغلي أنا.','AI widens the options. Choosing is my job.',['bnr','moeen']]];

const LOGOS=[['alboon','Alboon'],['amwal','Amwal'],['artx','Artx'],['cloudy','Cloudy'],['dafe','Dafe'],['dreamaze','Dreamaze'],['finmodel','Finmodel'],['globalcotton','Global Cotton'],['hectorscafe','Hector’s Café'],['masaar','Masaar Home'],['mkhaweer','Makhaweer Al Kuwait'],['momart','Momart'],['pixels','Pixels'],['repower','Repower'],['skem','Skem'],['yasso','Yasso Silvers']];
