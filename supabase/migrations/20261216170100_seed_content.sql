-- Original AMAL starter activities (written for AMAL; no third-party content).
-- body format: one step/page per line, "emoji|text". Games are interactive components keyed by id.
insert into public.learning_content
  (id, kind, category, skills, emoji, title_ar, title_en, objective_ar, objective_en, body_ar, body_en,
   min_age, max_age, difficulty, duration_min, accessibility, status, created_by)
values
('emotions-match', 'game', 'social', '{emotions,social}', '😊',
 $$ماذا يشعر هذا الوجه؟$$, $$How does this face feel?$$,
 $$التعرف على المشاعر الأساسية من تعبيرات الوجه.$$, $$Recognise basic feelings from facial expressions.$$,
 '', '', 3, 12, 1, 5, '{no_reading,tts,large_targets,no_time_limit}', 'published', null),

('counting-fun', 'game', 'math', '{academics,attention,numbers}', '🔢',
 $$هيا نعدّ$$, $$Let's count$$,
 $$عدّ الأشياء وربط الكمية بالرقم.$$, $$Count objects and match the amount to a number.$$,
 '', '', 3, 8, 1, 5, '{tts,large_targets,no_time_limit}', 'published', null),

('letters-pictures', 'game', 'language', '{language,communication,academics,animals}', '🔤',
 $$الحرف والصورة$$, $$Letters and pictures$$,
 $$ربط الحرف بصورة كلمة تبدأ به.$$, $$Match a letter to a picture of a word that starts with it.$$,
 '', '', 4, 9, 2, 5, '{tts,large_targets,no_time_limit}', 'published', null),

('shapes-colors', 'game', 'cognitive', '{attention,academics,drawing}', '🔷',
 $$الأشكال والألوان$$, $$Shapes and colours$$,
 $$التعرف على الأشكال والألوان والتمييز البصري.$$, $$Recognise shapes and colours; visual discrimination.$$,
 '', '', 2, 7, 1, 5, '{tts,large_targets,no_time_limit}', 'published', null),

('memory-pairs', 'game', 'cognitive', '{memory,attention}', '🃏',
 $$لعبة الذاكرة$$, $$Memory pairs$$,
 $$تقوية الذاكرة البصرية والانتباه.$$, $$Build visual memory and attention.$$,
 '', '', 3, 12, 2, 5, '{no_reading,large_targets,no_time_limit}', 'published', null),

('patterns-next', 'game', 'math', '{attention,academics,building}', '🔁',
 $$ما التالي؟$$, $$What comes next?$$,
 $$إكمال الأنماط والتفكير المنطقي.$$, $$Complete patterns; early logical thinking.$$,
 '', '', 4, 10, 2, 5, '{no_reading,large_targets,no_time_limit}', 'published', null),

('sort-baskets', 'game', 'motor', '{fine_motor,academics,animals}', '🧺',
 $$رتّب في السلال$$, $$Sort into baskets$$,
 $$التصنيف والتحكم في اللمس والاختيار.$$, $$Classify objects; practise precise tapping.$$,
 '', '', 3, 8, 1, 5, '{no_reading,large_targets,no_time_limit}', 'published', null),

('handwash-steps', 'game', 'daily_living', '{daily_living,independence,memory}', '🧼',
 $$خطوات غسل اليدين$$, $$Handwashing steps$$,
 $$ترتيب خطوات غسل اليدين.$$, $$Put the handwashing steps in order.$$,
 '', '', 3, 10, 1, 5, '{no_reading,tts,large_targets,no_time_limit}', 'published', null),

('story-taking-turns', 'story', 'social', '{social,communication,emotions,stories}', '🤝',
 $$قصة: دوري ودورك$$, $$Story: My turn, your turn$$,
 $$فهم انتظار الدور والمشاركة في اللعب.$$, $$Understand waiting for a turn and sharing in play.$$,
 $$🧸|ليلى وآدم يلعبان بالمكعبات.
✋|آدم يريد المكعب الأحمر، لكن ليلى تمسكه.
⏳|آدم يقول: «ممكن دوري بعدك؟» وينتظر قليلاً.
😊|ليلى تعطيه المكعب وتقول: «اتفضل، دورك!»
🏰|يبنيان برجاً عالياً معاً. اللعب بالدور ممتع!$$,
 $$🧸|Laila and Adam are playing with blocks.
✋|Adam wants the red block, but Laila is holding it.
⏳|Adam asks, “Can I have a turn after you?” and waits a little.
😊|Laila gives him the block: “Here you go, your turn!”
🏰|They build a tall tower together. Taking turns is fun!$$,
 3, 10, 1, 4, '{tts,no_time_limit}', 'published', null),

