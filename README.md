# Groundfront Arena

**[Play online · Gioca online](https://groundfront-arena.pages.dev/)**

**[Play online](https://groundfront-arena.pages.dev/) · [Gioca online](https://groundfront-arena.pages.dev/)**


Browser-based 3D FPS, hybrid human/bot online PvP and separate local bot practice. Inspired by classic arena shooters and the multiplayer architecture of [Starfront Arena](https://github.com/gabrieleviolait/starfront-arena). Original procedural assets. Project by [Gabriele Viola](https://www.gabrieleviola.it/).

Current alpha: Team Deathmatch and Free-for-All, four rooms per mode, 16 occupied slots per active online room. Bots fill vacant slots and are replaced by humans; practice is local 1v1. Server-authoritative movement, collision, ammunition, hits, scoring and respawn.

## Privacy and legal
[Privacy policy](https://groundfront-arena.pages.dev/privacy.html) · [Cookies and local storage](https://groundfront-arena.pages.dev/cookies.html) · [Terms of use](https://groundfront-arena.pages.dev/terms.html). The legal pages describe the checked application code; production provider settings, logging/retention and operator contact details should be verified before relying on them as a complete compliance assessment.

## Local development
Node.js 22+; run `npm install` and `npm test`. In one terminal run `npm run server` (port 8787), and in another run `npm run dev` (port 8788). Open http://localhost:8788 in two browsers, join the same room and mode.

## Deployment
Two independent Cloudflare deployments, one GitHub repository.

1. Run `npx wrangler login` if needed, then `npm run deploy:server`. This creates the dedicated Worker `groundfront-arena-server` with SQLite-backed Durable Objects. The expected URL is https://groundfront-arena-server.spettro.workers.dev; verify the actual URL in Wrangler output and check its /health endpoint.
2. If the Worker URL differs, update `public/config.js` and commit the change.
3. In Cloudflare Workers & Pages, create a Pages project using Git integration, select this repository and branch main. Project name: groundfront-arena; framework preset: None; build command: empty; output directory: public.
4. Expected frontend URL: https://groundfront-arena.pages.dev. If it differs, update ALLOWED_ORIGINS in wrangler.toml and redeploy the Worker. Only listed origins can open game WebSockets. The backend does not serve the frontend.
5. Open the Pages URL in two browser windows and join the same room and mode with different nicknames.

Alternatively, for a Direct Upload Pages project, create it with `npx wrangler pages project create groundfront-arena --production-branch main` and deploy via `npm run deploy:pages`. Do not choose this alternative if you want Git-based automatic deployment.

Both production URLs are expected, not verified until deployed. Monitor free-tier quotas. Live multiplayer, GPU compatibility and latency require testing.

Controls: WASD, mouse (click to capture), left click to fire, Shift sprint, R reload, 1/2 weapon, Tab scoreboard, Esc release mouse. Desktop first. No accounts or persistent ranking. The pinned Three.js client module is loaded from jsDelivr. The early alpha is not production-grade anti-cheat.

## Alpha 0.2 — Tactical update
Military-style briefing and HUD, procedural environment and soldier/weapon models, mouse sensitivity, sprint FOV, recoil, muzzle flash, footsteps, hit/damage feedback, team-only minimap, client movement prediction with server reconciliation. Practice is a separate local 1v1 simulation using the same game rules and map; the bot routes around obstacles and checks line of sight. After 12 seconds alone online the client offers an optional switch to practice. Esc pauses local simulation. Online remains human-only and protocol 1; no Worker redeploy required for this client update. The Three.js module is still loaded from CDN, so initial practice loading requires internet access. No real armor system; HUD displays spawn protection only. Actual GPU/browser performance and balance need live testing.

## Alpha 0.3 — Industrial Warfare
Original procedural textured asphalt, concrete, metal and wood; detailed container fittings, warehouse windows, perimeter lamps, industrial skyline, atmospheric sky and optional directional shadows. Batched static geometry using InstancedMesh. Rounded operator models, gloves, detailed viewmodels rendered in a separate depth pass, revised HUD, actual map-derived isometric briefing and FPS counter. High/fast quality selector controls resolution and shadow rendering. Geometry collision layout and protocol 1 unchanged; no server deployment required. Assets are stylized procedural, not photogrammetry. GPU shader and live rendering need browser verification.

## Alpha 0.4 — Tactical Movement
Space jumps (grounded, gravity, no wall climbing), right mouse holds ADS with smooth zoom, reduced mouse sensitivity and centered sights; aiming slows movement on updated server. Vertical positions are simulated by the authoritative server and included in hitboxes and snapshots. Original procedural operator, weapon, industrial materials, weathering and distant terrain details. Existing map collision footprints unchanged. **Redeploy the Worker (`npm run deploy:server`) for online jump and ADS movement speed.** Practice supports both immediately with the updated frontend. Older protocol-1 servers remain playable with ADS visuals but without jump. Desktop/browser visual testing required.

## Alpha 0.5 — CC0 assets
Imported Flat Guns West rifle/pistol (local GLB), Quaternius Toon Shooter soldier (pinned CDN GLB), Kenney tank and Fantozzi stone footsteps. GLTFLoader and SkeletonUtils use Three.js 0.180.0. Models retain procedural fallbacks; weapon model alignment uses named muzzle and bounding boxes. Soldier animations selected when matching clips exist. See public/assets/cc0/CREDITS.md. Existing game rules and server untouched. Rendering, imported model orientation, animation names and hand fit require browser verification. No new Worker deployment for this art-only update.

## Alpha 0.6 — Operator Update
Replaces the cartoon soldier with an original adult-proportioned tactical operator, camouflaged fabric, helmet, goggles, vest and articulated legs/arms. Actual imported carbine is visible in both first and third person; slot 2 is now a visually distinct knife. Knife has +25% walking/sprinting speed, 50 game damage, short range, no ammo/reload/ADS. Rifle headshots deal 100 damage; body hits remain 25. Hit volumes follow jumping targets; walls, friendly blocking and spawn protection remain authoritative. Bot aims primarily at the torso. **Redeploy the Worker** (`git pull --ff-only`, `npm test`, `npx wrangler deploy`); protocol 2 isolates old rooms and client rejects old servers. Practice works independently. Models are original semi-realistic procedural art, not scanned human assets; actual rendering and hand fit require visual testing.

## Alpha 0.6.1 — One Shot
Knife damage increased from 50 to 100: one valid close-range hit eliminates a full-health opponent. Movement bonus (+25%), reach (1.8 game units), cooldown (0.55 s), spawn protection and team rules unchanged. Rifle damage unchanged. Protocol 3 requires the updated Worker (`npm run deploy:server`) and frontend; practice uses the new rules locally.

## Alpha 0.7 — Combat Animation
Weapon-only models and a shared two-hand articulated rig with finger/palm geometry, anchored to the imported carbine's named GLB rig nodes. Magazine bone (or separate fallback magazine) animates through reach, withdrawal, insertion and return to grip using the authoritative reload timer. The operator uses the same weapon and hand anchors, with articulated knees, weapon-dependent ready stance, aiming, reload and shot poses. Improved viewmodel lighting and knife shape. Combat values/protocol 3 unchanged; no additional Worker redeploy if 0.6.1 is already installed. Browser testing still required for visual fit and imported skin weights.

## Alpha 0.7.1 — Field Refinement
Practice bot no longer sprints, moves at reduced input magnitude, takes 0.78 s to react, and pauses after three shots. Rifle/knife damage and PvP rules unchanged. Tapered fabric sleeves with camouflage, compact curled gloves and lower support-hand grip, wrist-to-palm continuity and reduced viewmodel fill lighting. More substantial operator helmet, vest and limbs, compact weapon pose and reduced walking exaggeration. Browser visual checks still needed. Frontend only; protocol 3 unchanged.

## Alpha 0.7.2 — Sight Alignment
Separate hipfire and ADS viewmodel poses; ADS orientation calculated from front/rear sight anchors and a stock-clearance offset, not just a fixed translation. Refined grip anchors, support wrist orientation and reload grip interpolation; continuous closed sleeve geometry, elbow and shoulder connections, subtler remote-player stance. Existing reload, bot and combat rules/protocol 3 unchanged. Optical alignment uses a small visual offset above GLB anchor nodes; final aperture alignment and clipping need browser verification.

## Alpha 0.7.3 — Support Grip
Refines only the first-person carbine hipfire support hand: moves its anchor forward and closer to the handguard, adjusts wrist orientation and curls finger geometry. Smoothly fades the correction to zero in ADS and during magazine handling. Existing sight alignment, remote operator poses, bot, combat rules and protocol 3 unchanged. Visual grip fit still needs a browser check.

## Alpha 0.7.4 — Knife Animation
Cosmetic upright knife carry with subtle movement bob and a 420 ms keyframed diagonal screen-space attack (upper left to lower right, then return to ready). First- and third-person visuals share the animation curve and the weapon hand follows the handle. Carbine/ADS, hit detection, 100 knife damage, +25% movement speed, cooldown and protocol 3 are unchanged. Visual verification in browser remains necessary. Frontend-only deployment.

## Alpha 0.7.8 — Industrial Front
Visual-only industrial yard overhaul: deterministic painted asphalt and loading aprons, cracks and wear, warehouse roller doors and glazing, denser container ribbing, cargo markings and outer fence. Existing collision boxes, weapon rules and protocol 3 unchanged. Lobby redesign with tactical operator portrait rendered once from the actual game model (local original SVG fallback), clearer deployment actions, and existing map recon and controls. Desktop WebGL visual review remains necessary.

## Alpha 0.7.9 — Shot Feedback
Client-only short moving tracer streaks, small impact particles on confirmed map surfaces, brief layered muzzle flash and synthesized multi-layer gun report with local/remote attenuation and stereo panning. Bounded temporary effects and cached audio variations. No changes to hitscan simulation, weapon balance or protocol. Audio is procedural, not recorded; browser listening and visual checks remain necessary.

## Alpha 0.7.10 — Blade Refinement
Original cosmetic knife model with a less blocky silhouette, satin blade shading, rounded grip, restrained surface accents and closer right-hand visual contact. Existing upright carry, diagonal attack animation, simulation and carbine are unchanged. Visual fit requires a browser check.

## Alpha 0.7.11 — Knife Asset Adapter
Supports the supplied textured Mc_Kamushek GLB (four mesh nodes) at `public/assets/cc0/knife.glb`, normalized to the existing knife viewmodel and grip center. The asset is optional: the existing procedural knife remains active until the local binary is committed and loaded. See asset credits for redistribution terms and original hash. First/third-person animation, carbine, server and hit simulation unchanged.

## Alpha 0.7.12 — Industrial Skyline
Replaced the finite sky dome with a world-direction shader drawn at far-plane depth (no translation, no camera-attached sun sprites). Sun disk and procedural layered clouds, aligned sun lighting, brighter ambient fill, lattice cranes, tanks with ladders and railings, pipes and rooftop structures. All additional backdrop geometry remains outside the playable boundary and uses instanced material batches. Existing collision geometry, weapons, GLB knife, simulation and Worker protocol unchanged. Sky clipping is a plausible explanation for the reported polygon; browser reproduction is still needed.

## Alpha 0.7.13 — Anatomical Hands
Adds an optional adapted CC0 anatomical hand mesh pair, closed/relaxed finger morphs and wrist alignment for the existing animation rig. The asset uses original FBX hand topology and baked skinning; not a full replacement skeleton. Improved sleeve silhouette and third-person equipment details. Gameplay, weapon poses and reload timing unchanged. To activate the new meshes, add `public/assets/cc0/groundfront-gloves.glb`; otherwise fallback hands remain active. Browser fit verification still needed.

## Alpha 0.7.14 — Hand Alignment
Anatomical glove meshes use model-space visual sockets rather than legacy procedural palm origins. Right glove is centered closer to the imported carbine and knife handles, left glove uses a dedicated upward-facing support orientation. Stronger closed morph weights, shared first/third-person visual alignment and blended return to the existing magazine pose. Original meshes, ADS camera, reload timing, knife animation, simulation and Worker unchanged. Exact visual fit remains subject to browser review.

## Alpha 0.7.15 — Knife Grip Fit
Dedicated cosmetic right-hand mesh for the imported knife. Bakes the source relaxed/closed morph blend, aligns the palm around the handle, and applies small local clearance corrections calibrated to the shipped GLB. The geometry is cached and scales with the third-person model. Wrist endpoint follows the adapted mesh; switching weapons restores the original anatomical glove. A triangle-projection regression test checks clearance against the measured handle envelope. No asset replacement or gameplay changes. Browser visual fit still needs review.

## Alpha 0.7.16 — Rifle Grip Fit
Cosmetic anatomical carbine hand fit: the right hand socket moves slightly back and left, both hand morphs relax to avoid excessive closure, the left socket and elbow move higher, and the support mesh is scaled locally using the GLB rail anchor spacing. Mesh scale and visual contact offsets are coordinated across first and third person and fade back during magazine handling. Knife-specific fitted mesh, weapon camera, reload timing, simulation and Worker remain unchanged. Exact mesh intersection and visual fit require browser verification; this is a bounded visual adjustment, not an exact collision solver.

## Alpha 0.7.17 — Left Support Arm
Raised only the anatomical left carbine socket by 0.019 local units, with small wrist and elbow corrections for a more upright forearm. Corrections blend out during magazine handling. Right-hand pose, morphs, knife, camera and gameplay unchanged. Updated module cache versions consistently. Visual review still needed.

## Alpha 0.7.18 — Knife Grip Polish
Refines only the dedicated knife hand mesh: smoothly blends the lower finger region toward its original closed morph, tucks fingertips inward, and retains a conservative measured handle clearance. Slightly tilted upright ready pose in first/third person; attack keyframes and duration unchanged. Original assets, rifle poses, reload, ADS and simulation unchanged. Geometry checks use the shipped hand GLB and measured elliptical handle envelope; browser visual verification remains necessary.

## Alpha 0.7.19 — Support Wrist
Visual-only left support hand refinement: slightly higher carbine socket, shoulder/elbow shifted inward in the first-person view, and a small weapon-local wrist rotation before recomputing the palm contact. Reduced posture correction in ADS and third person; shoulder/elbow corrections fade during magazine handling. Right hand, knife, weapon camera and simulation unchanged. Browser visual fit remains to be verified.

## Alpha 0.7.20 — Open Palm Support
First-person carbine support-hand art polish: more inward shoulder/elbow, upward palm basis, additional wrist rotation and a more relaxed finger morph in hipfire. Extra corrections fade with ADS and magazine handling; unchanged weapon contact socket, right hand, knife, third-person poses, camera and simulation. The exact visual contact is an art adjustment and needs browser review.

## Alpha 0.7.21 — Straight Support Hand
Cosmetic left first-person hipfire refinement: reduce exaggerated wrist yaw and pitch, move shoulder and elbow farther screen-right, slightly raise the visual contact, and restore a moderately closed finger morph. Extra adjustments vanish in ADS and third-person views and are blended out during magazine handling. Right hand, knife, camera and simulation unchanged. Browser visual fit still requires review.

## Alpha 0.7.22 — Frontal Support Hand
Left first-person carbine pose only. Corrected the support basis so the glove's wrist-to-palm direction points more upward and less sideways, reduced local yaw, slightly raised the visual contact and moved the forearm inward. Existing ADS, remote view, right glove, knife, simulation and reload endpoints are preserved. Visual fit needs browser review.

## Alpha 0.7.23 — Left Arm Start Tune
Only the left first-person carbine shoulder and elbow lateral offsets are adjusted slightly outward in hipfire. All hand contact, rotation, finger morphs and wrist offsets are identical to 0.7.22. The adjustment fades through ADS and reload and does not affect third-person poses, knife, right arm, camera or simulation. Browser visual review remains necessary.

## Alpha 0.7.24 — Dynamic Accuracy
Fictional gameplay spread in hipfire, extra spread while moving/airborne and during sustained firing, recovery between shots. ADS preserves the previous exact aim ray and reduces viewmodel recoil. Dynamic reticle projects the shared spread onto the viewport, with server-authoritative bloom and legacy-server warning. Knife and damage rules unchanged. Practice uses shared simulation immediately; online requires `npm run deploy:server` from the updated repository. Protocol 3 stays wire-compatible with the optional accuracyVersion marker. Browser gameplay balance needs playtesting.

## Alpha 0.7.25 — Open Warehouses
Two existing warehouse footprints become traversable buildings with open loading doors at both ends, roof, structural walls, internal cargo racks, lighting and floor markings. Shared layout drives collision, sight queries, shot impact visuals and minimap; roofs and lintels are elevated volumes, not floor obstacles. Practice pathfinding uses the updated geometry. Other containers gain detail and the yard surface is refined. Protocol 4 deliberately rejects outdated clients/servers to avoid mismatched map collision. Deploy the Worker with `npm run deploy:server` after pulling main. Actual WebGL appearance and performance still need browser playtesting.

## Alpha 0.7.26 — Hybrid Arena
Starfront-inspired server-owned 16-slot population: the first human starts a match filled with bots, real entrants replace bots in the least populated human team, departures restore bots, and the newest human is reassigned only if a departure makes human team counts differ by more than one (respawn, personal kills/deaths retained). Team scores remain unchanged by roster updates. FFA uses the same slot replacement without team balancing. Empty rooms stop simulation and clear their bots. Automatic room selection prefers populated rooms, manual channels remain available. Bot navigation uses cached static graph edges. HUD and scoreboard distinguish humans and AI; local practice stays 1v1. Protocol 5 requires redeploying the Worker. Load and real multiplayer behavior need live verification.

## Alpha 0.7.27 — Ally Vision
TDM teammates (human and AI) receive green overhead name and health indicators, with numerical HP and a shrinking green bar. Hidden living teammates get a translucent green silhouette derived from selected animated anatomical meshes, via a half-resolution mask and edge composite; CPU sight samples determine whether to show the outline. FFA and enemy players never receive these markers. Dead allies display 0 HP/KO until respawn. Death Reapers streaks (6+) show an original SVG skull above the existing banner. Client-only; protocol 5 and Worker unchanged. Browser WebGL and FPS verification still needed.

## Alpha 0.7.28 — Round Cycle
TDM ends at 50 team eliminations; FFA and local practice retain 20 personal eliminations. All modes also end after 480 seconds, whichever condition is reached first. Server freezes results, sends an 8-second intermission countdown, and automatically begins the next round with reset timer, score, HP, ammunition, spawns and AI state. No reconnect or reload needed; pointer lock is retained unless explicitly released. Protocol 6 requires Worker deployment. Browser and live multiplayer validation remain necessary.

### 0.7.28 frontend deployment hotfix
Cloudflare Pages revalidates the HTML entrypoint and key protocol modules. The client reports both protocol numbers if the deployed frontend and Worker differ. No Worker code changes; protocol remains 6. If Pages deployment is delayed, retry the production deployment in the Cloudflare dashboard and refresh the browser.

## Alpha 0.7.29 — Crouch
Hold C to crouch; release to stand. Server-owned posture lowers the fictional operator and camera, uses a shorter hitbox and slower movement, prevents jumping while crouched and preserves the knife movement ratio. Dynamic crosshair reflects fictional stance-dependent accuracy; crouched ADS retains the old exact virtual ray, standing ADS now has small spread. Third-person knees bend, ally tags follow the pose, and bot sight follows character height. Protocol 7 requires Worker redeployment. Live browser verification of pose and balance remains needed.

## Alpha 0.7.30 — Platform Movement
Arcade jump physics now permits standing on low cargo, walking across it, jumping again and stepping down under gravity. Tall structures remain solid. Shared server/client platform geometry and grounded state also support crouch and movement animation at elevated positions. Operators use procedural two-link leg articulation and separately rotated boots with swing/stance phases. AI navigation remains ground-based. Protocol 8 requires a Worker redeploy. Browser animation quality needs playtesting.

## Alpha 0.7.31 — Elevated Platforms
Outdoor solid map objects support landing at their real top height whenever the existing jump can reach them. Chain jumps from elevated cargo to higher containers, walk and crouch on reachable tops, and fall normally when stepping off. High objects remain inaccessible from below unless the actual jump clears the top. Warehouse roofs/lintels block upward movement from inside; warehouse racks and structural walls remain non-climbable. Corpse settling and the local death camera preserve the supporting surface height instead of sinking to the ground. Protocol 9 requires Worker deployment. Bot pathfinding remains ground-based; actual corpse pose clipping near narrow edges and visual transitions still require browser verification.

## Alpha 0.8.0 — Steel Maze
Select either original Industrial Yard (64×64) or Steel Maze (96×96) from the lobby. Steel Maze introduces four accessible multi-storey structures, rooms, stair shafts, roof landings, wooden bridges, an internal crane deck/boom, low ladders (hold E near rungs), and underground corridors with four stepped entrances. Shared 3D geometry is used for collision, floor support, visibility, impacts and rendering. Map-specific rooms, snapshot IDs and minimap views avoid cross-map desync. Protocol 11 requires Worker deployment. AI routing is ground-level; vertical traversal and WebGL visual detail need browser playtesting.

Steel Maze detail pass: building and floor signs, ladder markings, tunnel entrance panels, stair rail details, cabinet fixtures, wall trims and upper-floor light accents. Added tower ascent and bridge-to-crane traversal regression tests.

Stair clearance fix: stacked flights use the same direction, and a room corridor returns to the next flight. This keeps full headroom and makes the tower route traversable. Protocol 11 isolates the updated collision layout.

## Alpha 0.8.1 — Steel Maze Refined
Steel Maze gains four walk-in peripheral service buildings, 22 additional cargo/parkour surfaces, connected low platforms, ground planks, accessible annex roofs, recessed translucent glazing with real collision, and collision-backed stair rails. The internal crane mast is closed to players beneath its deck, while the deck, boom and raised end platform remain accessible. Covered tunnel cells alone contain fixtures. Face-scaled repeating surface textures replace stretched low-bit noise; cargo edge trim, markings and crane deck seams are offset or separated to reduce z-fighting. Increased Steel Maze shadow-map resolution and tuned bias. Original Industrial Yard layout is unchanged. Protocol 13 requires Worker deployment. Real browser material/shader, shadow quality and performance need visual verification. Bot pathfinding remains primarily ground-level.

## Alpha 0.8.2 — Industrial Architecture
Steel Maze architectural pass: facade cladding and rainwater pipes, door jambs and warning stripes, recessed window sills, furniture with modeled legs, cabinets and monitors, metal stair stringers and grating, per-floor lighting and directions. The four main roof exits gain open weather shelters and stair-shaft guardrails, while bridge-facing parapets have openings. All four annexes gain roof ladders (hold E), retaining the tested parkour routes. Crane receives lattice bracing, bolted nodes, fenced lower mast, detailed cab, machinery housing, boom trusses and an intermediate end platform. Shared collision geometry is updated; protocol 15 requires Worker deployment. Industrial Yard geometry unchanged. Browser rendering and frame rate still need visual playtesting.

Roof ladder clearance fix: automatic safe dismount onto the roof at the top of each annex ladder.

## Alpha 0.9.0 — Infected
Steel Maze only, online hybrid and local 16-slot bot practice. 20-second preparation (combat disabled), then two randomly chosen Alpha zombies (400 HP); 150-second survival clock, +15 seconds per conversion. Converted players have 250 HP, hands-only instant infection, +50% walking speed, no respawn if eliminated. Humans win on timeout or elimination of all zombies; zombies win when no humans survive. Zombie regeneration 25 HP/s after five seconds without movement or damage; fictional hit slow and cumulative knockback. Bot replacement preserves infection/HP/dead state; next round starts with all humans. Green/black avatar and forward hands, role indicators, team health and end screen. Protocol 16 requires Worker deployment. Bot navigation is predominantly ground-level; browser rendering and live balance need playtesting.

## Alpha 0.9.1 — Infected fixes
Preparation bots roam independently on the navigation graph. Zombie left-click uses a short frontal virtual melee overlap with map occlusion, broadcasts even missed attacks and has buffered click input plus a clearer retract/lunge animation. Living Infected avatars separate with geometry checks; eliminated avatars do not block movement. Low-ceiling conversions keep a safe low posture until standing is possible. Zombie corpses lower their arms as they fall. Protocol 17 requires Worker deployment. Browser animation and exact overlap cases need playtesting.

## Alpha 0.9.2 — Infected movement
Shift now enables zombie sprint, 10.8 units/s versus 7.05 walking (150% of standard human carbine sprint/walk). Impact slow applies to both speeds, with sprint disabled under forced low posture. Sprint is permitted during melee. AI sprints on longer chases. First- and third-person arms use a mild alternating reach, lift and wrist sway, amplified while running and blended with melee. The established leg rig remains intact; sprint increases cadence. Server snapshots carry zombie sprint state. Protocol 18 requires Worker deployment. Visual amplitude and live balance need playtesting.

## Alpha 0.9.3 — Infected scoreboard
Hold TAB to view separate Human and Zombie rosters, including living/total counts, Alpha markers, bot/local-player labels, KO status, health with role-specific maximum, and kills/deaths. Conversions transfer players immediately between rosters using the snapshot; eliminated zombies remain listed. Original TDM and FFA boards are unchanged. Client-only update, protocol 18 unchanged.
