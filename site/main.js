// Tikitoo landing page: language switch (EN / DE / BS) and scroll reveal.
document.documentElement.classList.add("js");

const T = {
  de: {
    skip: "Zum Inhalt", navGames: "Spiele", navParents: "Für Eltern", navFaq: "FAQ", play: "Jetzt spielen",
    eyebrow: "Lernspiele für 3–6 Jahre", h1a: "Spielen, sprechen", h1b: "& lernen.",
    lead: "Tikitoo packt über 60 gemütliche Minispiele in eine App: Laute und Wörter sprechen, Buchstaben nachspuren, zählen, Bilderrätsel lösen, Obst fangen, Pizza backen, Xylofon spielen und malen. Tukan Tiko und Biene Bibi spielen mit.",
    ctaWeb: "Im Browser spielen", soon: "Bald verfügbar",
    trust1: "Keine Werbung", trust2: "Kein Konto", trust3: "Funktioniert offline", chipStreak: "5 Tage am Stück!",
    stat1: "Spiele & Übungen", stat2: "Buchstaben & Laute pro Sprache", stat3: "Sprachen, echte Stimmen", stat4: "am Tag reichen",
    gamesEyebrow: "Was steckt drin", gamesTitle: "Zehn Welten voller Spiele",
    gamesLead: "Sprechen und Hören, Buchstaben und Zahlen, Rätsel, schnelle Spiele, Rollenspiele und Kreatives. Jedes Spiel trainiert eine klare Fähigkeit und steigt im Level, je mehr gespielt wird.",
    b1t: "Sag es, und Bibi hört zu", b1p: "Jeder Buchstabe und jeder schwierige Laut (S, R, L, Sch …) mit eigenen Wörtern. Die Spracherkennung prüft das Wort und macht von selbst weiter, wenn es stimmt.",
    b2t: "Schnell fangen", b2p: "Bilder hüpfen aus der Wiese. Tippe nur die mit dem Laut, bevor sie sich verstecken.",
    b3t: "Sing und flieg", b3p: "Ein langes „aaaa“ hebt Bibi in den Himmel. Ruhige Stimme und Atem, die Basis für klares Sprechen.",
    b4t: "Mund-Turnen", b4p: "Lächeln, Kussmund, Backen aufblasen und Kerzen auspusten: Aufwärmen für Lippen, Zunge und Atem.",
    b5t: "Gute Ohren", b5p: "Reime, Silbentrommel, ähnliche Wörter und Einkaufslisten trainieren das Hörgedächtnis.",
    b6t: "Rätseln, spielen & gestalten", b6p: "Labyrinthe, Bilder-Sudoku, Fehlersuche, Punkte verbinden, Buchstaben spuren, Dino-Lauf, Angeln, Pizzabäcker, Anziehen, Regenbogen-Xylofon und Malblock.",
    screensEyebrow: "Ein Blick hinein", screensTitle: "Gemütlich, ruhig und für kleine Hände gemacht",
    howEyebrow: "So funktioniert's", howTitle: "Eine kleine tägliche Gewohnheit",
    s1t: "Das heutige Abenteuer öffnen", s1p: "Drei kurze Spiele für den Tag, vom Sprechen und Hören bis zu Rätseln und Spielen.",
    s2t: "Spielen, sprechen, wiederholen", s2p: "Sanftes Feedback: ein Wackeln, wenn es noch nicht passt, ein Hüpfer und Sterne, wenn es klappt.",
    s3t: "Sammeln und wachsen", s3p: "Serien, Sticker, Abzeichen und Spiel-Level sorgen dafür, dass Kinder gern wiederkommen.",
    parentsEyebrow: "Für Eltern", parentsTitle: "Sicher von Anfang an",
    parentsLead: "Tikitoo ist ein ruhiger Ort. Keine Werbung, keine aufdringlichen Käufe, kein Tracking und kein Konto. Der Fortschritt bleibt auf dem Gerät.",
    p1: "Aufnahmen werden nie gespeichert oder gesendet. Tikitoo bekommt nur den erkannten Text.",
    p2: "Funktioniert offline: Stimmen und Bilder sind eingebaut.",
    p3: "Eine Elternecke hinter einer Halten-zum-Öffnen-Sperre zeigt Übung und Fortschritt.",
    p4: "Für das Üben zu Hause gemacht. Es unterstützt die Logopädie, ersetzt sie aber nicht.",
    faqTitle: "Gute Fragen",
    q1: "Für welches Alter ist Tikitoo?", a1: "Für 3 bis 6 Jahre. Auch ältere Kinder, die bestimmte Laute üben, haben Spaß daran.",
    q2: "Welche Sprachen gibt es?", a2: "Englisch, Deutsch und Bosnisch, jeweils mit eigenen Lauten, Wörtern und Stimmen.",
    q3: "Braucht es Internet?", a3: "Nein. Nur das Prüfen gesprochener Wörter nutzt den Sprachdienst des Geräts, der auf manchen Handys eine Verbindung braucht.",
    q4: "Ist es kostenlos?", a4: "Ja. Keine Werbung, kein Abo.",
    finalTitle: "Bereit zum Spielen?", privacy: "Datenschutz",
    credits: "Bilder basierend auf Microsoft Fluent Emoji (MIT). Schriften: Fredoka & Nunito (OFL).",
  },
  bs: {
    skip: "Na sadržaj", navGames: "Igre", navParents: "Za roditelje", navFaq: "Pitanja", play: "Igraj sada",
    eyebrow: "Igre za učenje za djecu od 3 do 6 godina", h1a: "Igraj, pričaj", h1b: "i uči.",
    lead: "Tikitoo ima više od 60 ugodnih mini igara u jednoj aplikaciji: izgovaraj glasove i riječi, piši slova, broji, rješavaj slikovne mozgalice, hvataj voće, pravi pizzu, sviraj ksilofon i crtaj. Tukan Tiko i pčelica Bibi igraju se s djecom.",
    ctaWeb: "Igraj u pregledniku", soon: "Uskoro",
    trust1: "Bez reklama", trust2: "Bez naloga", trust3: "Radi bez interneta", chipStreak: "5 dana zaredom!",
    stat1: "igara i aktivnosti", stat2: "slova i glasova po jeziku", stat3: "jezika, pravi glasovi", stat4: "dnevno je dovoljno",
    gamesEyebrow: "Šta je unutra", gamesTitle: "Deset svjetova punih igara",
    gamesLead: "Govor i slušanje, slova i brojevi, mozgalice, brze igre, igra uloga i kreativnost. Svaka igra vježba jednu jasnu vještinu i prelazi na viši nivo što se više igra.",
    b1t: "Reci, a Bibi te čuje", b1p: "Svako slovo i svaki teški glas (S, R, L, Š, Č …) sa svojim riječima. Prepoznavanje govora provjerava riječ i samo ide dalje kada je tačno.",
    b2t: "Brzo uhvati", b2p: "Slike iskaču iz livade. Dodirni samo one s glasom prije nego što se sakriju.",
    b3t: "Pjevaj i leti", b3p: "Dugo „aaaa“ podiže Bibi u nebo. Miran glas i dah, temelj jasnog govora.",
    b4t: "Gimnastika usta", b4p: "Osmijeh, poljubac, napuhani obrazi i gašenje svjećica: zagrijavanje usana, jezika i daha.",
    b5t: "Pažljive uši", b5p: "Rime, bubanj slogova, slične riječi i liste za kupovinu vježbaju slušno pamćenje.",
    b6t: "Mozgalice, igra i stvaranje", b6p: "Labirinti, sudoku sa slikama, pronađi razlike, spoji tačke, pisanje slova, dino trka, pecanje, pizza majstor, oblačenje, dugin ksilofon i crtanka.",
    screensEyebrow: "Pogled unutra", screensTitle: "Ugodno, mirno i napravljeno za male ruke",
    howEyebrow: "Kako radi", howTitle: "Mala dnevna navika",
    s1t: "Otvori današnju avanturu", s1p: "Tri kratke igre za taj dan, od govora i slušanja do mozgalica i igre.",
    s2t: "Igraj, govori, ponovi", s2p: "Nježne povratne informacije: drmanje kad nije baš tačno, poskok i zvjezdice kad jeste.",
    s3t: "Skupljaj i rasti", s3p: "Nizovi dana, naljepnice, značke i nivoi igara vraćaju djecu po još.",
    parentsEyebrow: "Za roditelje", parentsTitle: "Sigurno od početka",
    parentsLead: "Tikitoo je mirno mjesto. Bez reklama, bez nametnutih kupovina, bez praćenja i bez naloga. Napredak ostaje na uređaju.",
    p1: "Snimci se nikad ne čuvaju niti šalju. Tikitoo dobija samo prepoznati tekst.",
    p2: "Radi bez interneta: glasovi i slike su ugrađeni.",
    p3: "Kutak za roditelje iza brave „drži za otvaranje“ prikazuje vježbe i napredak.",
    p4: "Napravljeno za vježbu kod kuće. Pomaže logopedu, ali ga ne zamjenjuje.",
    faqTitle: "Dobra pitanja",
    q1: "Za koji uzrast je Tikitoo?", a1: "Za djecu od 3 do 6 godina. Uživaju i starija djeca koja vježbaju određene glasove.",
    q2: "Koji jezici su podržani?", a2: "Engleski, njemački i bosanski, svaki sa svojim glasovima, riječima i snimljenim glasom.",
    q3: "Treba li internet?", a3: "Ne. Samo provjera izgovorenih riječi koristi govornu uslugu uređaja, kojoj na nekim telefonima treba veza.",
    q4: "Je li besplatno?", a4: "Da. Bez reklama, bez pretplate.",
    finalTitle: "Spremni za igru?", privacy: "Politika privatnosti",
    credits: "Slike na osnovu Microsoft Fluent Emoji (MIT). Fontovi: Fredoka i Nunito (OFL).",
  },
};

