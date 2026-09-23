import React, { useState, useCallback, useEffect } from "react";
import { LangProvider, useLang } from "./data/LangContext";
import { Mission } from "./data/gameData";
import HomeScreen from "./components/HomeScreen";
import MemoryGame from "./games/MemoryGame";
import PuzzleGame from "./games/PuzzleGame";
import PhotoPuzzleGame from "./games/PhotoPuzzleGame";
import RunnerGame from "./games/RunnerGame";
import FeedDinoGame from "./games/FeedDinoGame";
import BalloonGame from "./games/BalloonGame";
import ColoringGame from "./games/ColoringGame";
import RoboCodeGame from "./games/RoboCodeGame";
import AnimalSoundsGame from "./games/AnimalSoundsGame";
import ShapeSorterGame from "./games/ShapeSorterGame";
import LetterTrainGame from "./games/LetterTrainGame";
import MathRocketGame from "./games/MathRocketGame";
import { sounds } from "./audio/sound";
import StarRating from "./components/StarRating";
import { Confetti } from "./components/Effects";

const STORAGE_KEY = "dinobot-stars-v2";
const load = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};
const save = (data: Record<string, number>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
};

/**
 * Every game gets this callback.
 * silent: true => only save the stars (milestone in a long game, the game shows its own effect)
 */
export type CompleteFn = (stars: number, detail?: string, opts?: { silent?: boolean }) => void;
export type GameProps = { onComplete: CompleteFn; onBack: () => void };

type View = "home" | Mission["game"];

const Inner: React.FC = () => {
  const { t } = useLang();
  const [view, setView] = useState<View>("home");
  const [missionId, setMissionId] = useState("");
  const [stars, setStars] = useState<Record<string, number>>(load);
  const [celebration, setCelebration] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [lastEarned, setLastEarned] = useState(0);

  const handleSelect = useCallback((m: Mission) => {
    sounds.play("tap");
    setMissionId(m.id);
    setView(m.game);
  }, []);

  const handleComplete = useCallback<CompleteFn>(
    (earned, _detail, opts) => {
      setStars((prev) => {
        if ((prev[missionId] ?? 0) >= earned) return prev;
        const updated = { ...prev, [missionId]: earned };
        save(updated);
        return updated;
      });

      if (earned > 0 && !opts?.silent) {
        setLastEarned(earned);
        sounds.play("tada");
        setConfetti(Date.now());
        setCelebration(true);
      }
    },
    [missionId]
  );

  // opening a game from further down the home list must not start scrolled down
  useEffect(() => {
    document.getElementById("root")?.scrollTo(0, 0);
    if (view === "home") sounds.stopEngine();
  }, [view]);

  const handleBack = useCallback(() => {
    sounds.play("tap");
    setCelebration(false);
    setView("home");
  }, []);
  const gp: GameProps = { onComplete: handleComplete, onBack: handleBack };

  return (
    <>
      <Confetti seed={confetti} emojis={["⭐", "🦖", "🎈"]} />

      {celebration && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(4px)",
            padding: 16,
          }}
        >
          <div className="pop" style={{ textAlign: "center", width: "min(420px, 100%)" }}>
            <div className="bounce" style={{ fontSize: "clamp(3.5rem, 12vw, 5rem)", marginBottom: 8 }}>
              🎉
            </div>

            <h2
              style={{
                fontFamily: "Fredoka One,cursive",
                fontSize: "clamp(1.8rem, 7vw, 2.4rem)",
                background: "linear-gradient(135deg,#ff6b35,#ffe66d)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                margin: 0,
              }}
            >
              {t.claimStars}
            </h2>

            <div style={{ marginTop: 18, display: "flex", justifyContent: "center", transform: "scale(1.9)" }}>
              <StarRating stars={lastEarned} />
            </div>

            <div style={{ height: 32 }} />

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-muted" style={{ minWidth: 120 }} onClick={() => setCelebration(false)}>
                👍 OK
              </button>
              <button
                className="btn btn-yellow"
                style={{ minWidth: 120 }}
                onClick={() => {
                  setCelebration(false);
                  setView("home");
                }}
              >
                🏠 {t.academy}
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "home" && <HomeScreen missionStars={stars} onSelect={handleSelect} />}
      {view === "memory" && <MemoryGame {...gp} />}
      {view === "puzzle" && <PuzzleGame {...gp} />}
      {view === "photoPuzzle" && <PhotoPuzzleGame {...gp} />}
      {view === "runner" && <RunnerGame {...gp} />}
      {view === "feedDino" && <FeedDinoGame {...gp} />}
      {view === "balloons" && <BalloonGame {...gp} />}
      {view === "coloring" && <ColoringGame {...gp} />}
      {view === "roboCode" && <RoboCodeGame {...gp} />}
      {view === "animals" && <AnimalSoundsGame {...gp} />}
      {view === "shapeSorter" && <ShapeSorterGame {...gp} />}
      {view === "letterTrain" && <LetterTrainGame {...gp} />}
      {view === "mathRocket" && <MathRocketGame {...gp} />}
    </>
  );
};

const App: React.FC = () => (
  <LangProvider>
    <Inner />
  </LangProvider>
);

export default App;
