import React, { useCallback, useEffect, useMemo, useState } from "react";
import { sounds } from "./audio/sound";
import Celebration from "./components/Celebration";
import { GameChromeContext, type GameChrome } from "./components/GameShell";
import HomeScreen from "./components/HomeScreen";
import SettingsPanel from "./components/SettingsPanel";
import EffectsLayer, { AmbientLayer } from "./components/EffectsLayer";
import QuizGame from "./games/QuizGame";
import MemoryThemeGame from "./games/MemoryThemeGame";
import SortGame from "./games/SortGame";
import CountGame from "./games/CountGame";
import SpellGame from "./games/SpellGame";
import FindGame from "./games/FindGame";
import RisingPopGame from "./games/RisingPopGame";
import StickerSceneGame from "./games/StickerSceneGame";
import { MISSIONS, type GameId, type GroupId, type Mission } from "./data/content";
import { LangProvider, useLang } from "./data/LangContext";
import MemoryGame from "./games/MemoryGame";
import PicturePuzzleGame from "./games/PicturePuzzleGame";
import AnimalSoundsGame from "./games/AnimalSoundsGame";
import EchoPalsGame from "./games/EchoPalsGame";
import StoryStepsGame from "./games/StoryStepsGame";
import ColoringGame from "./games/ColoringGame";
import FeedDinoGame from "./games/FeedDinoGame";
import ShapeSorterGame from "./games/ShapeSorterGame";
import LetterTrainGame from "./games/LetterTrainGame";
import PatternPathGame from "./games/PatternPathGame";
import RoboCodeGame from "./games/RoboCodeGame";
import MathRocketGame from "./games/MathRocketGame";
import CloudHopGame from "./games/CloudHopGame";
import StickerStudioGame from "./games/StickerStudioGame";

const STORAGE_KEY = "learnplay-stars-v3";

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
    // Progress remains in memory when storage is unavailable.
  }
};

export type CompleteFn = (stars: number, opts?: { silent?: boolean }) => void;
export type GameProps = { onComplete: CompleteFn; onBack: () => void };

type View = "home" | GameId;

const Inner: React.FC = () => {
  const { lang } = useLang();
  const [view, setView] = useState<View>("home");
  const [missionId, setMissionId] = useState<GameId>("memory");
  const [category, setCategory] = useState<GroupId | null>(null);
  const [stars, setStars] = useState<Record<string, number>>(loadStars);
  const [celebration, setCelebration] = useState<{ game: GameId; stars: number } | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [soundOn, setSoundOn] = useState(sounds.isEnabled());
  const [voiceSpeed, setVoiceSpeed] = useState(sounds.getVoiceSpeed());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [backSignal, setBackSignal] = useState(0);

  const scrollTop = () => document.getElementById("root")?.scrollTo({ top: 0, behavior: "auto" });

  useEffect(() => {
    scrollTop();
    if (view === "home") sounds.stopVoice();
  }, [view]);

  // Android hardware-back bridge and Escape-like return from any view.
  useEffect(() => {
    const onRequestBack = () => {
      if (settingsOpen) {
        setSettingsOpen(false);
      } else if (view !== "home") {
        setBackSignal((n) => n + 1);
      } else {
        window.dispatchEvent(new Event("tala-home-back"));
      }
    };
    window.addEventListener("tala-request-back", onRequestBack);
    return () => window.removeEventListener("tala-request-back", onRequestBack);
  }, [view, settingsOpen]);

  const handleSelect = useCallback((m: Mission) => {
    sounds.stopVoice();
    setCelebration(null);
    setSettingsOpen(false);
    setMissionId(m.id);
    setPlayKey((k) => k + 1);
    setView(m.id);
    scrollTop();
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
      if (safe > 0 && !opts?.silent) setCelebration({ game: missionId, stars: safe });
    },
    [missionId]
  );

  const handleBack = useCallback(() => {
    sounds.stopVoice();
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

  const handleVoiceSpeed = useCallback(
    (speed: number) => {
      sounds.play("tap");
      sounds.setVoiceSpeed(speed);
      setVoiceSpeed(sounds.getVoiceSpeed());
      window.setTimeout(() => sounds.say("hello", lang), 120);
    },
    [lang]
  );

  const handleRestart = useCallback(() => {
    sounds.stopVoice();
    sounds.play("tap");
    setCelebration(null);
    setPlayKey((k) => k + 1);
    scrollTop();
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);

  const chrome = useMemo<GameChrome>(
    () => ({ onRestart: handleRestart, openSettings, backSignal }),
    [handleRestart, openSettings, backSignal]
  );

  const gp: GameProps = { onComplete: handleComplete, onBack: handleBack };
  const currentMission = MISSIONS.find((m) => m.id === missionId);
  const game = (() => {
    if (!currentMission) return null;
    const props = { ...gp, mission: currentMission };
    if (currentMission.engine === "quiz") return <QuizGame key={playKey} {...props} />;
    if (currentMission.engine === "memory") return <MemoryThemeGame key={playKey} {...props} />;
    if (currentMission.engine === "sort") return <SortGame key={playKey} {...props} />;
    if (currentMission.engine === "count") return <CountGame key={playKey} {...props} />;
    if (currentMission.engine === "spell") return <SpellGame key={playKey} {...props} />;
    if (currentMission.engine === "find") return <FindGame key={playKey} {...props} />;
    if (currentMission.engine === "pop") return <RisingPopGame key={playKey} {...props} />;
    if (currentMission.engine === "sticker") return <StickerSceneGame key={playKey} {...props} />;
    switch (currentMission.id) {
      case "memory": return <MemoryGame key={playKey} {...gp} />;
      case "picturePuzzle": return <PicturePuzzleGame key={playKey} {...gp} />;
      case "animals": return <AnimalSoundsGame key={playKey} {...gp} />;
      case "echo": return <EchoPalsGame key={playKey} {...gp} />;
      case "letterTrain": return <LetterTrainGame key={playKey} {...gp} />;
      case "storySteps": return <StoryStepsGame key={playKey} {...gp} />;
      case "shapeSorter": return <ShapeSorterGame key={playKey} {...gp} />;
      case "patternPath": return <PatternPathGame key={playKey} {...gp} />;
      case "feedDino": return <FeedDinoGame key={playKey} {...gp} />;
      case "roboCode": return <RoboCodeGame key={playKey} {...gp} />;
      case "mathRocket": return <MathRocketGame key={playKey} {...gp} />;
      case "coloring": return <ColoringGame key={playKey} {...gp} />;
      case "cloudHop": return <CloudHopGame key={playKey} {...gp} />;
      case "stickerStudio": return <StickerStudioGame key={playKey} {...gp} />;
      default: return null;
    }
  })();

  return (
    <>
      <AmbientLayer />
      {view === "home" && (
        <HomeScreen
          missionStars={stars}
          onSelect={handleSelect}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          onOpenSettings={openSettings}
          category={category}
          onCategoryChange={setCategory}
        />
      )}

      {view !== "home" && (
        <GameChromeContext.Provider value={chrome}>{game}</GameChromeContext.Provider>
      )}

      {settingsOpen && (
        <SettingsPanel
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          voiceSpeed={voiceSpeed}
          onChangeVoiceSpeed={handleVoiceSpeed}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <EffectsLayer />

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
