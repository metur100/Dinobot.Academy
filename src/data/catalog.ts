/**
 * Tikitoo catalogue: worlds for speech, language, letters, numbers, logic, action, pretend play and creativity.
 *
 * Fewer, deeper games: each one trains a named skill (articulation, oral-motor
 * control, breath, listening, vocabulary, sentences, thinking) and has enough
 * rounds to be worth replaying every day.
 */
import type { Lang } from "./i18n";
import { SPEECH_SOUNDS } from "./speech";

type L = { en: string; de: string; bs: string };
const T = (en: string, de: string, bs: string): L => ({ en, de, bs });

export interface CatalogEntry {
  id: string;
  group: string;
  icon?: string;
  title: L;
  skill: L;
  engine?: string;
  config?: Record<string, unknown>;
  /** Only shown for this language (speech-sound games). */
  lang?: Lang;
}

const e = (id: string, group: string, icon: string, title: L, skill: L, engine?: string, config?: Record<string, unknown>): CatalogEntry => ({
  id, group, icon, title, skill, engine, config,
});

/* Skills, reused so the parents' corner can group them. */
export const SKILL = {
  articulation: T("Clear speech sounds", "Deutliche Laute", "Jasni glasovi"),
  awareness: T("Hearing sounds in words", "Laute in Wörtern hören", "Slušanje glasova u riječima"),
  oral: T("Lips & tongue strength", "Lippen- & Zungenkraft", "Snaga usana i jezika"),
  breath: T("Breath control", "Atemkontrolle", "Kontrola daha"),
  imitation: T("Copying sounds", "Laute nachahmen", "Oponašanje glasova"),
  listening: T("Careful listening", "Genaues Zuhören", "Pažljivo slušanje"),
  memory: T("Listening memory", "Hörgedächtnis", "Slušno pamćenje"),
  rhyme: T("Rhymes & syllables", "Reime & Silben", "Rime i slogovi"),
  naming: T("Naming words", "Wörter benennen", "Imenovanje riječi"),
  vocabulary: T("New words", "Neue Wörter", "Nove riječi"),
  sentences: T("Understanding sentences", "Sätze verstehen", "Razumijevanje rečenica"),
  story: T("Telling a story", "Geschichten erzählen", "Pričanje priče"),
  thinking: T("Thinking & sorting", "Denken & Ordnen", "Mišljenje i razvrstavanje"),
  numbers: T("Numbers", "Zahlen", "Brojevi"),
  letters: T("Letters", "Buchstaben", "Slova"),
  reflex: T("Quick hands", "Schnelle Hände", "Brze ruke"),
  pretend: T("Everyday life", "Alltag", "Svakodnevica"),
  music: T("Rhythm & melody", "Rhythmus & Melodie", "Ritam i melodija"),
  focus: T("Calm focus", "Ruhige Konzentration", "Mirna pažnja"),
  creativity: T("Imagination", "Fantasie", "Mašta"),
};

const FRUITS = ["apple", "banana", "pear", "strawberry", "watermelon", "grapes", "tangerine", "blueberries", "cherries", "peach", "lemon"];
const VEGGIES = ["carrot", "broccoli", "tomato", "corn", "bell_pepper", "mushroom", "avocado", "eggplant", "potato", "salad"];
const FOOD = [...FRUITS, ...VEGGIES, "cookie", "cake", "bread", "cheese", "egg", "milk", "ice_cream", "pancakes", "sandwich", "honey"];
const FARM = ["cow", "sheep", "pig", "duck", "horse", "rooster", "chicken", "goat", "turkey", "dog", "cat", "rabbit"];
const WILD = ["lion", "tiger", "elephant", "giraffe", "zebra", "monkey", "bear", "fox", "deer", "hedgehog", "owl", "snake"];
const SEA = ["fish", "whale", "dolphin", "octopus", "crab", "jellyfish", "shark", "turtle", "seal", "shell"];
const HOME = ["bed", "bathtub", "toothbrush", "book", "chair", "door", "window", "broom", "sofa", "soap", "shower", "candle", "bell", "key"];
const CLOTHES = ["hat", "t_shirt", "jeans", "socks", "coat", "scarf", "gloves", "dress", "glasses", "shoe", "boots", "backpack", "bag", "crown"];
const GO = ["car", "bus", "train", "airplane", "bicycle", "ship", "rocket", "tractor", "helicopter", "fire_engine", "ambulance", "police_car", "scooter", "sled"];
const PLACES = ["house", "school", "hospital", "playground_slide", "castle", "tent", "ferris_wheel", "bus_stop"];
const ANIMALS = [...FARM, ...WILD, ...SEA.slice(0, 8)];
const COLORS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "teal"];
const SHAPE_WORDS = ["circle", "square", "triangle", "star", "heart", "diamond", "oval", "rectangle", "pentagon", "hexagon", "cross"];
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

