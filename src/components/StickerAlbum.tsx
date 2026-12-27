import React, { useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { ALL_STICKERS, STICKER_PAGES, type Progress } from "../data/progress";
import Picto from "./Picto";
import PlayIcon from "./PlayIcon";

/** A paged sticker album. Owned stickers pop and say their name when tapped. */
const StickerAlbum: React.FC<{ progress: Progress }> = ({ progress }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const firstOpen = Math.max(0, STICKER_PAGES.findIndex((p) => p.items.some((s) => !progress.stickers.includes(s))));
  const [page, setPage] = useState(firstOpen);
  const [wiggle, setWiggle] = useState<string | null>(null);
  const current = STICKER_PAGES[page];
  const owned = current.items.filter((s) => progress.stickers.includes(s)).length;

  const tapSticker = (id: string) => {
    if (!progress.stickers.includes(id)) { sounds.play("soft"); return; }
    sounds.play("pop");
    if (!id.includes(":")) sounds.say(`word.${id}`, lang);
    setWiggle(id);
    window.setTimeout(() => setWiggle(null), 600);
  };

  return (
    <main className="bb-screen bb-album">
      <header className="bb-screen-head">
        <h1>{a.stickers.title}</h1>
        <span className="bb-pill"><Picto token="unicorn" /> <b>{progress.stickers.length}</b>/{ALL_STICKERS.length}</span>
      </header>
      <div className="bb-album-tabs" role="tablist">
        {STICKER_PAGES.map((p, i) => {
          const full = p.items.every((s) => progress.stickers.includes(s));
          return (
            <button key={p.id} type="button" role="tab" aria-selected={page === i} className={`bb-album-tab${page === i ? " is-active" : ""}${full ? " is-full" : ""}`} onClick={() => { sounds.play("tap"); setPage(i); }}>
              <Picto id={p.items[0]} />
              <span>{a.stickers.pages[p.id]}</span>
            </button>
          );
        })}
      </div>
      <section className={`bb-album-page bb-album-page--${current.id}`} aria-label={a.stickers.pages[current.id]}>
        <div className="bb-album-grid">
          {current.items.map((id, i) => {
            const has = progress.stickers.includes(id);
            return (
              <button key={id} type="button" className={`bb-sticker${has ? " is-owned" : ""}${wiggle === id ? " is-wiggle" : ""}`} style={{ "--i": i } as React.CSSProperties} onClick={() => tapSticker(id)} aria-label={has ? id : "?"}>
                {has ? <Picto id={id} /> : <Picto id={id} className="bb-sticker-ghost" />}
              </button>
            );
          })}
        </div>
        <footer className="bb-album-foot">
          <span>{owned}/{current.items.length} {a.stickers.collected}</span>
          <div className="bb-album-pager">
            <button type="button" className="pager-arrow" disabled={page === 0} onClick={() => { sounds.play("tap"); setPage(page - 1); }} aria-label="◀"><PlayIcon name="left-arrow" /></button>
            <button type="button" className="pager-arrow" disabled={page === STICKER_PAGES.length - 1} onClick={() => { sounds.play("tap"); setPage(page + 1); }} aria-label="▶"><PlayIcon name="right-arrow" /></button>
          </div>
        </footer>
      </section>
      <p className="bb-hint">{a.stickers.how}</p>
    </main>
  );
};

export default StickerAlbum;
