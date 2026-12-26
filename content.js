// All editable text lives here and in index.html. Arabic page text is in index.html; its English twin is EN below.
const EN={skip:'Skip',nHome:'Home',nWork:'Work',hint:'Drag in any direction',lMap:'Map of the page',lSheet:'Work sheet',cnt:'Work',nMark:'The mark',nName:'Principles',nAbout:'About',nContact:'Contact',
h1:'Muhammad Skndry',
intro:'I build brand identities, packaging and campaigns, and design how they move. I start with one clear idea, then build the system around it.',
reel:'Play the showreel',role:'Art director',see:'See the work',workT:'Selected work',set0:'Brands and campaigns',set1:'Science and teaching',
markT:'How the mark is built',s1:'Axes',s1p:'Limits, and one axis the mark balances on.',s2:'One line',s2p:'A continuous path that crosses itself, from start to end.',s3:'Weight',s3p:'One thickness along the whole path.',s4:'Play',s4p:'The space in the middle is the meaning: media that starts with a press.',
nameT:'Five principles in one sentence',
say:'I am Muhammad Skndry, an art director and science teacher living in Saudi Arabia. I look for the one idea a brand can own, then remove whatever gets in its way.',
abP:'I work on a brand from the first idea to the last application: the mark, the system around it, the packaging, the poster and the motion. For my pupils I design games and tools they learn with. AI is part of how I work. Choosing is still my job.',
conT:'Start your project',q1:'What do you need?',q2:'What is the character of the brand?',q3:'One line about your idea',copy:'Copy the message',mail:'Send it by email',
foot:'Muhammad Skndry, Art Director',up:'Back to top',close:'Close',
lDock:'Site sections',lPrev:'Previous',lNext:'Next',c1:'I need',cm:',',c2:'and the brand feels',lMode:'Dark or light mode',lLine:'Project pictures',lDraft:'Construction drawing of the mark',lMe:'Muhammad Skndry',lReel:'Showreel',reelN:'Showreel',sec:'32 seconds',lSnd:'Motion sounds',lIcon:'Draw the icon again',lOpen:'Play the showreel',ph:'For example: a new café that needs an identity and packaging'};

const T={ar:{title:'محمد سكندري، مدير فني | SKNDR Studio',copied:'تم النسخ',
  need:['هوية بصرية','تغليف','حملة','موشن','تعليق صوتي','شيء آخر'],mood:['جريء','هادئ','حيوي','بسيط'],
  msg:(n,m,i)=>`مرحبًا محمد،\nأحتاج إلى: ${n}.\nوطابع العلامة: ${m}.${i?'\n'+i:''}\nبانتظار ردّك.`,subject:'مشروع جديد'},
 en:{title:'Muhammad Skndry, Art Director | SKNDR Studio',copied:'Copied',
  need:['a brand identity','packaging','a campaign','motion','a voice-over','something else'],mood:['bold','calm','lively','simple'],
  msg:(n,m,i)=>`Hi Muhammad,\nWhat I need: ${n}.\nThe character of the brand: ${m}.${i?'\n'+i:''}\nLooking forward to your reply.`,subject:'New project'}};

const PILLARS=[
 ['Storytelling','السرد','خط واحد يحكي من أوله إلى آخره.','One line, told from beginning to end.'],
 ['Knowledge','المعرفة','طبقة فوق طبقة، من الأرض إلى فوق.','Layer on layer, from the ground up.'],
 ['Novelty','التجديد','قائمان متوقعان، ومائل لا يتوقعه أحد.','Two uprights you expect, one diagonal you do not.'],
 ['Design','التصميم','خطوط إرشاد ونقاط تصير شكلًا.','Guides and anchor points become form.'],
 ['Revolution','الثورة','دورة كاملة، ثم أثر يبقى.','One full turn, then the impact stays.']];