/* ------------------------------ Speech sounds -------------------------------- */

const ACTS = {
  say: { icon: "i:mic", title: T("Say it", "Sag es", "Reci"), skill: SKILL.articulation },
  spot: { icon: "train", title: T("Sound spot", "Laut-Detektiv", "Gdje je glas"), skill: SKILL.awareness },
  hunt: { icon: "i:ear", title: T("Sound hunt", "Lautjagd", "Lov na glas"), skill: SKILL.awareness },
  catch: { icon: "i:hand", title: T("Quick catch", "Schnell fangen", "Brzo uhvati"), skill: SKILL.awareness },
} as const;
export type SoundAct = keyof typeof ACTS;
export const SOUND_ACTS: SoundAct[] = ["say", "hunt", "spot", "catch"];
/** The three acts that count towards mastering a sound (3 stars each). */
export const MASTERY_ACTS: SoundAct[] = ["say", "hunt", "spot"];

export const soundMissionId = (lang: Lang, sound: string, act: SoundAct) => `snd-${lang}-${sound}-${act}`;

const SOUND_ENTRIES: CatalogEntry[] = (Object.keys(SPEECH_SOUNDS) as Lang[]).flatMap((lang) =>
  SPEECH_SOUNDS[lang].flatMap((sound) =>
    SOUND_ACTS.map((act) => ({
      id: soundMissionId(lang, sound.id, act),
      group: "sounds",
      icon: ACTS[act].icon,
      title: T(`${ACTS[act].title.en}: ${sound.label}`, `${ACTS[act].title.de}: ${sound.label}`, `${ACTS[act].title.bs}: ${sound.label}`),
      skill: ACTS[act].skill,
      engine: act,
      config: { lang, sound: sound.id },
      lang,
    }))
  )
);

export const SOUND_ACT_META = ACTS;

/* --------------------------------- Catalogue --------------------------------- */

