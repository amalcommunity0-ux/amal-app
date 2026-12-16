-- Original AMAL learning programmes by need and age (written for AMAL; no third-party content).
-- Body formats by kind:
--   animated (narrated animated video): emojis|caption|motion   motion = in, bounce, wave, walk, grow, shake, float, spin, nod
--   song:      emoji|lyric|notes    notes like "C4 E4 G4:2" (":2" = twice as long, "-" = rest)
--   lesson:    learn|emoji|text   or   ask|emoji|question|correct|wrong|wrong
--   speech:    emoji|word|tip for the grown-up
--   story, routine, activity, worksheet: emoji|text      flashcards: emoji|word|sentence      quiz: emoji|question|correct|wrong|wrong
--   game, puzzle: interactive components keyed by id (body unused)
insert into public.learning_content
  (id, kind, category, skills, emoji, title_ar, title_en, objective_ar, objective_en, body_ar, body_en,
   min_age, max_age, difficulty, duration_min, accessibility, needs, status, created_by)
values
-- ================================================================ animated educational videos
('video-hello-friend', 'animated', 'social', '{social,communication}', '👋',
 $$كيف أسلّم على صديقي$$, $$Saying hello to a friend$$,
 $$نموذج مرئي لتحية الأصدقاء بالنظر والابتسامة والكلام أو الإشارة.$$, $$Video model for greeting friends with a look, a smile, words or a wave.$$,
$$🧒|هذا يوسف. يرى صديقته مريم في الحديقة.|in
👀|يوسف ينظر إلى مريم.|nod
😊|يبتسم يوسف.|grow
👋|يرفع يده ويلوّح: أهلاً يا مريم!|wave
👧|مريم تلوّح أيضاً: أهلاً يا يوسف!|wave
🧒👧|يمكن أن نقول أهلاً بالكلام أو بالإشارة. كلاهما رائع!|bounce$$,
$$🧒|This is Youssef. He sees his friend Mariam in the park.|in
👀|Youssef looks at Mariam.|nod
😊|Youssef smiles.|grow
👋|He raises his hand and waves: Hello Mariam!|wave
👧|Mariam waves too: Hello Youssef!|wave
🧒👧|We can say hello with words or with a wave. Both are great!|bounce$$,
 3, 10, 1, 2, '{no_reading,tts,no_time_limit}', '{autism,speech}', 'published', null),

('video-sharing-toys', 'animated', 'social', '{social,emotions}', '🧸',
 $$نتشارك اللعب$$, $$Sharing toys$$,
 $$فهم المشاركة وتبادل الأدوار من خلال مثال مرئي.$$, $$Understand sharing and taking turns through a visual example.$$,
$$🧒🚗|علي يلعب بالسيارة الحمراء.|in
👦|صديقه عمر يريد أن يلعب بها أيضاً.|walk
🤔|علي يفكر: يمكنني أن ألعب قليلاً ثم أعطيها لعمر.|nod
🚗➡️👦|علي يعطي السيارة لعمر. الآن دور عمر.|walk
⏳|علي ينتظر قليلاً.|float
🚗⬅️🧒|ثم يعيدها عمر لعلي. لعبا معاً وكانا سعيدين!|bounce$$,
$$🧒🚗|Ali is playing with the red car.|in
👦|His friend Omar wants to play with it too.|walk
🤔|Ali thinks: I can play a little, then give it to Omar.|nod
🚗➡️👦|Ali gives the car to Omar. Now it is Omar's turn.|walk
⏳|Ali waits a little.|float
🚗⬅️🧒|Then Omar gives it back. They played together and felt happy!|bounce$$,
 3, 9, 1, 2, '{no_reading,tts,no_time_limit}', '{autism,adhd}', 'published', null),

('video-waiting-turn', 'animated', 'social', '{attention,social}', '⏳',
 $$أنتظر دوري$$, $$Waiting for my turn$$,
 $$استراتيجيات بسيطة للانتظار: العدّ والتنفس والنظر لشيء آخر.$$, $$Simple waiting strategies: counting, breathing and looking at something else.$$,
$$🛝|الأطفال يقفون في صف للزحليقة.|in
🧒|سلمى تريد أن تلعب الآن!|shake
🖐️|لكن عليها أن تنتظر. تعدّ على أصابعها: ١، ٢، ٣، ٤، ٥.|nod
🌬️|تأخذ نفساً عميقاً ببطء.|grow
👀|تنظر إلى العصافير حتى يأتي دورها.|float
🛝😄|جاء دور سلمى! الانتظار يستحق!|bounce$$,
$$🛝|The children stand in a line for the slide.|in
🧒|Salma wants to play right now!|shake
🖐️|But she needs to wait. She counts on her fingers: 1, 2, 3, 4, 5.|nod
🌬️|She takes a slow, deep breath.|grow
👀|She watches the birds until it is her turn.|float
🛝😄|It's Salma's turn! Waiting was worth it!|bounce$$,
 3, 10, 1, 2, '{no_reading,tts,no_time_limit}', '{adhd,autism}', 'published', null),

('video-asking-break', 'animated', 'social', '{sensory,communication,emotions}', '🎧',
 $$أطلب استراحة$$, $$Asking for a break$$,
 $$تعلّم طلب استراحة عندما يكون المكان صاخباً أو مزدحماً.$$, $$Learn to ask for a break when a place is too loud or busy.$$,
$$🏫🔊|الفصل صاخب جداً اليوم.|shake
🧒😣|كريم يشعر أن الصوت كثير عليه.|shake
🙋|يرفع يده أو يُري بطاقة «استراحة».|wave
🧑‍🏫|المعلمة تقول: حسناً، خذ استراحة.|nod
🎧🪑|كريم يجلس في الركن الهادئ ويضع سماعة.|float
🧒😌|بعد قليل يشعر بالهدوء ويعود. طلب الاستراحة تصرف ذكي!|grow$$,
$$🏫🔊|The classroom is very loud today.|shake
🧒😣|Karim feels the noise is too much.|shake
🙋|He raises his hand or shows his "break" card.|wave
🧑‍🏫|The teacher says: OK, take a break.|nod
🎧🪑|Karim sits in the quiet corner with headphones.|float
🧒😌|Soon he feels calm and goes back. Asking for a break is a smart choice!|grow$$,
 4, 12, 1, 2, '{no_reading,tts,no_time_limit}', '{autism}', 'published', null),

('video-stop-think-do', 'animated', 'cognitive', '{attention,emotions,independence}', '🚦',
 $$قف، فكّر، افعل$$, $$Stop, think, do$$,
 $$خطوات التحكم في الاندفاع قبل التصرف: قف، فكّر في الخيارات، ثم افعل.$$, $$Impulse-control steps before acting: stop, think about choices, then do.$$,
$$🚦|عندما نشعر برغبة قوية في فعل شيء بسرعة، نتذكر الإشارة.|in
🔴|الأحمر: قف! أوقف جسمك لحظة.|shake
🟡|الأصفر: فكّر. ماذا يمكنني أن أفعل؟ ماذا سيحدث بعدها؟|nod
🟢|الأخضر: افعل الاختيار الجيد.|bounce
🧒✋🍪|مثال: رأيت آخر قطعة بسكويت. قف… فكّر… أسأل: هل يمكنني أخذها؟|nod
🏆|أحسنت! قف، فكّر، افعل يساعدك في كل مكان.|grow$$,
$$🚦|When we feel a strong urge to do something fast, we remember the traffic light.|in
🔴|Red: Stop! Freeze your body for a moment.|shake
🟡|Yellow: Think. What could I do? What will happen next?|nod
🟢|Green: Do the good choice.|bounce
🧒✋🍪|Example: I see the last biscuit. Stop... think... ask: may I have it?|nod
🏆|Well done! Stop, think, do helps you everywhere.|grow$$,
 5, 12, 2, 3, '{tts,no_time_limit}', '{adhd}', 'published', null),

('video-washing-hands', 'animated', 'daily_living', '{daily_living,independence}', '🧼',
 $$فيديو غسل اليدين$$, $$Handwashing video$$,
 $$نموذج مرئي خطوة بخطوة لغسل اليدين.$$, $$Step-by-step video model for washing hands.$$,
$$🚰|نفتح الماء.|in
💧👐|نبلّل اليدين.|float
🧼|نضع الصابون.|bounce
👐🫧|نفرك اليدين: الأمام، الخلف، وبين الأصابع.|shake
🚿|نشطف الصابون بالماء.|float
🧻|نجفف اليدين. يدان نظيفتان!|grow$$,
$$🚰|We turn on the water.|in
💧👐|We wet our hands.|float
🧼|We add soap.|bounce
👐🫧|We rub: front, back and between the fingers.|shake
🚿|We rinse off the soap.|float
🧻|We dry our hands. Clean hands!|grow$$,
 2, 8, 1, 2, '{no_reading,tts,no_time_limit}', '{down,autism}', 'published', null),

