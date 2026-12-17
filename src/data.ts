// Bilingual reference data. Tuples are [key, arabic, english].
export type Opt = [string, string, string]

export const GOVERNORATES: Opt[] = [
  ['cairo', 'القاهرة', 'Cairo'], ['giza', 'الجيزة', 'Giza'], ['alexandria', 'الإسكندرية', 'Alexandria'],
  ['qalyubia', 'القليوبية', 'Qalyubia'], ['sharqia', 'الشرقية', 'Sharqia'], ['dakahlia', 'الدقهلية', 'Dakahlia'],
  ['gharbia', 'الغربية', 'Gharbia'], ['monufia', 'المنوفية', 'Monufia'], ['beheira', 'البحيرة', 'Beheira'],
  ['kafr_el_sheikh', 'كفر الشيخ', 'Kafr El Sheikh'], ['damietta', 'دمياط', 'Damietta'], ['port_said', 'بورسعيد', 'Port Said'],
  ['ismailia', 'الإسماعيلية', 'Ismailia'], ['suez', 'السويس', 'Suez'], ['north_sinai', 'شمال سيناء', 'North Sinai'],
  ['south_sinai', 'جنوب سيناء', 'South Sinai'], ['red_sea', 'البحر الأحمر', 'Red Sea'], ['faiyum', 'الفيوم', 'Faiyum'],
  ['beni_suef', 'بني سويف', 'Beni Suef'], ['minya', 'المنيا', 'Minya'], ['asyut', 'أسيوط', 'Asyut'],
  ['sohag', 'سوهاج', 'Sohag'], ['qena', 'قنا', 'Qena'], ['luxor', 'الأقصر', 'Luxor'], ['aswan', 'أسوان', 'Aswan'],
  ['new_valley', 'الوادي الجديد', 'New Valley'], ['matrouh', 'مطروح', 'Matrouh'],
]

export const PROFESSIONS: Opt[] = [
  ['pediatrician', 'طبيب أطفال', 'Pediatrician'],
  ['developmental', 'طبيب نمو وتطور الطفل', 'Developmental paediatrician'],
  ['psychiatrist', 'طبيب نفسي للأطفال', 'Child psychiatrist'],
  ['neurologist', 'طبيب مخ وأعصاب أطفال', 'Paediatric neurologist'],
  ['speech', 'أخصائي تخاطب ولغة', 'Speech and language therapist'],
  ['occupational', 'أخصائي علاج وظيفي', 'Occupational therapist'],
  ['psychologist', 'أخصائي نفسي للأطفال', 'Child psychologist'],
  ['behavioral', 'أخصائي تعديل سلوك', 'Behavioural specialist'],
  ['special_ed', 'أخصائي تربية خاصة', 'Special education specialist'],
  ['physio', 'أخصائي علاج طبيعي', 'Physiotherapist'],
  ['other', 'تخصص آخر', 'Other qualified professional'],
]
export const DOCTOR_PROFESSIONS = ['pediatrician', 'developmental', 'psychiatrist', 'neurologist']
export const EDUCATOR_PROFESSIONS = ['special_ed']

export const ORG_KINDS: Opt[] = [
  ['inclusive_school', 'مدرسة دامجة', 'Inclusive school'],
  ['special_school', 'مدرسة تربية خاصة', 'Special education school'],
  ['speech_center', 'مركز تخاطب', 'Speech therapy center'],
  ['ot_center', 'مركز علاج وظيفي', 'Occupational therapy center'],
  ['rehab_center', 'مركز تأهيل', 'Rehabilitation center'],
  ['early_intervention', 'مركز تدخل مبكر', 'Early intervention center'],
  ['support_center', 'مركز دعم تعليمي', 'Educational support center'],
  ['medical_clinic', 'مستشفى أو عيادة جامعية', 'Hospital or university clinic'],
]

export const CATEGORIES: Opt[] = [
  ['language', 'اللغة والتواصل', 'Language & communication'],
  ['math', 'الرياضيات والمنطق', 'Maths & logic'],
  ['social', 'المشاعر والمهارات الاجتماعية', 'Social & emotional'],
  ['motor', 'المهارات الحركية', 'Motor skills'],
  ['daily_living', 'مهارات الحياة اليومية', 'Daily living'],
  ['cognitive', 'التفكير والذاكرة', 'Thinking & memory'],
]

