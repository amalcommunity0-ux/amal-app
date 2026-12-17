-- Places listed from public sources. Members see them with a "not verified by AMAL" label and the source link;
-- an admin can still verify them, and the place itself can claim its page.
alter table public.organizations add column source_url text not null default ''
  check (source_url = '' or (source_url ~ '^https://[^ ]+$' and char_length(source_url) <= 300));

alter table public.organizations drop constraint organizations_status_check;
alter table public.organizations add constraint organizations_status_check
  check (status in ('pending', 'listed', 'verified', 'rejected'));

alter table public.organizations drop constraint organizations_kind_check;
alter table public.organizations add constraint organizations_kind_check
  check (kind in ('inclusive_school', 'special_school', 'speech_center', 'ot_center', 'rehab_center',
                  'early_intervention', 'support_center', 'medical_clinic'));

drop policy "verified are public to members; submitter and admin see all" on public.organizations;
create policy "verified and listed are public to members; submitter and admin see all" on public.organizations for select to authenticated
  using (status in ('verified', 'listed') or submitted_by = (select auth.uid()) or public.has_role('admin'));

-- Every row below was read on its source page (December 2026). Nothing was added that a source did not state.
insert into public.organizations (submitted_by, kind, name, governorate, city, address, website, services, supported_needs, hours, status, status_note, source_url) values
(null, 'special_school',
 'جمعية أدفانس لذوي التوحد والإعاقات الأخرى · ADVANCE Society for Autism and Other Disabilities',
 'cairo', '', '', 'https://www.advance-society.org/',
 'تدخلات علاجية ودعم تعليمي وتدريب مهني وتأهيل · Therapeutic interventions, educational support, vocational training and rehabilitation',
 'التوحد والاضطرابات النمائية والإعاقة الذهنية · Autism, developmental disorders, intellectual disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://ngobase.org/profile/396439'),
(null, 'support_center',
 'الجمعية المصرية للأوتيزم · Egyptian Autistic Society',
 'cairo', '', '', '',
 'تقييم تشخيصي وتقييم مهارات، خطة تعليمية فردية، برنامج «هيدستارت» نهاري، إحالة لأطباء، ومعسكر صيفي (حسب مقال ٢٠١٣) · Diagnostic and skills assessment, individual education plans, a full-day "Headstart" programme, referrals to doctors and a summer camp (per a 2013 article)',
 'التوحد · Autism',
 '', 'listed', 'المصدر مقال صحفي من ٢٠١٣؛ العنوان الحالي غير مؤكد · Source is a 2013 news article; current address not confirmed',
 'https://www.dailynewsegypt.com/2013/03/31/autism-awareness-month-in-egypt/'),
(null, 'rehab_center',
 'مركز رعاية ذوي الاحتياجات الخاصة – كلية الدراسات العليا للطفولة، جامعة عين شمس · Center for the Care of People with Special Needs, Faculty of Postgraduate Childhood Studies, Ain Shams University',
 'cairo', 'العباسية · Abbasya', 'شارع الخليفة المأمون · El-Khalyfa El-Mamoun Street', 'https://www.asu.edu.eg',
 'مركز جامعي لرعاية الأطفال ذوي الاحتياجات الخاصة وأسرهم · University centre caring for children with special needs and their families',
 'الأطفال ذوو الإعاقة · Children with disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://www.asu.edu.eg/9764/news/the-annual-ramadan-iftar-for-the-special-needs-center-at-the-faculty-of-postgraduate-childhood-studies'),
