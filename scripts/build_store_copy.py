"""Build Learn & Play 3.0 store listing copy (EN / DE / BS) and listing.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "store"
STORE.mkdir(exist_ok=True)
SUPPORT_EMAIL = "certidevelopment@gmail.com"
DEVELOPER = "Medin Turkes"
VERSION = "3.0.0"
VERSION_CODE = 3
BUNDLE_ID = "com.learnandplay.kids"

EN_TITLE = "Learn & Play Kids: 100 Games"
DE_TITLE = "Learn & Play: 100 Kinderspiele"
BS_TITLE = "Learn & Play Djeca: 100 igara"

EN_FULL = """Learn & Play Kids: 100 Games turns early learning into calm, playful little activities for ages 3–6.

TEN CATEGORIES. TEN GAMES IN EACH. ONE HUNDRED TO EXPLORE.
• First Words — picture words for fruits, vegetables, treats, breakfast, toys, home, clothes, vehicles, weather and pets.
• Animals & Nature — real animal calls, animal pairs, shadows, sorting, nature words and first sounds.
• Letters & Reading — Letter Hunts, first sounds, Animal Word Builder and Food Word Builder, plus Sound Train and Story Steps.
• Numbers & Counting — count apples, ducks, stars, fish, balloons and cookies; compare more and fewer; find numbers 1–9; plus Number Rocket.
• Shapes & Colors — shape and colour pictures, shadows, pairs, two-way sorting, colour words and shape patterns; plus Shape Nest.
• Matching & Memory — Picture Puzzle, Peek-a-Boo Pairs, and themed pair cards and shadow matches for farm, ocean, fruit, toys, food, home and vehicles.
• Logic & Patterns — odd one out, repeating patterns, land/sea/sky sorting, Pattern Path and Pip's Path.
• Around Us — instruments, sports, playground, kitchen, tools, helpers, town, vehicles, toys-or-food sorting and Snack Time.
• Creative Play — Coloring, Sticker Studio and eight new sticker scenes: farm, ocean, jungle, castle, winter, town, fairy tale and camp.
• Brain & Fun — Echo Pals, Cloud Hop, a new rising Balloon Pop, Bubble Pop, Star Shower, Floating Hearts, Fruit Splash, two Find-it games and Silly Mix.

Every game fills one screen with big pictures and chunky buttons; swipe the horizontal world shelves to choose. Tap or drag; both work.
Fresh in this version:
• 100 games in 10 clear categories, with 8–10+ rounds or pieces in each activity.
• Real animal recordings with animal sound only — no spoken numbers or narrator slates. Game openings are silent; a single target word is spoken only where the activity needs it.
• Balloons float up from the bottom, pop with a sparkle and vanish completely.
• More motion: bouncing mascots, gentle ambient shapes, card pops, success bursts and confetti. Motion is reduced automatically when the device asks for reduced motion.
• A clean new gear button, clear sound on/off state and a smaller, symbol-first top bar.
• Android full-screen mode hides both system bars.

GROWN-UP SETTINGS
Choose English, German or Bosnian. Switch sound on or off. Pick a comfortable voice speed (0.85×, 1× or 1.15×). Stars and settings stay on your device. Privacy contact: Medin Turkes — certidevelopment@gmail.com.

CALM, PRIVATE, OFFLINE
No ads. No accounts. No in-app purchases. No tracking. The Android app includes everything for offline play. A one-tap “Leave game?” check protects an accidental tap.

GOOD TO KNOW
Playful practice for ages 3–6 — not a medical service, diagnosis or speech therapy. Every child grows at their own pace; let them lead."""

DE_FULL = """Learn & Play: 100 Kinderspiele verwandelt frühes Lernen in ruhige, verspielte kleine Aktivitäten für Kinder von 3 bis 6 Jahren.