export const ACCESSIBILITY: Opt[] = [
  ['no_reading', 'لا يحتاج قراءة', 'No reading needed'], ['tts', 'قراءة بصوت عالٍ', 'Read aloud'],
  ['large_targets', 'أزرار كبيرة', 'Large buttons'], ['no_time_limit', 'بدون وقت محدد', 'No time limit'],
  ['parent_led', 'مع ولي الأمر', 'Parent-led'], ['printable', 'قابل للطباعة', 'Printable'],
]

// ---------------------------------------------------------------- questionnaire (educational needs, never a diagnosis)
export const AREAS: Opt[] = [
  ['communication', 'التواصل', 'Communication'], ['language', 'تطور اللغة', 'Language development'],
  ['social', 'التفاعل الاجتماعي', 'Social interaction'], ['attention', 'الانتباه والمشاركة في المهام', 'Attention and task engagement'],
  ['memory', 'الذاكرة وطرق التعلم', 'Memory and learning'], ['fine_motor', 'المهارات الحركية الدقيقة', 'Fine motor skills'],
  ['gross_motor', 'المهارات الحركية الكبرى', 'Gross motor skills'], ['sensory', 'التفضيلات الحسية', 'Sensory preferences'],
  ['daily_living', 'مهارات الحياة اليومية', 'Daily living skills'], ['emotions', 'التعبير عن المشاعر', 'Emotional expression'],
  ['independence', 'الاستقلالية', 'Independence'], ['academics', 'المهارات الأكاديمية', 'Academic skills'],
]

