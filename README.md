# LIUU JOO

**Play:** https://iliahashamen.github.io/LIUJOOGAME/

A cozy browser clothing-store tycoon. Start in a broken bedroom and grow a LIUU JOO empire, stage by stage.

## How to play

- Passive income ticks on its own. Manual sale is optional.
- Drag or swipe to look around the room. Scroll or pinch to zoom.
- At the start of every stage, a center popup offers two boosts. Stage 1 is **$100 from Mom** or **2 shirts from Dad**. Later stages offer themed pairs such as cash vs a discount or a shout-out vs a window display.
- After that, a choice popup appears in the center with two clothing items. Each costs money and has a different boost: income/sec, category multiplier, more customers, higher prices, set bonus, or offline earnings.
- Bought items drop into category spots in the room: shirts in the closet, socks in a basket, and later categories on their own shelves, drawers, hangers, or displays.
- Close a popup to keep looking around, then tap the badge to reopen it.
- The LIUU JOO mascot cat lives in the room. When a camera sparkle appears above it, tap the cat for an ad shoot. That posts a photo and permanently raises income per second.
- Rarely, that stage's influencer walks in. Tap them before they leave to film a video, earn followers, a short Viral ×2 boost, and a small permanent income bonus. The Album shows who you have met.
- When the store is full you can sell it, reset the run, and move to a nicer location. Prestige stars persist.
- Progress saves in the browser, including offline earnings.
- The speaker button mutes sound and music.
- The small gear in the top-left corner opens settings: music volume, SFX volume, and brightness.

## Stages

1. Broken bedroom — socks, shirts
2. Corner stall — + jeans
3. Neighborhood shop — + underwear
4. Charm counter — + earrings
5. Street boutique — + jewelry
6. Atelier — + jackets
7. Mall store — + dresses
8. Mall promenade — + bags
9. Flagship store — + shoes
10. Coat gallery — + coats
11. Couture loft — + hats
12. Luxury empire — everything + luxury

After stage 12, selling loops the luxury store with more stars.

## Prestige

`stars gained = 1 + floor(stage × 0.5) + floor(sqrt(run earnings / 25))`  
`income multiplier = 1 + total stars × 0.12`  
Offline rate starts at 45% and rises with stars, capped at 85%. Offline time is capped at 8 hours.

## Admin tools

Admin tools are private.

## Local run

Static files only. From this folder:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Licenses

Visuals are Canvas/CSS/SVG plus the mascot cat and influencer sprites. Sound and music are original procedural Web Audio. System fonts only. See `LICENSES`.

## GitHub Pages

The workflow `.github/workflows/pages.yml` deploys this folder on push to `main`. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Expected URL: https://iliahashamen.github.io/LIUJOOGAME/