export const CATALOG: CatalogEntry[] = [
  ...SOUND_ENTRIES,

  /* Mouth gym: oral-motor warm-ups, breath and sound imitation */
  e("mg-warmup", "mouth", "bee:talk", T("Mouth Warm-up", "Mund-Aufwärmen", "Zagrijavanje usta"), SKILL.oral, "mouth", { moves: ["smile", "kiss", "smilekiss", "open", "puff"] }),
  e("mg-noises", "mouth", "snake", T("Animal Noises", "Tiergeräusche", "Zvukovi životinja"), SKILL.imitation, "mouth", { moves: ["snake", "bee", "lion", "cow", "horse"] }),
  e("mg-candles", "mouth", "candle", T("Birthday Candles", "Geburtstagskerzen", "Rođendanske svjećice"), SKILL.breath, "blow", { scenes: ["candles", "candles", "candles"] }),
  e("mg-windy", "mouth", "i:wind", T("Windy Day", "Windiger Tag", "Vjetroviti dan"), SKILL.breath, "blow", { scenes: ["boat", "feather", "bubbles"] }),
  e("animals", "mouth", "cow", T("Animal Voices", "Tierstimmen", "Glasovi životinja"), SKILL.imitation),
  e("beeFlight", "mouth", "bee:talk", T("Sing & Fly", "Sing und flieg", "Pjevaj i leti"), SKILL.breath),

  /* Listening ears: discrimination, memory, rhyme, syllables */
  e("li-pairs", "listen", "i:ear", T("Sound-alikes", "Klingt fast gleich", "Zvuči slično"), SKILL.listening, "quiz", { mode: "pair" }),
  e("li-rhyme", "listen", "bee", T("Rhyme Time", "Reimzeit", "Vrijeme za rime"), SKILL.rhyme, "quiz", { mode: "rhyme" }),
  e("li-drum", "listen", "drum", T("Syllable Drum", "Silbentrommel", "Bubanj slogova"), SKILL.rhyme, "drum"),
  e("li-shop", "listen", "basket", T("Shopping List", "Einkaufsliste", "Lista za kupovinu"), SKILL.memory, "shop", { items: FOOD.filter((f) => !["salad", "honey"].includes(f)) }),
  e("echo", "listen", "i:music", T("Echo Pals", "Echo-Freunde", "Eho prijatelji"), SKILL.memory),
  e("letterTrain", "letters", "train", T("Sound Train", "Lautzug", "Voz glasova"), SKILL.awareness),
  e("li-first", "letters", "i:bubble", T("First Sound", "Anlaut", "Prvi glas"), SKILL.awareness, "quiz", { mode: "initial", items: ["dog", "cat", "cow", "duck", "pig", "frog", "owl", "fish", "horse", "rabbit", "sheep", "apple", "banana", "carrot", "cake", "milk", "egg", "lemon", "zebra", "goat"], rounds: 10 }),

  /* Words & sentences: naming, vocabulary, sentence understanding, story */
  e("wd-name-animals", "words", "lion", T("Name the Animals", "Tiere benennen", "Imenuj životinje"), SKILL.naming, "say", { words: ANIMALS, rounds: 10 }),
  e("wd-name-food", "words", "strawberry", T("Name the Food", "Essen benennen", "Imenuj hranu"), SKILL.naming, "say", { words: FOOD, rounds: 10 }),
  e("wd-name-home", "words", "toothbrush", T("Name Things at Home", "Dinge zu Hause benennen", "Imenuj stvari u kući"), SKILL.naming, "say", { words: [...HOME, ...CLOTHES], rounds: 10 }),
  e("wd-where", "words", "box", T("Where Is It?", "Wo ist es?", "Gdje je?"), SKILL.sentences, "where", { rounds: 10 }),
  e("storySteps", "words", "i:book", T("Story Steps", "Geschichten-Schritte", "Koraci priče"), SKILL.story),
  e("wd-animals", "words", "giraffe", T("Animal Words", "Tierwörter", "Riječi o životinjama"), SKILL.vocabulary, "quiz", { mode: "word", items: [...ANIMALS, ...SEA], rounds: 10, options: 4 }),
  e("wd-food", "words", "cherries", T("Food Words", "Essenswörter", "Riječi o hrani"), SKILL.vocabulary, "quiz", { mode: "word", items: FOOD, rounds: 10, options: 4 }),
  e("wd-home", "words", "t_shirt", T("Home & Clothes", "Zuhause & Kleidung", "Dom i odjeća"), SKILL.vocabulary, "quiz", { mode: "word", items: [...HOME, ...CLOTHES], rounds: 10, options: 4 }),
  e("wd-go", "words", "bus", T("Vehicles & Places", "Fahrzeuge & Orte", "Vozila i mjesta"), SKILL.vocabulary, "quiz", { mode: "word", items: [...GO, ...PLACES], rounds: 10, options: 4 }),
  e("wd-odd", "words", "puzzle_piece", T("What Doesn't Belong?", "Was passt nicht?", "Šta ne pripada?"), SKILL.thinking, "quiz", { mode: "odd", groups: [FARM, FRUITS, CLOTHES, GO, SEA, HOME.slice(0, 9)], rounds: 10, options: 4 }),
  e("wd-colors", "numbers", "crayon", T("Colours", "Farben", "Boje"), SKILL.vocabulary, "quiz", { mode: "word", items: COLORS, rounds: 8, options: 3 }),
  e("wd-shapes", "numbers", "triangle", T("Shapes", "Formen", "Oblici"), SKILL.vocabulary, "quiz", { mode: "word", items: SHAPE_WORDS, rounds: 8, options: 3 }),
  e("wd-spell", "letters", "play:pencil", T("Word Builder", "Wörter bauen", "Slaganje riječi"), SKILL.awareness, "spell", { words: ["cat", "dog", "pig", "duck", "fish", "frog", "owl", "cow", "sun", "egg", "milk", "cake", "bus", "hat"], rounds: 8 }),

  /* Think & count */
  e("memory", "think", "i:blocks", T("Peek-a-Boo Pairs", "Guck-guck-Paare", "Parovi skrivalice"), SKILL.focus),
  e("picturePuzzle", "think", "puzzle_piece", T("Picture Puzzle", "Bilderpuzzle", "Slagalica"), SKILL.thinking),
  e("th-shadows", "think", "owl", T("Shadow Match", "Schattenbilder", "Sjene"), SKILL.thinking, "quiz", { mode: "shadow", items: [...FARM, ...WILD, "teddy", "kite", "guitar", "bicycle", "airplane"], rounds: 10 }),
  e("maze", "think", "flower", T("Bibi's Maze", "Bibis Labyrinth", "Bibin labirint"), SKILL.thinking),
  e("patternPath", "think", "star", T("Pattern Path", "Musterweg", "Staza nizova"), SKILL.thinking),
  e("roboCode", "think", "robot", T("Pip's Path", "Pips Weg", "Pipova staza"), SKILL.thinking),
  e("th-sort", "think", "whale", T("Farm or Ocean?", "Bauernhof oder Meer?", "Farma ili more?"), SKILL.thinking, "sort", { perBin: 5, sets: [
    { title: T("Farm", "Bauernhof", "Farma"), icon: "cow", scene: "farm", items: ["cow", "sheep", "pig", "horse", "goat", "duck", "chicken", "rooster"] },
    { title: T("Ocean", "Meer", "More"), icon: "fish", scene: "ocean", items: ["fish", "whale", "octopus", "crab", "seal", "dolphin", "shark", "jellyfish", "turtle"] },
  ] }),
  e("th-sort-go", "think", "airplane", T("Land, Sea or Sky", "Land, Meer oder Himmel", "Kopno, more ili nebo"), SKILL.thinking, "sort", { perBin: 4, sets: [
    { title: T("Land", "Land", "Kopno"), icon: "car", scene: "land", items: ["car", "bus", "train", "tractor", "truck", "bicycle", "horse", "cow"] },
    { title: T("Sea", "Meer", "More"), icon: "ship", scene: "sea", items: ["ship", "boat", "whale", "dolphin", "fish", "octopus"] },
    { title: T("Sky", "Himmel", "Nebo"), icon: "airplane", scene: "sky", items: ["airplane", "rocket", "helicopter", "kite", "balloon", "bird", "eagle", "butterfly"] },
  ] }),
  e("th-count", "numbers", "play:input-numbers", T("Counting", "Zählen", "Brojanje"), SKILL.numbers, "count", { kind: "count", items: ["apple", "duck", "star", "fish", "balloon", "cookie", "strawberry", "bee"], rounds: 10 }),
  e("th-numbers", "numbers", "play:input-numbers", T("Hear the Number", "Zahlen hören", "Prepoznaj broj"), SKILL.numbers, "quiz", { mode: "number", items: NUMBERS, rounds: 10, options: 3 }),
  e("th-more", "numbers", "apple", T("More or Fewer?", "Mehr oder weniger?", "Više ili manje?"), SKILL.numbers, "count", { kind: "more", itemA: "apple", itemB: "banana", rounds: 8 }),
  e("mathRocket", "numbers", "rocket", T("Number Rocket", "Zahlenrakete", "Raketa brojeva"), SKILL.numbers),
  e("shapeSorter", "numbers", "circle", T("Shape Nest", "Formennest", "Gnijezdo oblika"), SKILL.thinking),
  e("feedDino", "play", "cookie", T("Snack Time", "Snackzeit", "Vrijeme za užinu"), SKILL.thinking),

  /* Letters & reading */
  e("letterTrace", "letters", "play:pencil", T("Letter Tracing", "Buchstaben malen", "Piši slova"), SKILL.letters),
  e("letterPop", "letters", "balloon", T("Letter Balloons", "Buchstaben-Ballons", "Baloni sa slovima"), SKILL.letters),

  /* Numbers & shapes */
  e("numberTrace", "numbers", "play:pencil", T("Number Tracing", "Zahlen malen", "Piši brojeve"), SKILL.numbers),
  e("connectDots", "numbers", "star", T("Dot to Dot", "Punkt zu Punkt", "Spoji tačke"), SKILL.numbers),
  e("sizeOrder", "numbers", "bear", T("Small to Big", "Klein bis groß", "Od malog do velikog"), SKILL.thinking),

  /* Puzzles & logic (new) */
  e("spotDiff", "think", "i:eye", T("Spot the Difference", "Finde den Unterschied", "Pronađi razlike"), SKILL.focus),
  e("picSudoku", "think", "puzzle_piece", T("Picture Sudoku", "Bilder-Sudoku", "Sudoku sa slikama"), SKILL.thinking),
  e("whatsMissing", "think", "teddy", T("What's Missing?", "Was fehlt?", "Šta nedostaje?"), SKILL.memory),

  /* Listening (new) */
  e("bingo", "listen", "game_die", T("Picture Bingo", "Bilder-Bingo", "Bingo sa slikama"), SKILL.listening),

  /* Action games */
  e("runner", "action", "dinosaur", T("Dino Dash", "Dino-Lauf", "Dino trka"), SKILL.reflex),
  e("fruitCatch", "action", "basket", T("Fruit Catch", "Obst fangen", "Hvataj voće"), SKILL.reflex),
  e("fishing", "action", "fish", T("Gone Fishing", "Angeln", "Pecanje"), SKILL.reflex),

  /* Pretend play */
  e("pizzaChef", "play", "pizza", T("Pizza Chef", "Pizzabäcker", "Mali pizza majstor"), SKILL.pretend),
  e("dressUp", "play", "umbrella", T("Dress for the Weather", "Wetter-Anziehen", "Obuci se za vrijeme"), SKILL.pretend),
  e("bathTime", "play", "soap", T("Bath Time", "Badezeit", "Vrijeme za kupanje"), SKILL.pretend),

  /* Create & relax (rewards and calm play) */
  e("drawing", "create", "crayon", T("Drawing Pad", "Malblock", "Crtanka"), SKILL.creativity),
  e("musicMaker", "create", "guitar", T("Rainbow Xylophone", "Regenbogen-Xylophon", "Dugin ksilofon"), SKILL.music),
  e("coloring", "create", "art_palette", T("Coloring", "Ausmalen", "Bojanka"), SKILL.creativity),
  e("stickerStudio", "create", "unicorn", T("Sticker Studio", "Sticker-Studio", "Studio naljepnica"), SKILL.creativity),
  e("cr-farm", "create", "cow", T("Sticker Farm", "Sticker-Bauernhof", "Farma naljepnica"), SKILL.creativity, "sticker", { scene: "farm", sky: "linear-gradient(#bde5f5 0%, #e8f5e1 55%, #b4dc99 100%)", stickers: ["cow", "sheep", "pig", "duck", "horse", "rooster", "cat", "dog", "tree", "sun", "cloud", "flower"], goal: 8 }),
  e("cr-ocean", "create", "fish", T("Sticker Ocean", "Ozean-Sticker", "Naljepnice iz mora"), SKILL.creativity, "sticker", { scene: "ocean", sky: "linear-gradient(#a8dff5 0%, #dff4f3 54%, #f8dfb4 62%, #f0cf8b 100%)", stickers: ["fish", "whale", "dolphin", "octopus", "crab", "jellyfish", "shark", "turtle", "seal", "shell", "ship", "sun"], goal: 8 }),
  e("balloons", "action", "balloon", T("Balloon Pop", "Ballon-Party", "Balon zabava"), SKILL.focus, "pop", { variant: "balloons", rounds: 4, perRound: 10, scenes: ["meadow", "beach", "space", "garden"] }),
  e("fu-bubbles", "action", "bubble", T("Bubble Pop", "Seifenblasen", "Mjehurići"), SKILL.focus, "pop", { variant: "bubbles", rounds: 3, perRound: 8, scenes: ["bubbles", "bubbles2", "rainbow"] }),
  e("cloudHop", "action", "cloud", T("Cloud Hop", "Wolkenhüpfen", "Skakanje po oblacima"), SKILL.focus),
];
