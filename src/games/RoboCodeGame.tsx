import React, { useEffect, useMemo, useRef, useState } from "react";
import GameShell from "../components/GameShell";
import StarRating from "../components/StarRating";
import { Burst, Confetti } from "../components/Effects";
import { useLang } from "../data/LangContext";
import { sounds } from "../audio/sound";
import { useViewport } from "../utils/viewport";
import { DIRS, Dir, LEVELS, parse, solve } from "./roboLevels";
import type { GameProps } from "../App";

const ARROW: Record<Dir, string> = { U: "⬆️", D: "⬇️", L: "⬅️", R: "➡️" };
const DIR_COLOR: Record<Dir, string> = { U: "#22c55e", D: "#f97316", L: "#3b82f6", R: "#a855f7" };
const STEP_MS = 600; // slow, easy to follow
const MILESTONES: Record<number, number> = { 6: 1, 13: 2, 19: 3 }; // level index -> stars
const CELL_ICON: Record<string, string> = { "#": "🪨", T: "🌳", "~": "🌊" };

type Status = "edit" | "running" | "bump" | "notThere" | "won";

const RoboCodeGame: React.FC<GameProps> = ({ onComplete, onBack }) => {
  const { lang, t } = useLang();
  const vp = useViewport();
  const landscape = vp.isLandscape && vp.w > 640;

  const [levelIdx, setLevelIdx] = useState(0);
  const level = useMemo(() => parse(LEVELS[levelIdx]), [levelIdx]);
  const shortest = useMemo(() => solve(level)!.length, [level]);
  const maxSlots = Math.min(18, shortest + 4);

  const [program, setProgram] = useState<Dir[]>([]);
  const [robot, setRobot] = useState<[number, number]>(level.start);
  const [collected, setCollected] = useState<number[]>([]);
  const [trail, setTrail] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<Status>("edit");
  const [bumpDir, setBumpDir] = useState<Dir | null>(null);
  const [hint, setHint] = useState<Dir | "remove" | null>(null);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [confetti, setConfetti] = useState(0);
  const [bestStars, setBestStars] = useState(0);

  const runId = useRef(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const say = (de: string, bs: string) => sounds.speak(lang === "de" ? de : bs, lang);

  // reset when the level changes
  useEffect(() => {
    clearTimers();
    runId.current++;
    setProgram([]);
    setRobot(level.start);
    setCollected([]);
    setTrail([]);
    setActive(-1);
    setStatus("edit");
    setHint(null);
    if (levelIdx === 0) say("Programmiere den Roboter! Tippe auf die Pfeile und dann auf Start.", "Programiraj robota! Tapni strelice, pa Start.");
    else if (level.stars.length) say("Sammle alle Sterne und fahre zur Batterie!", "Skupi sve zvijezde i idi do baterije!");
    else say("Bring den Roboter zur Batterie!", "Odvedi robota do baterije!");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelIdx]);

  const resetRobot = () => {
    setRobot(level.start);
    setCollected([]);
    setTrail([]);
    setActive(-1);
    setBumpDir(null);
  };

  const addCmd = (d: Dir) => {
    if (status === "running" || status === "won") return;
    if (program.length >= maxSlots) {
      sounds.play("error");
      return;
    }
    sounds.play("blip");
    setHint(null);
    if (status !== "edit") {
      resetRobot();
      setStatus("edit");
    }
    setProgram((p) => [...p, d]);
  };

  const removeCmd = (i: number) => {
    if (status === "running" || status === "won") return;
    sounds.play("flip");
    setHint(null);
    resetRobot();
    setStatus("edit");
    setProgram((p) => p.filter((_, j) => j !== i));
  };

  const clearAll = () => {
    if (status === "running") return;
    sounds.play("flip");
    resetRobot();
    setStatus("edit");
    setHint(null);
    setProgram([]);
  };

  // ---------------- running the program (one step every STEP_MS) ----------------
  const run = () => {
    if (status === "running" || program.length === 0) return;
    const id = ++runId.current;
    resetRobot();
    setHint(null);
    setStatus("running");
    sounds.play("beepboop");

    let pos: [number, number] = level.start;
    const got: number[] = [];

    const step = (i: number) => {
      if (runId.current !== id) return;
      if (i >= program.length) {
        const atGoal = pos[0] === level.goal[0] && pos[1] === level.goal[1];
        if (atGoal && got.length === level.stars.length) win();
        else {
          setActive(-1);
          setStatus("notThere");
          sounds.play("error");
          if (atGoal) say("Du hast noch nicht alle Sterne!", "Nisi skupio sve zvijezde!");
          else say("Noch nicht bei der Batterie. Versuch es nochmal!", "Još nisi kod baterije. Pokušaj opet!");
        }
        return;
      }
      setActive(i);
      const d = program[i];
      const nr = pos[0] + DIRS[d][0];
      const nc = pos[1] + DIRS[d][1];
      if (level.blocked(nr, nc)) {
        setBumpDir(d);
        setStatus("bump");
        sounds.play("bump");
        if (navigator.vibrate) navigator.vibrate(80);
        say("Hoppla! Da geht es nicht weiter.", "Ups! Tu se ne može.");
        return;
      }
      setTrail((tr) => [...tr, `${pos[0]},${pos[1]}`]);
      pos = [nr, nc];
      setRobot(pos);
      sounds.play("robotStep");
      const si = level.stars.findIndex(([r, c]) => r === nr && c === nc);
      if (si >= 0 && !got.includes(si)) {
        got.push(si);
        setCollected([...got]);
        later(() => {
          sounds.play("coin");
          setBursts((b) => [...b, { id: Date.now(), x: nc, y: nr }]);
        }, 250);
      }
      later(() => step(i + 1), STEP_MS);
    };
    later(() => step(0), 350);
  };

  const win = () => {
    setActive(-1);
    setStatus("won");
    sounds.play("powerup");
    later(() => {
      sounds.play("tada");
      setConfetti(Date.now());
    }, 450);
    say("Geschafft! Der Roboter ist aufgeladen!", "Bravo! Robot je napunjen!");
    const ms = MILESTONES[levelIdx];
    if (ms && ms > bestStars) {
      setBestStars(ms);
      later(() => onComplete(ms, `Level ${levelIdx + 1}`, { silent: ms < 3 }), 1500);
    }
  };

  // ---------------- hint: simulate program, then BFS from where it ends ----------------
  const showHint = () => {
    if (status === "running") return;
    let pos = level.start;
    let mask = 0;
    for (const d of program) {
      const nr = pos[0] + DIRS[d][0];
      const nc = pos[1] + DIRS[d][1];
      if (level.blocked(nr, nc)) {
        setHint("remove");
        sounds.play("sparkle");
        return;
      }
      pos = [nr, nc];
      const si = level.stars.findIndex(([r, c]) => r === nr && c === nc);
      if (si >= 0) mask |= 1 << si;
    }
    const rest = solve(level, { r: pos[0], c: pos[1], mask });
    sounds.play("sparkle");
    if (!rest || rest.length === 0) setHint(null);
    else if (program.length + rest.length > maxSlots) setHint("remove");
    else setHint(rest[0]);
  };

  // ---------------- layout ----------------
  const ctrlW = landscape ? Math.min(420, vp.w * 0.42) : vp.w - 32;
  const gridAvailW = landscape ? vp.w - ctrlW - 60 : vp.w - 40;
  const gridAvailH = landscape ? vp.h - 110 : vp.h - 390;
  const cell = Math.floor(Math.max(40, Math.min(gridAvailW / level.cols, gridAvailH / level.rows, vp.isTablet ? 110 : 84)));
  const arrowSize = Math.max(64, Math.min(vp.isTablet ? 100 : 82, (ctrlW - 40) / 4));
  const slot = Math.max(38, Math.min(52, (ctrlW - 20) / 9));

  const robotStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: cell,
    height: cell,
    display: "grid",
    placeItems: "center",
    fontSize: cell * 0.7,
    transform: `translate(${robot[1] * cell}px, ${robot[0] * cell}px)`,
    transition: `transform ${STEP_MS * 0.7}ms cubic-bezier(.4,1.4,.6,1)`,
    zIndex: 3,
    pointerEvents: "none",
  };

  const won = status === "won";

  return (
    <GameShell current={levelIdx + 1} total={LEVELS.length} score={0} onBack={onBack}>
      <Confetti seed={confetti} emojis={["🤖", "⚡", "⭐"]} />
      <div
        style={{
          display: "flex",
          flexDirection: landscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          width: "100%",
          maxWidth: 1200,
        }}
      >
        {/* ---------- board ---------- */}
        <div
          style={{
            position: "relative",
            width: cell * level.cols + 16,
            height: cell * level.rows + 16,
            padding: 8,
            borderRadius: 22,
            background: "linear-gradient(180deg, #86efac, #4ade80)",
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            flexShrink: 0,
          }}
        >
          <div style={{ position: "relative", width: cell * level.cols, height: cell * level.rows }}>
            {LEVELS[levelIdx].map((row, r) =>
              [...row].map((ch, c) => {
                const starIdx = level.stars.findIndex(([sr, sc]) => sr === r && sc === c);
                const visited = trail.includes(`${r},${c}`);
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      position: "absolute",
                      left: c * cell,
                      top: r * cell,
                      width: cell,
                      height: cell,
                      display: "grid",
                      placeItems: "center",
                      fontSize: cell * 0.62,
                      background: ch === "~" ? "#38bdf8" : (r + c) % 2 ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.32)",
                      borderRadius: 10,
                      boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
                    }}
                  >
                    {visited && <span style={{ position: "absolute", fontSize: cell * 0.28, opacity: 0.45 }}>👣</span>}
                    {CELL_ICON[ch]}
                    {ch === "G" && (
                      <span className={won ? "glowPulse" : "bob"} style={{ position: "relative" }}>
                        {won ? "⚡" : "🔋"}
                      </span>
                    )}
                    {starIdx >= 0 && !collected.includes(starIdx) && (
                      <span className="twinkle" style={{ animationDuration: "1.4s" }}>
                        ⭐
                      </span>
                    )}
                  </div>
                );
              })
            )}

            {/* robot */}
            <div style={robotStyle}>
              <span
                key={status + (bumpDir ?? "")}
                className={won ? "dance" : status === "bump" ? "shakeHard" : status === "running" ? "bob" : undefined}
                style={{ display: "inline-block", filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.3))" }}
              >
                🤖
              </span>
              {status === "bump" && <span style={{ position: "absolute", top: -cell * 0.2, fontSize: cell * 0.35 }}>💫</span>}
            </div>

            {bursts.map((b) => (
              <Burst key={b.id} x={b.x * cell + cell / 2} y={b.y * cell + cell / 2} color="#facc15" emoji="✨" count={8} radius={cell * 0.9} />
            ))}
          </div>
        </div>

        {/* ---------- controls ---------- */}
        <div style={{ width: ctrlW, display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
          {/* program strip */}
          <div
            style={{
              width: "100%",
              minHeight: slot + 20,
              padding: 10,
              borderRadius: 18,
              background: "rgba(255,255,255,0.06)",
              border: `2px ${status === "bump" || status === "notThere" ? "solid #f97316" : "dashed rgba(255,255,255,0.25)"}`,
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              alignItems: "center",
            }}
          >
            {program.map((d, i) => {
              const isActive = i === active;
              const isBad = (status === "bump" && i === active) || (hint === "remove" && i === program.length - 1);
              return (
                <button
                  key={i}
                  onClick={() => removeCmd(i)}
                  className={isActive ? "pop" : undefined}
                  style={{
                    width: slot,
                    height: slot,
                    borderRadius: 12,
                    fontSize: slot * 0.55,
                    background: isBad ? "#fecaca" : isActive ? "#fef08a" : `${DIR_COLOR[d]}33`,
                    border: `3px solid ${isBad ? "#ef4444" : isActive ? "#facc15" : DIR_COLOR[d]}`,
                    transform: isActive ? "scale(1.15)" : "scale(1)",
                    transition: "transform 0.15s",
                  }}
                >
                  {ARROW[d]}
                </button>
              );
            })}
            {Array.from({ length: Math.max(0, maxSlots - program.length) }, (_, i) => (
              <span
                key={`e${i}`}
                style={{
                  width: slot,
                  height: slot,
                  borderRadius: 12,
                  border: "2px dashed rgba(255,255,255,0.15)",
                  display: "inline-block",
                }}
              />
            ))}
          </div>

          {/* arrows */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, width: "100%" }}>
            {(["L", "U", "D", "R"] as Dir[]).map((d) => (
              <button
                key={d}
                onClick={() => addCmd(d)}
                className={hint === d ? "bounce" : undefined}
                aria-label={d}
                style={{
                  height: arrowSize,
                  borderRadius: 20,
                  fontSize: arrowSize * 0.5,
                  background: `linear-gradient(180deg, ${DIR_COLOR[d]}, ${DIR_COLOR[d]}bb)`,
                  border: hint === d ? "4px solid #fef08a" : "3px solid rgba(255,255,255,0.35)",
                  boxShadow: hint === d ? "0 0 24px #fef08a" : "0 8px 16px rgba(0,0,0,0.35)",
                  opacity: status === "running" || won ? 0.5 : 1,
                }}
              >
                {ARROW[d]}
              </button>
            ))}
          </div>

          {/* run / clear / hint  or  next level */}
          {!won ? (
            <div style={{ display: "flex", gap: 10, width: "100%" }}>
              <button
                onClick={run}
                disabled={program.length === 0 || status === "running"}
                className={program.length >= shortest && status === "edit" ? "glowPulse" : undefined}
                style={{
                  flex: 2,
                  height: arrowSize * 0.9,
                  borderRadius: 20,
                  fontSize: "1.8rem",
                  fontWeight: 900,
                  color: "white",
                  background: "linear-gradient(180deg, #22c55e, #15803d)",
                  border: "3px solid rgba(255,255,255,0.35)",
                  opacity: program.length === 0 || status === "running" ? 0.5 : 1,
                }}
              >
                ▶️ {t.roboCode.run}
              </button>
              <button
                onClick={showHint}
                aria-label="hint"
                style={{ flex: 1, height: arrowSize * 0.9, borderRadius: 20, fontSize: "1.8rem", background: "rgba(250,204,21,0.25)", border: "3px solid #facc15" }}
              >
                💡
              </button>
              <button
                onClick={clearAll}
                aria-label="clear"
                style={{ flex: 1, height: arrowSize * 0.9, borderRadius: 20, fontSize: "1.8rem", background: "rgba(255,255,255,0.08)", border: "3px solid rgba(255,255,255,0.25)" }}
              >
                🗑️
              </button>
            </div>
          ) : (
            <div className="pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <h2 style={{ color: "#ffe66d", fontSize: "1.9rem" }}>{t.roboCode.great}</h2>
              {bestStars > 0 && <StarRating stars={bestStars} />}
              {levelIdx < LEVELS.length - 1 ? (
                <button className="btn btn-green bounce" style={{ fontSize: "1.5rem", padding: "14px 36px" }} onClick={() => setLevelIdx(levelIdx + 1)}>
                  {t.roboCode.next} ➡️
                </button>
              ) : (
                <button className="btn btn-orange" style={{ fontSize: "1.4rem", padding: "14px 36px" }} onClick={() => setLevelIdx(0)}>
                  🔄 {t.roboCode.again}
                </button>
              )}
            </div>
          )}

          <div style={{ color: "#94a3b8", fontSize: "0.95rem", textAlign: "center" }}>
            {program.length} / {maxSlots} · {t.roboCode.help}
          </div>
        </div>
      </div>
    </GameShell>
  );
};

export default RoboCodeGame;
