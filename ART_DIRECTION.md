# SKYDEV • Pacific Strike
Compose at 864 × 648 (landscape 4:3). Use paired pixels for instrument lettering and hard-edged aircraft plates, single pixels for water glints and contours. Light from upper left. Ink outlines, cool silver interceptors, vermilion enemy markings, cyan player fire and pink danger rounds over the Pacific. Keep the sea in muted petrol blues with jade shallows and broken ivory foam. Title treatment recalls brushed chrome arcade marquees with a low coral sun.

## Player aircraft

Draw original overhead silhouettes in art.js on an 81 × 81 grid. The center at (40, 40) is the origin for the hitbox strips in combat.js. Use native scale in play and 3× in the selector. Each fighter has level, bank-left and bank-right poses. Paint and turn animations are arcade interpretations.

- [F-14 Tomcat](https://www.midway.org/visit/aircraft-gallery/f-14-tomcat) — wings fully swept back in every pose, long tandem canopy, red tips and widely spaced engines.
- [F-22 Raptor](https://www.holloman.af.mil/About/Fact-Sheets/Display/Article/164347/f-22a-raptor/) — faceted wings, amber glass, canted fins and flat exhausts.
- [F-15 Eagle](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104501/f-15-eagle/level/f-15-eagle/) — angular intakes, square tips, twin upright fins and blue stripes.
- [MiG-29 Fulcrum](https://aerospaceweb.org/aircraft/fighter/mig29/index.shtml) — black panels, blended wing roots, a green X on the fuselage and twin green exhaust trails.

The [aircraft recognition guide](https://defconbunkers.com/wp-content/uploads/2020/07/fm3-01-80aircraftrecog.pdf) informed the proportions. All pixels are generated locally from the drawing code.

`node browser.cjs` exports a transparent `qa/atlas.png` in the order above. Each column holds one aircraft. Rows show level, left and right bank. The 2× contact sheet is `qa/fleet.png`.

## Pilot portraits

The selector pairs each fighter ID with an 80 × 80 portrait in `art.js`. Display it at 2× below the aircraft. The Tomcat pilot uses a pixel art adaptation of the supplied photo. The other three pilots are fictional. All four portraits are stored as indexed pixel rows with local palettes. Run `node browser.cjs` to export the individual sprites to `qa/pilot-<id>.png`.

## Flight panel and effects

The bottom strip uses fixed positions for up to four red hearts, six bombs and five cyan lightning bolts. Draw one icon per unit and leave depleted slots blank. Each lit orange R or green S segment indicates one second of boost time, rounded up.

Give gunfire a white core, cyan glow and a tapered trail aligned with its path. Level 6 changes the gunfire to red. From level 5 onward, missiles have red fins, orange exhaust and a short smoke trail. Keep enemy rounds visible above both weapon effects.

The bomb starts at the release point and stays there as the jet moves. A 20-frame fireball expands from a white center into a broken orange rim and fading smoke. Sparks and a pale cyan ring spread beyond it. Draw the player and pickups above the blast.

## Environmental Overhaul

In Pacific Strike, keep the center of the flight path clear of dense tropical clouds. Drift shadows over the islands and draw foam beneath the shoreline. Use distant aircraft and gulls to show scale. Time the whirlpools to the warning and the spray to Kraken’s arrival.

In Ashfall City, light nearby walls with flickering fire and reserve the red-orange tint for the industrial district. Keep Titan’s ground vibration below the combat layer. Align the cracks and dust with each footfall on the paved apron.

In Frost Rift, trace the deeper crevasses with turquoise. Keep daylight throughout the mission. Snow blows sideways during the mid-stage blizzard. The launch doors retract and vapor spreads away from the center as Aurora arrives.

## Stage palettes

Ashfall City uses broken concrete towers, craters, wrecks and damaged viaducts with moving smoke and fire. Keep the ground in muted warm grays so acid green and violet rounds remain visible. Frost Rift uses glacial blues with a dark channel, scattered outposts and drifting snow. Enemy fire switches to orange and magenta. Both terrain strips are generated on first use in sea.js. The new aircraft, crawlers, bosses and pickup icons are drawn in art.js.

Storm Front uses five cloud layers over a dark ocean. Keep decorative lightning thin and pale along the edges. Mark dangerous lanes with gold warnings and bright vertical bolts. The rotating eyewall frames Tempest while the center stays dark behind the player and enemy fire.
