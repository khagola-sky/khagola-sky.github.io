# Comparison with published tithi end times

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
