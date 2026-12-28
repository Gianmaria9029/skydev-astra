# SKYDEV • Pacific Strike

## Current build · 1.4 — Environmental Overhaul

Pacific Strike, Ashfall City and Frost Rift now feature animated landmarks and new boss entrances. Storm Front keeps its 1.3 design. The player reported a successful playtest after the three updates.

### Campaign checks

`node test.cjs` passed on Node 24.24.0. All four jets completed the four stages without damage overrides. Each run ended with three lives. Final scores and peak entity counts matched the 1.3 results below.

### Browser checks

`node browser.cjs` passed in headless Chrome from the local file. It checked six viewport sizes, 12 aircraft poses and all three stage transitions. The samples below cover individual boss encounters. Some captures use accelerated ticks, temporary protection or preset weapons.

| Stage | Boss | Frames sampled | Average FPS | Example capture |
| --- | --- | ---: | ---: | --- |
| Pacific Strike | Kraken | 180 | 60.12 | `qa/kraken-181.6.png` |
| Ashfall City | Titan | 120 | 60.08 | `qa/ash-123.1.png` |
| Frost Rift | Aurora | 120 | 60.26 | `qa/frost-122.4.png` |
| Storm Front | Tempest | 120 | 60.27 | `qa/storm-boss.png` |

Extract `SKYDEV-1.4.zip` and open `index.html` to play offline. The archive includes the sources, documentation and tests. Running the browser checks regenerates the captures in `qa/`.

## 1.3 — Storm Front

Open `index.html` directly to play. The four missions contain 668 scheduled enemies, plus drones launched in flight. Storm Front adds 184 scheduled enemies and a two-minute approach to Tempest. See [README.md](README.md) for controls and [CHANGELOG.md](CHANGELOG.md) for release notes.

### Campaign checks

`node test.cjs` passed on Node 24.24.0. The scripted pilot completed all four stages in order with each fighter, without damage overrides. Scores and remaining lives are recorded after Tempest. The peak counts enemies, player shots, missiles, hostile rounds and particles across the full run.

| Aircraft | Final score | Lives left | Peak tracked entities |
| --- | ---: | ---: | ---: |
| F-14 Tomcat | 844350 | 3 | 205 |
| F-22 Raptor | 840330 | 3 | 223 |
| F-15 Eagle | 825170 | 3 | 210 |
| MiG-29 Fulcrum | 855850 | 3 | 204 |

Checks include the level 6 cap, missile targeting, heart drops, stage resets, bomb timing, lightning warnings, pause and strike cancellation.

### Browser checks

`node browser.cjs` passed in headless Chrome from a local file. It covered six viewport sizes, all 12 aircraft poses and all three stage transitions. A 180-frame sample during Kraken averaged 60.29 FPS with a 17.0 ms 95th-percentile frame interval. A 120-frame sample during Tempest averaged 60.08 FPS. These measurements describe this run only. Some captures use accelerated ticks, temporary protection or preset weapon levels.

Inspect `qa/storm-entry.png`, `qa/storm-75.4.png`, `qa/storm-boss.png` and `qa/storm-phase-3.png` after running the browser checks. Extended human difficulty testing, audio review and Firefox testing remain open.

# Earlier validation · 4:3 playfield

Chrome checked centering and proportional scaling at six viewport sizes from 390 × 844 to 1920 × 1080. The scripted pilot checks every tick of a 16-tick horizon for aircraft and bullets. All four jets cleared all three stages without damage overrides in Node 24.

| Aircraft | Final score | Lives left | Peak tracked entities |
| --- | --- | --- | --- |
| F-14 | 583700 | 4 | 199 |
| F-22 | 573540 | 4 | 202 |
| F-15 | 563070 | 4 | 208 |
| MiG-29 | 565480 | 3 | 207 |

# Pacific Strike 1.2

The three-stage campaign has 484 scheduled enemies. Kraken arrives after 180 seconds in the Pacific. Mantle and Aurora arrive after 120 seconds in Ashfall City and Frost Rift respectively. The city has 72 scheduled enemies per minute, up from 58 in the Pacific. The polar stage has 83 per minute.

## Campaign validation

Node 24 ran all three stages in sequence with each fighter, using the same scripted steering and bomb controls as the earlier tests. The pilot had no damage override. Tests cover stage selection, carryover, boost expiry, shot colors and all three boss phases.

| Aircraft | Final score | Lives left | Peak tracked entities |
| --- | --- | --- | --- |
| F-14 | 582220 | 4 | 207 |
| F-22 | 584970 | 4 | 210 |
| F-15 | 575860 | 3 | 207 |
| MiG-29 | 587560 | 4 | 204 |

Headless Chrome loaded the local file, advanced through both stage transitions, returned to selection and launched directly into Ashfall City. Captures used accelerated ticks and temporary protection. Human difficulty testing remains open.

# Pacific Strike 1.1

A keyboard arcade score attack over a Pacific island chain. The first minute introduces formations and naval fire. The second mixes crossing attacks with heavy aircraft. The last minute combines escorts and capital units before Kraken enters at 180 seconds.

## Validation

Node 24 ran the mission with each of the four fighters. A scripted pilot tracked Kraken, predicted bullet paths up to 16 ticks ahead and used bombs when it could find no clear horizontal path. No damage override in these runs.

| Aircraft | Reactor destroyed | Lives left | Score | Peak tracked entities |
| --- | --- | --- | --- | --- |
| F-14 | 193.82 s | 3 | 167660 | 203 |
| F-22 | 191.48 s | 3 | 162350 | 198 |
| F-15 | 190.55 s | 3 | 161320 | 196 |
| MiG-29 | 194.17 s | 3 | 162210 | 190 |

The peak counts shots, danger rounds, enemies and particles. Tests also cover initialization, menu input, movement, spawning, formation timing, collisions, death, respawn protection, pickups, score, bombs, pause, restart, persistence, cleanup and destructible pods. Chrome checks every hitbox against the visible pixels of all 12 fighter poses.

Headless Chrome loaded index.html directly. Keyboard checks covered selection, launch, left bank and return to the title for each fighter. Screenshots used accelerated ticks and scripted protection for late-stage inspection. Defeat was triggered by applying lethal damage. No page or console errors observed. A 180-frame boss sample averaged 60.07 FPS with a 17.3 ms 95th-percentile frame interval. Four accelerated 205-second runs with sparse rendering and restart reported 1.41, 1.34, 1.35 and 1.35 MB of live JS heap after forced garbage collection. This short check excludes GPU and native audio memory.

Firefox, physical keyboard latency, listening quality and extended human balance testing remain unverified.
