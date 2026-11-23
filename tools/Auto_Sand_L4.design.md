# Auto_Sand_L4 — longer worm runs and varied moving platforms

80 rows ×400 columns; Wally_Sand_Components2. Entry/exit remain rows55–60 on the side edges, floor61. Safe spawn is(9,59). Coordinates are zero-based.

## Preserved manual example and worm terrain

All201 saved manual terrain changes are preserved exactly. They are recorded in tools/Auto_Sand_L4.preserved_tiles.json; the pre-revision level is backed up at .cache/Auto_Sand_L4.before-revision.lvl. This includes the bottom-left boundary and capped rock stems/root flares around columns38–41 and74–77. Procedural dividers elsewhere use seeded varied component rock bodies, alternating122/123 caps, and wider roots below row75. The manual tiles override procedural decoration unchanged.

Worm count decreases from25 to13. Each SandTiles run is now20–32 tiles long rather than5. Each record creates one WormManager with one worm. There are no stand-alone worm border objects: actual rock tiles terminate both ends of every run. The first five bottom rows75–79 stay fully solid; sand paths and rock separators share this floor.

| Worm | Sand columns at row75 | Length | Initial direction |
|---|---|---|---|
|1|12–37|26|Left|
|2|43–72|30|Right|
|3|78–100|23|Left|
|4|105–129|25|Right|
|5|142–165|24|Left|
|6|170–193|24|Right|
|7|198–221|24|Left|
|8|226–257|32|Right|
|9|270–289|20|Left|
|10|294–313|20|Right|
|11|318–337|20|Left|
|12|342–361|20|Right|
|13|366–392|27|Left|

Raised rock dividers are traversable on the ground; the recovery audit includes jumping over them while returning left. They do not replace the much taller section walls.

## Sections and resting ledges

Section1 spans columns7–129, section2 spans137–257, section3 spans265–392. Ground recovery lifts remain only at the left side of each section: columns8,148,and276, all lowering to top row74. The first returns to61; the other two now return to55.

The two pit walls remain columns130–136 and258–264, extending from row55 to79. Their row55 tops are deliberate resting ledges on the main route. Platforms previously above these tops have been removed. Each wall rises20 tiles above the floor, so dropping to the sand cannot bypass the section's jumps.

## Revised platforms

Shrinking platforms decrease from42 to28. Vertical movers replace groups of roughly2–4 shrinking platforms, creating rises and drops with level-transfer timing. Horizontal movers at columns68,196,and324 now travel6 tiles instead of2, three times the previous distance. Removed shrinking platforms at76,204,and332 create meaningful crossing gaps after these movers.

There are15 movers total:3 horizontal,9 route-changing vertical, and3 left recovery lifts. Board/depart phases are part of the route plan:

| Left start | Width | Horizontal range | Vertical top range | Board row | Depart row |
|---|---|---|---|---|---|
|8|6|8–8|61–74|61|61|
|36|5|36–36|45–53|53|45|
|60|5|60–60|45–49|45|49|
|68|4|68–74|49–49|49|49|
|108|5|108–108|49–55|49|55|
|148|5|148–148|55–74|55|55|
|164|5|164–164|49–55|55|49|
|188|5|188–188|49–53|49|53|
|196|4|196–202|53–53|53|53|
|236|5|236–236|49–53|53|49|
|276|5|276–276|55–74|55|55|
|292|5|292–292|49–55|55|49|
|316|5|316–316|49–53|49|53|
|324|4|324–330|53–53|53|53|
|364|5|364–364|53–57|53|57|

Horizontal movers are boarded at their left stop and departed at their right stop. Vertical movers carry the player between the listed board/depart rows; rises may exceed a jump because the player rides the platform. The first rises8 tiles; subsequent route changes generally alternate ascent/descent around the pit resting heights. Falling damage is not assumed.

Exact shrinking-platform top-left coordinates:

(20,57), (28,53), (44,45), (52,45), (84,49), (92,49), (100,49), (116,55), (124,55), (140,55), (156,55), (172,49), (180,49), (212,53), (220,53), (228,53), (244,49), (252,53), (268,55), (284,55), (300,49), (308,49), (340,53), (348,53), (356,53), (372,57), (380,61), (388,61).

## Validation

-201/201 manual tiles preserved exactly.
-13 worm runs,20–32 tiles each, remain sand throughout and have physical rock at both surface endpoints.
-46 main-route jump transitions pass with the full3×2 player body against terrain and all active shrinking objects. Model apex7 at horizontal5.5, full range11, maximum upward jump6; ceiling hits shorten the arc. Moving objects use documented boarding/departure phases.
-All15 mover bodies and rider envelopes pass full swept clearance sampled every0.125 tile.
-All three pit floors permit leftward recovery over raised rock dividers; all three ground-to-recovery-lift boarding jumps pass.
-Shrinking-platform spacing, boundary bands, component palette, and no climbable IDs214–223 pass. The bottom five rows remain fully filled by sand/rock terrain.
-All29 editor/game asset pairs are byte-identical and SHA-256 verified in Auto_Sand_L4.sync.json.

These are geometric checks. Moving-platform timing, worm attacks, and shrinking-platform retry behavior need runtime playtesting. Shrinking platforms reactivate only when offscreen, so the player may need to retreat farther left before retrying. Camera size affects that reset. Mover phases are not assumed synchronized; wait for the documented boarding position.

## Files

Generator: tools/generate_auto_sand_l4.cjs. Full coordinates and jump/recovery witnesses: tools/Auto_Sand_L4.validation.json. Preserved manual edits: tools/Auto_Sand_L4.preserved_tiles.json. Hash manifest: tools/Auto_Sand_L4.sync.json.

Terrain and moving-column layers retain Auto_Sand_L4;27 companions are supplied. SandPlatforms, MovingPlatforms, and SandTiles are nonempty. Regenerate using node tools/generate_auto_sand_l4.cjs --replace-generated --sync-game. Capture any new manual edits before regeneration. This generator does not change Android registration or game code.
