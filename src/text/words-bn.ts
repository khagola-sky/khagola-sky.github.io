/**
 * The Bengali of the site. The key is the English as it stands in the code or
 * in index.html. tests/text/words.test.ts fails when one is missing.
 * Plain spoken Bengali, as in West Bengal, not word for word from the English.
 * Written by Claude. The owner reads it: see docs/PLAN.md.
 */
export const WORDS: Readonly<Record<string, string>> = {
  // The screen
  'Khagola: a planetarium of the Surya Siddhanta': 'খগোল: সূর্যসিদ্ধান্তের আকাশ',
  Khagola: 'খগোল',
  'Khagola: today’s sky, tithi and nakshatra by the Surya Siddhanta': 'খগোল: সূর্যসিদ্ধান্ত মতে আজকের আকাশ, তিথি ও নক্ষত্র',
  'See the sky now by the Surya Siddhanta: the Sun, Moon, planets, Rahu and Ketu among the 27 nakshatras, with today’s tithi, nakshatra and panjika.':
    'সূর্যসিদ্ধান্ত মতে আজকের আকাশ। সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতু এখন কোথায়, আজকের তিথি, নক্ষত্র আর পঞ্জিকা, এক জায়গায় দেখুন।',
  'See where the Sun, Moon and planets are now, with today’s tithi and nakshatra.':
    'সূর্য, চন্দ্র আর গ্রহেরা এখন কোথায়, আজ কোন তিথি, কোন নক্ষত্র, দেখে নিন।',
  'A crescent Moon and planets along the Sun’s path in a starry sky, beside the name Khagola':
    'তারাভরা আকাশে সূর্যের পথ ধরে এক ফালি চাঁদ আর গ্রহেরা, পাশে লেখা খগোল',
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
  'Calculated by the Surya Siddhanta.': 'সূর্যসিদ্ধান্ত মতে হিসেব করা।',
  'Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).': 'ছাপা গুপ্তপ্রেস পঞ্জিকার (১৯৮৯-৯০) সঙ্গে মিলিয়ে তিথির সময়ে তফাত ৮ মিনিটের মধ্যে।',
  'For vrata and puja, follow your own panjika.': 'ব্রত আর পুজোর জন্য নিজের পঞ্জিকা মেনে চলুন।',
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

  // Live location
  'Live location': 'লাইভ লোকেশন', 'Stop live location': 'লাইভ লোকেশন বন্ধ করুন',
  'Live location is on. Finding you': 'লাইভ লোকেশন চালু। আপনাকে খোঁজা হচ্ছে',
  'Live location, within about {0}': 'লাইভ লোকেশন, মোটামুটি {0} মধ্যে', '{0} m': '{0} মিটারের', '{0} km': '{0} কিলোমিটারের',
  'Live, finding you': 'লাইভ, আপনাকে খোঁজা হচ্ছে', 'Live, within {0}': 'লাইভ, {0} মধ্যে',
  'Updated at {0}': 'শেষ নেওয়া হয়েছে {0}',
  'Last read at {0}. Not being accessed now': 'শেষ নেওয়া হয়েছে {0}। এখন আর নেওয়া হচ্ছে না',
  'Your device cannot find its location just now. It keeps trying. Near a window or outdoors is best.': 'এই মুহূর্তে লোকেশন পাওয়া যাচ্ছে না। চেষ্টা চলছে। জানলার কাছে বা খোলা জায়গায় গেলে সুবিধে হবে।',
  'Live location needs your OK': 'লাইভ লোকেশন চালু করতে আপনার সম্মতি চাই', 'It stays off until you accept.': 'আপনি রাজি না হওয়া পর্যন্ত এটা বন্ধই থাকবে।',
  'You need to accept it first': 'আগে আপনাকে রাজি হতে হবে',
  'It keeps the sky set to where you are as you move. It rests while the screen is off, or while you are in another tab, another app or Cosmos, and goes on when you come back to the sky. Unless you are travelling, ‘Use my location’ is enough.':
    'আপনি যেখানে যান, আকাশটাও সেই জায়গার মতো করে বদলে যায়। স্ক্রিন বন্ধ থাকলে, অন্য ট্যাবে বা অ্যাপে গেলে, কিংবা ব্রহ্মাণ্ড দেখার সময় এটা থেমে থাকে। আকাশে ফিরে এলে আবার চলে। পথে না থাকলে ‘আমার লোকেশন ব্যবহার করুন’-ই যথেষ্ট।',
  'How often:': 'কতবার:', 'as often as your device allows, often about once a second, until you stop it.': 'আপনার ফোন যত ঘনঘন দিতে পারে, অনেক সময় সেকেন্ডে একবার। আপনি বন্ধ না করা পর্যন্ত চলতেই থাকে।',
  'How exact:': 'কতটা সঠিক:', 'as exact as your device can be. Your precise spot is used, not rounded to 1 km.': 'আপনার ফোন যতটা সঠিকভাবে পারে। এখানে ১ কিলোমিটারের মাপে নয়, আপনি ঠিক যেখানে আছেন সেই জায়গাটাই নেওয়া হয়।',
  'Battery:': 'ব্যাটারি:', 'it will run down noticeably faster, because GPS stays on.': 'GPS সারাক্ষণ চালু থাকে, তাই চার্জ বেশ তাড়াতাড়ি ফুরোবে।',
  'Heat:': 'গরম হওয়া:', 'your phone may get warm, more so in the sun, while charging, or with the camera open. If it gets hot, stop.': 'ফোন গরম হতে পারে। রোদে, চার্জে বসানো থাকলে বা ক্যামেরা খোলা থাকলে আরও বেশি। খুব গরম হয়ে গেলে বন্ধ করে দিন।',
  'I accept, turn it on': 'আমি রাজি, চালু করুন',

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
  'Tithi, nakshatra, yoga and karana are counted as in the Surya Siddhanta, ii. 64-69, from the places of the Sun and Moon by the reckoning you choose. Where that text puts the karana Naga before Chatushpada, panjikas in use have them the other way round.': 'তিথি, নক্ষত্র, যোগ ও করণ গোনা হয় সূর্যসিদ্ধান্তের ২.৬৪-৬৯ শ্লোকের নিয়মে। সূর্য আর চাঁদ কোথায় আছে, তা ধরা হয় আপনার বেছে নেওয়া হিসেবে। ওই বইয়ে নাগ করণ আগে, চতুষ্পাদ পরে। চলতি পঞ্জিকায় ঠিক উল্টো।',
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
  'Reckoned by Drik Siddhanta. Another panjika may differ, most of all when the birth is close to a change.': 'হিসেব দৃকসিদ্ধান্ত মতে। তিথি বা নক্ষত্র বদলানোর কাছাকাছি সময়ে জন্ম হলে অন্য পঞ্জিকায় আলাদা দেখাতে পারে।',

  // Tithi birthdays
  'Tithi birthday': 'তিথি মতে জন্মদিন', 'All tithi birthdays': 'সব ক’টা তারিখ', 'Back to the birth sky': 'জন্মের আকাশে ফিরুন', 'Already past': 'যেগুলো পেরিয়ে গেছে',
  '{0} of the lunar month {1}': 'চান্দ্র {1} মাসের {0}', '{0} in the Bengali month {1}': 'বাংলা {1} মাসের {0}', '{0}: lunar {1}, Bengali {2}': '{0}: চান্দ্র {1}, বাংলা {2}',
  'By both months': 'দুই মাসের হিসেবেই', 'By the lunar month': 'চান্দ্র মাস ধরে', 'By the Bengali month': 'বাংলা মাস ধরে',
  'The lunar month {0} comes twice that year. This is in the second, the natural one, not in the extra (adhika) one.': 'সে বছর চান্দ্র {0} মাস দুবার আসে। এটা দ্বিতীয়টার, মানে শুদ্ধ মাসের তারিখ, অধিক মাসের নয়।',
  'That year the lunar month {0} is one with the month before it (kshaya).': 'সে বছর চান্দ্র {0} মাস আগের মাসের সঙ্গে মিশে গেছে (ক্ষয় মাস)।',
  'That year the Sun changes rashi close to a new moon. Another panjika may count the months differently, and give a date about a month away.': 'সে বছর সূর্য রাশি বদলায় অমাবস্যা শেষ হওয়ার কাছাকাছি সময়ে। তাই অন্য পঞ্জিকায় মাসের হিসেব আলাদা হতে পারে, তারিখও প্রায় এক মাস এ দিক ও দিক হতে পারে।',
  'In the Bengali month {0} of {1} the tithi has no day, so only this date is given.': '{1} সালের বাংলা {0} মাসে এই তিথির কোনও দিন পড়ে না, তাই শুধু এই তারিখটাই দেওয়া হল।',
  'By the Dharmasindhu it is {0}.': 'ধর্মসিন্ধু মতে দিনটা {0}।',
  'It runs at two sunrises. The day is chosen by the Dharmasindhu.': 'তিথিটা দুটো সূর্যোদয়ে থাকে। তাই দিনটা ধর্মসিন্ধু মতে বাছা।',
  'The tithi comes twice in the Bengali month {0} that year.': 'সে বছর বাংলা {0} মাসে তিথিটা দুবার আসে।',
  'How the day is chosen': 'দিনটা কী ভাবে ঠিক হয়',
  'A tithi birthday is the day on which the tithi of the birth comes round again. Some families count it by the lunar month, and some by the Bengali month, so both are given.':
    'জন্মের সময় যে তিথি ছিল, প্রতি বছর সেই তিথি যেদিন ফিরে আসে, সেটাই তিথি মতে জন্মদিন। কোনও বাড়িতে চান্দ্র মাস ধরা হয়, কোনও বাড়িতে বাংলা মাস। তাই দুটোই দেওয়া আছে।',
  'The lunar month runs from new moon to new moon. When a month comes twice in a year, the birthday is kept in the natural month, not in the extra (adhika) one.':
    'এক অমাবস্যার শেষ থেকে পরের অমাবস্যার শেষ পর্যন্ত এক চান্দ্র মাস। কোনও বছর একই মাস দুবার এলে জন্মদিন ধরা হয় শুদ্ধ মাসে, অধিক মাসে নয়।',
  'The date is the day at whose sunrise the tithi is running, at your place now, not at the place of birth. This is the rule of the Nirnayasindhu. If the tithi runs at no sunrise, it is the day in which it begins.':
    'যেদিন সূর্যোদয়ের সময় তিথিটা থাকে, সেই দিনটাই ধরা হয়েছে। এই সূর্যোদয় জন্মস্থানের নয়, আপনি এখন যে জায়গা বেছে রেখেছেন সেখানকার। নিয়মটা নির্ণয়সিন্ধুর। কোনও সূর্যোদয়েই তিথিটা না থাকলে যেদিন শুরু হয়, সেই দিন।',
  'Another old book, the Dharmasindhu, first looks for the day that has the nakshatra of the birth as well. Otherwise it takes the day before, if the tithi ends within 96 minutes of sunrise. Where that gives another day, it is shown too.':
    'আর একটা পুরনো বই ধর্মসিন্ধু আগে দেখে কোন দিন জন্মের নক্ষত্রটাও আছে। তাতে ঠিক না হলে, সূর্যোদয়ের ৯৬ মিনিটের মধ্যে তিথি শেষ হয়ে গেলে আগের দিনটা নেয়। তাতে অন্য দিন এলে সেটাও লেখা আছে।',
  'We found no old rule for a tithi that comes twice in a Bengali month, or has no day in it. The page shows both days, or says that there is none.':
    'বাংলা মাসে তিথিটা দুবার এলে, বা একবারও না এলে কী করতে হয়, তার কোনও পুরনো নিয়ম আমরা পাইনি। তাই দুবার এলে দুটো দিনই দেওয়া আছে, আর না এলে সেটা বলে দেওয়া আছে।',
  'The birth was in an extra (adhika) month. In other years the birthday is kept in the natural month of that name.': 'জন্ম অধিক মাসে। প্রতি বছর জন্মদিন ধরা হয় ওই নামের শুদ্ধ মাসে।',
  'The time of birth is not known, and more than one tithi ran that day. Each is given with its dates.': 'জন্মের সময় জানা নেই, আর সেদিন একটার বেশি তিথি ছিল। তাই প্রতিটার তারিখ আলাদা করে দেওয়া আছে।',

  // When a sky returns
  'When will this sky return?': 'এই আকাশ আবার কবে ফিরবে?', 'Back to the sky you asked about': 'যে আকাশের কথা জানতে চেয়েছিলেন, সেখানে ফিরুন',
  'This tells only where the grahas stand. It is not a prediction.': 'এতে শুধু গ্রহেরা কোথায় আছে সেটুকুই বলা। এটা ভবিষ্যদ্বাণী নয়।',
  'What counts as a return': 'কাকে ফিরে আসা বলছি',
  'Brihaspati and Shani are the slowest, so a sky counts as back when both stand in the same rashis again. That is about once in 60 years. Within that time, the day on which most of the other grahas match is taken.':
    'সবচেয়ে ধীরে চলে বৃহস্পতি আর শনি। তাই এই দুটো আবার একই রাশিতে এলে ধরা হয় আকাশটা ফিরেছে। মোটামুটি ৬০ বছরে একবার এমন হয়। সেই সময়ের মধ্যে যেদিন বাকি গ্রহ সবচেয়ে বেশি মেলে, সেই দিনটাই নেওয়া হয়েছে।',
  'Each day is looked at, at the same hour, from 1600 to 2400. Where days match equally well, Rahu counts first, then Mangala, Surya, Shukra, Budha and Chandra. This rule is the site’s own, not from an old book.': '১৬০০ থেকে ২৪০০ সাল পর্যন্ত প্রতিদিন ওই একই সময়ে আকাশ মিলিয়ে দেখা হয়। একাধিক দিন সমান মিললে আগে রাহু, তার পর মঙ্গল, সূর্য, শুক্র, বুধ আর চন্দ্র ধরা হয়। এ নিয়ম এই সাইটের নিজের, কোনও পুরনো বইয়ের নয়।',
  '{0} of {1} grahas in the same rashis': '{1}টার মধ্যে {0}টা গ্রহ একই রাশিতে', '{0} years before': '{0} বছর আগে', '{0} years after': '{0} বছর পরে',
  'A return of this sky': 'এই আকাশের ফিরে আসা', 'Same rashi': 'একই রাশিতে', 'Same rashi: {0}': 'একই রাশিতে: {0}', 'Elsewhere: {0}': 'অন্য রাশিতে: {0}',
  '{0}, not {1}': '{0}, {1} নয়', '{0} in {1}': '{0} ({1})', 'All returns': 'সব ফিরে আসা',
  'The closest match after it': 'পরে সবচেয়ে বেশি মিল', 'The closest match before it': 'আগে সবচেয়ে বেশি মিল', 'All of them, by date': 'তারিখ ধরে সবগুলো',
  'All of its grahas come back to the same rashis together, which is rare.': 'সব গ্রহ একসঙ্গে একই রাশিতে ফিরে আসে, যা খুব কম হয়।',
  'From 1600 to 2400 its grahas never all stand in the same rashis together again. These are the times that come closest.': '১৬০০ থেকে ২৪০০ সালের মধ্যে সব গ্রহ একসঙ্গে আর কখনও একই রাশিতে নেই। যে সময়গুলোয় সবচেয়ে বেশি মেলে, সেগুলো এখানে।',
  'Looking through 800 years…': '৮০০ বছরের আকাশ মিলিয়ে দেখছি…',
  '{0} changed rashi that day. Without a time of birth, it is left out.': 'সেদিন রাশি বদলেছিল: {0}। জন্মের সময় জানা নেই, তাই হিসেবে ধরা হয়নি।',

  // Eclipses
  Eclipses: 'গ্রহণ', 'Eclipse of the Moon': 'চন্দ্রগ্রহণ', 'Eclipse of the Sun': 'সূর্যগ্রহণ',
  'Both have it': 'দুই হিসেবেই আছে', 'Only by the Surya Siddhanta': 'শুধু সূর্যসিদ্ধান্তের হিসেবে',
  'Real, but the Surya Siddhanta misses it': 'আসলে হবে, কিন্তু সূর্যসিদ্ধান্তের হিসেবে ধরা পড়ে না',
  'That day the real Sun is eclipsed only for other parts of the Earth, not from here.': 'সেদিন আসল সূর্যগ্রহণ পৃথিবীর অন্য জায়গা থেকে দেখা যায়, এখান থেকে নয়।',
  'There is no real eclipse of the Sun that day.': 'সেদিন আসলে কোনও সূর্যগ্রহণ নেই।',
  'There is no real eclipse of the Moon that day.': 'সেদিন আসলে কোনও চন্দ্রগ্রহণ নেই।',
  'The real Moon meets only the faint outer shadow that day. The eye sees almost no change.': 'সেদিন আসল চাঁদ শুধু বাইরের হালকা ছায়াটুকু ছুঁয়ে যায়। খালি চোখে প্রায় কিছুই বোঝা যায় না।',
  'It cannot be seen from here. The Moon is below the horizon.': 'এখান থেকে দেখা যাবে না। চাঁদ তখন দিগন্তের নীচে।',
  'It can be seen from here, from beginning to end.': 'এখানে বসে শুরু থেকে শেষ পর্যন্ত দেখা যায়।',
  'It can be seen from here in part. The Sun sets before it is over.': 'এখান থেকে খানিকটা দেখা যায়। গ্রহণ শেষ হওয়ার আগেই সূর্য ডুবে যায়।',
  'It can be seen from here in part. It has begun when the Sun rises.': 'এখান থেকে খানিকটা দেখা যায়। সূর্য ওঠার আগেই গ্রহণ শুরু হয়ে যায়।',
  'It can be seen from here in part. The Moon sets before it is over.': 'এখান থেকে খানিকটা দেখা যায়। গ্রহণ শেষ হওয়ার আগেই চাঁদ ডুবে যায়।',
  'It can be seen from here in part. It has begun when the Moon rises.': 'এখান থেকে খানিকটা দেখা যায়। চাঁদ ওঠার আগেই গ্রহণ শুরু হয়ে যায়।',
  'the same': 'একই সময়', '{0} min later': '{0} মিনিট পরে', '{0} min earlier': '{0} মিনিট আগে',
  'Most covered': 'সবচেয়ে বেশি ঢাকা', 'Surya Siddhanta': 'সূর্যসিদ্ধান্ত', Real: 'আসল', Difference: 'তফাত',
  'Wholly covered from': 'পুরো ঢাকা শুরু', 'Wholly covered until': 'পুরো ঢাকা শেষ',
  'Middle part from': 'মাঝের পর্ব শুরু', 'Middle part until': 'মাঝের পর্ব শেষ', Greatest: 'গ্রহণের মাঝখান',
  'Never look at the Sun with bare eyes, not even during an eclipse.': 'খালি চোখে কখনও সূর্যের দিকে তাকাবেন না, গ্রহণের সময়েও না।',
  'Use proper eclipse glasses. Dark glasses, X-ray film and smoked glass do not protect the eyes.': 'গ্রহণ দেখার আসল চশমা পরুন। রোদচশমা, এক্স-রে প্লেট বা কালি মাখানো কাচে চোখ বাঁচে না।',
  'Show 10 more years': 'আরও ১০ বছর দেখান',
  'How these are reckoned, and how far they can be trusted': 'কীভাবে হিসেব হয়েছে, কতটা ভরসা করা যায়',
  'The sizes of the Sun, the Moon and the Earth’s shadow, and the times, follow chapters 4 and 5 of the Surya Siddhanta. For an eclipse of the Sun it also reckons how the view shifts with your place.':
    'সূর্য, চাঁদ আর পৃথিবীর ছায়ার মাপ, আর গ্রহণের সময়, সবই সূর্যসিদ্ধান্তের চতুর্থ আর পঞ্চম অধ্যায়ের নিয়মে। জায়গা বদলালে সূর্যগ্রহণ কতটা অন্যরকম দেখায়, সে হিসেবও ওই বইয়েই আছে।',
  'Compared with NASA’s catalogue for 1950 to 2049, the text finds 129 of the 143 real eclipses of the Moon and misses 14, none of which covered more than a quarter of its width. It adds 38 on days when the Moon met only the faint outer shadow. Its times were from 80 minutes early to 52 late.':
    'নাসার তালিকার সঙ্গে ১৯৫০ থেকে ২০৪৯ সাল পর্যন্ত মিলিয়ে দেখা হয়েছে। ১৪৩টা আসল চন্দ্রগ্রহণের মধ্যে ১২৯টা সূর্যসিদ্ধান্তে ধরা পড়ে, ১৪টা পড়ে না। সেই ১৪টার কোনওটাতেই চাঁদের চার ভাগের এক ভাগের বেশি ঢাকেনি। আরও ৩৮ দিন বইয়ের হিসেবে গ্রহণ, অথচ আসলে চাঁদ শুধু বাইরের হালকা ছায়াটুকু ছুঁয়েছে। সময়ের তফাত ৮০ মিনিট আগে থেকে ৫২ মিনিট পরে পর্যন্ত।',
  'For the Sun, seen from Kanchrapara in the same years, it finds 36 of 42, misses 6 and adds 9. Its times were from 124 minutes early to 53 late.':
    'ওই একই ১০০ বছরে কাঁচরাপাড়া থেকে দেখা যায় এমন ৪২টা সূর্যগ্রহণের মধ্যে ৩৬টা ধরা পড়ে, ৬টা পড়ে না, আর ৯টা বাড়তি। সময়ের তফাত ১২৪ মিনিট আগে থেকে ৫৩ মিনিট পরে পর্যন্ত।',
  'The real times are by modern astronomy, as is Drik Siddhanta.': 'আসল সময়গুলো আধুনিক জ্যোতির্বিজ্ঞানের, দৃকসিদ্ধান্তও তা-ই।',
  'The Surya Siddhanta’s eclipses, with the real times beside them. Tap one to watch it.': 'সূর্যসিদ্ধান্তের হিসেবে গ্রহণ, পাশে আসল সময়। যে কোনও একটা টিপলে গ্রহণটা চোখের সামনে দেখতে পাবেন।',
  'The real eclipses, with the Surya Siddhanta’s times beside them. Tap one to watch it.': 'সত্যিকারের গ্রহণ, পাশে সূর্যসিদ্ধান্তের সময়। যে কোনও একটা টিপলে গ্রহণটা চোখের সামনে দেখতে পাবেন।',
  'Surya Siddhanta {0}, {1} covered': 'সূর্যসিদ্ধান্ত {0}, {1} ঢাকা', 'Real {0}, {1} covered': 'আসল {0}, {1} ঢাকা', 'Not to be seen from here': 'এখান থেকে দেখা যাবে না',
  'Do not look at the Sun with bare eyes.': 'খালি চোখে সূর্যের দিকে তাকাবেন না।',
  'Coming eclipses': 'সামনের গ্রহণ', 'Past eclipses': 'আগের গ্রহণ', 'All eclipses': 'সব গ্রহণ',
  'By the Surya Siddhanta (vi. 13) so little of the Sun is covered that it cannot be made out.': 'সূর্যসিদ্ধান্ত (৬.১৩) বলছে, সূর্যের এত কম ঢাকা পড়লে চোখে বোঝা যায় না।',
  'The Surya Siddhanta has no eclipse then, so there is nothing to play.': 'সূর্যসিদ্ধান্তের হিসেবে তখন কোনও গ্রহণ নেই, তাই দেখানোরও কিছু নেই।',
  'To watch it, go by the real times.': 'গ্রহণ দেখতে হলে আসল সময়টা ধরুন।',
  'The colours are those of the Surya Siddhanta (vi. 23): dusky while less than half is covered, black when more is, dark copper as the Moon comes out, and tawny when all of it is covered.':
    'চাঁদের রং সূর্যসিদ্ধান্তে (৬.২৩) যেমন বলা আছে তেমনই। অর্ধেকের কম ঢাকলে ধোঁয়াটে, বেশি ঢাকলে কালো, ছায়া থেকে বেরোনোর সময় গাঢ় তামাটে, আর পুরো ঢাকলে পিঙ্গল।',
  'The sizes are true to each other, and the top of the picture is the side towards overhead. The thin line or faint disc shows where the shadow or the Moon is. The eye cannot see it there.':
    'ছবিতে সবকিছু ঠিক মাপে আঁকা, আর ছবির উপর দিকটা মাথার উপরের দিক। সরু দাগ বা আবছা চাকতিটা ছায়া বা চাঁদের জায়গা বোঝানোর জন্য, চোখে তা দেখা যায় না।',
  'See the whole sky then': 'তখনকার গোটা আকাশ দেখুন', 'Time of the eclipse': 'গ্রহণের সময়',
  'Not begun yet.': 'এখনও শুরু হয়নি।', 'It is over.': 'গ্রহণ শেষ।', 'The greatest: {0} covered.': 'সবচেয়ে বেশি: {0} ঢাকা।', '{0} covered.': '{0} ঢাকা।',
  'The Moon is below the horizon here.': 'এখানে চাঁদ তখন দিগন্তের নীচে।', 'The Sun is below the horizon here.': 'এখানে সূর্য তখন দিগন্তের নীচে।',
  'The Moon stands opposite the Sun, in the shadow of the Earth.': 'চাঁদ তখন সূর্যের ঠিক উল্টো দিকে, পৃথিবীর ছায়ায়।',
  'In the whole sky the Sun and Moon are drawn larger than they are, so the shadow is not drawn on them. It is in the page of eclipses.': 'গোটা আকাশে সূর্য আর চাঁদ আসলের চেয়ে বড় করে আঁকা, তাই তাদের উপর ছায়া দেখানো হয়নি। ছায়াটা দেখতে পাবেন গ্রহণের পাতায়।',
  'Times of the greatest eclipse. The real ones are by modern astronomy.': 'গ্রহণের মাঝখানের সময়। আসল সময়টা আধুনিক জ্যোতির্বিজ্ঞানের।',

  // Coming up
  'Coming up': 'সামনে কী আছে', 'Tap a day to see its sky.': 'যে কোনও একটার উপর আঙুল ছোঁয়ালেই সেদিনের আকাশ দেখতে পাবেন।', 'Show more': 'আরও দেখান',
  'At {0}. Times are {1}.': '{0}। ঘড়ির সময় {1}।',
  '{0} Sankranti': '{0} সংক্রান্তি', 'The last day of {0}': '{0} মাসের শেষ দিন', '{0} begins the next morning.': 'পরদিন সকাল থেকে {0} মাস শুরু।',
  'The Sun enters {0}': 'সূর্য ঢুকছে {0} রাশিতে', 'Begins': 'শুরু', Ends: 'শেষ', '{0} and {1}': '{0} ও {1}',
  Now: 'এখন চলছে', Today: 'আজ', Tomorrow: 'কাল', 'In {0} days': '{0} দিন পরে',
  'The Moon stands beside the Sun, so it cannot be seen. It ends at new moon.': 'চাঁদ এখন সূর্যের একেবারে কাছে, তাই তাকে দেখা যায় না। এর শেষেই অমাবস্যা পূর্ণ হয়।',
  'The sky is shown as at {0} ({1}).': 'এখানে {0}-এর আকাশ দেখানো হচ্ছে ({1})।',
  'Reckoned by the Surya Siddhanta. Another panjika may differ.': 'হিসেব সূর্যসিদ্ধান্ত মতে। অন্য পঞ্জিকায় সময় একটু আলাদা হতে পারে।',
  'Reckoned by Drik Siddhanta. Another panjika may differ.': 'হিসেব দৃকসিদ্ধান্ত মতে। অন্য পঞ্জিকায় সময় একটু আলাদা হতে পারে।',
  'How the dates are chosen': 'কোন তারিখ কেন দেওয়া',
  'Ekadashi, Purnima and Amavasya begin and end at the times shown. The date is that of the day on which the tithi is running at sunrise at your place. If it is running at two sunrises, both days are named. If at none, it is the day in which it begins. The rule is from Sewell and Dikshit, The Indian Calendar (1896), p. 16-18.':
    'একাদশী, পূর্ণিমা ও অমাবস্যা কখন লাগছে আর কখন ছাড়ছে, তা পাশেই লেখা আছে। আপনার জায়গায় যেদিন সূর্যোদয়ের সময় তিথিটা চলছে, সেই দিনের তারিখই দেওয়া হয়েছে। পরপর দু’দিন সূর্যোদয়ে একই তিথি থাকলে দু’দিনেরই তারিখ আছে। কোনও সূর্যোদয়েই না থাকলে যেদিন তিথি লাগছে, সেই দিন। নিয়মটা সিওয়েল ও দীক্ষিতের ‘দি ইন্ডিয়ান ক্যালেন্ডার’ (১৮৯৬) বইয়ের ১৬-১৮ পৃষ্ঠা থেকে নেওয়া।',
  'Many rites go by another time of day, such as midday or moonrise, and fasts have further rules. So they can fall on the day before or after. This page does not work those out.':
    'অনেক পুজো বা ক্রিয়াকর্মে সূর্যোদয় নয়, দুপুর বা চাঁদ ওঠার সময় তিথি আছে কি না দেখা হয়। উপোসেরও আলাদা নিয়ম আছে। তাই সেগুলো এক দিন আগে বা পরে পড়তে পারে। এখানে সেই হিসেব করা হয়নি।',
  'A sankranti is when the Sun enters a new rashi. The Surya Siddhanta and Drik Siddhanta differ over that by up to about 17 hours. The date is the last day of the Bengali month. If the Sun enters after midnight, that is the day after the night in question.': 'সূর্য যখন নতুন রাশিতে ঢোকে, তখনই সংক্রান্তি। সেটা কখন, তা নিয়ে সূর্যসিদ্ধান্ত আর দৃকসিদ্ধান্তে প্রায় ১৭ ঘণ্টা পর্যন্ত তফাত হয়। তারিখটা বাংলা মাসের শেষ দিনের। রাত ১২টার পরে ঢুকলে সংক্রান্তি ধরা হয় সেই রাত পোহালে যে দিন, সেই দিন।',
  'lists the next Ekadashi, Purnima, Amavasya and sankranti. Tap one to see its sky.': 'থেকে জানা যাবে এর পরের একাদশী, পূর্ণিমা, অমাবস্যা আর সংক্রান্তি কবে। যে কোনও একটা ছুঁলে সেদিনের আকাশ দেখা যাবে।',

  // Share
  Share: 'শেয়ার করুন', 'Share this sky': 'এই আকাশের ছবি পাঠান', 'Which sky': 'কোন আকাশ', 'As on the screen': 'এখন যা দেখছেন', 'The picture to share': 'যে ছবিটা পাঠাবেন',
  'Show the date, time and place of birth': 'ছবিতে জন্মের তারিখ, সময় ও জায়গা থাকুক', 'Save picture': 'ছবি সেভ করুন',
  'The picture is made on your device. It goes only where you send it.': 'ছবিটা আপনার ফোন বা কম্পিউটারেই তৈরি হয়। আপনি যাকে পাঠাবেন, শুধু তার কাছেই যাবে।',
  'Tonight’s sky': 'আজ রাতের আকাশ', 'See the sky for yourself: {0}': 'আপনিও আকাশটা দেখে নিন: {0}',
  'The picture could not be shared. Save it, and send it from your photos.': 'ছবিটা পাঠানো গেল না। আগে সেভ করুন, তারপর গ্যালারি থেকে পাঠান।',
  'makes a picture of the sky, for tonight, a birth or any other time, to save or send.': 'টিপলে আজ রাতের, জন্মক্ষণের বা অন্য যে কোনও সময়ের আকাশের একটা ছবি তৈরি হয়। সেটা সেভ করতে পারেন, কাউকে পাঠাতেও পারেন।',

  // Dates and times
  'Bengali date': 'বাংলা তারিখ', 'English date': 'ইংরেজি তারিখ', 'Shakabda {0}': '{0} শকাব্দ', Calendar: 'ক্যালেন্ডার', 'Pick a date': 'তারিখ বাছুন',
  'English months': 'ইংরেজি মাস', 'Bengali months': 'বাংলা মাস', 'The month before': 'আগের মাস', 'The month after': 'পরের মাস',
  'Small figures: {0} and {1}': 'ছোট হরফে {0} ও {1}', 'The same as {0}.': 'মানে {0}।',
  Clock: 'ঘড়ি', '12-hour clock': '১২ ঘণ্টার ঘড়ি', '24-hour clock': '২৪ ঘণ্টার ঘড়ি', Hour: 'ঘণ্টা', Minute: 'মিনিট', 'am or pm': 'AM বা PM', am: 'AM', pm: 'PM',
  'month: Baisakh': 'বৈশাখ', 'month: Jyaistha': 'জ্যৈষ্ঠ', 'month: Asharh': 'আষাঢ়', 'month: Shraban': 'শ্রাবণ', 'month: Bhadra': 'ভাদ্র', 'month: Ashwin': 'আশ্বিন', 'month: Kartik': 'কার্তিক', 'month: Agrahayan': 'অগ্রহায়ণ', 'month: Poush': 'পৌষ', 'month: Magh': 'মাঘ', 'month: Phalgun': 'ফাল্গুন', 'month: Chaitra': 'চৈত্র',
  'How Bengali dates are counted': 'বাংলা তারিখের হিসেব কীভাবে হয়',
  'A Bengali month begins on the morning after the Sun enters a new rashi, or a morning later if that happens after midnight. By Drik Siddhanta some months begin a day earlier than by the Surya Siddhanta. The rule is from Sewell and Dikshit, The Indian Calendar (1896), p. 12. The day runs from sunrise to sunrise, so before sunrise the Bengali date is still that of the day before.': 'সূর্য যেদিন নতুন রাশিতে ঢোকে, সেদিন সংক্রান্তি। পরদিন সকাল থেকে নতুন বাংলা মাস। রাত ১২টার পরে ঢুকলে মাস শুরু হতে আরও এক দিন দেরি হয়। দৃকসিদ্ধান্ত মতে কোনও কোনও মাস সূর্যসিদ্ধান্তের চেয়ে এক দিন আগে শুরু হয়। মাস শুরুর নিয়মটি সিউয়েল ও দীক্ষিতের The Indian Calendar (১৮৯৬) বইয়ের ১২ পৃষ্ঠা থেকে। বাংলা মতে দিন শুরু হয় সূর্যোদয়ে, তাই ভোরের আগে পর্যন্ত আগের দিনের তারিখই চলে।',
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
  'Shown at the real star: {0}. The whole sky turns about a point beside it.': 'আসল তারাটার জায়গায় দেখানো হয়েছে: {0}। গোটা আকাশ ঘোরে এর ঠিক পাশের একটা বিন্দুকে ঘিরে।',
  'Shown at the real star: {0}. Burgess takes it to be the one meant by the text.': 'আসল তারাটার জায়গায় দেখানো হয়েছে: {0}। বার্জেসের মতে, বইয়ে এই তারার কথাই বলা আছে।',
  'The Surya Siddhanta puts it {0}° from here.': 'সূর্যসিদ্ধান্ত মতে এর জায়গা এখান থেকে {0}° দূরে।',
  'Alcyone, η Tauri': 'অ্যালসাইওনি, η Tauri',
  'Aldebaran, α Tauri': 'অ্যালডেবারান, α Tauri',
  'Betelgeuse, α Orionis': 'বিটেলজুস, α Orionis',
  'Pollux, β Geminorum': 'পোলাক্স, β Geminorum',
  'Regulus, α Leonis': 'রেগুলাস, α Leonis',
  'Denebola, β Leonis': 'ডেনেবোলা, β Leonis',
  'Spica, α Virginis': 'স্পাইকা, α Virginis',
  'Arcturus, α Bootis': 'আর্কটুরাস, α Bootis',
  'Antares, α Scorpii': 'অ্যান্টারিস, α Scorpii',
  'Vega, α Lyrae': 'ভেগা, α Lyrae',
  'Altair, α Aquilae': 'অল্টেয়ার, α Aquilae',
  'Alpheratz, α Andromedae': 'আলফেরাটজ, α Andromedae',
  'Canopus, α Carinae': 'ক্যানোপাস, α Carinae',
  'Sirius, α Canis Majoris': 'সিরিয়াস, α Canis Majoris',
  'Capella, α Aurigae': 'ক্যাপেলা, α Aurigae',
  'Polaris, α Ursae Minoris': 'পোলারিস, α Ursae Minoris',
  'A 28th nakshatra, outside the 27 equal parts.': '২৭ নক্ষত্রের বাইরে আরও একটি, আঠাশতম নক্ষত্র।',
  'Nakshatra {0} of 27': '২৭ নক্ষত্রের {0} নম্বর', 'From {0} to {1} on the Sun’s path.': 'সূর্যের পথে {0} থেকে {1} পর্যন্ত।',
  'In it now: {0}.': 'এখন এখানে আছে {0}।', 'None of the nine grahas is in it now.': 'নবগ্রহের কেউই এখন এখানে নেই।',
  Called: 'নাম', Deity: 'দেবতা', Symbol: 'চিহ্ন', Name: 'নামের অর্থ', Group: 'শ্রেণি',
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
  '{0}, as in the Rashtriya Panchang (Lahiri)': '{0}, রাষ্ট্রীয় পঞ্চাঙ্গের মতো (লাহিড়ী)',
  'Drik Siddhanta (modern positions)': 'দৃকসিদ্ধান্ত (আধুনিক হিসেব)',
  'With bija, as in the Gupta Press panjika': 'বীজ-সংস্কার সহ (গুপ্তপ্রেস পঞ্জিকার মতো)', 'Bija from Burgess (1860), after Bentley': 'বীজ-সংস্কার সহ (বার্জেস, ১৮৬০; বেন্টলির মতে)', 'Plain Surya Siddhanta (no bija)': 'মূল সূর্যসিদ্ধান্ত (বীজ-সংস্কার ছাড়া)',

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
  'The sky can be placed in two ways. Change between them at the top of the sky, or here.': 'দু’রকম হিসেবে আকাশ দেখা যায়। আকাশের উপরের দিকে বা এখান থেকে বদলে নিন।',
  'Which reckoning places the sky': 'কোন হিসেবে আকাশ দেখবেন',
  'Drik Siddhanta': 'দৃকসিদ্ধান্ত',
  'Calculated by Drik Siddhanta.': 'দৃকসিদ্ধান্ত মতে হিসেব করা।',
  'Tithi times were within 1 minute of India’s Rashtriya Panchang (2026-27).': 'ভারত সরকারের রাষ্ট্রীয় পঞ্চাঙ্গের (২০২৬-২৭) সঙ্গে তিথির সময়ে তফাত ১ মিনিটের কম।',
  'Surya Siddhanta:': 'সূর্যসিদ্ধান্ত:',
  'where the Sun, Moon, planets, Rahu and Ketu stand by a classical Sanskrit work of astronomy, as translated by Ebenezer Burgess in 1860.': 'সংস্কৃতে লেখা প্রাচীন জ্যোতির্বিজ্ঞানের বই মতে সূর্য, চন্দ্র, গ্রহ, রাহু ও কেতু যেখানে থাকে। আমরা এবেনেজার বার্জেসের ১৮৬০ সালের ইংরেজি অনুবাদ ধরে হিসেব করেছি।',
  'Drik Siddhanta:': 'দৃকসিদ্ধান্ত:',
  'where they really stand, by modern astronomy. Drik means “seen”. The Government of India’s Rashtriya Panchang is reckoned this way.': 'আধুনিক জ্যোতির্বিজ্ঞানের হিসেবে এরা সত্যি যেখানে আছে। দৃক মানে যা চোখে দেখা যায়। ভারত সরকারের রাষ্ট্রীয় পঞ্চাঙ্গ এই মতেই তৈরি।',
  'The tithi, nakshatra, panjika, Bengali date and everything else follow your choice. A tithi can end up to about 6 hours apart in the two, so some fall on another day.': 'তিথি, নক্ষত্র, পঞ্জিকা, বাংলা তারিখ, সবই চলে আপনার বেছে নেওয়া হিসেবে। তিথি শেষের সময়ে দুই মতে প্রায় ৬ ঘণ্টা পর্যন্ত তফাত হতে পারে। তাই কোনও কোনও তিথি অন্য দিনে পড়ে।',
  'Drik Siddhanta uses the software library Astronomy Engine. Its zodiac begins where that of the Rashtriya Panchang does, which is called the Lahiri ayanamsha. All 402 tithi endings we compared with that panchang, from March 2026 to April 2027, agree within 1 minute. Rahu and Ketu are the mean ones.': 'দৃকসিদ্ধান্তের হিসেব হয় অ্যাস্ট্রোনমি ইঞ্জিন নামের একটি সফটওয়্যার দিয়ে। রাশিচক্রের শুরু ধরা হয়েছে রাষ্ট্রীয় পঞ্চাঙ্গের মতোই, যাকে বলে লাহিড়ী অয়নাংশ। মার্চ ২০২৬ থেকে এপ্রিল ২০২৭ পর্যন্ত ওই পঞ্চাঙ্গের ৪০২টি তিথির শেষ সময় মিলিয়ে দেখা হয়েছে, তফাত ১ মিনিটের কম। রাহু আর কেতুর মধ্যম অবস্থান ধরা হয়েছে।',
  'By Drik Siddhanta, they stand where you will see them, closer than the eye can tell. Low down, the air lifts them by up to about half a degree, which is left out.': 'দৃকসিদ্ধান্ত বাছলে সব ঠিক সেখানেই, যেখানে চোখে দেখবেন। খালি চোখে তফাত ধরা যাবে না। শুধু দিগন্তের কাছে হাওয়ার জন্য গ্রহ-তারা আধ ডিগ্রি পর্যন্ত উঁচুতে দেখায়, সেটা এখানে ধরা হয়নি।',
  'Bija is a later correction to the numbers in the Surya Siddhanta. In this set it changes the Moon’s apogee, which moves tithi times by up to about 20 minutes, and the motions of Mercury, Venus, Jupiter, Saturn, Rahu and Ketu. It is the set of Bengal’s Gupta Press panjika, and time is counted from sunrise as there. In the panjika of 1989-90, 56 tithis end within 8 minutes of ours. Other panjikas can differ. Both sets of the Surya Siddhanta include bhujantara, a correction for the Sun’s uneven motion, as verse ii. 46 directs.': 'সূর্যসিদ্ধান্তের সংখ্যাগুলো পরে সামান্য শুধরে নেওয়া হয়েছিল। তারই নাম বীজ-সংস্কার। এখানকার বীজে চাঁদের মন্দোচ্চ বদলায়, তাতে তিথির সময় ২০ মিনিট পর্যন্ত এদিক-ওদিক হয়। বুধ, শুক্র, বৃহস্পতি, শনি, রাহু আর কেতুর গতিও একটু বদলায়। গুপ্তপ্রেস পঞ্জিকায় এই বীজই আছে, আর সেখানকার মতো এখানেও সময় ধরা হয় সূর্যোদয় থেকে। ১৩৯৬ সনের ওই পঞ্জিকার ৫৬টি তিথির শেষ সময় মিলিয়ে দেখা হয়েছে, তফাত ৮ মিনিটের কম। অন্য পঞ্জিকায় সময় আলাদা হতে পারে। সূর্যের গতি সমান নয় বলে ২.৪৬ শ্লোকে ভুজান্তর নামে আর একটি সংস্কারের কথা আছে। বীজ থাকুক বা না থাকুক, সূর্যসিদ্ধান্তের হিসেবে সেটা ধরা হয়েছে।',
  'What you are seeing': 'কী কী দেখছেন',
  'Drag to look around, pinch to zoom, and tap anything to learn what it is. Tap an empty part of the sky to clear the screen, and again to bring the controls back.':
    'টেনে চারপাশ দেখুন, দু’আঙুলে কাছে আনুন বা দূরে সরান। কোনও কিছুর কথা জানতে হলে তার উপর আঙুল ছোঁয়ান। আকাশের ফাঁকা জায়গায় ছোঁয়ালে সব বোতাম সরে গিয়ে শুধু আকাশ থাকে। আর একবার ছোঁয়ালে বোতাম ফিরে আসে।',
  Camera: 'ক্যামেরা', 'Close camera': 'ক্যামেরা বন্ধ করুন',
  'The sky over your camera': 'ক্যামেরার ছবির উপরে আকাশ',
  'Point your phone anywhere, and see the grahas and nakshatras drawn over what its back camera sees.':
    'ফোনটা যেদিকে খুশি ধরুন। পিছনের ক্যামেরায় যা দেখা যাবে, তার উপরেই গ্রহ আর নক্ষত্র আঁকা থাকবে।',
  'Where the picture goes:': 'ছবি কোথায় যায়:',
  'nowhere. It only shows on your screen. Nothing is recorded, kept or sent.': 'কোথাও না। শুধু আপনার স্ক্রিনেই দেখা যায়। কিছু রেকর্ড হয় না, জমা থাকে না, পাঠানোও হয় না।',
  'How well it fits:': 'কতটা মেলে:',
  'these are the real places, by Drik Siddhanta. A phone’s compass can still be off by some degrees.': 'এখানে সব দৃকসিদ্ধান্তের হিসেবে, মানে আসল জায়গায়। তবু ফোনের কম্পাসে কয়েক ডিগ্রি ভুল থাকতে পারে।',
  'these are the Surya Siddhanta’s places, so the real ones stand a little apart: the Moon by up to about 5°, Mercury 14°. A phone’s compass can add some degrees.':
    'এখানে গ্রহদের জায়গা সূর্যসিদ্ধান্তের হিসেবে, তাই আসল আকাশের সঙ্গে একটু তফাত থাকে। চাঁদের বেলায় তা প্রায় ৫° পর্যন্ত, বুধের বেলায় ১৪°। ফোনের কম্পাসেও কয়েক ডিগ্রি ভুল থাকতে পারে।',
  'Take care:': 'সাবধান:', 'do not look straight at the Sun.': 'সূর্যের দিকে সরাসরি তাকাবেন না।',
  'Your browser will ask first. Choose ‘Allow this time’ if it offers that.': 'ব্রাউজার আগে অনুমতি চাইবে। ‘Allow this time’ থাকলে সেটাই বাছুন।',
  'Open the camera': 'ক্যামেরা খুলুন',
  'Your browser did not allow the camera. You can allow it in the browser’s settings for this site.': 'ক্যামেরার অনুমতি পাওয়া যায়নি। চাইলে ব্রাউজারের সেটিংসে গিয়ে এই সাইটকে অনুমতি দিতে পারেন।',
  'No camera was found on the back of this device.': 'এই ফোনের পিছনে কোনও ক্যামেরা পাওয়া গেল না।',
  'The camera stopped, or another app is using it. Try again.': 'ক্যামেরা বন্ধ হয়ে গেছে, বা অন্য কোনও অ্যাপ সেটা ব্যবহার করছে। আবার চেষ্টা করুন।',
  'Placed by the Surya Siddhanta. The real Moon and planets can be some degrees away.': 'সূর্যসিদ্ধান্তের হিসেবে আঁকা। আসল চাঁদ আর গ্রহ কয়েক ডিগ্রি সরে থাকতে পারে।',
  'These are the real places, by Drik Siddhanta. If the compass is off, slide the sky sideways.': 'দৃকসিদ্ধান্ত মতে সব আসল জায়গায়। কম্পাস ভুল দেখালে আঙুল দিয়ে আকাশটা পাশে সরান।',
  'shows the same sky over what your phone’s back camera sees. Find something with the search button, and an arrow leads you to it. Most phone cameras see about as wide as we assume. With others, things stand right in the middle of the screen and less so near its edges.':
    'বোতাম টিপলে ফোনের পিছনের ক্যামেরার ছবির উপরে এই আকাশটাই দেখা যায়। খোঁজার বোতামে টিপে কিছু বাছলে তির দেখিয়ে দেবে কোন দিকে ঘুরতে হবে। বেশির ভাগ ফোনের ক্যামেরা যতটা চওড়া দেখে, আমরা সেটাই ধরে নিয়েছি। আপনার ফোনে তা আলাদা হলে স্ক্রিনের মাঝখানে সব ঠিক থাকবে, ধারের দিকে একটু সরে যাবে।',
  'Lock to motion': 'ফোন ঘুরিয়ে দেখুন', Unlock: 'আনলক করুন',
  'This device does not tell the browser how it moves. Drag to look around.': 'ফোন কোন দিকে ঘুরছে, ব্রাউজার তা জানতে পারছে না। আঙুল দিয়ে টেনে আকাশ দেখুন।',
  'Your browser did not allow the motion sensors. Drag to look around.': 'মোশন সেন্সর ব্যবহারের অনুমতি পাওয়া যায়নি। আঙুল দিয়ে টেনে আকাশ দেখুন।',
  'Looking for the phone’s motion sensors.': 'ফোনের মোশন সেন্সর খোঁজা হচ্ছে।',
  'Point your phone at the sky. If north is off, slide sideways to set it right.': 'ফোনটা আকাশের দিকে ধরুন। উত্তর দিক না মিললে পাশে আঙুল টেনে মিলিয়ে নিন।',
  'This phone gives no compass. Slide sideways until the sky lines up.': 'এই ফোনে কম্পাস পাওয়া গেল না। আসল আকাশের সঙ্গে না মেলা পর্যন্ত পাশে আঙুল টানুন।',
  ', on a phone, turns the sky as you turn the phone, so you see what is up where you point it. The compass finds north, corrected from magnetic to true north for your place. Phone compasses are often some degrees off, more so near metal, so slide sideways to set it right.':
    ' বোতামটি ফোনে থাকে। টিপলে ফোন যেদিকে ধরবেন, সেদিকের আকাশ দেখা যাবে। উত্তর দিক ঠিক হয় ফোনের কম্পাস দিয়ে। কম্পাস দেখায় চৌম্বক উত্তর, আপনার জায়গা অনুযায়ী সেটা শুধরে আসল উত্তর করা হয়। ফোনের কম্পাসে প্রায়ই কয়েক ডিগ্রি ভুল থাকে, কাছে লোহা থাকলে আরও বেশি। তখন পাশে আঙুল টেনে মিলিয়ে নিন।',
  'goes back to dragging. For the sky over your head, set your place as well.': 'টিপলে আবার আঙুল দিয়ে টেনে দেখা যাবে। নিজের মাথার উপরের আকাশ দেখতে হলে জায়গাটাও ঠিক করে নিন।',
  'The stars with names are those the Surya Siddhanta places itself': 'যে তারাগুলোর নাম লেখা, সেগুলোর কথা সূর্যসিদ্ধান্তেই আছে',
  ', in its eighth chapter: the junction star of each nakshatra, Abhijit, and seven more such as Agastya. A thread joins each to its place on the Sun’s path. Dhruva stands at the pole. They stay, translucent, by day. By Drik Siddhanta they move to the real stars that Burgess takes them to be, each thread with its star, and the other bright stars appear.': ' (অষ্টম অধ্যায়ে)। প্রতিটি নক্ষত্রের যোগতারা, অভিজিৎ, আর অগস্ত্যের মতো আরও সাতটি তারা। সূর্যের পথে যার যেখানে জায়গা, সেখান থেকে তারাটি পর্যন্ত একটা সরু রেখা টানা আছে। ধ্রুবতারা আছে মেরুতে। দিনের আলোতেও এদের আবছা দেখা যায়। দৃকসিদ্ধান্ত বাছলে এরা চলে যায় সত্যিকারের তারার জায়গায় (কোনটা কোন তারা, তা বার্জেসের মত)। সরু রেখাগুলোও তারার সঙ্গে সরে যায়, আর বাকি উজ্জ্বল তারাগুলোও দেখা যায়।',
  'Faint stars: Hipparcos catalogue, ESA. Real places of the named and bright stars: Wikidata. Milky Way: ESO/S. Brunier.': 'আবছা তারা: হিপারকস তালিকা, ESA। নাম লেখা আর উজ্জ্বল তারার আসল জায়গা: উইকিডাটা। ছায়াপথ: ESO/S. Brunier।',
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
  'By the Surya Siddhanta, the nine grahas and the named stars are not exactly where you will see them. In the 2020s the Sun is up to about 2° off, Jupiter 1°, the Moon and Saturn 5°, Mars 7°, Venus 13° and Mercury 14°. The turning of the sky, the horizon, and sunrise in the table are modern.': 'সূর্যসিদ্ধান্ত বাছলে নবগ্রহ আর নাম লেখা তারাগুলো এখানে যেখানে দেখছেন, সত্যিকারের আকাশে ঠিক সেখানে পাবেন না, একটু সরে থাকবে। এই দশকে (২০২০-২০২৯) সূর্যের তফাত ২° পর্যন্ত, বৃহস্পতির ১°, চাঁদ ও শনির ৫°, মঙ্গলের ৭°, শুক্রের ১৩° আর বুধের ১৪°। আকাশের ঘোরা, দিগন্ত আর সূর্যোদয়ের হিসেব আধুনিক।',
  'The Sun, Moon and planets are drawn far larger than life. Rahu and Ketu are points, drawn as rings.': 'ভালো করে দেখা যাতে যায়, তাই সূর্য, চাঁদ আর গ্রহদের আসলের চেয়ে অনেক বড় করে আঁকা হয়েছে। রাহু ও কেতু আসলে বিন্দু, গোল দাগ দিয়ে দেখানো।',
  'Rising and setting times leave out the bending of light by the air, which shifts them by a few minutes.': 'গ্রহ-তারার উদয়-অস্তের সময়ে কয়েক মিনিটের হেরফের থাকবে। বাতাসে আলো একটু বেঁকে যায়, সেটা এই হিসেবে ধরা হয়নি।',
  'The deities and symbols of the nakshatras are from Burgess’s notes, and those of the tithis from the Brihat Samhita. Each panel names its page. Other books can differ.':
    'নক্ষত্রের দেবতা ও চিহ্ন বার্জেসের টীকা থেকে নেওয়া, তিথির দেবতা বৃহৎসংহিতা থেকে। কোন পৃষ্ঠা, তা সঙ্গেই লেখা আছে। অন্য বইয়ে অন্য রকম থাকতে পারে।',
  'Barbela, Kalbela and the like are from Raghunandana’s Jyotistattva. The Panjika panel names the page.': 'বারবেলা, কালবেলা ইত্যাদি রঘুনন্দনের জ্যোতিস্তত্ত্ব থেকে। কোন পৃষ্ঠা, তা পঞ্জিকার পাতায় লেখা আছে।',
  'The verses are from Burgess’s translation. The days of the Kali Yuga are counted from midnight at Ujjain.': 'শ্লোকগুলো বার্জেসের ইংরেজি অনুবাদ থেকে বাংলা করা, সরাসরি সংস্কৃত থেকে নয়। কলিযুগের দিন গোনা হয়েছে উজ্জয়িনীর মাঝরাত থেকে।',
  Privacy: 'গোপনীয়তা',
  'This site uses no analytics, trackers or accounts, and sends nothing you enter anywhere. A birth date, time and place stay in this tab and go when you leave the page. Your location is read only when you ask, is kept only in this tab, and is dropped when you leave the page. If you turn on live location, it is read again and again until you stop it or leave the page, and rests while the page is hidden. The motion sensors and compass are read only while the sky is locked to motion, and nothing of them is kept or sent. The camera opens only when you ask and closes when you leave the page. Its picture only shows on your screen, and is not recorded, kept or sent. A picture you share is made on your device and goes only where you send it. It does not name the place if that was read from your device. GitHub hosts the site, so GitHub can see visitors’ IP addresses.':
    'আপনি কী করছেন, এই সাইট তার কোনও হিসেব রাখে না। অ্যাকাউন্টও খুলতে হয় না। আপনি যা লেখেন, কোথাও পাঠানো হয় না। জন্মের তারিখ, সময় আর জায়গা শুধু এই ট্যাবেই থাকে, পাতা ছেড়ে গেলেই মুছে যায়। লোকেশন নেওয়া হয় শুধু আপনি বললে, আর সেটাও পাতা ছাড়লে মুছে যায়। লাইভ লোকেশন চালু করলে সেটা বারবার নেওয়া হয়, যতক্ষণ না আপনি বন্ধ করছেন বা পাতা ছাড়ছেন। পাতাটা চোখের সামনে না থাকলে নেওয়া থেমে থাকে। মোশন সেন্সর আর কম্পাস কাজে লাগে শুধু ফোন ঘুরিয়ে দেখার সময়, তার কিছুই জমা থাকে না, কোথাও পাঠানোও হয় না। ক্যামেরা খোলে শুধু আপনি বললে, পাতা ছাড়লেই বন্ধ হয়ে যায়। তার ছবি শুধু আপনার স্ক্রিনেই দেখা যায়, রেকর্ড হয় না, জমা থাকে না, কোথাও পাঠানোও হয় না। শেয়ার করার ছবি তৈরি হয় আপনার ফোন বা কম্পিউটারেই, যায় শুধু যাকে আপনি পাঠাবেন তার কাছে। জায়গাটা আপনার লোকেশন থেকে নেওয়া হলে ছবিতে তার নাম লেখা থাকে না। তবে সাইটটা GitHub-এ রাখা, তাই কোন IP ঠিকানা থেকে কেউ দেখছেন, GitHub তা জানতে পারে।',
  Sources: 'কোথা থেকে নেওয়া',
  'Who made this': 'কে বানিয়েছেন',
  'Khagola is made by': 'খগোল বানিয়েছেন', 'Anubhab Dey, on GitHub': 'অনুভব দে (GitHub)',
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

  // The cosmos of the Bhagavatam
  'The colours of the lands are ours. The text does not give them.': 'দ্বীপের রং আমরা বেছেছি। ভাগবতে রঙের কথা নেই।',
  'The text gives heights, not places round the circle, so all are drawn above the Sun.': 'কে কত উঁচুতে, ভাগবতে তা আছে। কে কোন দিকে, তা নেই। তাই সবাইকে সূর্যের ঠিক উপরে আঁকা হয়েছে।',
  'Bharata, where we stand': 'ভারতবর্ষ, আমাদের বাস',
  'The southernmost of the nine lands of Jambudvipa. The text calls it the field of action: what is done here bears fruit elsewhere. The white wall to the north is Himalaya, and the gold beyond it is Meru.':
    'জম্বুদ্বীপের নয়টি বর্ষের মধ্যে ভারতবর্ষ সবার দক্ষিণে। ভাগবতে এর নাম কর্মক্ষেত্র: মানুষ কর্ম করে এখানে, ফল ভোগ করে অন্য লোকে। উত্তরে সাদা দেওয়ালের মতো হিমালয়, আর তারও ওপারে সোনার মেরু।',
  'The walls are 10 thousand yojanas high and 2 thousand thick. The shapes of their peaks are ours.': 'পর্বতগুলো দশ হাজার যোজন উঁচু, দু’হাজার যোজন চওড়া। চূড়ার চেহারা আমাদের কল্পনা।',
  'Meru, the golden mountain': 'মেরু, সোনার পর্বত',
  'It stands at the middle of the world like the heart of a lotus, wider at the top than at the foot: 32 thousand yojanas above, 16 thousand below. On top is Brahma’s golden city, with the cities of the eight guardians round it. There the Ganga comes down and parts into four streams.':
    'পদ্মের মাঝখানে যেমন বীজকোষ, পৃথিবীর মাঝখানে তেমনই মেরু। গোড়ার চেয়ে মাথা চওড়া: গোড়ায় ষোলো হাজার যোজন, মাথায় বত্রিশ হাজার। চূড়ায় ব্রহ্মার সোনার পুরী, চারপাশে আট লোকপালের পুরী। গঙ্গা সেখানেই নেমে এসে চার ধারায় বয়ে গেছেন।',
  'The verse gives its height as one lakh, as much as the island is wide. We take 16 thousand of that to be the root under the ground, as the Vishnu Purana does.':
    'শ্লোক বলে, মেরু এক লক্ষ যোজন উঁচু, জম্বুদ্বীপ যতটা চওড়া ঠিক ততটাই। তার মধ্যে ষোলো হাজার যোজন মাটির নীচে, এই হিসেব বিষ্ণুপুরাণের।',
  'Jambudvipa, round as a lotus leaf': 'জম্বুদ্বীপ, পদ্মপাতার মতো গোল',
  'One lakh yojanas across. Eight mountain walls part it into nine lands, each 9 thousand yojanas wide, with Ilavrita round Meru in the middle. The four streams of the Ganga run through it to the salt sea.':
    'এপার থেকে ওপার এক লক্ষ যোজন। আটটি পর্বতে ভাগ হয়ে নয়টি বর্ষ, প্রতিটি নয় হাজার যোজন চওড়া। মাঝখানে মেরুকে ঘিরে ইলাবৃতবর্ষ। গঙ্গার চার ধারা এই দ্বীপ পেরিয়ে লবণসমুদ্রে গিয়ে মিশেছে।',
  'One lakh is 100 thousand. A yojana is not measured here in kilometres, because old books differ on its length.': 'এক যোজন ঠিক কত লম্বা, তা নিয়ে পুরোনো বইয়ে নানা মত। তাই এখানে কিলোমিটারের হিসেব দেওয়া হয়নি।',
  'The nine lands': 'নয়টি বর্ষ',
  'Bharata, Kimpurusha and Hari lie to the south, Ramyaka, Hiranmaya and Kuru to the north, Bhadrashva to the east, Ketumala to the west, and Ilavrita in the middle. In all but Bharata, people live as if in the Treta age, enjoying the rest of their merit.':
    'দক্ষিণে ভারত, কিম্পুরুষ ও হরি, উত্তরে রম্যক, হিরণ্ময় ও কুরু, পূর্বে ভদ্রাশ্ব, পশ্চিমে কেতুমাল, মাঝখানে ইলাবৃত। ভারত বাদে বাকি সব বর্ষে যেন চিরকাল ত্রেতাযুগ চলছে, মানুষ সেখানে জমানো পুণ্যের ফল ভোগ করে।',
  'Bhadrashva and Ketumala come out wider than 9 thousand yojanas if the island is round, as drawn.': 'দ্বীপটি গোল করে আঁকায় ভদ্রাশ্ব আর কেতুমাল নয় হাজার যোজনের চেয়ে বেশি চওড়া হয়ে গেছে।',
  'Beneath the earth': 'পৃথিবীর নীচে',
  'Seven worlds lie one under another, 10 thousand yojanas apart. The text calls them heavens in the hollows, finer than heaven itself. No sun reaches them. The gems on the serpents’ hoods give light. Below them all is Ananta, who holds up the earth on one of his thousand heads, where it looks like a mustard seed.':
    'মাটির নীচে পরপর সাতটি লোক, একটি থেকে আর একটি দশ হাজার যোজন নীচে। এদের নাম বিলস্বর্গ, সুখে-ঐশ্বর্যে স্বর্গকেও হার মানায়। সূর্যের আলো সেখানে পৌঁছয় না, আলো দেয় সাপের মাথার মণি। সবার নীচে আছেন অনন্ত। তাঁর হাজার মাথার একটির উপর গোটা পৃথিবী, দেখায় যেন একটা সর্ষেদানা।',
  'How wide they are is read in different ways. They are drawn as wide as Jambudvipa.': 'লোকগুলো কত চওড়া, তা নিয়ে নানা মত আছে। এখানে জম্বুদ্বীপের সমান করে আঁকা।',
  Atala: 'অতল', 'The first world below. Bala, son of Maya, lives here, the maker of ninety-six kinds of magic.': 'নীচের প্রথম লোক। এখানে থাকেন ময়দানবের ছেলে বল। ছিয়ানব্বই রকম মায়া তাঁরই সৃষ্টি।',
  Vitala: 'বিতল', 'The second world below. Shiva is here as Hatakeshvara, with Bhavani and his companions. The river Hataki flows from them, and its gold is worn here.': 'নীচের দ্বিতীয় লোক। ভবানী ও পার্ষদদের নিয়ে শিব এখানে হাটকেশ্বর রূপে থাকেন। তাঁদের থেকেই হাটকী নদীর জন্ম, আর সেই নদীর সোনার গয়না পরেন এখানকার সবাই।',
  Sutala: 'সুতল', 'The third world below, the home of King Bali, who gave the three worlds to Vamana. Narayana himself stands at his door, mace in hand.': 'নীচের তৃতীয় লোক। এখানে থাকেন বলি রাজা, যিনি বামনকে ত্রিভুবন দান করেছিলেন। স্বয়ং নারায়ণ গদা হাতে তাঁর দরজায় পাহারা দেন।',
  Talatala: 'তলাতল', 'The fourth world below. Maya the Danava, teacher of all magicians, lives here under Shiva’s protection.': 'নীচের চতুর্থ লোক। সব মায়াবীর গুরু ময়দানব এখানে শিবের আশ্রয়ে থাকেন।',
  Mahatala: 'মহাতল', 'The fifth world below, of the many-headed serpents born of Kadru: Kuhaka, Takshaka, Kaliya, Sushena and others.': 'নীচের পঞ্চম লোক। এখানে থাকে কদ্রুর সন্তানেরা, অনেক ফণাওয়ালা সব সাপ: কুহক, তক্ষক, কালিয়, সুষেণ এবং আরও অনেকে।',
  Rasatala: 'রসাতল', 'The sixth world below, of the Daityas and Danavas called Panis, enemies of the gods.': 'নীচের ষষ্ঠ লোক। এখানে থাকে দেবতাদের শত্রু দৈত্য-দানবেরা, যাদের নাম পণি।',
  Patala: 'পাতাল', 'The seventh and lowest world, of the lords of the Nagas, with Vasuki first. Some have a thousand heads, and the gems on their hoods drive off the dark.': 'সপ্তম লোক, সবার নীচে। এখানে থাকেন নাগদের রাজারা, তাঁদের মধ্যে প্রধান বাসুকি। কারও কারও হাজার মাথা। তাঁদের ফণার মণির আলোয় পাতালের অন্ধকার কেটে যায়।',
  Ananta: 'অনন্ত', 'Also called Sankarshana. He lies 30 thousand yojanas below Patala. The whole round of the earth, held on one of his thousand heads, looks like a mustard seed.': 'তাঁর আর এক নাম সঙ্কর্ষণ। পাতালেরও ত্রিশ হাজার যোজন নীচে তিনি শুয়ে আছেন। তাঁর হাজার মাথার একটির উপর গোটা ভূমণ্ডল, দেখায় যেন একটা সর্ষেদানা।',
  'Only some of the thousand heads are drawn, and not to scale with the earth he holds.': 'হাজার মাথার কয়েকটি মাত্র আঁকা হয়েছে। পৃথিবীর তুলনায় সেগুলো আসলে অনেক বড় হওয়ার কথা।',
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
    'সূর্য কত উঁচুতে, পঞ্চম স্কন্ধ তা বলে না। এক লক্ষ যোজনের হিসেবটি বিষ্ণুপুরাণের। শ্লোকে আছে, পুরো পথ ঘুরে আসতে নয় কোটি একান্ন লক্ষ যোজন। এত চওড়া একটি বৃত্তের পরিধি আসলে এর সামান্য বেশি।',
  'The ladder of lights': 'আকাশের ধাপে ধাপে',
  'Above the Sun stand the Moon, the nakshatras, Venus, Mercury, Mars, Jupiter, Saturn and the seven sages, each in its place. Highest is Dhruva, 37 lakh yojanas above the Sun. All of them go round him, like oxen round the post of a threshing floor.':
    'সূর্যের উপরে একে একে চাঁদ, নক্ষত্র, শুক্র, বুধ, মঙ্গল, বৃহস্পতি, শনি আর সপ্তর্ষি। সবার উপরে ধ্রুব, সূর্য থেকে সাঁইত্রিশ লক্ষ যোজন উঁচুতে। ধান মাড়াইয়ের সময় বলদ যেমন খুঁটির চারপাশে ঘোরে, এরাও তেমনই ধ্রুবকে ঘিরে ঘুরে চলে।',
  'One lakh yojanas above the rays of the Sun. It covers in a month what the Sun covers in a year. As it fills it makes the day of the gods, and as it wanes the day of the fathers.': 'সূর্যের কিরণের এক লক্ষ যোজন উপরে। সূর্যের যে পথ পেরোতে এক বছর লাগে, চাঁদের লাগে এক মাস। শুক্লপক্ষ দেবতাদের দিন, কৃষ্ণপক্ষ পিতৃপুরুষের।',
  'The nakshatras': 'নক্ষত্রেরা', 'Two lakh yojanas above the Moon. There are twenty-eight, counting Abhijit, fixed on the wheel of time.': 'চাঁদের দুই লক্ষ যোজন উপরে। অভিজিৎকে ধরে মোট আটাশটি, সবাই কালচক্রে গাঁথা।',
  'Burnouf’s edition of 1844 has three lakh here. Others have two.': 'ব্যুর্নুফের ১৮৪৪ সালের সংস্করণে এখানে তিন লক্ষ লেখা। অন্য সংস্করণে দুই লক্ষ।',
  'Two lakh yojanas above the nakshatras. It goes before the Sun, behind it or with it. It is nearly always kind, and brings rain.': 'নক্ষত্রদের দুই লক্ষ যোজন উপরে। কখনও সূর্যের আগে চলে, কখনও পিছনে, কখনও একসঙ্গে। প্রায় সব সময়ই শুভ, বৃষ্টি আনে।',
  'Two lakh yojanas above Venus. The son of the Moon, it mostly does good. When it leaves the Sun it warns of storms, clouds or drought.': 'শুক্রের দুই লক্ষ যোজন উপরে। চন্দ্রের ছেলে, বেশির ভাগ সময়ই শুভ। তবে সূর্যের থেকে সরে গেলে ঝড়, মেঘ বা খরার আশঙ্কা থাকে।',
  'Two lakh yojanas above Mercury. It crosses each rashi in three fortnights, unless it turns back.': 'বুধের দুই লক্ষ যোজন উপরে। বক্রী না হলে এক-একটা রাশি পেরোতে লাগে তিন পক্ষ।',
  'Two lakh yojanas above Mars. It stays a year in each rashi, unless it turns back.': 'মঙ্গলের দুই লক্ষ যোজন উপরে। বক্রী না হলে এক-একটা রাশিতে থাকে এক বছর।',
  'Two lakh yojanas above Jupiter. The slow one stays thirty months in each rashi, and takes thirty years to go through them all.': 'বৃহস্পতির দুই লক্ষ যোজন উপরে। শনি চলে ধীরে, এক-একটা রাশিতে থাকে ত্রিশ মাস। সব রাশি ঘুরে আসতে লাগে ত্রিশ বছর।',
  'The seven sages': 'সপ্তর্ষি', 'Eleven lakh yojanas above Saturn. They go round the place of Vishnu, wishing the worlds well.': 'শনির এগারো লক্ষ যোজন উপরে। জগতের মঙ্গল কামনা করে তাঁরা বিষ্ণুর পরম পদ প্রদক্ষিণ করেন।',
  'Thirteen lakh yojanas above the seven sages, in the highest place of Vishnu. He is the still post round which every light turns, driven by time and held up by the wind. Some see all the lights together as Shishumara, a creature of the water, with Dhruva at the tip of its tail.':
    'সপ্তর্ষির তেরো লক্ষ যোজন উপরে, বিষ্ণুর পরম পদে। ধ্রুব স্থির, তাঁকে ঘিরেই আকাশের সব আলো ঘোরে। কাল তাদের চালায়, বায়ু তাদের ধরে রাখে। কেউ কেউ আকাশের সব আলো মিলিয়ে শিশুমার নামে এক জলচর প্রাণীর রূপ দেখেন। তার লেজের ডগায় ধ্রুব।',
  'He is drawn above Meru, because the text has the lights go round both. The second axle of the Sun’s chariot, a quarter as long as the first, is fastened to him.': 'ভাগবতে আকাশের আলোগুলো মেরুকেও ঘিরে ঘোরে, ধ্রুবকেও। তাই ধ্রুবকে মেরুর ঠিক উপরে আঁকা হয়েছে। সূর্যের রথে আর একটি অক্ষ আছে, প্রথমটির চার ভাগের এক ভাগ লম্বা। সেটি ধ্রুবের সঙ্গে বাঁধা।',
  'The golden land': 'সোনার মাটি',
  'Past the last sea the ground is gold, smooth as the face of a mirror. Whatever is set down on it is never found again, so every creature has left it. It is as wide as from Meru to Manasottara.':
    'শেষ সমুদ্র পেরোলে সোনার মাটি, আয়নার মতো মসৃণ। সেখানে কিছু রাখলে আর ফিরে পাওয়া যায় না, তাই কোনও প্রাণী সেখানে থাকে না। মেরু থেকে মানসোত্তর যতটা দূর, এই জমি ততটাই চওড়া।',
  'Lokaloka, the edge of light': 'লোকালোক, আলোর শেষ সীমা',
  'The mountain between the lit worlds and the unlit. It is so high and so wide that no light, from the Sun up to Dhruva, ever gets past it. Four great elephants stand on it, and Vishnu himself, for the good of all the worlds.':
    'এই পর্বতের এক দিকে আলো, অন্য দিকে অন্ধকার। এত উঁচু আর এত চওড়া যে সূর্য থেকে ধ্রুব, কারও আলোই একে পেরোতে পারে না। এর উপরে দাঁড়িয়ে আছে চার দিকের চার হাতি, দিগ্‌গজ। জগতের মঙ্গলের জন্য স্বয়ং বিষ্ণুও এখানে আছেন।',
  'Verse 38 calls it a fourth part of the 50 crore of the sphere. We follow Vishvanatha’s commentary, which makes that its width and height, 12 and a half crore. Others take it as the distance from Meru. Its shape is ours.':
    '৩৮ নম্বর শ্লোকে আছে, লোকালোক পঞ্চাশ কোটি যোজনের ভূগোলের চার ভাগের এক ভাগ। এখানে বিশ্বনাথ চক্রবর্তীর টীকা মানা হয়েছে: পর্বতটি সাড়ে বারো কোটি যোজন চওড়া, উঁচুও ততটাই। অন্য মতে, এটি মেরু থেকে পর্বতের দূরত্ব। পর্বতের চেহারা আমাদের কল্পনা।',
  'The land without light': 'যেখানে আলো নেই', 'Beyond Lokaloka no sun has ever shone. Past it, they say, is the pure way of the masters of yoga.': 'লোকালোকের ওপারে কোনও দিন সূর্যের আলো পড়েনি। শোনা যায়, তারও ওপারে আছে শুদ্ধ এক পথ, সেখানে যান শুধু যোগেশ্বরেরা।',
  'The egg, cut open': 'ব্রহ্মাণ্ড, কেটে দেখানো',
  'The world of Srimad Bhagavatam. Drag, or use the arrow keys, to look around. Tap a name to learn about it. Pinch, scroll, or press plus and minus to zoom.':
    'শ্রীমদ্ভাগবতের জগৎ। আঙুল দিয়ে টেনে বা তীরচিহ্ন দেওয়া কি টিপে চারদিক দেখুন। কোনও নামের কথা জানতে তার উপর আঙুল ছোঁয়ান। কাছে বা দূরে যেতে দু’আঙুলে টানুন, স্ক্রোল করুন, বা প্লাস-মাইনাস টিপুন।',
  'Back to the sky': 'আকাশে ফিরুন', 'Zoom in': 'কাছে আসুন', 'Zoom out': 'দূরে যান', 'Srimad Bhagavatam': 'শ্রীমদ্ভাগবত',
  'Another picture of the world, not the sky of the Surya Siddhanta': 'জগতের আর এক ছবি, সূর্যসিদ্ধান্তের আকাশ নয়',
  Measures: 'মাপজোক', 'The world of Srimad Bhagavatam': 'শ্রীমদ্ভাগবতের জগৎ', 'The measures of the world': 'জগতের মাপজোক',
  'Srimad Bhagavatam 5.{0}': 'শ্রীমদ্ভাগবত ৫.{0}', 'Stop the Sun': 'সূর্য থামান', 'Let a day pass': 'একটা দিন চালান',
  Meru: 'মেরু', Bharata: 'ভারত', Himalaya: 'হিমালয়', Kimpurusha: 'কিম্পুরুষ', Ilavrita: 'ইলাবৃত', Ramyaka: 'রম্যক', Hiranmaya: 'হিরণ্ময়', Kuru: 'কুরু', Ketumala: 'কেতুমাল', Bhadrashva: 'ভদ্রাশ্ব',
  'Indra’s city': 'ইন্দ্রের পুরী', 'Yama’s city': 'যমের পুরী', 'Varuna’s city': 'বরুণের পুরী', 'Soma’s city': 'সোমের পুরী', Lokaloka: 'লোকালোক',
  Jambudvipa: 'জম্বুদ্বীপ', 'Salt sea': 'লবণসমুদ্র', 'Sugarcane juice': 'আখের রস', Wine: 'সুরা', Ghee: 'ঘি', Milk: 'দুধ', Whey: 'দইয়ের ঘোল', 'Sweet water': 'মিষ্টি জল', Nakshatras: 'নক্ষত্র', 'Seven sages': 'সপ্তর্ষি',
  '{0} crore': '{0} কোটি', '{0} lakh': '{0} লক্ষ', '{0} thousand': '{0} হাজার',
  'All in yojanas. The drawing keeps to these measures, from the mountains of Bharata to the outermost layer of the egg, each to scale with the rest. Lines, lights, names and paintings are drawn larger, so that they can be seen.': 'সব মাপ যোজনে। ভারতের পাহাড় থেকে ব্রহ্মাণ্ডের সবচেয়ে বাইরের স্তর পর্যন্ত ছবিটি এই মাপ ধরেই আঁকা, কে কার চেয়ে কত বড় তা ঠিক আছে। শুধু দাগ, আলো, নাম আর ছবিগুলো বড় করা হয়েছে, যাতে চোখে পড়ে।',
  'From Meru outwards': 'মেরু থেকে বাইরের দিকে', Width: 'চওড়া', 'Ends at': 'কত দূর পর্যন্ত', 'Above the earth': 'পৃথিবীর উপরে', Height: 'উচ্চতা', Depth: 'গভীরতা',
  'The heights start from one lakh for the Sun, which is from the Vishnu Purana. Canto 5 gives the steps from there to Dhruva. Those above Dhruva are from the Vishnu Purana too.':
    'সূর্যকে এক লক্ষ যোজন উঁচুতে ধরে হিসেব শুরু, এই মাপটা বিষ্ণুপুরাণের। সেখান থেকে ধ্রুব পর্যন্ত মাপ পঞ্চম স্কন্ধের। ধ্রুবের উপরের মাপগুলো আবার বিষ্ণুপুরাণ থেকে নেওয়া।',
  'The worlds above': 'উপরের লোক',
  Maharloka: 'মহর্লোক', 'One crore yojanas above Dhruva. Bhrigu and other sages live here for a whole day of Brahma. When that day ends and the three worlds below burn, the heat drives them up to Janaloka.':
    'ধ্রুবের এক কোটি যোজন উপরে। ভৃগু ও অন্য ঋষিরা ব্রহ্মার গোটা একটা দিন এখানে থাকেন। দিনের শেষে নীচের তিন লোক যখন আগুনে পুড়তে থাকে, তার তাপে তাঁরা উঠে যান জনলোকে।',
  Janaloka: 'জনলোক', 'Two crore yojanas above Maharloka. Sanandana and the other pure-minded sons of Brahma live here. Through the night of Brahma, when all below is under water, its people sing to Hari asleep on Ananta.':
    'মহর্লোকের দু’কোটি যোজন উপরে। এখানে থাকেন সনন্দন আর ব্রহ্মার অন্য শুদ্ধচিত্ত ছেলেরা। ব্রহ্মার রাতে নীচের সব কিছু যখন জলে ডোবা, অনন্তের উপর ঘুমিয়ে থাকা হরির স্তব করেন এখানকার বাসিন্দারা।',
  Tapoloka: 'তপোলোক', 'Eight crore yojanas above Janaloka. The gods called Vairajas live here, and no fire can burn them.': 'জনলোকের আট কোটি যোজন উপরে। এখানে থাকেন বৈরাজ নামের দেবতারা। কোনও আগুন তাঁদের পোড়াতে পারে না।',
  'Eggs without number': 'অগুনতি ব্রহ্মাণ্ড',
  'There are fourteen worlds: seven beneath the ground, and seven from the earth up. Bhurloka is the earth. Bhuvarloka is the air as far as the Sun, and Svarloka goes from the Sun to Dhruva. High over Dhruva stand Maharloka, Janaloka, Tapoloka and, highest of all, Brahmaloka, which is also called Satyaloka.':
    'মোট চোদ্দটা লোক: সাতটা মাটির নীচে, আর পৃথিবী থেকে উপরের দিকে সাতটা। পৃথিবী হল ভূর্লোক। সেখান থেকে সূর্য পর্যন্ত ভুবর্লোক, আর সূর্য থেকে ধ্রুব পর্যন্ত স্বর্লোক। ধ্রুবের অনেক উপরে মহর্লোক, জনলোক, তপোলোক, আর সবার উপরে ব্রহ্মলোক, যার আর এক নাম সত্যলোক।',
  'Brahmaloka': 'ব্রহ্মলোক',
  'Brahmaloka, the world of Brahma': 'ব্রহ্মলোক, ব্রহ্মার নিজের জগৎ',
  'Twelve crore yojanas above Tapoloka, and the last world below the shell. It is also called Satyaloka. There is no grief here, no age, death or fear. The only pain is pity, for those below who do not know the way.':
    'তপোলোকের বারো কোটি যোজন উপরে, এর পরে শুধু ব্রহ্মাণ্ডের খোলা। আর এক নাম সত্যলোক। এখানে শোক নেই, জরা নেই, মৃত্যু বা ভয়ও নেই। কষ্ট শুধু একটাই: নীচে যারা পথ না জেনে দুঃখ পাচ্ছে, তাদের জন্য মায়া।',
  'Painting of Brahma: Chamba, about 1700. Cleveland Museum of Art.':
    'ব্রহ্মার ছবি: চাম্বা, আনুমানিক ১৭০০ সাল। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট।',
  'Kailasa': 'কৈলাস',
  'Kailasa, the home of Shiva': 'কৈলাস, শিবের বাসস্থান',
  'Eight low mountains stand round the foot of Meru, two on each side. Kailasa is one of the two on the south, 18 thousand yojanas long and 2 thousand high. Its peaks are of many jewels, with streams and singing birds. Under a banyan 100 yojanas high the gods found Shiva sitting in peace, the crescent Moon on his brow and sages round him. Vishnu himself says that he, Brahma and Shiva are one.':
    'মেরুর গোড়ায় চার দিকে দুটো করে মোট আটটা নিচু পাহাড়। দক্ষিণের দুটোর একটা কৈলাস, ১৮ হাজার যোজন লম্বা আর ২ হাজার যোজন উঁচু। তার চূড়ায় নানা রঙের মণি, গায়ে ঝরনা, গাছে গাছে পাখির ডাক। একবার দেবতারা এসে দেখেন, ১০০ যোজন উঁচু এক বটগাছের তলায় শিব শান্ত হয়ে বসে আছেন। কপালে চাঁদের ফালি, চার পাশে ঋষিরা। বিষ্ণু নিজেই বলেছেন, তিনি, ব্রহ্মা আর শিব একই।',
  'Canto 5 gives the mountain its place, and Canto 4 tells of Shiva there. That the two are one is our reading. The white colour is ours.':
    'পাহাড়টা কোথায়, তা আছে পঞ্চম স্কন্ধে। শিবের কথা আছে চতুর্থ স্কন্ধে। দুটো যে একই কৈলাস, সেটা আমরা ধরে নিয়েছি। সাদা রংটাও আমাদের দেওয়া।',
  'Painting: Shiva and Devi, Pahari, about 1675. Cleveland Museum of Art.':
    'ছবি: শিব ও দেবী, পাহাড়ি শৈলী, আনুমানিক ১৬৭৫ সাল। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট।',
  'Svarga, the heaven of the gods': 'স্বর্গ, দেবতাদের দেশ',
  'On top of Meru stands the golden city of Brahma, and round it the cities of the eight guardians, with Indra in the east. The Ganga of the sky is the moat of Indra’s city. Its walls are like fire, its gates are crystal, and in the Nandana garden the trees bend with flowers and fruit. Merit brings people here. When it is spent, they fall back to earth.':
    'মেরুর মাথায় ব্রহ্মার সোনার পুরী, আর তাকে ঘিরে আট দিকপালের আট পুরী। ইন্দ্রের পুরী পুব দিকে। আকাশগঙ্গা তার পরিখা, পাঁচিল আগুনের মতো উজ্জ্বল, তোরণ স্ফটিকের। নন্দন বাগানে ফুলে ফলে গাছের ডাল নুয়ে থাকে। পুণ্য করলে মানুষ এখানে আসে। পুণ্য ফুরোলে আবার পৃথিবীতে ফিরে যেতে হয়।',
  'Canto 8 describes Indra’s city without saying where it stands. We take it to be the one on Meru. The shapes of the towers are ours. The Vishnu Purana also calls the whole space from the Sun to Dhruva Svarloka.':
    'ইন্দ্রের পুরীর বর্ণনা আছে অষ্টম স্কন্ধে, তবে সেটা কোথায় তা বলা নেই। আমরা ধরে নিয়েছি, মেরুর উপরের পুরীটাই সেই পুরী। মন্দিরের চেহারা আমাদের কল্পনা। বিষ্ণুপুরাণ আবার সূর্য থেকে ধ্রুব পর্যন্ত পুরোটাকেই স্বর্লোক বলে।',
  'Brahma’s city': 'ব্রহ্মার পুরী',
  'An egg with all its seven layers is like one atom among crores upon crores of others, drifting like specks of dust in the open sky. Drag to move among them as far as you like. There is no end to them. Two fingers, or the right button of a mouse, turn the view. Tap any egg to go in.':
    'সাতটা স্তর সমেত গোটা ব্রহ্মাণ্ডটাও যেন একটা পরমাণু, আশপাশে এমন আরও কোটি কোটি, খোলা আকাশে ধুলোর কণার মতো ভেসে চলেছে। আঙুল দিয়ে টেনে যত দূর খুশি চলে যান, এর কোনও শেষ নেই। দু’আঙুলে, বা মাউসের ডান বোতাম চেপে টানলে চারদিক ঘুরে দেখা যায়। ভিতরে যেতে যে কোনও ব্রহ্মাণ্ড ছোঁন।',
  'The text tells of the inside of only one egg, so each opens the same here. The site works out new eggs as you go, so their places are ours. From here on nothing has a measure.':
    'ভিতরে কী আছে, ভাগবতে তা একটা ব্রহ্মাণ্ডেরই বলা আছে, তাই এখানে সবগুলোর ভিতরটা একই রকম। আপনি যত এগোবেন, সাইট তত নতুন ব্রহ্মাণ্ড বসাবে, তাই কোনটা কোথায় তা আমাদের কল্পনা। এর পর থেকে আর কিছুরই মাপ নেই।',
  'Fly on through the eggs': 'ব্রহ্মাণ্ডের ভিড়ে উড়ে চলুন', 'Stop here': 'এখানে থামুন',
  'The egg': 'ব্রহ্মাণ্ড',
  'Egg': 'ব্রহ্মাণ্ড',
  'The whole egg': 'গোটা ব্রহ্মাণ্ড',
  'The eggs': 'ব্রহ্মাণ্ড',
  'Past the eggs': 'সব ব্রহ্মাণ্ডের ওপারে',
  'The seven layers of an egg': 'ব্রহ্মাণ্ডের সাত স্তর',
  'The seven layers round the egg': 'ব্রহ্মাণ্ড ঘিরে সাত স্তর',
  'Thickness': 'কত পুরু',
  '{0} crore crore': '{0} কোটি কোটি',
  '{0} lakh crore': '{0} লক্ষ কোটি',
  'Layer of earth': 'মাটির স্তর',
  'Layer of water': 'জলের স্তর',
  'Layer of fire': 'আগুনের স্তর',
  'Layer of air': 'বাতাসের স্তর',
  'Layer of space': 'আকাশের স্তর',
  'Layer of the sense of self': 'অহংকারের স্তর',
  'Layer of the great principle': 'মহৎ তত্ত্বের স্তর',
  'The layer of earth': 'মাটির স্তর',
  'The layer of water': 'জলের স্তর',
  'The layer of fire': 'আগুনের স্তর',
  'The layer of air': 'বাতাসের স্তর',
  'The layer of space': 'আকাশের স্তর',
  'The layer of the sense of self': 'অহংকারের স্তর, ‘আমি’ বোধ',
  'The layer of the great principle': 'মহৎ তত্ত্বের স্তর',
  'The verses say that each layer is ten times the one before, but not how thick the first is. We follow Bhaktivedanta Swami’s commentary, which makes it ten times the egg itself. The colours are ours.':
    'শ্লোকে আছে, প্রতিটা স্তর তার আগেরটার দশ গুণ। কিন্তু প্রথমটা কত পুরু, তা বলা নেই। আমরা ভক্তিবেদান্ত স্বামীর টীকা মেনেছি, তাতে প্রথম স্তর গোটা ব্রহ্মাণ্ডের দশ গুণ। রংগুলো আমাদের দেওয়া।',
  'Seven layers wrap the egg, one round another, each ten times as thick as the one inside it. The first is earth, 500 crore yojanas thick. Already the whole egg, with all its worlds, is only the small round in the middle. Earth is what has smell, and it also holds the sound, touch, form and taste of the others.':
    'ব্রহ্মাণ্ডকে ঘিরে একটার বাইরে একটা সাতটা স্তর, প্রতিটা তার ভিতরেরটার দশ গুণ পুরু। প্রথমটা মাটির, ৫০০ কোটি যোজন পুরু। এর মধ্যেই সব লোক সমেত গোটা ব্রহ্মাণ্ডটা হয়ে গেছে মাঝখানের ওই ছোট্ট গোলটা। মাটির নিজের গুণ গন্ধ। বাকিদের শব্দ, স্পর্শ, রূপ আর রসও এতে আছে।',
  'Round the earth lies water, 5 thousand crore yojanas thick. Taste belongs to it. It wets and softens, quenches thirst, keeps creatures alive and takes away heat.':
    'মাটির বাইরে জল, ৫ হাজার কোটি যোজন পুরু। জলের গুণ রস, মানে স্বাদ। জল ভেজায়, নরম করে, তেষ্টা মেটায়, প্রাণ বাঁচায়, গরম কমায়।',
  'Round the water burns fire, 50 thousand crore yojanas thick. Form belongs to it, all that the eye sees. It gives light, cooks, dries and drives off the cold.':
    'জলের বাইরে আগুন, ৫০ হাজার কোটি যোজন পুরু। আগুনের গুণ রূপ, মানে চোখে যা দেখা যায়। আগুন আলো দেয়, রান্না করে, শুকোয়, শীত তাড়ায়।',
  'Round the fire moves air, 5 lakh crore yojanas thick. Touch belongs to it. It stirs things and brings them together, and carries scent and sound to those who sense them.':
    'আগুনের বাইরে বাতাস, ৫ লক্ষ কোটি যোজন পুরু। বাতাসের গুণ স্পর্শ। বাতাস সব কিছু নাড়ায়, এক জায়গায় জড়ো করে, গন্ধ আর শব্দ বয়ে এনে নাকে-কানে পৌঁছে দেয়।',
  'Round the air is space, 50 lakh crore yojanas thick. Sound belongs to it. It gives every creature room, inside and outside.':
    'বাতাসের বাইরে আকাশ, মানে ফাঁকা জায়গা, ৫০ লক্ষ কোটি যোজন পুরু। আকাশের গুণ শব্দ। ভিতরে হোক বা বাইরে, সবাইকে জায়গা দেয় আকাশই।',
  'Round space is ahankara, the sense of “I”, 5 crore crore yojanas thick. It is of three kinds: calm, restless and dull. From it come the mind, the senses and the five elements inside.':
    'আকাশের বাইরে অহংকার, মানে ‘আমি’ বোধ, ৫ কোটি কোটি যোজন পুরু। অহংকার তিন রকম: শান্ত, চঞ্চল আর জড়। মন, ইন্দ্রিয় আর ভিতরের পাঁচ ভূত, সবই এর থেকে এসেছে।',
  'The last is mahat, the great principle, 50 crore crore yojanas thick, ten lakh times the first. It is the first thing to wake when creation begins. It is clear and calm, and holds the whole world within it as a seed does. Outside it is only nature, not yet formed.':
    'সবার বাইরে মহৎ তত্ত্ব, ৫০ কোটি কোটি যোজন পুরু, প্রথম স্তরের দশ লক্ষ গুণ। সৃষ্টির শুরুতে সবার আগে জাগে এটাই। এটা স্বচ্ছ আর শান্ত, বীজের মতো গোটা জগৎকে নিজের মধ্যে ধরে রাখে। এর বাইরে শুধু প্রকৃতি, তখনও কোনও রূপ নেয়নি।',
  'Vishnu, past all the eggs': 'সব ব্রহ্মাণ্ডের ওপারে বিষ্ণু',
  'He lies on the waters in the sleep of yoga, with Ananta for his bed. The eggs go in and out of the pores of his skin, like specks of dust through a window. Every Brahma lives only as long as one breath of his. From the lotus of his navel Brahma is born, and all the avatars come from him.':
    'অনন্ত নাগের শয্যায়, জলের উপর তিনি যোগনিদ্রায় শুয়ে আছেন। জানলা দিয়ে যেমন ধুলোর কণা আসে যায়, তাঁর রোমকূপ দিয়ে তেমনই ব্রহ্মাণ্ড আসে যায়। তাঁর একটা নিঃশ্বাস যতক্ষণ, এক একজন ব্রহ্মার আয়ু ততটুকুই। তাঁর নাভির পদ্ম থেকে ব্রহ্মার জন্ম, আর সব অবতার আসেন তাঁর থেকেই।',
  'Many teachers tell apart the Vishnu whose pores hold the eggs and the one inside each egg, from whose navel Brahma is born. The painting shows the second. The specks of light round him are ours.':
    'অনেক আচার্যের মতে, যাঁর রোমকূপে সব ব্রহ্মাণ্ড আর যাঁর নাভি থেকে ব্রহ্মার জন্ম, তাঁরা বিষ্ণুর দুই রূপ। দ্বিতীয়জন থাকেন প্রতিটা ব্রহ্মাণ্ডের ভিতরে। ছবিটা তাঁর। চার পাশের আলোর কণাগুলো আমাদের আঁকা।',
  'Srimad Bhagavatam {0}; Brahma Samhita {1}': 'শ্রীমদ্ভাগবত {0}; ব্রহ্মসংহিতা {1}',
  'Painting: Vishnu on Ananta, with Lakshmi and Brahma. Chamba, about 1700. Cleveland Museum of Art.':
    'ছবি: অনন্তশয্যায় বিষ্ণু, সঙ্গে লক্ষ্মী ও ব্রহ্মা। চাম্বা, আনুমানিক ১৭০০ সাল। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট।',
  'Vaikuntha, his own place': 'বৈকুণ্ঠ, তাঁর নিজের ধাম',
  'No place is higher than this. Time has no power here, nor has maya, and there is no sorrow, confusion or fear. The Lord has four arms, a crown and yellow robes, and he is smiling. Lakshmi serves him, and all who live here shine like lightning among clouds. He showed it to Brahma, who had looked for him with long penance. The Bhagavatam also calls Krishna the Lord himself.':
    'এর চেয়ে উঁচু আর কোনও জায়গা নেই। এখানে কালের জোর খাটে না, মায়ারও না। দুঃখ, মোহ, ভয়, কিছুই নেই। ভগবানের চার হাত, মাথায় মুকুট, পরনে হলুদ কাপড়, মুখে হাসি। লক্ষ্মী তাঁর সেবা করেন। যাঁরা এখানে থাকেন, তাঁরা যেন মেঘের মধ্যে বিদ্যুতের মতো উজ্জ্বল। ব্রহ্মা অনেক তপস্যা করে তাঁকে খুঁজেছিলেন, তাই তাঁকে তিনি এই ধাম দেখান। ভাগবত কৃষ্ণকেও বলে স্বয়ং ভগবান।',
  'The text gives this place no distance and no size, so it is not to any scale. The golden light is the painter’s.':
    'বৈকুণ্ঠ কত দূরে বা কত বড়, ভাগবতে তা বলা নেই, তাই এখানে কোনও মাপ নেই। সোনালি আলোটা শিল্পীর ছবি থেকেই নেওয়া।',
  'Painting: Vishnu and Lakshmi on Garuda. Bundi, about 1750. Cleveland Museum of Art.':
    'ছবি: গরুড়ের পিঠে বিষ্ণু ও লক্ষ্মী। বুন্দি, আনুমানিক ১৭৫০ সাল। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট।',
  'The Sanskrit text of Srimad Bhagavatam, Canto 5, chapters 16 to 25, checked against Eugène Burnouf’s edition and translation of 1844. For Kailasa, Svarga, the worlds above Dhruva, the other eggs and Vishnu, verses from other cantos, one from the Brahma Samhita, and the Vishnu Purana, book 2, chapter 7, in H. H. Wilson’s translation of 1840. It is retold here, not quoted. The verse is on every card, and so is what the text leaves open.':
    'শ্রীমদ্ভাগবতের পঞ্চম স্কন্ধের মূল সংস্কৃত, অধ্যায় ১৬ থেকে ২৫, ১৮৪৪ সালে ছাপা ইউজেন ব্যুর্নুফের সংস্করণ ও অনুবাদের সঙ্গে মিলিয়ে দেখা। কৈলাস, স্বর্গ, ধ্রুবের উপরের লোক, অন্য ব্রহ্মাণ্ড আর বিষ্ণুর কথা নেওয়া হয়েছে ভাগবতের অন্য স্কন্ধ থেকে, ব্রহ্মসংহিতার একটা শ্লোক থেকে, আর বিষ্ণুপুরাণের দ্বিতীয় অংশের সপ্তম অধ্যায় থেকে (এইচ. এইচ. উইলসনের ১৮৪০ সালের অনুবাদ)। কথাগুলো আমরা নিজেদের ভাষায় লিখেছি, এ কোনও ছাপা অনুবাদের উদ্ধৃতি নয়। কোন শ্লোক থেকে নেওয়া, প্রতি পাতায় লেখা আছে। শাস্ত্রে যা স্পষ্ট বলা নেই, সেটাও বলা আছে।',
  'The paintings were made between about 1675 and 1750, long after the text. The Cleveland Museum of Art gives them freely for any use. We cut them out and softened their edges.':
    'ছবিগুলো আনুমানিক ১৬৭৫ থেকে ১৭৫০ সালের মধ্যে আঁকা, ভাগবতের অনেক পরে। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট এগুলো সবাইকে ইচ্ছেমতো ব্যবহার করতে দেয়। আমরা দরকার মতো কেটে নিয়ে ধারগুলো নরম করেছি।',
  Shivaloka: 'শিবলোক', Vaikuntha: 'বৈকুণ্ঠ', 'Shivaloka, beside Vaikuntha': 'বৈকুণ্ঠের পাশেই শিবলোক',
  'Kailasa, inside the egg, is Shiva’s home in this world. His highest light is out here. The gods tell him that not even Brahma, Vishnu or Indra can reach it. The three gunas are not there, and it is Brahman without division. Vishnu says that he, Brahma and Shiva are one, and that whoever sees no difference between them finds peace. So the two stand here on one level.':
    'ব্রহ্মাণ্ডের ভিতরে, এই জগতে শিবের ঘর কৈলাস। আর তাঁর পরম জ্যোতি এইখানে, সব কিছুর ওপারে। দেবতারা শিবকে বলেন, ব্রহ্মা, বিষ্ণু বা ইন্দ্রও সেখানে পৌঁছতে পারেন না। সেখানে তিন গুণ নেই, সেটাই অখণ্ড ব্রহ্ম। বিষ্ণু নিজে বলেছেন, তিনি, ব্রহ্মা আর শিব একই, আর তাঁদের মধ্যে যে কোনও ভেদ দেখে না, সে-ই শান্তি পায়। তাই এখানে দুজনের ধাম পাশাপাশি, একই উচ্চতায়।',
  'Setting the two side by side is our reading of Vishnu’s words. The Brahma Samhita names Shiva’s place and Vishnu’s together, below Krishna’s Goloka. Schools differ on which is higher.':
    'দুটো ধামকে পাশাপাশি রেখেছি আমরা, বিষ্ণুর ওই কথার ভরসায়। ব্রহ্মসংহিতা শিবের ধাম আর বিষ্ণুর ধামের নাম একসঙ্গে করে, কৃষ্ণের গোলোকের নীচে। কোনটা বেশি উঁচু, তা নিয়ে নানা সম্প্রদায়ের নানা মত।',
  'Paintings: Shiva and Devi, about 1675, and Vishnu and Lakshmi, about 1750. Cleveland Museum of Art.':
    'ছবি: শিব ও দেবী, আনুমানিক ১৬৭৫ সাল। বিষ্ণু ও লক্ষ্মী, আনুমানিক ১৭৫০ সাল। ক্লিভল্যান্ড মিউজিয়াম অফ আর্ট।',
  Svarga: 'স্বর্গ', 'The lower worlds': 'নীচের সাত লোক',
  'The world is a closed egg, 50 crore yojanas across. Here it is cut open, and everything in it is to scale. The earth lies across the middle, thin as a line. Four worlds stand high above it, up to Brahma’s. The other three upper worlds and the seven lower ones lie so close to the earth that from here they are all one point. Tap a name to go there.':
    'জগৎটা একটা বন্ধ ডিমের মতো, এ পাশ থেকে ও পাশ ৫০ কোটি যোজন। এখানে সেটা কেটে ভিতরটা দেখানো হয়েছে, আর ভিতরের সব কিছু ঠিক মাপে আঁকা। মাঝ বরাবর পৃথিবী, একটা রেখার মতো সরু। তার অনেক উপরে চারটে লোক, সবার উপরে ব্রহ্মার। উপরের বাকি তিন লোক আর নীচের সাত লোক পৃথিবীর এত কাছে যে এখান থেকে সব মিলে একটাই বিন্দু। যেখানে যেতে চান, সেই নামটা ছোঁন।',
  'Names, lights and paintings are drawn larger than they are, so that they can be seen. How wide the upper worlds are is not told.':
    'নাম, আলো আর ছবিগুলো আসলের চেয়ে বড় করে আঁকা, যাতে চোখে পড়ে। উপরের লোকগুলো কত চওড়া, কোথাও বলা নেই।',
  'The Bhagavatam names these worlds. Their heights are from the Vishnu Purana, and are drawn to scale. How wide the upper four are is not told.':
    'লোকগুলোর নাম ভাগবতে আছে। কোনটা কত উঁচুতে, তা বিষ্ণুপুরাণ থেকে নেওয়া, আর সেই মাপেই আঁকা। উপরের চারটে কত চওড়া, কোথাও বলা নেই।',
  'The height is from the Vishnu Purana. It is drawn to scale. The width and look are ours.':
    'কত উঁচুতে, তা বিষ্ণুপুরাণ থেকে নেওয়া, আর সেই মাপেই আঁকা। কত চওড়া আর দেখতে কেমন, তা আমাদের কল্পনা।',
  'The air between the earth and the Sun. High in it, below Rahu, live the Siddhas, the Charanas and the Vidyadharas. Lower down, as far as the wind blows and the clouds reach, Yakshas, Rakshasas and ghosts roam.':
    'পৃথিবী আর সূর্যের মাঝের আকাশ। তার উপর দিকে, রাহুর নীচে, থাকেন সিদ্ধ, চারণ আর বিদ্যাধরেরা। আরও নীচে, যত দূর হাওয়া বয় আর মেঘ ওঠে, সেখানে ঘুরে বেড়ায় যক্ষ, রাক্ষস আর ভূতপ্রেত।',
  'The earth itself: Jambudvipa with Bharata in it, and round it seas and islands by turns, as far as the golden land and Lokaloka. All of it is one round, with Meru in the middle.':
    'এই পৃথিবী। মাঝে জম্বুদ্বীপ, তার মধ্যেই ভারত। তাকে ঘিরে একটা করে সমুদ্র, একটা করে দ্বীপ, এ ভাবে সোনার দেশ আর লোকালোক পর্যন্ত। পুরোটা মিলে একটাই গোল চাকতি, মাঝখানে মেরু।',
  'Water lies beneath the earth, at the bottom of the egg. Between the two, on the south, are the home of the Pitris and the realm of Yama, who judges the dead.':
    'পৃথিবীর নীচে, ব্রহ্মাণ্ডের একেবারে তলায় জল। জল আর পৃথিবীর মাঝে, দক্ষিণ দিকে, পিতৃপুরুষদের থাকার জায়গা আর যমের রাজ্য। মৃতদের বিচার করেন যম।',
  'How deep the water is, and how far below Ananta, is not told.':
    'জল কত গভীর, অনন্তের কতটা নীচে, তা বলা নেই।',
  'It fills all the space up to the Sun. The disc only marks its place.':
    'সূর্য পর্যন্ত পুরো ফাঁকা জায়গাটাই ভুবর্লোক। চাকতিটা শুধু জায়গা বোঝানোর জন্য।',
  'The water beneath': 'নীচের জল',
  'Water': 'জল',
  'Bhurloka, the earth': 'ভূর্লোক, আমাদের পৃথিবী',
  'Bhuvarloka, the air': 'ভুবর্লোক, মাঝের আকাশ',
  'Bhurloka': 'ভূর্লোক',
  'Bhuvarloka': 'ভুবর্লোক',
  'All worlds': 'সব লোক',
  'All worlds, from the highest down': 'সব লোক, উপর থেকে নীচে',
  'The seven upper worlds': 'উপরের সাত লোক',
  'The seven lower worlds': 'নীচের সাত লোক',
  'On the earth': 'পৃথিবীতে',
  'Getting the picture ready. The first time can take a few seconds.': 'ছবিটা তৈরি হচ্ছে। প্রথমবার কয়েক সেকেন্ড লাগতে পারে।',
  'Tap a name to read about it. Drag to turn. Pinch to go in or out.': 'নাম টিপলে তার কথা পড়তে পারবেন। আঙুল টেনে ঘুরিয়ে দেখুন। দু’আঙুলে কাছে বা দূরে যান।', 'Read about this': 'এর কথা পড়ুন',
  'Srimad Bhagavatam {0}': 'শ্রীমদ্ভাগবত {0}', 'Srimad Bhagavatam {0}; Vishnu Purana {1}': 'শ্রীমদ্ভাগবত {0}; বিষ্ণুপুরাণ {1}',
  'Where this comes from': 'কোথা থেকে পেলাম',
  'This is a different picture of the world from the Surya Siddhanta’s, and from modern astronomy’s. The site does not mix them or choose between them.': 'জগতের এই ছবি সূর্যসিদ্ধান্তের সঙ্গে মেলে না, আধুনিক জ্যোতির্বিজ্ঞানের সঙ্গেও না। আমরা এগুলো এক করে দেখাই না, কোনটি ঠিক সে বিচারও করি না।',
  Cosmos: 'ব্রহ্মাণ্ড', 'The cosmos': 'ব্রহ্মাণ্ড',
  ', or zooming out with two fingers when the sky is already as wide as it goes, leaves the sky for another picture of the world: that of Srimad Bhagavatam, Canto 5, as one egg cut open, with its fourteen worlds drawn to scale. From there you can go in to the earth and Meru, or out through its seven layers to the other eggs and beyond. It is not the Surya Siddhanta’s, and the two are never mixed. Each card names its verse.':
    ' টিপলে আকাশ ছেড়ে চলে যাবেন জগতের আর এক ছবিতে, শ্রীমদ্ভাগবতের পঞ্চম স্কন্ধে যেমন বলা আছে। গোটা ব্রহ্মাণ্ডটা সেখানে কেটে দেখানো, ভিতরের চোদ্দ লোক সব ঠিক মাপে আঁকা। সেখান থেকে ভিতরে পৃথিবী আর মেরুর দিকে যেতে পারেন, আবার সাতটা স্তর পেরিয়ে বাইরে অন্য সব ব্রহ্মাণ্ড ছাড়িয়েও যেতে পারেন। দু’আঙুলে আকাশ যতটা পারা যায় দূরে সরিয়ে আরও সরালেও সেখানে পৌঁছবেন। এ ছবি সূর্যসিদ্ধান্তের নয়, দুটিকে কখনও মেশানো হয়নি। কোন কথা কোন শ্লোকের, প্রতি পাতায় লেখা আছে।',
};
