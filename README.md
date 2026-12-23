# ASCEND • Game Hub

Open **ASCEND.html** in a current browser. The standalone file includes the font, artwork, React, Tailwind styles and Three.js. Play Ascend.html is an identical local copy for existing players. The 3D missions use desktop mouse and keyboard with WebGL 2.

## Develop

Use Node 22.12+ and run npm ci followed by npm run dev. Use npm run build then node standalone.js to rebuild both offline files.

## Navigation

Choose either mission collection or launch Crew Match directly. The header sound setting is shared by all games. Esc pauses a mission, B returns to its category, H returns to the hub, V toggles sound, R retries and M expands the map except in the labyrinth. Use WASD or the arrow keys, Shift, Space and E or click to move, sprint, jump and interact. Hold the right mouse button to look when pointer lock is unavailable.

## Crew Match

Exclude All flips every card without changing the secret, question count or answer log. Click individual cards to restore candidates or use Restore All while the board is empty. Restore at least one candidate before asking or guessing. Bulk changes are disabled during final guesses.

Ask up to twelve questions about the secret portrait, including the Milestones category. Each answer describes the hidden portrait. Click to flip an eliminated card, or click it again to restore it. Hover or focus to inspect clues. Make Final Guess lets you choose a portrait directly. With one card left, confirm its name. The question controls lock after the twelfth answer. Play Again starts fresh and Next Player passes the game to another player.

## Spacecraft Emergency

Choose any of four independent spacecraft missions. Oxygen has 2:00, Hardware 2:30, Optical Sensor Alignment 1:30 and Space Pursuit 0:40. B returns to mission selection. Retry restarts only the selected mission. Approach doors to open them.

1. Feed both oxygen outlets via REG without leaks. Step back to see the whole board.
2. Recover all four components in any order. Use J for the scrubber, K for the gyroscope, L for the regulator and N for the transponder. Use the same letter at its marked rack. Amber slots are carried and green slots are installed.
3. Redirect the laser through three mirrors. Aim at each mirror and press E to rotate or Q to cycle its tilt to zero.
4. Board the pilot seat. Steer with WASD, boost with Shift and roll with Q/F. Reach the gate without losing the hull.

## Planetary Exploration and Adventure

1. Follow the rover rings. Hold Space for low gear, steer with A/D and exit with E.
2. Activate the amber, violet and cyan seals in order using the signal distance and floor markings.
3. Sprint-jump onto each slab, take its cube with E and place it on the gold pad. Steady the slab until the barrier rises.
4. Tap A/D to switch lanes. Sprint with Shift + W and avoid the one or two lanes marked red before impact. Reach extraction 87 metres away.

Each planetary game has its own three-minute run and retry. Results display elapsed play time and remaining hull, using chassis or suit integrity on the surface. The hub source lives in src/ui/Hub.jsx and the portrait data in src/ui/Roster.jsx. See public/scientists and public/assets/hub for local images and src/ui/credits.json for authors and sources. Space Grotesk is distributed under the SIL Open Font License.
