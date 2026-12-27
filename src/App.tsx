import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "./audio/sound";
import { releaseMic } from "./audio/mic";
import Celebration from "./components/Celebration";
import { GameChromeContext, type GameChrome } from "./components/GameShell";
import HomeScreen from "./components/HomeScreen";
import SettingsPanel from "./components/SettingsPanel";
import EffectsLayer, { AmbientLayer } from "./components/EffectsLayer";
import BottomNav, { type Tab } from "./components/BottomNav";
import StickerAlbum from "./components/StickerAlbum";
import BadgesScreen from "./components/BadgesScreen";
import ParentsCorner from "./components/ParentsCorner";
import GiftModal from "./components/GiftModal";
import QuizGame from "./games/QuizGame";
import MemoryThemeGame from "./games/MemoryThemeGame";
import SortGame from "./games/SortGame";
import CountGame from "./games/CountGame";
import SpellGame from "./games/SpellGame";
import FindGame from "./games/FindGame";
import RisingPopGame from "./games/RisingPopGame";
import StickerSceneGame from "./games/StickerSceneGame";
import SayItGame from "./games/SayItGame";
import SoundSpotGame from "./games/SoundSpotGame";
import SoundHuntGame from "./games/SoundHuntGame";
import MouthGymGame from "./games/MouthGymGame";
import BlowGame from "./games/BlowGame";
import SyllableDrumGame from "./games/SyllableDrumGame";
import ShoppingListGame from "./games/ShoppingListGame";
import WhereIsGame from "./games/WhereIsGame";
import { findMission, type GameId, type GroupId, type Mission } from "./data/content";
import { LangProvider, useLang } from "./data/LangContext";
import {
  claimDaily, completeGame, loadProgress, resetProgress, saveProgress, dailyPlan,
  type Practice, type Progress, type Reward,
  gameLevel,
  withLevel,
} from "./data/progress";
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
import QuickCatchGame from "./games/QuickCatchGame";
import BeeFlightGame from "./games/BeeFlightGame";
import MazeGame from "./games/MazeGame";
import TraceGame from "./games/TraceGame";
import LetterPopGame from "./games/LetterPopGame";
import ConnectDotsGame from "./games/ConnectDotsGame";
import SizeOrderGame from "./games/SizeOrderGame";
import SpotDiffGame from "./games/SpotDiffGame";
import PicSudokuGame from "./games/PicSudokuGame";
import WhatsMissingGame from "./games/WhatsMissingGame";
import BingoGame from "./games/BingoGame";
import RunnerGame from "./games/RunnerGame";
import FruitCatchGame from "./games/FruitCatchGame";
import FishingGame from "./games/FishingGame";
import PizzaChefGame from "./games/PizzaChefGame";
import DressUpGame from "./games/DressUpGame";
import BathTimeGame from "./games/BathTimeGame";
import DrawingGame from "./games/DrawingGame";
import MusicMakerGame from "./games/MusicMakerGame";

export type CompleteFn = (stars: number, opts?: { silent?: boolean; practice?: Practice }) => void;
export type GameProps = { onComplete: CompleteFn; onBack: () => void; level?: number };

type View = "tabs" | "game";

