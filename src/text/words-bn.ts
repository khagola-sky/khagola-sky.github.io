/**
 * The Bengali of the site. The key is the English as it stands in the code or
 * in index.html. tests/text/words.test.ts fails when one is missing.
 * Written by Claude, and not yet read by a fluent reader: see docs/PLAN.md.
 */
export const WORDS: Readonly<Record<string, string>> = {
  // The screen
  'Khagola: a planetarium of the Surya Siddhanta': 'খগোল: সূর্যসিদ্ধান্তের আকাশ',
  'A planetarium of the Surya Siddhanta: the Sun, Moon, planets, Rahu and Ketu among the stars, with tithi and nakshatra.':
    'সূর্যসিদ্ধান্তের আকাশ: নক্ষত্রের মাঝে সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতু, সঙ্গে তিথি ও নক্ষত্র।',
  'Opening the sky. If nothing appears, this browser may be too old: try updating it.':
    'আকাশ খুলছে। কিছু না দেখা গেলে ব্রাউজারটি হয়তো খুব পুরোনো: আপডেট করে দেখুন।',
  'Khagola, the sky of the Surya Siddhanta': 'সূর্যসিদ্ধান্তের আকাশ',
  'Time is the destroyer of the worlds; another Time has for its nature to bring to pass.':
    'এক কাল লোকসমূহের বিনাশকারী; আর এক কালের স্বভাব ঘটিয়ে তোলা।',
  'Surya Siddhanta i. 10': 'সূর্যসিদ্ধান্ত ১.১০',
  'days since the Kali Yuga began': 'দিন কেটেছে কলিযুগ শুরু হওয়ার পর',
  '{0} days since the Kali Yuga began': 'কলিযুগ শুরু হওয়ার পর {0} দিন',
  'Drag to look around. Tap anything to learn about it.': 'আঙুল টেনে চারদিক দেখুন। যা জানতে চান, তাতে ছুঁয়ে দেখুন।',
  'This browser cannot draw the 3D sky, because WebGL is not available. The positions are below.':
    'এই ব্রাউজারে WebGL নেই, তাই আকাশ আঁকা গেল না। অবস্থানগুলি নীচে দেওয়া হল।',
  'Khagola needs JavaScript to calculate the sky.': 'আকাশ গণনার জন্য খগোলের JavaScript দরকার।',
  'Change place': 'স্থান বদলান',
  Day: 'দিন', Find: 'খুঁজুন', About: 'পরিচয়',
  'It is day here. Daylight is off, so you can see the stars.': 'এখানে এখন দিন। দিনের আলো নেভানো আছে, তাই তারা দেখা যাচ্ছে।',
  OK: 'ঠিক আছে', 'Back to now': 'এখনকার আকাশে ফিরুন', Back: 'আগে', Next: 'পরে', Done: 'শেষ',
  Play: 'চালান', Pause: 'থামান', 'Pick date': 'তারিখ বাছুন', Tonight: 'আজ রাতে', Panjika: 'পঞ্জিকা', 'Birth sky': 'জন্মের আকাশ',
  'Not verified against a printed panjika. Do not use for vrata or parana.': 'ছাপা পঞ্জিকার সঙ্গে মেলানো হয়নি। ব্রত বা পারণের জন্য ব্যবহার করবেন না।',
  'The sky': 'আকাশ',
  'Sky view. Drag, or use the arrow keys, to look around. Tap something to learn what it is. Pinch, scroll, or press plus and minus to zoom.':
    'আকাশের দৃশ্য। চারদিক দেখতে টানুন বা তীর-চাবি ব্যবহার করুন। কোনও কিছু জানতে তাতে ছুঁয়ে দেখুন। বড় বা ছোট করতে দুই আঙুল ব্যবহার করুন, স্ক্রোল করুন, বা যোগ ও বিয়োগ চাবি টিপুন।',
  Daylight: 'দিনের আলো', 'Find a planet': 'গ্রহ খুঁজুন', 'About and settings': 'পরিচয় ও সেটিংস', 'Time and readings': 'সময় ও গণনা', Close: 'বন্ধ করুন',
  'Time. Press Enter to learn about the tithi.': 'সময়। তিথি সম্বন্ধে জানতে এন্টার টিপুন।',
  'Back one day': 'এক দিন পিছনে', 'Forward one day': 'এক দিন সামনে', 'Date and time': 'তারিখ ও সময়', 'More to see': 'আরও দেখুন',
  'until {0}': '{0} পর্যন্ত', '{0} until {1}': '{0} {1} পর্যন্ত', '{0} to {1}': '{0} থেকে {1}', '{0} of {1}': '{1}টির মধ্যে {0}',
  '{0}, {1}': '{0}, {1}', '{0}, {1} ({2})': '{0}, {1} ({2})', '{0}.': '{0}।', '.': '।',
  '{0}, tithi {1}, nakshatra {2}': '{0}, তিথি {1}, নক্ষত্র {2}',

  // Place
  'Your location is not in use': 'আপনার অবস্থান ব্যবহার হচ্ছে না',
  'Reading your location now': 'এখন আপনার অবস্থান পড়া হচ্ছে',
  'Read once at {0}. Not being accessed now': '{0}-এ একবার পড়া হয়েছে। এখন পড়া হচ্ছে না',
  'Choose your place': 'স্থান বাছুন', 'Use my location': 'আমার অবস্থান ব্যবহার করুন', 'Refresh location': 'অবস্থান আবার পড়ুন', 'Forget location': 'অবস্থান ভুলে যান',
  'Before your browser asks': 'ব্রাউজার জিজ্ঞাসা করার আগে',
  'What is read:': 'কী পড়া হয়:',
  'your latitude and longitude, once. They are rounded to 2 decimals, about 1 km, straight away.': 'আপনার অক্ষাংশ ও দ্রাঘিমাংশ, একবার। সঙ্গে সঙ্গে দুই দশমিক ঘরে, অর্থাৎ প্রায় ১ কিমি-তে, পূর্ণ করা হয়।',
  'Why:': 'কেন:', 'to work out your horizon and sunrise.': 'আপনার দিগন্ত ও সূর্যোদয় গণনার জন্য।',
  'Where it goes:': 'কোথায় যায়:', 'nowhere. It stays in this tab, and is gone when you close or reload it.': 'কোথাও না। এই ট্যাবেই থাকে, বন্ধ বা রিলোড করলেই মুছে যায়।',
  'Choose ‘Allow this time’ if your browser offers it.': 'ব্রাউজারে ‘শুধু এইবার’ (Allow this time) থাকলে সেটি বাছুন।',
  Continue: 'এগিয়ে যান', Cancel: 'বাতিল', 'Or pick a place': 'অথবা একটি স্থান বাছুন',
  'Not listed? Type latitude and longitude': 'তালিকায় নেই? অক্ষাংশ ও দ্রাঘিমাংশ লিখুন',
  'Latitude, north is positive': 'অক্ষাংশ, উত্তর হলে ধনাত্মক', 'Longitude, east is positive': 'দ্রাঘিমাংশ, পূর্ব হলে ধনাত্মক', 'Use these coordinates': 'এই স্থানাঙ্ক ব্যবহার করুন',
  'Your browser did not allow the reading. The site works without it: pick a place below.': 'ব্রাউজার অনুমতি দেয়নি। অনুমতি ছাড়াও সাইট চলে: নীচে একটি স্থান বাছুন।',
  'Your device took too long to answer. Try again, or pick a place below.': 'যন্ত্রটি উত্তর দিতে বেশি সময় নিল। আবার চেষ্টা করুন, বা নীচে একটি স্থান বাছুন।',
  'Your device could not find its location. Try again, or pick a place below.': 'যন্ত্রটি নিজের অবস্থান খুঁজে পায়নি। আবার চেষ্টা করুন, বা নীচে একটি স্থান বাছুন।',
  'This browser cannot give a location. Pick a place below.': 'এই ব্রাউজার অবস্থান জানাতে পারে না। নীচে একটি স্থান বাছুন।',
  'Your browser still allows this site to read your location. We are not using it. To remove the permission, open your browser’s site settings for khagola-sky.github.io and reset Location.':
    'আপনার ব্রাউজার এখনও এই সাইটকে অবস্থান পড়ার অনুমতি দিয়ে রেখেছে। আমরা তা ব্যবহার করছি না। অনুমতি তুলে নিতে ব্রাউজারের সাইট সেটিংসে khagola-sky.github.io খুলে অবস্থান (Location) রিসেট করুন।',
  'Latitude must be a number from -90 to 90.': 'অক্ষাংশ -৯০ থেকে ৯০-এর মধ্যে একটি সংখ্যা হতে হবে।',
  'Longitude must be a number from -180 to 180.': 'দ্রাঘিমাংশ -১৮০ থেকে ১৮০-র মধ্যে একটি সংখ্যা হতে হবে।',
  'Typed coordinates': 'লেখা স্থানাঙ্ক', 'Your location': 'আপনার অবস্থান',

  // Panjika
  'Panjika for the day': 'দিনের পঞ্জিকা', 'The day before': 'আগের দিন', 'The day after': 'পরের দিন', Date: 'তারিখ',
  Loading: 'আনা হচ্ছে', Sunrise: 'সূর্যোদয়', Sunset: 'সূর্যাস্ত', Tithi: 'তিথি', Nakshatra: 'নক্ষত্র', Yoga: 'যোগ', Karana: 'করণ', Weekday: 'বার',
  Barbela: 'বারবেলা', Kalbela: 'কালবেলা', Kulikbela: 'কুলিকবেলা', Kalratri: 'কালরাত্রি', Kulikratri: 'কুলিকরাত্রি',
  'Times kept free of good work': 'শুভ কাজে বর্জনীয় সময়',
  'At {0}, from sunrise to the next sunrise. Times are {1}.': 'স্থান {0}। সূর্যোদয় থেকে পরের সূর্যোদয় পর্যন্ত। ঘড়ির সময় {1}।',
  'The Sun does not rise and set at this place on this day, so the parts of the day cannot be worked out.': 'এই স্থানে এই দিনে সূর্যের উদয় ও অস্ত হয় না, তাই দিনের ভাগ গণনা করা যায় না।',
  'What these mean, and where they come from': 'এগুলির মানে কী, কোথা থেকে নেওয়া',
  'Tithi:': 'তিথি:', 'the Moon gains 12° on the Sun.': 'চন্দ্র সূর্যের চেয়ে ১২° এগিয়ে যেতে যে সময় নেয়।',
  'Nakshatra:': 'নক্ষত্র:', 'the part of the Sun’s path, one of 27, that the Moon is in.': 'সূর্যের পথের ২৭ ভাগের যে ভাগে চন্দ্র আছে।',
  'Yoga:': 'যোগ:', 'the longitudes of the Sun and Moon added up, in 27 equal parts. It is not a posture or an exercise.': 'সূর্য ও চন্দ্রের স্ফুট যোগ করে তার ২৭ সমান ভাগ। এর সঙ্গে যোগব্যায়ামের সম্পর্ক নেই।',
  'Karana:': 'করণ:', 'half a tithi.': 'তিথির অর্ধেক।',
  'Barbela and Kalbela:': 'বারবেলা ও কালবেলা:',
  'the day from sunrise to sunset is cut into 8 equal parts. The weekday decides which of them are these.': 'সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত দিনের ৮ সমান ভাগ। কোন ভাগগুলি এই দুই বেলা, তা বার অনুসারে ঠিক হয়।',
  'is the same for the night.': 'একইভাবে রাতের ভাগ।',
  'Kulikbela and Kulikratri:': 'কুলিকবেলা ও কুলিকরাত্রি:', 'the same, with the day or the night cut into 15.': 'একই নিয়ম, তবে দিন বা রাতের ১৫ সমান ভাগ ধরে।',
  'Tithi, nakshatra, yoga and karana are reckoned by the Surya Siddhanta, ii. 64-69. Where that text puts the karana Naga before Chatushpada, panjikas in use have them the other way round.':
    'তিথি, নক্ষত্র, যোগ ও করণ সূর্যসিদ্ধান্ত ২.৬৪-৬৯ অনুসারে গণিত। ওই গ্রন্থে নাগ করণ চতুষ্পাদের আগে; প্রচলিত পঞ্জিকায় উল্টো ক্রম।',
  'Barbela, Kalbela, Kalratri and the Kuliks are not in the Surya Siddhanta. Their rules are from the Jyotistattva of Raghunandana, p. 579-580 of the Smrititattva, volume 1 (ed. Jivananda Vidyasagara, Calcutta, 1895), which calls them unfit for good work.':
    'বারবেলা, কালবেলা, কালরাত্রি ও কুলিক সূর্যসিদ্ধান্তে নেই। নিয়মগুলি রঘুনন্দনের জ্যোতিস্তত্ত্ব থেকে (স্মৃতিতত্ত্ব, প্রথম খণ্ড, জীবানন্দ বিদ্যাসাগর সম্পাদিত, কলিকাতা, ১৮৯৫, পৃ. ৫৭৯-৫৮০)। সেখানে এগুলি শুভ কাজে বর্জনীয় বলা হয়েছে।',
  'Sunrise and sunset are modern, when the upper edge of the Sun meets a flat horizon. A panjika that reckons them in another way will differ by a few minutes.':
    'সূর্যোদয় ও সূর্যাস্ত আধুনিক গণনায়, যখন সূর্যের উপরের প্রান্ত সমতল দিগন্ত ছোঁয়। যে পঞ্জিকা অন্যভাবে গণনা করে, তার সঙ্গে কয়েক মিনিটের তফাত হবে।',
  'Amritayoga and Mahendrayoga are left out, because no book with their rule has been found yet.': 'অমৃতযোগ ও মাহেন্দ্রযোগ দেওয়া হয়নি, কারণ নিয়মটি আছে এমন কোনও গ্রন্থ এখনও পাওয়া যায়নি।',

  // Birth
  'The sky at a birth': 'জন্মের সময়ের আকাশ', 'The sky at this birth': 'এই জন্মের আকাশ',
  'See the sky as it stood when you, or anyone, was born, with its tithi and nakshatra.': 'আপনার বা অন্য কারও জন্মের সময় আকাশ কেমন ছিল দেখুন, সঙ্গে সেই সময়ের তিথি ও নক্ষত্র।',
  'No name is asked. What you type is not saved or sent, and is gone when you close or reload the page.': 'নাম চাওয়া হয় না। যা লেখেন তা কোথাও জমা থাকে না বা পাঠানো হয় না। পাতা বন্ধ বা রিলোড করলেই মুছে যায়।',
  Month: 'মাস', Year: 'বছর', Time: 'সময়', 'By the clock at that place': 'সেই স্থানের ঘড়ি অনুযায়ী', 'I don’t know the time': 'সময় জানি না',
  'That is fine. You will see what changed during that day.': 'অসুবিধা নেই। সেই দিনে কী কী বদলেছিল, তা দেখতে পাবেন।',
  Place: 'স্থান', 'Town or city': 'শহর', 'Time zone': 'সময় অঞ্চল',
  'Before 1948 some places here kept clocks of their own, such as Calcutta time. This page goes by the standard zone, so a time from then can be off by up to about an hour.':
    '১৯৪৮ সালের আগে এ দেশের কিছু জায়গায় নিজস্ব সময় চলত, যেমন কলকাতার সময়। এই পাতা প্রমাণ সময় ধরে, তাই তখনকার সময়ে প্রায় এক ঘণ্টা পর্যন্ত তফাত হতে পারে।',
  'Show this sky': 'এই আকাশ দেখান', Clear: 'মুছুন',
  'No town found. Try a larger town nearby, or type its latitude and longitude below.': 'কোনও শহর পাওয়া গেল না। কাছের বড় শহর লিখে দেখুন, অথবা নীচে অক্ষাংশ ও দ্রাঘিমাংশ লিখুন।',
  'Type the day of the month.': 'মাসের তারিখ লিখুন।', 'Pick the month.': 'মাস বাছুন।', 'Type the year in full, from {0} to {1}.': 'পুরো বছর লিখুন, {0} থেকে {1}।',
  'That month has no such day.': 'ওই মাসে এমন তারিখ নেই।', 'Pick the time, or tick “I don’t know the time”.': 'সময় বাছুন, অথবা “সময় জানি না” ঘরে টিক দিন।',
  'Type the town, then tap it in the list.': 'শহরের নাম লিখে তালিকা থেকে বাছুন।',
  'This browser does not know the time zone of that town. Open the part below and pick a zone.': 'এই ব্রাউজার ওই শহরের সময় অঞ্চল চেনে না। নীচের অংশ খুলে একটি অঞ্চল বাছুন।',
  'Moon’s rashi': 'চন্দ্ররাশি', '{0}, time not known ({1})': '{0}, সময় জানা নেই ({1})',
  'The Bengali date and the weekday are the panjika’s, which begin at sunrise. Tap anything in the sky to see where it stood.': 'বাংলা তারিখ ও বার পঞ্জিকার, যা সূর্যোদয়ে শুরু হয়। আকাশে কোনও কিছু ছুঁলে দেখবেন তখন সেটি কোথায় ছিল।',
  'The sky is shown as at noon. What changed during that day is listed with the time of the change.': 'আকাশ দুপুর ১২টার। সেই দিনে যা বদলেছিল, তা বদলের সময়সহ দেওয়া হল।',
  'Reckoned by the Surya Siddhanta. Another panjika may differ, most of all when the birth is close to a change.': 'সূর্যসিদ্ধান্ত অনুসারে গণিত। অন্য পঞ্জিকায় আলাদা হতে পারে, বিশেষ করে জন্ম যদি বদলের কাছাকাছি সময়ে হয়।',

  // Dates and times
  'Bengali date': 'বাংলা তারিখ', 'English date': 'ইংরেজি তারিখ', 'Shakabda {0}': '{0} শকাব্দ', Calendar: 'কোন তারিখ', 'Pick a date': 'তারিখ বাছুন',
  'English months': 'ইংরেজি মাস', 'Bengali months': 'বাংলা মাস', 'The month before': 'আগের মাস', 'The month after': 'পরের মাস',
  'Small figures: {0} and {1}': 'ছোট অক্ষরে: {0} ও {1}', 'The same as {0}.': 'অর্থাৎ {0}।',
  Clock: 'ঘড়ি', '12-hour clock': '১২ ঘণ্টার ঘড়ি', '24-hour clock': '২৪ ঘণ্টার ঘড়ি', Hour: 'ঘণ্টা', Minute: 'মিনিট', 'am or pm': 'AM বা PM', am: 'AM', pm: 'PM',
  'month: Baisakh': 'বৈশাখ', 'month: Jyaistha': 'জ্যৈষ্ঠ', 'month: Asharh': 'আষাঢ়', 'month: Shraban': 'শ্রাবণ', 'month: Bhadra': 'ভাদ্র', 'month: Ashwin': 'আশ্বিন', 'month: Kartik': 'কার্তিক', 'month: Agrahayan': 'অগ্রহায়ণ', 'month: Poush': 'পৌষ', 'month: Magh': 'মাঘ', 'month: Phalgun': 'ফাল্গুন', 'month: Chaitra': 'চৈত্র',
  'How Bengali dates are counted': 'বাংলা তারিখ কীভাবে গোনা হয়',
  'A Bengali month begins on the morning after the Sun of the Surya Siddhanta enters a new rashi, or a morning later if that happens after midnight. The rule is from Sewell and Dikshit, The Indian Calendar (1896), p. 12. The day runs from sunrise to sunrise, so before sunrise the Bengali date is still that of the day before.':
    'সূর্যসিদ্ধান্তের সূর্য নতুন রাশিতে গেলে তার পরের সকালে বাংলা মাস শুরু হয়; মধ্যরাত্রির পরে গেলে আরও এক দিন পরে। নিয়মটি সিউয়েল ও দীক্ষিতের The Indian Calendar (১৮৯৬), পৃ. ১২ থেকে। দিন চলে সূর্যোদয় থেকে সূর্যোদয়, তাই সূর্যোদয়ের আগে বাংলা তারিখ আগের দিনেরই থাকে।',
  'Bangladesh’s calendar and India’s national calendar count their days in other ways, and can differ from this one.': 'বাংলাদেশের পঞ্জি ও ভারতের জাতীয় পঞ্জি অন্যভাবে দিন গোনে, তাই এর সঙ্গে মিল না-ও হতে পারে।',

  // Cards
  'Surya Siddhanta {0}, tr. Burgess': 'সূর্যসিদ্ধান্ত {0}, বার্জেসের ইংরেজি থেকে বাংলায়',
  'The band across the sky is its path through the year.': 'আকাশজোড়া পটিটি তার সারা বছরের পথ।',
  'It never strays far from the Sun, so look for it just after sunset or before sunrise.': 'সূর্য থেকে কখনও বেশি দূরে যায় না, তাই সূর্যাস্তের ঠিক পরে বা সূর্যোদয়ের আগে খুঁজুন।',
  'The brightest of the planets. It stays near the Sun, as an evening or a morning star.': 'গ্রহদের মধ্যে সবচেয়ে উজ্জ্বল। সূর্যের কাছাকাছি থাকে, সন্ধ্যাতারা বা শুকতারা হয়ে।',
  'The reddish one. It goes round the zodiac in about {0} years.': 'লালচে গ্রহ। প্রায় {0} বছরে রাশিচক্র ঘুরে আসে।',
  'It goes round the zodiac in about {0} years, so it spends about a year in each rashi.': 'প্রায় {0} বছরে রাশিচক্র ঘুরে আসে, তাই এক এক রাশিতে প্রায় এক বছর থাকে।',
  'The slowest of the five planets. It goes round the zodiac in about {0} years.': 'পাঁচ গ্রহের মধ্যে সবচেয়ে ধীর। প্রায় {0} বছরে রাশিচক্র ঘুরে আসে।',
  'Not a body you can see. It is the point where the Moon’s path crosses the Sun’s going north. Eclipses happen when the Sun and Moon are near it or Ketu.':
    'চোখে দেখা যায় এমন বস্তু নয়। চন্দ্রের পথ যে বিন্দুতে সূর্যের পথ পেরিয়ে উত্তরে যায়, সেটিই রাহু। সূর্য ও চন্দ্র রাহু বা কেতুর কাছে এলে গ্রহণ হয়।',
  'Not a body you can see. It is the point opposite Rahu, where the Moon’s path crosses the Sun’s going south. The Surya Siddhanta itself does not use the name Ketu.':
    'চোখে দেখা যায় এমন বস্তু নয়। রাহুর ঠিক উল্টো দিকের বিন্দু, যেখানে চন্দ্রের পথ সূর্যের পথ পেরিয়ে দক্ষিণে যায়। সূর্যসিদ্ধান্তে কেতু নামটি নেই।',
  'Rises at {0}.': 'উদয় {0}।', 'Sets at {0}.': 'অস্ত {0}।', 'Below the horizon now.': 'এখন দিগন্তের নীচে।', 'Almost overhead.': 'প্রায় মাথার উপরে।',
  '{0}° up in the {1}.': '{1} আকাশে {0}° উঁচুতে।', '{0}° up, {1}': '{0}° উপরে, {1}', '{0}° below, {1}': '{0}° নীচে, {1}',
  'In {0} nakshatra.': '{0} নক্ষত্রে।', 'In {0} nakshatra, moving backward against the stars (vakra).': '{0} নক্ষত্রে, তারাদের সাপেক্ষে পিছনে চলছে (বক্রী)।',
  '{0}% lit, in the tithi {1}. It crosses one nakshatra in about a day.': '{0}% আলোকিত, তিথি {1}। প্রায় এক দিনে এক নক্ষত্র পেরোয়।',
  'Node of the Moon': 'চন্দ্রের পাত', 'Pole star': 'ধ্রুবতারা', Star: 'তারা', 'Junction star of the nakshatra': 'নক্ষত্রের যোগতারা',
  'The Surya Siddhanta ({0}) places it at {1}, on the Sun’s path itself.': 'সূর্যসিদ্ধান্ত ({0}) এটিকে {1}-এ রেখেছে, ঠিক সূর্যের পথের উপরে।',
  'The Surya Siddhanta ({0}) places it at {1}, {2} north of the Sun’s path.': 'সূর্যসিদ্ধান্ত ({0}) এটিকে {1}-এ রেখেছে, সূর্যের পথের {2} উত্তরে।',
  'The Surya Siddhanta ({0}) places it at {1}, {2} south of the Sun’s path.': 'সূর্যসিদ্ধান্ত ({0}) এটিকে {1}-এ রেখেছে, সূর্যের পথের {2} দক্ষিণে।',
  'The whole sky turns about this point. The site puts it exactly at the pole, as the verse has it.': 'গোটা আকাশ এই বিন্দুকে ঘিরে ঘোরে। শ্লোক অনুসারে সাইটে এটি ঠিক মেরুতে রাখা হয়েছে।',
  'A 28th nakshatra, outside the 27 equal parts.': 'অষ্টাবিংশ নক্ষত্র, ২৭ সমান ভাগের বাইরে।',
  'Nakshatra {0} of 27': '২৭ নক্ষত্রের {0} নম্বর', 'From {0} to {1} on the Sun’s path.': 'সূর্যের পথে {0} থেকে {1}।',
  'In it now: {0}.': 'এখন এতে আছে: {0}।', 'None of the nine grahas is in it now.': 'নবগ্রহের কেউ এখন এতে নেই।',
  Deity: 'দেবতা', Symbol: 'প্রতীক', Name: 'নামের অর্থ', Group: 'বর্গ',
  '{0} h {1} min': '{0} ঘণ্টা {1} মিনিট', From: 'শুরু', To: 'শেষ', Length: 'স্থায়িত্ব', 'Table of positions': 'অবস্থানের সারণি',
  'It ends at full moon.': 'এর শেষে পূর্ণচন্দ্র।', 'It ends at new moon.': 'এর শেষে চন্দ্র-সূর্যের মিলন।',
  'Shukla is the bright half of the month, while the Moon grows.': 'শুক্লপক্ষ মাসের আলোর অর্ধ, যখন চাঁদ বাড়ে।',
  'Krishna is the dark half of the month, while the Moon shrinks.': 'কৃষ্ণপক্ষ মাসের অন্ধকার অর্ধ, যখন চাঁদ কমে।',
  'Tithi {0} of the 30 in a lunar month. During it the Moon goes from {1}° to {2}° ahead of the Sun.': 'চান্দ্রমাসের ৩০ তিথির {0} নম্বর। এই সময়ে চন্দ্র সূর্যের {1}° থেকে {2}° আগে যায়।',
  'A tithi is the time the Moon takes to gain 12° on the Sun. The two do not move at a steady speed, so some tithis are longer than others, and one can begin at any hour.':
    'চন্দ্র সূর্যের চেয়ে ১২° এগোতে যে সময় নেয়, তা-ই এক তিথি। দুইয়ের গতি সব সময় সমান নয়, তাই কোনও তিথি বড়, কোনওটি ছোট, আর তিথি যে-কোনও সময়ে শুরু হতে পারে।',
  'Nakshatra {0} of 27. During it the Moon goes from {1} to {2} along the sidereal zodiac.': '২৭ নক্ষত্রের {0} নম্বর। এই সময়ে চন্দ্র নিরয়ণ রাশিচক্রে {1} থেকে {2} যায়।',
  'The nakshatras are 27 equal parts of the Sun’s path, 13°20′ each. The strip shows which one the Moon is in. It crosses one in about a day.':
    'সূর্যের পথের ২৭ সমান ভাগই ২৭ নক্ষত্র, প্রতিটি ১৩°২০′। চন্দ্র কোন নক্ষত্রে আছে, সময়ের ফিতেয় তা দেখা যায়। প্রায় এক দিনে সে একটি পেরোয়।',

  // Table
  'None near this time': 'এই সময়ের কাছে নেই', '{0}, {1} {2}, from {3}': '{0}, {1} {2}, স্থান {3}', 'In the sky': 'আকাশে', Sidereal: 'নিরয়ণ স্ফুট', '{0}, ends {1}': '{0}, শেষ {1}',
  'Sunrise (modern)': 'সূর্যোদয় (আধুনিক)', 'Tithi at that sunrise': 'সেই সূর্যোদয়ে তিথি', 'Sunset (modern)': 'সূর্যাস্ত (আধুনিক)', Ayanamsha: 'অয়নাংশ',
  '{0}, by the Surya Siddhanta': '{0}, সূর্যসিদ্ধান্ত অনুসারে', 'Numbers in use': 'যে সংখ্যা ব্যবহৃত হচ্ছে',
  'Bija from Burgess (1860), after Bentley': 'বীজসহ, বার্জেস (১৮৬০), বেন্টলি অনুসারে', 'Plain Surya Siddhanta (no bija)': 'মূল সূর্যসিদ্ধান্ত (বীজ ছাড়া)',

  // Verses, put into Bengali from Burgess's English
  'One which moves swiftly passes through them in a short time…': 'যে দ্রুত চলে, সে অল্প সময়ে সেগুলি পেরোয়…',
  '…one which moves slowly, in a long time.': '…যে ধীরে চলে, সে দীর্ঘ সময়ে।',
  'From the number of their revolutions is derived their daily motion…': 'তাদের ভগণের সংখ্যা থেকেই দৈনিক গতি পাওয়া যায়…',
  'Forms of Time, of invisible shape, stationed in the zodiac (bhagana), called the conjunction (sighrocca), apsis (mandocca), and node (pata), are causes of the motion of the planets.':
    'কালের অদৃশ্য মূর্তি, ভগণে (রাশিচক্রে) অবস্থিত শীঘ্রোচ্চ, মন্দোচ্চ ও পাত গ্রহদের গতির কারণ।',
  '…being drawn away forward and backward, they proceed by a varying motion.': '…সামনে ও পিছনে আকৃষ্ট হয়ে তারা অসমান গতিতে চলে।',
  'The motion of the planets is of eight kinds: retrograde (vakra), somewhat retrograde (anuvakra), transverse (kutila), slow (manda), very slow (mandatara), even (sama); also, very swift (sighratara), and swift (sighra).':
    'গ্রহদের গতি আট রকম: বক্র, অনুবক্র, কুটিল, মন্দ, মন্দতর, সম; আর শীঘ্রতর ও শীঘ্র।',
  'In like manner, also, the node, Rahu, by its proper force, causes the deviation in latitude (vikshepa) of the moon and the other planets, northward and southward, from their point of declination (apakrama).':
    'একইভাবে পাত রাহুও নিজের বলে চন্দ্র ও অন্য গ্রহদের অপক্রম থেকে উত্তরে ও দক্ষিণে বিক্ষেপ ঘটায়।',
  'By their movement, the revolution is accounted complete at the end of the asterism Revati.': 'তাদের চলায় রেবতী নক্ষত্রের শেষে এক ভগণ পূর্ণ ধরা হয়।',
  'In both directions from Meru are two pole-stars (dhruvatara), fixed in the midst of the sky…': 'মেরুর দুই দিকে আকাশের মাঝখানে স্থির দুই ধ্রুবতারা…',

  // About
  'About this sky': 'এই আকাশের পরিচয়',
  'The Sun, Moon, planets, Rahu and Ketu are placed by the Surya Siddhanta, a classical Sanskrit work of astronomy, as translated by Ebenezer Burgess in 1860.':
    'সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতুর স্থান সূর্যসিদ্ধান্ত অনুসারে। এটি সংস্কৃতের একটি প্রাচীন জ্যোতির্বিদ্যার গ্রন্থ। ১৮৬০ সালের এবেনেজার বার্জেসের ইংরেজি অনুবাদ ব্যবহার করা হয়েছে।',
  'Bija is a later correction to the numbers in the text. In this set it changes the Moon’s apogee, which moves tithi times by up to about 20 minutes, and the motions of Mercury, Venus, Jupiter, Saturn, Rahu and Ketu. Which bija Bengal’s panjikas use has not been confirmed. Both sets include bhujantara, a correction for the Sun’s uneven motion, as verse ii. 46 directs.':
    'বীজ হল মূল গ্রন্থের সংখ্যায় পরবর্তী কালের সংশোধন। এখানে তা চন্দ্রের মন্দোচ্চ বদলায়, তাতে তিথির সময় প্রায় ২০ মিনিট পর্যন্ত সরে। বুধ, শুক্র, বৃহস্পতি, শনি, রাহু ও কেতুর গতিও বদলায়। বাংলার পঞ্জিকায় কোন বীজ চলে, তা নিশ্চিত করা যায়নি। দুই ক্ষেত্রেই ২.৪৬ শ্লোক অনুসারে ভুজান্তর, অর্থাৎ সূর্যের অসমান গতির সংশোধন, ধরা আছে।',
  'What you are seeing': 'কী দেখছেন',
  'Drag to look around, pinch to zoom, and tap anything to learn what it is. Tap an empty part of the sky to clear the screen, and again to bring the controls back.':
    'টেনে চারদিক দেখুন, দুই আঙুলে বড়-ছোট করুন, আর যা জানতে চান তাতে ছুঁয়ে দেখুন। আকাশের ফাঁকা জায়গায় ছুঁলে পর্দা খালি হয়, আবার ছুঁলে সব ফিরে আসে।',
  'The stars with names are those the Surya Siddhanta places itself': 'নাম লেখা তারাগুলির স্থান সূর্যসিদ্ধান্তই দিয়েছে',
  ', in its eighth chapter: the junction star of each nakshatra, Abhijit, and seven more such as Agastya. A thread joins each to its place on the Sun’s path. Dhruva stands at the pole. They stay, translucent, by day.':
    ', তার অষ্টম অধ্যায়ে: প্রতি নক্ষত্রের যোগতারা, অভিজিৎ, আর অগস্ত্যের মতো আরও সাতটি। সূর্যের পথে নিজের স্থানের সঙ্গে প্রতিটি একটি সুতোয় বাঁধা। ধ্রুব আছে মেরুতে। দিনেও এগুলি আবছা দেখা যায়।',
  'The faint stars and the Milky Way behind them are only a background. They come from a modern catalogue, have no names here, and show at night.':
    'পিছনের আবছা তারা ও ছায়াপথ কেবল পটভূমি। এগুলি আধুনিক তালিকা থেকে নেওয়া, নাম দেওয়া নেই, আর রাতেই দেখা যায়।',
  'lists the day’s tithi, nakshatra, yoga and karana, with Barbela, Kalbela and the like.': 'বোতামে দিনের তিথি, নক্ষত্র, যোগ, করণ, আর বারবেলা, কালবেলা ইত্যাদি আছে।',
  'turns the sky to any date, time and town.': 'বোতামে যে-কোনও তারিখ, সময় ও শহরের আকাশ দেখা যায়।',
  'takes you round the Moon, planets and stars that are up after dark.': 'বোতাম অন্ধকার নামার পর আকাশে থাকা চন্দ্র, গ্রহ ও তারা একে একে দেখায়।',
  'Tap the time to open the time strip. It shows the tithis, with the Moon’s nakshatras below them.': 'সময়ের উপর ছুঁলে সময়ের ফিতে খোলে। তাতে তিথি, আর তার নীচে চন্দ্রের নক্ষত্র দেখা যায়।',
  'As in a planetarium, the sky is dark even by day. The sun button at the top switches daylight on.': 'তারামণ্ডলের মতো এখানে দিনেও আকাশ অন্ধকার। উপরের সূর্য-চিহ্নের বোতামে দিনের আলো জ্বলে।',
  'The band across the sky is the path of the Sun, divided into the 27 nakshatras. The Moon’s own is brighter.': 'আকাশজোড়া পটিটি সূর্যের পথ, ২৭ নক্ষত্রে ভাগ করা। চন্দ্র যে নক্ষত্রে আছে, সেটি বেশি উজ্জ্বল।',
  'The broken line beside it runs from the Sun to the Moon. Each piece is one tithi, 12° long, and the red piece is the tithi now running.':
    'পাশের ভাঙা রেখাটি সূর্য থেকে চন্দ্র পর্যন্ত। প্রতিটি টুকরো এক তিথি, ১২° লম্বা। লাল টুকরোটি চলতি তিথি।',
  'The ground is see-through, so you can find what has set.': 'মাটি স্বচ্ছ, তাই যা অস্ত গেছে তাও খুঁজে পাওয়া যায়।',
  'How far to trust it': 'কতটা ভরসা করবেন',
  'The nine grahas and the named stars stand where the Surya Siddhanta puts them, so they are not exactly where you will see them. In the 2020s the Sun is up to about 2° off, Jupiter 1°, the Moon and Saturn 5°, Mercury 6°, Mars 7° and Venus 13°. The turning of the sky, the horizon, and sunrise in the table are modern.':
    'নবগ্রহ ও নাম লেখা তারা আছে সূর্যসিদ্ধান্তের দেওয়া স্থানে, তাই চোখে দেখা জায়গার সঙ্গে ঠিক মিলবে না। ২০২০-র দশকে সূর্যের তফাত প্রায় ২° পর্যন্ত, বৃহস্পতির ১°, চন্দ্র ও শনির ৫°, বুধের ৬°, মঙ্গলের ৭° আর শুক্রের ১৩°। আকাশের ঘোরা, দিগন্ত ও সারণির সূর্যোদয় আধুনিক গণনায়।',
  'The Sun, Moon and planets are drawn far larger than life. Rahu and Ketu are points, drawn as rings.': 'সূর্য, চন্দ্র ও গ্রহ আসলের চেয়ে অনেক বড় করে আঁকা। রাহু ও কেতু বিন্দু মাত্র, বলয় দিয়ে দেখানো।',
  'Rising and setting times leave out the bending of light by the air, which shifts them by a few minutes.': 'কার্ডের উদয় ও অস্তের সময়ে বাতাসে আলোর বেঁকে যাওয়া ধরা নেই। তাতে কয়েক মিনিটের তফাত হয়।',
  'The deities and symbols of the nakshatras are from Burgess’s notes, and those of the tithis from the Brihat Samhita. Each panel names its page. Other books can differ.':
    'নক্ষত্রের দেবতা ও প্রতীক বার্জেসের টীকা থেকে, তিথির দেবতা বৃহৎসংহিতা থেকে। প্রতিটির পৃষ্ঠা সঙ্গে দেওয়া আছে। অন্য গ্রন্থে আলাদা হতে পারে।',
  'Barbela, Kalbela and the like are from Raghunandana’s Jyotistattva. The Panjika panel names the page.': 'বারবেলা, কালবেলা ইত্যাদি রঘুনন্দনের জ্যোতিস্তত্ত্ব থেকে। পঞ্জিকা অংশে পৃষ্ঠা দেওয়া আছে।',
  'The verses are from Burgess’s translation. The days of the Kali Yuga are counted from midnight at Ujjain.': 'শ্লোকগুলি বার্জেসের ইংরেজি অনুবাদ থেকে এই সাইটের জন্য বাংলায় করা, মূল সংস্কৃত থেকে নয়। কলিযুগের দিন উজ্জয়িনীর মধ্যরাত্রি থেকে গোনা।',
  Privacy: 'গোপনীয়তা',
  'This site uses no analytics, trackers or accounts, and sends nothing you enter anywhere. A birth date, time and place stay in this tab and go when you leave the page. Your location is read only when you ask, is kept only in this tab, and is dropped when you leave the page. GitHub hosts the site, so GitHub can see visitors’ IP addresses.':
    'এই সাইটে কোনও নজরদারি, ট্র্যাকার বা অ্যাকাউন্ট নেই, আর আপনি যা লেখেন তা কোথাও পাঠানো হয় না। জন্মের তারিখ, সময় ও স্থান শুধু এই ট্যাবে থাকে, পাতা ছাড়লেই মুছে যায়। আপনি চাইলে তবেই অবস্থান পড়া হয়, তা-ও শুধু এই ট্যাবে থাকে ও পাতা ছাড়লে মুছে যায়। সাইটটি GitHub-এ রাখা, তাই দর্শকের IP ঠিকানা GitHub দেখতে পায়।',
  Sources: 'উৎস',
  'Every number and its verse is listed in the': 'প্রতিটি সংখ্যা ও তার শ্লোক আছে', sources: 'উৎসের তালিকায়', '. The': '।',
  'comparison with published tithi times': 'প্রকাশিত তিথির সময়ের সঙ্গে তুলনা',
  'shows how close the results come. Stars, fonts, city coordinates and software are credited in the': 'থেকে বোঝা যায় ফল কতটা কাছাকাছি। তারা, ফন্ট, শহরের স্থানাঙ্ক ও সফটওয়্যারের ঋণস্বীকার আছে', licences: 'লাইসেন্সের পাতায়',

  // Bodies and directions
  Sun: 'সূর্য', Moon: 'চন্দ্র', Mars: 'মঙ্গল', Mercury: 'বুধ', Jupiter: 'বৃহস্পতি', Venus: 'শুক্র', Saturn: 'শনি', Rahu: 'রাহু', Ketu: 'কেতু',
  Surya: 'সূর্য', Chandra: 'চন্দ্র', Mangala: 'মঙ্গল', Budha: 'বুধ', Brihaspati: 'বৃহস্পতি', Shukra: 'শুক্র', Shani: 'শনি',
  N: 'উ', NE: 'উ-পূ', E: 'পূ', SE: 'দ-পূ', S: 'দ', SW: 'দ-প', W: 'প', NW: 'উ-প',
  north: 'উত্তর', 'north-east': 'উত্তর-পূর্ব', east: 'পূর্ব', 'south-east': 'দক্ষিণ-পূর্ব', south: 'দক্ষিণ', 'south-west': 'দক্ষিণ-পশ্চিম', west: 'পশ্চিম', 'north-west': 'উত্তর-পশ্চিম',

  // Tithis, nakshatras, yogas, karanas, rashis and stars
  'tithi: Shukla': 'শুক্লা', 'tithi: Krishna': 'কৃষ্ণা', 'tithi: Purnima': 'পূর্ণিমা', 'tithi: Amavasya': 'অমাবস্যা',
  'tithi: Pratipada': 'প্রতিপদ', 'tithi: Dvitiya': 'দ্বিতীয়া', 'tithi: Tritiya': 'তৃতীয়া', 'tithi: Chaturthi': 'চতুর্থী', 'tithi: Panchami': 'পঞ্চমী', 'tithi: Shashthi': 'ষষ্ঠী', 'tithi: Saptami': 'সপ্তমী',
  'tithi: Ashtami': 'অষ্টমী', 'tithi: Navami': 'নবমী', 'tithi: Dashami': 'দশমী', 'tithi: Ekadashi': 'একাদশী', 'tithi: Dvadashi': 'দ্বাদশী', 'tithi: Trayodashi': 'ত্রয়োদশী', 'tithi: Chaturdashi': 'চতুর্দশী',
  Ashvini: 'অশ্বিনী', Bharani: 'ভরণী', Krittika: 'কৃত্তিকা', Rohini: 'রোহিণী', Mrigashira: 'মৃগশিরা', Ardra: 'আর্দ্রা', Punarvasu: 'পুনর্বসু', Pushya: 'পুষ্যা', Ashlesha: 'অশ্লেষা', Magha: 'মঘা',
  'Purva Phalguni': 'পূর্বফাল্গুনী', 'Uttara Phalguni': 'উত্তরফাল্গুনী', Hasta: 'হস্তা', Chitra: 'চিত্রা', Svati: 'স্বাতী', Vishakha: 'বিশাখা', Anuradha: 'অনুরাধা', Jyeshtha: 'জ্যেষ্ঠা', Mula: 'মূলা',
  'Purva Ashadha': 'পূর্বাষাঢ়া', 'Uttara Ashadha': 'উত্তরাষাঢ়া', Shravana: 'শ্রবণা', Dhanishta: 'ধনিষ্ঠা', Shatabhisha: 'শতভিষা', 'Purva Bhadrapada': 'পূর্বভাদ্রপদ', 'Uttara Bhadrapada': 'উত্তরভাদ্রপদ', Revati: 'রেবতী',
  'yoga: Vishkambha': 'বিষ্কুম্ভ', 'yoga: Priti': 'প্রীতি', 'yoga: Ayushman': 'আয়ুষ্মান', 'yoga: Saubhagya': 'সৌভাগ্য', 'yoga: Shobhana': 'শোভন', 'yoga: Atiganda': 'অতিগণ্ড', 'yoga: Sukarma': 'সুকর্মা', 'yoga: Dhriti': 'ধৃতি', 'yoga: Shula': 'শূল',
  'yoga: Ganda': 'গণ্ড', 'yoga: Vriddhi': 'বৃদ্ধি', 'yoga: Dhruva': 'ধ্রুব', 'yoga: Vyaghata': 'ব্যাঘাত', 'yoga: Harshana': 'হর্ষণ', 'yoga: Vajra': 'বজ্র', 'yoga: Siddhi': 'সিদ্ধি', 'yoga: Vyatipata': 'ব্যতীপাত', 'yoga: Variyan': 'বরীয়ান',
  'yoga: Parigha': 'পরিঘ', 'yoga: Shiva': 'শিব', 'yoga: Siddha': 'সিদ্ধ', 'yoga: Sadhya': 'সাধ্য', 'yoga: Shubha': 'শুভ', 'yoga: Shukla': 'শুক্ল', 'yoga: Brahma': 'ব্রহ্ম', 'yoga: Indra': 'ইন্দ্র', 'yoga: Vaidhriti': 'বৈধৃতি',
  Bava: 'বব', Balava: 'বালব', Kaulava: 'কৌলব', Taitila: 'তৈতিল', Gara: 'গর', Vanija: 'বণিজ', Vishti: 'বিষ্টি', Kinstughna: 'কিন্তুঘ্ন', Shakuni: 'শকুনি', Naga: 'নাগ', Chatushpada: 'চতুষ্পাদ',
  Mesha: 'মেষ', Vrisha: 'বৃষ', Mithuna: 'মিথুন', Karkata: 'কর্কট', Simha: 'সিংহ', Kanya: 'কন্যা', Tula: 'তুলা', Vrishchika: 'বৃশ্চিক', Dhanu: 'ধনু', Makara: 'মকর', Kumbha: 'কুম্ভ', Mina: 'মীন',
  Abhijit: 'অভিজিৎ', Agastya: 'অগস্ত্য', Mrigavyadha: 'মৃগব্যাধ', Agni: 'অগ্নি', Brahmahridaya: 'ব্রহ্মহৃদয়', Prajapati: 'প্রজাপতি', Apamvatsa: 'অপাংবৎস', Apas: 'আপঃ', Dhruva: 'ধ্রুব',

  // What old books say of them
  'From Burgess’s notes (1860), p. {0}, not from the verses.': 'বার্জেসের টীকা (১৮৬০) থেকে, পৃ. {0}; শ্লোক থেকে নয়।',
  'The name is from Monier-Williams’s dictionary (1899), p. 718. The rest is from Burgess’s notes (1860), p. 333-334.': 'নামের অর্থ মনিয়ের-উইলিয়ামসের অভিধান (১৮৯৯) থেকে, পৃ. ৭১৮। বাকি বার্জেসের টীকা (১৮৬০) থেকে, পৃ. ৩৩৩-৩৩৪।',
  'The deity is from the Taittiriya Sanhita iv. 4. 10, tr. Keith (1914), p. 349. The rest is from Burgess’s notes (1860), p. 335.': 'দেবতা তৈত্তিরীয় সংহিতা ৪.৪.১০ থেকে, কীথের অনুবাদ (১৯১৪), পৃ. ৩৪৯। বাকি বার্জেসের টীকা (১৮৬০) থেকে, পৃ. ৩৩৫।',
  'Bhattotpala’s commentary says the dark half has the same lords (ed. Dvivedi, 1897, p. 1163).': 'ভট্টোৎপলের টীকা অনুসারে কৃষ্ণপক্ষেও একই অধিপতি (দ্বিবেদী সম্পাদিত, ১৮৯৭, পৃ. ১১৬৩)।',
  'From the Brihat Samhita of Varahamihira, ch. 99, v. 1-2, tr. Chidambaram Iyer (1885), p. 232.': 'বরাহমিহিরের বৃহৎসংহিতা থেকে, অধ্যায় ৯৯, শ্লোক ১-২, চিদম্বরম আইয়ারের অনুবাদ (১৮৮৫), পৃ. ২৩২।',
  'The word means “reddish, red”. The books read do not say why these stars have it': 'শব্দটির অর্থ “লালচে, লাল”। এই তারার এমন নাম কেন, দেখা বইগুলিতে তা নেই',
  'The Ashvins': 'অশ্বিনীকুমারদ্বয়', 'A horse’s head': 'ঘোড়ার মাথা', '“The two horsemen”': '“দুই অশ্বারোহী”',
  'Yama, ruler of the world of departed spirits': 'যম, প্রেতলোকের অধিপতি', 'The yoni': 'যোনি', 'From bhar, “carry”. An older form means “bearer away”': '“ভৃ” ধাতু থেকে, অর্থ “বহন করা”। পুরোনো রূপটির অর্থ “যে বয়ে নিয়ে যায়”',
  'Agni, god of fire': 'অগ্নি', 'A razor, or a flame': 'ক্ষুর, বা শিখা', 'Doubtful. Perhaps from kart, “cut”': 'অনিশ্চিত। হয়তো “কৃৎ” ধাতু থেকে, অর্থ “কাটা”',
  'Prajapati, lord of created beings': 'প্রজাপতি, সৃষ্ট জীবের প্রভু', 'A wagon, or a temple': 'শকট, বা মন্দির', '“Ruddy”, from the colour of its chief star': '“লালচে”, প্রধান তারাটির রং থেকে',
  'Soma, the Moon': 'সোম, অর্থাৎ চন্দ্র', 'An antelope’s head': 'হরিণের মাথা', '“Antelope’s head”': '“হরিণের মাথা”',
  'Rudra, the storm-god': 'রুদ্র, ঝড়ের দেবতা', 'A gem': 'মণি', '“Moist”': '“ভেজা”',
  'Aditi, mother of the Adityas': 'অদিতি, আদিত্যদের মা', 'A house': 'ঘর', 'From punar, “again”, and vasu, “good, brilliant”': '“পুনঃ” অর্থ “আবার”, আর “বসু” অর্থ “ভালো, উজ্জ্বল”',
  'Brihaspati, priest and teacher of the gods': 'বৃহস্পতি, দেবতাদের পুরোহিত ও গুরু', 'A crescent, or an arrow': 'বাঁকা চাঁদ, বা বাণ', 'From push, “nourish, thrive”': '“পুষ্” ধাতু থেকে, অর্থ “পুষ্ট করা, বেড়ে ওঠা”',
  'The serpents (sarpas)': 'সর্পগণ', 'A wheel': 'চাকা', '“Entwiner, embracer”': '“যে জড়িয়ে ধরে”',
  'The Fathers (pitris)': 'পিতৃগণ', '“Mighty”': '“শক্তিমান”', 'Bhaga, one of the Adityas': 'ভগ, আদিত্যদের একজন', 'A couch or bed': 'শয্যা', 'Aryaman, one of the Adityas': 'অর্যমা, আদিত্যদের একজন',
  'Savitar, the Sun': 'সবিতা, অর্থাৎ সূর্য', 'A hand': 'হাত', '“Hand”': '“হাত”', 'Tvashtar, the shaper': 'ত্বষ্টা, রূপকার', 'A pearl, or a lamp': 'মুক্তা, বা প্রদীপ', '“Brilliant”': '“উজ্জ্বল”',
  Vayu: 'বায়ু', 'A coral bead, gem or pearl': 'প্রবাল, মণি বা মুক্তা', 'Said to mean “sword”': 'অর্থ নাকি “তরবারি”', 'Indra and Agni': 'ইন্দ্র ও অগ্নি', 'A decorated gateway (torana)': 'সাজানো তোরণ', '“Having spreading branches”': '“ছড়ানো শাখাযুক্ত”',
  'Mitra, one of the Adityas': 'মিত্র, আদিত্যদের একজন', 'A row, perhaps of oblations': 'সারি, হয়তো বলির', '“Success”': '“সাফল্য”', 'Indra, god of the clear sky': 'ইন্দ্র, নির্মল আকাশের দেবতা', 'A ring, or an ear-ring': 'বলয়, বা কুণ্ডল', '“Oldest”': '“সবচেয়ে বড়”',
  'Nirriti, “calamity”': 'নির্ঋতি, “বিপদ”', 'A lion’s tail': 'সিংহের লেজ', '“Root”': '“মূল”', 'The waters (apas)': 'জল (অপ্)', 'A bed or couch, or an elephant’s tusk': 'শয্যা, বা হাতির দাঁত', '“Former”, and “unsubdued”': '“পূর্ব” ও “অপরাজিত”',
  'The collective gods (vishve devas)': 'বিশ্বদেবগণ', '“Latter”, and “unsubdued”': '“উত্তর” ও “অপরাজিত”', Vishnu: 'বিষ্ণু', 'Three footsteps, for the three steps of Vishnu': 'তিন পদচিহ্ন, বিষ্ণুর তিন পদক্ষেপ', '“Hearing, ear”': '“শোনা, কান”',
  'The Vasus': 'বসুগণ', 'A drum': 'মৃদঙ্গ', 'From dhanin, “wealthy”': '“ধনিন্” থেকে, অর্থ “ধনী”', 'Varuna, god of the waters': 'বরুণ, জলের দেবতা', 'A circle': 'বৃত্ত', '“Having a hundred physicians”': '“যার শত ভিষক (চিকিৎসক) আছে”',
  'Aja Ekapat, the “one-footed goat”': 'অজ একপাদ, “একপেয়ে ছাগ”', 'A couch or bed, or a two-faced figure': 'শয্যা, বা দুই মুখের মূর্তি', '“Former”, with bhadra, “beautiful, happy”, and pada, “foot”': '“পূর্ব”, সঙ্গে “ভদ্র” অর্থাৎ “সুন্দর, সুখী”, আর “পদ” অর্থাৎ “পা”',
  'Ahi Budhnya, the “bottom-snake”': 'অহির্বুধ্ন্য, “তলদেশের সাপ”', 'Twins or a two-faced figure, or a couch or bed': 'যমজ বা দুই মুখের মূর্তি, বা শয্যা', '“Latter”, with bhadra, “beautiful, happy”, and pada, “foot”': '“উত্তর”, সঙ্গে “ভদ্র” অর্থাৎ “সুন্দর, সুখী”, আর “পদ” অর্থাৎ “পা”',
  'Pushan, the prosperer': 'পূষা, সমৃদ্ধিদাতা', '“Wealthy, abundant”': '“ধনী, প্রচুর”', Brahma: 'ব্রহ্মা', 'A triangle': 'ত্রিভুজ', '“Conquering”': '“বিজয়ী”',
  Vidhata: 'বিধাতা', Hari: 'হরি', Yama: 'যম', 'The Moon': 'চন্দ্র', Subrahmanya: 'সুব্রহ্মণ্য (কার্তিকেয়)', Indra: 'ইন্দ্র', Dharma: 'ধর্ম', Shiva: 'শিব', Savitar: 'সবিতা', Manmatha: 'মন্মথ', Kali: 'কলি', 'The Vishvedevas': 'বিশ্বদেবগণ', 'The Pitris': 'পিতৃগণ',
  Nanda: 'নন্দা', Bhadra: 'ভদ্রা', Vijaya: 'বিজয়া', Rikta: 'রিক্তা', Purna: 'পূর্ণা',

  // Dates
  Sunday: 'রবিবার', Monday: 'সোমবার', Tuesday: 'মঙ্গলবার', Wednesday: 'বুধবার', Thursday: 'বৃহস্পতিবার', Friday: 'শুক্রবার', Saturday: 'শনিবার',
  'date: Sun': 'রবি', 'date: Mon': 'সোম', 'date: Tue': 'মঙ্গল', 'date: Wed': 'বুধ', 'date: Thu': 'বৃহঃ', 'date: Fri': 'শুক্র', 'date: Sat': 'শনি',
  'date: Jan': 'জানু', 'date: Feb': 'ফেব্রু', 'date: Mar': 'মার্চ', 'date: Apr': 'এপ্রিল', 'date: May': 'মে', 'date: Jun': 'জুন', 'date: Jul': 'জুলাই', 'date: Aug': 'আগস্ট', 'date: Sep': 'সেপ্টে', 'date: Sept': 'সেপ্টে', 'date: Oct': 'অক্টো', 'date: Nov': 'নভে', 'date: Dec': 'ডিসে',
  January: 'জানুয়ারি', February: 'ফেব্রুয়ারি', March: 'মার্চ', April: 'এপ্রিল', May: 'মে', June: 'জুন', July: 'জুলাই', August: 'আগস্ট', September: 'সেপ্টেম্বর', October: 'অক্টোবর', November: 'নভেম্বর', December: 'ডিসেম্বর',

  // Places
  Kanchrapara: 'কাঁচরাপাড়া', Bengaluru: 'বেঙ্গালুরু', Bhubaneswar: 'ভুবনেশ্বর', Chennai: 'চেন্নাই', Delhi: 'দিল্লি', Dhaka: 'ঢাকা', Dubai: 'দুবাই', Guwahati: 'গুয়াহাটি', Hyderabad: 'হায়দ্রাবাদ', Kathmandu: 'কাঠমান্ডু', Kolkata: 'কলকাতা',
  London: 'লন্ডন', Mumbai: 'মুম্বই', Nabadwip: 'নবদ্বীপ', 'New York': 'নিউ ইয়র্ক', Puri: 'পুরী', Singapore: 'সিঙ্গাপুর', Sydney: 'সিডনি', Toronto: 'টরন্টো', Ujjain: 'উজ্জয়িনী', Varanasi: 'বারাণসী', Vrindavan: 'বৃন্দাবন',
  'West Bengal': 'পশ্চিমবঙ্গ', Tripura: 'ত্রিপুরা', Assam: 'আসাম', Jharkhand: 'ঝাড়খণ্ড', Bihar: 'বিহার', Odisha: 'ওড়িশা',

  // The cosmos of the Bhagavatam
  'The colours of the lands are ours. The text does not give them.': 'দ্বীপের রং আমরা বেছেছি। ভাগবতে রঙের কথা নেই।',
  'The text gives heights, not places round the circle, so all are drawn above the Sun.': 'কে কত উঁচুতে, ভাগবতে তা আছে। কে কোন দিকে, তা নেই। তাই সবাইকে সূর্যের ঠিক উপরে আঁকা হয়েছে।',
  'Bharata, where we stand': 'ভারতবর্ষ, আমাদের বাস',
  'The southernmost of the nine lands of Jambudvipa. The text calls it the field of action: what is done here bears fruit elsewhere. The white wall to the north is Himalaya, and the gold beyond it is Meru.':
    'জম্বুদ্বীপের নয়টি বর্ষের মধ্যে ভারতবর্ষ সবার দক্ষিণে। ভাগবতে এর নাম কর্মক্ষেত্র: মানুষ কর্ম করে এখানে, ফল ভোগ করে অন্য লোকে। উত্তরে সাদা দেওয়ালের মতো হিমালয়, আর তারও ওপারে সোনার মেরু।',
  'The walls are 10 thousand yojanas high and 2 thousand thick. The shapes of their peaks are ours.': 'পর্বতগুলি দশ হাজার যোজন উঁচু, দু’হাজার যোজন চওড়া। চূড়ার চেহারা আমাদের কল্পনা।',
  'Meru, the golden mountain': 'মেরু, সোনার পর্বত',
  'It stands at the middle of the world like the heart of a lotus, wider at the top than at the foot: 32 thousand yojanas above, 16 thousand below. On top is Brahma’s golden city, with the cities of the eight guardians round it. There the Ganga comes down and parts into four streams.':
    'পদ্মের মাঝখানে যেমন বীজকোষ, পৃথিবীর মাঝখানে তেমনই মেরু। গোড়ার চেয়ে মাথা চওড়া: গোড়ায় ষোলো হাজার যোজন, মাথায় বত্রিশ হাজার। চূড়ায় ব্রহ্মার সোনার পুরী, চারপাশে আট লোকপালের পুরী। গঙ্গা সেখানেই নেমে এসে চার ধারায় বয়ে গেছেন।',
  'The verse gives its height as one lakh, as much as the island is wide. We take 16 thousand of that to be the root under the ground, as the Vishnu Purana does.':
    'শ্লোক বলে, মেরু এক লক্ষ যোজন উঁচু, জম্বুদ্বীপ যতটা চওড়া ঠিক ততটাই। তার মধ্যে ষোলো হাজার যোজন মাটির নীচে, এই হিসাব বিষ্ণুপুরাণের।',
  'Jambudvipa, round as a lotus leaf': 'জম্বুদ্বীপ, পদ্মপাতার মতো গোল',
  'One lakh yojanas across. Eight mountain walls part it into nine lands, each 9 thousand yojanas wide, with Ilavrita round Meru in the middle. The four streams of the Ganga run through it to the salt sea.':
    'এপার থেকে ওপার এক লক্ষ যোজন। আটটি পর্বতে ভাগ হয়ে নয়টি বর্ষ, প্রতিটি নয় হাজার যোজন চওড়া। মাঝখানে মেরুকে ঘিরে ইলাবৃতবর্ষ। গঙ্গার চার ধারা এই দ্বীপ পেরিয়ে লবণসমুদ্রে গিয়ে মিশেছে।',
  'One lakh is 100 thousand. A yojana is not measured here in kilometres, because old books differ on its length.': 'এক যোজন ঠিক কত লম্বা, তা নিয়ে পুরোনো বইয়ে নানা মত। তাই এখানে কিলোমিটারের হিসাব দেওয়া হয়নি।',
  'The nine lands': 'নয়টি বর্ষ',
  'Bharata, Kimpurusha and Hari lie to the south, Ramyaka, Hiranmaya and Kuru to the north, Bhadrashva to the east, Ketumala to the west, and Ilavrita in the middle. In all but Bharata, people live as if in the Treta age, enjoying the rest of their merit.':
    'দক্ষিণে ভারত, কিম্পুরুষ ও হরি, উত্তরে রম্যক, হিরণ্ময় ও কুরু, পূর্বে ভদ্রাশ্ব, পশ্চিমে কেতুমাল, মাঝখানে ইলাবৃত। ভারত বাদে বাকি সব বর্ষে যেন চিরকাল ত্রেতাযুগ চলছে, মানুষ সেখানে জমানো পুণ্যের ফল ভোগ করে।',
  'Bhadrashva and Ketumala come out wider than 9 thousand yojanas if the island is round, as drawn.': 'দ্বীপটি গোল করে আঁকায় ভদ্রাশ্ব আর কেতুমাল নয় হাজার যোজনের চেয়ে বেশি চওড়া হয়ে গেছে।',
  'Beneath the earth': 'পৃথিবীর নীচে',
  'Seven worlds lie one under another, 10 thousand yojanas apart. The text calls them heavens in the hollows, finer than heaven itself. No sun reaches them. The gems on the serpents’ hoods give light. Below them all is Ananta, who holds up the earth on one of his thousand heads, where it looks like a mustard seed.':
    'মাটির নীচে পরপর সাতটি লোক, একটি থেকে আর একটি দশ হাজার যোজন নীচে। এদের নাম বিলস্বর্গ, সুখে-ঐশ্বর্যে স্বর্গকেও হার মানায়। সূর্যের আলো সেখানে পৌঁছয় না, আলো দেয় সাপের মাথার মণি। সবার নীচে আছেন অনন্ত। তাঁর হাজার মাথার একটির উপর গোটা পৃথিবী, দেখায় যেন একটা সর্ষেদানা।',
  'How wide they are is read in different ways. They are drawn as wide as Jambudvipa.': 'লোকগুলি কত চওড়া, তা নিয়ে নানা মত আছে। এখানে জম্বুদ্বীপের সমান করে আঁকা।',
  Atala: 'অতল', 'The first world below. Bala, son of Maya, lives here, the maker of ninety-six kinds of magic.': 'নীচের প্রথম লোক। এখানে থাকেন ময়দানবের ছেলে বল। ছিয়ানব্বই রকম মায়া তাঁরই সৃষ্টি।',
  Vitala: 'বিতল', 'The second world below. Shiva is here as Hatakeshvara, with Bhavani and his companions. The river Hataki flows from them, and its gold is worn here.': 'নীচের দ্বিতীয় লোক। ভবানী ও পার্ষদদের নিয়ে শিব এখানে হাটকেশ্বর রূপে থাকেন। তাঁদের থেকেই হাটকী নদীর জন্ম, আর সেই নদীর সোনার গয়না পরেন এখানকার সবাই।',
  Sutala: 'সুতল', 'The third world below, the home of King Bali, who gave the three worlds to Vamana. Narayana himself stands at his door, mace in hand.': 'নীচের তৃতীয় লোক। এখানে থাকেন বলি রাজা, যিনি বামনকে ত্রিভুবন দান করেছিলেন। স্বয়ং নারায়ণ গদা হাতে তাঁর দরজায় পাহারা দেন।',
  Talatala: 'তলাতল', 'The fourth world below. Maya the Danava, teacher of all magicians, lives here under Shiva’s protection.': 'নীচের চতুর্থ লোক। সব মায়াবীর গুরু ময়দানব এখানে শিবের আশ্রয়ে থাকেন।',
  Mahatala: 'মহাতল', 'The fifth world below, of the many-headed serpents born of Kadru: Kuhaka, Takshaka, Kaliya, Sushena and others.': 'নীচের পঞ্চম লোক। এখানে থাকে কদ্রুর সন্তানেরা, অনেক ফণাওয়ালা সব সাপ: কুহক, তক্ষক, কালিয়, সুষেণ এবং আরও অনেকে।',
  Rasatala: 'রসাতল', 'The sixth world below, of the Daityas and Danavas called Panis, enemies of the gods.': 'নীচের ষষ্ঠ লোক। এখানে থাকে দেবতাদের শত্রু দৈত্য-দানবেরা, যাদের নাম পণি।',
  Patala: 'পাতাল', 'The seventh and lowest world, of the lords of the Nagas, with Vasuki first. Some have a thousand heads, and the gems on their hoods drive off the dark.': 'সপ্তম লোক, সবার নীচে। এখানে থাকেন নাগদের রাজারা, তাঁদের মধ্যে প্রধান বাসুকি। কারও কারও হাজার মাথা। তাঁদের ফণার মণির আলোয় পাতালের অন্ধকার কেটে যায়।',
  Ananta: 'অনন্ত', 'Also called Sankarshana. He lies 30 thousand yojanas below Patala. The whole round of the earth, held on one of his thousand heads, looks like a mustard seed.': 'তাঁর আর এক নাম সঙ্কর্ষণ। পাতালেরও ত্রিশ হাজার যোজন নীচে তিনি শুয়ে আছেন। তাঁর হাজার মাথার একটির উপর গোটা ভূমণ্ডল, দেখায় যেন একটা সর্ষেদানা।',
  'Only some of the thousand heads are drawn, and not to scale with the earth he holds.': 'হাজার মাথার কয়েকটি মাত্র আঁকা হয়েছে। পৃথিবীর তুলনায় সেগুলি আসলে অনেক বড় হওয়ার কথা।',
  'A sea, then an island, then a sea': 'সমুদ্র, তারপর দ্বীপ, আবার সমুদ্র',
  'Round Jambudvipa lies the salt sea, one lakh yojanas wide, like a moat. Round that lies the island of Plaksha, two lakh wide, and then a sea just as wide. So it goes on: every island is twice the one before.':
    'দুর্গের চারপাশে যেমন পরিখা, জম্বুদ্বীপের চারপাশে তেমনই লবণসমুদ্র, এক লক্ষ যোজন চওড়া। তাকে ঘিরে দু’লক্ষ যোজনের প্লক্ষদ্বীপ, তার পরে আবার ততটাই চওড়া এক সমুদ্র। এই ভাবেই চলতে থাকে, প্রতিটি দ্বীপ আগেরটির দ্বিগুণ।',
  'Seven islands, seven seas': 'সাত দ্বীপ, সাত সমুদ্র',
  'Jambu, Plaksha, Shalmali, Kusha, Krauncha, Shaka and Pushkara. The seas between are of salt water, sugarcane juice, wine, ghee, milk, whey and sweet water. From Meru to the last shore is 253 and a half lakh yojanas.':
    'জম্বু, প্লক্ষ, শাল্মলী, কুশ, ক্রৌঞ্চ, শাক ও পুষ্কর। এক একটি দ্বীপকে ঘিরে এক একটি সমুদ্র: নুন জলের, আখের রসের, সুরার, ঘিয়ের, দুধের, দইয়ের ঘোলের আর মিষ্টি জলের। মেরু থেকে শেষ সমুদ্রের পার পর্যন্ত দু’কোটি সাড়ে তিপ্পান্ন লক্ষ যোজন।',
  'The salt sea': 'লবণসমুদ্র', 'One lakh yojanas wide, as wide as Jambudvipa. It lies round the island like a moat.': 'এক লক্ষ যোজন চওড়া, জম্বুদ্বীপের সমান। দুর্গের পরিখার মতো দ্বীপটিকে ঘিরে আছে।',
  Plaksha: 'প্লক্ষ', 'Two lakh yojanas wide. A golden plaksha tree gives it its name, and Agni of the seven tongues is there. Its people worship the Sun.': 'দুই লক্ষ যোজন চওড়া। এখানে একটি সোনার প্লক্ষ (পাকুড়) গাছ আছে, তার থেকেই দ্বীপের নাম। সাত জিভের অগ্নিও এখানে থাকেন। এখানকার মানুষ সূর্যের পুজো করে।',
  'The sea of sugarcane juice': 'আখের রসের সমুদ্র', 'Two lakh yojanas wide, as wide as Plaksha.': 'দুই লক্ষ যোজন চওড়া, প্লক্ষদ্বীপের সমান।',
  Shalmali: 'শাল্মলী', 'Four lakh yojanas wide. It is named for its shalmali tree, said to be the home of the king of birds. Its people worship the Moon.': 'চার লক্ষ যোজন চওড়া। শাল্মলী মানে শিমুল, এখানকার শিমুল গাছটি থেকেই দ্বীপের নাম। লোকে বলে, সেই গাছে পক্ষীরাজ গরুড়ের বাসা। এখানকার মানুষ চন্দ্রের পুজো করে।',
  'The sea of wine': 'সুরার সমুদ্র', 'Four lakh yojanas wide, as wide as Shalmali.': 'চার লক্ষ যোজন চওড়া, শাল্মলীদ্বীপের সমান।',
  Kusha: 'কুশ', 'Eight lakh yojanas wide. A clump of kusha grass, made by the gods, lights up its quarters like another fire. Its people worship Agni.': 'আট লক্ষ যোজন চওড়া। দেবতাদের তৈরি এক কুশের ঝাড় এখানে আগুনের মতো জ্বলজ্বল করে, চারদিক আলো হয়ে থাকে। এখানকার মানুষ অগ্নির পুজো করে।',
  'The sea of ghee': 'ঘিয়ের সমুদ্র', 'Eight lakh yojanas wide, as wide as Kusha.': 'আট লক্ষ যোজন চওড়া, কুশদ্বীপের সমান।',
  Krauncha: 'ক্রৌঞ্চ', 'Sixteen lakh yojanas wide. It is named for Mount Krauncha, which Guha’s weapon once broke, and which Varuna guards. Its people worship the waters.': 'ষোলো লক্ষ যোজন চওড়া। ক্রৌঞ্চ পর্বত থেকে দ্বীপের নাম। কার্তিকের অস্ত্রে পর্বতটি একবার ভেঙে গিয়েছিল, এখন বরুণ তাকে রক্ষা করেন। এখানকার মানুষ জলের পুজো করে।',
  'The sea of milk': 'দুধের সমুদ্র', 'Sixteen lakh yojanas wide, as wide as Krauncha.': 'ষোলো লক্ষ যোজন চওড়া, ক্রৌঞ্চদ্বীপের সমান।',
  Shaka: 'শাক', 'Thirty-two lakh yojanas wide. The scent of its great shaka tree fills the whole island. Its people worship the wind.': 'বত্রিশ লক্ষ যোজন চওড়া। এখানকার বিরাট শাক গাছটির সুগন্ধে গোটা দ্বীপ ম-ম করে। এখানকার মানুষ বায়ুর পুজো করে।',
  'The sea of whey': 'দইয়ের ঘোলের সমুদ্র', 'Thirty-two lakh yojanas wide, as wide as Shaka. The word is dadhi-manda, the thin part of curds.': 'বত্রিশ লক্ষ যোজন চওড়া, শাকদ্বীপের সমান। ভাগবতের শব্দটি দধিমণ্ড, মানে দইয়ের উপরের পাতলা জল।',
  Pushkara: 'পুষ্কর', 'Sixty-four lakh yojanas wide, the last of the islands. Its great lotus of golden petals is the seat of Brahma. The mountain Manasottara parts it into two lands.': 'চৌষট্টি লক্ষ যোজন চওড়া, সবার শেষের দ্বীপ। এখানকার বিশাল পদ্মটির পাপড়ি সোনার, সেটিই ব্রহ্মার আসন। মানসোত্তর পর্বত দ্বীপটিকে দু’ভাগ করেছে।',
  'The sea of sweet water': 'মিষ্টি জলের সমুদ্র', 'Sixty-four lakh yojanas wide, as wide as Pushkara. It is the last of the seas.': 'চৌষট্টি লক্ষ যোজন চওড়া, পুষ্করদ্বীপের সমান। এর পরে আর সমুদ্র নেই।',
  Manasottara: 'মানসোত্তর',
  'A single round mountain, 10 thousand yojanas high and as wide. On it stand four cities: Indra’s to the east, Yama’s to the south, Varuna’s to the west and Soma’s to the north. The wheel of the Sun runs along it.':
    'আংটির মতো গোল একটিই পর্বত, দশ হাজার যোজন উঁচু, চওড়াও ততটাই। তার চার দিকে চার দেবতার পুরী: পুবে ইন্দ্রের, দক্ষিণে যমের, পশ্চিমে বরুণের, উত্তরে সোমের। এই পর্বতের উপর দিয়েই সূর্যের রথের চাকা গড়িয়ে চলে।',
  'At this scale it is far thinner than a hair. It is drawn thicker.': 'ঠিক মাপে আঁকলে এটি চুলের চেয়েও সরু হত। চোখে পড়ার জন্য মোটা করে আঁকা হয়েছে।',
  'The round of the Sun': 'সূর্যের পথ',
  'The Sun’s chariot has one wheel, which is the year, with twelve spokes for the months. Its axle rests on Meru, and the wheel runs round on Manasottara, 157 and a half lakh yojanas away. The Sun goes from Indra’s city to Yama’s, Varuna’s and Soma’s. Where it stands overhead it is noon, and on the far side it is midnight.':
    'সূর্যের রথের একটিই চাকা। সেই চাকা হল বছর, আর তার বারোটি অর বারো মাস। রথের অক্ষের এক মাথা মেরুর উপরে, অন্য মাথায় চাকা, এক কোটি সাড়ে সাতান্ন লক্ষ যোজন দূরে মানসোত্তরের উপর দিয়ে ঘোরে। সূর্য ইন্দ্রের পুরী থেকে যান যমের পুরীতে, তার পরে বরুণের, তার পরে সোমের। সূর্য যেখানে মাথার উপরে, সেখানে দুপুর। ঠিক উল্টো দিকে তখন মাঝরাত।',
  'Canto 5 does not say how high the Sun is. One lakh yojanas is from the Vishnu Purana. The verses give the length of the round as 9 crore 51 lakh, a little less than a true circle of this width.':
    'সূর্য কত উঁচুতে, পঞ্চম স্কন্ধ তা বলে না। এক লক্ষ যোজনের হিসাবটি বিষ্ণুপুরাণের। শ্লোকে আছে, পুরো পথ ঘুরে আসতে নয় কোটি একান্ন লক্ষ যোজন। এত চওড়া একটি বৃত্তের পরিধি আসলে এর সামান্য বেশি।',
  'The ladder of lights': 'আকাশের ধাপে ধাপে',
  'Above the Sun stand the Moon, the nakshatras, Venus, Mercury, Mars, Jupiter, Saturn and the seven sages, each in its place. Highest is Dhruva, 37 lakh yojanas above the Sun. All of them go round him, like oxen round the post of a threshing floor.':
    'সূর্যের উপরে একে একে চন্দ্র, নক্ষত্র, শুক্র, বুধ, মঙ্গল, বৃহস্পতি, শনি আর সপ্তর্ষি। সবার উপরে ধ্রুব, সূর্য থেকে সাঁইত্রিশ লক্ষ যোজন উঁচুতে। ধান মাড়াইয়ের সময় বলদ যেমন খুঁটির চারপাশে ঘোরে, এরাও তেমনই ধ্রুবকে ঘিরে ঘুরে চলে।',
  'One lakh yojanas above the rays of the Sun. It covers in a month what the Sun covers in a year. As it fills it makes the day of the gods, and as it wanes the day of the fathers.': 'সূর্যের কিরণের এক লক্ষ যোজন উপরে। সূর্যের যে পথ পেরোতে এক বছর লাগে, চন্দ্রের লাগে এক মাস। শুক্লপক্ষ দেবতাদের দিন, কৃষ্ণপক্ষ পিতৃপুরুষের।',
  'The nakshatras': 'নক্ষত্রেরা', 'Two lakh yojanas above the Moon. There are twenty-eight, counting Abhijit, fixed on the wheel of time.': 'চন্দ্রের দুই লক্ষ যোজন উপরে। অভিজিৎকে ধরে মোট আটাশটি, সবাই কালচক্রে গাঁথা।',
  'Burnouf’s edition of 1844 has three lakh here. Others have two.': 'ব্যুর্নুফের ১৮৪৪ সালের সংস্করণে এখানে তিন লক্ষ লেখা। অন্য সংস্করণে দুই লক্ষ।',
  'Two lakh yojanas above the nakshatras. It goes before the Sun, behind it or with it. It is nearly always kind, and brings rain.': 'নক্ষত্রদের দুই লক্ষ যোজন উপরে। কখনও সূর্যের আগে চলেন, কখনও পিছনে, কখনও একসঙ্গে। প্রায় সব সময়ই শুভ, বৃষ্টি আনেন।',
  'Two lakh yojanas above Venus. The son of the Moon, it mostly does good. When it leaves the Sun it warns of storms, clouds or drought.': 'শুক্রের দুই লক্ষ যোজন উপরে। চন্দ্রের ছেলে, বেশির ভাগ সময়ই শুভ। তবে সূর্যের থেকে সরে গেলে ঝড়, মেঘ বা খরার আশঙ্কা থাকে।',
  'Two lakh yojanas above Mercury. It crosses each rashi in three fortnights, unless it turns back.': 'বুধের দুই লক্ষ যোজন উপরে। বক্রী না হলে এক একটি রাশি পেরোতে লাগে তিন পক্ষ।',
  'Two lakh yojanas above Mars. It stays a year in each rashi, unless it turns back.': 'মঙ্গলের দুই লক্ষ যোজন উপরে। বক্রী না হলে এক একটি রাশিতে থাকেন এক বছর।',
  'Two lakh yojanas above Jupiter. The slow one stays thirty months in each rashi, and takes thirty years to go through them all.': 'বৃহস্পতির দুই লক্ষ যোজন উপরে। শনি চলেন ধীরে, এক একটি রাশিতে থাকেন ত্রিশ মাস। সব রাশি ঘুরে আসতে লাগে ত্রিশ বছর।',
  'The seven sages': 'সপ্তর্ষি', 'Eleven lakh yojanas above Saturn. They go round the place of Vishnu, wishing the worlds well.': 'শনির এগারো লক্ষ যোজন উপরে। জগতের মঙ্গল কামনা করে তাঁরা বিষ্ণুর পরম পদ প্রদক্ষিণ করেন।',
  'Thirteen lakh yojanas above the seven sages, in the highest place of Vishnu. He is the still post round which every light turns, driven by time and held up by the wind. Some see all the lights together as Shishumara, a creature of the water, with Dhruva at the tip of its tail.':
    'সপ্তর্ষির তেরো লক্ষ যোজন উপরে, বিষ্ণুর পরম পদে। ধ্রুব স্থির, তাঁকে ঘিরেই আকাশের সব আলো ঘোরে। কাল তাদের চালায়, বায়ু তাদের ধরে রাখে। কেউ কেউ আকাশের সব আলো মিলিয়ে শিশুমার নামে এক জলচর প্রাণীর রূপ দেখেন। তার লেজের ডগায় ধ্রুব।',
  'He is drawn above Meru, because the text has the lights go round both. The second axle of the Sun’s chariot, a quarter as long as the first, is fastened to him.': 'ভাগবতে আকাশের আলোগুলি মেরুকেও ঘিরে ঘোরে, ধ্রুবকেও। তাই ধ্রুবকে মেরুর ঠিক উপরে আঁকা হয়েছে। সূর্যের রথে আর একটি অক্ষ আছে, প্রথমটির চার ভাগের এক ভাগ লম্বা। সেটি ধ্রুবের সঙ্গে বাঁধা।',
  'The golden land': 'সোনার মাটি',
  'Past the last sea the ground is gold, smooth as the face of a mirror. Whatever is set down on it is never found again, so every creature has left it. It is as wide as from Meru to Manasottara.':
    'শেষ সমুদ্র পেরোলে সোনার মাটি, আয়নার মতো মসৃণ। সেখানে কিছু রাখলে আর ফিরে পাওয়া যায় না, তাই কোনও প্রাণী সেখানে থাকে না। মেরু থেকে মানসোত্তর যতটা দূর, এই জমি ততটাই চওড়া।',
  'Lokaloka, the edge of light': 'লোকালোক, আলোর শেষ সীমা',
  'The mountain between the lit worlds and the unlit. It is so high and so wide that no light, from the Sun up to Dhruva, ever gets past it. Four great elephants stand on it, and Vishnu himself, for the good of all the worlds.':
    'এই পর্বতের এক দিকে আলো, অন্য দিকে অন্ধকার। এত উঁচু আর এত চওড়া যে সূর্য থেকে ধ্রুব, কারও আলোই একে পেরোতে পারে না। এর উপরে দাঁড়িয়ে আছে চার দিকের চার হাতি, দিগ্‌গজ। জগতের মঙ্গলের জন্য স্বয়ং বিষ্ণুও এখানে আছেন।',
  'Verse 38 calls it a fourth part of the 50 crore of the sphere. We follow Vishvanatha’s commentary, which makes that its width and height, 12 and a half crore. Others take it as the distance from Meru. Its shape is ours.':
    '৩৮ নম্বর শ্লোকে আছে, লোকালোক পঞ্চাশ কোটি যোজনের ভূগোলের চার ভাগের এক ভাগ। এখানে বিশ্বনাথ চক্রবর্তীর টীকা মানা হয়েছে: পর্বতটি সাড়ে বারো কোটি যোজন চওড়া, উঁচুও ততটাই। অন্য মতে, এটি মেরু থেকে পর্বতের দূরত্ব। পর্বতের চেহারা আমাদের কল্পনা।',
  'The land without light': 'যেখানে আলো নেই', 'Beyond Lokaloka no sun has ever shone. Past it, they say, is the pure way of the masters of yoga.': 'লোকালোকের ওপারে কোনও দিন সূর্যের আলো পড়েনি। শোনা যায়, তারও ওপারে আছে শুদ্ধ এক পথ, সেখানে যান শুধু যোগেশ্বরেরা।',
  'The egg of the world': 'ব্রহ্মাণ্ড',
  'The whole of it lies inside an egg, 50 crore yojanas across. All the islands, the seas and the Sun’s road are the small bright eye in the middle, ringed by Lokaloka and the dark.':
    'এই সব কিছু রয়েছে এক বিরাট ডিমের ভিতরে, এপার থেকে ওপার পঞ্চাশ কোটি যোজন। মাঝখানে ওই যে ছোট্ট উজ্জ্বল বিন্দু, ওরই মধ্যে সব দ্বীপ, সব সমুদ্র, সূর্যের পথ। তাকে ঘিরে লোকালোক, তার পরে শুধু অন্ধকার।',
  'One crore is 100 lakh. The round shape follows from the verse, which puts the shell 25 crore yojanas from the Sun, in the middle.': 'শ্লোকে আছে, সূর্য এই ডিমের মাঝখানে, আর খোলা সেখান থেকে পঁচিশ কোটি যোজন দূরে। তাই গোল করে আঁকা হয়েছে।',
  'The world of Srimad Bhagavatam. Drag, or use the arrow keys, to look around. Tap a name to learn about it. Pinch, scroll, or press plus and minus to zoom.':
    'শ্রীমদ্ভাগবতের জগৎ। আঙুল দিয়ে টেনে বা তিরচিহ্নের বোতাম টিপে চারদিক দেখুন। কোনও নামের কথা জানতে সেটি ছুঁয়ে দিন। কাছে বা দূরে যেতে দু’আঙুলে টানুন, স্ক্রোল করুন, বা প্লাস-মাইনাস টিপুন।',
  'Back to the sky': 'আকাশে ফিরুন', 'Zoom in': 'কাছে আসুন', 'Zoom out': 'দূরে যান', 'Srimad Bhagavatam, Canto 5': 'শ্রীমদ্ভাগবত, পঞ্চম স্কন্ধ',
  'Another picture of the world, not the sky of the Surya Siddhanta': 'জগতের আর এক ছবি, সূর্যসিদ্ধান্তের আকাশ নয়',
  Measures: 'মাপজোক', 'The world of Srimad Bhagavatam, Canto 5': 'শ্রীমদ্ভাগবতের জগৎ, পঞ্চম স্কন্ধ', 'The measures of the world': 'জগতের মাপজোক',
  'Srimad Bhagavatam 5.{0}': 'শ্রীমদ্ভাগবত ৫.{0}', 'Stop the Sun': 'সূর্য থামান', 'Let a day pass': 'একটা দিন চালান',
  Meru: 'মেরু', Bharata: 'ভারত', Himalaya: 'হিমালয়', Kimpurusha: 'কিম্পুরুষ', Ilavrita: 'ইলাবৃত', Ramyaka: 'রম্যক', Hiranmaya: 'হিরণ্ময়', Kuru: 'কুরু', Ketumala: 'কেতুমাল', Bhadrashva: 'ভদ্রাশ্ব',
  'Indra’s city': 'ইন্দ্রের পুরী', 'Yama’s city': 'যমের পুরী', 'Varuna’s city': 'বরুণের পুরী', 'Soma’s city': 'সোমের পুরী', Lokaloka: 'লোকালোক', 'The shell of the egg': 'ব্রহ্মাণ্ডের খোলা',
  Jambudvipa: 'জম্বুদ্বীপ', 'Salt sea': 'লবণসমুদ্র', 'Sugarcane juice': 'আখের রস', Wine: 'সুরা', Ghee: 'ঘি', Milk: 'দুধ', Whey: 'দইয়ের ঘোল', 'Sweet water': 'মিষ্টি জল', Nakshatras: 'নক্ষত্র', 'Seven sages': 'সপ্তর্ষি',
  '{0} crore': '{0} কোটি', '{0} lakh': '{0} লক্ষ', '{0} thousand': '{0} হাজার',
  'All in yojanas. The drawing keeps to these measures, each to scale with the rest. Lines, lights and the names are drawn larger, so that they can be seen.': 'সব মাপ যোজনে। ছবিটি এই মাপ ধরেই আঁকা, কে কার চেয়ে কত বড় তা ঠিক আছে। শুধু দাগ, আকাশের আলো আর নামগুলি বড় করা হয়েছে, যাতে চোখে পড়ে।',
  'From Meru outwards': 'মেরু থেকে বাইরের দিকে', Width: 'চওড়া', 'Ends at': 'কত দূর পর্যন্ত', 'Above the earth': 'পৃথিবীর উপরে', Height: 'উচ্চতা', Depth: 'গভীরতা',
  'The heights start from one lakh for the Sun, which is from the Vishnu Purana. Canto 5 gives only the steps above it.': 'সূর্যকে এক লক্ষ যোজন উঁচুতে ধরে হিসাব শুরু, এই মাপটি বিষ্ণুপুরাণের। পঞ্চম স্কন্ধে আছে তার উপরের ধাপগুলি।',
  'Where this comes from': 'কোথা থেকে পেলাম',
  'The Sanskrit text of Srimad Bhagavatam, Canto 5, chapters 16 to 25, checked against Eugène Burnouf’s edition and translation of 1844. It is retold here, not quoted. The verse is on every card, and so is what the text leaves open.':
    'শ্রীমদ্ভাগবতের পঞ্চম স্কন্ধের মূল সংস্কৃত, অধ্যায় ১৬ থেকে ২৫, ১৮৪৪ সালে ছাপা ইউজেন ব্যুর্নুফের সংস্করণ ও অনুবাদের সঙ্গে মিলিয়ে দেখা। কথাগুলি আমরা নিজেদের ভাষায় লিখেছি, এ কোনও ছাপা অনুবাদের উদ্ধৃতি নয়। কোন শ্লোক থেকে নেওয়া, প্রতি পাতায় লেখা আছে। ভাগবতে যা স্পষ্ট বলা নেই, সেটাও বলা আছে।',
  'This is a different picture of the world from the Surya Siddhanta’s, and from modern astronomy’s. The site does not mix them or choose between them.': 'জগতের এই ছবি সূর্যসিদ্ধান্তের সঙ্গে মেলে না, আধুনিক জ্যোতির্বিজ্ঞানের সঙ্গেও না। আমরা এগুলি এক করে দেখাই না, কোনটি ঠিক সে বিচারও করি না।',
  Cosmos: 'ব্রহ্মাণ্ড', 'The cosmos': 'ব্রহ্মাণ্ড',
  ', or zooming out with two fingers when the sky is already as wide as it goes, leaves the sky for another picture of the world: that of Srimad Bhagavatam, Canto 5, with Meru, the seven islands and seas, and Lokaloka. It is not the Surya Siddhanta’s, and the two are never mixed. Each card names its verse.':
    ' টিপলে আকাশ ছেড়ে চলে যাবেন জগতের আর এক ছবিতে, শ্রীমদ্ভাগবতের পঞ্চম স্কন্ধে যেমন বলা আছে: মেরু, সাত দ্বীপ, সাত সমুদ্র আর লোকালোক। দু’আঙুলে আকাশ যতটা পারা যায় দূরে সরিয়ে আরও সরালেও সেখানে পৌঁছবেন। এ ছবি সূর্যসিদ্ধান্তের নয়, দুটিকে কখনও মেশানো হয়নি। কোন কথা কোন শ্লোকের, প্রতি পাতায় লেখা আছে।',
};