('video-eating-meal', 'animated', 'daily_living', '{daily_living,independence,fine_motor}', '🍽️',
 $$آكل وحدي$$, $$Eating by myself$$,
 $$تعلّم خطوات الأكل المستقل بالملعقة والجلوس على المائدة.$$, $$Learn the steps of eating independently with a spoon at the table.$$,
$$🪑|أجلس على الكرسي أمام المائدة.|in
🧼|يداي نظيفتان.|nod
🥄|أمسك الملعقة جيداً.|grow
🍚🥄|آخذ قليلاً من الطعام.|float
😋|أضعه في فمي وأمضغ ببطء.|nod
🥤|أشرب الماء بالكوب. أحسنت!|bounce$$,
$$🪑|I sit on my chair at the table.|in
🧼|My hands are clean.|nod
🥄|I hold the spoon well.|grow
🍚🥄|I scoop a little food.|float
😋|I put it in my mouth and chew slowly.|nod
🥤|I drink water from my cup. Well done!|bounce$$,
 2, 8, 1, 2, '{no_reading,tts,no_time_limit}', '{down}', 'published', null),

('video-visit-doctor', 'animated', 'social', '{social,sensory,emotions}', '🩺',
 $$زيارة الطبيب$$, $$Visiting the doctor$$,
 $$تهيئة مسبقة لزيارة الطبيب لتقليل القلق من المجهول.$$, $$Prepare for a doctor visit to reduce worry about the unknown.$$,
$$🏥|اليوم نذهب إلى الطبيب.|in
🪑⏳|نجلس في غرفة الانتظار قليلاً. يمكنني أن ألعب أو أنظر إلى كتاب.|float
🧑‍⚕️👋|الطبيب يقول: أهلاً!|wave
🩺|يسمع دقات قلبي بالسماعة. إنها باردة قليلاً.|nod
👄|قد ينظر في فمي: أقول «آآآ».|grow
🌟|انتهينا! كنت شجاعاً جداً.|bounce$$,
$$🏥|Today we go to the doctor.|in
🪑⏳|We sit in the waiting room for a while. I can play or look at a book.|float
🧑‍⚕️👋|The doctor says: Hello!|wave
🩺|The doctor listens to my heart. The stethoscope feels a bit cold.|nod
👄|The doctor may look in my mouth: I say "aaah".|grow
🌟|All done! I was very brave.|bounce$$,
 3, 10, 1, 2, '{no_reading,tts,no_time_limit}', '{autism}', 'published', null),

('video-numbers-1-5', 'animated', 'math', '{academics,numbers,animals}', '5️⃣',
 $$نعدّ مع الحيوانات ١ إلى ٥$$, $$Counting animals 1 to 5$$,
 $$ربط الأرقام من ١ إلى ٥ بالكميات بشكل مرئي.$$, $$Connect numbers 1 to 5 with amounts visually.$$,
$$🐶|واحد: كلب واحد.|in
🐱🐱|اثنان: قطتان.|bounce
🐰🐰🐰|ثلاثة: ثلاثة أرانب.|bounce
🐥🐥🐥🐥|أربعة: أربعة كتاكيت.|bounce
🐟🐟🐟🐟🐟|خمسة: خمس سمكات.|bounce
🖐️|واحد، اثنان، ثلاثة، أربعة، خمسة! عددنا معاً.|wave$$,
$$🐶|One: one dog.|in
🐱🐱|Two: two cats.|bounce
🐰🐰🐰|Three: three rabbits.|bounce
🐥🐥🐥🐥|Four: four chicks.|bounce
🐟🐟🐟🐟🐟|Five: five fish.|bounce
🖐️|One, two, three, four, five! We counted together.|wave$$,
 2, 6, 1, 2, '{no_reading,tts,no_time_limit}', '{down,learning}', 'published', null),

('video-big-feelings', 'animated', 'social', '{emotions,sensory}', '🌈',
 $$المشاعر الكبيرة والجسم الهادئ$$, $$Big feelings, calm body$$,
 $$التعرف على المشاعر القوية وطرق تهدئة الجسم.$$, $$Notice strong feelings and learn ways to calm the body.$$,
$$😠|أحياناً نشعر بالغضب. الوجه يسخن واليدان تنقبضان.|shake
😢|أحياناً نشعر بالحزن. نريد أن نبكي.|float
😨|أحياناً نشعر بالخوف. القلب يدق بسرعة.|shake
🌬️|ماذا نفعل؟ نتنفس ببطء: شهيق… زفير…|grow
🤗|نعانق شيئاً طرياً أو نطلب حضناً.|nod
🗣️|نقول ما نشعر به: أنا غاضب، أنا حزين. كل المشاعر مقبولة.|bounce$$,
$$😠|Sometimes we feel angry. Our face gets hot and our hands squeeze.|shake
😢|Sometimes we feel sad. We want to cry.|float
😨|Sometimes we feel scared. Our heart beats fast.|shake
🌬️|What can we do? Breathe slowly: in... out...|grow
🤗|Hug something soft, or ask for a hug.|nod
🗣️|Say how we feel: I'm angry, I'm sad. All feelings are OK.|bounce$$,
 4, 12, 1, 2, '{no_reading,tts,no_time_limit}', '{autism,adhd}', 'published', null),

('video-letter-friends', 'animated', 'language', '{language,academics}', '🔡',
 $$أصدقاء الحروف$$, $$Letter friends$$,
 $$التعرف على أصوات بعض الحروف وكلمات تبدأ بها.$$, $$Meet the sounds of some letters and words that start with them.$$,
$$أ 🐰|أ… أرنب. حرف الألف يبدأ به أرنب.|in
ب 🦆|ب… بطة. حرف الباء يبدأ به بطة.|bounce
ت 🍎|ت… تفاحة.|bounce
س 🐟|س… سمكة.|bounce
ش ☀️|ش… شمس.|bounce
🎉|رائع! تعرفت على أصدقاء الحروف.|grow$$,
$$A 🍎|A... apple. Apple starts with A.|in
B ⚽|B... ball. Ball starts with B.|bounce
C 🐱|C... cat.|bounce
D 🐶|D... dog.|bounce
S ☀️|S... sun.|bounce
🎉|Great! You met the letter friends.|grow$$,
 4, 8, 1, 2, '{tts,no_time_limit}', '{learning,speech}', 'published', null),

('video-crossing-street', 'animated', 'daily_living', '{daily_living,attention,independence}', '🚸',
 $$نعبر الشارع بأمان$$, $$Crossing the street safely$$,
 $$خطوات عبور الشارع مع شخص كبير.$$, $$Steps for crossing the street with a grown-up.$$,
$$🚶‍♂️🧒|أمسك يد الشخص الكبير.|walk
✋|نقف عند الرصيف.|shake
👀⬅️➡️|ننظر يميناً ويساراً.|nod
🚗|ننتظر حتى تقف السيارات.|float
🚸|نعبر معاً بخطوات ثابتة، لا نجري.|walk
✅|وصلنا بأمان!|bounce$$,
$$🚶‍♂️🧒|Hold the grown-up's hand.|walk
✋|We stop at the kerb.|shake
👀⬅️➡️|We look left and right.|nod
🚗|We wait until the cars stop.|float
🚸|We cross together with steady steps, no running.|walk
✅|We got there safely!|bounce$$,
 5, 12, 1, 2, '{no_reading,tts,no_time_limit}', '{adhd,down}', 'published', null),

-- ================================================================ songs (original lyrics and tunes)
('song-hello', 'song', 'social', '{music,social,communication}', '🎵',
 $$أغنية أهلاً$$, $$Hello song$$,
 $$بداية يوم مبهجة وتدريب على التحية من خلال الغناء.$$, $$A cheerful start and greeting practice through singing.$$,
$$👋|أهلاً أهلاً يا صديقي|C4 E4 G4 G4 A4 G4 E4:2
😊|كيف حالك اليوم؟|F4 F4 E4 E4 D4:2
🙌|هيا نلعب ونتعلم|C4 E4 G4 G4 A4 G4 E4:2
💜|أنا سعيد بلقائك|F4 E4 D4 D4 C4:2$$,
$$👋|Hello, hello, my friend|C4 E4 G4 G4 A4 G4 E4:2
😊|How are you today?|F4 F4 E4 E4 D4:2
🙌|Let's play and learn together|C4 E4 G4 G4 A4 G4 E4:2
💜|I'm happy you are here|F4 E4 D4 D4 C4:2$$,
 2, 8, 1, 2, '{no_reading,tts,no_time_limit}', '{autism,down,speech}', 'published', null),