const Inner: React.FC = () => {
  const { lang } = useLang();
  const [view, setView] = useState<View>("tabs");
  const [tab, setTab] = useState<Tab>("play");
  const [missionId, setMissionId] = useState<GameId>("memory");
  const [category, setCategory] = useState<GroupId | null>(null);
  const [soundId, setSoundId] = useState<string | null>(null);
  const [progress, setProgressState] = useState<Progress>(loadProgress);
  const [celebration, setCelebration] = useState<{ game: GameId; reward: Reward } | null>(null);
  const [gift, setGift] = useState<{ sticker: string | null; badges: string[] } | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [soundOn, setSoundOn] = useState(sounds.isEnabled());
  const [voiceSpeed, setVoiceSpeed] = useState(sounds.getVoiceSpeed());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [backSignal, setBackSignal] = useState(0);
  const progressRef = useRef(progress);

  const setProgress = useCallback((next: Progress) => {
    progressRef.current = next;
    setProgressState(next);
    saveProgress(next);
  }, []);

  useEffect(() => {
    if (view !== "game") { sounds.stopVoice(); releaseMic(); }
  }, [view]);

  // Android hardware-back bridge and Escape-like return from any view.
  useEffect(() => {
    const onRequestBack = () => {
      if (settingsOpen) setSettingsOpen(false);
      else if (gift) setGift(null);
      else if (view === "game") setBackSignal((n) => n + 1);
      else if (tab !== "play") setTab("play");
      else window.dispatchEvent(new Event("tala-home-back"));
    };
    window.addEventListener("tala-request-back", onRequestBack);
    return () => window.removeEventListener("tala-request-back", onRequestBack);
  }, [view, settingsOpen, tab, gift]);

  const handleSelect = useCallback((m: Mission) => {
    sounds.stopVoice();
    setCelebration(null);
    setSettingsOpen(false);
    setMissionId(m.id);
    setPlayKey((k) => k + 1);
    setView("game");
  }, []);

  const handleComplete = useCallback<CompleteFn>(
    (earned, opts) => {
      const safe = Math.max(0, Math.min(3, Math.round(earned)));
      const current = progressRef.current;
      if (opts?.silent) {
        // Mid-game milestones only keep the best stars; the real finish counts the play.
        if (safe > (current.stars[missionId] ?? 0)) setProgress({ ...current, stars: { ...current.stars, [missionId]: safe } });
        return;
      }
      const { next, reward } = completeGame(current, missionId, Math.max(1, safe), lang, opts?.practice);
      setProgress(next);
      setCelebration({ game: missionId, reward });
    },
    [missionId, lang, setProgress]
  );

  const handleBack = useCallback(() => {
    sounds.stopVoice();
    setCelebration(null);
    setView("tabs");
  }, []);

  const handleAgain = useCallback(() => {
    sounds.stopVoice();
    sounds.play("tap");
    setCelebration(null);
    setPlayKey((k) => k + 1);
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
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);

  const openGift = useCallback(() => {
    const { next, sticker, badges } = claimDaily(progressRef.current, lang);
    if (next === progressRef.current) return;
    setProgress(next);
    sounds.play("finish");
    setGift({ sticker, badges });
  }, [lang, setProgress]);

  const chrome = useMemo<GameChrome>(
    () => ({ onRestart: handleRestart, openSettings, backSignal }),
    [handleRestart, openSettings, backSignal]
  );

  // The next unfinished daily activity, offered from the celebration card.
  const nextDaily = useMemo(() => {
    if (!celebration) return null;
    const done = progress.daily.done;
    return dailyPlan(lang).find((m) => !done.includes(m.id) && m.id !== celebration.game) ?? null;
  }, [celebration, progress.daily.done, lang]);

  // The level is fixed when a game opens, so finishing it never reshuffles the board.
  const openLevel = useMemo(() => gameLevel(progressRef.current, missionId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [missionId, playKey, view]);
  const gp: GameProps = { onComplete: handleComplete, onBack: handleBack, level: openLevel };
  const currentMission = useMemo(() => {
    const base = findMission(missionId);
    return base ? withLevel(base, openLevel) : undefined;
  }, [missionId, openLevel]);
  const game = (() => {
    if (!currentMission || view !== "game") return null;
    const props = { ...gp, mission: currentMission };
    switch (currentMission.engine) {
      case "quiz": return <QuizGame key={playKey} {...props} />;
      case "memory": return <MemoryThemeGame key={playKey} {...props} />;
      case "sort": return <SortGame key={playKey} {...props} />;
      case "count": return <CountGame key={playKey} {...props} />;
      case "spell": return <SpellGame key={playKey} {...props} />;
      case "find": return <FindGame key={playKey} {...props} />;
      case "pop": return <RisingPopGame key={playKey} {...props} />;
      case "sticker": return <StickerSceneGame key={playKey} {...props} />;
      case "say": return <SayItGame key={playKey} {...props} />;
      case "spot": return <SoundSpotGame key={playKey} {...props} />;
      case "hunt": return <SoundHuntGame key={playKey} {...props} />;
      case "mouth": return <MouthGymGame key={playKey} {...props} />;
      case "blow": return <BlowGame key={playKey} {...props} />;
      case "drum": return <SyllableDrumGame key={playKey} {...props} />;
      case "shop": return <ShoppingListGame key={playKey} {...props} />;
      case "where": return <WhereIsGame key={playKey} {...props} />;
      case "catch": return <QuickCatchGame key={playKey} {...props} />;
      default: break;
    }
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
      case "beeFlight": return <BeeFlightGame key={playKey} {...gp} />;
      case "maze": return <MazeGame key={playKey} {...gp} />;
      case "letterTrace": return <TraceGame key={playKey} kind="letters" {...gp} />;
      case "numberTrace": return <TraceGame key={playKey} kind="numbers" {...gp} />;
      case "letterPop": return <LetterPopGame key={playKey} {...gp} />;
      case "connectDots": return <ConnectDotsGame key={playKey} {...gp} />;
      case "sizeOrder": return <SizeOrderGame key={playKey} {...gp} />;
      case "spotDiff": return <SpotDiffGame key={playKey} {...gp} />;
      case "picSudoku": return <PicSudokuGame key={playKey} {...gp} />;
      case "whatsMissing": return <WhatsMissingGame key={playKey} {...gp} />;
      case "bingo": return <BingoGame key={playKey} {...gp} />;
      case "runner": return <RunnerGame key={playKey} {...gp} />;
      case "fruitCatch": return <FruitCatchGame key={playKey} {...gp} />;
      case "fishing": return <FishingGame key={playKey} {...gp} />;
      case "pizzaChef": return <PizzaChefGame key={playKey} {...gp} />;
      case "dressUp": return <DressUpGame key={playKey} {...gp} />;
      case "bathTime": return <BathTimeGame key={playKey} {...gp} />;
      case "drawing": return <DrawingGame key={playKey} {...gp} />;
      case "musicMaker": return <MusicMakerGame key={playKey} {...gp} />;
      default: return null;
    }
  })();

  return (
    <>
      <AmbientLayer />
      {view === "tabs" && (
        <div className="app-tabs">
          <div className="app-tab-body">
            {tab === "play" && (
              <HomeScreen
                progress={progress}
                onSelect={handleSelect}
                soundOn={soundOn}
                onToggleSound={handleToggleSound}
                onOpenSettings={openSettings}
                category={category}
                onCategoryChange={(c) => { setCategory(c); setSoundId(null); }}
                soundId={soundId}
                onSoundChange={setSoundId}
                onOpenGift={openGift}
              />
            )}
            {tab === "stickers" && <StickerAlbum progress={progress} />}
            {tab === "badges" && <BadgesScreen progress={progress} />}
            {tab === "parents" && (
              <ParentsCorner
                progress={progress}
                onReset={() => setProgress(resetProgress())}
                onOpenSettings={openSettings}
                onSelect={handleSelect}
              />
            )}
          </div>
          <BottomNav tab={tab} onChange={(t) => { sounds.play("tap"); setTab(t); }} progress={progress} />
        </div>
      )}

      {view === "game" && <GameChromeContext.Provider value={chrome}>{game}</GameChromeContext.Provider>}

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
          reward={celebration.reward}
          nextDaily={nextDaily}
          onAgain={handleAgain}
          onNext={(m) => { setCelebration(null); handleSelect(m); }}
          onHome={() => {
            sounds.stopVoice();
            sounds.play("tap");
            setCelebration(null);
            setView("tabs");
          }}
        />
      )}

      {gift && (
        <GiftModal
          sticker={gift.sticker}
          badges={gift.badges}
          onClose={() => { sounds.play("tap"); setGift(null); }}
          onAlbum={() => { sounds.play("tap"); setGift(null); setTab("stickers"); }}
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
