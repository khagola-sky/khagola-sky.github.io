# Plan

Last updated 2027-01-01.

| Milestone | Status | Needs first |
|---|---|---|
| M0. Plan and sources | Done | Nothing |
| M1. Engine for Sun and Moon | Done | M0 |
| M2. Check against published tithi end times | Done, with differences of up to 3.4 minutes unexplained | M1 |
| M3. 3D sky, time scrubber and location | Done, with live location added 2026-12-27, not yet tried on a real phone | M1. May go ahead before M2 only with the "not verified" notice on screen |
| M4. Five planets, Rahu and Ketu, as a planetarium | Done | M1 and M3 |
| M5. Traditional meanings of nakshatras and tithis | Done | M4 |
| M6. Sky at a birth, the day's panjika, and Bengali | Done, Bengali not yet read by a fluent reader | M5 |
| M7. The cosmos of Bhagavatam Canto 5 | Done, not yet tried on a real phone | M6 |
| M9. Coming up, and sharing a sky | Done, not yet tried on a real phone | M8 |
| M8. Point the phone at the sky | Lock to motion is done, and the owner finds it smooth on their phone. The camera view is done, not yet tried on a real phone | M7 |
| M10. Grahan (eclipses) | Done 2026-12-27, not yet tried on a real phone | M9 and the live location mode |
| M11. When will this sky return? | Done 2026-12-27, not yet tried on a real phone | M6. Not M10 |
| M12. Tithi birthday | Done 2026-12-27, not yet tried on a real phone | M6 and M9. Not M10 or M11 |
| M13. Drik Siddhanta switch | Done 2026-12-28, not yet tried on a real phone | All before it |
| M14. Compass accuracy, and fitting the sky to the camera | Done 2027-01-01, not yet tried on a real phone | M8 and M13 |

Each milestone is built on a sub-branch, checked there, merged to `main` and pushed. There are no pull requests. Pushing to `main` publishes the site.

M10, M11 and M12 are built one at a time, in that order unless the owner picks another. Each has its own open questions, and the defaults there hold unless the owner says otherwise.

Work stops after each milestone. The next one starts only when the owner gives their OK (decided 2026-12-25).

**Data with clear terms (2026-12-27):** the owner approved replacing the Milky Way, which had no licence, with one made from ESO's panorama, and crediting ESA for the faint stars. The preview pictures were drawn again and renamed. Verified: the new Milky Way lies where the old one did, and 4,715 of the 4,717 old stars have a new one within 0.02°. Not verified: how the glow looks on a real phone.

## M1. Engine for Sun and Moon

Ahargana, true longitudes, tithi and nakshatra. Command-line output and tests, no graphics.

**Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.engine.json`, `eslint.config.js`, `.gitignore`, `src/engine/`, `src/cli/`, `tests/engine/`, `tests/cli/`.

**Done when**
- The five tithi end times in the table below come out within a few minutes in both SS modes, or the difference is explained.
- The bija set is swappable data with a name, and the output says which set is in use.
- Every constant in the code points to its row in [SOURCES.md](SOURCES.md).

**Reference values.** Output of an independent rough prototype, in IST, with tithis counted 1 to 30 from Shukla Pratipada. This is a sanity check, not truth.

| Tithi | With bija | Plain SS | Modern |
|---|---|---|---|
| 16 | 2026-12-25 05:23 | 2026-12-25 05:40 | 2026-12-25 03:08 |
| 17 | 2026-12-26 03:02 | 2026-12-26 03:18 | 2026-12-25 23:27 |
| 18 | 2026-12-27 00:46 | 2026-12-27 01:01 | 2026-12-26 20:06 |
| 19 | 2026-12-27 22:40 | 2026-12-27 22:53 | 2026-12-27 17:14 |
| 20 | 2026-12-28 20:47 | 2026-12-28 20:59 | 2026-12-28 14:59 |

Its method: Burgess's sine table; manda epicycles of 14° (Sun) and 32° (Moon), each reduced by 20′ at the odd quadrants; the Sun's apogee fixed at 77°16′; the Kali epoch at Ujjain mean midnight; no bhujantara correction.

Recomputed for M0 with throwaway code: both SS columns agree within 1 minute, and the modern column agrees to the minute using `astronomy-engine` 2.1.19. This shows that the table follows from the method. It does not show that the method is right.

## M2. Check against published tithi end times

The first plan was 30 days from a printed bija-corrected panjika. The owner has none, and a web search found no such table, so on 2026-12-25 they approved this instead:

1. **Plain mode, the real test.** Run the engine without bija against 30 consecutive tithis from the Uttaradi Math panchanga, 10 December 2026 to 8 January 2027.
2. **Bija mode, a rough comparison only.** Compare with six October 2026 times quoted in news reports.
3. **The notice stays.** The site keeps saying "Not verified against a printed panjika. Do not use for vrata or parana." (Reworded on 2026-12-27, below.)

For tithis, bija changes only one number, the Moon's apogee. A pass in plain mode therefore tests most of the calculation but leaves that number unproven.

**The 30 tithis are ready to use as test data.** Their times, dates and time zones were checked on the rendered PDF pages on 2026-12-25. Details are in [SOURCES.md](SOURCES.md#panjika-data-for-m2).

**Files:** `tests/fixtures/` (the 30 tithis and the six times, each with its source), `tests/panjika/`, `src/engine/` (bhujantara as a switch), `docs/VERIFICATION.md`.

**Done when**
- The dates and time zones have been checked against the pages (done 2026-12-25).
- The results are written up, with every difference listed.
- Any plain-mode difference beyond the panchanga's own rounding has been traced to a cause. If it cannot be, stop and report that.

**What to expect.** The prototype method differs from the Dubai edition by up to 3.5 minutes, and from the London edition by up to 8.8. The two editions disagree with each other by 6 and 9 minutes on tithis 4 and 13. The six October times run a steady 12 to 14 minutes later than bija mode. Applying bhujantara (verse ii. 46) cuts that to between 3 and 5 minutes; the rest is not explained.

## M3. 3D sky, time scrubber and location

A mobile-first sky with the Sun, Moon, horizon and time scrubber, plus the full location flow. Replaces the placeholder page.

**Files:** `index.html`, `vite.config.ts`, `src/sky/`, `src/ui/`, `src/location/`, `src/data/cities.ts`, `tests/ui/` (Playwright), `.github/workflows/pages.yml`, and removal of `public/index.html`.

**Done when**
- All 12 location rules in [CLAUDE.md](../CLAUDE.md) are met, and tests prove rules 1, 3, 6 and 7.
- Screenshots exist at 360x800, 800x360 and 1440x900, and the owner has a short checklist for a real phone.
- The table view works without WebGL.
- The "not verified" notice and the active bija set are on screen.
- The workflow builds with Vite and deploys `dist/`, and `public/index.html` is removed in the same change.

### Added after M3

- Done 2026-12-25: the time strip shows the Moon's nakshatras as well as the tithis, each with its start and end. Tapping one says what it measures.
- The traditional meaning of each nakshatra and tithi is now M5.

## M4. Five planets, Rahu and Ketu, as a planetarium

**Status: done 2026-12-25.** The owner asked for the site to be a planetarium, so M4 was built as one: see the M4 record.

## M5. Traditional meanings of nakshatras and tithis

This replaces the modern astronomy overlay, which the owner dropped on 2026-12-25 (modern places came back as a switch in M13): they want the Surya Siddhanta's own sky.

**Status: done 2026-12-25.**

Tapping a nakshatra, its star or a tithi tells what tradition says of it, such as its presiding deity and symbol.

**Done when**
- Every meaning shown has a book, verse and page in SOURCES.md, read on a page image. What no source gives is left out.
- Places where the source is unsure, or two sources differ, are recorded.

**Verified:** Burgess's notes for all 28 nakshatras and the Brihat Samhita's lists for the tithis, read on page images. A test holds the order of the lists.

Later the same day, gaps were filled from other books: Svati's deity, the word Phalguni, and the lords of the dark half.

**Not verified:** the translations against the Sanskrit, apart from the verses named in SOURCES.md. Other old lists differ in places, as noted there.

## M6. Sky at a birth, the day's panjika, and Bengali

**Status: done 2026-12-25.** The owner asked for these three together.

- **Birth sky.** Date, clock time and town, or "I don't know the time". The town sets the time zone as it was on that date. Nothing typed is stored, sent or put in the address, and it goes when the page closes.
- **Panjika.** Sunrise, sunset, tithi, nakshatra, yoga and karana for a day, and the times kept free of good work: barbela, kalbela, kulikbela, kalratri and kulikratri.
- **Bengali.** The whole site at https://khagola-sky.github.io/bn/. The build makes that page from `index.html` and `src/text/words-bn.ts`. A test fails if a text has no Bengali.

**Verified**
- The parts of the day, read on page images of Raghunandana's Jyotistattva, and the same on all seven weekdays in one website's panjika.
- The rules and names of yogas and karanas, on page images of Burgess.
- By tests on the built site: what is typed for a birth is in no storage, address or request and is gone after a reload; births in other time zones; and the layout of both languages from 240x320 to 1440x900.

**Not verified**
- The Bengali. The owner found the first version abysmal, so it was rewritten the same day in plain spoken Bengali, not word for word. They have not yet read the new one. No published Bengali translation of the Surya Siddhanta was found online, so the verses are still put into Bengali from Burgess's English.
- Any of it against a printed panjika. Yoga and karana ends differ by up to 14 minutes from the website compared.
- Indian births before 1948, where the clock may have kept a local time. The site only warns.
- A real phone.

**Left out:** Amritayoga and Mahendrayoga, because no source for their rule was found.

### Bengali dates and the 12-hour clock

Done 2026-12-25, at the owner's request. The Bengali date stands beside the English one under the time, in the panjika, in the table and on the birth card. One calendar shows both dates in each square and can be turned by English or by Bengali months. A birth can be typed in either. Clocks show 12 hours, with 24 to choose in the calendar. The choice is kept only while the page is open.

"Indian dates" was read as the calendar of Bengal's panjikas, not the national Saka calendar.

**Verified:** 24 month beginnings against a published calendar, and one worked example from 1855: see [VERIFICATION.md](VERIFICATION.md#bengali-dates). Tests cover picking by either calendar and both clocks.

**Not verified:** any printed panjika, other years, and a real phone. On screens narrower than 320 px the squares of the calendar are less than 44 px wide, because seven do not fit.

## M7. The cosmos of Bhagavatam Canto 5

**Status: done 2026-12-25.** The owner asked for it: a zoom out from the sky into the world of Srimad Bhagavatam, Canto 5.

It is a view of its own, opened by **Cosmos** or by zooming out past the widest sky. Its name and "not the sky of the Surya Siddhanta" stay on screen. The journey has twenty-five stops, from Bharata, Kailasa and Svarga on Meru out to the upper worlds, the seven layers of the egg, the eggs without number, Vishnu past them all, Vaikuntha, and Shivaloka on the same level, each with its verse. Four old paintings from a museum stand in it. The owner asked for the worlds above on 2026-12-25; then for "all lokas", Kailasa, the multiverse, and "him at the end outside" it, read as Vishnu and Vaikuntha. Everything is drawn to the text's own measures, so each step out shows an island twice as wide as the last. **Measures** lists them all.

**Files:** `src/cosmos/`, fetched only when opened; `tests/cosmos/`, `tests/ui/cosmos.spec.ts`.

**Verified**
- The measures, in the Sanskrit and on page images of Burnouf's 1844 edition, except the few marked in [SOURCES.md](SOURCES.md#the-cosmos-of-bhagavatam-canto-5-m7). Tests hold their sums to those in Vishvanatha's commentary.
- By tests on the built site: the way in and out, all eighteen stops, the passing day, the table of measures, Bengali, no WebGL, no request to other sites, and the layout on every screen size already covered.

**Not verified**
- The retelling, which is ours from the Sanskrit, by a scholar. The verses outside Canto 5 were read in Sanskrit e-texts, not on page images. The Bengali, by a fluent reader.
- How smooth it is on a real phone.

**Settled:** Lokaloka is a mountain 12.5 crore wide and high. The owner chose it on 2026-12-25.

**Moving by hand (2026-12-26):** the owner could not pinch past the other eggs, turn down to Patala, or see the upper worlds from every side. What is shown now depends on where the eye is, not on which button was pressed, so a pinch goes all the way to Shivaloka and the card follows. A drag turns right round the earth. The near side of Lokaloka is cut open when the eye comes down beside it. From middle distances, names for Svarga and the lower worlds hang at Meru and lead to them, because at that scale they are too small to see. Tested with simulated touches in Chrome, not on the owner's phone.

**The open globe (2026-12-26):** the owner found the lower worlds too tiny to notice, and the shells hard to make out. The cosmos now opens on the whole egg, cut open: seven wrappings outside, the seven upper and seven lower worlds inside, equally large and evenly set, with Ananta and the water beneath. Even spacing is not the texts' own, so the cards say so and **Measures** has the true distances. **All worlds** lists every one, to go straight to it. The card closes, stays closed on the way, and gives way as soon as a hand moves the view.

**To true scale (2026-12-27):** the owner asked that everything in the egg, and the egg itself, be to scale, that the seven layers be named and explained, and that any of the many eggs can be entered, with none called ours. This replaces the even spacing and thin wrappings of the day before. The journey now has twenty-five stops: each layer has its own, ten times wider than the last. The names of the ten worlds near the earth fan out from their true place, since from afar they are one point. A tap or a pinch enters any egg (`src/cosmos/eggs.ts`). How thick the first layer is follows a commentator, because the verses leave it open; see [SOURCES.md](SOURCES.md#what-is-to-scale). **Verified** by tests of the measures, of the way out through all layers, and of entering eggs near and far. **Not verified:** the look and smoothness on a real phone, the Bengali by a fluent reader, and the retelling by a scholar.

**Eggs without an end (2026-12-27):** the owner asked to move freely where the many eggs are, and for them to go on for ever. A drag now moves among them, two fingers or a mouse's right button turn the view, and **Fly on through the eggs** sails ahead while a finger steers. Each egg's place is worked out from its number when it comes within reach, and nothing is stored, so there is no edge and one finds the same eggs on coming back. The numbers begin again only after more than four billion places in any direction, which at the speed of the flight is over a century. **Verified** by tests: 300 steps in five directions with eggs always in view, the same eggs on coming back, no jump at places two billion out, and dragging, flying, steering and stopping in the browser. **Not verified:** how it feels on a real phone.

**A free zoom among the eggs (2026-12-27):** the owner found that zooming in snapped to the nearest egg. Now the place under the fingers stays under them. On an egg the zoom goes into that egg. On a gap it goes on through the gap, past the eggs beside it, without an end. **Zoom in** does the same straight ahead once the view has been moved by hand. Only once an egg fills a good part of the view does its middle draw the view in, because all that is in it lies there. **Verified** by tests in both cases, with the mouse in the browser and in the engine for touch. **Not verified:** how it feels on a real phone.

**Missing in Windows (2026-12-26):** on the owner's laptop, in Firefox, the globe was black behind its names. Windows draws through Direct3D, which refused the open globe's shader and said nothing, so this came with the open globe and not with the smoother drawing. It is rewritten, and if nothing comes out of the graphics the words are now shown instead. **Verified** on GitHub's Windows machine in Firefox and Chrome, which draws in software through Direct3D; a test there now checks nine views before every merge. Making the graphics ready took 3 to 4 seconds on it, and a line says so. **Not verified:** the owner's own laptop.

**Smooth on phones (2026-12-26):** the owner found that the cosmos gets stuck on their phone. Each time a finger paused, the whole picture was drawn again with every pixel in one go, and the next touch had to wait for it. Now the picture is drawn with fewer pixels while it moves, by what the phone manages, and at rest it is made sharp in strips that a touch puts off (`src/cosmos/plate.ts`, `detail.ts`). What another view covers is no longer worked out, the graphics are made ready without holding up the page, and the view runs on a little after a swipe, except with reduced motion. **Verified** on a simulated phone with software drawing: the longest wait between frames while swiping fell from 50 to 167 ms before to 33 to 50 ms, by view. **Not verified:** how it feels on a real phone.

**Blocky drawing (2026-12-25):** a slow phone drew the cosmos with fewer pixels and never went back. Now it does so only while the picture moves. Not confirmed on the owner's phone.

## M9. Coming up, and sharing a sky

**Status: done 2026-12-26.** The owner asked for both together.

- **Coming up** lists each next Ekadashi, Purnima, Amavasya and sankranti, with its beginning and end. The nearest one stands on its button. A tap shows the sky of that day: after dark with the Moon up for Ekadashi and Purnima, and with the Sun up for Amavasya and a sankranti. It keeps the "not verified" notice.
- **Share** makes a picture of 1080x1350 pixels of tonight's sky, a birth, a coming day or whatever is on the screen. The phone's own list of apps sends it, with a link to the site, or it is saved. It is made on the device and nothing is uploaded. A birth can be shared without its date, time and place. A place read from the device is never named.

Which day a tithi is set against follows a printed rule: see [SOURCES.md](SOURCES.md#coming-up-m9). It is not the rule of any fast or rite, and the panel says so.

**Files:** `src/panjika/coming.ts`, `src/sky/best-time.ts`, `src/ui/coming.ts`, `src/ui/share.ts`, `tests/panjika/coming.test.ts`, `tests/ui/share.spec.ts`. The code of both panels is fetched after the first screen.

**Verified**
- The rule for the date, on page images. A test finds the sunrises of 15 years of these tithis by another way and compares.
- In plain mode, the ends of the four in the Uttaradi Math panchanga's month, within 4 minutes of print.
- By tests on the built site: the list, the sky of a day, the picture and its size, what it says of a birth, and that nothing is sent or left behind. The phone's list of apps was a stand-in.

**Not verified**
- The dates against a printed panjika. One website's Bengali calendar, which does not say how it reckons, has some of these tithis a day earlier.
- Sharing from a real phone, and how WhatsApp shows the picture with its link. Browsers inside other apps may not be able to save or share. A 240x320 screen has no room for the Coming up button.
- The Bengali, by a fluent reader.

**The opening behind the panel (2026-12-26):** on the owner's phone the panel covered the opening's last line. Their browser draws behind Android's buttons, and the room this takes was not counted, so the taller panel reached the words. It is counted now, and the opening is set smaller on pages under 700 px high. **Verified** in Chrome with the same page size and made-up buttons, in both languages. **Not verified:** the phone itself.

## M10. Grahan

**Status: done 2026-12-27.** Asked for the same day.

**What the visitor gets:** "Eclipses" in "Coming up". It lists every eclipse that the Surya Siddhanta or modern astronomy finds, 10 years ahead or back and 10 more on each tap, and says which of the two has it. A tap opens one and plays it close up: the shadow moves in, reaches the most it covers, and leaves. A slider stops it anywhere. Beside the text's times stand the real ones, with the difference in minutes. The page says whether the real one can be seen from the place set. One that the text misses shows its real times and does not play.

**Choices made**
- The defaults of the plan, which the owner approved, all hold.
- The picture is drawn on a plain canvas and not with a shader, so nothing in it depends on Direct3D.
- How much is covered is given as a part of the face for both, so that the two can be compared.
- On a phone held sideways the playing waits until the picture is in sight. For a visitor who wants less motion it waits for a tap.
- "See the whole sky then" turns the sky to that moment. There the Sun and Moon are drawn enlarged, so no shadow is drawn on them, and the card says so.

**Files:** `src/engine/eclipse.ts`, `src/modern/eclipse.ts` and `both.ts`, `src/sky/shadow.ts`, `src/ui/grahan.ts` and `grahan.css`, `src/ui/coming.ts`, `tests/engine/eclipse.test.ts`, `tests/grahan/`, `tests/ui/grahan.spec.ts`, `tests/fixtures/nasa-eclipses.ts`.

**Verified**
- Burgess's lunar example of 1860: sizes, latitude, amount covered, and times within 3 minutes.
- Every eclipse of 1950 to 2049 against NASA's catalogue. The text misses 14 of 143 of the Moon and adds 38. From Kanchrapara it misses 6 of 42 of the Sun and adds 9. Its times are up to 80 and 124 minutes off. Each one is listed in [VERIFICATION.md](VERIFICATION.md).
- By tests in emulated browsers: the list, both times, the playing, the slider, the warnings, Bengali, London as the place, no request to anywhere else, and nothing left when the page is left. Screenshots at 360x800, 800x360 and 1440x900.

**Not verified**
- A real phone: whether it plays smoothly, and how long the list takes to open.
- The reckoning for the Sun against a sound worked example. The only one found has errors by Burgess's own word.
- The Bengali, by a fluent reader.

## M11. When will this sky return?

**Status: done 2026-12-27.** Asked for the same day, and the owner gave the go after the eclipses.

**What the visitor gets:** "When will this sky return?" under the time strip and on the card of a birth. It gives the closest match after and before, then all of them from 1600 to 2400 by date. Each says how many of the nine grahas stand in the same rashis, which they are, and where the others stand. A tap opens that sky at the same hour, and from there one can go back to the list or to the sky asked about.

**What counts as a return:** Jupiter and Saturn, the slow ones, in the same rashis. Within each such time, the day on which most of the others match. Where days tie, Rahu counts first, then Mars, the Sun, Venus, Mercury and the Moon. This rule is the site's own, and the page says so. No old book was found to give one.

**Choices made**
- The defaults of the plan, which the owner approved, all hold.
- Rahu and Ketu always face each other, so they count once in ranking, but the page counts both among the nine.
- Without a time of birth, whatever changed its rashi within half a day of noon is left out, and the page names it.
- The page says that it is not a prediction.
- The search skips the days on which Jupiter or Saturn cannot be back yet, so it looks at about 3,400 of 2,92,000 days, in slices of 8 ms.
- To keep the first load small, the words of the panjika and of the birth card now come when they are first needed.
- On the very smallest screens, 240x320, the button is on the card of a birth alone.

**Files:** `src/panjika/returns.ts`, `src/ui/returns.ts` and `returns.css`, `src/main.ts`, `src/ui/card.ts`, `index.html`, `src/style.css`, `tests/panjika/returns.test.ts`, `tests/ui/returns.spec.ts`.

**Verified**
- For five dates the quick search finds the same returns, with as many matches, as a look at each of the 2,92,000 days.
- For 27 December 2026 the closest are in December 1967, with six of nine, and December 2086, with five.
- By tests in emulated browsers: opening a return, going back, a birth with and without a time, nothing left when the page is left, no wait of the page as long as a tenth of a second, and Bengali. Screenshots at 360x800, 800x360 and 1440x900.

**Not verified**
- A real phone, and how smooth the sky stays on it during the search.
- The Bengali, by a fluent reader.

## M12. Tithi birthday

**Status: done 2026-12-27.** Asked for the same day, and the owner gave the go after the sky returns.

**What the visitor gets:** a "Tithi birthday" button on the card of a birth. It lists the coming days on which the birth tithi falls, for ten years, and the last that has passed. Each is given by the lunar month and by the Bengali month (owner, 2026-12-27), or once where both fall on one day. A tap opens the sky of that day, and it can be shared as a picture.

**The rule.** Two old books were read, and they differ. The page goes by the *Nirnayasindhu*: the day at whose sunrise the tithi is running. Where the *Dharmasindhu* gives another day, it is shown too. Both are in [SOURCES.md](SOURCES.md#tithi-birthday-m12). In a year when the birth month comes twice, it is the natural month and not the adhika.

**Choices made** (the defaults of the plan, which the owner approved, all hold)
- A tithi at two sunrises goes by the *Dharmasindhu*'s rule. One at no sunrise is kept on the day in which it begins and ends.
- The sunrise is that of the place in use now, not of the birth.
- Without a time of birth, every tithi that ran that day is listed, with five years each.
- A tithi that comes twice in a Bengali month gets both dates. One that has no day in it gets the lunar date alone, and the page says so. No source for this was found, and the page says that too.
- When the Sun enters a rashi within half a day of the new moon that decides the month, the page warns that another panjika may name the months differently.
- In any shared picture of a birth, the date, time and place are now hidden unless ticked, and asked anew each time. The picture of a tithi birthday has the tithi, the month and the coming date. It has no year of birth, age, clock time or place.

**Files:** `src/panjika/lunar-month.ts`, `src/panjika/tithi-birthday.ts`, `src/ui/birthday.ts` and `birthday.css`, `src/ui/make.ts` (shared with the eclipses and returns), `src/ui/card.ts`, `src/ui/share.ts`, `src/main.ts`, `index.html`, `src/style.css`, `tests/panjika/lunar-month.test.ts`, `tests/panjika/tithi-birthday.test.ts`, `tests/ui/birthday.spec.ts`, and additions to `share.spec.ts` and `sizes.spec.ts`.

**Verified**
- The extra months of 1806 to 1900, all 36, and the lost Pausha of 1822 are those of Table I in *The Indian Calendar*, read on page images.
- The births of Sri Ramakrishna, Swami Vivekananda and Sri Sarada Devi come out with the tithi and month by which Ramakrishna Math keeps them.
- Of 44 dates in the Math's lists for 2025-26 and 2026-27, 42 agree. The other two are one day later here: 21 April 2026 and 28 January 2027, Swamiji's birthday. The Math goes by the Vishuddha Siddhanta panjika, which uses modern places.
- By tests in emulated browsers: opening a day, going back, a birth without a time, nothing left when the page is left, nothing typed for the birth in any request, no birth details in the pictures, and Bengali. Screenshots at 360x800, 800x360 and 1440x900.

**Not verified**
- The dates by the Bengali month, against any family's or panjika's own.
- The *Dharmasindhu*'s day, against any worked example.
- A real phone, and the Bengali by a fluent reader.

**Testing on a phone:** enter a birth, tap "Tithi birthday", and compare with a date the family keeps. Share it to WhatsApp and check that no birth details are in the picture. Then share a plain birth sky and check the same.

## M13. Drik Siddhanta switch

The owner asked on 2026-12-28 for Drik Siddhanta, the accurate places, in this site, with a switch between the two. This ends the rule of 2026-12-25 against modern places.

**What the visitor gets:** "Surya Siddhanta | Drik Siddhanta" at the top of the sky, and in About. The site opens by the Surya Siddhanta. A tap moves the grahas and named stars to their real places and shows the other bright stars. Tithi, nakshatra, panjika, Bengali date, coming days, birth sky, returns, tithi birthdays, eclipses and shared pictures all follow, and the notice says which is in use. The choice lasts until it is changed or the page is left. On screens under 700 px wide and 520 px high the switch is only in About.

**Verified:** the comparisons in VERIFICATION.md. By tests in emulated browsers: it opens by the Surya Siddhanta, goes over and back, stores nothing, asks no other site for anything, plays eclipses the text misses, and speaks Bengali. Screenshots at 360x800, 800x360 and 1440x900.

**Not verified:** a real phone, the camera view by Drik Siddhanta against the real sky, and the Bengali by a fluent reader.

**On the owner's phone, 2026-12-28:** the camera view by Drik Siddhanta drew the Sun about 11° from the real one, under a steel shed with overhead wires. The Sun worked out for that minute equals the library's, so this fits the compass. The line on the screen now says to slide the sky sideways.

**Lines to the stars, 2027-01-01:** the owner saw lines from the Sun's path miss their stars. By Drik Siddhanta the stars had moved, but the line to the tapped star and that of the Moon's nakshatra still ended at the text's places, 0.9° to 8.6° away. Stars and lines are now made from the same places, and all the lines show by both systems. By Drik Siddhanta eight of them start in the nakshatra next to their own, such as Ardra's, because the real stars stand there. By the Surya Siddhanta nothing changed. **Verified:** a browser test that every line ends on its star by both systems and after going back, which fails on the code before. **Not verified:** a real phone, and the new Bengali sentence by a fluent reader.

**Testing on a phone:** tap "Drik Siddhanta" and see the tithi's end change. Outdoors at night, set your own place, open the camera and point at the Moon or Jupiter: the drawn one should stand on it, but for the compass. Then tap "Surya Siddhanta" and see how far off it is.

## Risks

| Risk | What we do about it |
|---|---|
| A constant is wrong. Those from Burgess were read on page images on 2026-12-25, but a value can be printed correctly and still not be what a panjika uses. | Test the engine against Burgess's worked examples in SOURCES.md, then against M2. A match with the prototype does not count, since it uses the same numbers. |
| Other Bengal panjikas may use another bija set than the Gupta Press. | Keep sets as named data and show the active one. Say only which panjika and year was compared. |
| The M2 data is itself wrong. The dates are checked, but the two editions disagree by 6 and 9 minutes on two tithis. | Compare with both editions and list every difference. |
| A mistake goes live, since there is no review step. | Run all checks on the sub-branch. From M3, the workflow should run tests before deploying. |
| The placeholder overwrites or clashes with the real page. | Remove `public/index.html` in the change that switches the workflow. |
| SS positions look wrong in the real sky because the zodiacs differ. | Document the ayanamsha and label the view. |
| The location permission is shared by the whole origin. | Host nothing unrelated at this address. |
| The sky is slow on a phone. | Cap pixel ratio at 2, render on demand, and measure on a real phone. Emulation cannot prove this. |

## Open questions

Each has a default. Unless the owner says otherwise, the default is used when its milestone starts.

| # | Question | Default | Needed by |
|---|---|---|---|
| 2 | In whose time zone are times shown? | The device's own, named in the Find table. A birth uses its town's, and the panjika names the zone it shows | Any time |
| 3 | What licence does this public repository carry? It has none now. | Leave it without one until the owner chooses | Any time |

## Settled questions

| Question | Answer |
|---|---|
| Are modern places shown? | Yes, by the switch to Drik Siddhanta (owner, 2026-12-28). The site opens by the Surya Siddhanta, which was our default |
| Is a tithi birthday kept by the lunar or the Bengali month? | Both, each named (owner, 2026-12-27) |
| Is bhujantara applied? | Yes. The owner asked on 2026-12-25 for what the text itself prescribes (ii. 46) |
| Which numbers are active when the site opens? | Those of the Gupta Press panjika: bija-corrected, Mercury +16, time counted from sunrise. The owner asked on 2026-12-27 to go by a Surya Siddhanta panjika. The plain numbers stay selectable |
| Is the Sun's apogee fixed or computed? | Computed from 387 revolutions in a kalpa |
| Which meridian is Ujjain? | 75.77° E |
| How close must plain mode be in M2? | 4 minutes from the Dubai edition, without bhujantara. Met |
| Which ayanamsha places the bodies on the visible sky? | The Surya Siddhanta's own (iii. 9-10). By Drik Siddhanta, the Rashtriya Panchang's (Lahiri) |
| Is sunrise by the Surya Siddhanta or modern? | Modern, labelled as such in the table of positions |
| What language is the interface? | English, with Sanskrit terms in Latin letters, and Bengali at `/bn/`. Hindi was not asked for |

## M0 record

**Verified**
- The prototype table follows from its stated method, as described under M1.
- The plain-mode differences from both Uttaradi Math editions were recomputed and match the figures above.
- All the bija corrections leave the starting positions at the Kali epoch unchanged, as described in SOURCES.md.

**Not verified in M0**
- No constant had been read on a page image, and the 30 tithis had not been checked on the PDF pages. Both were done afterwards, as recorded below.

## Source checks, 2026-12-25

**Verified**
- The constants and rules marked verified in SOURCES.md were read on page images of the 1860 printing. No number differed from what was listed.
- Burgess's worked positions for 1 January 1860 were recomputed from those values: mean places within 2″ for all nine bodies, plain and with bija; the true Sun and Moon within 1′.
- All 30 Uttaradi Math tithis, in both editions, were read on the rendered pages. Times and dates match the data file. The time zones are GST and GMT.

**Not verified**
- Which bija set Bengal's panjikas use. Burgess credits this one to Bentley.
- Sengupta's statement about the Makaranda tables, read only as OCR text.
- The last 3 to 5 minutes of the October offset.
- The October times themselves, which come from news reports.

## M1 record

Built with the plan's defaults at the time: the Sun's apogee computed from its revolutions, Ujjain at 75.77° E, no bhujantara, and the bija set active with plain SS selectable.

**Verified**
- All ten SS times in the prototype table come out within 1 minute, in both modes.
- Burgess's own worked positions for 1 January 1860 come out: mean Sun, Moon and Moon's apogee within 2″, in both modes, and the true Sun and Moon within 1′ in plain mode. These do not depend on the prototype.
- The day count gives the right weekday, counting from a Friday at the Kali epoch.
- Over a year, every tithi and nakshatra follows the last in order, with no gap or skip, in both modes.
- The engine compiles without DOM or Node types, and lint stops it importing anything but its own files.

**Not verified**
- These checks show that the engine follows Burgess's text, apart from bhujantara (ii. 46), which it leaves out. They do not show that a panjika uses the same method.
- No time has been compared with a published panjika. That is M2.

## M2 record

The full comparison is in [VERIFICATION.md](VERIFICATION.md).

**Verified**
- In plain mode without bhujantara, all 30 tithi end times are within 3.4 minutes of the Uttaradi Math Dubai edition. That tests the day count, the mean motions, the manda correction and the tithi rule, for December 2026.

**Not verified**
- The cause of the last few minutes. Ten of the 30 differ by more than 1 minute, and none of the causes tried explains them.
- Bija mode. The six October times suggest that it is close to what some almanacs use, but they come from news reports.
- Whether bhujantara belongs in the calculation that Bengal's panjikas use.
- Nakshatra end times. No published times were compared.

## M3 record

**Verified, in an emulated browser**
- Location rules 1 to 8, 10 and 11, by tests on the built site. The deploy runs these tests first and publishes nothing if one fails.
- Layout at 360x800, 800x360 and 1440x900: nothing overflows, and every control is at least 44 px.
- Drag, tape, keys, play, the table without WebGL, and drawing only when something changes.
- The horizon and the turning of the sky, against `astronomy-engine`, within 0.05°.
- The ayanamsha, against the value the Uttaradi Math panchanga prints for December 2026, within 5″.

**Not verified**
- A real phone. Emulation does not show the frame rate, how pinching feels, or how the phone's own location prompt behaves.
- Agreement with the visible sky. By calculation, in 2026 and 2027 the longitudes differ from modern ones by up to 2.0° for the Sun and 4.9° for the Moon. The Moon is also drawn on the ecliptic, which can add up to 5°.

## M4 record

The screen is now the sky, with one row of controls. Tap a body, star or nakshatra to read about it. **Tonight** goes round what is up after dark. The time strip opens from the time. Stars show by day unless daylight is switched on. The owner found the first daylight view tacky, so it was rebuilt the same day with colours calculated from scattering.

**Verified**
- Mean places of the five planets and the node on 1 January 1860, against Burgess's printed ones, within 2″, plain and with bija.
- True places against `astronomy-engine`. With the plain numbers around the year 1000, the largest differences over ten years are under 1° for the Sun, 1.5° for Jupiter, 2.5° for Saturn, 4° for the Moon and Venus, 7.5° for Mars and 12° for Mercury. A slip in the order of the steps would show there.
- With bija in 2021-2030, the largest are 2° for the Sun, 1.1° Jupiter, 5° Moon and Saturn, 6° Mercury, 7° Mars and 13° Venus. The site says so. Since 2026-12-27 Mercury follows the Gupta Press panjika and is up to 14° away.
- The text's 35 stars: a test holds eleven bright ones within 7° of the stars Burgess takes them for.
- Layout, the tour, the cards and the location rules, in an emulated browser at 360x800, 800x360 and 1440x900.

**Not verified**
- Burgess's own worked true places of the planets. They were not read, because the page could not be reached.
- The planets against any panjika.
- A real phone.

### Added after M4: the text's own sky

Done 2026-12-25, at the owner's request. Constellations and modern star names are gone. The named stars are the 35 the text places in chapter viii, plus Dhruva, each joined by a thread to its place on the Sun's path. They stay, translucent, in daylight. Panels look like palm leaves. The site opens with verse i. 10 and the count of days since the Kali epoch, which leave at a touch or after a few seconds. Cards quote the text where it speaks of that body.

### Phones of every kind

Done 2026-12-25, at the owner's request. The heights of the rows at the top and bottom are measured, so the card, the opening and the panels share what is left on any screen and with larger text. If frames come slowly, the sky is drawn with fewer pixels. The build is for Chrome 87, Safari 14 and Firefox 91 or later. The 3D sky needs only WebGL 1; without it the site shows its table.

**Verified:** `tests/ui/sizes.spec.ts` checks 18 screen sizes from 240x320 to 1180x820, and three with text 30% larger. `.github/workflows/browsers.yml` runs the phone tests in the engines of Safari and Firefox on every push to a work branch.

**Not verified:** any real phone, how smooth it is on one, and the old browser versions themselves, since the tests run on current ones.

### Loading, and the dark leaf

Done 2026-12-25, at the owner's request. Three.js gave way to `src/sky/gl.ts`, the sunrise library is fetched only for the table, and the faint stars arrive after the first picture. The starting code fell from 213 KB to 29 KB compressed. The opening is in the page itself and lasts 4.5 seconds instead of 9. With a dark theme on the device, the leaf is red on dark brown (`scripts/palm-night.py` makes its fibres).

**Verified:** pictures of the sky at seven moments, drawn by the old library and by ours, differ by at most 5 levels in 255 at any point. On a simulated phone with a 4 times slower processor and 1.6 Mbit/s, the readings showed after about 1.4 seconds, against about 2.6 before.

**Not verified:** the loading time on a real phone and network.

### M8, 2026-12-25: lock the sky to the phone's motion

A "Lock to motion" button stands over the sky on touch devices. Locked, the view follows the phone's compass, tilt and turning, and the screen stays awake. Pinching still zooms, and sliding sideways corrects north. An arrow leads to whatever was chosen. "Unlock" goes back to dragging. North is corrected from magnetic to true by the World Magnetic Model 2025, for the place in use.

**Verified:** the direction, height and tip of the view for known phone positions, upright and on either side; that nothing listens before the tap, after unlocking, while hidden or once the page is left; the iPhone way of asking, a refusal, no sensors and no compass (all with made-up readings); the magnetic model against all six of its published test values at sea level, to 0.01 degrees. Chrome's own permission and event path was run on a simulated phone, which has no compass.

**Not verified:** any real phone, so whether north is right, how steady it is and how smooth. How an iPhone's heading behaves when held up is not documented, so ours follows it only while the phone is held low. After 2029 the magnetic model needs its next edition. On a 240x320 screen there is no room for the button.

### Sharpness, 2026-12-25

The owner found the drawing blocky, most likely while locked to motion. On a slow phone the sky was drawn with fewer and fewer pixels, down to a third of what the screen has, and never went back up. Now it stays at 1.5 or, since 2026-12-26, 1.15 pixels for each CSS pixel at the least, tries again once drawing is quick, does not count the slow first frames, and draws at full sharpness whenever the sky stands still. **Verified** in unit tests and on a simulated phone. **Not verified:** that this is what the owner saw, and how smooth it is on their phone, since more pixels take more work.

### Smoother motion lock, 2026-12-26

The owner found the motion lock not smooth enough on their phone. The view now glides towards the phone's direction with every frame drawn, where it used to move only when a reading came. The phone's own turning steers it, and the compass, which trembles, only corrects north over a second or two. The page is no longer laid out again in every frame, two whole-screen shaders do less work, and while moving a slow phone may again draw 1.15 pixels for each CSS pixel. **Verified:** in a unit test with uneven readings and a compass up to 4 degrees out, each frame turns within 40% of the true speed; layouts per frame fell from 1 to 0.14; the picture is unchanged but for 3 pixels. **Not verified:** how it feels on a real phone.

### M8, 2026-12-26: the sky over the camera

A "Camera" button stands beside "Lock to motion". After a panel of our own and the browser's question, the back camera's picture fills the screen, and the grahas, named stars, nakshatras and tithis are drawn over it, following the phone as the lock to motion does. What is below the horizon is darkened. An arrow leads to whatever is picked under "Find". Pinching enlarges both. The time can be another than now, as everywhere.

Browsers do not tell how wide a camera sees. 66 degrees along the long side is assumed, about that of a 26 to 27 mm lens, the usual main camera. With another lens the middle of the screen still fits and the edges do not.

**Verified** by tests in emulation with a made-up camera: it opens only after the panel, asks for no sound, stops on closing, hiding, leaving and the cosmos, does not come back by itself, says why when it cannot open, and works with Chrome's own test camera under the page's policy with no request made; the picture and the sky share one middle and one size at both shapes of screen. With software drawing at 720x1600 pixels, a frame while turning took 17 ms with the camera and 33 ms with the lock to motion alone, since no whole-screen sky is drawn.

Safari's engine would not play the picture while it was hidden behind the opening of the camera, which its tests showed; it now plays under the black canvas from the start.

**Not verified:** any real camera, so how well the sizes fit, whether the phone gives its main lens, how the picture's own delay looks against the sky, heat and battery, and an iPhone.

**Staying on (2026-12-26):** the owner found that tapping a star closed the camera, and asked that it and the other settings of the sky stay until they turn them off or close the site. A tap was answered before the browser had finished sending it, so the card slid in and "Close camera", then just above the card, took the rest of the tap. Taps are now answered last, and the button to close stands at the top, where nothing moves it. The camera and the lock to motion come back after the cosmos, and the camera after switching apps. The names of the other views show in the camera view too. Changing the language still loads a new page and starts afresh. **Verified** in emulation: the fault was reproduced, and tests cover it. **Not verified:** a real phone.

### Shared links, 2026-12-26

A link to the site sent in a chat now shows a picture, a title and one line about the site, in English for `/` and in Bengali for `/bn/`. The tags are in `index.html`, and the Bengali ones are made with the rest of that page. The picture is the site's own sky over Kanchrapara at 7:10 pm on 19 June 2026, with the crescent Moon, Venus, Jupiter, Mercury and Ketu, made by `scripts/share-image.mjs`. Chat apps keep a picture by its address, so a changed one needs a new file name.

**Verified** by unit tests: both pages carry the tags in their own language, and the pictures are 1200x630 and well under WhatsApp's limit of 600 KB. **Not verified:** how each chat app draws it.

### Found on search, 2026-12-26

Both pages have a title and a description in the words people search with (today's sky, tithi, nakshatra, panjika), one canonical address each, and links to the other language. `public/sitemap.xml` lists them and `public/robots.txt` names it. The site's name is given as schema.org data in the page, which the Content-Security-Policy allows because it is not code. A new page for visitors must be added to the sitemap. About links to the owner's GitHub, as they asked.

**Verified:** `tests/text/search.test.ts` checks these on both pages. With WebGL off, the built site still shows its positions, tithi and nakshatra as text. **Not verified:** whether search engines list the site, or where. The owner asks Google for that in Search Console, which knows them by the `google-site-verification` tag in `index.html`. The tag must stay.

### Empty strip in Firefox on Android, 2026-12-26

The owner's phone showed an empty strip under the notice. Firefox there reports the height of the phone's buttons as covered, although its page ends above them ([Mozilla bug 2057232](https://bugzilla.mozilla.org/show_bug.cgi?id=2057232), open). In Firefox's engine the page now leaves no room for them, on the sky, in the panels and in the cosmos. Other browsers are unchanged. **Verified:** a test writes the reported height into the styles in each engine. **Not verified:** Firefox on a real phone.

### Going by the Gupta Press panjika, 2026-12-27

The owner asked for the site to rest on a bija-corrected Surya Siddhanta panjika. A scan of the Gupta Press for 1989-90 was found and read. The site took over its Mercury and its way of counting time from sunrise. **Verified:** the places of the grahas on three days within 2′, and 56 tithi ends within 8 minutes, where they had been up to 22 away. **Not verified:** other years and panjikas, and the cause of the last minutes. See [VERIFICATION.md](VERIFICATION.md).

### The notice about vrata and puja, 2026-12-27

"Not verified against a printed panjika" had become untrue, so the owner approved new words and asked for them to be easy to see. On the sky, "For vrata and puja, follow your own panjika." stands in yellow under the panel, with the comparison in smaller letters above it. In the panels it stands above the times, and shared pictures carry it. **Verified:** the browser tests and screenshots at 360x800, 360x641, 800x360 and 1440x900, in an emulated browser. **Not verified:** a real phone, and a fluent reader's view of the Bengali.

### Live location, 2026-12-27

The owner asked for a mode that follows the visitor's location as often and as exactly as possible, turned on only after they accept its cost in battery and heat. "Live location" stands under "Use my location". Its panel names both costs, and only "I accept, turn it on" starts it. The device then sends each reading it has, and the sky uses it to 5 decimals, about a metre. Browsers let a page ask for high accuracy but not for a rate, so the phone decides how often. The place button shows a green dot and how far off the reading may be. It rests while the page is hidden, the cosmos is open or a birth is shown. To keep the first load small, the birth form is now fetched when it is first opened.

The owner found the first version's button to accept too easy to miss, as it stood below the fold on a phone. The same day it became a screen of its own, titled "Live location needs your OK", with "It stays off until you accept." and the button always in view.

A few metres change nothing the eye can see in the sky: 1 km moves it by less than 1/100 of a degree. The mode is for travelling.

**Verified** by tests in emulation, with a made-up device and with Chrome's own test location: nothing starts before accepting, every reading is followed, it stops, rests and goes on as above, and the exact place is not stored, logged, sent or named in a shared picture. **Not verified:** a real phone, so how often it answers, how exact it is, and how much battery and heat it takes.

### M14, 2027-01-01: compass accuracy, and fitting the sky to the camera

The owner asked to see how good the compass is and for a way to make it better, and sent a screenshot in which the real Sun stood about 2.4 degrees above the drawn one (give or take 0.8, as leaves hid it). Their third floor does not matter: 10 m moves the Sun by nothing and the horizon by 0.1 degrees. The Surya Siddhanta's Sun was drawn 1.3 degrees too high, so about 3.6 degrees are left for the camera's width of view, a camera or tilt sensor that is not square to the phone, and the picture's delay. One screenshot cannot tell these apart.

While the sky is locked to motion, a button tells how sure the compass is. iPhones say so themselves. Other phones do not tell a website, so a guide measures it. Its steps:

1. A figure of eight, which makes most phones set their compass right.
2. One slow turn with the phone flat. The compass is compared with the phone's own sense of turning (`src/sky/turn-check.ts`).
3. The real Moon, Venus or Jupiter in a ring over the camera's picture sets the sky right, sideways and in height. It refuses when the phone points more than 10 degrees from the height where the thing should be.
4. One far thing in a ring high on the screen, and then low, measures how wide the camera sees.

Over the camera a finger now slides the sky up and down too, and a pinch no longer slides it. By Drik Siddhanta the air's lifting of what is low is allowed for there. What was set right used to be lost after the cosmos, and now stays until it is undone or the site is left.

**Verified** with made-up readings and a made-up camera: the turn finds errors of 4, 10 and 25 degrees within 1 degree, also with a drift of 6 degrees; lining up puts the Moon in the middle, and it stays there after the cosmos; the last step finds cameras of 50, 66 and 84 degrees; the real places agree with the drawn ones of Drik Siddhanta within 0.03 degrees; every screen size. **Not verified:** any real phone, so whether the owner's gap closes, whether their browser gives both readings that the turn needs, and how well the figure of eight helps. An error that is the same all round does not show in the turn, and the panel says so. The mark for a poor compass, 12 degrees, is a guess. What is set right with the phone upright does not correct the height when it lies on its side.

### Lining up by the Sun, 2027-01-01

Asked for by the owner, as by day there may be no Moon. Step 3 of the guide offers the Sun beside the Moon, while it is 15° to 65° up. The visitor stands with their back to it and puts the phone's own shadow in the ring. Seen from the camera, its own shadow lies straight away from the Sun, on a floor or a wall and at any distance, so this sets both direction and height. A pole's shadow would set direction only. A warning never to look at the Sun or point the phone at it shows before the camera opens, and a phone that points more than 10° from the shadow's height is refused. **Verified:** the shadow's place opposite the Sun, the hours it is offered, and, with made-up readings, that a compass 8° off is set right. **Not verified:** a real phone and a real shadow. The camera sits some centimetres from the middle of the phone, so its end of the shadow goes in the ring; missing that by 5 cm at 2 m is 1.4°.

The owner first tried it in a room, where there is no shadow, and then asked what to aim at. So the guide now draws the shadow as the visitor sees it, with the ring on the phone's, and says that soft light is not enough.

### Pages left open during an update, 2027-01-01

After M14 was published, Camera and the switch to Drik Siddhanta did nothing on the owner's phone, until they reloaded. The page was from before, and the parts it asks for on a tap had gone with the update. Now the parts of the last 8 releases are published too, and whatever still cannot be fetched says so and offers to reload. **Verified:** the fault was reproduced on the live site with an old page; a test takes the parts away and checks the message on the buttons; the parts of old releases, built again, have the names the live site used. **Not verified:** a page older than 8 releases gets the message only if it is from this release or later.

### Checklist for a real phone

For the compass and the camera, outdoors, with your own place set: tap "Lock to motion" and wait for the small compass button. Tap it, then "Begin", and go through the four steps when the Moon, Venus or Jupiter is up. Then look at the Moon by Drik Siddhanta in the camera view: the drawn one should stand on the real one, in the middle and near the top of the screen. Open Cosmos and come back: it should still fit.

For returns: tap the time, then "When will this sky return?". Does the list come quickly? Tap a date, look round, then "All returns" and "Back to the sky you asked about". Do the same from a birth.

For eclipses: tap "Coming up", then "Eclipses". Does the list open at once? Tap the one of 31 December 2028. Does the shadow move smoothly? Drag the slider. Go back, tap "Past eclipses", and open one of the Sun. Turn the phone on its side.

For live location, outdoors: tap the place, then "Live location", read the panel and accept. The numbers and "Updated at" should change as you walk. Switch to another app and back: it should go on. Then tap "Stop live location": the phone's own location sign should go out.


For the camera view, outdoors with your own place set: tap "Camera", then "Open the camera". The picture should fill the screen and the sky should move with it, without lagging or swimming. Point at the Moon: the drawn one should be within some degrees of it. Pinch, and both should grow together. Pick something under "Find" and follow the arrow. Turn the phone on its side. Then tap "Close camera": the phone's own camera light or dot should go out.

For the lock to motion, outdoors and away from metal: tap "Lock to motion" and turn round. The sky should turn with you and not against you, "N" should stand in the north, and tilting up should show what is overhead. If north is off, move the phone in a figure of eight, or slide sideways. Turn the phone on its side, then tap "Unlock".


Open https://khagola-sky.github.io/ in Chrome on the phone.

1. The button at the top left shows a pin, "Kanchrapara" and "Your location is not in use", and the phone does not ask for location.
2. Drag the sky and pinch to zoom. Is it smooth?
3. Tap **Tonight** and go through it to the end.
4. Tap the time. Flick the strip and tap Play. Is it smooth? Then tap a planet, and an empty part of the sky.
5. Turn the phone on its side and back. Nothing should be cut off.
6. Tap the place, then "Use my location", then Continue. The phone should ask only now. Check the coordinates and "Read once at".
7. Reload. It should be back at Kanchrapara.
8. Tap **Panjika** and move a day with the arrows.
9. Tap **Birth sky**, fill it in with the phone's keyboard open, and look at the sky. Then tap "Back to now".
10. Tap the time, then **Pick date**. Turn the calendar by Bengali months, pick a day, and try the 24-hour clock.
11. Tap **Cosmos** and go out with **Zoom out** to the last stop. Is it smooth? Drag and pinch at a few stops, then tap "Back to the sky".
12. Tap **বাংলা**. Do the letters join properly, and does it read naturally?