ZEHN KATEGORIEN. JE ZEHN SPIELE. HUNDERT ZUM ENTDECKEN.
• Erste Wörter — Bildwörter für Obst, Gemüse, Leckereien, Frühstück, Spielzeug, Zuhause, Kleidung, Fahrzeuge, Wetter und Haustiere.
• Tiere & Natur — echte Tierlaute, Tierpaare, Schatten, Sortieren, Naturwörter und erste Laute.
• Buchstaben & Lesen — Buchstabenjagden, erste Laute, Tierwörter bauen und Essenswörter bauen, dazu Laut-Zug und Bildergeschichten.
• Zahlen & Zählen — Äpfel, Enten, Sterne, Fische, Ballons und Kekse zählen; mehr und weniger vergleichen; Zahlen 1–9 finden; dazu Zahlen-Rakete.
• Formen & Farben — Formen- und Farbbilder, Schatten, Paare, Sortieren, Farbwörter und Formenmuster; dazu Formen-Nest.
• Zuordnen & Merken — Bild-Puzzle, Guck-Guck-Paare sowie Partnerkarten und Schattenpaare zu Bauernhof, Meer, Obst, Spielzeug, Essen, Haushalt und Fahrzeugen.
• Logik & Muster — Was passt nicht?, Musterfolgen, Land/Meer/Himmel sortieren, Muster-Reihe und Pips Weg.
• Welt um uns — Instrumente, Sport, Spielplatz, Küche, Werkzeuge, Helfer, Stadt, Fahrzeuge, Spielzeug-oder-Essen sortieren und Snackzeit.
• Kreativ spielen — Ausmalen, Sticker-Studio und acht neue Sticker-Szenen: Bauernhof, Ozean, Dschungel, Burg, Winter, Stadt, Märchen und Camping.
• Denken & Spaß — Echo-Freunde, Wolken-Hüpfer, eine neue aufsteigende Ballon-Party, Seifenblasen, Sternenschauer, schwebende Herzen, Obstspritzer, zwei Finde-spiele und Verrückter Mix.

Jedes Spiel füllt einen Bildschirm mit großen Bildern und klobigen Knöpfen; die horizontalen Welten-Regale werden gewischt. Tippen oder ziehen; beides funktioniert.
Neu in dieser Version:
• 100 Spiele in 10 klaren Kategorien, mit je 8–10+ Runden oder Teilen.
• Echte Tieraufnahmen nur mit Tierlaut — keine gesprochenen Zahlen und keine Ansagen. Spiele starten still; ein Zielwort wird nur dort gesprochen, wo die Aufgabe es braucht.
• Ballons steigen von unten auf, platzen mit einem Funkeln und verschwinden vollständig.
• Mehr Bewegung: hüpfende Maskottchen, sanfte Hintergrundformen, Karten, Erfolgsfunken und Konfetti. Bei eingeschränkter Bewegung reduziert sich das automatisch.
• Ein neu gezeichneter Zahnrad-Knopf, klarer Ton-an/aus-Zustand und eine kompakte Symbolleiste.
• Der Android-Vollbildmodus blendet beide Systemleisten aus.

FÜR ERWACHSENE
Deutsch, Englisch oder Bosnisch wählen. Ton ein/aus. Drei Stimmtempi (0,85×, 1×, 1,15×). Sterne und Einstellungen bleiben auf dem Gerät. Datenschutz-Kontakt: Medin Turkes — certidevelopment@gmail.com.

RUHIG, PRIVAT, OFFLINE
Keine Werbung. Keine Konten. Keine In-App-Käufe. Kein Tracking. Die Android-App enthält alles für das Offline-Spielen. Ein kurzes „Spiel verlassen?“ schützt vor versehentlichen Tipps.

GUT ZU WISSEN
Spielerische Übung für Kinder von 3 bis 6 — kein medizinisches Angebot, keine Diagnose und keine Sprachtherapie. Jedes Kind lernt in seinem eigenen Tempo."""

BS_FULL = """Learn & Play Djeca: 100 igara pretvara rano učenje u mirne, igrive male aktivnosti za uzrast 3–6 godina.

