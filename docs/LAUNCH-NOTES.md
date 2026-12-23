# Learn & Play — launch and growth notes

> **3.0 update (current).** We have renamed to **Learn & Play Kids: 100 Games**, moved to **10 categories × 10 games = 100 activities**, added much more animation/effects, fixed the animal voice clips and automatic spoken intros, removed Music Pals, redesigned rising Balloon Pop, updated the settings/sound/help buttons, made the Android app full-screen (status + navigation bars hidden), and fixed privacy back navigation + contact (**Medin Turkes · certidevelopment@gmail.com**). The store package and listing copy in `store/` are current 3.0. The sections below were written for the 2.0 launch and are retained as history where they mention 16 games, four categories or Music Pals.

## 1. Name and positioning

**Store title:** **Learn & Play Kids: 100 Games** (30 characters — validated for both stores).

- **Learn & Play** is playful, easy to say in English and German, and short enough to become a memorable brand. The keyword part of the title captures what parents search for: speech games for kids.
- “Tala & Tiko” remains the names of the mascots inside the app; “Tala” was avoided as the app name because a separate children’s AAC app already uses it.
- **Positioning:** calm, one-screen speech and learning play for ages 3–6. Real animal voices, gentle pacing, offline and ad-free.
- This is a working title suggestion, **not legal trademark clearance**. Search EUIPO/USPTO and your national registers, Google Play/App Store name search, domains and social handles before printing or filing. There is an old WordPress popup product called Learn & Play and a small metronome app “Learn & Play Pop”, so check your territory and class carefully.

### Keyword strategy

The app title already carries the strongest terms, so descriptions focus on natural phrases, not stuffing: *speech games for kids, speech practice, language games, preschool, toddler, learning games ages 3–6, listening, phonics, first sounds, memory, patterns, counting, shapes, colours, creative play.*

- **Apple Keywords field:** 100 characters max including commas; do not repeat title/subtitle words. Validated suggestion in [`store/listing.json`](../store/listing.json).
- **Google Play:** title (30), short description (80) and full description. All three localised entries are validated by `scripts/build_store_copy.py`.
- Avoid medical claims (“cures speech delay”, “speech therapy app”, “diagnoses autism”). Describe practice and play, not treatment. Parents searching for help still find “speech practice” and “speech games for kids”.
- The three languages open **English, German and Bosnian** audiences. The Bosnian + German + English combo is a real differentiator in the diaspora; lead with it in those communities.

## 2. Why families might choose Learn & Play

1. **A clear job:** short, calm speech-and-learning play for ages 3–6.
2. **No endless scrolling:** 4 categories × 4 games; each game fits one display.
3. **16 games with real progression:** 20-round Sound Train, 20 Snack Time rounds, 12 Pip’s Path levels, 20 rockets sums, 8 original puzzle scenes, 8 picture stories, 20 patterns, and more.
4. **Less chatter:** a short intro once; no “Yes!” after every tap; real animal recordings instead of robot animals; 3 adjustable voice speeds.
5. **Thoughtful drag-and-drop:** puzzle pieces, shapes, food, story cards, letters, patterns, maths answers, arrows and stickers — with tap fallbacks.
6. **Safe defaults:** back asks before leaving; no ads, accounts, tracking or purchases; completely offline APK; no Internet permission.
7. **A memorable look:** Tala the star and Tiko the owlet, warm paper tones and big icon-first controls.

## 3. Store assets — ready

Everything is in [store/](../store):

- 32 screenshots across four sets: 8 phone + 8 tablet for Google Play, and 8 iPhone + 8 iPad for App Store.
- 1024² App Store icon, 512² Play icon, feature graphic 1024×500, social image 1200×630.
- Listing copy in EN, DE and BS, including Apple subtitle/promotional text/keywords, Google short and full descriptions.
- A detailed publishing and data-safety guide in [store/PUBLISHING.md](../store/PUBLISHING.md).

Fill the placeholders (support email, public privacy URL, legal developer name, final bundle ID, EAS project ID) before uploading.

## 4. Launch channels

