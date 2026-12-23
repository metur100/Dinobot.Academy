/**
 * Learn & Play 3.0 — expanded play catalogue.
 * 10 categories × 10 games (86 new activities + 14 original favourites).
 * The original product kept its own hand-built games; these new activities run on
 * eight reusable, child-friendly engines with themed data so each tile is a real,
 * replayable game with 8–40 pieces / rounds.
 */

type L = { en: string; de: string; bs: string };
const T = (en: string, de: string, bs: string): L => ({ en, de, bs });
const AGE: Record<string, number> = { words: 3, animals: 3, letters: 4, numbers: 4, shapes: 3, matching: 3, logic: 4, world: 3, create: 3, fun: 3 };

const base = (id: string, group: string, icon: string, title: L, engine: string, config: Record<string, unknown>) => ({
  id, group, icon, title, engine, config, age: AGE[group] ?? 4,
});
const qWord = (id: string, group: string, icon: string, title: L, items: string[], rounds = 8, options = 3) =>
  base(id, group, icon, title, "quiz", { mode: "word", items, rounds, options });
const qShadow = (id: string, group: string, icon: string, title: L, items: string[], rounds = 8) =>
  base(id, group, icon, title, "quiz", { mode: "shadow", items, rounds, options: 3 });
const qInitial = (id: string, group: string, icon: string, title: L, items: string[], rounds = 8) =>
  base(id, group, icon, title, "quiz", { mode: "initial", items, rounds, options: 3 });
const qLetter = (id: string, group: string, icon: string, title: L, symbols: string[], rounds = 8) =>
  base(id, group, icon, title, "quiz", { mode: "letter", symbols, rounds, options: 3 });
const qOdd = (id: string, group: string, icon: string, title: L, groups: string[][], rounds = 8) =>
  base(id, group, icon, title, "quiz", { mode: "odd", groups, rounds, options: 4 });
const qPattern = (id: string, group: string, icon: string, title: L, items: string[], rounds = 8) =>
  base(id, group, icon, title, "quiz", { mode: "pattern", items, rounds, options: 3 });
const mem = (id: string, group: string, icon: string, title: L, items: string[], boards = 2, pairs = 4) =>
  base(id, group, icon, title, "memory", { items, boards, pairs });
const sort = (id: string, group: string, icon: string, title: L, sets: { title: L; icon: string; items: string[] }[]) =>
  base(id, group, icon, title, "sort", { sets });
const count = (id: string, group: string, icon: string, title: L, items: string[], rounds = 8) =>
  base(id, group, icon, title, "count", { kind: "count", items, rounds });
const compare = (id: string, group: string, icon: string, title: L, kind: "more" | "less", itemA: string, itemB: string) =>
  base(id, group, icon, title, "count", { kind, itemA, itemB, rounds: 8 });
const spell = (id: string, group: string, icon: string, title: L, words: string[], rounds = 8) =>
  base(id, group, icon, title, "spell", { words, rounds });
const find = (id: string, group: string, icon: string, title: L, targets: string[], pool: string[], rounds = 8) =>
  base(id, group, icon, title, "find", { targets, pool, rounds, field: 12 });
const pop = (id: string, group: string, icon: string, title: L, cfg: Record<string, unknown>) =>
  base(id, group, icon, title, "pop", cfg);
const sticker = (id: string, group: string, icon: string, title: L, scene: string, sky: string, stickers: string[], goal = 8) =>
  base(id, group, icon, title, "sticker", { scene, sky, stickers, goal });

