# LIUU JOO

Play: https://iliahashamen.github.io/LIUJOOGAME/

A cozy fashion tycoon for the browser. Start with a cardboard sign and a box of odd socks, and climb through 20 places to the House of LIUU JOO. Works on computers, iPhones, iPads and Android phones, upright or sideways.

## How to play

- People walk in, take what they want from a **rack** and queue at the till. Tap **Serve** and they pay. All money in the game comes from sales.
- Racks get emptier with every sale. **Order new boxes** before they run out, because a customer who finds nothing, or waits too long, leaves and your popularity drops.
- Spend the profit on **new racks**, **better designs** that sell for more, and **bigger racks** that hold more. Designs are yours forever.
- **Cat photo:** dress the cat in something you sell, and more people come in asking for it. Fill that rack first.
- **Influencers** post about one piece you give them, which brings an even bigger crowd. From level 4 you can also hold **fashion shows**.
- A mouse sometimes goes for your fullest rack. Tap it before it gets away.
- Hire a **team**: a cashier works the till, a stock clerk orders boxes, and more. They move with you.
- Finish three goals and pay for the next place to **move up**. You choose a gift in every place and keep it.
- With a cashier the shop keeps selling while you are away. The game saves itself, and Settings has a backup.

On a computer, the space bar serves and the number keys refill racks.

## For developers

Plain HTML, CSS and JavaScript with no build step. Open the folder with any static server.

- `levels.js` holds the content, `logic.js` the rules, `game.js` the engine, `crew.js` the characters, `ui.js` the interface, `scenes.js` the places, `furniture.js` the racks and signs, and `pixel.js` the 16-bit drawing kit.
- `npm test` checks the rules and `npm run test:e2e` plays the game in a browser.
- `node tools/balance.js` plays all 20 levels with a simulated player and tunes how long each one lasts. `node tools/bake.js` turns the source pictures in `tools/art` into the pixel art the game ships.

Credits and licenses: see `LICENSES`.
