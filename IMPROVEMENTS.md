# RIMLIGHT — Gameplay Feel, AI, Visuals & Bugfix Summary

## Baseline

Running `node test.js` against the initial build passed its minimal smoke test:

```text
RIMLIGHT smoke test: ALL PASS (menus, tip-off, shot, pass, dunk, gym, afterhours, box score)
```

Despite passing the smoke test, auditing [index.html](index.html) revealed major gameplay-feel defects, broken/unimplemented controls, buggy AI, visual readability issues, and menu/state bugs.

---

## What Was Wrong

### Broken Controls, Bugs & Dead Code
- **AI teammates hijacked the user's ball:** In `update()`, off-ball Team A logic ran `if (p.team==='A' && Math.random()<0.004) doPass(h, p, false)` even when `h === user`, randomly yanking the ball out of the player's hands mid-dribble or mid-shot.
- **Defenders guarded from behind the ball-handler:** Both teams positioned defenders at `target.x + (p.team==='A' ? 14 : -14)`, placing them *behind* the offensive player instead of between the player and the hoop they defended.
- **Mouse click without ball (Block / Rebound Contest) was unimplemented:** `startShot()` returned immediately if `h !== user`, leaving block/rebound jumping completely absent.
- **`Q` (Shield / Post-up / Defensive Stance) was dead code:** Literally an empty `if (keys['q']) { /* ... */ }` block.
- **Dribble trick (`Space` with ball) stunned the user:** Pressing `Space` set `user.stun = 2` with no burst/crossover movement.
- **Passing (`F`) was random:** Drew `F` over both teammates and passed to a random one with no targeting and no way to call for a pass when off-ball.
- **Dunking didn't move the player:** `doDunk()` launched the ball from up to 95px away while the player stood motionless on the floor.
- **3-point line didn't match scoring distance:** The painted 3pt arcs were centered off the hoop (`COURT.x + 150`, radius `86`, floating without corner lines) while `isThree()` checked `dist > 205` from the hoop.
- **Pick-Up crew cards erased their own text:** `pickup` called `drawButtons()` twice, painting opaque button fills over the player lists and including 10 dummy 1px buttons.
- **Menu/state bugs:**
  - Opening `SETTINGS` from `PAUSE` returned to the main menu on `← BACK`, losing the match.
  - The `MOVES` button in Pause did nothing and overflowed its button box with a 150-character description string.
  - Clicking `PLAY ON` or `TIP OFF` leaked the same `mousedown`/`mouseup` into `startShot()`/`releaseShot()`.
  - `startGame(aCrew, bCrew)` never synced crew indices used by the HUD/renderer; `selCrew === oppCrew` could occur in Pick-Up and Afterhours.
  - `AFTERHOURS` capped `afterLevel` at `9`, making `10/10 cleared` unreachable, and had no campaign screen.
  - `PICK-UP` HUD displayed `OPEN RUN` instead of Pick-Up.
  - Audio: `musicTick()` only ran if `AC` was initialized by a court sound (so Music failed when Court Sounds = 0), and dribbling triggered `sBounce()` randomly on 30% of movement frames (~18 beeps/sec).
  - Frame rate was un-normalized (`update()` ran once per `requestAnimationFrame`), running 2x+ too fast on 120Hz/144Hz displays.

### Gameplay Feel & Visual Readability
- **Sluggish movement:** Slow base speeds (`2.1 + SPD/60`), no velocity/acceleration curve, no jump physics, no stamina feedback, and instant teleporting rebounds/inbounds.
- **Unreadable shooting:** No jump animation while charging, no sweet-spot indicator on the release ring, no timing/contest callouts, pump fakes didn't fool defenders, and holding too long stuck indefinitely.
- **Passive/clumping AI:** Defenders clumped onto the nearest opponent, ignored shots/rebounds, and ball-carriers stalled for 70–150 frames per action.
- **Muddy night court visuals:** Overhead floodlight gradients were hard-clipped at `y = 300`, hoops were tiny dark sticks with thin orange rings, the ball had no ground shadow or trail, players had no height scaling or distinct silhouettes, and tip-off didn't animate ball height.

---

## What Changed