(null, 'medical_clinic',
 'وحدة أمراض التخاطب (الفونياتريكس) – كلية الطب، جامعة المنصورة · Phoniatrics Unit, Faculty of Medicine, Mansoura University',
 'dakahlia', 'المنصورة · Mansoura', '60 شارع الجمهورية · 60 El Gomhouria St', 'https://medfac.mans.edu.eg',
 'تشخيص وعلاج اضطرابات اللغة والكلام والصوت والبلع للأطفال والكبار، برامج تأهيل، عيادات لصعوبات التعلم والخنف وزراعة القوقعة، واختبارات لغة ونفسية · Diagnosis and treatment of language, speech, voice and swallowing disorders for children and adults; rehabilitation; clinics for learning disabilities, nasality and cochlear implants; language and psychometric tests',
 'تأخر الكلام واللغة، صعوبات التعلم، ضعف السمع · Speech and language delay, learning disabilities, hearing loss',
 'عيادة خارجية يومياً من السبت إلى الخميس · Daily outpatient clinic, Saturday to Thursday',
 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://medfac.mans.edu.eg/index.php/en/services'),
(null, 'early_intervention',
 'مركز التدخل المبكر – كلية التربية للطفولة المبكرة، جامعة الإسكندرية · Early Childhood Intervention Centre, Faculty of Early Childhood Education, Alexandria University',
 'alexandria', 'سموحة · Smouha', 'داخل مستشفى سموحة الجامعي · Inside Smouha University Hospital', '',
 'مركز جامعي للتدخل المبكر، وينظم دورات لإعداد أخصائيي التربية الخاصة · University early-intervention centre that also runs courses for special-education specialists',
 'الأطفال الصغار ذوو الاحتياجات الخاصة · Young children with special needs',
 '', 'listed', 'المصدر خبر جامعي من ٢٠٢٢ · Source is a 2022 university news item',
 'https://alexu.edu.eg/index.php/en/facnews/7297-faculty-of-early-childhood-education-organizes-special-education-course'),
(null, 'support_center',
 'جولدن كير – مركز الرعاية النفسية وتنمية المهارات · Golden Care Psychological Care & Skills Development Center',
 'alexandria', 'كليوباترا · Cleopatra', '22 شارع طه حمادي · 22 Taha Hamady Street', '',
 'علاج نفسي بدون أدوية، جلسات تخاطب، تنمية مهارات، تعديل سلوك، تدخل مبكر، اختبارات ذكاء، ورعاية نهارية (٩ص–٢م) · Psychological therapy without medication, speech therapy, skills development, behaviour modification, early intervention, IQ assessment and day care (9am–2pm)',
 'ذوو الاحتياجات الخاصة · Children with special needs',
 'الأحد–الخميس ٩ص–٩م · Sunday–Thursday 9am–9pm',
 'listed', 'من دليل أعمال عام ولم يتحقق منه فريق أمل · From a public business listing, not verified by AMAL',
 'https://misrconnect.com/en/business/1088'),
(null, 'support_center',
 'حِلم · Helm',
 'cairo', 'المعادي الجديدة · New Maadi', '', 'https://www.helmegypt.org/',
 'مؤسسة اجتماعية للدمج: حلول الإتاحة، التوظيف الدامج، والتدريب والاستشارات للمؤسسات · Disability-inclusion social enterprise: accessibility solutions, inclusive recruitment, training and advice for institutions',
 'كل الإعاقات · All disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://www.circlemena.org/circle-index/organisations/helm-4e9db');
 and char_length(source_url) <= 300));

alter table public.organizations drop constraint organizations_status_check;
alter table public.organizations add constraint organizations_status_check
  check (status in ('pending', 'listed', 'verified', 'rejected'));

alter table public.organizations drop constraint organizations_kind_check;
alter table public.organizations add constraint organizations_kind_check
  check (kind in ('inclusive_school', 'special_school', 'speech_center', 'ot_center', 'rehab_center',
                  'early_intervention', 'support_center', 'medical_clinic'));

drop policy "verified are public to members; submitter and admin see all" on public.organizations;
create policy "verified and listed are public to members; submitter and admin see all" on public.organizations for select to authenticated
  using (status in ('verified', 'listed') or submitted_by = (select auth.uid()) or public.has_role('admin'));

-- Every row below was read on its source page (December 2026). Nothing was added that a source did not state.
insert into public.organizations (submitted_by, kind, name, governorate, city, address, website, services, supported_needs, hours, status, status_note, source_url) values
(null, 'special_school',
 'جمعية أدفانس لذوي التوحد والإعاقات الأخرى · ADVANCE Society for Autism and Other Disabilities',
 'cairo', '', '', 'https://www.advance-society.org/',
 'تدخلات علاجية ودعم تعليمي وتدريب مهني وتأهيل · Therapeutic interventions, educational support, vocational training and rehabilitation',
 'التوحد والاضطرابات النمائية والإعاقة الذهنية · Autism, developmental disorders, intellectual disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://ngobase.org/profile/396439'),
(null, 'support_center',
 'الجمعية المصرية للأوتيزم · Egyptian Autistic Society',
 'cairo', '', '', '',
 'تقييم تشخيصي وتقييم مهارات، خطة تعليمية فردية، برنامج «هيدستارت» نهاري، إحالة لأطباء، ومعسكر صيفي (حسب مقال ٢٠١٣) · Diagnostic and skills assessment, individual education plans, a full-day "Headstart" programme, referrals to doctors and a summer camp (per a 2013 article)',
 'التوحد · Autism',
 '', 'listed', 'المصدر مقال صحفي من ٢٠١٣؛ العنوان الحالي غير مؤكد · Source is a 2013 news article; current address not confirmed',
 'https://www.dailynewsegypt.com/2013/03/31/autism-awareness-month-in-egypt/'),
