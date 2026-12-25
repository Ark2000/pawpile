# Pawpile · 猫猫叠叠

[Play in the browser](https://ark2000.github.io/pawpile/)

![A plush cat pops out of a pile of felt tiles](docs/cover.webp)

Felt tiles are piled up in seven landscapes, with cats asleep below them. Tap two matching tiles to collect them. A tile is free when nothing lies on top of it and its left or right side is open. Take every tile off a cat and it wakes up. Each pair also grows a plant in the garden.

There is no way to lose: no clock, no lives and no score. When no pair is left, a cat rolls over in its sleep and the remaining tiles are dealt again. Undo, hint and shuffle are always free. An assist in the settings dims the tiles that cannot be taken yet. It is off by default, because finding them is the game. Progress stays in the current browser.

## Levels

Seventy piles: ten in each of the seven landscapes, from the daisy meadow to the moonlit bay. All of them can be picked from the start. They have 5 to 8 columns, so the first ones have large tiles. A level (`levels.js`) lists its blocks of tiles and where the cats sleep. Every place brings pictures of its own (`faces.js`).

The piles after the meadow are drawn by hand as flat shapes in `shapes.js`. `node design.js` stacks them: it tries hundreds of ways, plays each with the real rules, and keeps the one in which the cats wake up evenly. The result is `piles.json`. A new design changes piles that players may have saved half finished.

`pile.js` holds the rules. To deal, it first clears the pile with blank tiles, and then gives every pair it took the same picture. So each deal can be cleared. The way through visits one cat after the other.

What makes a pile hard is how few pairs lie open at a time. Most pictures appear on just two tiles, and every pair needs a tile that the one before has set free. `lay` deals many times and takes the deal closest to the goal in `ramp.js`: about three open pairs in the meadow, and close to two in the end.

## Build

Pictures, music and the code behind them come from [Pawkit](https://github.com/Ark2000/pawkit), which must lie next to this folder.

```sh
git clone --filter=blob:none --sparse https://github.com/Ark2000/pawkit ../pawkit
git -C ../pawkit sparse-checkout set kit docs
npm ci && npm run build                      # docs/play.js
python ../pawkit/serve.py                    # http://127.0.0.1:8123/pawpile/
```

GitHub Pages serves `docs/`. Bump the `?v=` numbers in `docs/index.html` when the bundle or the style sheet changes.

## Tests

`npm test` plays every level many times without a browser. `play.test.py` plays through taps in a real one:

```sh
python play.test.py first    # a new player and the whole first level
python play.test.py long     # two of the biggest levels at random
python play.test.py travel   # from one place to the next, and the last level
python play.test.py tools    # undo, hint, shuffle, reload, languages, keyboard
python play.test.py speed    # frame times on a slowed down processor
python play.test.py sizes    # every level in nine window sizes, or PLACE=5 to 11 for one place
```

A second argument plays another address, such as the live game. `ENGINE=webkit` and `ENGINE=firefox` switch the browser.
