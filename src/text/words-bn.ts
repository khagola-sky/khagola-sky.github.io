/**
 * The Bengali of the site. The key is the English as it stands in the code or
 * in index.html. tests/text/words.test.ts fails when one is missing.
 * Plain spoken Bengali, as in West Bengal, not word for word from the English.
 * Written by Claude. The owner reads it: see docs/PLAN.md.
 */
export const WORDS: Readonly<Record<string, string>> = {
  // The screen
  'Khagola: a planetarium of the Surya Siddhanta': 'খগোল: সূর্যসিদ্ধান্তের আকাশ',
  'A planetarium of the Surya Siddhanta: the Sun, Moon, planets, Rahu and Ketu among the stars, with tithi and nakshatra.':
    'সূর্যসিদ্ধান্ত মতে আজকের আকাশ। সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতু এখন কোথায়, কোন তিথি আর কোন নক্ষত্র চলছে, এক জায়গায় দেখুন।',
  'Opening the sky. If nothing appears, this browser may be too old: try updating it.':
    'আকাশ খুলছে, একটু অপেক্ষা করুন। কিছুই না এলে ব্রাউজারটা আপডেট করে নিন।',
  'Khagola, the sky of the Surya Siddhanta': 'সূর্যসিদ্ধান্তের আকাশ',
  'Time is the destroyer of the worlds; another Time has for its nature to bring to pass.':
    'এক কাল সমস্ত লোকের সংহার করেন; আর এক কালের ধর্মই হল সব কিছু ঘটিয়ে তোলা।',
  'Surya Siddhanta i. 10': 'সূর্যসিদ্ধান্ত ১.১০',
  'days since the Kali Yuga began': 'দিন হল কলিযুগ শুরু হয়েছে',
  '{0} days since the Kali Yuga began': 'কলিযুগের {0} দিন পার হয়েছে',
  'Drag to look around. Tap anything to learn about it.': 'আঙুল দিয়ে টেনে চারপাশের আকাশ দেখুন। কোনও কিছুর কথা জানতে হলে তার উপর আঙুল ছোঁয়ান।',
  'This browser cannot draw the 3D sky, because WebGL is not available. The positions are below.':
    'এই ব্রাউজারে WebGL চলে না, তাই আকাশের ছবি দেখানো গেল না। কোন গ্রহ কোথায়, তা নীচের তালিকায় আছে।',
  'Khagola needs JavaScript to calculate the sky.': 'খগোল দেখতে হলে ব্রাউজারে JavaScript চালু থাকতে হবে।',
  'Change place': 'জায়গা বদলান',
  Day: 'দিন', Find: 'খুঁজুন', About: 'পরিচিতি',
  'It is day here. Daylight is off, so you can see the stars.': 'এখানে এখন দিন। তারা যাতে দেখা যায়, তাই দিনের আলো বন্ধ রাখা আছে।',
  OK: 'ঠিক আছে', 'Back to now': 'এখনকার আকাশে ফিরুন', Back: 'আগেরটি', Next: 'পরেরটি', Done: 'শেষ করুন',
  Play: 'চালান', Pause: 'থামান', 'Pick date': 'তারিখ বাছুন', Tonight: 'আজ রাতে', Panjika: 'পঞ্জিকা', 'Birth sky': 'জন্মের আকাশ',
  'Not verified against a printed panjika. Do not use for vrata or parana.': 'ছাপা পঞ্জিকার সঙ্গে মিলিয়ে দেখা হয়নি। এই সময় ধরে ব্রত বা পারণ করবেন না।',
  'The sky': 'আকাশ',
  'Sky view. Drag, or use the arrow keys, to look around. Tap something to learn what it is. Pinch, scroll, or press plus and minus to zoom.':
    'আকাশের ছবি। চারপাশ দেখতে টানুন, বা তীরচিহ্ন দেওয়া কি টিপুন। কোনও কিছুর কথা জানতে তার উপর আঙুল ছোঁয়ান। কাছে বা দূরে দেখতে দু’আঙুলে টানুন, স্ক্রোল করুন, বা প্লাস ও মাইনাস টিপুন।',
  Daylight: 'দিনের আলো', 'Find a planet': 'গ্রহ খুঁজুন', 'About and settings': 'পরিচিতি ও সেটিংস', 'Time and readings': 'সময়, তিথি ও নক্ষত্র', Close: 'বন্ধ করুন',
  'Time. Press Enter to learn about the tithi.': 'সময়। তিথির কথা জানতে এন্টার টিপুন।',
  'Back one day': 'এক দিন আগে', 'Forward one day': 'এক দিন পরে', 'Date and time': 'তারিখ ও সময়', 'More to see': 'আরও দেখুন',
  'until {0}': '{0} পর্যন্ত', '{0} until {1}': '{0} {1} পর্যন্ত', '{0} to {1}': '{0} থেকে {1}', '{0} of {1}': '{1}টির মধ্যে {0} নম্বর',
  '{0}, {1}': '{0}, {1}', '{0}, {1} ({2})': '{0}, {1} ({2})', '{0}.': '{0}।', '.': '।',
  '{0}, tithi {1}, nakshatra {2}': '{0}, তিথি {1}, নক্ষত্র {2}',

  // Place
  'Your location is not in use': 'আপনার লোকেশন নেওয়া হচ্ছে না',
  'Reading your location now': 'এখন আপনার লোকেশন নেওয়া হচ্ছে',
  'Read once at {0}. Not being accessed now': 'একবার নেওয়া হয়েছে ({0})। এখন আর নেওয়া হচ্ছে না',
  'Choose your place': 'জায়গা বেছে নিন', 'Use my location': 'আমার লোকেশন ব্যবহার করুন', 'Refresh location': 'লোকেশন আবার নিন', 'Forget location': 'লোকেশন মুছে দিন',
  'Before your browser asks': 'ব্রাউজার অনুমতি চাওয়ার আগে জেনে নিন',
  'What is read:': 'কী নেওয়া হয়:',
  'your latitude and longitude, once. They are rounded to 2 decimals, about 1 km, straight away.': 'আপনার অক্ষাংশ আর দ্রাঘিমাংশ, মাত্র একবার। নেওয়ামাত্র সেটা মোটামুটি ১ কিলোমিটারের মাপে করে নেওয়া হয়, একেবারে সঠিক জায়গাটা রাখা হয় না।',
  'Why:': 'কেন লাগে:', 'to work out your horizon and sunrise.': 'আপনার ওখানে কখন সূর্য উঠবে আর আকাশে কী কী দেখা যাবে, তা হিসেব করতে।',
  'Where it goes:': 'কোথায় যায়:', 'nowhere. It stays in this tab, and is gone when you close or reload it.': 'কোথাও না। শুধু এই ট্যাবেই থাকে। ট্যাব বন্ধ করলে বা পাতা নতুন করে খুললে মুছে যায়।',
  'Choose ‘Allow this time’ if your browser offers it.': 'ব্রাউজারে ‘শুধু এবারের মতো অনুমতি দিন’ (Allow this time) থাকলে সেটাই বাছুন।',
  Continue: 'এগিয়ে যান', Cancel: 'থাক', 'Or pick a place': 'অথবা তালিকা থেকে বাছুন',
  'Not listed? Type latitude and longitude': 'তালিকায় নেই? অক্ষাংশ ও দ্রাঘিমাংশ লিখে দিন',
  'Latitude, north is positive': 'অক্ষাংশ (দক্ষিণ হলে আগে মাইনাস)', 'Longitude, east is positive': 'দ্রাঘিমাংশ (পশ্চিম হলে আগে মাইনাস)', 'Use these coordinates': 'এই জায়গাটাই নিন',
  'Your browser did not allow the reading. The site works without it: pick a place below.': 'ব্রাউজার লোকেশন দিতে রাজি হয়নি। তাতে অসুবিধা নেই, নীচে থেকে একটা জায়গা বেছে নিন।',
  'Your device took too long to answer. Try again, or pick a place below.': 'লোকেশন পেতে বড্ড দেরি হচ্ছে। আর একবার চেষ্টা করুন, নয়তো নীচে থেকে একটা জায়গা বেছে নিন।',
  'Your device could not find its location. Try again, or pick a place below.': 'লোকেশন পাওয়া গেল না। আর একবার চেষ্টা করুন, নয়তো নীচে থেকে একটা জায়গা বেছে নিন।',
  'This browser cannot give a location. Pick a place below.': 'এই ব্রাউজার থেকে লোকেশন পাওয়া যায় না। নীচে থেকে একটা জায়গা বেছে নিন।',
  'Your browser still allows this site to read your location. We are not using it. To remove the permission, open your browser’s site settings for khagola-sky.github.io and reset Location.':
    'আগে দেওয়া লোকেশনের অনুমতি আপনার ব্রাউজারে এখনও রয়ে গেছে। আমরা সেটা ব্যবহার করছি না। অনুমতি তুলে নিতে চাইলে ব্রাউজারের সাইট সেটিংসে গিয়ে khagola-sky.github.io-র লোকেশন (Location) রিসেট করে দিন।',
  'Latitude must be a number from -90 to 90.': 'অক্ষাংশ হবে -৯০ থেকে ৯০-এর মধ্যে।',
  'Longitude must be a number from -180 to 180.': 'দ্রাঘিমাংশ হবে -১৮০ থেকে ১৮০-র মধ্যে।',
  'Typed coordinates': 'আপনার লেখা জায়গা', 'Your location': 'আপনার লোকেশন',

  // Panjika
  'Panjika for the day': 'দিনপঞ্জিকা', 'The day before': 'আগের দিন', 'The day after': 'পরের দিন', Date: 'তারিখ',
  Loading: 'একটু অপেক্ষা করুন', Sunrise: 'সূর্যোদয়', Sunset: 'সূর্যাস্ত', Tithi: 'তিথি', Nakshatra: 'নক্ষত্র', Yoga: 'যোগ', Karana: 'করণ', Weekday: 'বার',
  Barbela: 'বারবেলা', Kalbela: 'কালবেলা', Kulikbela: 'কুলিকবেলা', Kalratri: 'কালরাত্রি', Kulikratri: 'কুলিকরাত্রি',
  'Times kept free of good work': 'যে সময়ে শুভ কাজ করতে নেই',
  'At {0}, from sunrise to the next sunrise. Times are {1}.': '{0}। আজকের সূর্যোদয় থেকে পরদিন সূর্যোদয় পর্যন্ত। ঘড়ির সময় {1}।',
  'The Sun does not rise and set at this place on this day, so the parts of the day cannot be worked out.': 'এই দিনে এখানে সূর্য ওঠে না বা অস্ত যায় না, তাই বারবেলা, কালবেলা বার করা যায় না।',
  'What these mean, and where they come from': 'কোনটার মানে কী, আর কোথা থেকে নেওয়া',
  'Tithi:': 'তিথি:', 'the Moon gains 12° on the Sun.': 'চাঁদ সূর্যকে ছাড়িয়ে ১২° এগোতে যতটা সময় নেয়।',
  'Nakshatra:': 'নক্ষত্র:', 'the part of the Sun’s path, one of 27, that the Moon is in.': 'সূর্যের পথকে ২৭ ভাগ করলে চাঁদ তার যে ভাগে থাকে।',
  'Yoga:': 'যোগ:', 'the longitudes of the Sun and Moon added up, in 27 equal parts. It is not a posture or an exercise.': 'সূর্য আর চাঁদের স্ফুট যোগ করে তাকে ২৭ ভাগ করলে যা পাওয়া যায়। যোগাসনের সঙ্গে এর কোনও সম্পর্ক নেই।',
  'Karana:': 'করণ:', 'half a tithi.': 'অর্ধেক তিথি।',
  'Barbela and Kalbela:': 'বারবেলা ও কালবেলা:',
  'the day from sunrise to sunset is cut into 8 equal parts. The weekday decides which of them are these.': 'সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত সময়কে সমান ৮ ভাগ করা হয়। কোন ভাগ বারবেলা আর কোনটা কালবেলা, তা ঠিক হয় কী বার তাই দিয়ে।',
  'is the same for the night.': 'রাতের বেলায় একই নিয়মে।',
  'Kulikbela and Kulikratri:': 'কুলিকবেলা ও কুলিকরাত্রি:', 'the same, with the day or the night cut into 15.': 'একই নিয়ম, শুধু দিন বা রাতকে ৮-এর বদলে ১৫ ভাগ করা হয়।',
  'Tithi, nakshatra, yoga and karana are reckoned by the Surya Siddhanta, ii. 64-69. Where that text puts the karana Naga before Chatushpada, panjikas in use have them the other way round.':
    'তিথি, নক্ষত্র, যোগ ও করণ সূর্যসিদ্ধান্তের ২.৬৪-৬৯ শ্লোকের নিয়মে হিসেব করা। ওই বইয়ে নাগ করণ আগে, চতুষ্পাদ পরে। চলতি পঞ্জিকায় ঠিক উল্টো।',
  'Barbela, Kalbela, Kalratri and the Kuliks are not in the Surya Siddhanta. Their rules are from the Jyotistattva of Raghunandana, p. 579-580 of the Smrititattva, volume 1 (ed. Jivananda Vidyasagara, Calcutta, 1895), which calls them unfit for good work.':
    'বারবেলা, কালবেলা, কালরাত্রি বা কুলিকের কথা সূর্যসিদ্ধান্তে নেই। এগুলোর নিয়ম রঘুনন্দনের জ্যোতিস্তত্ত্ব থেকে নেওয়া (স্মৃতিতত্ত্ব, প্রথম খণ্ড, জীবানন্দ বিদ্যাসাগর সম্পাদিত, কলিকাতা, ১৮৯৫, পৃ. ৫৭৯-৫৮০)। সেখানে এই সময়ে শুভ কাজ করতে বারণ করা হয়েছে।',
  'Sunrise and sunset are modern, when the upper edge of the Sun meets a flat horizon. A panjika that reckons them in another way will differ by a few minutes.':
    'সূর্যোদয় ও সূর্যাস্তের হিসেব আধুনিক নিয়মে। সূর্যের উপরের কিনারা দিগন্ত ছুঁলেই উদয় বা অস্ত ধরা হয়েছে। যে পঞ্জিকা অন্য নিয়ম মানে, তার সঙ্গে কয়েক মিনিটের তফাত হবে।',
  'Amritayoga and Mahendrayoga are left out, because no book with their rule has been found yet.': 'অমৃতযোগ আর মাহেন্দ্রযোগ দেওয়া হয়নি, কারণ কোন নিয়মে তা বেরোয়, এমন কোনও বই এখনও পাইনি।',

  // Birth
  'The sky at a birth': 'জন্মের সময়ের আকাশ', 'The sky at this birth': 'জন্মক্ষণের আকাশ',
  'See the sky as it stood when you, or anyone, was born, with its tithi and nakshatra.': 'আপনি বা আপনার চেনা কেউ যখন জন্মেছিলেন, তখন আকাশ কেমন ছিল? কোন তিথি, কোন নক্ষত্র চলছিল? দেখে নিন।',
  'No name is asked. What you type is not saved or sent, and is gone when you close or reload the page.': 'নাম লিখতে হবে না। যা লিখবেন, তা কোথাও জমা রাখা বা পাঠানো হয় না। পাতা বন্ধ করলেই মুছে যায়।',
  Month: 'মাস', Year: 'বছর', Time: 'সময়', 'By the clock at that place': 'যেখানে জন্ম, সেখানকার ঘড়ির সময়', 'I don’t know the time': 'সময়টা জানি না',
  'That is fine. You will see what changed during that day.': 'তাতে অসুবিধা নেই। সারাদিনে তিথি আর নক্ষত্র কখন বদলেছিল, দেখিয়ে দেব।',
  Place: 'জায়গা', 'Town or city': 'শহরের নাম', 'Time zone': 'টাইম জোন',
  'Before 1948 some places here kept clocks of their own, such as Calcutta time. This page goes by the standard zone, so a time from then can be off by up to about an hour.':
    '১৯৪৮ সালের আগে কোথাও কোথাও আলাদা সময় চলত, যেমন কলকাতার নিজের সময়। এখানে সেটা ধরা হয়নি, ঘড়ির চলতি নিয়মই ধরা হয়েছে। তাই তখনকার জন্মসময়ে এক ঘণ্টা পর্যন্ত হেরফের হতে পারে।',
  'Show this sky': 'এই আকাশ দেখুন', Clear: 'মুছে দিন',
  'No town found. Try a larger town nearby, or type its latitude and longitude below.': 'এই নামে কিছু পাওয়া গেল না। কাছাকাছি কোনও বড় শহরের নাম লিখে দেখুন, নয়তো নীচে অক্ষাংশ ও দ্রাঘিমাংশ দিন।',
  'Type the day of the month.': 'কত তারিখ, সেটা লিখুন।', 'Pick the month.': 'কোন মাস, বেছে নিন।', 'Type the year in full, from {0} to {1}.': 'কোন সাল, পুরোটা লিখুন ({0} থেকে {1}-এর মধ্যে)।',
  'That month has no such day.': 'ওই মাসে অত তারিখ হয় না।', 'Pick the time, or tick “I don’t know the time”.': 'সময়টা বেছে নিন। জানা না থাকলে “সময়টা জানি না”-য় টিক দিন।',
  'Type the town, then tap it in the list.': 'শহরের নাম লিখুন, তারপর তালিকা থেকে সেটা বেছে নিন।',
  'This browser does not know the time zone of that town. Open the part below and pick a zone.': 'ওই শহরের টাইম জোন এই ব্রাউজারে নেই। নীচের অংশটা খুলে নিজে একটা টাইম জোন বেছে দিন।',
  'Moon’s rashi': 'রাশি', '{0}, time not known ({1})': '{0}, সময় জানা নেই ({1})',
  'The Bengali date and the weekday are the panjika’s, which begin at sunrise. Tap anything in the sky to see where it stood.': 'পঞ্জিকায় দিন শুরু হয় সূর্যোদয় থেকে। বাংলা তারিখ আর বার সেই নিয়মে দেওয়া। আকাশে যে কোনও গ্রহ বা তারায় আঙুল ছোঁয়ালে দেখবেন, তখন সেটা কোথায় ছিল।',
  'The sky is shown as at noon. What changed during that day is listed with the time of the change.': 'সময় জানা নেই বলে দুপুর ১২টার আকাশ দেখানো হচ্ছে। সেদিন তিথি বা নক্ষত্র বদলে থাকলে কখন বদলেছিল, তা পাশে লেখা আছে।',
  'Reckoned by the Surya Siddhanta. Another panjika may differ, most of all when the birth is close to a change.': 'হিসেব সূর্যসিদ্ধান্ত মতে। তিথি বা নক্ষত্র বদলানোর কাছাকাছি সময়ে জন্ম হলে অন্য পঞ্জিকায় আলাদা দেখাতে পারে।',

  // Dates and times
  'Bengali date': 'বাংলা তারিখ', 'English date': 'ইংরেজি তারিখ', 'Shakabda {0}': '{0} শকাব্দ', Calendar: 'ক্যালেন্ডার', 'Pick a date': 'তারিখ বাছুন',
  'English months': 'ইংরেজি মাস', 'Bengali months': 'বাংলা মাস', 'The month before': 'আগের মাস', 'The month after': 'পরের মাস',
  'Small figures: {0} and {1}': 'ছোট হরফে {0} ও {1}', 'The same as {0}.': 'মানে {0}।',
  Clock: 'ঘড়ি', '12-hour clock': '১২ ঘণ্টার ঘড়ি', '24-hour clock': '২৪ ঘণ্টার ঘড়ি', Hour: 'ঘণ্টা', Minute: 'মিনিট', 'am or pm': 'AM বা PM', am: 'AM', pm: 'PM',
  'month: Baisakh': 'বৈশাখ', 'month: Jyaistha': 'জ্যৈষ্ঠ', 'month: Asharh': 'আষাঢ়', 'month: Shraban': 'শ্রাবণ', 'month: Bhadra': 'ভাদ্র', 'month: Ashwin': 'আশ্বিন', 'month: Kartik': 'কার্তিক', 'month: Agrahayan': 'অগ্রহায়ণ', 'month: Poush': 'পৌষ', 'month: Magh': 'মাঘ', 'month: Phalgun': 'ফাল্গুন', 'month: Chaitra': 'চৈত্র',
  'How Bengali dates are counted': 'বাংলা তারিখের হিসেব কীভাবে হয়',
  'A Bengali month begins on the morning after the Sun of the Surya Siddhanta enters a new rashi, or a morning later if that happens after midnight. The rule is from Sewell and Dikshit, The Indian Calendar (1896), p. 12. The day runs from sunrise to sunrise, so before sunrise the Bengali date is still that of the day before.':
    'সূর্য যেদিন নতুন রাশিতে ঢোকে, সেদিন সংক্রান্তি। পরদিন সকাল থেকে নতুন বাংলা মাস। রাত ১২টার পরে ঢুকলে মাস শুরু হতে আরও এক দিন দেরি হয়। এখানে সূর্যের হিসেব সূর্যসিদ্ধান্ত মতে, আর মাস শুরুর নিয়মটি সিউয়েল ও দীক্ষিতের The Indian Calendar (১৮৯৬) বইয়ের ১২ পৃষ্ঠা থেকে। বাংলা মতে দিন শুরু হয় সূর্যোদয়ে, তাই ভোরের আগে পর্যন্ত আগের দিনের তারিখই চলে।',
  'Bangladesh’s calendar and India’s national calendar count their days in other ways, and can differ from this one.': 'বাংলাদেশের বাংলা ক্যালেন্ডার আর ভারতের সরকারি শকাব্দ ক্যালেন্ডারের নিয়ম আলাদা। তাই সেখানকার তারিখের সঙ্গে না-ও মিলতে পারে।',

  // Cards
  'Surya Siddhanta {0}, tr. Burgess': 'সূর্যসিদ্ধান্ত {0} (বার্জেসের ইংরেজি অনুবাদ থেকে)',
  'The band across the sky is its path through the year.': 'আকাশের এপার-ওপার যে পথটা আঁকা, সারা বছর সূর্য সেই পথেই চলে।',
  'It never strays far from the Sun, so look for it just after sunset or before sunrise.': 'সূর্যের কাছ থেকে কখনও বেশি দূরে যায় না। তাই সূর্য ডোবার ঠিক পরে বা ওঠার ঠিক আগে খুঁজতে হয়।',
  'The brightest of the planets. It stays near the Sun, as an evening or a morning star.': 'গ্রহদের মধ্যে সবচেয়ে উজ্জ্বল। সূর্যের কাছাকাছি থাকে। আমরা একেই সন্ধ্যাতারা বা শুকতারা বলে চিনি।',
  'The reddish one. It goes round the zodiac in about {0} years.': 'লালচে রঙের গ্রহ। রাশিচক্র একবার ঘুরে আসতে প্রায় {0} বছর লাগে।',
  'It goes round the zodiac in about {0} years, so it spends about a year in each rashi.': 'রাশিচক্র একবার ঘুরতে প্রায় {0} বছর লাগে। তাই এক-একটা রাশিতে মোটামুটি এক বছর করে থাকে।',
  'The slowest of the five planets. It goes round the zodiac in about {0} years.': 'পাঁচ গ্রহের মধ্যে সবচেয়ে ধীরে চলে। রাশিচক্র একবার ঘুরতে প্রায় {0} বছর লাগে।',
  'Not a body you can see. It is the point where the Moon’s path crosses the Sun’s going north. Eclipses happen when the Sun and Moon are near it or Ketu.':
    'রাহুকে চোখে দেখা যায় না। আকাশে চাঁদের পথ আর সূর্যের পথ দু’জায়গায় কাটাকাটি করে। যেখানে চাঁদ সূর্যের পথ পেরিয়ে উত্তরে যায়, সেই বিন্দুটাই রাহু। সূর্য আর চাঁদ রাহু বা কেতুর কাছাকাছি এলে গ্রহণ হয়।',
  'Not a body you can see. It is the point opposite Rahu, where the Moon’s path crosses the Sun’s going south. The Surya Siddhanta itself does not use the name Ketu.':
    'কেতুকেও চোখে দেখা যায় না। এটা রাহুর ঠিক উল্টো দিকের বিন্দু, যেখানে চাঁদ সূর্যের পথ পেরিয়ে দক্ষিণে যায়। সূর্যসিদ্ধান্তে অবশ্য কেতু নামটা নেই।',
  'Rises at {0}.': 'উদয়: {0}।', 'Sets at {0}.': 'অস্ত: {0}।', 'Below the horizon now.': 'এখন দিগন্তের নীচে।', 'Almost overhead.': 'প্রায় মাথার উপরে।',
  '{0}° up in the {1}.': '{1} আকাশে, দিগন্ত থেকে {0}° উপরে।', '{0}° up, {1}': '{0}° উপরে, {1}', '{0}° below, {1}': '{0}° নীচে, {1}',
  'In {0} nakshatra.': 'এখন {0} নক্ষত্রে।', 'In {0} nakshatra, moving backward against the stars (vakra).': 'এখন {0} নক্ষত্রে, বক্রী (তারাদের মধ্যে উল্টো দিকে চলছে)।',
  '{0}% lit, in the tithi {1}. It crosses one nakshatra in about a day.': 'এখন {1} তিথি। চাঁদের {0}% আলোয় ভরা। এক-একটা নক্ষত্র পেরোতে মোটামুটি এক দিন লাগে।',
  'Node of the Moon': 'চাঁদের পথের ছেদবিন্দু', 'Pole star': 'ধ্রুবতারা', Star: 'তারা', 'Junction star of the nakshatra': 'নক্ষত্রের যোগতারা',
  'The Surya Siddhanta ({0}) places it at {1}, on the Sun’s path itself.': 'সূর্যসিদ্ধান্ত ({0}) মতে এর জায়গা {1}, একেবারে সূর্যের পথের উপরে।',
  'The Surya Siddhanta ({0}) places it at {1}, {2} north of the Sun’s path.': 'সূর্যসিদ্ধান্ত ({0}) মতে এর জায়গা {1}, সূর্যের পথ থেকে {2} উত্তরে।',
  'The Surya Siddhanta ({0}) places it at {1}, {2} south of the Sun’s path.': 'সূর্যসিদ্ধান্ত ({0}) মতে এর জায়গা {1}, সূর্যের পথ থেকে {2} দক্ষিণে।',
  'The whole sky turns about this point. The site puts it exactly at the pole, as the verse has it.': 'গোটা আকাশ একে ঘিরে ঘোরে। শ্লোকে যেমন আছে, এখানেও ধ্রুবতারাকে ঠিক মেরুতে বসানো হয়েছে।',
  'A 28th nakshatra, outside the 27 equal parts.': '২৭ নক্ষত্রের বাইরে আরও একটি, আঠাশতম নক্ষত্র।',
  'Nakshatra {0} of 27': '২৭ নক্ষত্রের {0} নম্বর', 'From {0} to {1} on the Sun’s path.': 'সূর্যের পথে {0} থেকে {1} পর্যন্ত।',
  'In it now: {0}.': 'এখন এখানে আছে {0}।', 'None of the nine grahas is in it now.': 'নবগ্রহের কেউই এখন এখানে নেই।',
  Deity: 'দেবতা', Symbol: 'চিহ্ন', Name: 'নামের অর্থ', Group: 'শ্রেণি',
  '{0} h {1} min': '{0} ঘণ্টা {1} মিনিট', From: 'শুরু', To: 'শেষ', Length: 'মোট সময়', 'Table of positions': 'কোন গ্রহ কোথায়',
  'It ends at full moon.': 'এর শেষেই পূর্ণিমার চাঁদ পুরো হয়।', 'It ends at new moon.': 'এর শেষেই অমাবস্যা পূর্ণ হয়, তারপর নতুন চাঁদ।',
  'Shukla is the bright half of the month, while the Moon grows.': 'শুক্লপক্ষে চাঁদ রোজ একটু করে বাড়ে।',
  'Krishna is the dark half of the month, while the Moon shrinks.': 'কৃষ্ণপক্ষে চাঁদ রোজ একটু করে কমে।',
  'Tithi {0} of the 30 in a lunar month. During it the Moon goes from {1}° to {2}° ahead of the Sun.': 'চান্দ্রমাসের ৩০টি তিথির মধ্যে {0} নম্বর। এই সময়ে চাঁদ সূর্যের থেকে {1}° থেকে {2}° পর্যন্ত এগিয়ে যায়।',
  'A tithi is the time the Moon takes to gain 12° on the Sun. The two do not move at a steady speed, so some tithis are longer than others, and one can begin at any hour.':
    'চাঁদ সূর্যকে ছাড়িয়ে ১২° এগোলে এক তিথি পূর্ণ হয়। চাঁদ বা সূর্য কেউই সব সময় সমান বেগে চলে না। তাই কোনও তিথি লম্বা, কোনওটা ছোট, আর দিনে-রাতে যে কোনও সময়ে তিথি বদলাতে পারে।',
  'Nakshatra {0} of 27. During it the Moon goes from {1} to {2} along the sidereal zodiac.': '২৭ নক্ষত্রের মধ্যে {0} নম্বর। এই সময়ে চাঁদ রাশিচক্রের {1} থেকে {2} পর্যন্ত যায় (নিরয়ণ মতে)।',
  'The nakshatras are 27 equal parts of the Sun’s path, 13°20′ each. The strip shows which one the Moon is in. It crosses one in about a day.':
    'সূর্যের পথকে সমান ২৭ ভাগ করলে এক-একটা ভাগ এক-একটা নক্ষত্র, মাপ ১৩°২০′। চাঁদ কখন কোন নক্ষত্রে থাকে, সময়রেখায় তা-ই দেখানো হয়েছে। একটা পেরোতে মোটামুটি এক দিন লাগে।',

  // Table
  'None near this time': 'এই সময়ের আশপাশে নেই', '{0}, {1} {2}, from {3}': '{0}, {1} ({2}), {3} থেকে', 'In the sky': 'আকাশে কোথায়', Sidereal: 'স্ফুট (নিরয়ণ)', '{0}, ends {1}': '{0}, শেষ {1}',
  'Sunrise (modern)': 'সূর্যোদয় (আধুনিক হিসেব)', 'Tithi at that sunrise': 'সূর্যোদয়ের সময়ের তিথি', 'Sunset (modern)': 'সূর্যাস্ত (আধুনিক হিসেব)', Ayanamsha: 'অয়নাংশ',
  '{0}, by the Surya Siddhanta': '{0}, সূর্যসিদ্ধান্ত মতে', 'Numbers in use': 'কোন হিসেব চলছে',
  'Bija from Burgess (1860), after Bentley': 'বীজ-সংস্কার সহ (বার্জেস, ১৮৬০; বেন্টলির মতে)', 'Plain Surya Siddhanta (no bija)': 'মূল সূর্যসিদ্ধান্ত (বীজ-সংস্কার ছাড়া)',

  // Verses, put into Bengali from Burgess's English
  'One which moves swiftly passes through them in a short time…': 'যে দ্রুত চলে, সে অল্প সময়েই এগুলি পার হয়…',
  '…one which moves slowly, in a long time.': '…যে ধীরে চলে, তার লাগে দীর্ঘ সময়।',
  'From the number of their revolutions is derived their daily motion…': 'কে কতবার আবর্তন করে, সেই সংখ্যা থেকেই তাদের দৈনিক গতি জানা যায়…',
  'Forms of Time, of invisible shape, stationed in the zodiac (bhagana), called the conjunction (sighrocca), apsis (mandocca), and node (pata), are causes of the motion of the planets.':
    'শীঘ্রোচ্চ, মন্দোচ্চ ও পাত নামে কালের তিন অদৃশ্য মূর্তি রাশিচক্রে রয়েছেন। গ্রহদের গতির কারণ তাঁরাই।',
  '…being drawn away forward and backward, they proceed by a varying motion.': '…কখনও সামনে, কখনও পিছনে টান পড়ে বলে তাদের গতি সমান থাকে না।',
  'The motion of the planets is of eight kinds: retrograde (vakra), somewhat retrograde (anuvakra), transverse (kutila), slow (manda), very slow (mandatara), even (sama); also, very swift (sighratara), and swift (sighra).':
    'গ্রহের গতি আট রকম: বক্র, অনুবক্র, কুটিল, মন্দ, মন্দতর, সম, শীঘ্রতর ও শীঘ্র।',
  'In like manner, also, the node, Rahu, by its proper force, causes the deviation in latitude (vikshepa) of the moon and the other planets, northward and southward, from their point of declination (apakrama).':
    'তেমনই রাহু নামের পাতও নিজের শক্তিতে চন্দ্র ও অন্য গ্রহদের ক্রান্তির জায়গা থেকে উত্তরে বা দক্ষিণে সরিয়ে দেয়। একেই বলে বিক্ষেপ।',
  'By their movement, the revolution is accounted complete at the end of the asterism Revati.': 'চলতে চলতে রেবতী নক্ষত্রের শেষে পৌঁছলে তাদের এক আবর্তন পূর্ণ হয়।',
  'In both directions from Meru are two pole-stars (dhruvatara), fixed in the midst of the sky…': 'মেরুর দু’দিকে, আকাশের ঠিক মাঝখানে, দু’টি ধ্রুবতারা স্থির হয়ে আছে…',

  // About
  'About this sky': 'এই আকাশ সম্পর্কে',
  'The Sun, Moon, planets, Rahu and Ketu are placed by the Surya Siddhanta, a classical Sanskrit work of astronomy, as translated by Ebenezer Burgess in 1860.':
    'এখানে সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতুর অবস্থান দেখানো হয়েছে সূর্যসিদ্ধান্ত মতে। এটি সংস্কৃতে লেখা প্রাচীন জ্যোতির্বিজ্ঞানের বই। আমরা এবেনেজার বার্জেসের ১৮৬০ সালের ইংরেজি অনুবাদ ধরে হিসেব করেছি।',
  'Bija is a later correction to the numbers in the text. In this set it changes the Moon’s apogee, which moves tithi times by up to about 20 minutes, and the motions of Mercury, Venus, Jupiter, Saturn, Rahu and Ketu. Which bija Bengal’s panjikas use has not been confirmed. Both sets include bhujantara, a correction for the Sun’s uneven motion, as verse ii. 46 directs.':
    'মূল বইয়ের সংখ্যাগুলো পরে সামান্য শুধরে নেওয়া হয়েছিল। তারই নাম বীজ-সংস্কার। এখানকার বীজে চাঁদের মন্দোচ্চ বদলায়, তাতে তিথির সময় ২০ মিনিট পর্যন্ত এদিক-ওদিক হয়। বুধ, শুক্র, বৃহস্পতি, শনি, রাহু আর কেতুর গতিও একটু বদলায়। বাংলার পঞ্জিকাগুলো ঠিক কোন বীজ মানে, তা নিশ্চিত করে জানা যায়নি। সূর্যের গতি সমান নয় বলে ২.৪৬ শ্লোকে ভুজান্তর নামে আর একটি সংস্কারের কথা আছে। দু’রকম হিসেবেই সেটা ধরা হয়েছে।',
  'What you are seeing': 'কী কী দেখছেন',
  'Drag to look around, pinch to zoom, and tap anything to learn what it is. Tap an empty part of the sky to clear the screen, and again to bring the controls back.':
    'টেনে চারপাশ দেখুন, দু’আঙুলে কাছে আনুন বা দূরে সরান। কোনও কিছুর কথা জানতে হলে তার উপর আঙুল ছোঁয়ান। আকাশের ফাঁকা জায়গায় ছোঁয়ালে সব বোতাম সরে গিয়ে শুধু আকাশ থাকে। আর একবার ছোঁয়ালে বোতাম ফিরে আসে।',
  'The stars with names are those the Surya Siddhanta places itself': 'যে তারাগুলোর নাম লেখা, সেগুলোর কথা সূর্যসিদ্ধান্তেই আছে',
  ', in its eighth chapter: the junction star of each nakshatra, Abhijit, and seven more such as Agastya. A thread joins each to its place on the Sun’s path. Dhruva stands at the pole. They stay, translucent, by day.':
    ' (অষ্টম অধ্যায়ে)। প্রতিটি নক্ষত্রের যোগতারা, অভিজিৎ, আর অগস্ত্যের মতো আরও সাতটি তারা। সূর্যের পথে যার যেখানে জায়গা, সেখান থেকে তারাটি পর্যন্ত একটা সরু রেখা টানা আছে। ধ্রুবতারা আছে মেরুতে। দিনের আলোতেও এদের আবছা দেখা যায়।',
  'The faint stars and the Milky Way behind them are only a background. They come from a modern catalogue, have no names here, and show at night.':
    'পিছনের আবছা তারাগুলো আর ছায়াপথ শুধু সাজানোর জন্য। এগুলো আধুনিক তারার তালিকা থেকে নেওয়া, তাই নাম লেখা নেই। শুধু রাতেই দেখা যায়।',
  'lists the day’s tithi, nakshatra, yoga and karana, with Barbela, Kalbela and the like.': 'বোতাম টিপলে সেদিনের তিথি, নক্ষত্র, যোগ, করণ, বারবেলা, কালবেলা সব পাবেন।',
  'turns the sky to any date, time and town.': 'বোতাম টিপে যে কোনও তারিখ, সময় ও শহরের আকাশ দেখতে পারেন।',
  'takes you round the Moon, planets and stars that are up after dark.': 'বোতাম টিপলে সন্ধের পর আকাশে যা যা থাকবে, চাঁদ, গ্রহ, তারা, একে একে দেখিয়ে দেবে।',
  'Tap the time to open the time strip. It shows the tithis, with the Moon’s nakshatras below them.': 'নীচে যেখানে সময় লেখা, সেখানে ছোঁয়ালে সময়রেখা খোলে। উপরের সারিতে তিথি, নীচের সারিতে চাঁদের নক্ষত্র।',
  'As in a planetarium, the sky is dark even by day. The sun button at the top switches daylight on.': 'তারামণ্ডলের মতো এখানে দিনের বেলাতেও আকাশ অন্ধকার। দিনের আলো দেখতে চাইলে উপরের সূর্য আঁকা বোতামটা টিপুন।',
  'The band across the sky is the path of the Sun, divided into the 27 nakshatras. The Moon’s own is brighter.': 'আকাশের এপার-ওপার যে চওড়া পথটা দেখছেন, সেটা সূর্যের পথ, ২৭ নক্ষত্রে ভাগ করা। চাঁদ এখন যে নক্ষত্রে, সেটা বেশি উজ্জ্বল।',
  'The broken line beside it runs from the Sun to the Moon. Each piece is one tithi, 12° long, and the red piece is the tithi now running.':
    'তার পাশের কাটা কাটা রেখাটা সূর্য থেকে চাঁদ পর্যন্ত গেছে। এক-একটা টুকরো এক-একটা তিথি, মাপ ১২°। লাল টুকরোটা এখনকার তিথি।',
  'The ground is see-through, so you can find what has set.': 'মাটির ভিতর দিয়েও দেখা যায়, তাই যা অস্ত গেছে তা-ও খুঁজে পাবেন।',
  'How far to trust it': 'কতটা ভরসা করা যায়',
  'The nine grahas and the named stars stand where the Surya Siddhanta puts them, so they are not exactly where you will see them. In the 2020s the Sun is up to about 2° off, Jupiter 1°, the Moon and Saturn 5°, Mercury 6°, Mars 7° and Venus 13°. The turning of the sky, the horizon, and sunrise in the table are modern.':
    'নবগ্রহ আর নাম লেখা তারাগুলোকে বসানো হয়েছে সূর্যসিদ্ধান্ত মতে। তাই সত্যিকারের আকাশে ঠিক সেই জায়গায় দেখবেন না, একটু সরে থাকবে। এই দশকে (২০২০-২০২৯) সূর্যের তফাত ২° পর্যন্ত, বৃহস্পতির ১°, চাঁদ ও শনির ৫°, বুধের ৬°, মঙ্গলের ৭° আর শুক্রের ১৩°। আকাশের ঘোরা, দিগন্ত আর সূর্যোদয়ের হিসেব আধুনিক।',
  'The Sun, Moon and planets are drawn far larger than life. Rahu and Ketu are points, drawn as rings.': 'ভালো করে দেখা যাতে যায়, তাই সূর্য, চাঁদ আর গ্রহদের আসলের চেয়ে অনেক বড় করে আঁকা হয়েছে। রাহু ও কেতু আসলে বিন্দু, গোল দাগ দিয়ে দেখানো।',
  'Rising and setting times leave out the bending of light by the air, which shifts them by a few minutes.': 'গ্রহ-তারার উদয়-অস্তের সময়ে কয়েক মিনিটের হেরফের থাকবে। বাতাসে আলো একটু বেঁকে যায়, সেটা এই হিসেবে ধরা হয়নি।',
  'The deities and symbols of the nakshatras are from Burgess’s notes, and those of the tithis from the Brihat Samhita. Each panel names its page. Other books can differ.':
    'নক্ষত্রের দেবতা ও চিহ্ন বার্জেসের টীকা থেকে নেওয়া, তিথির দেবতা বৃহৎসংহিতা থেকে। কোন পৃষ্ঠা, তা সঙ্গেই লেখা আছে। অন্য বইয়ে অন্য রকম থাকতে পারে।',
  'Barbela, Kalbela and the like are from Raghunandana’s Jyotistattva. The Panjika panel names the page.': 'বারবেলা, কালবেলা ইত্যাদি রঘুনন্দনের জ্যোতিস্তত্ত্ব থেকে। কোন পৃষ্ঠা, তা পঞ্জিকার পাতায় লেখা আছে।',
  'The verses are from Burgess’s translation. The days of the Kali Yuga are counted from midnight at Ujjain.': 'শ্লোকগুলো বার্জেসের ইংরেজি অনুবাদ থেকে বাংলা করা, সরাসরি সংস্কৃত থেকে নয়। কলিযুগের দিন গোনা হয়েছে উজ্জয়িনীর মাঝরাত থেকে।',
  Privacy: 'গোপনীয়তা',
  'This site uses no analytics, trackers or accounts, and sends nothing you enter anywhere. A birth date, time and place stay in this tab and go when you leave the page. Your location is read only when you ask, is kept only in this tab, and is dropped when you leave the page. GitHub hosts the site, so GitHub can see visitors’ IP addresses.':
    'আপনি কী করছেন, এই সাইট তার কোনও হিসেব রাখে না। অ্যাকাউন্টও খুলতে হয় না। আপনি যা লেখেন, কোথাও পাঠানো হয় না। জন্মের তারিখ, সময় আর জায়গা শুধু এই ট্যাবেই থাকে, পাতা ছেড়ে গেলেই মুছে যায়। লোকেশন নেওয়া হয় শুধু আপনি বললে, আর সেটাও পাতা ছাড়লে মুছে যায়। তবে সাইটটা GitHub-এ রাখা, তাই কোন IP ঠিকানা থেকে কেউ দেখছেন, GitHub তা জানতে পারে।',
  Sources: 'কোথা থেকে নেওয়া',
  'Every number and its verse is listed in the': 'কোন সংখ্যা কোন শ্লোক থেকে নেওয়া, তার পুরো তালিকা', sources: 'এখানে', '. The': '।',
  'comparison with published tithi times': 'প্রকাশিত তিথির সময়ের সঙ্গে তুলনা',
  'shows how close the results come. Stars, fonts, city coordinates and software are credited in the': 'পড়লে বোঝা যাবে, হিসেব কতটা মেলে। তারা, হরফ, শহরের তালিকা আর সফটওয়্যার কোথা থেকে নেওয়া, তা আছে', licences: 'এই পাতায়',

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
  'From Burgess’s notes (1860), p. {0}, not from the verses.': 'বার্জেসের টীকা (১৮৬০), পৃ. {0} থেকে। মূল শ্লোকে এ কথা নেই।',
  'The name is from Monier-Williams’s dictionary (1899), p. 718. The rest is from Burgess’s notes (1860), p. 333-334.': 'নামের অর্থ মনিয়ের-উইলিয়ামসের অভিধান (১৮৯৯), পৃ. ৭১৮ থেকে। বাকিটা বার্জেসের টীকা (১৮৬০), পৃ. ৩৩৩-৩৩৪ থেকে।',
  'The deity is from the Taittiriya Sanhita iv. 4. 10, tr. Keith (1914), p. 349. The rest is from Burgess’s notes (1860), p. 335.': 'দেবতার নাম তৈত্তিরীয় সংহিতা ৪.৪.১০ থেকে (কীথের অনুবাদ, ১৯১৪, পৃ. ৩৪৯)। বাকিটা বার্জেসের টীকা (১৮৬০), পৃ. ৩৩৫ থেকে।',
  'Bhattotpala’s commentary says the dark half has the same lords (ed. Dvivedi, 1897, p. 1163).': 'ভট্টোৎপলের টীকায় আছে, কৃষ্ণপক্ষের তিথিতেও একই দেবতা (দ্বিবেদী সম্পাদিত, ১৮৯৭, পৃ. ১১৬৩)।',
  'From the Brihat Samhita of Varahamihira, ch. 99, v. 1-2, tr. Chidambaram Iyer (1885), p. 232.': 'বরাহমিহিরের বৃহৎসংহিতা, ৯৯ অধ্যায়, শ্লোক ১-২ থেকে (চিদম্বরম আইয়ারের অনুবাদ, ১৮৮৫, পৃ. ২৩২)।',
  'The word means “reddish, red”. The books read do not say why these stars have it': 'কথাটার মানে “লালচে, লাল”। এই তারাদের এমন নাম কেন, যে বইগুলো দেখা হয়েছে তাতে লেখা নেই',
  'The Ashvins': 'অশ্বিনীকুমারদ্বয়', 'A horse’s head': 'ঘোড়ার মাথা', '“The two horsemen”': '“দুই ঘোড়সওয়ার”',
  'Yama, ruler of the world of departed spirits': 'যম, মৃতদের লোকের রাজা', 'The yoni': 'যোনি', 'From bhar, “carry”. An older form means “bearer away”': '“ভৃ” ধাতু থেকে, মানে “বহন করা”। পুরোনো রূপটির মানে “যে বয়ে নিয়ে যায়”',
  'Agni, god of fire': 'অগ্নি', 'A razor, or a flame': 'ক্ষুর, বা আগুনের শিখা', 'Doubtful. Perhaps from kart, “cut”': 'নিশ্চিত নয়। হয়তো “কৃৎ” ধাতু থেকে, মানে “কাটা”',
  'Prajapati, lord of created beings': 'প্রজাপতি, সৃষ্টির অধীশ্বর', 'A wagon, or a temple': 'গরুর গাড়ি (শকট), বা মন্দির', '“Ruddy”, from the colour of its chief star': '“লালচে”, এর প্রধান তারাটির রং দেখে',
  'Soma, the Moon': 'সোম, মানে চাঁদ', 'An antelope’s head': 'হরিণের মাথা', '“Antelope’s head”': '“হরিণের মাথা”',
  'Rudra, the storm-god': 'রুদ্র, ঝড়ের দেবতা', 'A gem': 'মণি', '“Moist”': '“ভেজা, আর্দ্র”',
  'Aditi, mother of the Adityas': 'অদিতি, আদিত্যদের মা', 'A house': 'ঘর', 'From punar, “again”, and vasu, “good, brilliant”': '“পুনঃ” মানে “আবার”, “বসু” মানে “ভালো, উজ্জ্বল”',
  'Brihaspati, priest and teacher of the gods': 'বৃহস্পতি, দেবতাদের পুরোহিত ও গুরু', 'A crescent, or an arrow': 'চাঁদের ফালি, বা তির', 'From push, “nourish, thrive”': '“পুষ্” ধাতু থেকে, মানে “পুষ্ট করা, বেড়ে ওঠা”',
  'The serpents (sarpas)': 'সর্প, মানে নাগেরা', 'A wheel': 'চাকা', '“Entwiner, embracer”': '“যে জড়িয়ে ধরে”',
  'The Fathers (pitris)': 'পিতৃপুরুষেরা', '“Mighty”': '“শক্তিমান”', 'Bhaga, one of the Adityas': 'ভগ, আদিত্যদের একজন', 'A couch or bed': 'খাট বা বিছানা', 'Aryaman, one of the Adityas': 'অর্যমা, আদিত্যদের একজন',
  'Savitar, the Sun': 'সবিতা, মানে সূর্য', 'A hand': 'হাত', '“Hand”': '“হাত”', 'Tvashtar, the shaper': 'ত্বষ্টা, দেবতাদের কারিগর', 'A pearl, or a lamp': 'মুক্তো, বা প্রদীপ', '“Brilliant”': '“উজ্জ্বল”',
  Vayu: 'বায়ু', 'A coral bead, gem or pearl': 'প্রবাল, মণি বা মুক্তো', 'Said to mean “sword”': 'শোনা যায়, মানে “তলোয়ার”', 'Indra and Agni': 'ইন্দ্র ও অগ্নি', 'A decorated gateway (torana)': 'সাজানো তোরণ', '“Having spreading branches”': '“যার ডালপালা ছড়ানো”',
  'Mitra, one of the Adityas': 'মিত্র, আদিত্যদের একজন', 'A row, perhaps of oblations': 'একটা সারি, হয়তো পুজোর নৈবেদ্যের', '“Success”': '“সাফল্য”', 'Indra, god of the clear sky': 'ইন্দ্র, পরিষ্কার আকাশের দেবতা', 'A ring, or an ear-ring': 'আংটি, বা কানের দুল', '“Oldest”': '“সবার বড়”',
  'Nirriti, “calamity”': 'নির্ঋতি, মানে “অমঙ্গল”', 'A lion’s tail': 'সিংহের লেজ', '“Root”': '“মূল, শিকড়”', 'The waters (apas)': 'জল (অপ্)', 'A bed or couch, or an elephant’s tusk': 'খাট, বা হাতির দাঁত', '“Former”, and “unsubdued”': '“পূর্ব” মানে “আগের”, “অষাঢ়া” মানে “যাকে হারানো যায় না”',
  'The collective gods (vishve devas)': 'বিশ্বদেবেরা', '“Latter”, and “unsubdued”': '“উত্তর” মানে “পরের”, “অষাঢ়া” মানে “যাকে হারানো যায় না”', Vishnu: 'বিষ্ণু', 'Three footsteps, for the three steps of Vishnu': 'তিনটি পায়ের ছাপ, বিষ্ণুর তিন পা ফেলার চিহ্ন', '“Hearing, ear”': '“শোনা, কান”',
  'The Vasus': 'বসুরা', 'A drum': 'মৃদঙ্গ', 'From dhanin, “wealthy”': '“ধনিন্” থেকে, মানে “ধনী”', 'Varuna, god of the waters': 'বরুণ, জলের দেবতা', 'A circle': 'গোল', '“Having a hundred physicians”': '“যার একশো বৈদ্য আছে”',
  'Aja Ekapat, the “one-footed goat”': 'অজ একপাদ, মানে “একপেয়ে ছাগল”', 'A couch or bed, or a two-faced figure': 'খাট, বা দু’মুখো মূর্তি', '“Former”, with bhadra, “beautiful, happy”, and pada, “foot”': '“পূর্ব” মানে “আগের”, “ভদ্র” মানে “সুন্দর, শুভ”, “পদ” মানে “পা”',
  'Ahi Budhnya, the “bottom-snake”': 'অহির্বুধ্ন্য, মানে “অতলের সাপ”', 'Twins or a two-faced figure, or a couch or bed': 'যমজ, বা দু’মুখো মূর্তি, বা খাট', '“Latter”, with bhadra, “beautiful, happy”, and pada, “foot”': '“উত্তর” মানে “পরের”, “ভদ্র” মানে “সুন্দর, শুভ”, “পদ” মানে “পা”',
  'Pushan, the prosperer': 'পূষা, যিনি সমৃদ্ধি দেন', '“Wealthy, abundant”': '“ধনী, ভরপুর”', Brahma: 'ব্রহ্মা', 'A triangle': 'ত্রিভুজ', '“Conquering”': '“যে জয় করে”',
  Vidhata: 'বিধাতা', Hari: 'হরি', Yama: 'যম', 'The Moon': 'চন্দ্র', Subrahmanya: 'সুব্রহ্মণ্য (কার্তিকেয়)', Indra: 'ইন্দ্র', Dharma: 'ধর্ম', Shiva: 'শিব', Savitar: 'সবিতা', Manmatha: 'মন্মথ', Kali: 'কলি', 'The Vishvedevas': 'বিশ্বদেবেরা', 'The Pitris': 'পিতৃপুরুষেরা',
  Nanda: 'নন্দা', Bhadra: 'ভদ্রা', Vijaya: 'বিজয়া', Rikta: 'রিক্তা', Purna: 'পূর্ণা',

  // Dates
  Sunday: 'রবিবার', Monday: 'সোমবার', Tuesday: 'মঙ্গলবার', Wednesday: 'বুধবার', Thursday: 'বৃহস্পতিবার', Friday: 'শুক্রবার', Saturday: 'শনিবার',
  'date: Sun': 'রবি', 'date: Mon': 'সোম', 'date: Tue': 'মঙ্গল', 'date: Wed': 'বুধ', 'date: Thu': 'বৃহস্পতি', 'date: Fri': 'শুক্র', 'date: Sat': 'শনি',
  'date: Jan': 'জানুয়ারি', 'date: Feb': 'ফেব্রুয়ারি', 'date: Mar': 'মার্চ', 'date: Apr': 'এপ্রিল', 'date: May': 'মে', 'date: Jun': 'জুন', 'date: Jul': 'জুলাই', 'date: Aug': 'আগস্ট', 'date: Sep': 'সেপ্টেম্বর', 'date: Sept': 'সেপ্টেম্বর', 'date: Oct': 'অক্টোবর', 'date: Nov': 'নভেম্বর', 'date: Dec': 'ডিসেম্বর',
  January: 'জানুয়ারি', February: 'ফেব্রুয়ারি', March: 'মার্চ', April: 'এপ্রিল', May: 'মে', June: 'জুন', July: 'জুলাই', August: 'আগস্ট', September: 'সেপ্টেম্বর', October: 'অক্টোবর', November: 'নভেম্বর', December: 'ডিসেম্বর',

  // Places
  Kanchrapara: 'কাঁচরাপাড়া', Bengaluru: 'বেঙ্গালুরু', Bhubaneswar: 'ভুবনেশ্বর', Chennai: 'চেন্নাই', Delhi: 'দিল্লি', Dhaka: 'ঢাকা', Dubai: 'দুবাই', Guwahati: 'গুয়াহাটি', Hyderabad: 'হায়দ্রাবাদ', Kathmandu: 'কাঠমান্ডু', Kolkata: 'কলকাতা',
  London: 'লন্ডন', Mumbai: 'মুম্বই', Nabadwip: 'নবদ্বীপ', 'New York': 'নিউ ইয়র্ক', Puri: 'পুরী', Singapore: 'সিঙ্গাপুর', Sydney: 'সিডনি', Toronto: 'টরন্টো', Ujjain: 'উজ্জয়িনী', Varanasi: 'বারাণসী', Vrindavan: 'বৃন্দাবন',
  'West Bengal': 'পশ্চিমবঙ্গ', Tripura: 'ত্রিপুরা', Assam: 'আসাম', Jharkhand: 'ঝাড়খণ্ড', Bihar: 'বিহার', Odisha: 'ওড়িশা',
};