('song-wash-hands', 'song', 'daily_living', '{music,daily_living}', '🫧',
 $$أغنية غسل اليدين$$, $$Handwashing song$$,
 $$تذكّر خطوات غسل اليدين بالغناء.$$, $$Remember the handwashing steps by singing.$$,
$$💧|ماء ماء نبلّل اليدين|G4 G4 E4 E4 G4 G4 E4:2
🧼|صابون صابون نفرك نفرك|A4 A4 G4 G4 E4 E4 D4:2
🫧|فوق وتحت وبين الأصابع|G4 G4 E4 E4 G4 A4 G4:2
🧻|نشطف ونجفف يداي نظيفة|F4 E4 D4 E4 C4:2$$,
$$💧|Water, water, wet your hands|G4 G4 E4 E4 G4 G4 E4:2
🧼|Soap, soap, rub and rub|A4 A4 G4 G4 E4 E4 D4:2
🫧|Top and bottom, in between|G4 G4 E4 E4 G4 A4 G4:2
🧻|Rinse and dry, my hands are clean|F4 E4 D4 E4 C4:2$$,
 2, 7, 1, 2, '{no_reading,tts,no_time_limit}', '{down,autism}', 'published', null),

('song-counting', 'song', 'math', '{music,numbers,academics}', '🖐️',
 $$أغنية الأصابع$$, $$Finger counting song$$,
 $$العد من ١ إلى ٥ بالأصابع مع الإيقاع.$$, $$Count 1 to 5 on your fingers with rhythm.$$,
$$☝️|واحد إصبع يقول أهلاً|C4 D4 E4 C4 E4:2
✌️|اثنان إصبعان يرقصان|D4 E4 F4 D4 F4:2
🤟|ثلاثة أصابع تلعب معاً|E4 F4 G4 E4 G4:2
🖐️|أربعة خمسة كفّي كلها|G4 A4 G4 F4 E4 D4 C4:2$$,
$$☝️|One little finger says hello|C4 D4 E4 C4 E4:2
✌️|Two little fingers dance around|D4 E4 F4 D4 F4:2
🤟|Three little fingers play along|E4 F4 G4 E4 G4:2
🖐️|Four and five, my whole hand now|G4 A4 G4 F4 E4 D4 C4:2$$,
 2, 6, 1, 2, '{no_reading,tts,no_time_limit}', '{down,learning}', 'published', null),

('song-feelings', 'song', 'social', '{music,emotions}', '🎶',
 $$أغنية المشاعر$$, $$Feelings song$$,
 $$تسمية المشاعر والتعبير عنها بالغناء.$$, $$Name and express feelings through song.$$,
$$😀|عندما أفرح أبتسم|E4 G4 G4 E4 C4:2
😢|عندما أحزن أطلب حضناً|D4 F4 F4 D4 B3:2
😠|عندما أغضب أتنفس ببطء|E4 G4 G4 A4 G4:2
💜|كل المشاعر مقبولة|F4 E4 D4 C4:2$$,
$$😀|When I'm happy, I smile|E4 G4 G4 E4 C4:2
😢|When I'm sad, I ask for a hug|D4 F4 F4 D4 B3:2
😠|When I'm angry, I breathe slow|E4 G4 G4 A4 G4:2
💜|All my feelings are OK|F4 E4 D4 C4:2$$,
 3, 9, 1, 2, '{no_reading,tts,no_time_limit}', '{autism,adhd}', 'published', null),

('song-tidy-up', 'song', 'daily_living', '{music,independence,attention}', '🧹',
 $$أغنية الترتيب$$, $$Tidy-up song$$,
 $$تحويل الترتيب إلى روتين ممتع وواضح النهاية.$$, $$Turn tidying into a fun routine with a clear end.$$,
$$🧸|نرتب نرتب الألعاب|C4 C4 G4 G4 A4 A4 G4:2
📦|كل لعبة في صندوقها|F4 F4 E4 E4 D4 D4 C4:2
📚|الكتب على الرف|G4 G4 F4 F4 E4:2
✨|الغرفة الآن جميلة|E4 D4 C4 D4 C4:2$$,
$$🧸|Tidy, tidy, toys away|C4 C4 G4 G4 A4 A4 G4:2
📦|Every toy back in its box|F4 F4 E4 E4 D4 D4 C4:2
📚|Books go on the shelf|G4 G4 F4 F4 E4:2
✨|Now my room looks nice|E4 D4 C4 D4 C4:2$$,
 3, 8, 1, 2, '{no_reading,tts,no_time_limit}', '{adhd}', 'published', null),

-- ================================================================ speech practice ("say it with me")
('speech-first-words', 'speech', 'language', '{communication,language}', '🗣️',
 $$كلماتي الأولى$$, $$My first words$$,
 $$تقليد كلمات يومية مهمة بعد سماعها، مع دعم بالصور.$$, $$Imitate important everyday words after hearing them, with picture support.$$,
$$👩|ماما|اقترب من وجه الطفل وقل الكلمة ببطء.
👨|بابا|امدح أي محاولة، حتى لو كانت صوتاً واحداً.
💧|مية|اعرض كوب ماء حقيقي إن أمكن.
➕|كمان|استخدمها أثناء اللعب: «كمان؟»
🍞|عيش|قلها وقت الأكل.
🙋|ساعدني|علّمها مع إشارة اليد.$$,
$$👩|Mummy|Get close to your child's face and say the word slowly.
👨|Daddy|Praise any attempt, even a single sound.
💧|Water|Show a real cup of water if you can.
➕|More|Use it during play: "More?"
🍞|Bread|Say it at mealtimes.
🙋|Help|Teach it together with a hand sign.$$,
 2, 6, 1, 5, '{no_reading,tts,parent_led,no_time_limit}', '{speech,down}', 'published', null),

('speech-animal-sounds', 'speech', 'language', '{communication,animals}', '🐮',
 $$أصوات الحيوانات$$, $$Animal sounds$$,
 $$أصوات سهلة ومرحة تمهّد للكلام.$$, $$Easy, fun sounds that prepare for speech.$$,
$$🐮|مووو|استدر شفتيك وأطل الصوت.
🐑|ماااء|افتح الفم واسع.
🐱|مياو|بالغ في حركة الفم.
🐶|هو هو|قلها مع الطفل بإيقاع.
🐍|سسسس|ضع إصبعك أمام فمك كأنه ثعبان.
🐝|ززززز|المس حلقك ليشعر بالاهتزاز.$$,
$$🐮|Moo|Round your lips and make the sound long.
🐑|Baa|Open your mouth wide.
🐱|Meow|Exaggerate the mouth movement.
🐶|Woof woof|Say it with your child in a rhythm.
🐍|Ssss|Hold a finger in front of your mouth like a snake.
🐝|Zzzz|Touch your throat to feel the buzz.$$,
 2, 6, 1, 5, '{no_reading,tts,parent_led,no_time_limit}', '{speech,down}', 'published', null),

('speech-action-words', 'speech', 'language', '{language,communication}', '🏃',
 $$كلمات الأفعال$$, $$Action words$$,
 $$قول أفعال يومية وتمثيلها بالحركة.$$, $$Say everyday action words and act them out.$$,
$$🍽️|ياكل|مثّل الأكل وأنت تقولها.
🥤|يشرب|اشرب من كوب حقيقي.
😴|ينام|ضع يديك تحت خدك.
🦘|ينط|نطّوا معاً!
🏃|يجري|اجروا في المكان.
👏|يصقف|صفّقوا بإيقاع.$$,
$$🍽️|Eat|Pretend to eat while you say it.
🥤|Drink|Drink from a real cup.
😴|Sleep|Put your hands under your cheek.
🦘|Jump|Jump together!
🏃|Run|Run on the spot.
👏|Clap|Clap in a rhythm.$$,
 3, 8, 1, 5, '{tts,parent_led,no_time_limit}', '{speech,autism}', 'published', null),

('speech-feelings-words', 'speech', 'language', '{communication,emotions}', '💬',
 $$أقول ما أشعر به$$, $$Saying how I feel$$,
 $$التعبير عن المشاعر بالكلمات بدلاً من السلوك.$$, $$Express feelings with words instead of behaviour.$$,
$$😀|أنا فرحان|اجعل وجهك يعبّر عن الشعور.
😢|أنا زعلان|انخفض بصوتك قليلاً.
😠|أنا متضايق|علّمه أن يقولها بدلاً من الصراخ.
😴|أنا تعبان|قلها قبل النوم.
🙋|محتاج مساعدة|كافئه كلما استخدمها.$$,
$$😀|I'm happy|Let your face show the feeling.
😢|I'm sad|Lower your voice a little.
😠|I'm upset|Teach this instead of shouting.
😴|I'm tired|Say it before bedtime.
🙋|I need help|Praise every time it is used.$$,
 4, 10, 2, 5, '{tts,parent_led,no_time_limit}', '{speech,autism,adhd}', 'published', null),