export type Question = { id: string; area: string; ar: string; en: string; pathway?: string }
export const QUESTIONS: Question[] = [
  { id: 'c1', area: 'communication', ar: 'يعبّر عن احتياجاته (بالكلام أو الإشارة أو الصور)', en: 'Lets you know what they need (with words, signs or pictures)' },
  { id: 'c2', area: 'communication', ar: 'يفهم التعليمات البسيطة مثل «هات الكورة»', en: 'Understands simple instructions like “bring the ball”' },
  { id: 'l1', area: 'language', ar: 'يسمّي الأشياء المألوفة حوله', en: 'Names familiar things around them' },
  { id: 'l2', area: 'language', ar: 'يكوّن جملاً من كلمتين أو أكثر', en: 'Puts two or more words together' },
  { id: 's1', area: 'social', ar: 'يستمتع باللعب مع شخص آخر', en: 'Enjoys playing with another person' },
  { id: 's2', area: 'social', ar: 'ينتظر دوره في لعبة بسيطة', en: 'Waits for their turn in a simple game' },
  { id: 'a1', area: 'attention', ar: 'يكمل نشاطاً قصيراً (5 دقائق) حتى النهاية', en: 'Finishes a short (5-minute) activity' },
  { id: 'a2', area: 'attention', ar: 'يعود للمهمة بعد أن يتشتت', en: 'Comes back to a task after being distracted' },
  { id: 'm1', area: 'memory', ar: 'يتذكر أماكن أشيائه المفضلة', en: 'Remembers where favourite things are kept' },
  { id: 'm2', area: 'memory', ar: 'يتذكر خطوات روتين يومي مألوف', en: 'Remembers the steps of a familiar daily routine' },
  { id: 'f1', area: 'fine_motor', ar: 'يمسك القلم أو الألوان ويرسم خطوطاً', en: 'Holds a pencil or crayon and draws lines' },
  { id: 'f2', area: 'fine_motor', ar: 'يركّب قطع البازل أو المكعبات', en: 'Fits puzzle pieces or blocks together' },
  { id: 'g1', area: 'gross_motor', ar: 'يجري ويقفز بثبات', en: 'Runs and jumps steadily' },
  { id: 'g2', area: 'gross_motor', ar: 'يصعد السلم بأمان', en: 'Climbs stairs safely' },
  { id: 'se1', area: 'sensory', ar: 'يتحمّل الأصوات العالية أو الأماكن المزدحمة', en: 'Copes with loud sounds or busy places' },
  { id: 'se2', area: 'sensory', ar: 'يتقبّل ملمس الملابس والأطعمة الجديدة', en: 'Accepts new clothing textures and foods' },
  { id: 'd1', area: 'daily_living', ar: 'يغسل يديه بمساعدة قليلة', en: 'Washes hands with little help' },
  { id: 'd2', area: 'daily_living', ar: 'يأكل بنفسه بالملعقة', en: 'Eats with a spoon by themselves' },
  { id: 'e1', area: 'emotions', ar: 'يُظهر لك عندما يكون سعيداً أو منزعجاً', en: 'Shows you when they are happy or upset' },
  { id: 'e2', area: 'emotions', ar: 'يهدأ بعد الانزعاج خلال وقت معقول', en: 'Calms down after being upset within a reasonable time' },
  { id: 'i1', area: 'independence', ar: 'يختار بين شيئين عندما تعرضهما عليه', en: 'Makes a choice between two things you offer' },
  { id: 'i2', area: 'independence', ar: 'يرتّب ألعابه أو أغراضه عند الطلب', en: 'Tidies toys or belongings when asked' },
  { id: 'ac1', area: 'academics', ar: 'يعرف بعض الحروف أو الأرقام', en: 'Recognises some letters or numbers' },
  { id: 'ac2', area: 'academics', ar: 'يعدّ الأشياء حتى 5', en: 'Counts objects up to 5' },
  // optional pathways: extra questions tailored to a support need the parent chooses to share
  { id: 'au1', area: 'communication', pathway: 'autism', ar: 'يستخدم الصور أو الإيماءات للتواصل', en: 'Uses pictures or gestures to communicate' },
  { id: 'au2', area: 'social', pathway: 'autism', ar: 'يستجيب عندما يناديه أحد باسمه', en: 'Responds when someone calls their name' },
  { id: 'au3', area: 'emotions', pathway: 'autism', ar: 'يتعامل مع التغيير المفاجئ في الروتين', en: 'Copes with sudden changes in routine' },
  { id: 'au4', area: 'daily_living', pathway: 'autism', ar: 'يتّبع جدولاً مصوّراً لخطوات اليوم', en: 'Follows a picture schedule for the day' },
  { id: 'ad1', area: 'attention', pathway: 'adhd', ar: 'يتابع نشاطاً رغم وجود مشتتات بسيطة', en: 'Stays with an activity despite small distractions' },
  { id: 'ad2', area: 'independence', pathway: 'adhd', ar: 'ينظّم أغراضه بمساعدة قائمة أو صور', en: 'Organises belongings with help from a list or pictures' },
  { id: 'ad3', area: 'emotions', pathway: 'adhd', ar: 'ينتظر قبل أن يتصرّف عندما يُطلب منه', en: 'Waits before acting when asked to' },
  { id: 'ad4', area: 'attention', pathway: 'adhd', ar: 'ينتقل من نشاط لآخر بسلاسة مع تنبيه مسبق', en: 'Moves between activities smoothly with a heads-up' },
  { id: 'dn1', area: 'language', pathway: 'down', ar: 'يقلّد الكلمات أو الأصوات الجديدة', en: 'Copies new words or sounds' },
  { id: 'dn2', area: 'fine_motor', pathway: 'down', ar: 'يستخدم أصابعه لالتقاط أشياء صغيرة', en: 'Uses fingers to pick up small objects' },
  { id: 'dn3', area: 'gross_motor', pathway: 'down', ar: 'يحافظ على توازنه أثناء المشي على خط', en: 'Keeps balance walking along a line' },
  { id: 'dn4', area: 'independence', pathway: 'down', ar: 'يشارك في ارتداء ملابسه', en: 'Helps with getting dressed' },
  { id: 'sp1', area: 'communication', pathway: 'speech', ar: 'يفهمه أفراد الأسرة عندما يتكلم', en: 'Family members understand them when they speak' },
  { id: 'sp2', area: 'language', pathway: 'speech', ar: 'يستمع لقصة قصيرة حتى النهاية', en: 'Listens to a short story to the end' },
  { id: 'sp3', area: 'communication', pathway: 'speech', ar: 'يحاول تكرار الكلمة عندما تقولها له ببطء', en: 'Tries to repeat a word when you say it slowly' },
]

export const PATHWAYS: Opt[] = [
  ['autism', 'التوحد', 'Autism'], ['adhd', 'فرط الحركة وتشتت الانتباه', 'ADHD'],
  ['down', 'متلازمة داون', 'Down syndrome'], ['speech', 'صعوبات النطق واللغة', 'Speech and language difficulties'],
]

