# RIMLIGHT

3-on-3 playground streetball at night, on an outdoor court under a railway
bridge — *The Underline, home of Third Rail, 1:10 AM, Gantry Street.*

**Play it:** https://sounny.github.io/rimlight/

## About this build

This is an **original rebuild / clone inspired by the Claude artifact
"RIMLIGHT"** (claude.ai/artifact/2thuyLYPwWowLF42xUBX9o). The original's
source code was not exportable and could not be accessed, so nothing here is
copied code or assets — the game was rewritten from scratch in plain
HTML/CSS/JavaScript (Canvas 2D), from a description of how the original
plays. All roster names, stats, traits and tricks beyond the handful named
in that description were invented for this build in the same style.

No build step. Just open `index.html`, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What's in it

- **Title + main menu** — PICK-UP, AFTERHOURS, ONLINE, OPEN GYM, LOCKER, SETTINGS
- **PICK-UP** — pick your crew and your opponent, tip-off, 3v3 vs AI,
  first to 11, 2s and 3s
- **AFTERHOURS** — campaign: ten blocks went dark, take them back.
  Ten crews in a row, each one harder (progress saved in your browser)
- **ONLINE** — shown honestly as disabled: "no courts open"
- **OPEN GYM** — shoot-around / practice with no score pressure
- **LOCKER** — roster browser: 30 named players, 10 crews of 3, with
  position, height, ten 1–99 stats, a trait and a signature trick each
- **SETTINGS** — music/court sound volume, camera shake, release ring,
  names overhead, hints, trash-talk amount — all functional, all saved

## Controls

| Input | Action |
|---|---|
| WASD | Move |
| Hold left mouse, release at top of jump | Shoot (release ring shows timing) |
| Quick tap mouse | Pump fake |
| Shift + mouse, running at the rim | Dunk |
| F | Pass (prompt letter shows over teammates) |
| E | Lob pass |
| Q | Shield / post up, defensive stance |
| Space | Dribble trick (with ball) / steal (without ball) |
| Mouse click without ball | Block / rebound contest |
| V | Special, when the meter is full |
| X | Switch special |
| J | Tip-off jump / skip |
| Esc | Pause (Play On, Box Score, Moves, Settings) |

Box score tracks PTS, FG, DEEP, DUNK, AST, REB, STL, BLK and STYLE for
every player.

On a portrait phone screen the game asks you to turn the phone —
courts are wide.

## Test

```sh
node test.js
```

Runs the game's own script under a small DOM/canvas stub and exercises the
core loop: every menu screen, tip-off, a shot, a pass, a dunk, Open Gym,
Afterhours, and the box score.
