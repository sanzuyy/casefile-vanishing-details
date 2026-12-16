# Casefile: Vanishing Details

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sanzuyy/casefile-vanishing-details/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sanzuyy/casefile-vanishing-details/reward.svg)

A spot-the-difference investigation for the
[make.fun spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Six photographs were doctored before they reached your desk. Pin Exhibit A
(the original print) beside Exhibit B (the doctored twin) on the corkboard
and circle every planted change before the clock runs out: a missing cat, a
repainted lighthouse stripe, a door sign that lies, a star erased from a
constellation.

## The cases

1. **The Rainy Bookshop** — five changes under the rain
2. **The Night Train** — a platform that disagrees with itself
3. **The Bakery at Dawn** — warm light, cold tampering
4. **The Lighthouse Cove** — the keeper swears nothing changed
5. **The Observatory Hill** — someone edited the heavens
6. **The Carnival Midway** — closing night, quiet little lies

Every scene is painted procedurally on canvas and gently animated — rain,
steam, a rotating lighthouse beam, a turning ferris wheel — identically on
both prints, so motion itself is never a clue.

## How to play

- **Mouse:** hover to raise the brass magnifier, click either print to circle
  a change. Found clues get a gold ring and a wax-seal check on both prints.
- **Keyboard:** arrow keys move the lens, Tab switches prints, Enter accuses,
  H asks for a hint, P pauses, M toggles sound.
- Wrong accusations cost a credibility seal and 8 seconds. Three lost seals
  (or an empty clock) and the case goes cold.
- Streaks of sharp-eyed finds pay bonus points; leftover time converts to
  score when a case closes, and each closed case pins a fresh hint to the
  board.
- All sound is synthesized with WebAudio: rain on glass, a music-box waltz,
  camera shutters for every clue pinned.

## Run it

Static files, no build step, no network. Serve the `game/` folder with any
static server, or from the repository root:

    node serve.ts

then open http://localhost:8080 in a desktop browser.

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes the dossier with the vendored
make.fun library in `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
