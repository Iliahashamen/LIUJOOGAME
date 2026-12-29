import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");

describe("start screen and new game", () => {
  it("shows Continue and New Game when a save exists, or Play when it does not", () => {
    const html = read("index.html");
    const game = read("game.js");
    expect(html).toContain('id="continueBtn"');
    expect(html).toContain(">Continue</button>");
    expect(html).toContain('id="newGameBtn"');
    expect(html).toContain(">New Game</button>");
    expect(html).toContain('id="playBtn"');
    expect(html).toContain(">Play</button>");
    expect(html).toMatch(/aria-label="LIUU JOO"/);
    expect(game).toMatch(/\$\("continueBtn"\)\.hidden = !hasSave/);
    expect(game).toMatch(/\$\("newGameBtn"\)\.hidden = !hasSave/);
    expect(game).toMatch(/\$\("playBtn"\)\.hidden = hasSave/);
    expect(game).toMatch(/showTitle\(\)/);
    expect(game).toMatch(/chooseTitle\(\)/);
  });

  it("asks before wiping the store, then starts fresh from level 1 with the boost choice", () => {
    const html = read("index.html");
    const game = read("game.js");
    const ui = read("ui.js");
    expect(html).toContain("Start over? Your current store will be lost.");
    expect(ui).toMatch(/confirmNewGame/);
    expect(ui).toMatch(/newGameSettingsBtn/);
    expect(game).toMatch(/wipeSave\(\)/);
    expect(game).toMatch(/state = L\.fresh\(\)/);
    expect(game).toMatch(/pendingBoost/);
    expect(game).toMatch(/async newGame\(\)/);
    expect(game).toMatch(/if \(!entered\) return/);
  });

  it("keeps the admin Reset save action", () => {
    const kit = read("shelf-n4.js");
    const game = read("game.js");
    expect(kit).toMatch(/\["Reset save", \(\) => api\.reset\(\)\]/);
    expect(game).toMatch(/async function reset\(\)/);
    expect(game).toMatch(/getState: \(\) => state, save, ui: refresh, sfx: window\.LIUU\.sfx, jump, reset, forget/);
  });

  it("keeps the public README as a player link only", () => {
    const readme = read("README.md");
    expect(readme).toMatch(/Play: https:\/\/iliahashamen\.github\.io\/LIUJOOGAME\//);
    expect(readme).not.toMatch(/shelf-n4|admin=|token/i);
  });
});
