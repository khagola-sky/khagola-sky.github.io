# Comparison with published tithi end times

For the positions of modern astronomy, see [Drik Siddhanta](#drik-siddhanta-2026-12-28). The rest is about the Surya Siddhanta.

## The Gupta Press panjika, 2026-12-27

The site now follows the numbers of a printed Bengal panjika, the Gupta Press for 1989-90, and counts time from sunrise as it does. The scan is in [SOURCES.md](SOURCES.md#gupta-press-panjika-1989-90).

| What | Printed minus ours |
|---|---|
| Sun, Mars, Mercury, Jupiter, Venus, Saturn, Rahu at sunrise, on three days | Within 2′ (Mars on two days) |
| Moon at sunrise, on the same days | Within 2′ |
| 56 tithi ends in four seasons | -7.4 to +4.0 minutes |
| The same, counted from midnight as before | -3.5 to +22.1 minutes |
| Six October 2026 times from the news | +4.1 to +7.5 minutes, against +3.4 to +5.2 before |

**What is left over.** The last minutes change with the season. The book's own places of the Sun and Moon at sunrise do not lead exactly to the tithi ends it prints, so it probably takes them from separate tables. That is not proved.

**Not verified:** any other year or panjika, and nakshatra, yoga and karana ends. Mercury with +16 is up to 14° from its real place in the 2020s, against 6° with Burgess's -16. The site still says: "For vrata and puja, follow your own panjika."

`npm run compare` lists every time.

# The first comparison (M2)

Done 2026-12-25. Run it again with `npm run compare`.

## Result

- **Plain mode agrees with a published Surya Siddhanta panchanga.** All 30 tithi end times are within 3.4 minutes of the Dubai edition of the Uttaradi Math panchanga, and 20 of them are within 1 minute. This is without bhujantara, which the site does apply. It meets the limit of 4 minutes set in PLAN.md.
- **The last few minutes are unexplained.** Ten of the 30 differ by more than the 1 minute that rounding could cause. No cause was found.
- **Bija mode was not verified then.** Six times quoted in news reports run a steady 12 to 14 minutes later than bija mode, or 3 to 5 minutes later with bhujantara. Six second-hand times cannot prove a method.
- **The notice stays:** "Not verified against a printed panjika. Do not use for vrata or parana."

## What was compared

Differences are the published time minus the calculated time, in minutes. The sources, and how their dates and time zones were checked, are in [SOURCES.md](SOURCES.md#panjika-data-for-m2). "Bija" is the set named "Bija from Burgess (1860), after Bentley".

| Data | Plain | Plain, bhujantara | Bija | Bija, bhujantara |
|---|---|---|---|---|
| Uttaradi Math, Dubai, 30 tithis | -3.4 to +3.3 | -6.8 to +1.9 | -22.2 to +19.3 | -25.6 to +17.8 |
| Uttaradi Math, London, 30 tithis | -4.4 to +8.9 | -7.8 to +7.2 | -23.2 to +22.3 | -26.6 to +20.6 |
| October 2026, news reports, 6 tithis | +9.3 to +33.2 | +0.6 to +24.8 | +11.7 to +13.7 | +3.4 to +5.2 |

## What the differences show

**The Uttaradi Math panchanga does not use this bija.** Bija mode drifts by more than 40 minutes over the month. Plain mode does not drift.

**The London edition disagrees with the Dubai edition on two tithis.** Tithis 4 and 13 are 6 and 9 minutes apart in print, although a tithi ends at the same instant everywhere. The Dubai time is closer to the engine both times. These are the only two London times more than 5 minutes from the engine.

**The October times look like a bija calculation.** They keep a steady distance from bija mode, within 2 minutes, while their distance from plain mode changes by 24. They do not show which almanac's method it is.

The figures below count time from midnight and use Burgess's set, as the site did until 2026-12-27.

**Bhujantara is applied on the site.** The owner decided on 2026-12-25 to follow what the text prescribes. The Surya Siddhanta prescribes it (ii. 46). The October times fit much better with it. The Uttaradi Math times fit better without it: with it, the largest Dubai difference grows from 3.4 to 6.8 minutes. The two almanacs may simply differ in this step.

## Causes that were tried

Each was tried on the Dubai edition in plain mode, with throwaway code. None reduced the largest difference below 3 minutes while keeping the rest as close.

| Change | Largest difference | Standard deviation |
|---|---|---|
| None (the engine) | 3.4 | 1.25 |
| True sines in place of the table | 3.3 | 1.15 |
| Epicycles that do not shrink | 6.5 | 3.27 |
| Correction used without taking its arc | 3.4 | 1.37 |
| Sun's apogee fixed at 77°16′ | 3.5 | 1.25 |
| Bhujantara applied | 6.8 | 1.58 |
| End time from the daily motions, as in ii. 66, from midnight | 8.3 | 4.88 |
| The same, from 6 in the morning | 4.1 | 2.12 |
| Straight-line interpolation between midnights | 4.7 | 2.96 |

## Every time

### Dubai edition

| Tithi | Published end (IST) | Plain | Plain, bhujantara | Bija | Bija, bhujantara |
|---|---|---|---|---|---|
| 1 | 2026-12-10 06:50 | -3.4 | -6.8 | -22.2 | -25.6 |
| 2 | 2026-12-11 09:01 | -0.2 | -3.6 | -20.1 | -23.4 |
| 3 | 2026-12-12 11:13 | +1.1 | -2.1 | -18.2 | -21.3 |
| 4 | 2026-12-13 13:15 | +1.2 | -1.8 | -16.3 | -19.3 |
| 5 | 2026-12-14 15:00 | +1.5 | -1.3 | -13.3 | -16.1 |
| 6 | 2026-12-15 16:20 | +0.7 | -2.0 | -10.2 | -12.9 |
| 7 | 2026-12-16 17:13 | +1.6 | -1.0 | -5.4 | -8.0 |
| 8 | 2026-12-17 17:34 | +1.5 | -0.9 | -1.4 | -3.8 |
| 9 | 2026-12-18 17:23 | +0.3 | -2.0 | +1.4 | -0.9 |
| 10 | 2026-12-19 16:44 | +0.5 | -1.6 | +5.5 | +3.3 |
| 11 | 2026-12-20 15:37 | -0.3 | -2.3 | +7.7 | +5.7 |
| 12 | 2026-12-21 14:08 | +0.3 | -1.6 | +11.2 | +9.4 |
| 13 | 2026-12-22 12:19 | -0.1 | -1.8 | +13.3 | +11.6 |
| 14 | 2026-12-23 10:16 | +0.9 | -0.7 | +15.9 | +14.3 |
| 15 | 2026-12-24 08:04 | +3.3 | +1.9 | +19.3 | +17.8 |
| 16 | 2026-12-25 05:41 | +0.8 | -0.5 | +17.3 | +16.0 |
| 17 | 2026-12-26 03:18 | -0.6 | -1.8 | +15.6 | +14.4 |
| 18 | 2026-12-27 01:00 | -1.6 | -2.7 | +13.5 | +12.5 |
| 19 | 2026-12-27 22:52 | -1.5 | -2.3 | +12.1 | +11.2 |
| 20 | 2026-12-28 20:57 | -2.0 | -2.8 | +9.4 | +8.6 |
| 21 | 2026-12-29 19:22 | -0.4 | -1.0 | +8.6 | +8.0 |
| 22 | 2026-12-30 18:07 | -0.7 | -1.2 | +5.0 | +4.6 |
| 23 | 2026-12-31 17:19 | +0.4 | +0.1 | +2.1 | +1.8 |
| 24 | 2027-01-01 16:58 | -0.8 | -0.9 | -2.5 | -2.7 |
| 25 | 2027-01-02 17:09 | +0.0 | +0.0 | -6.4 | -6.4 |
| 26 | 2027-01-03 17:50 | -0.9 | -0.8 | -10.9 | -10.8 |
| 27 | 2027-01-04 19:03 | +0.6 | +1.0 | -13.3 | -12.9 |
| 28 | 2027-01-05 20:39 | -0.5 | -0.0 | -17.6 | -17.1 |
| 29 | 2027-01-06 22:37 | +0.1 | +0.8 | -18.8 | -18.2 |
| 30 | 2027-01-08 00:46 | +0.0 | +0.8 | -19.9 | -19.1 |

### London edition

| Tithi | Published end (IST) | Plain | Plain, bhujantara | Bija | Bija, bhujantara |
|---|---|---|---|---|---|
| 1 | 2026-12-10 06:49 | -4.4 | -7.8 | -23.2 | -26.6 |
| 2 | 2026-12-11 09:00 | -1.2 | -4.6 | -21.1 | -24.4 |
| 3 | 2026-12-12 11:13 | +1.1 | -2.1 | -18.2 | -21.3 |
| 4 | 2026-12-13 13:21 | +7.2 | +4.2 | -10.3 | -13.3 |
| 5 | 2026-12-14 14:59 | +0.5 | -2.3 | -14.3 | -17.1 |
| 6 | 2026-12-15 16:19 | -0.3 | -3.0 | -11.2 | -13.9 |
| 7 | 2026-12-16 17:13 | +1.6 | -1.0 | -5.4 | -8.0 |
| 8 | 2026-12-17 17:33 | +0.5 | -1.9 | -2.4 | -4.8 |
| 9 | 2026-12-18 17:22 | -0.7 | -3.0 | +0.4 | -1.9 |
| 10 | 2026-12-19 16:44 | +0.5 | -1.6 | +5.5 | +3.3 |
| 11 | 2026-12-20 15:37 | -0.3 | -2.3 | +7.7 | +5.7 |
| 12 | 2026-12-21 14:07 | -0.7 | -2.6 | +10.2 | +8.4 |
| 13 | 2026-12-22 12:28 | +8.9 | +7.2 | +22.3 | +20.6 |
| 14 | 2026-12-23 10:18 | +2.9 | +1.3 | +17.9 | +16.3 |
| 15 | 2026-12-24 08:03 | +2.3 | +0.9 | +18.3 | +16.8 |
| 16 | 2026-12-25 05:40 | -0.2 | -1.5 | +16.3 | +15.0 |
| 17 | 2026-12-26 03:18 | -0.6 | -1.8 | +15.6 | +14.4 |
| 18 | 2026-12-27 00:59 | -2.6 | -3.7 | +12.5 | +11.5 |
| 19 | 2026-12-27 22:52 | -1.5 | -2.3 | +12.1 | +11.2 |
| 20 | 2026-12-28 20:56 | -3.0 | -3.8 | +8.4 | +7.6 |
| 21 | 2026-12-29 19:21 | -1.4 | -2.0 | +7.6 | +7.0 |
| 22 | 2026-12-30 18:06 | -1.7 | -2.2 | +4.0 | +3.6 |
| 23 | 2026-12-31 17:18 | -0.6 | -0.9 | +1.1 | +0.8 |
| 24 | 2027-01-01 16:58 | -0.8 | -0.9 | -2.5 | -2.7 |
| 25 | 2027-01-02 17:09 | +0.0 | +0.0 | -6.4 | -6.4 |
| 26 | 2027-01-03 17:50 | -0.9 | -0.8 | -10.9 | -10.8 |
| 27 | 2027-01-04 19:02 | -0.4 | -0.0 | -14.3 | -13.9 |
| 28 | 2027-01-05 20:38 | -1.5 | -1.0 | -18.6 | -18.1 |
| 29 | 2027-01-06 22:36 | -0.9 | -0.2 | -19.8 | -19.2 |
| 30 | 2027-01-08 00:45 | -1.0 | -0.2 | -20.9 | -20.1 |

### October 2026, news reports

| Tithi | Published end (IST) | Plain | Plain, bhujantara | Bija | Bija, bhujantara |
|---|---|---|---|---|---|
| 29 | 2026-10-09 20:58 | +9.3 | +0.6 | +12.1 | +3.5 |
| 30 | 2026-10-10 20:32 | +13.5 | +4.9 | +12.3 | +3.7 |
| 5 | 2026-10-16 01:42 | +32.4 | +23.9 | +13.7 | +5.2 |
| 6 | 2026-10-17 03:46 | +33.2 | +24.8 | +13.5 | +5.0 |
| 7 | 2026-10-18 05:52 | +32.3 | +23.9 | +12.8 | +4.4 |
| 8 | 2026-10-19 07:49 | +29.5 | +21.1 | +11.7 | +3.4 |

## Yoga, karana and the parts of the day

Compared on 2026-12-25 with the daily "Surya Siddhanta" panjika for Kolkata on machinnamasta.in. It is a website, not a printed panjika, and does not name the numbers it uses. The data is in `tests/fixtures/machinnamasta.ts`. Its page for 24 December 2026 repeats the 23rd, so 17 December stands for Thursday, and 8 December 2025 for Monday.

| What | Published time minus ours (bija, bhujantara) |
|---|---|
| Barbela, kalbela, kulikbela, kalratri, kulikratri | Within 1.5 minutes, the same parts on all seven weekdays |
| End of a yoga | -14.0 to +7.1 minutes |
| End of a karana | -10.6 to +10.9 minutes |

So the parts of the day agree. The yoga and karana times are of the right name and order, but differ by up to 14 minutes for reasons not traced.

Burgess's worked yoga for 1 January 1860, Parigha, also comes out, with its end within 15 minutes of his.

## Bengali dates

- **Published calendar:** all 24 month beginnings from January 2026 to December 2027 fall on the days that prokerala.com gives for West Bengal, read on 2026-12-25. It is a website, not a printed panjika.
- **Worked example:** 20 Phalguna, Saka 1776 expired, comes out as Saturday 3 March 1855, as in *The Indian Calendar*, p. 88.
- **Not compared:** other years. A month whose sankranti falls close to midnight could begin a day apart from a given panjika.

## Drik Siddhanta, 2026-12-28

Compared in private with the Government of India's Rashtriya Panchang for 2026-27, whose tables are its copyright and are not copied here.

| What | How many | Largest difference |
|---|---|---|
| Ends of tithis | 402 | 0.71 minutes |
| Ends of nakshatras | 391 | 0.69 minutes |
| Ends of yogas | 420 | 0.66 minutes |
| Places of the planets, 22 and 29 December 2026 | 2 days | 10″ (Saturn) |
| Mean Rahu | 2 days | none, to the second |
| Beginnings of the Bengali months of 1433 | 12 | none |

- **JPL Horizons:** the Sun, Moon and five planets at five moments from 1950 to 2099 are within 0.01°, and in 2099 the Moon within 0.03°, where the two guess otherwise at how the Earth's turning will slow. These values are in `tests/modern/drik.test.ts`.
- **NASA's eclipses, 1950 to 2049:** new and full Moon fall on each of them.
- **Against the Surya Siddhanta:** from 2020 to 2032 the end of a tithi differs by up to 6.2 hours. In the years 1420 to 1449 the Surya Siddhanta's sankranti comes up to 16.9 hours later, and 135 of the 360 Bengali months begin a day later. None begins earlier.
- **Eclipses played:** in 2000 to 2050 the cover and the first and last touch agree with the library within 0.1% of the disc and 0.07′.
- **Not compared:** other years of a printed drik panjika, and the ends of karanas.

## Eclipses, 1950 to 2049 (M10, 2026-12-27)

The Surya Siddhanta's eclipses against the real ones. For the Moon these are NASA's catalogue, by Fred Espenak and Jean Meeus, copied into `tests/fixtures/nasa-eclipses.ts`. That catalogue gives eclipses of the Sun for the whole Earth, so what Kanchrapara sees comes from `astronomy-engine`, the library the site uses. The library agrees with every lunar eclipse in the catalogue within 2 minutes. It calls two of the very slightest partial where NASA calls them penumbral. That is why a first trial counted 145 real ones and not 143.

`npm run eclipses` prints all of this again, and a test holds the counts.

Read plainly:

- No eclipse is invented out of nothing. Each extra one falls on a day when the Moon met the faint outer shadow, or when the Sun was eclipsed for some other part of the Earth.
- No missed eclipse of the Moon covered more than a quarter of its width.
- The times can be up to an hour and twenty minutes off for the Moon, and two hours for the Sun. Nobody should go by them to watch one. The page says so.
- Of 87 total eclipses of the Moon it calls 30 less than total. 12 partial ones it calls total.
- Burgess's worked example of 1860 comes out with his sizes, his latitude, his amount covered and his time within 2 minutes. Its first and last contacts agree within a minute, and the total part within 3. The cause of those 3 minutes was not traced.
- His second example, of 1854, has errors by his own word. The site has the greatest eclipse 25 minutes later than he does, with the same amount covered.

### With bija, as in the Gupta Press panjika

|  | Real | Found | Missed | Extra | Minutes late (+) or early |
|---|---|---|---|---|---|
| Moon | 143 | 129 | 14 | 38 | -80 to +52, half of them within 25 |
| Sun, from Kanchrapara | 42 | 36 | 6 | 9 | -124 to +53, half of them within 38 |

Moon, total: 87 real, 57 called total. 12 partial ones called total.

### Plain Surya Siddhanta (no bija)

|  | Real | Found | Missed | Extra | Minutes late (+) or early |
|---|---|---|---|---|---|
| Moon | 143 | 122 | 21 | 43 | -107 to +48, half of them within 33 |
| Sun, from Kanchrapara | 42 | 24 | 18 | 14 | -130 to +55, half of them within 44 |

Moon, total: 87 real, 47 called total. 16 partial ones called total.

### Every one, with the numbers the site uses

**Moon, found.** Times are Indian, at the greatest. The width covered is a part of the Moon’s.

| Real | Kind | Real width | By the text | Its width | Minutes |
|---|---|---|---|---|---|
| 1950-04-03 02:14 | total | 1.03 | 1950-04-03 02:40 | 1.36 | +26 |
| 1950-09-26 09:46 | total | 1.08 | 1950-09-26 08:59 | 1.47 | -47 |
| 1952-08-06 01:17 | partial | 0.53 | 1952-08-06 01:46 | 0.34 | +29 |
| 1953-01-30 05:17 | total | 1.33 | 1953-01-30 04:36 | 0.96 | -41 |
| 1953-07-26 17:50 | total | 1.86 | 1953-07-26 18:08 | 1.49 | +17 |
| 1954-01-19 08:01 | total | 1.03 | 1954-01-19 07:51 | 1.39 | -10 |
| 1954-07-16 05:50 | partial | 0.41 | 1954-07-16 05:44 | 0.88 | -6 |
| 1956-05-24 21:01 | partial | 0.96 | 1956-05-24 20:10 | 0.67 | -50 |
| 1956-11-18 12:17 | total | 1.32 | 1956-11-18 12:22 | 0.99 | +5 |
| 1957-05-14 04:00 | total | 1.30 | 1957-05-14 03:54 | 1.65 | -7 |
| 1957-11-07 19:56 | total | 1.03 | 1957-11-07 19:30 | 1.42 | -26 |
| 1958-05-03 17:42 | partial | 0.01 | 1958-05-03 18:02 | 0.52 | +20 |
| 1959-03-25 01:41 | partial | 0.26 | 1959-03-25 02:03 | 0.13 | +22 |
| 1960-03-13 13:57 | total | 1.51 | 1960-03-13 14:06 | 1.17 | +8 |
| 1960-09-05 16:51 | total | 1.42 | 1960-09-05 17:03 | 1.08 | +12 |
| 1961-03-02 18:58 | partial | 0.80 | 1961-03-02 18:48 | 1.19 | -10 |
| 1961-08-26 08:38 | partial | 0.99 | 1961-08-26 09:11 | 1.38 | +33 |
| 1963-07-07 03:32 | partial | 0.71 | 1963-07-07 03:09 | 0.41 | -23 |
| 1963-12-30 16:36 | total | 1.33 | 1963-12-30 17:01 | 1.02 | +25 |
| 1964-06-25 06:36 | total | 1.56 | 1964-06-25 05:49 | 1.63 | -47 |
| 1964-12-19 08:07 | total | 1.17 | 1964-12-19 08:44 | 1.49 | +37 |
| 1965-06-14 07:18 | partial | 0.18 | 1965-06-14 06:32 | 0.65 | -46 |
| 1967-04-24 17:36 | total | 1.34 | 1967-04-24 17:55 | 1.04 | +19 |
| 1967-10-18 15:45 | total | 1.14 | 1967-10-18 14:27 | 0.75 | -77 |
| 1968-04-13 10:17 | total | 1.11 | 1968-04-13 10:41 | 1.44 | +24 |
| 1968-10-06 17:11 | total | 1.17 | 1968-10-06 16:24 | 1.55 | -47 |
| 1970-08-17 08:53 | partial | 0.41 | 1970-08-17 09:23 | 0.22 | +30 |
| 1971-02-10 13:14 | total | 1.31 | 1971-02-10 12:32 | 0.94 | -42 |
| 1971-08-07 01:13 | total | 1.73 | 1971-08-07 01:29 | 1.36 | +17 |
| 1972-01-30 16:23 | total | 1.05 | 1972-01-30 16:16 | 1.42 | -7 |
| 1972-07-26 12:45 | partial | 0.54 | 1972-07-26 12:36 | 1.02 | -9 |
| 1974-06-05 03:45 | partial | 0.83 | 1974-06-05 02:56 | 0.54 | -49 |
| 1974-11-29 20:43 | total | 1.29 | 1974-11-29 20:51 | 0.96 | +8 |
| 1975-05-25 11:18 | total | 1.43 | 1975-05-25 11:14 | 1.78 | -4 |
| 1975-11-19 03:53 | total | 1.06 | 1975-11-19 03:26 | 1.46 | -27 |
| 1976-05-14 01:24 | partial | 0.12 | 1976-05-14 01:46 | 0.63 | +22 |
| 1977-04-04 09:48 | partial | 0.19 | 1977-04-04 10:06 | 0.06 | +18 |
| 1978-03-24 21:52 | total | 1.45 | 1978-03-24 21:55 | 1.10 | +3 |
| 1978-09-17 00:34 | total | 1.33 | 1978-09-17 00:45 | 0.99 | +11 |
| 1979-03-14 02:38 | partial | 0.85 | 1979-03-14 02:21 | 1.26 | -16 |
| 1979-09-06 16:24 | total | 1.09 | 1979-09-06 16:57 | 1.48 | +33 |
| 1981-07-17 10:16 | partial | 0.55 | 1981-07-17 09:52 | 0.25 | -25 |
| 1982-01-10 01:25 | total | 1.33 | 1982-01-10 01:55 | 1.01 | +30 |
| 1982-07-06 13:00 | total | 1.72 | 1982-07-06 12:09 | 1.47 | -52 |
| 1982-12-30 16:58 | total | 1.18 | 1982-12-30 17:41 | 1.51 | +43 |
| 1983-06-25 13:52 | partial | 0.33 | 1983-06-25 13:05 | 0.81 | -47 |
| 1985-05-05 01:26 | total | 1.24 | 1985-05-05 01:46 | 0.95 | +20 |
| 1985-10-28 23:12 | total | 1.07 | 1985-10-28 21:52 | 0.68 | -79 |
| 1986-04-24 18:12 | total | 1.20 | 1986-04-24 18:34 | 1.54 | +22 |
| 1986-10-18 00:47 | total | 1.25 | 1986-10-18 00:00 | 1.63 | -47 |
| 1988-08-27 16:34 | partial | 0.29 | 1988-08-27 17:04 | 0.11 | +30 |
| 1989-02-20 21:05 | total | 1.27 | 1989-02-20 20:22 | 0.90 | -43 |
| 1989-08-17 08:38 | total | 1.60 | 1989-08-17 08:53 | 1.23 | +16 |
| 1990-02-10 00:41 | total | 1.07 | 1990-02-10 00:37 | 1.45 | -4 |
| 1990-08-06 19:42 | partial | 0.68 | 1990-08-06 19:29 | 1.16 | -13 |
| 1992-06-15 10:26 | partial | 0.68 | 1992-06-15 09:40 | 0.40 | -47 |
| 1992-12-10 05:14 | total | 1.27 | 1992-12-10 05:24 | 0.93 | +10 |
| 1993-06-04 18:30 | total | 1.56 | 1993-06-04 18:31 | 1.72 | +1 |
| 1993-11-29 11:56 | total | 1.09 | 1993-11-29 11:29 | 1.49 | -27 |
| 1994-05-25 09:00 | partial | 0.24 | 1994-05-25 09:25 | 0.75 | +25 |
| 1996-04-04 05:39 | total | 1.38 | 1996-04-04 05:36 | 1.02 | -4 |
| 1996-09-27 08:24 | total | 1.24 | 1996-09-27 08:36 | 0.90 | +12 |
| 1997-03-24 10:09 | partial | 0.92 | 1997-03-24 09:45 | 1.34 | -24 |
| 1997-09-17 00:16 | total | 1.19 | 1997-09-17 00:49 | 1.57 | +33 |
| 1999-07-28 17:03 | partial | 0.40 | 1999-07-28 16:34 | 0.09 | -30 |
| 2000-01-21 10:13 | total | 1.32 | 2000-01-21 10:48 | 1.00 | +35 |
| 2000-07-16 19:25 | total | 1.77 | 2000-07-16 18:28 | 1.30 | -57 |
| 2001-01-10 01:50 | total | 1.19 | 2001-01-10 02:38 | 1.52 | +48 |
| 2001-07-05 20:25 | partial | 0.49 | 2001-07-05 19:38 | 0.98 | -46 |
| 2003-05-16 09:10 | total | 1.13 | 2003-05-16 09:32 | 0.85 | +22 |
| 2003-11-09 06:48 | total | 1.02 | 2003-11-09 05:28 | 0.62 | -80 |
| 2004-05-05 02:00 | total | 1.30 | 2004-05-05 02:20 | 1.64 | +21 |
| 2004-10-28 08:34 | total | 1.31 | 2004-10-28 07:47 | 1.69 | -46 |
| 2005-10-17 17:33 | partial | 0.06 | 2005-10-17 17:39 | 0.62 | +6 |
| 2006-09-08 00:21 | partial | 0.18 | 2006-09-08 00:51 | 0.01 | +30 |
| 2007-03-04 04:50 | total | 1.23 | 2007-03-04 04:04 | 0.85 | -46 |
| 2007-08-28 16:07 | total | 1.48 | 2007-08-28 16:21 | 1.11 | +14 |
| 2008-02-21 08:56 | total | 1.11 | 2008-02-21 08:52 | 1.50 | -4 |
| 2008-08-17 02:40 | partial | 0.81 | 2008-08-17 02:24 | 1.29 | -16 |
| 2010-06-26 17:08 | partial | 0.54 | 2010-06-26 16:23 | 0.26 | -45 |
| 2010-12-21 13:46 | total | 1.26 | 2010-12-21 14:00 | 0.90 | +14 |
| 2011-06-16 01:42 | total | 1.70 | 2011-06-16 01:47 | 1.59 | +5 |
| 2011-12-10 20:01 | total | 1.11 | 2011-12-10 19:37 | 1.52 | -24 |
| 2012-06-04 16:33 | partial | 0.37 | 2012-06-04 17:01 | 0.87 | +29 |
| 2014-04-15 13:15 | total | 1.29 | 2014-04-15 13:06 | 0.93 | -9 |
| 2014-10-08 16:24 | total | 1.17 | 2014-10-08 16:35 | 0.83 | +11 |
| 2015-04-04 17:30 | total | 1.00 | 2015-04-04 16:59 | 1.42 | -31 |
| 2015-09-28 08:17 | total | 1.28 | 2015-09-28 08:49 | 1.66 | +32 |
| 2018-01-31 18:59 | total | 1.32 | 2018-01-31 19:37 | 0.98 | +37 |
| 2018-07-28 01:51 | total | 1.61 | 2018-07-28 00:49 | 1.14 | -62 |
| 2019-01-21 10:42 | total | 1.20 | 2019-01-21 11:32 | 1.54 | +50 |
| 2019-07-17 03:00 | partial | 0.65 | 2019-07-17 02:13 | 1.14 | -47 |
| 2021-05-26 16:48 | total | 1.01 | 2021-05-26 17:13 | 0.74 | +25 |
| 2021-11-19 14:32 | partial | 0.97 | 2021-11-19 13:13 | 0.57 | -80 |
| 2022-05-16 09:41 | total | 1.41 | 2022-05-16 10:00 | 1.75 | +19 |
| 2022-11-08 16:29 | total | 1.36 | 2022-11-08 15:45 | 1.74 | -44 |
| 2023-10-29 01:44 | partial | 0.12 | 2023-10-29 01:51 | 0.67 | +7 |
| 2025-03-14 12:28 | total | 1.18 | 2025-03-14 11:39 | 0.80 | -49 |
| 2025-09-07 23:41 | total | 1.36 | 2025-09-07 23:52 | 0.99 | +11 |
| 2026-03-03 17:03 | total | 1.15 | 2026-03-03 17:00 | 1.55 | -3 |
| 2026-08-28 09:42 | partial | 0.93 | 2026-08-28 09:21 | 1.41 | -21 |
| 2028-07-06 23:49 | partial | 0.39 | 2028-07-06 23:07 | 0.12 | -43 |
| 2028-12-31 22:21 | total | 1.25 | 2028-12-31 22:38 | 0.88 | +17 |
| 2029-06-26 08:52 | total | 1.84 | 2029-06-26 09:02 | 1.46 | +10 |
| 2029-12-21 04:11 | total | 1.12 | 2029-12-21 03:49 | 1.54 | -23 |
| 2030-06-16 00:03 | partial | 0.50 | 2030-06-16 00:35 | 1.00 | +32 |
| 2032-04-25 20:43 | total | 1.19 | 2032-04-25 20:28 | 0.82 | -15 |
| 2032-10-19 00:32 | total | 1.10 | 2032-10-19 00:44 | 0.76 | +12 |
| 2033-04-15 00:42 | total | 1.09 | 2033-04-15 00:03 | 1.53 | -39 |
| 2033-10-08 16:25 | total | 1.35 | 2033-10-08 16:56 | 1.72 | +32 |
| 2034-09-28 08:16 | partial | 0.01 | 2034-09-28 08:38 | 0.55 | +22 |
| 2036-02-12 03:41 | total | 1.30 | 2036-02-12 04:21 | 0.96 | +39 |
| 2036-08-07 08:21 | total | 1.45 | 2036-08-07 07:12 | 0.98 | -69 |
| 2037-01-31 19:30 | total | 1.21 | 2037-01-31 20:22 | 1.56 | +52 |
| 2037-07-27 09:38 | partial | 0.81 | 2037-07-27 08:51 | 1.30 | -47 |
| 2039-06-07 00:23 | partial | 0.88 | 2039-06-07 00:51 | 0.62 | +29 |
| 2039-11-30 22:25 | partial | 0.94 | 2039-11-30 21:06 | 0.54 | -78 |
| 2040-05-26 17:14 | total | 1.53 | 2040-05-26 17:35 | 1.78 | +20 |
| 2040-11-19 00:33 | total | 1.40 | 2040-11-18 23:52 | 1.75 | -41 |
| 2041-05-16 06:11 | partial | 0.06 | 2041-05-16 06:08 | 0.60 | -3 |
| 2041-11-08 10:03 | partial | 0.17 | 2041-11-08 10:12 | 0.72 | +9 |
| 2043-03-25 20:00 | total | 1.11 | 2043-03-25 19:07 | 0.73 | -53 |
| 2043-09-19 07:20 | total | 1.26 | 2043-09-19 07:29 | 0.89 | +9 |
| 2044-03-14 01:07 | total | 1.20 | 2044-03-14 01:02 | 1.61 | -5 |
| 2044-09-07 16:49 | total | 1.05 | 2044-09-07 16:23 | 1.52 | -25 |
| 2047-01-12 06:54 | total | 1.23 | 2047-01-12 07:14 | 0.86 | +20 |
| 2047-07-07 16:04 | total | 1.75 | 2047-07-07 16:16 | 1.32 | +13 |
| 2048-01-01 12:22 | total | 1.13 | 2048-01-01 12:02 | 1.56 | -20 |
| 2048-06-26 07:30 | partial | 0.64 | 2048-06-26 08:07 | 1.14 | +36 |

**Moon, missed.**

| Real | Kind | Real width |
|---|---|---|
| 1952-02-11 06:09 | partial | 0.08 |
| 1955-11-29 22:29 | partial | 0.12 |
| 1970-02-21 14:00 | partial | 0.05 |
| 1973-12-10 07:14 | partial | 0.10 |
| 1991-12-21 16:03 | partial | 0.09 |
| 1995-04-15 17:48 | partial | 0.11 |
| 2010-01-01 00:52 | partial | 0.08 |
| 2013-04-26 01:37 | partial | 0.01 |
| 2017-08-07 23:50 | partial | 0.25 |
| 2024-09-18 08:14 | partial | 0.08 |
| 2028-01-12 09:42 | partial | 0.07 |
| 2035-08-19 06:40 | partial | 0.10 |
| 2046-01-22 18:31 | partial | 0.05 |
| 2046-07-18 06:34 | partial | 0.25 |

**Moon, by the text alone.**

| By the text | Its width | The real Moon that day |
|---|---|---|
| 1951-03-23 16:25 | 0.14 | only the faint outer shadow |
| 1951-09-15 18:02 | 0.37 | only the faint outer shadow |
| 1955-01-08 18:28 | 0.37 | only the faint outer shadow |
| 1958-10-27 19:57 | 0.19 | only the faint outer shadow |
| 1962-02-19 18:02 | 0.00 | only the faint outer shadow |
| 1962-08-16 01:55 | 0.19 | only the faint outer shadow |
| 1965-12-08 23:05 | 0.36 | only the faint outer shadow |
| 1969-04-03 00:15 | 0.21 | only the faint outer shadow |
| 1969-09-26 01:45 | 0.46 | only the faint outer shadow |
| 1973-01-19 03:16 | 0.40 | only the faint outer shadow |
| 1976-11-07 03:29 | 0.25 | only the faint outer shadow |
| 1980-03-02 01:40 | 0.06 | only the faint outer shadow |
| 1980-08-26 09:28 | 0.29 | only the faint outer shadow |
| 1983-12-20 07:47 | 0.37 | only the faint outer shadow |
| 1987-04-14 07:56 | 0.29 | only the faint outer shadow |
| 1987-10-07 09:37 | 0.55 | only the faint outer shadow |
| 1991-01-30 12:02 | 0.42 | only the faint outer shadow |
| 1994-11-18 11:10 | 0.30 | only the faint outer shadow |
| 1998-03-13 09:10 | 0.13 | only the faint outer shadow |
| 1998-09-06 17:06 | 0.39 | only the faint outer shadow |
| 2001-12-30 16:32 | 0.38 | only the faint outer shadow |
| 2005-04-24 15:28 | 0.38 | only the faint outer shadow |
| 2009-02-09 20:43 | 0.45 | only the faint outer shadow |
| 2012-11-28 19:00 | 0.33 | only the faint outer shadow |
| 2016-03-23 16:32 | 0.21 | only the faint outer shadow |
| 2016-09-17 00:49 | 0.48 | only the faint outer shadow |
| 2020-01-11 01:16 | 0.39 | only the faint outer shadow |
| 2020-07-05 10:05 | 0.01 | only the faint outer shadow |
| 2023-05-05 22:52 | 0.49 | only the faint outer shadow |
| 2027-02-21 05:18 | 0.49 | only the faint outer shadow |
| 2027-08-17 11:52 | 0.08 | only the faint outer shadow |
| 2030-12-10 02:57 | 0.37 | only the faint outer shadow |
| 2034-04-03 23:45 | 0.31 | only the faint outer shadow |
| 2038-01-21 09:56 | 0.40 | only the faint outer shadow |
| 2038-07-16 17:12 | 0.16 | only the faint outer shadow |
| 2045-03-03 13:46 | 0.54 | only the faint outer shadow |
| 2045-08-27 18:25 | 0.22 | only the faint outer shadow |
| 2048-12-20 10:59 | 0.39 | only the faint outer shadow |

**Sun from Kanchrapara, found.** The text gives the width covered, the real figure is the part of the disc.

| Real | Real disc | By the text | Its width | Minutes |
|---|---|---|---|---|
| 1952-02-25 16:13 | 0.06 | 1952-02-25 16:46 | 0.53 | +34 |
| 1955-06-20 08:34 | 0.57 | 1955-06-20 09:13 | 1.00 | +40 |
| 1955-12-14 13:37 | 0.47 | 1955-12-14 11:36 | 0.18 | -121 |
| 1956-12-02 14:35 | 0.07 | 1956-12-02 13:21 | 0.67 | -75 |
| 1958-04-19 07:39 | 0.49 | 1958-04-19 07:02 | 0.90 | -37 |
| 1965-11-23 08:12 | 0.85 | 1965-11-23 07:58 | 0.53 | -14 |
| 1966-05-20 17:01 | 0.28 | 1966-05-20 16:28 | 0.76 | -33 |
| 1968-09-22 17:53 | 0.63 | 1968-09-22 17:52 | 0.32 | -1 |
| 1976-04-29 17:52 | 0.60 | 1976-04-29 16:38 | 0.22 | -73 |
| 1977-04-18 17:51 | 0.01 | 1977-04-18 16:44 | 0.58 | -67 |
| 1980-02-16 15:57 | 0.94 | 1980-02-16 16:38 | 0.64 | +41 |
| 1981-07-31 07:40 | 0.04 | 1981-07-31 08:18 | 0.53 | +38 |
| 1987-09-23 06:58 | 0.23 | 1987-09-23 06:32 | 0.02 | -26 |
| 1988-03-18 06:26 | 0.22 | 1988-03-18 06:53 | 0.22 | +27 |
| 1988-09-11 08:36 | 0.08 | 1988-09-11 07:48 | 0.72 | -48 |
| 1995-10-24 08:49 | 0.99 | 1995-10-24 09:25 | 0.66 | +36 |
| 1997-03-09 05:36 | 0.39 | 1997-03-09 06:20 | 0.15 | +45 |
| 1999-08-11 17:59 | 0.84 | 1999-08-11 17:59 | 0.59 | -0 |
| 2005-10-03 17:14 | 0.09 | 2005-10-03 16:24 | 0.69 | -49 |
| 2006-03-29 17:24 | 0.03 | 2006-03-29 17:45 | 0.58 | +21 |
| 2007-03-19 07:00 | 0.32 | 2007-03-19 07:39 | 0.67 | +39 |
| 2008-08-01 17:11 | 0.56 | 2008-08-01 17:28 | 0.21 | +17 |
| 2009-07-22 06:26 | 0.92 | 2009-07-22 07:15 | 0.49 | +49 |
| 2010-01-15 13:57 | 0.75 | 2010-01-15 11:53 | 0.19 | -124 |
| 2016-03-09 06:07 | 0.17 | 2016-03-09 07:00 | 0.79 | +53 |
| 2019-12-26 09:52 | 0.44 | 2019-12-26 10:07 | 0.96 | +15 |
| 2020-06-21 12:35 | 0.67 | 2020-06-21 12:03 | 0.84 | -32 |
| 2027-08-02 16:43 | 0.05 | 2027-08-02 17:31 | 0.71 | +49 |
| 2031-05-21 13:40 | 0.46 | 2031-05-21 12:04 | 0.96 | -97 |
| 2032-11-03 10:43 | 0.03 | 2032-11-03 10:11 | 0.47 | -32 |
| 2034-03-20 17:30 | 0.55 | 2034-03-20 17:55 | 0.30 | +24 |
| 2035-09-02 05:37 | 0.41 | 2035-09-02 06:05 | 0.95 | +28 |
| 2042-04-20 06:44 | 0.17 | 2042-04-20 06:59 | 0.15 | +15 |
| 2042-10-14 05:29 | 0.48 | 2042-10-14 04:35 | 0.86 | -54 |
| 2047-01-26 05:44 | 0.17 | 2047-01-26 05:34 | 0.64 | -10 |
| 2049-11-25 10:25 | 0.22 | 2049-11-25 11:08 | 0.12 | +43 |

**Sun, missed.**

| Real | Real disc |
|---|---|
| 1982-12-15 16:24 | 0.01 |
| 1998-08-22 05:47 | 0.17 |
| 2009-01-26 15:30 | 0.01 |
| 2022-10-25 17:39 | 0.25 |
| 2030-06-01 12:24 | 0.00 |
| 2041-10-25 05:14 | 0.06 |

**Sun, by the text alone.**

| By the text | Its width | The real Sun that day |
|---|---|---|
| 1953-02-14 06:05 | 0.52 | eclipsed, but not for Kanchrapara |
| 1973-06-30 18:55 | 0.38 | eclipsed, but not for Kanchrapara |
| 1978-10-02 11:50 | 0.16 | eclipsed, but not for Kanchrapara |
| 2003-05-31 07:41 | 0.36 | eclipsed, but not for Kanchrapara |
| 2011-01-04 15:06 | 0.36 | eclipsed, but not for Kanchrapara |
| 2018-08-11 17:13 | 0.25 | eclipsed, but not for Kanchrapara |
| 2021-06-10 17:01 | 0.16 | eclipsed, but not for Kanchrapara |
| 2028-07-22 07:27 | 0.44 | eclipsed, but not for Kanchrapara |
| 2048-06-11 18:46 | 0.26 | eclipsed, but not for Kanchrapara |
