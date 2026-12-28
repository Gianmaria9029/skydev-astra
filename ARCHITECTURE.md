# Runtime map

- index.html loads classic scripts into one shared lexical scope for file URL compatibility.
- CSS centers the 864 × 648 canvas and scales both axes uniformly to fit the viewport. The simulation uses fixed field dimensions from core.js. Enemy formations and lateral flight use the original 480-unit chart scaled to the field width. Sprites and collision shapes share the same pixel coordinates.
- main.js maps input and handles blur. A frame accumulator advances 1/60 second ticks with at most 100 ms of catch-up.
- core.js owns state transitions, persistent preferences and mission resets. Flight proceeds from title to selection to play. Pause can restart or return to title. Dying and finish play out before the results menus.
- combat.js owns aircraft stats, shots, items, damage, scoring and transient effects. `touchesJet` tests circular rounds and rectangular enemy bodies against horizontal strips defined in `airframes`. The simulation and artwork share `bankScale`. Each tick prunes spent entities.
- level.js builds a sorted schedule for each mission and defines boss timing, projectile palettes and rewards. core.js selects the active mission at launch and carries progress between stages. boss.js updates each platform and its three independent damage targets.
- art.js caches scan-converted sprites. sea.js builds seeded terrain and moves layers at different speeds. display.js draws combat, bitmap text, results and menus.
- sound.js schedules oscillators and filtered noise after interaction. Visual noise uses a separate random stream from the mission.

## Aircraft

`jets` in combat.js defines selection order, stable IDs and flight parameters. The menu derives bar lengths from speed, spread and the reciprocal of the firing interval. Flight logic only reads the simulation data.

In art.js, `fighters` maps each ID to its drawing function and nozzle coordinates. `fighterSprite` builds the three cached views and projects nozzle positions with the same bank angle as the airframe. The title, selector and mission share these views. Exhaust, shadow opacity, gun flashes and the protection ring are drawn separately in display.js.

The selector looks up `pilots[j.id]` by the same ID as the jet. `pixelSprite` builds each portrait and instrument icon from palette-indexed rows in art.js. No image fetch or photo file is needed at runtime.

## Flight coordinates and displays

`fieldTop` is 32 in core.js. In flight, display.js translates the scene up by that amount, then restores the canvas transform before drawing `flightPanel()` in the bottom 32 rows. Simulation positions and collision tests stay in flight coordinates. The boss health bar stays at the top.

## Player weapons

- `flight()` in combat.js caps the gun pattern at `gunLevels` (4). Level 5 (`missilePower`) adds missiles. Level 6 (`maxPower`) increases each gun round’s radius by one pixel. Both retain eight shots. `boltSprite(vx,charged)` caches each angled trail using the same `shotSpeed` as the simulation.
- `updateMissiles()` runs during collision processing. A pair launches when a target is available and `p.missileCd` has expired. The 1.2-second cooldown is independent of rapid fire. Each missile deals 4 damage, lasts up to 2.5 seconds and keeps up to nine trail positions. The pair prefers distinct visible targets and can reacquire when a target dies, leaves the field or becomes invulnerable.
- Losing a life lowers power by one, down to level 1. Missiles already airborne continue after a respawn. Stage transitions reset weapons to level 1 with no upgrades and clear projectiles, cooldowns and temporary effects. Starting any stage after the first directly still grants level 2 weapons.
- `bomb()` records the release point in `g.blast`, clears hostile shots and lightning lanes and applies damage immediately. It grants at least 1.8 seconds of protection. While `g.wave` counts down from 0.8 seconds, enemy fire and another bomb release are blocked. The timer freezes on pause and continues through the boss defeat sequence. `drawBlast()` uses the same timer for the animation.

## Scenery in 1.4

The environment uses mission time for animation. In sea.js, `sea()` draws the Pacific route, `cityDetails()` animates the urban strip and `polarMotion()` animates the polar strip. Terrain and sprites are cached on first use. These effects have no collision bodies and consume no simulation randomness.

In display.js, `scene()` draws the scenery before aircraft and projectiles. Titan’s visual footfalls use the same `titanOffset()` trajectory as the boss. The shake affects the terrain only. Storm Front lightning remains a gameplay hazard handled separately by the simulation.