('story-asking-help', 'story', 'social', '{communication,emotions,independence,stories}', '🙋',
 $$قصة: ممكن تساعدني؟$$, $$Story: Can you help me?$$,
 $$طلب المساعدة بطريقة هادئة.$$, $$Ask for help in a calm way.$$,
 $$🧃|يوسف يريد أن يفتح علبة العصير.
😣|العلبة صعبة، ويوسف يشعر بالضيق.
🙋|يأخذ نفساً عميقاً ويقول: «ممكن تساعدني من فضلك؟»
🤗|ماما تساعده وتقول: «برافو عليك إنك طلبت المساعدة!»
🌟|طلب المساعدة شيء جميل. كلنا نحتاج المساعدة أحياناً.$$,
 $$🧃|Youssef wants to open his juice box.
😣|It is hard to open, and Youssef feels frustrated.
🙋|He takes a deep breath and says, “Can you help me, please?”
🤗|Mum helps and says, “Well done for asking for help!”
🌟|Asking for help is a good thing. Everyone needs help sometimes.$$,
 3, 10, 1, 4, '{tts,no_time_limit}', 'published', null),

('routine-brushing-teeth', 'routine', 'daily_living', '{daily_living,independence}', '🪥',
 $$تنظيف الأسنان$$, $$Brushing teeth$$,
 $$اتباع خطوات تنظيف الأسنان بالصور.$$, $$Follow the tooth-brushing steps with pictures.$$,
 $$🪥|خذ فرشاة الأسنان
🧴|ضع قليلاً من المعجون
🦷|افرش أسنانك من فوق ومن تحت
⏱️|استمر دقيقتين
💧|اشطف فمك بالماء
😁|ابتسم! أسنانك نظيفة$$,
 $$🪥|Take your toothbrush
🧴|Add a little toothpaste
🦷|Brush the top and bottom teeth
⏱️|Keep going for two minutes
💧|Rinse your mouth with water
😁|Smile! Your teeth are clean$$,
 3, 10, 1, 5, '{no_reading,tts,no_time_limit}', 'published', null),

('routine-morning', 'routine', 'daily_living', '{daily_living,independence,attention,memory}', '🌅',
 $$جدول الصباح المصوّر$$, $$Picture morning schedule$$,
 $$روتين صباحي واضح ومتوقَّع.$$, $$A clear, predictable morning routine.$$,
 $$🛏️|استيقظ ورتّب سريرك
🚽|ادخل الحمام
🧼|اغسل وجهك ويديك
👕|البس ملابسك
🥣|تناول الفطور
🎒|جهّز حقيبتك$$,
 $$🛏️|Wake up and make your bed
🚽|Use the toilet
🧼|Wash your face and hands
👕|Get dressed
🥣|Eat breakfast
🎒|Get your bag ready$$,
 3, 12, 1, 10, '{no_reading,tts,no_time_limit}', 'published', null),

('activity-animal-moves', 'activity', 'motor', '{gross_motor,sensory,movement,animals}', '🐸',
 $$تحركات الحيوانات$$, $$Animal moves$$,
 $$نشاط حركي مع ولي الأمر للتوازن والتناسق. توقفوا إذا تعب الطفل.$$, $$A movement activity with a parent for balance and coordination. Stop if your child is tired.$$,
 $$🐸|اقفز مثل الضفدع 5 مرات
🐻|امشِ ببطء مثل الدب
🦩|قف على رجل واحدة مثل الفلامنجو وعدّ حتى 5
🐍|ازحف على الأرض مثل الثعبان
🐢|استرح مثل السلحفاة وخذ نفساً عميقاً$$,
 $$🐸|Jump like a frog 5 times
🐻|Walk slowly like a bear
🦩|Stand on one leg like a flamingo and count to 5
🐍|Crawl along the floor like a snake
🐢|Rest like a tortoise and take a deep breath$$,
 3, 10, 1, 8, '{parent_led,tts,no_time_limit}', 'published', null),

