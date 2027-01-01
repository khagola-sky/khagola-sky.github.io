# Khagola: rules for every session

Read this first, then `docs/PLAN.md` for status and open questions, and `docs/SOURCES.md` before touching any constant.

## What it is

A free public website. It opens on a 3D sky. The visitor sees where the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu are now, computed by the bija-corrected Surya Siddhanta (SS). They can scrub time, watch tithi and nakshatra change, and read what each one means. A switch at the top of the sky goes over to **Drik Siddhanta**, the places by modern astronomy, and back (owner, 2026-12-28). It opens by the SS. The two are never drawn together, but the eclipses show both times side by side. The substance is the point: every effect must come from a computed value.

**Cosmos** (built 2026-12-25) is a zoom out into the world of Srimad-Bhagavatam Canto 5, in `src/cosmos`. It is a different model from the SS, so it stays a clearly labelled change of view, never blended into one map. Its measures come from Canto 5, and above Dhruva from the Vishnu Purana. Other cantos describe Kailasa, Svarga, the other eggs, Vishnu, Vaikuntha and Shivaloka. Each has its verse in docs/SOURCES.md, and its cards say what the text leaves open.

Not now, and not to be built or scaffolded without the owner's go-ahead:

- Phase 3: each visitor leaves a permanent light. This needs a server.

## How to work

- Run one thread and one milestone at a time.
- Work on a sub-branch and finalise it there. Then merge it to `main` and push. Do not open pull requests.
- Pushing to `main` publishes the site, so run every check in "Definition of done" that applies on the sub-branch before merging. There is no review step after that.
- Never force-push `main`.
- Stop after each milestone. Start the next one only when the owner gives their OK for it (decided 2026-12-25).
- If something is unclear, ask, and give a recommended default with each question.
- When a milestone is merged, update its status in `docs/PLAN.md`. There and in the report to the owner, list separately what was verified (and how) and what was not.
- Every text the visitor sees goes through `t()` and needs its Bengali in `src/text/words-bn.ts`. A test fails without it. Write it as people in West Bengal speak, not word for word from the English (owner, 2026-12-25).
- No hype in the UI, README or commit text. No invented verses, values or sources.

## Stack

- TypeScript, Vite and WebGL 1, drawn by our own small `src/sky/gl.ts`. It replaced Three.js on 2026-12-25, because the owner found loading too slow and that library was two thirds of the code. A static site on GitHub Pages. No backend, no accounts.
- The engine lives in `src/engine` as pure functions with no DOM or drawing imports, tested with Vitest. `npm run check` runs the type check, lint and tests. `npm run sky` prints the engine's output, `npm run compare` compares it with published tithi times, and `npm run eclipses` with NASA's catalogue of eclipses.
- The site is served from the root of https://khagola-sky.github.io/, so the Vite base path is `/`.
- `.github/workflows/pages.yml` runs `npm run check` and `npm run test:ui`, builds with Vite and deploys `dist/` on every push to `main`. If a check fails, nothing is published.
- Parts fetched on a tap have names that change with each release, so `scripts/keep-old-parts.sh` also publishes those of the last 8. Without them the buttons of a page that was already open did nothing (owner, 2027-01-01). Every fetch for a tap ends in `.catch(unfetched)`, which says so and offers to reload.
- The page's Content-Security-Policy allows only files from the site itself: no inline styles or scripts, no `data:` URLs and no requests from code. Test on the built site (`npm run test:ui`), because the dev server runs without the policy.
- Sunrise and sunset use the `astronomy-engine` npm package, bundled with the site.

## Location and privacy (hard requirements)

