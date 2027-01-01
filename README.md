# LIUU JOO

Play: https://iliahashamen.github.io/LIUJOOGAME/

A cozy fashion tycoon for the browser. Start with a cardboard sign and a box of odd socks, and climb through 20 places to the House of LIUU JOO. Works on computers, iPhones, iPads and Android phones, upright or sideways.

## How to play

- **Serve** customers for cash, and keep tapping for a combo. Put the cash into your departments. Every department doubles at levels 10, 25, 50 and so on.
- Each place has **four goals**. Finish them to move up. Your team, perks, lookbook, gifts and stars come along, and you choose a new gift in every place.
- **Deliveries** bring three designs. Keep one for your lookbook, and it lifts its department forever.
- **The cat is your model.** When it shows a camera, tap it and pick an outfit. A trending look pays double and makes the shop popular.
- **Influencers** drop by. Choose what they film: everything sells better, and that department earns three times as much.
- **Popularity** raises all income and brings customers faster. It fades, so keep people talking.
- From level 4, put on **fashion shows**. Watch for rush hours, VIPs, gift balloons and the sock thief.
- Spend stars on **perks**, and cash on your **team**. Both last.
- After level 20 a **world tour** starts, and everything earns more.
- The game saves itself and earns a little while you are away. Settings has sound, brightness and a save backup.

On a computer, the space bar serves and the number keys buy.

## For developers

Plain HTML, CSS and JavaScript with no build step. Open the folder with any static server.

- `levels.js` holds the content, `logic.js` the rules, `game.js` the engine, `crew.js` the characters, `ui.js` the interface, and `scenes.js` the places.
- `npm test` checks the rules and `npm run test:e2e` plays the game in a browser.
- `node tools/balance.js` plays all 20 levels with a simulated player and tunes how long each one lasts. `node tools/build-pack.js` rebuilds the picture pack.

Credits and licenses: see `LICENSES`.