('activity-calm-breathing', 'activity', 'social', '{emotions,sensory,attention}', '🌬️',
 $$تنفّس هادئ$$, $$Calm breathing$$,
 $$تهدئة الجسم والمشاعر بالتنفس البطيء.$$, $$Calm the body and feelings with slow breathing.$$,
 $$🌸|شمّ الوردة: خذ نفساً من أنفك ببطء
🕯️|انفخ الشمعة: أخرج النفس من فمك ببطء
🔁|كرّر 3 مرات
🫶|ضع يدك على قلبك وقل: «أنا هادئ»
😌|كيف تشعر الآن؟$$,
 $$🌸|Smell the flower: breathe in slowly through your nose
🕯️|Blow out the candle: breathe out slowly through your mouth
🔁|Do it 3 times
🫶|Put your hand on your heart and say, “I am calm”
😌|How do you feel now?$$,
 3, 14, 1, 3, '{parent_led,tts,no_time_limit}', 'published', null);

insert into public.learning_content
  (id, kind, category, skills, emoji, title_ar, title_en, objective_ar, objective_en, body_ar, body_en,
   min_age, max_age, difficulty, duration_min, accessibility, status, created_by)
values
('math-add-subtract', 'game', 'math', '{academics,numbers,attention}', '➕',
 $$جمع وطرح بالصور$$, $$Adding and taking away$$,
 $$الجمع والطرح البسيط باستخدام الصور.$$, $$Simple addition and subtraction with pictures.$$,
 '', '', 5, 10, 2, 5, '{tts,large_targets,no_time_limit}', 'published', null),

('sentence-builder', 'game', 'language', '{language,communication}', '🧱',
 $$كوّن الجملة$$, $$Build the sentence$$,
 $$ترتيب الكلمات لتكوين جملة قصيرة.$$, $$Put words in order to make a short sentence.$$,
 '', '', 5, 11, 2, 5, '{tts,large_targets,no_time_limit}', 'published', null),

('listen-and-find', 'game', 'language', '{communication,language,attention}', '👂',
 $$اسمع واختر$$, $$Listen and find$$,
 $$الاستماع لكلمة واختيار الصورة المناسبة.$$, $$Listen to a word and choose the matching picture.$$,
 '', '', 3, 8, 1, 5, '{tts,no_reading,large_targets,no_time_limit}', 'published', null),

('flashcards-feelings', 'flashcards', 'social', '{emotions,language,communication}', '🎴',
 $$بطاقات المشاعر$$, $$Feelings flashcards$$,
 $$تعلّم كلمات المشاعر واستخدامها في جملة.$$, $$Learn feeling words and use them in a sentence.$$,
 $$😀|سعيد|أنا سعيد عندما ألعب مع أصحابي.
😢|حزين|أنا حزين عندما تنكسر لعبتي.
😠|غاضب|أنا غاضب، أحتاج أن أهدأ قليلاً.
😨|خائف|أنا خائف من الصوت العالي.
😴|متعب|أنا متعب، أريد أن أرتاح.
🤩|متحمس|أنا متحمس للرحلة!$$,
 $$😀|Happy|I feel happy when I play with my friends.
😢|Sad|I feel sad when my toy breaks.
😠|Angry|I feel angry, I need to calm down a little.
😨|Scared|I feel scared of the loud noise.
😴|Tired|I feel tired, I want to rest.
🤩|Excited|I feel excited about the trip!$$,
 3, 10, 1, 5, '{tts,no_time_limit}', 'published', null),

('quiz-safety', 'quiz', 'daily_living', '{daily_living,independence,attention}', '🚦',
 $$اختبار الأمان$$, $$Safety quiz$$,
 $$فهم تعليمات الأمان اليومية.$$, $$Understand everyday safety instructions.$$,
 $$🚦|متى نعبر الشارع؟|عندما تكون إشارة المشاة خضراء|عندما تمر السيارات|ونحن نجري
🔥|ماذا نفعل إذا رأينا ناراً؟|نبتعد ونخبر شخصاً كبيراً|نلمسها|نقترب منها
🔌|هل نلعب بالفيشة الكهربائية؟|لا، هذا خطر|نعم دائماً|أحياناً
🧑‍🤝‍🧑|إذا تهت في مكان مزدحم؟|أقف مكاني وأطلب المساعدة من موظف|أجري بعيداً|أبكي وحدي$$,
 $$🚦|When do we cross the street?|When the pedestrian light is green|When cars are moving|While running
🔥|What do we do if we see fire?|Move away and tell a grown-up|Touch it|Go closer
🔌|Do we play with electric sockets?|No, it is dangerous|Yes, always|Sometimes
🧑‍🤝‍🧑|If you get lost in a busy place?|Stay where I am and ask a staff member for help|Run away|Cry alone$$,
 5, 12, 2, 5, '{tts,no_time_limit}', 'published', null),

