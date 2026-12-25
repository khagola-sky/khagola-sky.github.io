# Khagola

**Status: the website is not built yet.** https://khagola-sky.github.io/ shows only a placeholder page. The calculation for the Sun and Moon exists and runs on the command line.

Khagola (खगोल) means the celestial sphere. It will be a free website that opens on a 3D sky and shows where the grahas are right now: the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu.

The positions will be computed by the Surya Siddhanta, a classical Sanskrit work of astronomy, with the later corrections known as bija. You will be able to:

- move time forwards and back, and watch the tithi and nakshatra change
- see the sky from your own place, if you choose to give it
- lay modern astronomy over the same sky and see how far the two differ

The two will differ, sometimes by hours in the end time of a tithi. The site is meant to show that difference plainly, not to hide it.

## What it will not do

- It will not ask for your location when it opens, and it will not store or send it.
- It will use no analytics, trackers or accounts. GitHub hosts the site, so GitHub can see visitors' IP addresses.
- It is not a panjika. Its bija-corrected results have not been checked against a printed one, so do not use it for vrata or parana.

## Run the calculation

Needs Node.js 22.18 or later.

```
npm install
npm run sky -- --at 2026-12-25T06:00+05:30
npm run sky -- --help
```

`npm run check` runs the type check, lint and tests.

## Documents

- [docs/PLAN.md](docs/PLAN.md): milestones, risks and open questions
- [docs/VERIFICATION.md](docs/VERIFICATION.md): how the results compare with published tithi times
- [docs/SOURCES.md](docs/SOURCES.md): every constant, where it comes from, and whether it has been verified
- [CLAUDE.md](CLAUDE.md): rules for the Claude Code sessions that build this