1. Never ask for location on load. The first view is Kanchrapara (owner's choice, 2026-12-25), and the place button says "Your location is not in use".
2. A "Use my location" button first opens our own short panel: what is read, why, that it stays in this tab, and "Choose 'Allow this time' if your browser offers it". Only its Continue button calls the browser.
3. Outside live location (below), call getCurrentPosition only, once per tap. Never refresh automatically: not on a timer, on focus, on rotation or on reconnect.
4. A separate "Refresh location" button makes one new reading per tap.
5. While reading, show a visible "Reading your location now" state. Afterwards show "Read once at HH:MM. Not being accessed now", the coordinates in use, and a "Forget location" button that returns to Kanchrapara.
6. Round coordinates to 2 decimals straight away and discard the raw reading. Live location alone uses 5 decimals while it is on. Keep them in memory only: never in localStorage, sessionStorage, cookies, IndexedDB, the URL, logs or any request.
7. Every new page load starts with no location and shows our panel again, even if the browser still holds a permission. Clear it on pagehide too, so a restored page does not bring it back.
8. A website cannot revoke a browser permission. Never claim it expired. If the Permissions API says "granted" on load, say that the browser still allows this site, that we are not using it, and how to remove it in browser settings.
9. Permission belongs to the whole origin, khagola-sky.github.io. Do not host unrelated projects under this organization's Pages address, because they would share that permission.
10. Always offer manual entry (latitude/longitude and a small bundled city list including Kanchrapara). Refusal, timeout and unavailable each get a clear message, and the site keeps working.
11. No analytics, trackers, remote fonts or third-party requests at runtime. Add a Content-Security-Policy meta tag that enforces this. The privacy note must say that GitHub, as host, can see visitors' IP addresses.
12. Automated tests must prove 1, 3, 6 and 7.

### Live location

The owner asked on 2026-12-27 for a mode that follows the visitor as often and as exactly as the device allows, once they accept what it costs.

1. It is a button of its own. It first opens a screen of its own, which names battery, heat, how often and how exact. That it stays off until accepted, and the button to accept, are always in view there (owner, 2026-12-27). Only "I accept, turn it on" starts it, and the panel shows every time it is turned on.
2. Only this mode uses watchPosition, with high accuracy and no old readings. A web page cannot set a polling rate, so never claim one.
3. While it is on, the place button says so, with how far off it may be. "Stop live location" ends it and rounds the last place to 2 decimals.
4. It rests while the page is hidden, the cosmos is open or a birth is shown, and goes on after. Picking another place, forgetting or leaving the page ends it.
5. Only the latest reading is kept, in memory. No trail, and never in a store, a request, a log or a shared picture.
6. `tests/ui/live.spec.ts` and `tests/location/session.test.ts` prove these.

## Motion

The owner asked on 2026-12-25 for the sky to lock to the phone's compass and motion, and to unlock. The camera view, asked for on 2026-12-26, has its own rules below.

1. Listen to the sensors only after a tap on "Lock to motion". Stop on "Unlock" and when the page is left. While the page is hidden or the cosmos is open, listen to nothing, and go on when the sky is back.
2. Keep readings in memory only, and never send or store them. All listening is in `src/sky/motion.ts`.
3. Locking never reads the location. It may offer "Use my location", which opens the usual panel.
4. Phones without a compass, or that refuse, get a clear message, and dragging keeps working.
5. While locked, a button tells how sure the compass is: an iPhone's own word, or what one slow turn found. Never give a figure that was not read or measured. Its guide (`src/ui/compass.ts`) sets the sky right by the real Moon, Venus or Jupiter, or by the Sun through the phone's own shadow (owner, 2027-01-01). Nobody is ever asked to face the Sun or point the phone at it, and the warning shows before the camera opens.
6. What was set right, by the guide or by sliding, stays through the cosmos and unlocking, until the visitor undoes it or leaves the site. Keep it in memory only: the owner was asked whether to save it on the phone and has not chosen.
7. `tests/ui/motion.spec.ts`, `tests/ui/compass.spec.ts` and `tests/sky/motion.test.ts` prove these.

## Camera

The owner asked on 2026-12-26 for the sky over the phone's camera, kept as smooth as the lock to motion.

1. Open the camera only after a tap. The first tap on each visit shows our own panel: where the picture goes, and how far these places are from the real sky.
2. Once open it stays, whatever is tapped or opened, until the visitor closes it or leaves the site (owner, 2026-12-26). Shut it while the page is hidden or the cosmos is open, and open it again when the sky is back. Leaving the page ends it for good.
3. The picture goes from the browser straight to the screen. Never read, record, store or send it, and never ask for sound. All opening is in `src/sky/viewfinder.ts`.
4. While it shows, the screen says that the places are the Surya Siddhanta's and the real ones can be some degrees away. By Drik Siddhanta it says that they are the real ones, and how to slide the sky to fit. While the guide's ring shows, no sky is drawn.
5. Refusal, no back camera and a camera in use each get a clear message, and the sky keeps working.
6. Keep it light: 1280x720 at 30 frames at most, no daylight, ground, Milky Way or faint stars drawn over it, and its code fetched on the first tap.
7. `tests/ui/camera.spec.ts` and `tests/sky/viewfinder.test.ts` prove these.

## Mobile (mandatory, equal to laptop)

- Design at 360 px wide first, then scale up. Everything must work by touch: drag to look, pinch to zoom, a thumb-reachable time scrubber.
- No hover-only features. Touch targets at least 44 px. Respect safe areas, dvh units and both orientations. No horizontal scroll.
- Target phone: Samsung Galaxy F16 in Chrome. The owner's laptops have only integrated graphics. Aim for 30 fps or better on the phone. Cap device pixel ratio at 2, pause rendering when the tab is hidden, and render on demand when nothing moves.
- Every milestone or change that touches the UI needs Playwright screenshots at 360x800, 800x360 and 1440x900. Emulation is not a real phone: say so, and give the owner a short checklist to run on theirs.
- It must work on all phones, not only the target (owner, 2026-12-25). `tests/ui/sizes.spec.ts` checks many sizes. Before merging, wait for the "Test in Safari's and Firefox's engines" workflow to pass on the work branch. It also draws every kind of cosmos view on Windows, where Direct3D silently refuses some shaders.
- It must load fast. The first screen is in `index.html` and shows before any code. Keep the starting code small, and fetch what only one panel needs when that panel opens. A test holds the limit.
- The palm-leaf look stays, but calm: a plain leaf, one fine red margin rule, no burnt edges or boxes around every item. It follows the device's theme: the light leaf is plain, and the dark one is red on brown with the leaf's fibres showing.
- If WebGL is missing, show a readable table of positions. Respect prefers-reduced-motion.

## Sharing

The owner asked on 2026-12-26 for a sky that can be sent as a picture.

1. The picture is made on the device in `src/ui/share.ts`. Nothing is uploaded, and only the visitor's tap hands it to another app or saves it.
2. Never name a place read from the device, or its coordinates, in it. A birth can be shared without its date, time and place. They are hidden unless ticked (owner, 2026-12-27). A tithi birthday's picture never tells the year of birth, the age or the place.
3. It carries the notice about vrata and puja and the site's address, and drops with the page.
4. `tests/ui/share.spec.ts` proves these.

## Astronomy

- Main source: Ebenezer Burgess's translation of the Surya Siddhanta (1860, public domain). Record the chapter and verse for every constant and formula in docs/SOURCES.md. Check each value against page images, since archive.org OCR has digit errors.
- Drik Siddhanta (`src/modern/drik.ts`): `astronomy-engine`, the Lahiri ayanamsha of the Government of India's Rashtriya Panchang, and the mean node for Rahu. Everything follows the switch: sky, stars, tithis, Bengali dates, panjika, birth sky, returns, eclipses, camera words and shared pictures. The choice is in `src/ui/system.ts`, in memory only. New code must take its places from the `Method` in use, and new words must be true by both.
- That panchang is Government copyright. Compare with it in private, and never put its tables or words in this public repository.
- Civil days in a mahayuga: 1,57,79,17,828.
- Revolutions per mahayuga, plain and with bija, are in docs/SOURCES.md. Change a number there first, then in code.
- Those numbers were read on page images of Burgess on 2026-12-25. Bija sets differ between traditions: Burgess has Mercury -16, and the Gupta Press panjika +16. The site goes by the Gupta Press (owner, 2026-12-27): its set, and time counted from sunrise (`src/engine/clock.ts`). Keep each bija set as named, swappable data, and show the active set in the UI.
- The owner is not versed in the astronomy. Settle technical choices by the Surya Siddhanta, bija-corrected, and a panjika that follows it, and say in plain words what changed (owner, 2026-12-27).
- Engine order: ahargana, mean longitudes, manda correction, sighra correction for the five planets, then tithi (Moon minus Sun, 12 degrees each) and nakshatra (13 degrees 20 minutes each).
- Keep the SS sidereal zodiac and the modern tropical zodiac separate. Document the ayanamsha used to place SS longitudes on the visible sky.
- Tithi end times are instants, so location does not change them. Location changes sunrise, what is above the horizon, and so which tithi rules a day.
- The owner has no printed panjika and will not be supplying one. The Gupta Press scan for 1989-90 agrees within 8 minutes, which can still move a tithi to another day, and the site does not apply the extra rules of fasts. So the UI says "Calculated by the Surya Siddhanta. Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90). For vrata and puja, follow your own panjika." The last sentence must be easy to see on the sky and above the times in each panel, without spoiling the view (owner, 2026-12-27). The middle one shows only with the numbers that were compared. By Drik Siddhanta the first two are "Calculated by Drik Siddhanta. Tithi times were within 1 minute of India’s Rashtriya Panchang (2026-27)."

## Definition of done

Type check, lint, unit tests, production build and mobile screenshots all pass, and the report says plainly what remains unproven.
