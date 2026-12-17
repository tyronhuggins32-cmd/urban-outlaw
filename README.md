## Build 11.4 — Animation lab

Six distinct punch playback clips derived from three existing authored motions and their bind-space mirrored versions; three looping guard variants. Tap J / Square / PUNCH to cycle six, K / Triangle / HEAVY to alternate the last two, hold L / L2 / GUARD and release/re-hold to cycle the guards. One buffered punch input; blend in/out through the existing animation mixer. Solo arena and character mesh unchanged. Inspect any animation with `?review=1&move=Punch1` through `Punch6`, or `Guard1` through `Guard3`.

## Build 11.3 — Solo practice and walking refinement

No bot is loaded or spawned. The training hall, breakable cover, fire abilities, solo attack animations and controller support remain. Enemy HUD, automatic attacks, and targeting are removed from active gameplay. Walk speed remains 4.35, sprint 12; the walk uses stronger original mocap weighting, measured phase alignment and smoother transitions. Approved GLB unchanged.

## Build 11.2 — Faster locomotion

Brisk walk at 4.35 world units/sec (0.84 s cycle), sprint at 12 units/sec (0.46 s cycle). New walking poses blend phase-aligned captured walk and run motion; upper body and leg motion both change. Animation playback tracks player movement speed, transitions are shorter, and the rival's slower approach has separate playback scaling. Approved GLBs and combat clips unchanged. Review walking with `?review=1&walk=1`, sprinting with `?review=1&run=1`.

## Build 11.1 — Approved models and new athletic walk

Promotes both approved textured MakeHuman GLBs unchanged from the preview branch. The walk uses a re-timed captured cycle (1.22 seconds, 2.93 game units/sec for the player) with balanced arm swing and steadier head and chest; the rival uses a slightly slower 1.29-second cycle. Existing lower-body captured poses, running, jumping and combat clips are retained. Inspect walking in the model viewer with `?review=1&walk=1`. Active CI validates the imported assets and gait, rather than requiring the retired procedural body.

## Build 11.0 — Artist-mesh replacement preview

Replaces the runtime primitive anatomy with offline-generated MakeHuman-based GLBs. Both fighters are adult shirtless athletes with cropped dark trousers, barefoot, close-cropped hair, UV skin textures and full game rigs. Build pipeline uses Ara 3D Gen at pinned commit 47e0c160a00bdfe2a4233bcf5dc6b4a61edef78f (MIT); MakeHuman system data is CC0. Walk/run and applicable clips use CMU Graphics Lab Motion Capture Database data (NSF EIA-0196217) as documented in Ara's export license; no reselling motion data separately. Original gameplay and controller code are retained. This is a reconstruction of the clip's character style, not the original game's exact asset.

## Build 10.1 — Fighter mesh overhaul

Both fighters use welded volumetric upper-body and trousers meshes with smooth bone weights, modeled facial contours, eye detail and procedural micro-relief materials. The original 32-joint skeleton, IK gait, and elemental duel are retained. The models remain stylized procedural assets, not exact recreations of the reference video.

# Urban Outlaw — Build 10.0: Fire vs Earth

Clip-inspired playable prototype: indoor blue tiled training hall, central yin-yang emblem, colored banners, destructible cover, fire bolt/burst/ring and flame dash, AI earth formations, stamina and fire energy, existing skeletal locomotion and melee. Fire powers: F/G/C/V, or hold L2 and use Square/Triangle/Circle/L1. Touch buttons available. The player is Ember; the AI is an Earth rival. Fire and earth effects use original stylized geometry and particles. No claim of exact asset or motion-capture fidelity. Multiplayer, true rigid-body ragdolls, other elemental styles and polished VFX remain future work.

## Build 9.1: fighter and motion refinement

Smooth interpolated body sections, narrower shoulders and face, rounded hairline, subtler trouser folds and material lighting. New acceleration/braking and contact-phase two-link leg solver, speed-matched animation, and a wider elevated camera inspired by the user's gameplay reference. Original procedural animation, not motion capture; exact video likeness and real-device performance are not verified. Tests check stance motion and joint reach.

# Urban Outlaw

