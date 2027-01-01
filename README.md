# Sifu Kombat

[Play Sifu Kombat](https://nortonmd.github.io/SifuCombat/) in a desktop browser with a keyboard.

To play offline, download the repository as a ZIP, extract the entire folder, and open `index.html`. Keep the game files, fonts, and artwork together.

## Set up a match

1. Pick a portrait under **Your fighter**.
2. Choose **Opponent** to pick another portrait, or use **Random CPU** to draw an opponent.
3. For armed combat, turn on **Weapons**. Pick a weapon or select **Random weapon**. The computer draws its own weapon. Random choices for weapons are made when a match starts and last through all its rounds.
4. Choose Easy, Normal, or Hard and press **Fight**.

Montgomery and Bullock can choose the **Police Nightstick**. Armstrong can choose **Drumsticks** or **Electric Guitar**. These extra weapons also appear in the random draw for the matching Player 1 fighter. The CPU draws from the 12 standard weapons.

## Controls

| Key | Action |
| --- | --- |
| Left / Right | Move |
| Up | Jump |
| Down | Crouch |
| Space | Punch or strike with your weapon |
| Shift + Space | Kick |
| Shift twice quickly | Block. Hold the second press to keep blocking. |
| S twice | Reverse sweep. Strike low to catch a crouching opponent. |
| R twice | Roundhouse kick. Aim high for extra damage. |
| F twice | Fireball. Launch a projectile toward the opponent. |
| J twice | Forward flip. Close the distance or vault over a nearby opponent. |
| B twice | Triple barrel roll. Roll toward the opponent and hit once per rotation for up to three hits. |
| M twice | Flame breath. Breathe fire at medium range for up to three hits. |
| L twice | Eye lasers. Fire twin beams across the arena for one hit. |
| Esc | Pause or resume |

Tap Space for each strike. Crouch under high attacks, including flame breath and eye lasers, or jump over kicks. A successful block prevents damage and pushes the fighters apart.

For a special move, tap the same letter twice within 300 milliseconds while on the ground. These moves work with or without weapons. Your fighter puts their weapon away for the move and draws it again afterward.

## Scoring

The first fighter to win two rounds wins the match. Win a round by knockout or by having more health after 60 seconds. A draw awards neither fighter a point. After a match, choose **Rematch** or **Fighter select**.

## Files

- `index.html` and `style.css` define the menus, match display, and controls.
- `game.js` handles the computer opponent, input, scoring, sound effects, and game loop.
- `fighters.js` contains the roster, weapon definitions, and animated poses.
- `characters`, `weapons`, and `backgrounds` hold the artwork.
- `fonts` includes the typefaces and their license files.
