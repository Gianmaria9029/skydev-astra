# SKYDEV • Pacific Strike

Open index.html in desktop Chrome or Firefox with all ten JS files beside it. No build, server or connection is needed. Press Enter to unlock sound, enter a nickname and select a fighter. The 864 × 648 playfield scales to the largest 4:3 rectangle that fits the browser window. For the clearest pixel art, use a window at least 864 × 648.

## High scores

Start Mission accepts up to 12 letters, digits or hyphens. Enter uses GUEST for a blank name. Left and Right switch between Local Only and Public Score on gianmaria.dev. This choice applies to retries until you return to Start Mission. Game Over and Mission Clear count once per run. Quitting or restarting mid-run discards it. High Scores shows local records and the last pilot's totals. Use Left or Right for the public Top 10.

For Hostinger, back up the game folder and extract SKYDEV-Hostinger.zip directly into public_html/progetti/ai/skydev_astra/. Enable PHP 8 and allow PHP to write in that directory. Check that scores.php returns an empty JSON array before the first submission. Preserve skydev-top10.json on upgrades. Only public records are stored there. Nicknames are shared and unverified, and scores are client-reported. Static GitHub Pages and direct file launches keep local scores only.

Run `node scores-test.cjs` with PHP on PATH, Playwright and Chrome for an isolated two-browser leaderboard test.

**Version 1.4 — Environmental Overhaul** adds animated scenery and new boss entrances to Pacific Strike, Ashfall City and Frost Rift. The four-stage campaign keeps the same controls and combat rules. See the [release notes](CHANGELOG.md).

## Aircraft

Use Left and Right to cycle through the four fighters. The pilot portrait below the jet and the performance bars on the right change with your selection. Each bar compares a stat with the highest value in the fleet. Use Up and Down to choose your starting stage and press Enter to fly.

| Fighter | Flight profile |
| --- | --- |
| F-14 Tomcat | Widest spread. Sweep across formations. |
| F-22 Raptor | Fast with a narrow stream of fire. Track a single target. |
| F-15 Eagle | Balanced speed, spread and firing rate. Blue afterburners mark Tommy’s jet. |
| MiG-29 Fulcrum | Low speed and a wide spread. Start dodging early. |

Each jet has a hit area shaped to its nose, wings, fuselage and tail. It narrows as you bank. All four share the same lives and bomb capacity.

## Weapon levels

Collect a **P** pickup to gain one level. Levels 1–4 fire two, four, six and eight shots per volley respectively. Spread controls the angle of the extra shots. Losing a life costs one level, down to level 1.

At **level 5** you keep all eight shots and automatically launch two homing missiles every 1.2 seconds while targets are available. They split between enemies when possible and can switch targets in flight. Rapid fire speeds up the guns only.

At **level 6** all eight gun rounds turn red and their hit radius increases by one pixel. Homing missiles stay active. Further P pickups still award points.

## Campaign

| Stage | Enemy rounds | Boss | Points per pickup |
| --- | --- | --- | --- |
| 1 · Pacific Strike | Pink | Kraken | 500 |
| 2 · Ashfall City | Lime and purple | Titan | 750 |
| 3 · Frost Rift | Orange and magenta | Aurora | 900 |
| 4 · Storm Front | Amber and pink | Tempest | 1100 |

In Storm Front, leave the marked lanes within 1.55 seconds or use a bomb to cancel the lightning. Phantom fighters become vulnerable as they emerge. Dodge Thunder volleys and intercept Zeppelin carriers before they launch Swarm drones. Tempest arrives after two minutes. Its outer decks break away in the final phase, leaving the core firing a spiral.

Press Enter after defeating a boss to continue with your score and kills. Weapons reset to level 1. You recover one life (up to three) and two bombs (up to six). Starting directly on stages 2 through 4 gives you weapon level 2. Restart from pause begins a fresh run on the current stage with zero points.

In the ruined city, watch for green shots from Talons and Wasps and purple volleys from Crawlers, Mantises and Rays. The frozen rift adds Shards.

A rare heart restores one life, up to three. When below three lives, each regular enemy destroyed without another reward has a 0.3% chance to drop one.

The bottom bar shows one heart per life, one bomb per charge and one lightning bolt per weapon level. Collect **R** for eight seconds of rapid fire and **S** for a five-second shield. Each lit segment beside R or S represents one second remaining, rounded up. Collecting another of the same kind refreshes the timer.

## Controls

| Key | Action |
| --- | --- |
| Arrows or WASD | Navigate and fly |
| Enter | Confirm |
| Space | Bomb |
| Esc or P | Pause or resume |
| Esc | Back from menus |
| M | Mute |
| Left and right | Adjust selected volume in Settings |

Your guns fire automatically. Keep your jet clear of enemy shots and bodies. A spinning ring indicates temporary protection. Collect **B** to replenish bombs. Press Space to clear enemy fire and damage enemies immediately. The explosion expands from the release point as you fly away. Destroy enemies within two seconds of one another to build a multiplier up to 5×. Hit a boss's side pods to silence them or concentrate on the red central reactor.

Scores and audio preferences use localStorage when the browser permits storage for local files. Moving the folder may change the storage location.

## Development

Run `node test.cjs` with Node 24 for deterministic simulation checks. For screenshots and profiling, make Playwright available to Node and install desktop Chrome, then run `node browser.cjs`. It opens the local file in a temporary headless context and writes PNGs to `qa/`. These tools are optional for play.

See [PROJECT.md](PROJECT.md) for validation results, [ARCHITECTURE.md](ARCHITECTURE.md) for simulation and rendering, [ART_DIRECTION.md](ART_DIRECTION.md) for sprite conventions and [ROADMAP.md](ROADMAP.md) for open work.

## Deployment

Select **GitHub Actions** under **Settings → Pages → Build and deployment** once. The [Pages workflow](.github/workflows/pages.yml) runs the campaign tests on pull requests and pushes to `main`. After a successful run on `main`, Pages serves only `index.html` and the nine game scripts. To publish again, run the workflow manually on `main`.

When adding a script, update both `index.html` and the workflow's copy step. Keep the script paths relative so the same files work offline and under the repository URL.