// name (ar, en) | kind (ar, en) | one line (ar, en) | pictures (the first is on the card) | ground behind them
const WORKS=[[
 ['إيجيتال إكسبو','EgytalExpo','هوية بصرية، 2024','Brand identity, 2024','هوية لاستوديو إبداعي، مبنية من أقواس وشرارة واحدة.','An identity for a creative studio, built from arcs and a single spark.',['egytal-07','egytal-09','egytal-12','egytal-13'],'#1f4a55'],
 ['ناكسو','Naxu','هوية بصرية، 2022','Brand identity, 2022','قطرة نفط وجدناها داخل حرف n.','A drop of oil, found inside the letter n.',['naxu-08','naxu-04','naxu-03','naxu-07'],'#d9b05f'],
 ['كوشينو','Cuscino','شعار وتغليف','Logo and packaging','تغليف مفروشات يشرح نفسه من نظرة.','Bedding packaging that explains itself in one glance.',['cuscino-foam','cuscino-feather'],'#6b2032'],
 ['سهل صفا','Sahl Safa','هوية بصرية، 2022','Brand identity, 2022','ورقة وأسهم الدخول والخروج وحرف S في طيّة واحدة.','Paper, entry and exit arrows and the letter S in one fold.',['sahl-09','sahl-01','sahl-04'],'#8e1f24'],
 ['بيكري هت','Bakery Hut','هوية وتغليف، 2022','Identity and packaging, 2022','مونوغرام طري ودعوة من كلمتين: taste it.','A soft monogram and a two-word invitation: taste it.',['bakery-04','bakery-07','bakery-05'],'#d7e4eb'],
 ['مدارس سماء الإبداع','Samaa Al-ebdaa Schools','إخراج فني لحملة','Campaign art direction','بوسترات وبانر لليوم العالمي للغة العربية.','Posters and a banner for World Arabic Language Day.',['samaa-original','samaa-cam1','samaa-cam3'],'#eee3cf'],
 ['أوليجو','Oligo','هوية بصرية، 2022','Brand identity, 2022','ثلاثة حروف صارت ثلاثة أشكال مصمتة.','Three initials reduced to three solid shapes.',['oligo-01','oligo-08','oligo-06'],'#f9dcc5'],
 ['لوميت','Lumit','هوية وأيقونة تطبيق، 2022','Identity and app icon, 2022','ثقل الخط القوطي على علامة مولودة للشاشة.','Blackletter weight on a screen-first brand.',['lumit-03','lumit-04'],'#19a3a6'],
 ['ملصقات BNR','BNR Labels','رسوم مولّدة بالذكاء الاصطناعي','AI-generated illustration series','مجموعة رسوم تبدو كأنها من يد واحدة.','Label illustrations that look like they came from one hand.',['bnr-sultan','bnr-niran','bnr-saffron','bnr-malek'],'#f6ecda'],
],[
 ['دوري أبطال العلوم','Science Champions League','لعبة أسئلة للفصل','Classroom quiz game','بطولة علوم للفصل كله من شاشة واحدة.','A science tournament for the whole class, run from one screen.',['league-home','league-q','league-champ'],'#231a33'],
 ['العالم الصغير','Small World','مغامرة علوم للصفوف الأولى','Science adventure for early primary','خمسة عوالم صغيرة، كل عالم موضوع علمي.','Five small worlds, each one a science topic.',['small-home','small-map','small-w1'],'#97d6fe'],
 ['مُتقن','Motqin','تطبيق تدريب على العلوم','Science practice app','473 سؤالًا مرتّبة كرحلة.','473 questions, laid out as a journey.',['motqin-hero','motqin-day'],'#3a56c9'],
 ['مُعين','Moeen','مساعد للمعلّمين','Assistant for teachers','ورق الفصل كله جاهز في دقائق.','The paperwork of a class, ready in minutes.',['moeen-home','moeen-phone','moeen-cert'],'#e6e0f6'],
 ['مجهري','Mijhari','مذكرات علوم، الصفوف 3 إلى 6','Science notes, grades 3 to 6','مذكرات تشرح بالصورة قبل الكلام.','Science notes that explain by showing.',['mijhari-hero','mijhari-units','mijhari-map'],'#cfc4ea'],
]];

