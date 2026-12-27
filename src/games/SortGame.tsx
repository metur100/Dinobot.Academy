import React, { useEffect, useMemo, useRef, useState } from "react";
import { sounds } from "../audio/sound";
import GameShell from "../components/GameShell";
import Picto from "../components/Picto";
import { IconCheck, IconSparkle } from "../components/Icons";
import Scene, { isScene } from "../components/art/Scenes";
import type { GameProps } from "../App";
import type { LocalizedText, Mission } from "../data/content";
import { useLang } from "../data/LangContext";
import { dragProps } from "../utils/drag";
import { shuffle } from "../utils/shuffle";

interface Bin { title: LocalizedText; icon: string; scene?: string; items: string[]; }
interface Config { sets: Bin[]; perBin?: number; }

const SortGame: React.FC<GameProps & { mission: Mission }> = ({ mission, onComplete, onBack }) => {
  const { t, lang, word } = useLang();
  const config = mission.config as Config;
  const items = useMemo(() => {
    // A fresh mix every round when a basket has more pictures than it needs.
    const pairs = config.sets.flatMap((bin, binIndex) =>
      shuffle([...bin.items]).slice(0, config.perBin ?? bin.items.length).map((id) => ({ id, bin: binIndex, key: `${binIndex}-${id}` })));
    return shuffle(pairs);
  }, [config]);
  const total = items.length;
  const [remaining, setRemaining] = useState(items);
  const [placed, setPlaced] = useState<Record<number, string[]>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongBin, setWrongBin] = useState<number | null>(null);
  const [wrongItem, setWrongItem] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const placedCount = total - remaining.length;
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const tryPlace = (key: string | null, binId: string | null) => {
    if (!key || locked) return;
    const binIndex = binId?.startsWith("sort-bin-") ? Number(binId.slice(9)) : null;
    if (binIndex === null || Number.isNaN(binIndex)) { setSelected(key); sounds.play("tap"); return; }
    const item = remaining.find((i) => i.key === key);
    if (!item) return;
    if (item.bin !== binIndex) {
      sounds.play("soft");
      setWrongBin(binIndex);
      setWrongItem(key);
      setSelected(null);
      setLocked(true);
      later(() => { setWrongBin(null); setWrongItem(null); setLocked(false); }, 520);
      return;
    }
    const nextRemaining = remaining.filter((i) => i.key !== key);
    setRemaining(nextRemaining);
    setPlaced((prev) => ({ ...prev, [binIndex]: [...(prev[binIndex] ?? []), key] }));
    setSelected(null);
    sounds.play("success");
    sounds.play("sparkle");
    const nextCount = placedCount + 1;
    if (nextCount >= total) {
      setLocked(true);
      later(() => onComplete(3), 760);
      return;
    }
    if (nextCount === Math.ceil(total / 3)) onComplete(1, { silent: true });
    if (nextCount === Math.ceil((2 * total) / 3)) onComplete(2, { silent: true });
  };

  const pick = (key: string) => { sounds.play("tap"); setSelected((prev) => (prev === key ? null : key)); };

  return (
    <GameShell mission={mission} current={Math.min(placedCount + 1, total)} total={total} onBack={onBack}>
      <div className="sort-stage">
        <div className={`sort-bins sort-bins--${config.sets.length}`}>
          {config.sets.map((bin, index) => (
            <button
              key={bin.icon + index}
              type="button"
              className={["sort-bin", bin.scene && isScene(bin.scene) ? "sort-bin--scene" : "", selected ? "is-ready" : "", wrongBin === index ? "is-wrong" : "", placed[index]?.length ? "has-items" : ""].join(" ")}
              data-drop={`sort-bin-${index}`}
              onClick={() => { if (selected) tryPlace(selected, `sort-bin-${index}`); }}
              style={{ "--bin-index": index } as React.CSSProperties}
            >
              {bin.scene && isScene(bin.scene)
                ? <Scene id={bin.scene} className="sort-bin-scene" />
                : <span className="sort-bin-icon"><Picto id={bin.icon} /></span>}
              {bin.scene && isScene(bin.scene) && (
                <span className="sort-bin-placed" aria-hidden="true">
                  {(placed[index] ?? []).map((key, n) => (
                    <span key={key} className="sort-bin-sticker" style={{ "--n": n, "--tilt": `${((n * 37) % 21) - 10}deg` } as React.CSSProperties}>
                      <Picto id={key.slice(key.indexOf("-") + 1)} />
                    </span>
                  ))}
                </span>
              )}
              <span className="sort-bin-label">{bin.title[lang]}</span>
              <span className="sort-bin-count"><IconSparkle size={14} /> {placed[index]?.length ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="sort-tray">
          {remaining.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className={`sort-item${selected === item.key ? " is-selected" : ""}${wrongItem === item.key ? " is-wrong" : ""}`}
              style={{ "--delay": `${i * 0.04}s` } as React.CSSProperties}
              {...dragProps(item.key, { onTap: pick, onDrop: (key, dropId) => tryPlace(key, dropId) })}
              aria-label={word(item.id)}
              aria-pressed={selected === item.key}
            >
              <Picto id={item.id} />
              {selected === item.key && <span className="sort-check"><IconCheck size={17} /></span>}
            </button>
          ))}
          {remaining.length === 0 && <span className="sort-done"><IconCheck size={22} /> {t.common.ready}</span>}
        </div>
      </div>
    </GameShell>
  );
};

export default SortGame;