**Build 9.0: Elemental Arena prototype.** New original adult fighter Ember: athletic bare torso, cropped dark pants, short hair, continuous weighted limb geometry and a humanoid skeleton. Both player and rival are newly generated 3D models. Retains the existing arcade combat, input buffering, guard, dodges, stamina and AI. The existing locomotion was replaced with original skeletal clips; no old ninja model is loaded. Elemental abilities, destruction, high-end sculpting and foot IK are not implemented yet.

[Play](https://tyronhuggins32-cmd.github.io/urban-outlaw/) | [Previous build 8.2](https://github.com/tyronhuggins32-cmd/urban-outlaw/tree/archive/ninja-build-8.2)

Controls: WASD / left stick move; right stick or drag camera; J / Square light; K / Triangle heavy; I / L1 kick; L / L2 guard; Q / Circle evade; Space / Cross jump; Shift / R2 sprint. Touch controls can be hidden.

## Development
Serve the root with `python3 -m http.server 8000`. The new model and animation system is in `scripts/elemental-fighter.js`. The browser smoke test checks the new skin, opponent, movement and attack input.

## Archived notes

# Urban Outlaw

**Build 8.2: Reference-based ninja clothing reconstruction.** The older stacked and rounded shirt/shorts geometry has been replaced with one slimmer, anatomy-shaped, 44-bone skinned navy tunic, separate short sleeves, raised open-front collar, and light-gray shorts made from an articulated waist yoke and two knee-length pant legs. Generated cotton-weave textures cover both garments, and the red-and-white Uchiha fan is printed directly on the back fabric instead of projecting as a flat decoration. Two navy bands and a small pouch are attached on the shorts leg. The original outdated dark-gray shorts polygons hidden underneath the new garment have been removed, preventing jagged waist clipping.

The shirt and shorts are **reference-informed procedural 3D meshes**. They now match the design's basic shape, fit and palette more closely, but they are **not a mathematically exact one-to-one reconstruction** of the supplied illustration. The detachable face/hair model, separate forearm bandages, shin wraps and sandals remain intact.

**Combat overhaul inspired by the user's movement reference video:** The second detailed ninja still fights back in a 3D arena. The combat clips are now full-body, timed 30-joint animation curves featuring a fast lead jab, follow-up cross, hook, roundhouse, low sweep, shoulder slip, lateral evade, guard, parry, and hit recovery. Input buffering lets fast successive attacks become combos rather than being discarded. Attacks include real short lunges; dodges shift the player collider laterally; well-timed defense enables counters. Contact is driven by actual attack windows, facing, distance and stamina, not a visual effect alone.

**Controls:** Keyboard WASD movement; **J** quick jab/cross, **K** heavy strike, **I** kick, **L** hold guard, **Q** dodge/slip, Space jump, Shift sprint or R toggle. iPhone has movement joystick and attack/guard/dodge buttons. DualSense uses left stick, Square punch, Triangle heavy, Circle dodge, L1 kick, L2 guard and Cross jump.

The code passes automated checks for skinning, animation quaternion continuity, foot/knee motion, and real AI combat. The new costume is a reference-driven approximation, **not yet a perfect 1:1 scan or professionally hand-sculpted clothing mesh**. Future detail work can refine stitching, material textures and facial proportions without rewriting gameplay.

[Play Urban Outlaw](https://tyronhuggins32-cmd.github.io/urban-outlaw/) | [View character review mode](https://tyronhuggins32-cmd.github.io/urban-outlaw/?review=1)

## Previous character reconstruction history



[Play Urban Outlaw](https://tyronhuggins32-cmd.github.io/urban-outlaw/) | [Inspect the actual character from four directions](https://tyronhuggins32-cmd.github.io/urban-outlaw/?review=1&head=1)

## New hairstyle: a different modeling method

- \`assets/hair-volume-v6.glb\` is the active real detachable 3D asset. It is **not** the previous strand-tube, shell, ribbon-stack or cone generator. The hair is sculpted from overlapping anatomical 3D volumes, fused into a **single continuous watertight hair mesh**, with smoothing and a micro-fiber PBR texture.
- The entire asset has **three mesh groups**: continuous blue-black hair, one indigo headband, and tied-back navy cloth. It has **no duplicate forehead plate** and no extra floating eye meshes. The source character keeps its original metal forehead protector.
- 84k triangles including the hair sculpt and attached cloth, separate from the 44-bone body. \`scripts/install-detachable-hair.js\` mounts it to \`mixamorigHead\` and preserves the existing run, walk, jump and landing controls.
- \`scripts/build-hair-volume-v6.py\` is its reproducible open-source Python generator. \`.github/workflows/build-hair-volume-v6.yml\` regenerates, validates and commits the GLB at no cost.
- The old \`assets/sculpted-hair-v5.glb\` is retained for rollback. Previous model/camera and skin assets are unchanged.
- The generator was rendered from front, three-quarter, side and back before integration to catch vertical crown spikes and incorrect rear sweep.

**Important:** This is a new geometry-first sculpt, not a claim of one-to-one likeness with the approved illustration. The exact fine strand arrangement, forehead drape and high-end facial sculpt in the supplied reference are still beyond this procedural reconstruction. Improvements to visual fidelity should use direct polygon sculpting/multiview reconstruction rather than returning to random tapered tubes.

## How to rebuild

\`\`\`bash
python3 -m pip install numpy scipy scikit-image trimesh Pillow
python3 scripts/build-hair-volume-v6.py assets/hair-volume-v6.glb
\`\`\`

## Input

| Device | Move | Look | Jump | Sprint |
|---|---|---|---|---|
| Keyboard and mouse | WASD/arrows | Drag | Space | Shift |
| iPhone and Android | Virtual joystick | Swipe | JUMP | Hold RUN |
| PS5 DualSense | Left stick / D-pad | Right stick | Cross | R2/R1/L3 |

The TOUCH toggle enables or hides touch controls.

## Reproduction and QA

The free GitHub Action `.github/workflows/build-fluid-rig.yml` builds the 44-bone GLB from the existing repaired model and runs matrix/joint validation. The browser test `.github/workflows/browser-smoke.yml` opens the mobile-sized game and tests the actual loaded skinned GLB, confirms all 44 bones and at least 10 weighted corrective joints, exercises Idle/Walk/Run/Jump/Land state changes, verifies forward/back foot travel and hand clearance, and captures multi-angle comparison screenshots.

To test locally: `python3 -m http.server 8000` from repository root. Three.js loads through a browser CDN. To rebuild manually, install numpy and run `python3 scripts/upgrade_fluid_rig.py assets/reference-rig-separated.glb assets/reference-rig-fluid.glb`.

## Remaining visual work

This is a significant rig and animation upgrade, **not a claim of exact reference likeness**. The face, haircut and anatomy still need sculpt refinement, and procedural walk cycles may show some foot sliding. No full inverse-kinematics foot-planting or motion-captured animation library is included yet.

### Walk overhaul and faster sprint

The walk now uses two-segment leg solving against foot targets, with a 60% support phase, swing-foot lift, heel contact, toe-off and counter-swinging arms. The solver measures the imported rig's leg lengths and resting knee angles. Sprint movement is 95 world units/second (10 times its previous 9.5); walking remains 5.2. The camera follows more tightly during sprinting. Run `node tests/walk-gait.cjs` and, with Three.js 0.166.1 installed, `node tests/walk-rig.cjs` to check the actual skeleton and movement settings.

### Build 3.6: recorded walk

The analytical walk has been replaced with a finished library walking clip retargeted offline onto the character's actual bone axes. The walk now uses the source stride, knee timing, arm swing, heel contact and toe-off. Fit corrections keep hands clear of the shorts and ground the deformed foot surfaces. Walking travel now matches the recorded stride at the character's game scale; sprinting remains 95. The motion source and zero-credit provenance are documented in `assets/animations/README.md`.

Validation includes the actual 44-bone skinned rig, motion-loop continuity, foot spacing, hand clearance and deformed sole contact. Front/side body-rig movement renders are in `docs/walk-review/recorded-walk.gif`.

### Build 4.5: fitted reference hair

The oversized generated hair volume has been replaced with layered geometry extracted and refined from the original character sculpt. It uses the character's actual bind-space coordinates, so the crown, face-framing bangs and tied nape fit the head. Legacy hair surfaces are removed using a source-specific mask while retaining the visible skin, facial triangles, normals, UVs and weights. One hair surface and two forehead-protector material groups form the detachable accessory. `docs/reference-hair-fit/` contains actual assembled-model renders and validation notes. The recorded walking motion and sprint speed of 95 remain active.