// Support focus a parent can pick (a learning profile, not a diagnosis). 'learning' = reading, writing and maths difficulties.
export const NEEDS: Opt[] = [...PATHWAYS, ['learning', 'صعوبات التعلم (قراءة، كتابة، حساب)', 'Learning difficulties (reading, writing, maths)']]
export const NEED_EMOJI: Record<string, string> = { autism: '🧩', adhd: '⚡', down: '💛', speech: '🗣️', learning: '📚' }

export const KINDS: Opt[] = [
  ['animated', 'فيديوهات تعليمية', 'Learning videos'], ['game', 'ألعاب', 'Games'], ['puzzle', 'ألغاز وبازل', 'Puzzles'],
  ['story', 'قصص اجتماعية', 'Social stories'], ['song', 'أغاني', 'Songs'], ['lesson', 'دروس تفاعلية', 'Interactive lessons'],
  ['speech', 'تدريب النطق', 'Speech practice'], ['flashcards', 'بطاقات', 'Flashcards'], ['quiz', 'أسئلة', 'Quizzes'],
  ['routine', 'روتين مصوّر', 'Picture routines'], ['activity', 'أنشطة مع الكبار', 'Activities with a grown-up'],
  ['worksheet', 'أوراق للطباعة', 'Printable worksheets'], ['video', 'فيديوهات مرفوعة', 'Uploaded videos'],
]

export const ANSWERS: Opt[] = [
  ['usually', 'غالباً', 'Usually'], ['sometimes', 'أحياناً', 'Sometimes'], ['not_yet', 'ليس بعد', 'Not yet'], ['unsure', 'لست متأكداً', 'Not sure'],
]

export const INTERESTS: Opt[] = [
  ['music', '🎵 الموسيقى', '🎵 Music'], ['animals', '🐾 الحيوانات', '🐾 Animals'], ['drawing', '🎨 الرسم والألوان', '🎨 Drawing & colours'],
  ['numbers', '🔢 الأرقام', '🔢 Numbers'], ['stories', '📚 القصص', '📚 Stories'], ['movement', '🤸 الحركة', '🤸 Movement'],
  ['building', '🧱 البناء والتركيب', '🧱 Building'], ['nature', '🌿 الطبيعة', '🌿 Nature'],
]

export const OBS_KINDS: Opt[] = [
  ['enjoyed', '😊 استمتع به', '😊 Enjoyed'], ['difficult', '🧗 وجده صعباً', '🧗 Found difficult'],
  ['communication', '🗣️ ملاحظة تواصل', '🗣️ Communication'], ['change', '📅 تغيير مهم اليوم', '📅 Important change'],
  ['note', '📝 ملاحظة شخصية', '📝 Personal note'],
]

// ---------------------------------------------------------------- AAC board defaults
export const BOARD: { emoji: string; ar: string; en: string }[] = [
  { emoji: '🍞', ar: 'أكل', en: 'Food' }, { emoji: '💧', ar: 'ماء', en: 'Water' }, { emoji: '🙋', ar: 'ساعدني', en: 'Help me' },
  { emoji: '🤕', ar: 'أشعر بألم', en: 'I feel pain' }, { emoji: '🛏️', ar: 'أريد أن أرتاح', en: 'I want to rest' },
  { emoji: '🧸', ar: 'أريد أن ألعب', en: 'I want to play' }, { emoji: '🚽', ar: 'الحمام', en: 'Toilet' },
  { emoji: '😀', ar: 'أنا سعيد', en: 'I am happy' }, { emoji: '😢', ar: 'أنا حزين', en: 'I am sad' },
  { emoji: '😠', ar: 'أنا غاضب', en: 'I am angry' }, { emoji: '😨', ar: 'أنا خائف', en: 'I am scared' },
  { emoji: '🤗', ar: 'حضن', en: 'Hug' }, { emoji: '✋', ar: 'توقف', en: 'Stop' }, { emoji: '👍', ar: 'نعم', en: 'Yes' },
  { emoji: '👎', ar: 'لا', en: 'No' }, { emoji: '🔇', ar: 'الصوت عالٍ', en: 'Too loud' },
  { emoji: '🏞️', ar: 'نخرج', en: 'Go outside' }, { emoji: '📺', ar: 'نشاط', en: 'Activity' },
]