('worksheet-counting', 'worksheet', 'math', '{academics,numbers,fine_motor}', '📝',
 $$ورقة عمل: العدّ والكتابة$$, $$Worksheet: count and write$$,
 $$عدّ الأشياء وكتابة الرقم على الورقة المطبوعة.$$, $$Count the objects and write the number on the printed page.$$,
 $$🍎🍎🍎|كم تفاحة؟ ____
⭐⭐⭐⭐⭐|كم نجمة؟ ____
🐟🐟|كم سمكة؟ ____
🎈🎈🎈🎈|كم بالونة؟ ____
🌸|كم وردة؟ ____$$,
 $$🍎🍎🍎|How many apples? ____
⭐⭐⭐⭐⭐|How many stars? ____
🐟🐟|How many fish? ____
🎈🎈🎈🎈|How many balloons? ____
🌸|How many flowers? ____$$,
 4, 8, 1, 10, '{printable,no_time_limit}', 'published', null),

('story-my-body', 'story', 'social', '{social,emotions,independence,stories}', '🛡️',
 $$قصة: جسمي ملكي$$, $$Story: My body belongs to me$$,
 $$فهم الحدود الشخصية وطلب المساعدة من شخص كبير موثوق.$$, $$Understand personal boundaries and telling a trusted adult.$$,
 $$🙂|جسمي ملكي، وأنا أقرر من يحضنني.
✋|إذا لم يعجبني لمس، أقول بصوت واضح: «لا، توقف».
🗣️|أخبر شخصاً كبيراً أثق فيه، مثل ماما أو بابا أو المعلمة.
🤫|لا توجد أسرار عن جسمي. أستطيع دائماً أن أحكي.
💜|أنا مهم، وجسمي مهم.$$,
 $$🙂|My body belongs to me, and I decide who hugs me.
✋|If I don't like a touch, I say clearly: “No, stop.”
🗣️|I tell a grown-up I trust, like Mum, Dad or my teacher.
🤫|There are no secrets about my body. I can always tell.
💜|I matter, and my body matters.$$,
 4, 12, 1, 4, '{tts,no_time_limit}', 'published', null),

('story-street-safety', 'story', 'daily_living', '{daily_living,independence,attention,stories}', '🚸',
 $$قصة: نعبر الشارع بأمان$$, $$Story: Crossing the street safely$$,
 $$خطوات عبور الشارع مع شخص كبير.$$, $$The steps for crossing the street with a grown-up.$$,
 $$🤝|أمسك يد بابا قبل أن نقترب من الشارع.
🛑|نقف على الرصيف ولا ننزل.
👀|ننظر يميناً ويساراً ثم يميناً مرة أخرى.
🚦|ننتظر الإشارة الخضراء للمشاة.
🚶|نعبر ونحن نمشي، لا نجري.$$,
 $$🤝|I hold Dad's hand before we get close to the street.
🛑|We stop on the pavement and don't step off.
👀|We look right, left and right again.
🚦|We wait for the green pedestrian light.
🚶|We cross walking, not running.$$,
 4, 10, 1, 4, '{tts,no_time_limit}', 'published', null),

('routine-getting-dressed', 'routine', 'daily_living', '{daily_living,independence,fine_motor}', '👕',
 $$ألبس ملابسي$$, $$Getting dressed$$,
 $$ارتداء الملابس بالترتيب بالاعتماد على النفس.$$, $$Get dressed in order, independently.$$,
 $$🩲|الملابس الداخلية
👕|التيشيرت
👖|البنطلون
🧦|الشراب
👟|الحذاء
🪞|أنظر في المرآة: جاهز!$$,
 $$🩲|Underwear
👕|T-shirt
👖|Trousers
🧦|Socks
👟|Shoes
🪞|Look in the mirror: ready!$$,
 3, 9, 1, 8, '{no_reading,tts,no_time_limit}', 'published', null),

('routine-tidy-up', 'routine', 'daily_living', '{independence,daily_living,attention}', '🧸',
 $$وقت الترتيب$$, $$Tidy-up time$$,
 $$تنظيم الأغراض الشخصية وإعادتها لمكانها.$$, $$Organise belongings and put them back in place.$$,
 $$🧸|اجمع الألعاب في الصندوق
📚|ضع الكتب على الرف
🖍️|أعد الألوان إلى العلبة
👟|ضع الحذاء في مكانه
🎉|أحسنت! غرفتك مرتبة$$,
 $$🧸|Put the toys in the box
📚|Put the books on the shelf
🖍️|Put the crayons back in their box
👟|Put your shoes in their place
🎉|Well done! Your room is tidy$$,
 3, 10, 1, 8, '{no_reading,tts,no_time_limit}', 'published', null);