-- ================================================================ interactive lessons
('lesson-big-small', 'lesson', 'math', '{academics,numbers}', '🐘',
 $$كبير وصغير$$, $$Big and small$$,
 $$مقارنة الأحجام: كبير وصغير.$$, $$Compare sizes: big and small.$$,
$$learn|🐘|الفيل كبير جداً.
learn|🐭|الفأر صغير جداً.
ask|🐘🐭|أيهما أكبر؟|🐘|🐭|🐜
learn|🏠|البيت كبير، والكرة صغيرة.
ask|⚽🏠|أيهما أصغر؟|⚽|🏠|🌳
ask|🍉🍒|أيهما أكبر؟|🍉|🍒|🍇$$,
$$learn|🐘|The elephant is very big.
learn|🐭|The mouse is very small.
ask|🐘🐭|Which one is bigger?|🐘|🐭|🐜
learn|🏠|A house is big, a ball is small.
ask|⚽🏠|Which one is smaller?|⚽|🏠|🌳
ask|🍉🍒|Which one is bigger?|🍉|🍒|🍇$$,
 3, 7, 1, 4, '{no_reading,tts,no_time_limit}', '{down,learning}', 'published', null),

('lesson-body-parts', 'lesson', 'language', '{language,communication}', '🙂',
 $$أجزاء جسمي$$, $$My body parts$$,
 $$تسمية أجزاء الجسم والإشارة إليها.$$, $$Name and point to body parts.$$,
$$learn|👀|هذه عيون. نرى بها.
learn|👂|هذه أذن. نسمع بها.
learn|👃|هذا أنف. نشم به.
ask|👀|بماذا نرى؟|عيون|أذن|يد
learn|✋|هذه يد. نمسك بها.
ask|👂|بماذا نسمع؟|أذن|أنف|قدم$$,
$$learn|👀|These are eyes. We see with them.
learn|👂|This is an ear. We hear with it.
learn|👃|This is a nose. We smell with it.
ask|👀|What do we see with?|Eyes|Ear|Hand
learn|✋|This is a hand. We hold with it.
ask|👂|What do we hear with?|Ear|Nose|Foot$$,
 2, 6, 1, 4, '{tts,no_time_limit}', '{down,speech}', 'published', null),

('lesson-days-week', 'lesson', 'cognitive', '{academics,memory}', '📅',
 $$أيام الأسبوع$$, $$Days of the week$$,
 $$معرفة أيام الأسبوع وترتيبها لفهم الجدول.$$, $$Know the days of the week and their order to understand the schedule.$$,
$$learn|📅|في الأسبوع سبعة أيام.
learn|1️⃣|السبت، الأحد، الإثنين، الثلاثاء.
learn|2️⃣|الأربعاء، الخميس، الجمعة.
ask|📅|كم يوماً في الأسبوع؟|سبعة|خمسة|عشرة
ask|➡️|ما اليوم بعد الأحد؟|الإثنين|السبت|الجمعة
ask|🕌|ما اليوم قبل السبت؟|الجمعة|الخميس|الأحد$$,
$$learn|📅|A week has seven days.
learn|1️⃣|Saturday, Sunday, Monday, Tuesday.
learn|2️⃣|Wednesday, Thursday, Friday.
ask|📅|How many days are in a week?|Seven|Five|Ten
ask|➡️|Which day comes after Sunday?|Monday|Saturday|Friday
ask|🕌|Which day comes before Saturday?|Friday|Thursday|Sunday$$,
 5, 10, 2, 5, '{tts,no_time_limit}', '{learning,autism}', 'published', null),

('lesson-syllables', 'lesson', 'language', '{language,academics}', '👏',
 $$نصفّق المقاطع$$, $$Clapping syllables$$,
 $$تقسيم الكلمات إلى مقاطع بالتصفيق لدعم القراءة.$$, $$Split words into syllables by clapping to support reading.$$,
$$learn|👏|نصفّق مع كل جزء من الكلمة.
learn|🐟|سَ-مَ-كة: ثلاث تصفيقات 👏👏👏
learn|🏠|بيت: تصفيقة واحدة 👏
ask|🍌|كم تصفيقة في «مو-ز»؟|٢|١|٤
ask|🐰|كم تصفيقة في «أر-نب»؟|٢|٣|١
ask|🦒|كم تصفيقة في «ز-را-فة»؟|٣|٢|٥$$,
$$learn|👏|We clap for each part of a word.
learn|🐟|Fi-sher-man: three claps 👏👏👏
learn|🏠|House: one clap 👏
ask|🍌|How many claps in "ba-na-na"?|3|2|1
ask|🐰|How many claps in "rab-bit"?|2|3|1
ask|🦒|How many claps in "gi-raffe"?|2|4|1$$,
 5, 9, 2, 5, '{tts,no_time_limit}', '{learning,speech}', 'published', null),

('lesson-clock', 'lesson', 'math', '{academics,numbers,independence}', '🕒',
 $$الساعة بالساعات$$, $$Telling time to the hour$$,
 $$قراءة الساعة عند تمام الساعة لتنظيم اليوم.$$, $$Read the clock on the hour to organise the day.$$,
$$learn|🕐|العقرب القصير يدل على الساعة.
learn|🕛|عندما يكون العقرب الطويل على ١٢ نقول «تماماً».
ask|🕒|كم الساعة؟|الثالثة|السادسة|التاسعة
ask|🕖|كم الساعة؟|السابعة|الثانية|الرابعة
ask|🕘|كم الساعة؟|التاسعة|الخامسة|الواحدة$$,
$$learn|🕐|The short hand shows the hour.
learn|🕛|When the long hand is on 12, we say "o'clock".
ask|🕒|What time is it?|3 o'clock|6 o'clock|9 o'clock
ask|🕖|What time is it?|7 o'clock|2 o'clock|4 o'clock
ask|🕘|What time is it?|9 o'clock|5 o'clock|1 o'clock$$,
 6, 12, 2, 5, '{tts,no_time_limit}', '{learning,adhd}', 'published', null),

('lesson-money', 'lesson', 'math', '{academics,numbers,independence}', '🪙',
 $$الفلوس والشراء$$, $$Money and buying$$,
 $$التعرف على الجنيه والجمع البسيط عند الشراء.$$, $$Recognise pounds and add simple amounts when buying.$$,
$$learn|🪙|هذه عملة جنيه واحد.
learn|💵|هذه ورقة عشرة جنيهات.
ask|🍌|الموزة بـ٥ جنيهات والتفاحة بـ٣. كم المجموع؟|٨|٦|١٠
ask|🧃|معي ١٠ جنيهات، والعصير بـ٧. كم يتبقى؟|٣|٢|٥
ask|✏️|القلم بـ٤ جنيهات. كم أدفع لقلمين؟|٨|٤|٦$$,
$$learn|🪙|This is a one-pound coin.
learn|💵|This is a ten-pound note.
ask|🍌|A banana costs 5 and an apple 3. What is the total?|8|6|10
ask|🧃|I have 10 pounds and juice costs 7. How much is left?|3|2|5
ask|✏️|A pen costs 4 pounds. How much for two pens?|8|4|6$$,
 7, 12, 3, 6, '{tts,no_time_limit}', '{learning}', 'published', null),

-- ================================================================ social stories
('story-haircut', 'story', 'social', '{sensory,daily_living,stories}', '💇',
 $$أذهب لقص شعري$$, $$Going for a haircut$$,
 $$قصة اجتماعية تهيّئ الطفل لقص الشعر وأصواته وإحساسه.$$, $$Social story to prepare for a haircut, its sounds and feelings.$$,
$$💈|اليوم سأقص شعري عند الحلاق.
🪑|أجلس على كرسي عالٍ. قد يتحرك الكرسي لأعلى.
🧥|يضع الحلاق غطاءً على كتفي.
✂️|المقص يصدر صوت «تك تك». هذا طبيعي.
🔊|ماكينة الحلاقة تصدر صوت «ززز». يمكنني أن أمسك لعبتي أو أضع سماعة.
🪞|انتهينا! أنظر في المرآة. شكلي جميل!$$,
$$💈|Today I will get a haircut.
🪑|I sit on a tall chair. The chair may go up.
🧥|The barber puts a cape on my shoulders.
✂️|The scissors go "snip snip". That's OK.
🔊|The clippers go "bzzz". I can hold my toy or wear headphones.
🪞|All done! I look in the mirror. I look nice!$$,
 3, 10, 1, 3, '{tts,no_time_limit}', '{autism}', 'published', null),

