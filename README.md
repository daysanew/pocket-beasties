# Pocket Beasties

A pocket pet for kids. Hatch an egg, look after what comes out, and see what it grows into. No reading needed, no ads, nothing to install.

## Growing up

| Stage | How long | Notes |
| --- | --- | --- |
| Egg | 2 minutes | Tapping and rubbing hatches it sooner |
| Baby | 30 minutes | Playing with it makes it grow sooner |
| Kid | about a day | Picks a sword, a wand or a blaster, and can battle from here on |
| Teen | 3 days | |
| Grown-up | as long as you like | After 3 days it can fly off to the stars and leave an egg that keeps a fifth of its strength |

There are 26 beasties. What yours becomes depends on its egg, its meals, its training, how well it is looked after, and its battles. Three are secret. The album gives picture clues. The exact rules are in `nextForm` in `js/rules.js`.

Time passes while the game is closed, but nights and long times away hardly count, so school and sleep do no harm. A forgotten beastie gets hungry, messy and grumpy. It never dies, and a few minutes of care puts it right.

## Looking after it

Everything is done by touching: drag food to its mouth, scrub it with the sponge, throw its toy, flick the poop away, stroke it to sleep, tickle it. The buttons bounce when it wants something, and a voice says what.

Training is three small games: smash the boulder (power), jump the hurdles (speed) and pop the space rocks (toughness). The first ten goes each day count most; the stars on the training screen show how many are left.

## Battles

| Class | How it attacks | Strong against |
| --- | --- | --- |
| Warrior | Swipe the way the arrow points | Trooper |
| Wizard | Trace the magic shape | Warrior |
| Trooper | Tap the targets | Wizard |

When the other side attacks, tap to block as the ring closes. Good moves fill the yellow bar for a super move (or, on medium and hard, a heal instead).

There are five places with five battles each, then an endless tower. Losing just means a snack and a little more strength, and the next try is slightly easier.

**Battling each other:** pick another player to battle on the same screen, or show a code that another phone's camera can scan. The code holds only the beastie: its kind, class, strength and name. Friendly battles are pulled closer to even, so a small beastie has a chance against a big one.

## For grown-ups

- The gear button has sound, voice, three difficulty levels, shells, rooms, toys, renaming and switching player. There is room for six players.
- The trash can on the player screen starts a player over. It asks a times-table question first, and the orange arrow on the empty card undoes it.
- Beasties are saved in the browser on that phone or tablet only. Clearing the browser's data for this site erases them.
- The button with four colored tiles goes back to the page with all the games.

## Working on it

Plain JavaScript with no build step. All art is drawn in code and all sound is made on the spot. To run it locally:

```
python -m http.server 8461
```

| Command | What it does |
| --- | --- |
| `npm test` | Checks the rules |
| `node test/bots.js` | Robot players fight every battle at each skill and difficulty |
| `node tools/sheet.js out.png gear` | Draws every beastie (`plain`, `gear`, `boss` or `mood`) |
| `node tools/shots.js out.png fight wide` | Draws the screens (`home`, `fight`, `games` or `menus`, add `wide` for sideways) |
| `node tools/places.js out.png` | Draws the places, shells and icons |

When any file changes, bump the number in `sw.js`. New files must be added to its list.
