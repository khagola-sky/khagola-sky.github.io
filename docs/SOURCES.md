# Sources

Last updated 2026-12-25.

**No constant here is verified yet.** "Verified" means that someone has read the value on a page image of the source. Text produced by OCR does not count, because it has digit errors.

| Status | Meaning |
|---|---|
| Verified | Read on a page image, with page number recorded |
| Unverified, two readings | Two separate texts give the same value. Neither was read on a page image |
| Unverified | One reading, or only the project brief |

## Main source

Ebenezer Burgess, "Translation of the Sûrya-Siddhânta, a Text-Book of Hindu Astronomy; with Notes, and an Appendix", *Journal of the American Oriental Society*, 1860. Public domain. Cited below as **Burgess**.

Scans for checking:
- [Google Books, 1860](https://books.google.com/books?id=jpE7AAAAcAAJ)
- [archive.org, 1935 University of Calcutta reprint](https://archive.org/details/SuryaSiddhantaTranslation/surya_siddhanta_english?view=theater), edited by Phanindralal Gangooly, with an introduction by Prabodhchandra Sengupta

Other readings used here:
- **Sengupta**: the introduction to the 1935 reprint, read as [OCR text](https://ia800705.us.archive.org/1/items/SuryaSiddhantaTranslation/surya_siddhanta_english_text.pdf).
- **siddhanta-yantra**: a [modern software project](https://github.com/vermasoumya/siddhanta-yantra). It is a second reading, not an authority.
- **Brief**: the project brief, whose values came from search extracts and OCR of Burgess.

Verse numbers for chapter 1 revolutions and apsides are confirmed by the reprint's table of contents (29-33 and 41-44). Other verse numbers are where the value is expected and need checking.

## Time

| Constant | Value | Where | Status |
|---|---|---|---|
| Civil days in a mahayuga | 1,57,79,17,828 | Burgess ch. 1, about v. 37 | Unverified, two readings (Brief, Sengupta) |
| Solar years in a mahayuga | 43,20,000 | Burgess ch. 1, v. 29-33 | Unverified, two readings (Brief, Sengupta) |
| Kali epoch | Mean midnight at Ujjain, 17/18 February 3102 BCE (Julian), JD 588465.5 in local mean time | Burgess notes to ch. 1, verse to be found | Unverified, two readings (Brief, siddhanta-yantra) |
| Longitude of Ujjain | 75.77° E | Modern map value. No source recorded yet | Unverified |

## Revolutions in a mahayuga

Source for the plain values: Burgess ch. 1, v. 29-33. Source for the bija values: the table in Burgess's notes to v. 29-34, according to the Brief.

| Body | Plain | With bija | Change | Status |
|---|---|---|---|---|
| Sun | 43,20,000 | 43,20,000 | 0 | Unverified, two readings |
| Moon | 5,77,53,336 | 5,77,53,336 | 0 | Unverified, two readings |
| Moon's apogee | 4,88,203 | 4,88,199 | -4 | Unverified, two readings (note 1) |
| Moon's node (retrograde) | 2,32,238 | 2,32,242 | +4 | Unverified, two readings |
| Mercury (sighra) | 1,79,37,060 | 1,79,37,044 | -16 | Unverified, two readings (note 2) |
| Venus (sighra) | 70,22,376 | 70,22,364 | -12 | Unverified, two readings |
| Mars | 22,96,832 | 22,96,832 | 0 | Unverified, two readings |
| Jupiter | 3,64,220 | 3,64,212 | -8 | Unverified, two readings |
| Saturn | 1,46,568 | 1,46,580 | +12 | Unverified, two readings (note 1) |

The two readings are the Brief and Sengupta. Both may go back to the same table, so their agreement is weak evidence.

1. The OCR of Sengupta garbles two numbers. It gives 488,190 for the Moon's apogee with bija and 146,508 for plain Saturn. In both rows the printed change (-4 and +12) supports the value in the table above.
2. The brief says that one modern project gives Mercury as +16. That project has not been identified here.

**Whose bija is this?** Sengupta writes: "According to Dīkṣita these new corrections were introduced by the author of the Makaranda tables." Until that is checked, call this set "Makaranda, as reported by Sengupta". Nothing found so far shows that it is the set Bengal's panjikas use.

**A consistency check, by calculation.** Every change is a multiple of 4. Counting 1,95,58,80,000 years from the end of creation to the Kali epoch (a figure still to be sourced), both sets then give the same starting positions: the Sun, Moon and planets at 0°, the Moon's apogee at 90° and its node at 180°. A misread digit such as 488,190 would break this. It supports the numbers but does not prove them.

## Sun and Moon corrections (M1)

| Constant | Value | Where | Status |
|---|---|---|---|
| Moon's apogee at the Kali epoch | 90° | Calculated, as above | Unverified |
| Sun's apogee, prototype | 77°16′, fixed | Brief | Unverified |
| Sun's apogee, revolutions in a kalpa | 387 | Burgess ch. 1, v. 41-44 | Unverified. From general knowledge of the text, not read in a source for M0. Gives 77°8′ at the Kali epoch and about 77°18′ in 2026 |
| Manda epicycle, Sun | 14° at even quadrants, 13°40′ at odd | Burgess ch. 2, about v. 34 | Unverified, two readings (Brief, siddhanta-yantra) |
| Manda epicycle, Moon | 32° at even quadrants, 31°40′ at odd | Burgess ch. 2, about v. 34 | Unverified, two readings (Brief, siddhanta-yantra) |
| Radius | 3438′ | Burgess ch. 2 | Unverified, two readings (siddhanta-yantra, Wikipedia) |
| Sine table, 24 steps of 3°45′ | 225, 449, 671, 890, 1105, 1315, 1520, 1719, 1910, 2093, 2267, 2431, 2585, 2728, 2859, 2978, 3084, 3177, 3256, 3321, 3372, 3409, 3431, 3438 | Burgess ch. 2, about v. 17-22 | Unverified. Read in [Wikipedia](https://en.wikipedia.org/wiki/Surya_Siddhanta), which cites Burgess |

Formulas still to be cited to their verses: ahargana, mean longitude, sine by interpolation, the epicycle's change between quadrants, and the manda correction.

## Tithi and nakshatra (M1)

| Definition | Value | Where | Status |
|---|---|---|---|
| Tithi | Moon minus Sun, 12° each | Burgess ch. 2, verse to be found | Unverified |
| Nakshatra | 13°20′ each | Burgess ch. 2, verse to be found | Unverified |

## Planets (M4)

From siddhanta-yantra only. **All unverified.** Expected in Burgess ch. 2, about v. 34-37.

| Body | Manda, even / odd | Sighra, even / odd |
|---|---|---|
| Mars | 75° / 72° | 235° / 232° |
| Mercury | 30° / 28° | 133° / 132° |
| Jupiter | 33° / 32° | 70° / 72° |
| Venus | 12° / 11° | 262° / 260° |
| Saturn | 49° / 48° | 39° / 40° |

Still to be sourced: the planets' apsides and nodes (Burgess ch. 1, v. 41-44), their latitudes, and the order in which the manda and sighra corrections are applied.

## Visible sky (M3)

Still to be sourced: the ayanamsha rule (expected in Burgess ch. 3), and the obliquity.

## Panjika data for M2

### Uttaradi Math panchanga, 2026-27

PDF almanacs: [Dubai edition](https://dvaitavedanta.com/wp-content/uploads/2026/01/2026-2027-Dubai.pdf) and [London edition](https://dvaitavedanta.com/wp-content/uploads/2026/01/2026-2027-London.pdf). Stated method: "Soorya Siddhantha, Chandramana Panchangam". Bija is not mentioned in the text read.

**Status: unverified.** Read as extracted text, not on the pages.

| | What the text shows | Still to check |
|---|---|---|
| Dates | None are printed beside the tithis. They were assigned from the unbroken order of tithis and weekdays. Separate dated entries for auspicious times agree: both editions give tithi 5 on Monday 14 December 2026, and London also gives it on Sunday 13 December | The other days |
| Time zone, Dubai | "Time is reported in GST" (UTC+4). An earlier reading also found a note naming Indian Standard Time | Which note applies |
| Time zone, London | Taken as GMT, which fits the Dubai times. The text says "Central Standard Time", which looks like leftover wording | The page itself |

### October 2026 times quoted in the news

All in IST, for a rough comparison only.

| Tithi end | Time | Source |
|---|---|---|
| Krishna Chaturdashi | 2026-10-09 20:58:23 | [Najarbandi](https://najarbandi.in/mahalaya-2026-date-time-tarpan/) |
| Amavasya | 2026-10-10 20:32:32 | [Najarbandi](https://najarbandi.in/mahalaya-2026-date-time-tarpan/) |
| Shukla Panchami | 2026-10-16 01:42 | [Newsbazar24](https://newsbazar24.com/2026-sale-2-din-soptomi-keno/), which says only "Prachin Panjika" |
| Shukla Shashthi | 2026-10-17 03:46 | [Newsbazar24](https://newsbazar24.com/2026-sale-2-din-soptomi-keno/), as above |
| Shukla Saptami | 2026-10-18 05:52:10 | [Asianet Newsable](https://newsable.asianetnews.com/gallery/lifestyle/durga-puja-2026-when-is-sandhi-puja-check-gupta-press-bisuddha-siddhanta-exact-timings-5dwnbbp) |
| Shukla Ashtami | 2026-10-19 07:49:15 | [Asianet Newsable](https://newsable.asianetnews.com/gallery/lifestyle/durga-puja-2026-when-is-sandhi-puja-check-gupta-press-bisuddha-siddhanta-exact-timings-5dwnbbp) |

The others are attributed to the Gupta Press panjika. The almanac itself has not been seen.

## Modern positions (M5)

[`astronomy-engine`](https://www.npmjs.com/package/astronomy-engine) on npm, MIT licence. Version 2.1.19 reproduced the prototype's modern column to the minute.