// ---------------------------------------------------------------- parent resource center + sibling corner (original AMAL text)
export type Resource = { id: string; emoji: string; topic: string; ar: { title: string; body: string[] }; en: { title: string; body: string[] } }
export const RESOURCES: Resource[] = [
  {
    id: 'inclusive-education', emoji: '🏫', topic: 'school',
    ar: { title: 'ما هو التعليم الدامج؟', body: [
      'التعليم الدامج يعني أن يتعلم الأطفال باختلاف قدراتهم معاً في نفس الفصل، مع الدعم الذي يحتاجه كل طفل.',
      'اسأل المدرسة: كيف يتكيّف المنهج؟ هل يوجد معلم ظل أو غرفة مصادر؟ كيف تتواصل المدرسة مع الأسرة؟',
      'احتفظ بملف لطفلك فيه نقاط قوته وما يساعده، وشاركه مع المعلمين في بداية العام.'] },
    en: { title: 'What is inclusive education?', body: [
      'Inclusive education means children of all abilities learn together in the same class, with the support each child needs.',
      'Ask the school: how is the curriculum adapted? Is there a shadow teacher or a resource room? How does the school keep in touch with families?',
      'Keep a short file about your child, with their strengths and what helps them, and share it with teachers at the start of the year.'] },
  },
  {
    id: 'home-learning', emoji: '🏠', topic: 'learning',
    ar: { title: 'التعلم في البيت بخطوات صغيرة', body: [
      'جلسات قصيرة (5 إلى 10 دقائق) أفضل من جلسة طويلة. توقف قبل أن يتعب طفلك.',
      'ابدأ بشيء ينجح فيه، ثم أضف تحدياً صغيراً، واختم بنشاط يحبه.',
      'امدح المحاولة نفسها: «حاولت كويس!» أهم من النتيجة.'] },
    en: { title: 'Learning at home in small steps', body: [
      'Short sessions (5 to 10 minutes) work better than one long one. Stop before your child gets tired.',
      'Start with something they can do, add one small challenge, then finish with an activity they love.',
      'Praise the effort itself: “Great trying!” matters more than the result.'] },
  },
  {
    id: 'communication', emoji: '🗣️', topic: 'communication',
    ar: { title: 'دعم التواصل في الحياة اليومية', body: [
      'انزل لمستوى عين طفلك، وتكلم بجمل قصيرة وواضحة، وانتظر بضع ثوانٍ ليرد.',
      'كل وسيلة تواصل مقبولة: الكلام، الإشارة، الصور، أو لوحة التواصل في أمل.',
      'سمِّ ما يفعله طفلك وما يشعر به: «إنت بتبني برج! إنت فرحان».'] },
    en: { title: 'Supporting communication every day', body: [
      "Get down to your child's eye level, speak in short clear sentences, and wait a few seconds for a reply.",
      'Every way of communicating counts: words, signs, pictures, or the AMAL communication board.',
      'Name what your child is doing and feeling: “You are building a tower! You look happy.”'] },
  },
  {
    id: 'routines', emoji: '🗓️', topic: 'routines',
    ar: { title: 'الروتين اليومي يعطي أماناً', body: [
      'الروتين المتوقَّع يقلل القلق. استخدم جدولاً مصوّراً للصباح والمساء.',
      'نبّه طفلك قبل أي انتقال: «بعد خمس دقائق هنقفل اللعبة ونروح ناكل».',
      'عند حدوث تغيير، اشرحه مسبقاً بالصور إن أمكن.'] },
    en: { title: 'Daily routines give a sense of safety', body: [
      'A predictable routine reduces worry. Use a picture schedule for mornings and evenings.',
      'Give a heads-up before every change: “In five minutes we finish the game and go and eat.”',
      'When something changes, explain it in advance, with pictures if you can.'] },
  },
  {
    id: 'understanding-needs', emoji: '🧩', topic: 'needs',
    ar: { title: 'فهم الاحتياجات التعليمية لطفلك', body: [
      'كل طفل مختلف. التشخيص (إن وجد) لا يصف طفلك كله، ولا يحدد ما يستطيع تعلمه.',
      'لاحظ: متى يكون طفلك في أفضل حالاته؟ ما الذي يساعده؟ ما الذي يزعجه؟ دوّن ذلك في ملاحظات أمل.',
      'استبيان أمل يساعد في التخطيط للتعلم فقط، وليس اختباراً طبياً ولا يعطي تشخيصاً.'] },
    en: { title: "Understanding your child's learning needs", body: [
      "Every child is different. A diagnosis (if there is one) doesn't describe your whole child or limit what they can learn.",
      "Notice: when is your child at their best? What helps? What upsets them? Write it in AMAL's notes.",
      "AMAL's questionnaire only helps plan learning. It is not a medical test and does not diagnose."] },
  },
  {
    id: 'professional-help', emoji: '🩺', topic: 'services',
    ar: { title: 'متى وكيف تطلب مساعدة متخصص؟', body: [
      'إذا قلقت بشأن نمو طفلك أو كلامه أو حركته، ابدأ بطبيب الأطفال واطلب تحويلاً للمتخصص المناسب.',
      'اسأل أي متخصص عن مؤهلاته وترخيصه، وعن خطة واضحة وأهداف قابلة للقياس.',
      'في دليل أمل، شارة «تم التحقق» تظهر فقط بعد مراجعة فريق أمل للمؤهلات.'] },
    en: { title: 'When and how to ask a professional for help', body: [
      "If you are worried about your child's development, speech or movement, start with your pediatrician and ask for a referral.",
      'Ask any professional about their qualifications and licence, and for a clear plan with measurable goals.',
      "In AMAL's directory, the “Verified” badge only appears after the AMAL team has reviewed credentials."] },
  },
  {
    id: 'parent-support', emoji: '💜', topic: 'parents',
    ar: { title: 'اهتم بنفسك أيضاً', body: [
      'رعاية طفل باحتياجات خاصة رحلة طويلة. راحتك جزء من رعايته.',
      'اطلب المساعدة من العائلة، وتقاسم المهام، وخذ وقتاً قصيراً لنفسك كل يوم.',
      'مجتمع أمل مكان لتبادل التجارب مع أسر تفهمك.'] },
    en: { title: 'Look after yourself too', body: [
      "Caring for a child with additional needs is a long journey. Your rest is part of your child's care.",
      'Ask family for help, share tasks, and take a short moment for yourself every day.',
      'The AMAL community is a place to share experiences with families who understand.'] },
  },
  {
    id: 'sibling-different', emoji: '👫', topic: 'siblings',
    ar: { title: 'ركن الإخوة: أخي مختلف وهذا جميل', body: [
      'كل واحد فينا يتعلم بطريقته. أخوك أو أختك قد يحتاج وقتاً أطول أو طريقة مختلفة.',
      'يمكنك أن تساعد: العب معه لعبة بسيطة، انتظر دوره، وامدحه عندما يحاول.',
      'من الطبيعي أن تشعر أحياناً بالغيرة أو الضيق. احكِ لماما أو بابا عن مشاعرك.'] },
    en: { title: "Sibling corner: my brother is different, and that's OK", body: [
      'Everyone learns in their own way. Your brother or sister may need more time or a different way.',
      'You can help: play a simple game together, wait for their turn, and cheer when they try.',
      "It's normal to feel jealous or upset sometimes. Tell Mum or Dad how you feel."] },
  },
  {
    id: 'sibling-talk', emoji: '🗨️', topic: 'siblings',
    ar: { title: 'ركن الإخوة: كيف أتكلم مع أخي؟', body: [
      'تكلم ببطء وبكلمات قليلة، وانتظر الرد.',
      'استخدم الإشارة أو الصور أو لوحة التواصل لو كان ذلك يساعده.',
      'لاحظ ما يحبه وشاركه فيه. هكذا تصبحان صديقين.'] },
    en: { title: 'Sibling corner: how do I talk with my sibling?', body: [
      'Speak slowly with a few words, and wait for an answer.',
      'Use gestures, pictures or the communication board if that helps them.',
      "Notice what they love and join in. That's how you become friends."] },
  },
]

// ---------------------------------------------------------------- badges: effort and participation, never comparison
export const BADGES: { id: string; emoji: string; ar: string; en: string }[] = [
  { id: 'first', emoji: '🌱', ar: 'أول نشاط', en: 'First activity' },
  { id: 'stars10', emoji: '⭐', ar: '10 نجوم', en: '10 stars' },
  { id: 'stars50', emoji: '🌟', ar: '50 نجمة', en: '50 stars' },
  { id: 'streak3', emoji: '🔥', ar: '3 أيام متتالية', en: '3 days in a row' },
  { id: 'explorer', emoji: '🧭', ar: 'مستكشف: جرّب كل المجالات', en: 'Explorer: tried every area' },
  { id: 'activities25', emoji: '🏅', ar: '25 نشاطاً', en: '25 activities' },
]