(null, 'rehab_center',
 'مركز رعاية ذوي الاحتياجات الخاصة – كلية الدراسات العليا للطفولة، جامعة عين شمس · Center for the Care of People with Special Needs, Faculty of Postgraduate Childhood Studies, Ain Shams University',
 'cairo', 'العباسية · Abbasya', 'شارع الخليفة المأمون · El-Khalyfa El-Mamoun Street', 'https://www.asu.edu.eg',
 'مركز جامعي لرعاية الأطفال ذوي الاحتياجات الخاصة وأسرهم · University centre caring for children with special needs and their families',
 'الأطفال ذوو الإعاقة · Children with disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://www.asu.edu.eg/9764/news/the-annual-ramadan-iftar-for-the-special-needs-center-at-the-faculty-of-postgraduate-childhood-studies'),
(null, 'medical_clinic',
 'وحدة أمراض التخاطب (الفونياتريكس) – كلية الطب، جامعة المنصورة · Phoniatrics Unit, Faculty of Medicine, Mansoura University',
 'dakahlia', 'المنصورة · Mansoura', '60 شارع الجمهورية · 60 El Gomhouria St', 'https://medfac.mans.edu.eg',
 'تشخيص وعلاج اضطرابات اللغة والكلام والصوت والبلع للأطفال والكبار، برامج تأهيل، عيادات لصعوبات التعلم والخنف وزراعة القوقعة، واختبارات لغة ونفسية · Diagnosis and treatment of language, speech, voice and swallowing disorders for children and adults; rehabilitation; clinics for learning disabilities, nasality and cochlear implants; language and psychometric tests',
 'تأخر الكلام واللغة، صعوبات التعلم، ضعف السمع · Speech and language delay, learning disabilities, hearing loss',
 'عيادة خارجية يومياً من السبت إلى الخميس · Daily outpatient clinic, Saturday to Thursday',
 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://medfac.mans.edu.eg/index.php/en/services'),
(null, 'early_intervention',
 'مركز التدخل المبكر – كلية التربية للطفولة المبكرة، جامعة الإسكندرية · Early Childhood Intervention Centre, Faculty of Early Childhood Education, Alexandria University',
 'alexandria', 'سموحة · Smouha', 'داخل مستشفى سموحة الجامعي · Inside Smouha University Hospital', '',
 'مركز جامعي للتدخل المبكر، وينظم دورات لإعداد أخصائيي التربية الخاصة · University early-intervention centre that also runs courses for special-education specialists',
 'الأطفال الصغار ذوو الاحتياجات الخاصة · Young children with special needs',
 '', 'listed', 'المصدر خبر جامعي من ٢٠٢٢ · Source is a 2022 university news item',
 'https://alexu.edu.eg/index.php/en/facnews/7297-faculty-of-early-childhood-education-organizes-special-education-course'),
(null, 'support_center',
 'جولدن كير – مركز الرعاية النفسية وتنمية المهارات · Golden Care Psychological Care & Skills Development Center',
 'alexandria', 'كليوباترا · Cleopatra', '22 شارع طه حمادي · 22 Taha Hamady Street', '',
 'علاج نفسي بدون أدوية، جلسات تخاطب، تنمية مهارات، تعديل سلوك، تدخل مبكر، اختبارات ذكاء، ورعاية نهارية (٩ص–٢م) · Psychological therapy without medication, speech therapy, skills development, behaviour modification, early intervention, IQ assessment and day care (9am–2pm)',
 'ذوو الاحتياجات الخاصة · Children with special needs',
 'الأحد–الخميس ٩ص–٩م · Sunday–Thursday 9am–9pm',
 'listed', 'من دليل أعمال عام ولم يتحقق منه فريق أمل · From a public business listing, not verified by AMAL',
 'https://misrconnect.com/en/business/1088'),
(null, 'support_center',
 'حِلم · Helm',
 'cairo', 'المعادي الجديدة · New Maadi', '', 'https://www.helmegypt.org/',
 'مؤسسة اجتماعية للدمج: حلول الإتاحة، التوظيف الدامج، والتدريب والاستشارات للمؤسسات · Disability-inclusion social enterprise: accessibility solutions, inclusive recruitment, training and advice for institutions',
 'كل الإعاقات · All disabilities',
 '', 'listed', 'من مصادر عامة ولم يتحقق منها فريق أمل · From public sources, not verified by AMAL',
 'https://www.circlemena.org/circle-index/organisations/helm-4e9db');