('story-loud-sounds', 'story', 'social', '{sensory,emotions,stories}', '🔊',
 $$عندما تكون الأصوات عالية$$, $$When sounds are too loud$$,
 $$قصة اجتماعية عن التعامل مع الأصوات المزعجة.$$, $$Social story about coping with loud sounds.$$,
$$🔊|بعض الأصوات عالية جداً، مثل مجفف الأيدي أو الزحام.
😣|عندما يكون الصوت عالياً قد أشعر بالانزعاج. هذا مقبول.
🎧|يمكنني أن أضع يدي على أذني أو ألبس سماعة.
🙋|يمكنني أن أقول: «الصوت عالٍ» أو أريد أن أخرج قليلاً.
🌬️|أتنفس ببطء حتى أشعر بالهدوء.
😌|بعد قليل يقل الصوت وأشعر بتحسن.$$,
$$🔊|Some sounds are very loud, like a hand dryer or a crowd.
😣|When a sound is loud, I may feel upset. That's OK.
🎧|I can cover my ears or wear headphones.
🙋|I can say "It's too loud" or ask to step outside.
🌬️|I breathe slowly until I feel calm.
😌|Soon the sound stops and I feel better.$$,
 3, 12, 1, 3, '{tts,no_time_limit}', '{autism}', 'published', null),

('story-new-school', 'story', 'social', '{social,emotions,stories}', '🎒',
 $$يومي الأول في المدرسة$$, $$My first day at school$$,
 $$تهيئة لبداية المدرسة: ماذا يحدث وماذا أفعل.$$, $$Prepare for starting school: what happens and what I can do.$$,
$$🎒|قريباً سأذهب إلى مدرسة جديدة.
🏫|المدرسة فيها فصول وملعب ومعلمون.
🧑‍🏫|معلمتي ستقول لي أهلاً وتريني مكاني.
👫|سأقابل أطفالاً جدداً. يمكنني أن أقول أهلاً.
📋|هناك جدول: درس، ثم فسحة، ثم درس.
🏠|في نهاية اليوم يأتي من يأخذني للبيت.$$,
$$🎒|Soon I will go to a new school.
🏫|School has classrooms, a playground and teachers.
🧑‍🏫|My teacher will say hello and show me my seat.
👫|I will meet new children. I can say hello.
📋|There is a schedule: lesson, then break, then lesson.
🏠|At the end of the day someone picks me up to go home.$$,
 4, 10, 1, 3, '{tts,no_time_limit}', '{autism,adhd}', 'published', null),

('story-birthday-party', 'story', 'social', '{social,sensory,stories}', '🎂',
 $$حفلة عيد ميلاد$$, $$A birthday party$$,
 $$ما يحدث في الحفلات وكيف أتصرف إذا شعرت بالزحام.$$, $$What happens at parties and what to do if it feels too busy.$$,
$$🎉|ذاهب إلى حفلة عيد ميلاد صديقي.
🎈|سيكون هناك بالونات وموسيقى وأطفال كثيرون.
🎂|سنغني ثم يطفئ صديقي الشموع.
👏|قد يصفق الجميع بصوت عالٍ.
🪑|إذا شعرت بالزحام، أطلب أن أجلس في مكان هادئ.
🍰|نأكل الكيك ونقول: عيد ميلاد سعيد!$$,
$$🎉|I'm going to my friend's birthday party.
🎈|There will be balloons, music and lots of children.
🎂|We will sing, then my friend blows out the candles.
👏|Everyone may clap loudly.
🪑|If it feels too busy, I ask to sit somewhere quiet.
🍰|We eat cake and say: Happy birthday!$$,
 4, 10, 1, 3, '{tts,no_time_limit}', '{autism}', 'published', null),

('story-plans-change', 'story', 'social', '{emotions,independence,stories}', '🔄',
 $$عندما تتغير الخطة$$, $$When plans change$$,
 $$قصة اجتماعية عن تقبّل التغيير المفاجئ.$$, $$Social story about coping with sudden changes.$$,
$$📋|أحب أن أعرف ماذا سيحدث اليوم.
🌧️|أحياناً تتغير الخطة. مثلاً: المطر يمنعنا من الذهاب للحديقة.
😟|قد أشعر بالضيق. هذا شعور طبيعي.
🌬️|أتنفس ببطء وأسأل: ماذا سنفعل بدلاً من ذلك؟
🧩|نختار نشاطاً آخر، مثل لعبة في البيت.
🌈|التغيير ليس سيئاً دائماً. قد يكون ممتعاً أيضاً!$$,
$$📋|I like to know what will happen today.
🌧️|Sometimes plans change. For example: rain stops us going to the park.
😟|I may feel upset. That is a normal feeling.
🌬️|I breathe slowly and ask: what will we do instead?
🧩|We choose another activity, like a game at home.
🌈|Change isn't always bad. It can be fun too!$$,
 5, 12, 2, 3, '{tts,no_time_limit}', '{autism}', 'published', null),

('story-staying-focused', 'story', 'cognitive', '{attention,independence,stories}', '🎯',
 $$كيف أركّز في واجبي$$, $$How I focus on my homework$$,
 $$استراتيجيات تركيز عملية: مكان هادئ، خطوات صغيرة، واستراحات.$$, $$Practical focus strategies: a quiet place, small steps and breaks.$$,
$$📚|عندي واجب اليوم.
🔇|أختار مكاناً هادئاً وأبعد الألعاب والشاشة.
✂️|أقسم الواجب إلى أجزاء صغيرة.
⏲️|أعمل قليلاً ثم آخذ استراحة قصيرة وأتحرك.
✅|أضع علامة على كل جزء أنهيه.
🏆|أنهيت الواجب! أنا فخور بنفسي.$$,
$$📚|I have homework today.
🔇|I choose a quiet place and put away toys and screens.
✂️|I break the homework into small parts.
⏲️|I work for a bit, then take a short movement break.
✅|I tick each part I finish.
🏆|I finished my homework! I'm proud of myself.$$,
 6, 12, 2, 3, '{tts,no_time_limit}', '{adhd}', 'published', null),

('story-making-friends', 'story', 'social', '{social,communication,stories}', '🤝',
 $$كيف أكوّن صديقاً$$, $$How to make a friend$$,
 $$خطوات بسيطة لبدء صداقة: التحية، السؤال، واللعب معاً.$$, $$Simple steps to start a friendship: greet, ask, play together.$$,
$$👋|أقول أهلاً وأبتسم.
❓|أسأل: ما اسمك؟
🧩|أسأل: هل تريد أن تلعب معي؟
👂|أستمع عندما يتكلم صديقي.
🔄|نتبادل الأدوار في اللعب.
🤝|الأصدقاء يلعبون ويتشاركون ويساعدون بعضهم.$$,
$$👋|I say hello and smile.
❓|I ask: What's your name?
🧩|I ask: Do you want to play with me?
👂|I listen when my friend talks.
🔄|We take turns while we play.
🤝|Friends play, share and help each other.$$,
 5, 12, 1, 3, '{tts,no_time_limit}', '{down,autism}', 'published', null),

('story-my-sibling', 'story', 'social', '{social,emotions,stories}', '👫',
 $$أخي مختلف وأنا أحبه$$, $$My sibling is different, and I love them$$,
 $$قصة لركن الإخوة عن تقبّل الاختلاف والمساعدة.$$, $$Sibling corner story about accepting differences and helping.$$,
$$👫|أخي يتعلم بطريقة مختلفة عني.
🧠|بعض الأشياء صعبة عليه، وبعضها يتقنه أكثر مني!
⏳|أحياناً يحتاج وقتاً أطول. أنتظره بصبر.
🎮|نحب أن نلعب معاً ألعاباً بسيطة.
💬|إذا شعرت بالضيق أخبر ماما أو بابا. مشاعري مهمة أيضاً.
💜|نحن عائلة واحدة ونساعد بعضنا.$$,
$$👫|My sibling learns in a different way from me.
🧠|Some things are hard for them, and some they do better than me!
⏳|Sometimes they need more time. I wait patiently.
🎮|We like to play simple games together.
💬|If I feel upset, I tell Mum or Dad. My feelings matter too.
💜|We are one family and we help each other.$$,
 5, 12, 1, 3, '{tts,no_time_limit}', '{}', 'published', null),

