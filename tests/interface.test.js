import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");

describe("interface kit", () => {
  it("keeps the ids the rest of the game and the tests already use", () => {
    const html = read("index.html");
    for (const id of [
      "boot", "hud", "purse", "moneyVal", "incomeVal", "starsVal", "upgradeBtn", "albumBtn", "settingsBtn",
      "brandBtn", "stageNum", "stageName", "goalChip", "nextGoal", "dock", "tapSell", "choiceBadge", "pickLabel",
      "sellBtn", "storeWorth", "choiceModal", "upgradeModal", "settingsModal", "albumModal", "welcomeModal",
      "postModal", "sellModal", "celeModal", "saleList", "sellWhole", "toast", "tut", "slotRow",
      "titleActions", "continueBtn", "newGameBtn", "playBtn", "newGameSettingsBtn", "newGameModal", "newGameAsk",
    ]) expect(html).toContain(`id="${id}"`);
  });

  it("ships a Latin display font under the size cap and lists it", () => {
    expect(statSync(new URL("../fonts/fredoka-latin.woff2", import.meta.url)).size).toBeLessThanOrEqual(15 * 1024);
    expect(read("LICENSES")).toMatch(/Fredoka/);
    expect(read("LICENSES")).toMatch(/SIL Open Font License/);
    expect(read("fonts/OFL.txt")).toMatch(/SIL OPEN FONT LICENSE/i);
  });

  it("generates every named sound in code", () => {
    const audio = read("audio.js");
    for (const name of ["click", "pop", "coin", "buy", "swap", "sale", "ring", "full", "camera", "level", "ding", "viral", "deny"]) {
      expect(audio).toMatch(new RegExp(name + "\\s*[:(]"));
    }
    expect(audio).toMatch(/AudioContext/);
    expect(audio).not.toMatch(/\.mp3|\.ogg|\.wav/);
  });

  it("builds jump buttons from the registered level list", () => {
    const kit = read("shelf-n4.js");
    expect(kit).toMatch(/Jump level " \+ level\.id/);
    expect(kit).toMatch(/LIUULogic && window\.LIUULogic\.STAGES/);
    expect(kit).toMatch(/LIUULevels && window\.LIUULevels\.LEVELS/);
  });

  it("keeps marketplace cards as text and exposes room insets", () => {
    const ui = read("ui.js");
    expect(ui).toMatch(/function insets\(/);
    expect(ui).toMatch(/market-card/);
    expect(ui).not.toMatch(/marketCard[\s\S]{0,400}createElement\("img"/);
    expect(ui).not.toMatch(/Best deal/);
    expect(read("game.css")).not.toMatch(/\.best/);
    expect(read("index.html")).toMatch(/id="u-social"/);
    expect(read("actors.js")).toMatch(/Tappable for the whole visit walk/);
    expect(read("game.css")).toMatch(/#infHit \{ z-index: 11; \}/);
    expect(read("game.css")).toMatch(/\.btn\.sm \{ min-height: 44px/);
    expect(read("game.css")).toMatch(/min-height: 48px/);
  });
});
