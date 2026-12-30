# Scourge

A solo dungeon crawl played with a deck of cards. Face three cards in every room, wear down your weapons, spend your potions well and get out alive.

Based on **Scoundrel**, a card game by Zach Gage and Kurt Bieg. This is an unofficial digital version.

**Play:** https://scourge.onrender.com

## Controls

| | Touch | PS5 controller | Keyboard |
|---|---|---|---|
| Pick a card | Tap | D-pad or left stick | Arrows |
| Main action | Red button, or tap the card again | Cross | Enter |
| Bare hands | Button | Square | B |
| Avoid room | Button | Triangle | A |
| Undo | Top bar | L1 | U |
| Menu | Top bar | Options | M |

## Files

Everything is in `site/`. There are no libraries and no build step: open it through any web server.

- `game.js` rules, saving, input and layout
- `bus.js` events between the rules and the visuals
- `art.js` the cards: names, pictures, text
- `battle.js`, `battle.css` the battle scene, every attack, and the painted look
- `puppet.js` bends the fighters every frame (WebGL), with springs for movement; `rogue-data.js` says where each frame of the rogue is
- `img/` paintings; `rogue*.webp` are the rogue's animation frames (Higgsfield video from the painted key poses in `tools/`, packed by `tools/rogue-pack.py`) (made with ElevenLabs image generation, then cut out)
- `motion.js`, `motion.css` dealing, shuffling, equipping and drinking
- `audio.js`, `audio-data.js`, `audio/` music and sound effects (made with ElevenLabs)
- `ui.js`, `ui.css` health die, buttons, menus and end screens
- `sw.js`, `manifest.webmanifest` offline play and Home Screen install
