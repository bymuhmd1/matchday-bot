// Curated source list. scripts/build-catalog.mjs resolves real links for each entry
// (Arabic Wikipedia first, then English) and writes data/catalog.js.
export const SOURCE = [
  // ---------- أفلام ----------
  { cat: 'movie', ar: 'استهلال', en: 'Inception', year: 2010, q: 'استهلال (فيلم)', qe: 'Inception (film)', blurb: 'سرقة في الأحلام جوه طبقات من الوقت، ونهاية تفضل تتكلم عنها.' },
  { cat: 'movie', ar: 'بين النجوم', en: 'Interstellar', year: 2014, q: 'بين النجوم', qe: 'Interstellar (film)', blurb: 'أب بيدور على كوكب جديد للبشرية، والوقت نفسه هو العدو.' },
  { cat: 'movie', ar: 'الأب الروحي', en: 'The Godfather', year: 1972, q: 'الأب الروحي (فيلم)', qe: 'The Godfather', blurb: 'أصل كل أفلام العيلة والعصابات، من أول مشهد لآخر لقطة.' },
  { cat: 'movie', ar: 'الطفيلي', en: 'Parasite', year: 2019, q: 'طفيلي (فيلم 2019)', qe: 'Parasite (2019 film)', blurb: 'عيلة فقيرة بتتسلل لحياة عيلة غنية، والحكاية بتقلب.' },
  { cat: 'movie', ar: 'الفارس الأسود', en: 'The Dark Knight', year: 2008, q: 'فارس الظلام', qe: 'The Dark Knight', blurb: 'أحسن فيلم بطل خارق، والجوكر فيه مش نساه حد.' },
  { cat: 'movie', ar: 'لا لا لاند', en: 'La La Land', year: 2016, q: 'لا لا لاند', qe: 'La La Land', blurb: 'مزيكا وحب وطموح في لوس أنجلوس، وآخر خمس دقايق وجع.' },
  { cat: 'movie', ar: 'كثيب', en: 'Dune', year: 2021, q: 'كثيب (فيلم 2021)', qe: 'Dune (2021 film)', blurb: 'عالم صحراوي ضخم وسياسة وموارد، صورة وصوت على أعلى مستوى.' },
  { cat: 'movie', ar: 'كل حاجة في كل مكان مرة واحدة', en: 'Everything Everywhere All at Once', year: 2022, q: 'كل شيء في كل مكان في وقت واحد', qe: 'Everything Everywhere All at Once', blurb: 'أكوان متوازية وفوضى، وفي الآخر حكاية أم وبنتها.' },

  // ---------- مسلسلات ----------
  { cat: 'series', ar: 'بريكنج باد', en: 'Breaking Bad', year: 2008, q: 'بريكنغ باد', qe: 'Breaking Bad', blurb: 'مدرس كيمياء بيقلب تاجر مخدرات، والتحول على ٦٢ حلقة.' },
  { cat: 'series', ar: 'سيفيرانس', en: 'Severance', year: 2022, q: 'سيفيرانس (مسلسل)', qe: 'Severance (TV series)', blurb: 'موظفين بيفصلوا ذاكرتهم بين الشغل والبيت، والغموض بيكبر.' },
  { cat: 'series', ar: 'الدب', en: 'The Bear', year: 2022, q: 'الدب (مسلسل)', qe: 'The Bear (TV series)', blurb: 'شيف بيرجع يدير مطعم ساندويتش العيلة، توتر وطبخ حقيقي.' },
  { cat: 'series', ar: 'تشيرنوبل', en: 'Chernobyl', year: 2019, q: 'تشيرنوبل (مسلسل)', qe: 'Chernobyl (miniseries)', blurb: 'إعادة بناء الكارثة خطوة بخطوة، تقيل ومحكم في ٥ حلقات.' },
  { cat: 'series', ar: 'دارك', en: 'Dark', year: 2017, q: 'دارك (مسلسل)', qe: 'Dark (TV series)', blurb: 'اختفاء طفل في بلدة ألمانية يفتح باب للسفر في الزمن.' },
  { cat: 'series', ar: 'بيتر كول سول', en: 'Better Call Saul', year: 2015, q: 'من الأفضل الاتصال بسول', qe: 'Better Call Saul', blurb: 'أصل المحامي سول جودمان، وأحسن من بريكنج باد عند ناس كتير.' },
  { cat: 'series', ar: 'الخلافة', en: 'Succession', year: 2018, q: 'الخلافة (مسلسل)', qe: 'Succession (TV series)', blurb: 'عيلة إعلامية بتتخانق على الإمبراطورية، حوارات قاتلة.' },
  { cat: 'series', ar: 'الآخر منا', en: 'The Last of Us', year: 2023, q: 'الآخرون (مسلسل)', qe: 'The Last of Us (TV series)', blurb: 'رحلة راجل وبنت في عالم بعد الوباء، حلقة ٣ لوحدها تستاهل.' },

  // ---------- أنيمي ----------
  { cat: 'anime', ar: 'الخيميائي المعدني الكامل: الأخوة', en: 'Fullmetal Alchemist: Brotherhood', year: 2009, q: 'الخيميائي الفولاذي', qe: 'Fullmetal Alchemist: Brotherhood', blurb: 'أخين بيدوروا على حجر الفيلسوف، أفضل أنيمي في التاريخ عند كتير.' },
  { cat: 'anime', ar: 'هجوم العمالقة', en: 'Attack on Titan', year: 2013, q: 'هجوم العمالقة', qe: 'Attack on Titan', blurb: 'بشر ورا أسوار وعمالقة بره، والتفسير بيتقلب أكتر من مرة.' },
  { cat: 'anime', ar: 'مذكرة الموت', en: 'Death Note', year: 2006, q: 'مذكرة الموت', qe: 'Death Note', blurb: 'طالب بيلاقي دفتر يقتل أي اسم يكتبه، وعقل ضد عقل.' },
  { cat: 'anime', ar: 'ملحمة فينلاند', en: 'Vinland Saga', year: 2019, q: 'فينلاند ساغا', qe: 'Vinland Saga (manga)', blurb: 'فايكنجز وانتقام، وبعدين المسلسل بيسأل سؤال أكبر.' },
  { cat: 'anime', ar: 'فريرن: بعد نهاية الرحلة', en: 'Frieren: Beyond Journey\'s End', year: 2023, q: 'فريرن (أنمي)', qe: 'Frieren: Beyond Journey\'s End', blurb: 'ساحرة بتعيش أطول من أصحابها، هادي وحزين وحلو جدًا.' },
  { cat: 'anime', ar: 'ون بنش مان', en: 'One Punch Man', year: 2015, q: 'ون بنش مان', qe: 'One-Punch Man', blurb: 'بطل بيكسب بلكمة واحدة وزهاق من كده، كوميدي وأكشن.' },
  { cat: 'anime', ar: 'كاوبوي بيبوب', en: 'Cowboy Bebop', year: 1998, q: 'كاوبوي بيبوب', qe: 'Cowboy Bebop', blurb: 'فضاء وجاز ومكافآت، ستايل مش بيتكرر ومزيكا أسطورية.' },
  { cat: 'anime', ar: 'مونستر', en: 'Monster', year: 2004, q: 'مونستر (أنمي)', qe: 'Monster (manga)', blurb: 'جراح بينقذ طفل يطلع قاتل، مطاردة نفسية بطيئة ومرعبة.' },

  // ---------- وثائقيات ----------
  { cat: 'doc', ar: 'تسلق حر', en: 'Free Solo', year: 2018, q: 'فري سولو (فيلم)', qe: 'Free Solo', blurb: 'واحد بيتسلق إل كابيتان من غير حبال، والكاميرا بتترعش معاك.' },
  { cat: 'doc', ar: 'أستاذي الأخطبوط', en: 'My Octopus Teacher', year: 2020, q: 'أستاذي الأخطبوط', qe: 'My Octopus Teacher', blurb: 'غواص بيصاحب أخطبوط سنة كاملة، هادي ومريح للأعصاب.' },
  { cat: 'doc', ar: 'جيرو وأحلام السوشي', en: 'Jiro Dreams of Sushi', year: 2011, q: 'جيرو وأحلام السوشي', qe: 'Jiro Dreams of Sushi', blurb: 'عجوز بيعمل سوشي في محطة مترو، وحكاية إتقان مش شغل.' },
  { cat: 'doc', ar: 'المعضلة الاجتماعية', en: 'The Social Dilemma', year: 2020, q: 'المعضلة الاجتماعية', qe: 'The Social Dilemma', blurb: 'مهندسين من شركات التكنولوجيا بيشرحوا إدمان السوشيال ميديا.' },
  { cat: 'doc', ar: 'كوكب الأرض ٢', en: 'Planet Earth II', year: 2016, q: 'كوكب الأرض (مسلسل وثائقي)', qe: 'Planet Earth II', blurb: 'أحسن تصوير طبيعة اتعمل، مع ديفيد أتينبورو.' },
  { cat: 'doc', ar: 'أبولو ١١', en: 'Apollo 11', year: 2019, link: 'https://en.wikipedia.org/wiki/Apollo_11_(film)', q: 'أبولو 11 (فيلم)', qe: 'Apollo 11 (film)', blurb: 'رحلة القمر بمادة أرشيفية حقيقية من غير تعليق صوتي.' },
  { cat: 'doc', ar: 'ثلاثة عشر', en: '13th', year: 2016, q: '13th (film)', qe: '13th (film)', blurb: 'وثائقي عن السجون والسياسة في أمريكا، صريح ومهم.' },
  { cat: 'doc', ar: 'إيكاروس', en: 'Icarus', year: 2017, q: 'إيكاروس (فيلم)', qe: 'Icarus (2017 film)', blurb: 'دراج بيدور على طريقة للغش، ويطلع في قلب فضيحة منشطات روسية.' },

  // ---------- فيديو (يوتيوب) ----------
  { cat: 'video', ar: 'كورزيساجات', en: 'Kurzgesagt – In a Nutshell', year: 2013, link: 'https://www.youtube.com/@kurzgesagt', q: 'Kurzgesagt', qe: 'Kurzgesagt', blurb: 'شرح علمي برسوم متحركة حلوة، كل فيديو ١٠ دقايق بيعلّمك حاجة.' },
  { cat: 'video', ar: 'فيريتاسيوم', en: 'Veritasium', year: 2010, link: 'https://www.youtube.com/@veritasium', q: 'Veritasium', qe: 'Veritasium', blurb: 'فيزياء وتجارب ميدانية، بيخليك تشك في حاجات بديهية.' },
  { cat: 'video', ar: 'تي إي دي إد', en: 'TED-Ed', year: 2012, link: 'https://www.youtube.com/@TEDEd', q: 'TED-Ed', qe: 'TED-Ed', blurb: 'دروس قصيرة في كل حاجة من الفلسفة للبيولوجيا.' },
  { cat: 'video', ar: 'ثري بلو ون براون', en: '3Blue1Brown', year: 2015, link: 'https://www.youtube.com/@3blue1brown', q: '3Blue1Brown', qe: '3Blue1Brown', blurb: 'رياضيات برسوم متحركة، بيخلي أصعب الأفكار بسيطة.' },
  { cat: 'video', ar: 'ناشيونال جيوغرافيك', en: 'National Geographic', year: 1888, link: 'https://www.youtube.com/@NatGeo', q: 'الجمعية الجغرافية الوطنية', qe: 'National Geographic Society', blurb: 'قناة فيها مقتطفات طبيعة وعلوم وأرشيف ضخم.' },
  { cat: 'video', ar: 'ناس ديلي', en: 'Nas Daily', year: 2016, link: 'https://www.youtube.com/@NasDaily', q: 'Nas Daily', qe: 'Nas Daily', blurb: 'فيديوهات دقيقة واحدة عن ثقافات وحكايات من كل الدنيا.' },

  // ---------- مزيكا ----------
  { cat: 'music', ar: 'ذاكرة وصول عشوائية', en: 'Daft Punk – Random Access Memories', year: 2013, q: 'Random Access Memories', qe: 'Random Access Memories', blurb: 'ألبوم ديسكو إلكتروني كامل، من غير تخطي تراك.' },
  { cat: 'music', ar: 'نوع من الأزرق', en: 'Miles Davis – Kind of Blue', year: 1959, q: 'Kind of Blue', qe: 'Kind of Blue', blurb: 'أشهر ألبوم جاز، مناسب لأي وقت ومزاج.' },
  { cat: 'music', ar: 'الجانب المظلم من القمر', en: 'Pink Floyd – The Dark Side of the Moon', year: 1973, q: 'The Dark Side of the Moon', qe: 'The Dark Side of the Moon', blurb: 'ألبوم كامل تجربة واحدة، اسمعه من أول لآخر.' },
  { cat: 'music', ar: 'بلوند', en: 'Frank Ocean – Blonde', year: 2016, q: 'Blonde (Frank Ocean album)', qe: 'Blonde (Frank Ocean album)', blurb: 'آر أند بي هادي وحزين، بيبان بسيط ومش بسيط.' },
  { cat: 'music', ar: 'مسار إجباري', en: 'Massar Egbari', year: 2005, q: 'مسار إجباري (فرقة)', qe: 'Massar Egbari', blurb: 'فرقة إسكندرانية، روك عربي بكلمات قريبة من الواقع.' },
  { cat: 'music', ar: 'كايروكي', en: 'Cairokee', year: 2003, q: 'كايروكي', qe: 'Cairokee', blurb: 'روك مصري شعبي، ألبوم «نقطة بيضا» نقطة بداية كويسة.' },

  // ---------- كتب ----------
  { cat: 'book', ar: 'العادات الذرية', en: 'Atomic Habits – James Clear', year: 2018, q: 'العادات الذرية', qe: 'Atomic Habits', blurb: 'بناء عادات صغيرة بتفرق، عملي ومفيهوش كلام فلسفة كتير.' },
  { cat: 'book', ar: 'سابيينس', en: 'Sapiens – Yuval Noah Harari', year: 2011, q: 'سابينس', qe: 'Sapiens: A Brief History of Humankind', blurb: 'تاريخ البشرية من الصيد للإنترنت، بيخليك تشوف الدنيا غير.' },
  { cat: 'book', ar: 'الخيميائي', en: 'The Alchemist – Paulo Coelho', year: 1988, q: 'الخيميائي (رواية)', qe: 'The Alchemist (novel)', blurb: 'راعي غنم بيدور على كنز، رواية قصيرة تتقرا في جلسة.' },
  { cat: 'book', ar: '١٩٨٤', en: '1984 – George Orwell', year: 1949, q: '1984 (رواية)', qe: 'Nineteen Eighty-Four', blurb: 'رواية عن السلطة والمراقبة، كل ما الدنيا تتغير تبقى أحدث.' },
  { cat: 'book', ar: 'عمل عميق', en: 'Deep Work – Cal Newport', year: 2016, link: 'https://en.wikipedia.org/wiki/Deep_Work', q: 'العمل العميق', qe: 'Deep Work', blurb: 'إزاي تركز في عالم مليان إشعارات، مفيد لو بتذاكر أو بتشتغل.' },
  { cat: 'book', ar: 'عزازيل', en: 'Azazeel – Youssef Ziedan', year: 2008, q: 'عزازيل (رواية)', qe: 'Azazeel (novel)', blurb: 'رواية مصرية في القرن الخامس، لغة قوية وجدل كبير حولها.' },

  // ---------- ألعاب ----------
  { cat: 'game', ar: 'ويشر ٣', en: 'The Witcher 3: Wild Hunt', year: 2015, q: 'The Witcher 3: Wild Hunt', qe: 'The Witcher 3: Wild Hunt', blurb: 'أحسن لعبة عالم مفتوح في رأي كتير، قصص جانبية أحسن من الرئيسية.' },
  { cat: 'game', ar: 'إلدن رينج', en: 'Elden Ring', year: 2022, q: 'Elden Ring', qe: 'Elden Ring', blurb: 'عالم ضخم وصعب، بس الإحساس لما تكسب يستاهل.' },
  { cat: 'game', ar: 'بالدورز جيت ٣', en: "Baldur's Gate 3", year: 2023, q: "Baldur's Gate 3", qe: "Baldur's Gate 3", blurb: 'لعبة أدوار بتحكم في كل قرار، وممكن تلعبها مع صحابك.' },
  { cat: 'game', ar: 'ريد ديد ريدمبشن ٢', en: 'Red Dead Redemption 2', year: 2018, q: 'Red Dead Redemption 2', qe: 'Red Dead Redemption 2', blurb: 'غرب أمريكي وتفاصيل مجنونة، بطيئة بس بتدخل جوها.' },
  { cat: 'game', ar: 'ستاردو فالي', en: 'Stardew Valley', year: 2016, q: 'Stardew Valley', qe: 'Stardew Valley', blurb: 'مزرعة وهدوء، أحسن لعبة تنسى بيها الدنيا ساعة.' },
  { cat: 'game', ar: 'إت تيكس تو', en: 'It Takes Two', year: 2021, q: 'It Takes Two (video game)', qe: 'It Takes Two (video game)', blurb: 'لعبة لازم تلعبها مع حد تاني، إجبارية coop وممتعة.' },
  // ---------- كوميدي (أولوية الاقتراح اليومي) ----------
  { cat: 'movie', comedy: true, ar: 'فندق بودابست الكبير', en: 'The Grand Budapest Hotel', year: 2014, q: 'فندق بودابست الكبير', qe: 'The Grand Budapest Hotel', blurb: 'كونسيرج ومهاجر شاب في فندق جبلي، كوميديا سوداء بإخراج وسيم visuals.' },
  { cat: 'movie', comedy: true, ar: 'سوبرباد', en: 'Superbad', year: 2007, q: 'سوبرباد', qe: 'Superbad', blurb: 'تلاتة صحاب بيحاولوا يشتروا خمور لحفلة، كوميديا مراهقين كلاسيك.' },
  { cat: 'movie', comedy: true, ar: 'يوم الغرير', en: 'Groundhog Day', year: 1993, q: 'يوم الغرير', qe: 'Groundhog Day', blurb: 'راجل عايش نفس اليوم كل مرة، كوميديا بتبقى فلسفة في النص.' },
  { cat: 'movie', comedy: true, ar: 'عرض ترومان', en: 'The Truman Show', year: 1998, q: 'عرض ترومان', qe: 'The Truman Show', blurb: 'راجل حياته كلها برنامج تلفزيون ومش عارف، ذكي وخفيف.' },
  { cat: 'movie', comedy: true, ar: 'ديدبول', en: 'Deadpool', year: 2016, q: 'ديدبول (فيلم)', qe: 'Deadpool (film)', blurb: 'بطل خارق بيكسر الحيطة الرابعة ويشتّم في كل حاجة، كوميدي وقليل الأدب.' },
  { cat: 'movie', comedy: true, ar: 'الكيت كات', en: 'Kit Kat', year: 1991, q: 'الكيت كات (فيلم)', qe: 'Kit Kat (film)', blurb: 'فيلم مصري عن حارة وشلل، ضحك ووجع في نفس الوقت.' },

  { cat: 'series', comedy: true, ar: 'المكتب', en: 'The Office', year: 2005, q: 'المكتب (مسلسل أمريكي)', qe: 'The Office (American TV series)', blurb: 'مكان شغل ممل ومدير أسوأ، أحسن كوميديا تصويرية اتعملت.' },
  { cat: 'series', comedy: true, ar: 'بروكلين ناين-ناين', en: 'Brooklyn Nine-Nine', year: 2013, q: 'بروكلين ناين-ناين', qe: 'Brooklyn Nine-Nine', blurb: 'قسم شرطة كله شخصيات غريبة، حلقات قصيرة وتضحك من غير تفكير.' },
  { cat: 'series', comedy: true, ar: 'فريندز', en: 'Friends', year: 1994, q: 'فريندز', qe: 'Friends', blurb: 'ستة أصحاب في نيويورك، الكوميديا اللي كل مسلسل بعده اتأثر بيها.' },
  { cat: 'series', comedy: true, ar: 'فليباج', en: 'Fleabag', year: 2016, q: 'فليباج', qe: 'Fleabag', blurb: 'بنت بتحكي للكاميرا عن حياتها الفوضوية، ١٢ حلقة بس ومحفوظة.' },
  { cat: 'series', comedy: true, ar: 'تيد لاسو', en: 'Ted Lasso', year: 2020, q: 'تيد لاسو', qe: 'Ted Lasso', blurb: 'مدرب أمريكي بيدرب فريق إنجليزي وهو مش فاهم كورة، دافي ومضحك.' },

  { cat: 'video', comedy: true, ar: 'كي آند بيل', en: 'Key & Peele', year: 2012, link: 'https://www.youtube.com/@KeyAndPeele', q: 'كي وبيل', qe: 'Key & Peele', blurb: 'سكتشات قصيرة، أحسن حاجة تتفرج عليها في ربع ساعة فاضي.' },
  { cat: 'video', comedy: true, ar: 'دروب أوت', en: 'Dropout', year: 2018, link: 'https://www.youtube.com/@dropout', q: 'دروب أوت', qe: 'Dropout (company)', blurb: 'قناة سكتشات وإمبريف، أذكى كوميديا على يوتيوب دلوقتي.' },
  { cat: 'video', comedy: true, ar: 'ساترداي نايت لايف', en: 'Saturday Night Live', year: 1975, link: 'https://www.youtube.com/@SaturdayNightLive', q: 'ساترداي نايت لايف', qe: 'Saturday Night Live', blurb: 'أرشيف سكتشات ٥٠ سنة، كل حاجة تقريبًا موجودة على القناة.' },

  { cat: 'anime', comedy: true, ar: 'جينتاما', en: 'Gintama', year: 2006, q: 'جينتاما', qe: 'Gintama', blurb: 'ساموراي في طوكيو بعد الغزو، كوميديا عبثية وأحيانًا جد.' },
  { cat: 'anime', comedy: true, ar: 'سباي إكس فاميلي', en: 'Spy x Family', year: 2022, q: 'سباي إكس فاميلي', qe: 'Spy x Family', blurb: 'جاسوس وعيلة مزيفة، كوميديا خفيفة ومناسبة لأي وقت.' },
  { cat: 'anime', comedy: true, ar: 'كاغويا-ساما: الحب حرب', en: 'Kaguya-sama: Love Is War', year: 2019, q: 'كاغويا-ساما', qe: 'Kaguya-sama: Love Is War', blurb: 'اتنين معجبين ببعض ومحدش عايز يعترف، حرب ذكاء كوميدية.' },
];