- **Bosnian-speaking families in Germany/Austria/Switzerland and the diaspora:** Facebook parenting groups, local community pages, WhatsApp groups, Saturday schools, community centres. Emphasise Bosnian narration plus German/English and offline play.
- **German-speaking parents and preschools:** Montessori / Waldorf / nature-kindergarten parent groups, “Sprachförderung” communities, library family mornings. Emphasise no ads, no account, one-screen play and voice speed settings.
- **Speech and language professionals:** ask 5–10 SLPs/logopeds for feedback on the listening, memory and first-sound games. Do not claim clinical efficacy or use their endorsement without written permission. Offer a printable one-page home-practice sheet only if they find it useful.
- **Short-form video:** 10–15 s clips of a child popping Balloon Pop or dragging a Shape Nest piece. Overlay one line: “No ads. No account. 16 one-screen games. Ages 3–6.” Post in all three languages.
- **Directories and press:** family app blogs, “best learning apps for kids” lists, local parenting media. Send a short press kit with feature graphic, icon, 3 screenshots and a 70-word description.
- **ASO iteration:** use Play Console/App Store Connect impressions and conversion data (no tracking inside the app). Test alternate first screenshots if your store supports it. Do not buy low-quality installs for a children’s app.

## 5. A simple launch sequence

1. **Week −2:** accounts approved, production keys, privacy URL live, final bundle IDs, test both store builds on physical devices.
2. **Week −2:** soft launch via Play internal testing/TestFlight; invite 10–20 parents and 3–5 professionals for feedback; fix any crash or clipping in EN/DE/BS.
3. **Week −1:** host privacy page and support page; fill contact fields; proofread German/Bosnian with native speakers; confirm voice licence.
4. **Launch day:** publish Play at a staged 20% rollout; submit iOS; post one honest, friendly launch note in your own network and 2–3 relevant communities (follow group rules; no spam).
5. **Week +1:** read reviews, reply; watch crashes (if you later add crash reporting, update both privacy labels first!). Ask early users what they would like more of.
6. **Week +2–6:** publish short-form clips showing the drag interactions and real animal voices; approach family app curators; consider a limited icon/screenshot test.

## 6. Retention and content roadmap

- The current 16 games already span multiple sessions. Add new short games to an existing category — keep 4 or more per category.
- Seasonal free additions are ideal: e.g. Spring Sticker scene, Winter colouring picture, or a new Story Steps sequence. Avoid feature creep that breaks the one-screen rule.
- Read-along or simple syllable practice can return later only if it is clear, tested with children and localised. Bašta slogova was removed because it confused the child; don't reintroduce abstract clapping without parent guidance.
- Parents may ask for progress summaries; because no accounts/data are collected, keep progress local, simple and never upload it without updating privacy labels.
- Consider a native iOS/Android polish milestone: fully embedded iOS web bundle, native haptics and reduced wrapper-perception risk. The current shell is a WebView.

## 7. Review and policy reminders

- Google Play: complete **Families** declaration and data safety honestly; current app has no ads, analytics, IAP or accounts. The target audience includes children 3–6.
- App Store: Education, age rating **4+**, Data Not Collected. **Avoid choosing the Kids Category until the privacy link in settings is behind a parental gate**; Kids has stricter rules. After you host the privacy page, test the link.
- WebView apps can face Apple Guideline 4.2 minimum-functionality or Play “spam and minimum functionality” concerns. Learn & Play’s bundled interactive activities and original content are a strength, but approval is never guaranteed. Have a native-quality improvement plan.
- Do not include misleading “fully offline on iOS” claims until the iOS bundle is embedded and tested.
- Voice licensing: neural TTS clips need a commercial redistribution check; animal recordings are CC0; fonts are OFL. More details in the main README and store guide.

## 8. What was removed / why

- **Bašta slogova (Syllable Garden):** confusing for children and not clearly meaningful. Replaced by **Echo Pals** — listen to a musical sequence and tap it back.
- **Balloon maths:** removed. Balloon Pop is now pure cause-and-effect play for three-year-olds: pop, reveal a hidden friend, no counting question.
- **Long prompts and praise chatter:** removed. Short intro once, single target words where needed, chimes for feedback.
- **Synthesized animal voices:** removed. Twelve real CC0 recordings are bundled and credited.
- **Endless home scrolling / game scrolling:** removed. Everything is a one-screen category/game layout.

## 9. Practical note on measuring success

The app deliberately has no analytics SDK. Use only store-console aggregate data (impressions, conversion, ratings), community feedback and direct replies. If you later add any analytics or crash reporting, update the privacy policy, Apple App Privacy, Google Play Data safety and this document first.