DESET KATEGORIJA. PO DESET IGARA. STO ZA OTKRIVANJE.
• Prve riječi — slike za riječi o voću, povrću, slatkišima, doručku, igračkama, domu, odjeći, vozilima, vremenu i ljubimcima.
• Životinje i priroda — pravi glasovi životinja, parovi, sjene, sortiranje, riječi prirode i prvi glasovi.
• Slova i čitanje — lov na slova, prvi glasovi, sastavljanje životinjskih i kuhinjskih riječi, te Voz glasova i Priča u slikama.
• Brojevi i brojanje — prebroj jabuke, patke, zvjezdice, ribice, balone i keksiće; uporedi više i manje; pronađi brojeve 1–9; te Raketa brojeva.
• Oblici i boje — slike oblika i boja, sjene, parovi, sortiranje, riječi boja i nizovi oblika; te Gnijezdo oblika.
• Spajanje i pamćenje — Puzzle sa slikama, Kukavica parovi, tematski parovi i sjene za farmu, more, voće, igračke, hranu, dom i vozila.
• Logika i nizovi — šta ne pripada, nizovi, kopno/more/nebo, Nizovi i Pipov put.
• Svijet oko nas — instrumenti, sport, igralište, kuhinja, alati, zanimanja, grad, vozila, igračke ili hrana i Vrijeme užine.
• Kreativna igra — Bojenje, Studio naljepnica i osam novih scena: farma, okean, džungla, dvorac, zima, grad, bajka i kampovanje.
• Mozgalice i zabava — Eho družina, Skok kroz oblake, novi Balon družina koji se diže odozdo, Mjehurići, Zvjezdani pljusak, Leteća srca, Voćni pljusak, dvije igre pronalaženja i Šašavi mix.

Svaka igra popuni jedan ekran velikim slikama i krupnim dugmadima; horizontalne police svjetova se prevlače. Dodir ili prevlačenje; radi oboje.
Novo u ovoj verziji:
• 100 igara u 10 jasnih kategorija, sa 8–10+ rundi ili dijelova u svakoj aktivnosti.
• Prave snimke životinja samo sa životinjskim glasom — bez izgovorenih brojeva i naratorskih najava. Igre počinju tiho; ciljna riječ se izgovara samo gdje zadatak to traži.
• Baloni lete odozdo prema gore, pucaju uz iskrice i potpuno nestanu.
• Više pokreta: poskakujući maskoti, nježni oblici u pozadini, iskakanje kartica, zvjezdice uspjeha i konfeti. Kod uključenog smanjenja pokreta ovo se automatski smanjuje.
• Novi čist zupčanik za postavke, jasan prikaz zvuka uključeno/isključeno i manja traka sa simbolima.
• Android cijeli ekran skriva obje sistemske trake.

ZA ODRASLE
Izaberi bosanski, njemački ili engleski. Uključi ili isključi zvuk. Odaberi brzinu glasa (0,85×, 1× ili 1,15×). Zvjezdice i postavke ostaju na uređaju. Kontakt za privatnost: Medin Turkes — certidevelopment@gmail.com.

MIRNO, PRIVATNO, OFFLINE
Bez reklama. Bez naloga. Bez kupovina u aplikaciji. Bez praćenja. Android aplikacija sadrži sve za igru bez interneta. Kratko „Napustiti igru?“ štiti od slučajnog dodira.

