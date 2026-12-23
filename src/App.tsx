import React, { useCallback, useEffect, useState } from "react";
import { sounds } from "./audio/sound";
import Celebration from "./components/Celebration";
import HomeScreen from "./components/HomeScreen";
import type { GameId, Mission } from "./data/content";
import { LangProvider, useLang } from "./data/LangContext";
import MemoryGame from "./games/MemoryGame";
import PicturePuzzleGame from "./games/PicturePuzzleGame";
import AnimalSoundsGame from "./games/AnimalSoundsGame";
import SyllableGardenGame from "./games/SyllableGardenGame";
import CloudHopGame from "./games/CloudHopGame";
import ColoringGame from "./games/ColoringGame";
import FeedDinoGame from "./games/FeedDinoGame";
import BalloonGame from "./games/BalloonGame";
import ShapeSorterGame from "./games/ShapeSorterGame";
import LetterTrainGame from "./games/LetterTrainGame";
import RoboCodeGame from "./games/RoboCodeGame";
import MathRocketGame from "./games/MathRocketGame";

const STORAGE_KEY = "tala-stars-v1";

const loadStars = (): Record<string, number> => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (!raw || typeof raw !== "object") return {};
    return Object.fromEntries(
      Object.entries(raw).filter(
        (entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1])
      )
    );
  } catch {
    return {};
  }
};

const saveStars = (data: Record<string, number>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Progress simply remains in memory if storage is unavailable.
  }
};

export type CompleteFn = (stars: number, opts?: { silent?: boolean }) => void;
export type GameProps = { onComplete: CompleteFn; onBack: () => void };

type View = "home" | GameId;

const Inner: React.FC = () => {
  const { lang } = useLang();
  const [view, setView] = useState<View>("home");
  const [missionId, setMissionId] = useState<GameId>("memory");
  const [stars, setStars] = useState<Record<string, number>>(loadStars);
  const [celebration, setCelebration] = useState<{ game: GameId; stars: number } | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [soundOn, setSoundOn] = useState(sounds.isEnabled());
  const [slowVoice, setSlowVoice] = useState(sounds.isSlowVoice());

  const scrollTop = () => {
    const root = document.getElementById("root");
    if (root) root.scrollTo({ top: 0, behavior: "auto" });
  };

  useEffect(() => {
    scrollTop();
    if (view === "home") sounds.stopVoice();
  }, [view]);

  const handleSelect = useCallback((m: Mission) => {
    sounds.stopVoice();
    sounds.play("tap");
    setCelebration(null);
    setMissionId(m.id);
    setPlayKey((k) => k + 1);
    setView(m.id);
  }, []);

  const handleComplete = useCallback<CompleteFn>(
    (earned, opts) => {
      const safe = Math.max(0, Math.min(3, Math.round(earned)));
      if (safe > 0) {
        setStars((prev) => {
          if ((prev[missionId] ?? 0) >= safe) return prev;
          const next = { ...prev, [missionId]: safe };
          saveStars(next);
          return next;
        });
      }
      if (safe > 0 && !opts?.silent) {
        setCelebration({ game: missionId, stars: safe });
      }
    },
    [missionId]
  );

  const handleBack = useCallback(() => {
    sounds.stopVoice();
    sounds.play("tap");
    setCelebration(null);
    setView("home");
  }, []);

  const handleAgain = useCallback(() => {
    sounds.stopVoice();
    sounds.play("tap");
    setCelebration(null);
    setPlayKey((k) => k + 1);
    scrollTop();
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !soundOn;
    if (!next) sounds.stopVoice();
    sounds.setEnabled(next);
    setSoundOn(next);
    if (next) sounds.play("success");
  }, [soundOn]);

  const handleToggleSlowVoice = useCallback(() => {
    const next = !slowVoice;
    sounds.setSlowVoice(next);
    setSlowVoice(next);
    sounds.play("tap");
    sounds.say("hello", lang);
  }, [slowVoice, lang]);

  const gp: GameProps = { onComplete: handleComplete, onBack: handleBack };

  return (
    <>
      {view === "home" && (
        <HomeScreen
          missionStars={stars}
          onSelect={handleSelect}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          slowVoice={slowVoice}
          onToggleSlowVoice={handleToggleSlowVoice}
        />
      )}
      {view === "memory" && <MemoryGame key={playKey} {...gp} />}
      {view === "picturePuzzle" && <PicturePuzzleGame key={playKey} {...gp} />}
      {view === "animals" && <AnimalSoundsGame key={playKey} {...gp} />}
      {view === "syllable" && <SyllableGardenGame key={playKey} {...gp} />}
      {view === "cloudHop" && <CloudHopGame key={playKey} {...gp} />}
      {view === "coloring" && <ColoringGame key={playKey} {...gp} />}
      {view === "feedDino" && <FeedDinoGame key={playKey} {...gp} />}
      {view === "balloons" && <BalloonGame key={playKey} {...gp} />}
      {view === "shapeSorter" && <ShapeSorterGame key={playKey} {...gp} />}
      {view === "letterTrain" && <LetterTrainGame key={playKey} {...gp} />}
      {view === "roboCode" && <RoboCodeGame key={playKey} {...gp} />}
      {view === "mathRocket" && <MathRocketGame key={playKey} {...gp} />}

      {celebration && (
        <Celebration
          stars={celebration.stars}
          game={celebration.game}
          onAgain={handleAgain}
          onHome={() => {
            sounds.stopVoice();
            sounds.play("tap");
            setCelebration(null);
            setView("home");
          }}
        />
      )}
    </>
  );
};

const App: React.FC = () => (
  <LangProvider>
    <Inner />
  </LangProvider>
);

export default App;