-- ================================================================ visual routines
('routine-bedtime', 'routine', 'daily_living', '{daily_living,independence}', '🌙',
 $$روتين النوم$$, $$Bedtime routine$$,
 $$جدول مصوّر هادئ قبل النوم.$$, $$A calm picture schedule before sleep.$$,
$$🛁|أستحم أو أغسل وجهي
👕|ألبس البيجامة
🪥|أغسل أسناني
📖|نقرأ قصة
💡|نطفئ النور
😴|أنام$$,
$$🛁|Bath or wash my face
👕|Put on pyjamas
🪥|Brush my teeth
📖|Read a story
💡|Lights off
😴|Sleep$$,
 2, 10, 1, 10, '{no_reading,tts,no_time_limit}', '{autism,adhd}', 'published', null),

('routine-eating', 'routine', 'daily_living', '{daily_living,independence,fine_motor}', '🥄',
 $$روتين الأكل$$, $$Mealtime routine$$,
 $$خطوات الأكل باستقلالية.$$, $$Steps for eating independently.$$,
$$🧼|أغسل يدي
🪑|أجلس على الكرسي
🥄|أمسك الملعقة
🍽️|آكل ببطء
🥤|أشرب الماء
🧻|أمسح فمي وأقول الحمد لله$$,
$$🧼|Wash my hands
🪑|Sit on my chair
🥄|Hold my spoon
🍽️|Eat slowly
🥤|Drink water
🧻|Wipe my mouth and say thank you$$,
 2, 8, 1, 10, '{no_reading,tts,no_time_limit}', '{down}', 'published', null),

('routine-school-bag', 'routine', 'daily_living', '{independence,attention,memory}', '🎒',
 $$أجهّز حقيبتي$$, $$Packing my school bag$$,
 $$قائمة تحقق لتجهيز الحقيبة دون نسيان.$$, $$A checklist to pack the bag without forgetting.$$,
$$📚|الكتب حسب الجدول
✏️|المقلمة
📓|كراسة الواجب
🥪|الأكل
💧|زجاجة الماء
🎒|أغلق الحقيبة وأضعها عند الباب$$,
$$📚|Books for tomorrow's timetable
✏️|Pencil case
📓|Homework notebook
🥪|Snack
💧|Water bottle
🎒|Close the bag and put it by the door$$,
 6, 12, 1, 5, '{tts,no_time_limit}', '{adhd}', 'published', null),

('routine-homework', 'routine', 'cognitive', '{attention,independence,academics}', '📝',
 $$روتين الواجب$$, $$Homework routine$$,
 $$خطوات منظمة لإنجاز الواجب مع استراحات.$$, $$Organised steps to finish homework with breaks.$$,
$$🔇|أجهّز مكاناً هادئاً
📋|أكتب قائمة بالمطلوب
1️⃣|أبدأ بالجزء الأول
🤸|استراحة حركة قصيرة
2️⃣|أكمل الجزء الثاني
✅|أراجع وأضع الواجب في الحقيبة$$,
$$🔇|Set up a quiet place
📋|Write a list of what to do
1️⃣|Start with the first part
🤸|Short movement break
2️⃣|Do the second part
✅|Check it and put it in my bag$$,
 7, 12, 2, 20, '{tts,no_time_limit}', '{adhd,learning}', 'published', null),

-- ================================================================ activities with a grown-up
('activity-sensory-break', 'activity', 'motor', '{sensory,emotions}', '🧘',
 $$استراحة حسية$$, $$Sensory break$$,
 $$أنشطة تساعد الجسم على الهدوء والتنظيم.$$, $$Activities that help the body calm down and regulate.$$,
$$🤲|اضغط كفيك معاً بقوة ١٠ ثوانٍ
🧸|عانق وسادة أو دمية بقوة
🧱|ادفع الحائط بيديك كأنك تحركه
🌯|التف ببطانية مثل الساندويتش
🎧|اجلس في مكان هادئ مع موسيقى هادئة
💧|اشرب ماءً بارداً$$,
$$🤲|Press your palms together hard for 10 seconds
🧸|Squeeze a pillow or teddy tight
🧱|Push the wall as if you could move it
🌯|Roll up in a blanket like a sandwich
🎧|Sit somewhere quiet with soft music
💧|Drink some cold water$$,
 3, 12, 1, 5, '{no_reading,parent_led,no_time_limit}', '{autism}', 'published', null),

('activity-movement-break', 'activity', 'motor', '{gross_motor,attention,movement}', '🤸',
 $$استراحة الحركة$$, $$Movement break$$,
 $$حركة قصيرة تساعد على التركيز بعد الجلوس.$$, $$A short burst of movement to help focus after sitting.$$,
$$🦘|١٠ قفزات في المكان
🙆|مدّ ذراعيك للسماء ثم المس أصابع قدميك
🏃|اجرِ في المكان ٢٠ خطوة
🦩|قف على قدم واحدة وعدّ إلى ٥
🐸|٥ قفزات مثل الضفدع
🌬️|٣ أنفاس عميقة ثم نعود للعمل$$,
$$🦘|10 jumps on the spot
🙆|Reach for the sky, then touch your toes
🏃|Run on the spot for 20 steps
🦩|Stand on one foot and count to 5
🐸|5 frog jumps
🌬️|3 deep breaths, then back to work$$,
 4, 12, 1, 3, '{no_reading,parent_led,no_time_limit}', '{adhd}', 'published', null),

('activity-play-dough', 'activity', 'motor', '{fine_motor,drawing,building}', '🟣',
 $$لعب بالصلصال$$, $$Play-dough fun$$,
 $$تقوية عضلات اليد والأصابع استعداداً للكتابة.$$, $$Strengthen hand and finger muscles in preparation for writing.$$,
$$🟣|اعجن الصلصال بيديك
⚪|اعمل كرات صغيرة
🐍|اعمل ثعباناً طويلاً بالدحرجة
👆|اضغط بإصبعك لعمل ثقوب
✂️|قصّ الصلصال بمقص بلاستيك آمن
🔤|شكّل أول حرف من اسمك$$,
$$🟣|Squeeze and knead the dough
⚪|Roll small balls
🐍|Roll a long snake
👆|Poke holes with your finger
✂️|Cut the dough with safe plastic scissors
🔤|Shape the first letter of your name$$,
 2, 8, 1, 10, '{no_reading,parent_led,no_time_limit}', '{down,learning}', 'published', null),

('activity-mouth-exercises', 'activity', 'language', '{communication,language}', '👄',
 $$تمارين الفم الممتعة$$, $$Fun mouth exercises$$,
 $$ألعاب تقوي عضلات الفم والشفاه للنطق.$$, $$Games to strengthen mouth and lip muscles for speech.$$,
$$🫧|انفخ فقاعات الصابون
🪶|انفخ ريشة أو ورقة على الطاولة
👅|المس شفتك العليا بلسانك
😗|اعمل بوسة بشفتيك ثم ابتسامة كبيرة
🥤|اشرب بالشفاطة
🪞|قلّد وجوهاً مضحكة أمام المرآة$$,
$$🫧|Blow soap bubbles
🪶|Blow a feather or paper across the table
👅|Touch your top lip with your tongue
😗|Make a kiss, then a big smile
🥤|Drink through a straw
🪞|Copy funny faces in the mirror$$,
 3, 8, 1, 5, '{no_reading,parent_led,no_time_limit}', '{speech,down}', 'published', null),

('activity-simple-gestures', 'activity', 'language', '{communication,language}', '🤟',
 $$إشارات بسيطة للتواصل$$, $$Simple gestures to communicate$$,
 $$إشارات يدوية بسيطة تدعم الكلام ولا تعيقه.$$, $$Simple hand gestures that support speech, never replace it.$$,
$$👋|أهلاً: لوّح بيدك
➕|كمان: المس أطراف أصابع اليدين معاً
✅|خلصت: حرّك اليدين مفتوحتين للجانبين
🍽️|أكل: ضع أصابعك قرب فمك
🥤|شرب: اعمل شكل كوب بيدك واقربه من فمك
🙋|ساعدني: ضع يداً فوق الأخرى وارفعهما$$,
$$👋|Hello: wave your hand
➕|More: tap your fingertips together
✅|All done: turn open hands outwards
🍽️|Eat: bring fingers to your mouth
🥤|Drink: make a cup shape with your hand to your mouth
🙋|Help: put one hand on the other and lift them$$,
 2, 8, 1, 5, '{no_reading,parent_led,no_time_limit}', '{down,speech,autism}', 'published', null),