DOBRO JE ZNATI
Igriva vježba za uzrast 3–6 — nije medicinska usluga, dijagnoza ni govorna terapija. Svako dijete napreduje svojim tempom."""

DESCRIPTIONS = {"en": EN_FULL, "de": DE_FULL, "bs": BS_FULL}
TITLES = {"en": EN_TITLE, "de": DE_TITLE, "bs": BS_TITLE}
SUBTITLES = {
    "en": "Calm games for ages 3–6",
    "de": "Ruhige Spiele für 3–6 Jahre",
    "bs": "Mirne igre za djecu 3–6",
}
SHORT = {
    "en": "100 calm learning games for kids 3–6. Sounds, letters, numbers. Offline.",
    "de": "100 ruhige Lernspiele für Kinder 3–6. Laute, Buchstaben, Zahlen. Offline.",
    "bs": "100 mirnih igara za djecu 3–6. Slova, brojevi, oblici. Bez interneta.",
}
PROMO = {
    "en": "Ten categories, 100 playful games. First words, letters, numbers, shapes, memory, logic and creativity in one calm, ad-free app for ages 3–6.",
    "de": "Zehn Kategorien, 100 Spiele: erste Wörter, Buchstaben, Zahlen, Formen, Merken, Logik und Kreativität – ruhig, werbefrei, für Kinder von 3 bis 6.",
    "bs": "Deset kategorija, 100 igara: prve riječi, slova, brojevi, oblici, pamćenje, logika i kreativnost — mirno, bez reklama, za uzrast 3–6.",
}
KEYWORDS = {
    "en": "toddler,preschool,kids,learning,letters,numbers,shapes,colors,memory,phonics,count,offline",
    "de": "kleinkinder,vorschule,kinder,lernen,buchstaben,zahlen,formen,farben,gedächtnis,sprache,offline",
    "bs": "djeca,predškolsko,učenje,slova,brojevi,oblici,boje,pamćenje,jezik,igre,offline",
}
NOTES = {
    "en": "New 3.0: a fresh name and design — 10 categories, 100 games, real animal-only recordings, no automatic spoken intros, rising balloons that pop, more animation, clearer sound and settings buttons, full-screen Android, and fixed privacy back navigation.",
    "de": "Neu in 3.0: neuer Name und neues Design — 10 Kategorien, 100 Spiele, echte Tierlaute ohne Ansagen, keine automatischen Sprach-Intros, aufsteigende Ballons, mehr Animation, klarere Ton- und Einstellungsknöpfe, Android-Vollbild und reparierte Zurück-Navigation im Datenschutz.",
    "bs": "Novo u 3.0: novo ime i dizajn — 10 kategorija, 100 igara, pravi glasovi životinja bez najava, bez automatskih govornih uvoda, baloni koji lete odozdo i pucaju, više animacija, jasniji zvuk i postavke, Android cijeli ekran i popravljen povratak iz privatnosti.",
}

LISTING = {
    "masterLanguage": "en",
    "appName": "Learn & Play",
    "storeTitle": EN_TITLE,
    "bundleId": BUNDLE_ID,
    "version": VERSION,
    "versionCode": VERSION_CODE,
    "developerName": DEVELOPER,
    "supportEmail": SUPPORT_EMAIL,
    "supportedUiLanguages": ["English", "Deutsch", "Bosanski"],
    "linksToReplace": {
        "privacyPolicyUrl": "[YOUR_PUBLIC_URL]/privacy.html",
        "supportUrl": "[YOUR_SUPPORT_URL]",
        "marketingUrl": "[YOUR_WEBSITE_URL]",
    },
    "apple": {
        "primaryCategory": "Education",
        "secondaryCategory": "Kids (optional — see PUBLISHING.md for the parental-gate caveat)",
        "ageRating": "4+",
        "kidsCategory": "Not recommended until the external privacy link sits behind a parental gate",
        "appPrivacy": "Data Not Collected",
        "tracking": "No",
        "inAppPurchases": "None",
        "ads": "None",
        "appIcon": "store/assets/app-store-icon-1024.png",
        "iphoneScreenshots": "store/screenshots/apple-phone/ (1290×2796, 8 images)",
        "ipadScreenshots": "store/screenshots/apple-tablet/ (2048×2732, 8 images)",
        "keywordsRule": "Apple keywords field: max 100 characters including commas; do not repeat title/subtitle words.",
    },
    "google": {
        "primaryCategory": "Education",
        "ageRating": "Everyone / PEGI 3 (confirm questionnaire)",
        "targetAudience": "Children 3–6; Families programme Yes",
        "ads": "No",
        "inAppPurchases": "No",
        "dataSafety": "No data collected or shared; no data types; no tracking; no third-party SDKs",
        "governmentApp": "No",
        "appIcon": "store/assets/play-store-icon-512.png",
        "featureGraphic": "store/assets/feature-graphic-1024x500.png",
        "phoneScreenshots": "store/screenshots/phone/ (1080×1920, 8 images)",
        "tabletScreenshots": "store/screenshots/tablet/ (1600×2560, 8 images)",
        "shortDescriptionRule": "max 80 characters",
    },
    "locales": {
        lang: {
            "googlePlayTitle": TITLES[lang],
            "appleName": TITLES[lang],
            "appleSubtitle": SUBTITLES[lang],
            "shortDescription": SHORT[lang],
            "promotionalText": PROMO[lang],
            "keywords": KEYWORDS[lang],
            "fullDescription": DESCRIPTIONS[lang].strip(),
        } for lang in ("en", "de", "bs")
    },
    "releaseNotes": NOTES,
    "whatToAddBeforeSubmitting": [
        "Public HTTPS URL for privacy.html loaded from your own domain/host; the page already names Medin Turkes and certidevelopment@gmail.com.",
        "Support URL and optional marketing URL for the store forms (email is already supplied).",
        "Apple Developer Program account, App Store Connect app record and distribution signing credentials.",
        "Google Play Console account, app record, production upload key / Play App Signing and an AAB.",
        "EAS projectId and your production bundle ID — com.learnandplay.kids is a placeholder you must own.",
        "Legal/trademark clearance for the Learn & Play name (many similar apps exist) and a licence check for the neural voice clips before commercial release.",
    ],
}

errors = []
for lang, loc in LISTING["locales"].items():
    for field, limit in [("googlePlayTitle", 30), ("appleName", 30), ("appleSubtitle", 30), ("shortDescription", 80), ("keywords", 100), ("promotionalText", 170), ("fullDescription", 4000)]:
        value = loc[field]
        if len(value) > limit:
            errors.append(f"{lang} {field}: {len(value)} > {limit}: {value}")
    if len(NOTES[lang]) > 500:
        errors.append(f"{lang} release notes: {len(NOTES[lang])} > 500")
    print(lang, {k: len(loc[k]) for k in ("googlePlayTitle", "appleSubtitle", "shortDescription", "promotionalText", "keywords", "fullDescription")}, "notes", len(NOTES[lang]))
if errors:
    print("LENGTH ERRORS:\n" + "\n".join(errors))

(STORE / "listing.json").write_text(json.dumps(LISTING, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = []
md.append("# Learn & Play — store listing copy\n")
md.append("Copy is ready to paste into Google Play Console and App Store Connect. English is the master listing; German and Bosnian localisations are included. The support email and privacy contact are already filled in with Medin Turkes / certidevelopment@gmail.com. Only the hosting URLs still need to be supplied (see the checklist at the bottom).\n")
md.append("## Shared facts\n")
md.append("- **App name:** Learn & Play\n- **Store title:** Learn & Play Kids: 100 Games\n- **Bundle ID / application ID:** `com.learnandplay.kids` (placeholder — change to one you own in `mobile/app.json`)\n- **Version:** 3.0.0 (build / versionCode 3)\n- **Platforms:** iPhone, iPad, Android phone & tablet\n- **UI languages:** English, Deutsch, Bosanski\n- **Price suggestion:** Free, no in-app purchases. (You choose the final price.)\n- **Primary category:** Education\n- **Age range:** 3–6; App Store age rating 4+; Google Play rating Everyone / PEGI 3 after the questionnaire\n- **Ads:** No · **In-app purchases:** No · **Accounts:** No · **Tracking:** No\n- **Offline:** The Android APK is fully offline and requests no Internet permission. The web build is a PWA. Remote-URL shells need an Internet connection.\n- **Content:** 10 categories × 10 games = 100 activities.\n- **Privacy/support contact:** Medin Turkes · certidevelopment@gmail.com\n- **Not medical:** Learn & Play is playful practice, not speech therapy, diagnosis or a medical service. Do not use “treats/cures speech delay” claims.\n")
md.append("## Google Play fields\n")
for lang in ("en", "de", "bs"):
    loc = LISTING["locales"][lang]
    md.append(f"### {lang.upper()} — Google Play\n")
    md.append(f"**Title ({len(loc['googlePlayTitle'])}/30):** {loc['googlePlayTitle']}\n")
    md.append(f"**Short description ({len(loc['shortDescription'])}/80):** {loc['shortDescription']}\n")
    md.append("**Full description:**\n")
    md.append(loc["fullDescription"] + "\n")
md.append("## App Store fields\n")
for lang in ("en", "de", "bs"):
    loc = LISTING["locales"][lang]
    md.append(f"### {lang.upper()} — App Store\n")
    md.append(f"**Name (30 max):** {loc['appleName']} ({len(loc['appleName'])})\n")
    md.append(f"**Subtitle (30 max):** {loc['appleSubtitle']} ({len(loc['appleSubtitle'])})\n")
    md.append(f"**Promotional text (170 max):** {loc['promotionalText']} ({len(loc['promotionalText'])})\n")
    md.append(f"**Keywords (100 max, comma separated):** {loc['keywords']} ({len(loc['keywords'])})\n")
    md.append("**Description:** use the same full description as the Google Play entry above.\n")
md.append("## What's new — version 3.0.0\n")
for lang in ("en", "de", "bs"):
    md.append(f"- **{lang.upper()}:** {NOTES[lang]}\n")
md.append("\n## Store URLs and contacts\n")
md.append(f"- **Support e-mail:** {SUPPORT_EMAIL}\n- **Developer / seller name:** {DEVELOPER}\n- **Privacy policy URL:** `[YOUR_PUBLIC_URL]/privacy.html` (the page is ready at `public/privacy.html`; host it at a public HTTPS address)\n- **Support URL:** `[YOUR_SUPPORT_URL]`\n- **Marketing URL (optional):** `[YOUR_WEBSITE_URL]`\n- **Copyright:** `© 2026 {DEVELOPER}`\n")
md.append("## Screenshot captions (designed into the images)\n")
md.append("1. **Home:** Pick a world. Big pictures. Big fun. — 100 games · Ages 3–6 · Offline\n2. **Categories:** One big shelf. Swipe to choose. — 10 games each · Big cards · Swipe the shelf\n3. **Animal Voices:** Real animal calls. — 12 animals · Real recordings · No spoken numbers\n4. **First Words:** One big picture. Tap the match. — Picture words · 3 languages · Big tap targets\n5. **Numbers & Counting:** Count. Compare. Big number fun. — Counting 1–10 · More & fewer · Numbers & logic\n6. **Find It:** Big pictures. Sharp little eyes. — 12-picture board · 8 rounds · Listen & find\n7. **Balloon Pop:** Float. Tap. Pop. Sparkle! — Rising balloons · Pop effects · 8 fun games\n8. **Settings:** Your language. Your pace. — 3 languages · 3 voice speeds · Sound on/off\n")
md.append("## Asset files\n")
md.append("- **Screenshots**\n  - `store/screenshots/phone/` — 8 PNGs, 1080×1920 (Google Play phone)\n  - `store/screenshots/tablet/` — 8 PNGs, 1600×2560 (Google Play 10-inch tablet)\n  - `store/screenshots/apple-phone/` — 8 PNGs, 1290×2796 (App Store iPhone 6.7-inch)\n  - `store/screenshots/apple-tablet/` — 8 PNGs, 2048×2732 (App Store iPad 12.9-inch)\n- **Icons:** `store/assets/app-store-icon-1024.png` (1024², no alpha), `store/assets/play-store-icon-512.png` (512²). Android adaptive source: `store/assets/android-adaptive-foreground.png`; backgroundColor `#7CC8E0`.\n- **Feature graphic:** `store/assets/feature-graphic-1024x500.png` (Google Play feature graphic, no transparency).\n- **Open Graph / website share image:** `store/assets/og-image-1200x630.png`.\n- **Source and re-generation:** `scripts/capture-store-assets.mjs`, `scripts/compose-store-assets.mjs`, `scripts/finalize-store-assets.py`, `scripts/build_store_copy.py` (see `store/README.md`).\n")
(STORE / "STORE-COPY.md").write_text("\n".join(md), encoding="utf-8")
print("files written", STORE / "listing.json", STORE / "STORE-COPY.md")
print("length errors", len(errors))