const EN = {};
document.querySelectorAll("[data-i18n]").forEach((el) => { EN[el.dataset.i18n] = el.innerHTML; });

function setLang(lang) {
  const dict = lang === "en" ? EN : { ...EN, ...T[lang] };
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = dict[el.dataset.i18n];
    if (v != null) el.innerHTML = v;
  });
  document.documentElement.lang = lang;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  try { localStorage.setItem("bb-site-lang", lang); } catch { /* private mode */ }
}

document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

let initial = "en";
try { initial = localStorage.getItem("bb-site-lang") || ""; } catch { /* ignore */ }
if (!initial) {
  const nav = (navigator.language || "en").slice(0, 2);
  initial = nav === "de" ? "de" : ["bs", "hr", "sr"].includes(nav) ? "bs" : "en";
}
if (initial !== "en") setLang(initial);

// Store links: paste the live listing URLs here once the apps are published.
// While a value is empty the button shows "Coming soon" and does nothing.
const STORES = {
  ios: "", // e.g. https://apps.apple.com/app/tikitoo/id1234567890
  android: "", // https://play.google.com/store/apps/details?id=com.certidevelopment.tikitoo
};
document.querySelectorAll(".store-btn").forEach((a) => {
  const url = STORES[a.dataset.store];
  if (url) {
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.removeAttribute("aria-disabled");
    a.classList.add("is-live");
  } else {
    a.addEventListener("click", (e) => e.preventDefault());
  }
});

// Reveal sections as they scroll into view.
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
}

document.getElementById("year").textContent = String(new Date().getFullYear());