('activity-leader-says', 'activity', 'cognitive', '{attention,gross_motor,movement}', '🧑‍✈️',
 $$القائد يقول$$, $$The leader says$$,
 $$لعبة استماع وتحكم: نفعل فقط عندما يقول القائد.$$, $$A listening and self-control game: only act when the leader says so.$$,
$$📢|القاعدة: افعل الحركة فقط إذا بدأت بـ«القائد يقول»
🙌|القائد يقول: ارفع يديك
👃|القائد يقول: المس أنفك
🦘|اقفز! (لا تقفز، القائد لم يقل)
🌀|القائد يقول: لف حول نفسك
🏆|بدّلوا الأدوار: الطفل يصبح القائد$$,
$$📢|Rule: only do the move if it starts with "The leader says"
🙌|The leader says: hands up
👃|The leader says: touch your nose
🦘|Jump! (don't jump, the leader didn't say)
🌀|The leader says: turn around
🏆|Swap roles: the child becomes the leader$$,
 4, 10, 1, 5, '{no_reading,parent_led,no_time_limit}', '{adhd}', 'published', null),

-- ================================================================ flashcards
('flashcards-animals', 'flashcards', 'language', '{language,animals}', '🦁',
 $$بطاقات الحيوانات$$, $$Animal cards$$,
 $$مفردات الحيوانات وجمل بسيطة عنها.$$, $$Animal vocabulary and simple sentences.$$,
$$🐶|كلب|الكلب يقول هو هو.
🐱|قطة|القطة تحب اللبن.
🐄|بقرة|البقرة تعطينا اللبن.
🐟|سمكة|السمكة تعيش في الماء.
🐦|عصفور|العصفور يطير في السماء.
🐘|فيل|الفيل كبير وله خرطوم.$$,
$$🐶|Dog|The dog says woof.
🐱|Cat|The cat likes milk.
🐄|Cow|The cow gives us milk.
🐟|Fish|The fish lives in water.
🐦|Bird|The bird flies in the sky.
🐘|Elephant|The elephant is big and has a trunk.$$,
 2, 7, 1, 4, '{tts,no_time_limit}', '{speech,down}', 'published', null),

('flashcards-food', 'flashcards', 'language', '{language,daily_living}', '🍎',
 $$بطاقات الأكل$$, $$Food cards$$,
 $$مفردات الطعام للتعبير عن الاختيارات.$$, $$Food words to express choices.$$,
$$🍞|عيش|آكل العيش في الفطار.
🥚|بيض|البيض مفيد.
🍎|تفاحة|التفاحة حمراء ولذيذة.
🍌|موز|الموز أصفر.
🧀|جبنة|أحب الجبنة.
💧|مياه|أشرب المياه كل يوم.$$,
$$🍞|Bread|I eat bread for breakfast.
🥚|Egg|Eggs are healthy.
🍎|Apple|The apple is red and tasty.
🍌|Banana|The banana is yellow.
🧀|Cheese|I like cheese.
💧|Water|I drink water every day.$$,
 2, 7, 1, 4, '{tts,no_time_limit}', '{speech,down,autism}', 'published', null),

('flashcards-actions', 'flashcards', 'language', '{language,communication}', '🏃',
 $$بطاقات الأفعال$$, $$Action cards$$,
 $$أفعال يومية لبناء جمل.$$, $$Everyday verbs for building sentences.$$,
$$🍽️|ياكل|الولد ياكل الأرز.
🥤|يشرب|البنت تشرب العصير.
📖|يقرأ|بابا يقرأ كتاباً.
🖍️|يرسم|أنا أرسم شمساً.
⚽|يلعب|نلعب بالكرة.
😴|ينام|القطة تنام.$$,
$$🍽️|Eat|The boy eats rice.
🥤|Drink|The girl drinks juice.
📖|Read|Dad reads a book.
🖍️|Draw|I draw a sun.
⚽|Play|We play with the ball.
😴|Sleep|The cat sleeps.$$,
 3, 8, 1, 4, '{tts,no_time_limit}', '{speech,autism}', 'published', null),

('flashcards-places', 'flashcards', 'social', '{social,daily_living}', '🏥',
 $$بطاقات الأماكن$$, $$Places cards$$,
 $$التعرف على الأماكن وما نفعله فيها.$$, $$Know places and what we do there.$$,
$$🏠|البيت|في البيت نأكل وننام ونلعب.
🏫|المدرسة|في المدرسة نتعلم ونقابل أصدقاء.
🏥|المستشفى|في المستشفى يساعدنا الطبيب.
🛒|السوبر ماركت|نشتري الأكل من السوبر ماركت.
🌳|الحديقة|نلعب ونجري في الحديقة.
🕌|المسجد|نصلي في المسجد بهدوء.$$,
$$🏠|Home|At home we eat, sleep and play.
🏫|School|At school we learn and meet friends.
🏥|Hospital|At the hospital the doctor helps us.
🛒|Supermarket|We buy food at the supermarket.
🌳|Park|We play and run in the park.
⛪|Place of worship|We are quiet in a place of worship.$$,
 4, 10, 1, 4, '{tts,no_time_limit}', '{autism}', 'published', null),

-- ================================================================ quizzes
('quiz-feelings-situations', 'quiz', 'social', '{emotions,social}', '🎭',
 $$كيف سيشعر؟$$, $$How would they feel?$$,
 $$فهم مشاعر الآخرين في مواقف يومية.$$, $$Understand others' feelings in everyday situations.$$,
$$🎁|سارة أخذت هدية جميلة. كيف تشعر؟|سعيدة|حزينة|غاضبة
🍦|وقع الآيس كريم من عمر على الأرض. كيف يشعر؟|حزين|سعيد|نعسان
🐶|كلب كبير ينبح فجأة. كيف تشعر ليلى؟|خائفة|سعيدة|جائعة
🧩|أخذ أحد لعبة آدم دون استئذان. كيف يشعر؟|غاضب|فرحان|هادئ
🎂|اليوم عيد ميلاد مازن والجميع يغني له. كيف يشعر؟|سعيد|خائف|حزين$$,
$$🎁|Sara got a lovely present. How does she feel?|Happy|Sad|Angry
🍦|Omar's ice cream fell on the floor. How does he feel?|Sad|Happy|Sleepy
🐶|A big dog barks suddenly. How does Laila feel?|Scared|Happy|Hungry
🧩|Someone took Adam's toy without asking. How does he feel?|Angry|Glad|Calm
🎂|It's Mazen's birthday and everyone sings. How does he feel?|Happy|Scared|Sad$$,
 5, 12, 2, 4, '{tts,no_time_limit}', '{autism}', 'published', null),

('quiz-what-would-you-do', 'quiz', 'social', '{attention,social,independence}', '🤔',
 $$ماذا تفعل؟$$, $$What would you do?$$,
 $$اختيار تصرف مناسب بدلاً من التصرف الاندفاعي.$$, $$Choose a good action instead of an impulsive one.$$,
$$🙋|تريد أن تتكلم والمعلمة تشرح. ماذا تفعل؟|أرفع يدي وأنتظر|أصرخ باسمها|أقوم من مكاني
⚽|صديقك يلعب بالكرة وتريد اللعب. ماذا تفعل؟|أسأله: هل ألعب معك؟|آخذ الكرة|أدفعه
😠|أخوك أخذ قلمك. ماذا تفعل؟|أقول: من فضلك أعد قلمي|أضربه|أكسر قلمه
📺|ماما قالت انتهى وقت الشاشة. ماذا تفعل؟|أطفئها وأختار نشاطاً آخر|أصرخ|أخبئ الجهاز
🧃|سكبت العصير بالخطأ. ماذا تفعل؟|أخبر الكبير وأساعد في التنظيف|أهرب|ألوم غيري$$,
$$🙋|You want to talk while the teacher is explaining. What do you do?|Raise my hand and wait|Shout her name|Get up from my seat
⚽|Your friend is playing ball and you want to join. What do you do?|Ask: can I play with you?|Grab the ball|Push them
😠|Your brother took your pencil. What do you do?|Say: please give my pencil back|Hit him|Break his pencil
📺|Mum says screen time is over. What do you do?|Turn it off and choose another activity|Scream|Hide the tablet
🧃|You spilled juice by accident. What do you do?|Tell a grown-up and help clean|Run away|Blame someone else$$,
 6, 12, 2, 4, '{tts,no_time_limit}', '{adhd}', 'published', null),