const FRUITS = ["apple", "banana", "pear", "strawberry", "watermelon", "grapes", "tangerine", "blueberries"];
const VEGGIES = ["carrot", "broccoli", "tomato", "corn", "bell_pepper", "mushroom", "avocado", "eggplant", "potato"];
const TREATS = ["cookie", "cake", "bread", "cheese", "doughnut", "cupcake", "pretzel", "ice_cream", "lollipop", "honey", "popcorn", "pancakes"];
const TOYS = ["teddy", "kite", "yo_yo", "puzzle_piece", "game_die", "balloon", "ball", "art_palette", "robot", "pinata", "video_game"];
const HOME = ["house", "bed", "bathtub", "toilet", "toothbrush", "book", "alarm_clock", "chair", "door", "window", "broom", "bucket", "sofa"];
const CLOTHES = ["hat", "t_shirt", "jeans", "socks", "coat", "scarf", "gloves", "dress", "glasses", "sunglasses", "running_shoe", "boots", "crown", "top_hat"];
const VEHICLES = ["car", "bus", "train", "airplane", "bicycle", "ship", "rocket", "tractor", "taxi", "helicopter", "fire_engine", "ambulance", "truck", "minibus"];
const WEATHER = ["sun", "cloud", "rainbow", "moon", "star", "snowflake", "rain_cloud", "rain", "wind", "thermometer", "umbrella", "snowman"];
const PETS = ["cat", "dog", "bird", "fish", "rabbit", "hamster", "turtle", "parrot", "horse", "duck", "frog", "owl"];
const FARM = ["cow", "sheep", "pig", "duck", "horse", "rooster", "turkey", "chicken"];
const OCEAN = ["fish", "whale", "dolphin", "octopus", "crab", "jellyfish", "shark", "turtle"];
const FOREST = ["fox", "bear", "owl", "rabbit", "deer", "hamster", "hedgehog", "beetle", "snail", "bat"];
const BIRDS = ["bird", "eagle", "parrot", "duck", "rooster", "owl", "butterfly", "bee", "ladybug", "snail", "beetle", "ant", "spider", "frog"];
const NATURE = ["sun", "moon", "star", "cloud", "rainbow", "tree", "flower", "leaf", "seedling", "volcano", "fire", "earth", "snowflake", "rain"];
const COLORS = ["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink"];
const SHAPES = ["circle", "square", "triangle", "star", "heart", "diamond", "oval", "rectangle", "pentagon", "hexagon", "cross"];
const KITCHEN = ["plate", "spoon", "fork", "bowl", "cup", "teapot", "bread", "cheese", "milk", "cookie", "egg"];
const TOOLS = ["hammer", "wrench", "screwdriver", "gear", "bolt", "magnet", "light_bulb", "key", "toolbox", "ladder"];
const INSTRUMENTS = ["guitar", "drum", "piano", "trumpet", "violin", "saxophone", "flute", "banjo", "accordion"];
const SPORTS = ["ball", "basketball", "baseball", "tennis", "american_football", "bowling", "badminton", "boxing_glove", "volleyball", "ping_pong", "skateboard"];
const TOWN = ["school", "hospital", "bank", "post_office", "department_store", "convenience_store", "bus_stop", "house", "playground_slide", "ferris_wheel"];
const ANIMAL_POOL = Array.from(new Set([...FARM, ...OCEAN, ...FOREST, ...BIRDS]));
const FOOD_POOL = Array.from(new Set([...FRUITS, ...VEGGIES, ...TREATS, "egg", "milk", "butter", "tea", "juice", "pancakes"]));

