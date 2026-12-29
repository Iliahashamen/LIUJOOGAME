# LIUU JOO

חנות בגדים חמודה בדפדפן: מתחילים בחדר שינה שבור ובונים אימפריה שלב אחרי שלב.

A cozy browser clothing-store tycoon: start in a broken bedroom and grow a LIUU JOO empire, stage by stage.

## איך משחקים / How to play

**עברית**
- ההכנסה נכנסת לבד כל הזמן. אפשר גם ללחוץ על «מכירה ידנית».
- בכל פעם מוצעים שני פריטי לבוש. כל פריט עולה כסף ונותן בונוס אחר: הכנסה לשנייה, מכפיל קטגוריה, יותר לקוחות, מחירים גבוהים, בונוס סט, או הכנסה לא מקוונת.
- כשהחנות מתמלאת אפשר למכור אותה, לאפס את הריצה, ולעבור למיקום יפה ועשיר יותר. כוכבי היוקרה נשארים.
- השמירה מקומית בדפדפן, כולל הכנסה בזמן שלא הייתם במשחק.
- כפתור 🔊 משתיק צלילים ומוזיקה. EN/עב מחליף שפה.
- גלגל השיניים הקטן בפינה השמאלית העליונה פותח הגדרות: עוצמת מוזיקה, עוצמת אפקטים, ובהירות.

**English**
- Passive income ticks on its own. Manual sale is optional.
- You are always offered two clothing items. Each costs money and has a different boost: income/sec, category multiplier, more customers, higher prices, set bonus, or offline earnings.
- When the store is full you can sell it, reset the run, and move to a nicer location. Prestige stars persist.
- Progress saves in the browser, including offline earnings.
- The speaker button mutes sound and music. EN/HE toggles language.
- The small gear in the top-left corner opens settings: music volume, SFX volume, and brightness.

## שלבים / Stages

1. חדר שינה שבור / Broken bedroom — גרביים, חולצות / socks, shirts  
2. דוכן בפינה / Corner stall — + ג׳ינס / jeans  
3. חנות שכונתית / Neighborhood shop — + הלבשה תחתונה, עגילים / underwear, earrings  
4. בוטיק רחוב / Street boutique — + תכשיטים, ז׳קטים / jewelry, jackets  
5. חנות בקניון / Mall store — + שמלות, תיקים / dresses, bags  
6. חנות הדגל / Flagship — + נעליים, מעילים / shoes, coats  
7. אימפריית היוקרה / Luxury empire — הכל + יוקרה / everything + luxury  

אחרי שלב 7 המכירה חוזרת על אימפריית היוקרה עם יותר כוכבים.

## יוקרה / Prestige

`stars gained = 1 + floor(stage × 0.5) + floor(sqrt(run earnings / 25))`  
`income multiplier = 1 + total stars × 0.12`  
Offline rate starts at 45% and rises with stars, capped at 85%. Offline time is capped at 8 hours.

## כלי בדיקה / Admin tools

- הקישו על הלוגו LIUU JOO חמש פעמים  
- או לחצו לחיצה ארוכה על שם השלב  
- או לחצו על המקש `` ` `` במחשב  

אפשר להוסיף כסף, להאיץ זמן ×1/×3/×10, לקפוץ שלב, למלא שלב, ולאפס שמירה.

Tap the LIUU JOO logo five times, long-press the stage name, or press `` ` `` on a keyboard. Add cash, set speed ×1/×3/×10, jump stage, fill the stage, or reset the save. The settings gear is separate.

## הרצה מקומית / Local run

Static files only. From this folder:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## רישוי / Licenses

No third-party art, fonts, or audio files. Visuals are Canvas/CSS/SVG. Sound and music are original procedural Web Audio. System fonts only. See `LICENSES`.

## GitHub Pages

The workflow `.github/workflows/pages.yml` deploys this folder on push to `main`. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Expected URL: https://iliahashamen.github.io/LIUJOOGAME/