### Movement, Controls & Core Mechanics ([index.html](index.html))
- **Fixed-timestep 60Hz loop** (`accum` in `loop()`) for consistent speed on 60Hz/120Hz/144Hz displays.
- **Snappy velocity-based movement** with faster athletic speeds (`3.0 + SPD/42`), crisp acceleration/stop curves, `Shift` sprint + stamina bar, facing direction, soft body separation, and footwork dust particles.
- **Full control fidelity matching `README.md`:**
  - **Hold Click (with ball):** Jump shot with rising jump animation (`z`), visible **green sweet-spot release meter**, auto-release cap, contest calculation, and floating timing/coverage feedback (`GREEN!`, `GOOD`, `EARLY/LATE`, `OPEN/CONTESTED`).
  - **Quick Tap Click:** Pump fake that makes nearby defenders bite and jump (`fakeBite`), opening shot/drive lanes.
  - **`Shift + Click` near rim:** True airborne dunk animation flying to the hoop with rim shake, sparks, slam audio, and landing.
  - **Click without ball:** Jump to **block shots** (`REJECTED!`, `BLK++`, swat sparks, loose ball) or **snatch rebounds** out of the air (`BOARD!`, `REB++`).
  - **`F` / `E` Passing:** Dynamic cursor/direction pass targeting with clear `[F]` / `[E]` badges and aim line; pressing `F` off-ball calls for an immediate pass from AI teammates.
  - **`Q` Stance:** Ball-shield + strength-based post-up backdown with ball; defensive stance (+steal/block/contest) off-ball with visual stance arc.
  - **`Space`:** Signature dribble trick burst with ankle-breaker stun (`DRB` vs `DEF`) when holding the ball; active steal lunge (`DEF` vs `DRB`, resisted by `Q` shield) off-ball.
  - **`V` / `X` Specials:** Three distinct specials (`Rail Runner`, `Bridge Burner`, `Third Rail Thunder`) with unique visual/gameplay effects and meter charging tied to plays.
- **Aligned 3-point geometry:** Centered 3-point arcs + corner lines at `THREE_R = 186` matching `isThree()` exactly, plus a green ground-ring glow when behind the arc.
- **Physical rebounds & smooth transitions:** Missed shots bounce off the rim as a live `looseBall` that players crash for; made shots run a brisk 0.4s net-ripple transition into possession (always giving Team A possession to `user`).

### Purposeful AI & Game Pace
- **Role-aware offensive spacing:** Guards/wings space to 3pt corners/wings, bigs roll to the dunker spot; teammates cut and catch-and-shoot on user passes for rewarding assists.
- **Decisive ball-carrier AI:** Snipers hunt the 3pt arc, slashers/bigs drive and dunk, AI uses crossovers to beat tight defense, and an internal possession/pass tempo prevents infinite hot-potato stalling so games reach 11 briskly (~30–65s).
- **Real man-to-man + help defense:** Defenders stay between their assigned man and the basket they defend, bigs rotate for rim help, defenders jump to contest shots and crash the glass on misses.
- **Open Gym:** Starts immediately with the ball in the user's hands against light practice defense.

### Night Court Visuals, Audio & Menus
- **Night court readability:** Full-court sodium-vapor floodlight pools (no `y=300` clip), layered city skyline, steel bridge with a passing illuminated night train, reacting crowd lights, glass backboards with glowing rimlight halos, animated rippling nets, rotating basketball with ground shadow and flight trails, and height-scaled athletic player silhouettes with clear Team A (orange-gold) vs Team B (electric cyan) foot markers.
- **Audio:** Independent `AudioContext` unlock so Music works even when Court Sounds = 0; stride-synced dribble bounces, noise-filtered net swish, rim clank, dunk boom, block slap, steal zip, and a subtle midnight bass/hat groove.
- **Menu & campaign fixes:** Clean single-pass Pick-Up crew cards, dedicated 10-block Afterhours campaign screen with proper `0/10` → `10/10` progression, working Pause → Moves overlay, Pause → Settings returning cleanly to Pause, click-leak guard on UI transitions, and live player previews in the Locker.

---

## Test Results

Extended [test.js](test.js) to cover all menus/overlays, Pause→Settings/Moves navigation, movement responsiveness, `Q` stance, `Space` trick (no self-stun), AI non-hijack regression, 3pt line alignment, pump fake defender bite, pass + off-ball call-for-pass, dunk rim travel, off-ball block/rebound contest jump, specials cycling/firing, Open Gym immediate start, Afterhours `10/10` completion, and full-game simulation to 11.

Verified across 10 consecutive runs (`node test.js`):

```text
RIMLIGHT test suite: ALL PASS (menus, settings, tip-off, movement, fake, shot, pass, dunk, contest, specials, gym, afterhours 10/10, box score, full game to 11 in 32.0s)
```