export const NEW_MISSIONS = [
  /* ------------------------------ First Words (10) ------------------------------ */
  qWord("fw-fruits", "words", "apple", T("Fruits", "Obst", "Voće"), FRUITS),
  qWord("fw-vegetables", "words", "carrot", T("Vegetables", "Gemüse", "Povrće"), VEGGIES),
  qWord("fw-treats", "words", "cake", T("Yummy Treats", "Leckereien", "Slatkiši"), TREATS),
  qWord("fw-breakfast", "words", "tea", T("Breakfast & Drinks", "Frühstück & Trinken", "Doručak i piće"), ["egg", "bread", "butter", "cheese", "milk", "tea", "juice", "croissant", "waffle", "pancakes"]),
  qWord("fw-toys", "words", "teddy", T("My Toys", "Meine Spielsachen", "Moje igračke"), TOYS),
  qWord("fw-home", "words", "house", T("In My Home", "In meinem Zuhause", "U mom domu"), HOME),
  qWord("fw-clothes", "words", "t_shirt", T("Clothes I Wear", "Meine Kleidung", "Moja odjeća"), CLOTHES),
  qWord("fw-vehicles", "words", "bus", T("Things That Go", "Fahrzeuge", "Vozila"), VEHICLES),
  qWord("fw-weather", "words", "rainbow", T("Weather & Sky", "Wetter & Himmel", "Vrijeme i nebo"), WEATHER),
  qWord("fw-pets", "words", "cat", T("Animal Friends", "Tierfreunde", "Životinjski prijatelji"), PETS),

  /* --------------------------- Animals & Nature (9 new) -------------------------- */
  qWord("an-farm-find", "animals", "cow", T("Farm Friends", "Hoftiere", "Životinje s farme"), FARM),
  qWord("an-forest-find", "animals", "fox", T("Forest Friends", "Waldtiere", "Šumske životinje"), FOREST),
  qWord("an-ocean-find", "animals", "fish", T("Ocean Friends", "Meerestiere", "Morske životinje"), OCEAN),
  qWord("an-birds-bugs", "animals", "butterfly", T("Birds & Critters", "Vögel & Krabbeltiere", "Ptice i male životinje"), BIRDS),
  qShadow("an-shadows", "animals", "owl", T("Animal Shadows", "Tierschatten", "Sjene životinja"), [...FARM, "dog", "cat", "elephant", "monkey", "frog", "owl"]),
  mem("an-memory", "animals", "bear", T("Animal Pairs", "Tierpaare", "Životinjski parovi"), [...FARM, ...OCEAN, "owl", "dog", "cat", "elephant", "monkey", "rabbit", "bear", "frog"], 2, 5),
  sort("an-sort-farm", "animals", "whale", T("Farm or Ocean?", "Bauernhof oder Meer?", "Farma ili more?"), [
    { title: T("Farm", "Bauernhof", "Farma"), icon: "cow", items: ["cow", "sheep", "pig", "horse"] },
    { title: T("Ocean", "Meer", "More"), icon: "fish", items: ["fish", "whale", "octopus", "turtle"] },
  ]),
  qWord("an-nature", "animals", "tree", T("Nature Words", "Naturwörter", "Riječi prirode"), NATURE),
  qInitial("an-first-sounds", "animals", "cow", T("Animal First Sounds", "Erste Tierlaute", "Prvi glasovi životinja"), ["cow", "dog", "cat", "duck", "pig", "sheep", "horse", "frog", "owl", "bird", "fish", "rabbit"]),

  /* ------------------------------ Letters & Reading (8 new) --------------------- */
  qLetter("let-hunt-1", "letters", "book", T("Letter Hunt: A–H", "Buchstabenjagd: A–H", "Lov na slova: A–H"), ["A", "B", "C", "D", "E", "F", "G", "H"]),
  qLetter("let-hunt-2", "letters", "book", T("Letter Hunt: I–P", "Buchstabenjagd: I–P", "Lov na slova: I–P"), ["I", "J", "K", "L", "M", "N", "O", "P"]),
  qLetter("let-hunt-3", "letters", "book", T("Letter Hunt: Q–X", "Buchstabenjagd: Q–X", "Lov na slova: Q–X"), ["Q", "R", "S", "T", "U", "V", "W", "X"]),
  qLetter("let-hunt-mix", "letters", "book", T("Letter Mix", "Buchstaben-Mix", "Mješavina slova"), "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")),
  qInitial("let-first-animals", "letters", "cat", T("First Sounds: Animals", "Erste Laute: Tiere", "Prvi glasovi: životinje"), ["dog", "cat", "cow", "duck", "pig", "frog", "owl", "bird", "fish", "horse", "rabbit", "sheep"]),
  qInitial("let-first-food", "letters", "apple", T("First Sounds: Food", "Erste Laute: Essen", "Prvi glasovi: hrana"), ["apple", "banana", "carrot", "cake", "cookie", "bread", "cheese", "milk", "egg", "pear", "tangerine", "juice"]),
  spell("let-spell-animal", "letters", "puzzle_piece", T("Animal Word Builder", "Tierwörter bauen", "Složi životinjske riječi"), ["cat", "dog", "pig", "duck", "fish", "frog", "owl", "bird", "cow", "sheep"]),
  spell("let-spell-food", "letters", "bread", T("Food Word Builder", "Essenswörter bauen", "Složi riječi hrane"), ["apple", "pear", "cake", "egg", "bread", "milk", "cookie", "banana", "cheese", "juice"]),

  /* -------------------------------- Numbers (9 new) ----------------------------- */
  count("num-apples", "numbers", "apple", T("Count the Apples", "Zähle die Äpfel", "Prebroj jabuke"), ["apple"]),
  count("num-ducks", "numbers", "duck", T("Count the Ducks", "Zähle die Enten", "Prebroj patke"), ["duck"]),
  count("num-stars", "numbers", "star", T("Count the Stars", "Zähle die Sterne", "Prebroj zvjezdice"), ["star"]),
  count("num-fish", "numbers", "fish", T("Count the Fish", "Zähle die Fische", "Prebroj ribice"), ["fish"]),
  count("num-balloons", "numbers", "balloon", T("Count the Balloons", "Zähle die Ballons", "Prebroj balone"), ["balloon"]),
  count("num-cookies", "numbers", "cookie", T("Count the Cookies", "Zähle die Kekse", "Prebroj keksiće"), ["cookie"]),
  compare("num-more", "numbers", "apple", T("Which Is More?", "Wo ist mehr?", "Gdje je više?"), "more", "apple", "banana"),
  compare("num-less", "numbers", "cookie", T("Which Is Fewer?", "Wo ist weniger?", "Gdje je manje?"), "less", "strawberry", "cookie"),
  qLetter("num-find", "numbers", "star", T("Find the Number", "Finde die Zahl", "Pronađi broj"), ["1", "2", "3", "4", "5", "6", "7", "8", "9"]),

  /* ------------------------------ Shapes & Colors (9 new) ---------------------- */
  qWord("sh-friends", "shapes", "circle", T("Shape Friends", "Formenfreunde", "Prijatelji oblika"), SHAPES),
  qWord("sh-colors", "shapes", "red", T("Color Hunt", "Farbenjagd", "Lov na boje"), COLORS),
  qShadow("sh-shadows", "shapes", "triangle", T("Shape Shadows", "Formenschatten", "Sjene oblika"), SHAPES),
  mem("sh-shape-memory", "shapes", "star", T("Shape Pairs", "Formenpaare", "Parovi oblika"), SHAPES, 2, 4),
  mem("sh-color-memory", "shapes", "art_palette", T("Color Pairs", "Farbpaare", "Parovi boja"), COLORS, 2, 4),
  sort("sh-sort-round", "shapes", "square", T("Round or Pointy?", "Rund oder eckig?", "Okruglo ili uglasto?"), [
    { title: T("Round", "Rund", "Okruglo"), icon: "circle", items: ["circle", "oval", "heart"] },
    { title: T("With corners", "Mit Ecken", "Sa uglovima"), icon: "square", items: ["square", "triangle", "rectangle", "diamond", "pentagon", "hexagon"] },
  ]),
  sort("sh-sort-warm", "shapes", "orange", T("Warm or Cool?", "Warm oder kühl?", "Toplo ili hladno?"), [
    { title: T("Warm colors", "Warme Farben", "Tople boje"), icon: "red", items: ["red", "orange", "yellow", "pink"] },
    { title: T("Cool colors", "Kühle Farben", "Hladne boje"), icon: "blue", items: ["green", "teal", "blue", "purple"] },
  ]),
  spell("sh-spell-color", "shapes", "rainbow", T("Color Words", "Farbwörter", "Riječi boja"), COLORS),
  qPattern("sh-patterns", "shapes", "star", T("Shape Patterns", "Formenmuster", "Nizovi oblika"), SHAPES),

  /* ---------------------------- Matching & Memory (8 new) ---------------------- */
  mem("ma-farm", "matching", "cow", T("Farm Pairs", "Hofpaare", "Parovi s farme"), FARM, 2, 4),
  mem("ma-ocean", "matching", "whale", T("Ocean Pairs", "Meerpaare", "Morski parovi"), OCEAN, 2, 4),
  mem("ma-fruit", "matching", "strawberry", T("Fruit Pairs", "Obstpaare", "Parovi voća"), FRUITS, 2, 4),
  mem("ma-toys", "matching", "teddy", T("Toy Pairs", "Spielzeugpaare", "Parovi igračaka"), ["teddy", "kite", "yo_yo", "puzzle_piece", "game_die", "balloon", "ball", "robot"], 2, 4),
  qShadow("ma-shadows-toys", "matching", "kite", T("Toy Shadows", "Spielzeugschatten", "Sjene igračaka"), ["teddy", "kite", "yo_yo", "puzzle_piece", "game_die", "balloon", "ball", "art_palette"]),
  qShadow("ma-shadows-food", "matching", "cookie", T("Food Shadows", "Essensschatten", "Sjene hrane"), ["apple", "banana", "cookie", "cake", "bread", "cheese", "doughnut", "cupcake", "ice_cream", "lollipop"]),
  qShadow("ma-shadows-home", "matching", "house", T("Home Shadows", "Haushaltsschatten", "Sjene iz doma"), ["house", "bed", "bathtub", "toilet", "toothbrush", "book", "alarm_clock", "chair", "door", "window"]),
  qShadow("ma-shadows-vehicles", "matching", "bus", T("Vehicle Shadows", "Fahrzeugschatten", "Sjene vozila"), VEHICLES),

  /* ------------------------------ Logic & Patterns (8 new) --------------------- */
  qOdd("lo-odd-animals", "logic", "cow", T("Odd One Out: Animals & Food", "Was passt nicht? Tiere & Essen", "Šta ne pripada? Životinje i hrana"), [["cow", "dog", "cat", "duck", "pig", "sheep", "frog", "owl"], ["apple", "banana", "bread", "cake", "cookie", "pear", "carrot", "cheese"]]),
  qOdd("lo-odd-toys", "logic", "teddy", T("Odd One Out: Toys & Clothes", "Was passt nicht? Spielzeug & Kleidung", "Šta ne pripada? Igračke i odjeća"), [["teddy", "kite", "yo_yo", "puzzle_piece", "game_die", "balloon", "ball", "robot"], ["hat", "t_shirt", "jeans", "socks", "coat", "scarf", "gloves", "dress"]]),
  qOdd("lo-odd-nature", "logic", "rainbow", T("Odd One Out: Nature & Vehicles", "Was passt nicht? Natur & Fahrzeuge", "Šta ne pripada? Priroda i vozila"), [["sun", "moon", "star", "cloud", "tree", "flower", "leaf", "rainbow"], ["car", "bus", "train", "airplane", "bicycle", "ship", "rocket", "tractor"]]),
  qOdd("lo-odd-home", "logic", "house", T("Odd One Out: Home & Food", "Was passt nicht? Haushalt & Essen", "Šta ne pripada? Dom i hrana"), [["bed", "bathtub", "toilet", "toothbrush", "book", "alarm_clock", "chair", "door"], ["apple", "banana", "bread", "cheese", "cookie", "egg", "milk", "pear"]]),
  qPattern("lo-pattern-animals", "logic", "cat", T("Animal Patterns", "Tiermuster", "Životinjski nizovi"), ["cow", "dog", "cat", "duck", "owl", "frog", "fish", "bear", "rabbit", "turtle"]),
  qPattern("lo-pattern-food", "logic", "banana", T("Food Patterns", "Essensmuster", "Nizovi hrane"), ["apple", "banana", "pear", "strawberry", "cake", "cookie", "bread", "cheese", "egg", "milk"]),
  qPattern("lo-pattern-toys", "logic", "kite", T("Toy Patterns", "Spielzeugmuster", "Nizovi igračaka"), ["teddy", "kite", "yo_yo", "puzzle_piece", "game_die", "balloon", "ball", "robot", "rocket", "star"]),
  sort("lo-sort-transport", "logic", "truck", T("Land, Sea or Sky", "Land, Meer oder Himmel", "Kopno, more ili nebo"), [
    { title: T("Land", "Land", "Kopno"), icon: "car", items: ["car", "train", "truck"] },
    { title: T("Sea", "Meer", "More"), icon: "ship", items: ["ship", "boat"] },
    { title: T("Sky", "Himmel", "Nebo"), icon: "rocket", items: ["airplane", "rocket", "helicopter"] },
  ]),

  /* -------------------------------- Around Us (9 new) -------------------------- */
  qWord("wo-town", "world", "school", T("Around Town", "In der Stadt", "U gradu"), TOWN),
  qWord("wo-instruments", "world", "guitar", T("Musical Instruments", "Musikinstrumente", "Muzički instrumenti"), INSTRUMENTS),
  qWord("wo-sports", "world", "ball", T("Sports & Games", "Sport & Spiele", "Sport i igre"), SPORTS),
  qWord("wo-playground", "world", "playground_slide", T("At the Playground", "Auf dem Spielplatz", "Na igralištu"), ["playground_slide", "carousel", "ferris_wheel", "circus_tent", "castle", "tent", "kite", "balloon", "teddy"]),
  qWord("wo-kitchen", "world", "plate", T("In the Kitchen", "In der Küche", "U kuhinji"), KITCHEN),
  qWord("wo-tools", "world", "hammer", T("Tools & Machines", "Werkzeuge & Maschinen", "Alati i mašine"), TOOLS),
  qWord("wo-helpers", "world", "firefighter", T("Jobs & Helpers", "Berufe & Helfer", "Zanimanja i pomagači"), ["farmer", "firefighter", "doctor", "cook", "artist", "astronaut", "pilot", "teacher"]),
  qWord("wo-town-vehicles", "world", "fire_engine", T("Town Vehicles", "Stadtfahrzeuge", "Gradska vozila"), ["fire_engine", "ambulance", "police_car", "bus", "taxi", "minibus", "truck", "tractor", "car"]),
  sort("wo-sort-toys", "world", "teddy", T("Toys or Food?", "Spielzeug oder Essen?", "Igračke ili hrana?"), [
    { title: T("Toys", "Spielzeug", "Igračke"), icon: "teddy", items: ["teddy", "kite", "yo_yo", "puzzle_piece"] },
    { title: T("Food", "Essen", "Hrana"), icon: "apple", items: ["apple", "banana", "cookie", "cake"] },
  ]),

  /* ------------------------------- Creative Play (8 new) ------------------------ */
  sticker("cr-farm", "create", "cow", T("Sticker Farm", "Sticker-Bauernhof", "Farma naljepnica"), "farm", "linear-gradient(#bde5f5 0%, #e8f5e1 55%, #b4dc99 100%)", ["cow", "sheep", "pig", "duck", "horse", "rooster", "cat", "dog", "tree", "sun", "cloud", "flower"]),
  sticker("cr-ocean", "create", "fish", T("Sticker Ocean", "Ozean-Sticker", "Naljepnice iz mora"), "ocean", "linear-gradient(#a8dff5 0%, #dff4f3 54%, #f8dfb4 62%, #f0cf8b 100%)", ["fish", "whale", "dolphin", "octopus", "crab", "jellyfish", "shark", "turtle", "boat", "sun", "cloud", "star"]),
  sticker("cr-jungle", "create", "lion", T("Sticker Jungle", "Dschungel-Sticker", "Naljepnice iz džungle"), "jungle", "linear-gradient(#b9e6d2 0%, #e7f5cd 55%, #b7d98e 100%)", ["lion", "tiger", "monkey", "elephant", "parrot", "butterfly", "bee", "frog", "turtle", "bear", "flower", "tree"]),
  sticker("cr-castle", "create", "castle", T("Sticker Castle", "Burg-Sticker", "Naljepnice iz dvorca"), "castle", "linear-gradient(#d7c8fa 0%, #f7e7f7 52%, #d9efd1 100%)", ["castle", "crown", "dragon", "unicorn", "star", "sparkles", "rainbow", "cloud", "balloon", "flower", "tree", "horse"]),
  sticker("cr-winter", "create", "snowman", T("Sticker Winter", "Winter-Sticker", "Zimske naljepnice"), "winter", "linear-gradient(#cbe9fb 0%, #eef8ff 55%, #ffffff 100%)", ["snowman", "snowflake", "penguin", "scarf", "coat", "gloves", "boots", "socks", "teddy", "star", "moon", "tree"]),
  sticker("cr-town", "create", "school", T("Sticker Town", "Stadt-Sticker", "Naljepnice grada"), "town", "linear-gradient(#c4e8f7 0%, #e7f5eb 58%, #b6daa3 100%)", ["house", "school", "hospital", "bank", "post_office", "convenience_store", "bus_stop", "car", "bus", "taxi", "fire_engine", "truck"]),
  sticker("cr-fairy", "create", "unicorn", T("Sticker Fairy Tale", "Märchen-Sticker", "Bajkovite naljepnice"), "fairy", "linear-gradient(#f6d8f0 0%, #e6e0ff 52%, #fff1d5 100%)", ["unicorn", "dragon", "castle", "crown", "sparkles", "star", "rainbow", "owl", "cat", "flower", "butterfly", "balloon"]),
  sticker("cr-camp", "create", "tent", T("Sticker Camp", "Camping-Sticker", "Naljepnice kampovanja"), "camp", "linear-gradient(#b8e7f7 0%, #edf7e1 56%, #afd88f 100%)", ["tent", "fire", "tree", "cloud", "sun", "star", "moon", "bear", "owl", "butterfly", "kite", "house"]),

  /* --------------------------------- Brain & Fun (8 new) ----------------------- */
  pop("balloons", "fun", "balloon", T("Balloon Pop", "Ballon-Party", "Balon družina"), { variant: "balloons", rounds: 4, perRound: 10, scenes: ["meadow", "beach", "space", "garden"] }),
  pop("fu-bubbles", "fun", "bubble", T("Bubble Pop", "Seifenblasen", "Mjehurići"), { variant: "bubbles", rounds: 3, perRound: 8, scenes: ["bubbles", "bubbles2", "rainbow"] }),
  pop("fu-stars", "fun", "star", T("Star Shower", "Sternenschauer", "Zvjezdani pljusak"), { variant: "items", items: ["star"], rounds: 3, perRound: 8, scenes: ["night", "rainbow", "space"] }),
  pop("fu-hearts", "fun", "heart", T("Floating Hearts", "Schwebende Herzen", "Leteća srca"), { variant: "items", items: ["heart", "star"], rounds: 3, perRound: 8, scenes: ["pink", "rainbow", "meadow"] }),
  pop("fu-fruit", "fun", "strawberry", T("Fruit Splash", "Obstspritzer", "Voćni pljusak"), { variant: "items", items: FRUITS, rounds: 3, perRound: 8, scenes: ["meadow", "beach", "garden"] }),
  find("fu-find-friends", "fun", "bear", T("Find the Friends", "Finde die Freunde", "Pronađi prijatelje"), ["cow", "dog", "cat", "duck", "owl", "frog", "rabbit", "elephant"], [...ANIMAL_POOL, "teddy", "cake", "balloon", "star", "tree"], 8),
  find("fu-find-treats", "fun", "cookie", T("Find the Treats", "Finde die Leckereien", "Pronađi slatkiše"), ["apple", "banana", "cookie", "cake", "ice_cream", "strawberry", "doughnut", "cupcake"], [...FOOD_POOL, "teddy", "ball", "flower", "star"], 8),
  qOdd("fu-odd", "fun", "puzzle_piece", T("Silly Mix", "Verrückter Mix", "Šašavi mix"), [FARM, FRUITS, TOYS, CLOTHES], 8),
];
