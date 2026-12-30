<div align="center">

<a href="https://mayday-gaming.github.io/tombola-game/"><img src="docs/cover.jpg" alt="Three tombola cards and the full cartellone, with the caller and the gulf of Naples" width="860"></a>

# Tombola napoletana

**The Neapolitan Christmas bingo, against computer players, with all ninety figures of the smorfia painted one by one.**

[![Play in your browser](https://img.shields.io/badge/▶_play-in_your_browser-c0392b?style=for-the-badge)](https://mayday-gaming.github.io/tombola-game/)

![version: 1.0.0](https://img.shields.io/badge/version-1.0.0-3f8f88) ![platform: phone + desktop](https://img.shields.io/badge/platform-phone_+_desktop-555) ![language: Italian](https://img.shields.io/badge/language-Italian-555)

</div>

Tombola is what Neapolitan families play at Christmas: numbers drawn from a basket, cards marked with beans, and every number with its own meaning in the *smorfia*, the old book of dreams.

This version plays in the browser against computer opponents. A real caller's voice, with Neapolitan pronunciation, calls every number and every prize.

## Features

- From 1 to 60 cards, or the *cartellone*: whoever holds it is the bank and has no cards
- Prizes: ambo, terno, quaterna, cinquina, tombola and, if you like, tombolino
- Numbers marked automatically or by hand; by hand, if you miss one, you lose the prize
- The ninety figures of the smorfia, painted, with their names and jokes
- A recorded caller's voice for every number and prize, a tarantella and sound effects
- Layouts for phones, tablets, landscape and desktop, plus keyboard controls
- The game saves itself in the browser and resumes where you left it

## Run it locally

The game lives in `docs/`, which is what GitHub Pages publishes. There is no build.

```bash
npm start   # http://localhost:8080
npm test    # the rules
npm run art # redraw the figures: needs Playwright, plus Python with opencv and numpy
```

## Built with

- Plain HTML, CSS and JavaScript in `docs/`
- Illustrations drawn as SVG and painted with OpenCV (`tools/art/`)
- Caller voice recorded with [Piper](https://github.com/OHF-Voice/piper1-gpl) (`tools/voice/`)

## Project layout

| Path | Contents |
| --- | --- |
| `docs/` | The game, published on GitHub Pages |
| `docs/rules.js` | Rules and cards, with no access to the page |
| `docs/smorfia.js` | Names and jokes for the 90 numbers |
| `docs/voce/` | The caller's recorded voice, one file per number and per prize |
| `tools/art/` | Sources of the illustrations (SVG and painterly rendering) |
| `tools/voice/` | Neapolitan pronunciation of the 90 names (IPA) and the script that records the voice |
| `test/` | Rule tests |

## Changelog and authors

- What changed in each version: [CHANGELOG.md](CHANGELOG.md)
- Who made what, and the work by others it uses: [AUTHORS.md](AUTHORS.md)

---

<div align="center">

<sub>Part of <a href="https://mayday-gaming.github.io/"><b>Mayday Gaming</b></a>, hand-made games that run in the browser · made by <a href="https://github.com/its-me-mayday">Luca Maggio</a></sub>

</div>