('quiz-math-stories', 'quiz', 'math', '{academics,numbers}', '🧮',
 $$مسائل قصيرة$$, $$Story sums$$,
 $$حل مسائل جمع وطرح قصيرة من الحياة اليومية.$$, $$Solve short everyday addition and subtraction problems.$$,
$$🍎|مع مريم ٣ تفاحات وأخذت ٢. كم معها الآن؟|٥|٤|٦
🐦|على الشجرة ٦ عصافير، طار ٢. كم بقي؟|٤|٣|٨
🍪|معي ١٠ بسكويتات وأكلت ٤. كم بقي؟|٦|٥|١٤
🚌|في الأتوبيس ٧ أطفال وركب ٣. كم أصبحوا؟|١٠|٩|٤
🎈|عندي ٨ بالونات وفرقع ٥. كم بقي؟|٣|٢|١٣$$,
$$🍎|Mariam has 3 apples and gets 2 more. How many now?|5|4|6
🐦|There are 6 birds in a tree and 2 fly away. How many are left?|4|3|8
🍪|I have 10 biscuits and eat 4. How many are left?|6|5|14
🚌|7 children are on the bus and 3 get on. How many now?|10|9|4
🎈|I have 8 balloons and 5 pop. How many are left?|3|2|13$$,
 7, 12, 3, 5, '{tts,no_time_limit}', '{learning}', 'published', null),

-- ================================================================ printable worksheets
('worksheet-tracing-lines', 'worksheet', 'motor', '{fine_motor,drawing}', '〰️',
 $$ورقة تتبع الخطوط$$, $$Line tracing sheet$$,
 $$تهيئة اليد للكتابة بتتبع خطوط مختلفة.$$, $$Prepare the hand for writing by tracing different lines.$$,
$$➖|ارسم خطاً مستقيماً من النقطة إلى النجمة ⭐
〰️|تتبّع الأمواج بإصبعك ثم بالقلم
⛰️|ارسم جبالاً مدببة
🌀|ارسم دائرة حول الشمس ☀️
🪜|ارسم سلّماً صغيراً$$,
$$➖|Draw a straight line from the dot to the star ⭐
〰️|Trace the waves with your finger, then a pencil
⛰️|Draw pointy mountains
🌀|Draw a circle around the sun ☀️
🪜|Draw a small ladder$$,
 3, 6, 1, 10, '{printable,parent_led,no_time_limit}', '{down,learning}', 'published', null),

('worksheet-my-feelings', 'worksheet', 'social', '{emotions,drawing}', '🖍️',
 $$ورقة مشاعري$$, $$My feelings sheet$$,
 $$رسم المشاعر والتعبير عنها على الورق.$$, $$Draw feelings and express them on paper.$$,
$$😀|ارسم شيئاً يجعلك سعيداً
😢|ارسم شيئاً يجعلك حزيناً
😨|ارسم شيئاً يخيفك
🤗|من يساعدك عندما تكون حزيناً؟ ارسمه
💜|لوّن القلب باللون الذي يشبه شعورك اليوم$$,
$$😀|Draw something that makes you happy
😢|Draw something that makes you sad
😨|Draw something that scares you
🤗|Who helps you when you are sad? Draw them
💜|Colour the heart in the colour of your feeling today$$,
 4, 10, 1, 15, '{printable,parent_led,no_time_limit}', '{autism}', 'published', null),

-- ================================================================ games and puzzles (interactive, 3 levels each)
('game-catch-star', 'game', 'cognitive', '{attention}', '⭐',
 $$اصطد النجمة$$, $$Catch the star$$,
 $$تدريب الانتباه والتحكم في الاندفاع: اضغط على النجمة فقط وانتظر غيرها.$$, $$Attention and impulse control: tap only the star, wait for the others.$$,
 '', '', 4, 12, 2, 3, '{no_reading,large_targets}', '{adhd}', 'published', null),
('game-simon-colors', 'game', 'cognitive', '{memory,attention,music}', '🟢',
 $$تتبّع الألوان$$, $$Follow the colours$$,
 $$الذاكرة العاملة: شاهد ترتيب الألوان ثم كرّره.$$, $$Working memory: watch the colour order, then repeat it.$$,
 '', '', 5, 12, 2, 4, '{no_reading,large_targets,no_time_limit}', '{adhd,learning}', 'published', null),
('game-trace-letters', 'game', 'motor', '{fine_motor,academics,drawing}', '✍️',
 $$تتبّع الحروف$$, $$Trace the letters$$,
 $$تتبّع الحروف بالإصبع لتعلّم الكتابة.$$, $$Trace letters with a finger to learn writing.$$,
 '', '', 4, 9, 1, 5, '{large_targets,no_time_limit}', '{learning,down}', 'published', null),
('game-trace-numbers', 'game', 'motor', '{fine_motor,numbers,academics}', '🔢',
 $$تتبّع الأرقام$$, $$Trace the numbers$$,
 $$تتبّع الأرقام من ٠ إلى ٩.$$, $$Trace the numbers 0 to 9.$$,
 '', '', 3, 8, 1, 5, '{large_targets,no_time_limit}', '{down,learning}', 'published', null),
('game-trace-shapes', 'game', 'motor', '{fine_motor,drawing}', '⭕',
 $$تتبّع الأشكال$$, $$Trace the shapes$$,
 $$تتبّع الخطوط والأشكال لتقوية التحكم في اليد.$$, $$Trace lines and shapes to build hand control.$$,
 '', '', 2, 6, 1, 5, '{no_reading,large_targets,no_time_limit}', '{down,autism}', 'published', null),
('game-letter-sounds', 'game', 'language', '{language,academics}', '🔈',
 $$اسمع واختر الحرف$$, $$Hear and pick the letter$$,
 $$ربط صوت الحرف بشكله.$$, $$Match a letter's sound to its shape.$$,
 '', '', 4, 8, 2, 5, '{tts,large_targets,no_time_limit}', '{learning,speech}', 'published', null),
('puzzle-jigsaw-garden', 'puzzle', 'cognitive', '{memory,building,nature}', '🧩',
 $$بازل الحديقة$$, $$Garden jigsaw$$,
 $$تركيب صورة من قطع: إدراك بصري وحل مشكلات.$$, $$Put a picture together: visual perception and problem solving.$$,
 '', '', 3, 9, 1, 5, '{no_reading,large_targets,no_time_limit}', '{autism,down}', 'published', null),
('puzzle-jigsaw-sea', 'puzzle', 'cognitive', '{memory,building,nature}', '🌊',
 $$بازل البحر$$, $$Sea jigsaw$$,
 $$تركيب صورة البحر من قطع.$$, $$Put the sea picture together.$$,
 '', '', 4, 12, 2, 5, '{no_reading,large_targets,no_time_limit}', '{autism,learning}', 'published', null),
('puzzle-shadow-match', 'puzzle', 'cognitive', '{attention,memory}', '🌑',
 $$طابق الظل$$, $$Match the shadow$$,
 $$التمييز البصري: اختر الصورة التي تطابق الظل.$$, $$Visual discrimination: pick the picture that matches the shadow.$$,
 '', '', 3, 8, 1, 4, '{no_reading,large_targets,no_time_limit}', '{autism,down}', 'published', null),
('puzzle-odd-one-out', 'puzzle', 'cognitive', '{attention,academics}', '🔍',
 $$المختلف$$, $$Odd one out$$,
 $$التصنيف والانتباه: أي صورة لا تنتمي للمجموعة؟$$, $$Classification and attention: which picture does not belong?$$,
 '', '', 4, 10, 2, 4, '{no_reading,large_targets,no_time_limit}', '{adhd,learning}', 'published', null),
('puzzle-maze', 'puzzle', 'cognitive', '{attention,fine_motor}', '🌀',
 $$المتاهة$$, $$The maze$$,
 $$التخطيط والتركيز: أوصل الأرنب إلى الجزرة.$$, $$Planning and focus: guide the rabbit to the carrot.$$,
 '', '', 4, 12, 2, 5, '{no_reading,large_targets,no_time_limit}', '{adhd,learning}', 'published', null),
('puzzle-size-order', 'puzzle', 'math', '{academics,numbers}', '📏',
 $$من الأصغر للأكبر$$, $$Smallest to biggest$$,
 $$ترتيب الأشياء حسب الحجم.$$, $$Order things by size.$$,
 '', '', 3, 7, 1, 4, '{no_reading,large_targets,no_time_limit}', '{down,learning}', 'published', null),
('puzzle-whats-missing', 'puzzle', 'cognitive', '{memory,attention}', '❓',
 $$ما الناقص؟$$, $$What's missing?$$,
 $$الذاكرة البصرية: تذكّر الصور ثم اكتشف الناقصة.$$, $$Visual memory: remember the pictures, then find the missing one.$$,
 '', '', 4, 10, 2, 4, '{no_reading,large_targets,no_time_limit}', '{adhd,autism}', 'published', null);
