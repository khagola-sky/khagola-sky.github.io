# Khagola

**Status: live at https://khagola-sky.github.io/.** A planetarium with the Sun, Moon, five planets, Rahu and Ketu, by the Surya Siddhanta or by modern positions (Drik Siddhanta).

Khagola (खगोल) means the celestial sphere. It is a free website that opens on a 3D sky. It shows where all the grahas are right now: the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu.

**Cosmos** zooms out from that sky into the world of Srimad Bhagavatam, Canto 5: Meru, the seven islands and seas, and Lokaloka, drawn to the text's own measures. It goes on to the worlds above, the seven layers round the egg, all to one scale, the eggs without number, and Vishnu, Vaikuntha and Shivaloka beyond them. It is a separate picture of the world and is never mixed with the Surya Siddhanta's.

The positions are computed by the Surya Siddhanta, a classical Sanskrit work of astronomy, with the later corrections known as bija. A switch at the top goes over to Drik Siddhanta, the places by modern astronomy, and everything follows it. You can:

- move time forwards and back, and watch the tithi and nakshatra change
- see the sky from your own place, if you choose to give it
- see the sky as it stood at a birth, without anything you type being saved or sent
- read the day's panjika: tithi, nakshatra, yoga, karana, barbela, kalbela and the rest
- see when the next Ekadashi, Purnima, Amavasya and sankranti come, and the sky of each
- see coming and past eclipses by the Surya Siddhanta, with the real times beside them, and watch the shadow cross
- ask when a sky, tonight's or that of a birth, was last here and will come closest again
- find the days on which a birth tithi falls in the years ahead, by the lunar month and by the Bengali month
- save or send a picture of tonight's sky or a birth sky
- pick a day by the English or the Bengali calendar, side by side
- use it all in Bengali, at https://khagola-sky.github.io/bn/

The two differ, sometimes by hours in the end time of a tithi.

## What it does not do

- It does not ask for your location when it opens, and it does not store or send it.
- It uses no analytics, trackers or accounts. GitHub hosts the site, so GitHub can see visitors' IP addresses.
- It does not replace a panjika. Its results were compared with one printed panjika, the Gupta Press for 1989-90, and tithis ended up to 8 minutes apart. By Drik Siddhanta they were within 1 minute of India's Rashtriya Panchang for 2026-27. For vrata and puja, follow your own panjika.

## Run it

Needs Node.js 22.18 or later.

```
npm install
npm run dev
npm run sky -- --at 2026-12-25T06:00+05:30
npm run sky -- --help
```

`npm run check` runs the type check, lint and unit tests. `npm run test:ui` runs the browser tests on the built site. The Bengali page is made by the build, so `npm run dev` does not have it: use `npm run build` and `npm run preview`.

## Documents

- [docs/PLAN.md](docs/PLAN.md): milestones, risks and open questions
- [docs/VERIFICATION.md](docs/VERIFICATION.md): how the results compare with published tithi times, and its eclipses with NASA's catalogue
- [docs/SOURCES.md](docs/SOURCES.md): every constant, where it comes from, and whether it has been verified
- [public/licences.txt](public/licences.txt): credits for stars, fonts, cities and software
- [CLAUDE.md](CLAUDE.md): rules for the Claude Code sessions that build this
