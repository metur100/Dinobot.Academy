import React, { useEffect, useState } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";
import { APP_TEXT } from "../data/appText";
import { BADGES } from "../data/progress";
import Picto from "./Picto";

/** Daily gift: a box shakes, opens, and reveals a sticker (and any new badge). */
const GiftModal: React.FC<{ sticker: string | null; badges: string[]; onClose: () => void; onAlbum: () => void }> = ({ sticker, badges, onClose, onAlbum }) => {
  const { lang } = useLang();
  const a = APP_TEXT[lang];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => { setOpen(true); sounds.play("sparkle"); if (sticker && !sticker.includes(":")) sounds.say(`word.${sticker}`, lang); }, 1100);
    return () => window.clearTimeout(id);
  }, [sticker, lang]);

  return (
    <div className="bb-modal" role="dialog" aria-modal="true" aria-labelledby="gift-title">
      <div className="bb-modal-card bb-gift">
        <h2 id="gift-title">{a.reward.giftTitle}</h2>
        <div className={`bb-gift-stage${open ? " is-open" : ""}`}>
          <span className="bb-gift-rays" aria-hidden="true" />
          {!open && <span className="bb-gift-box"><Picto token="f:wrapped-gift" /></span>}
          {open && sticker && <span className="bb-gift-sticker"><Picto id={sticker} /></span>}
        </div>
        {open && sticker && <p className="bb-gift-note">{a.reward.newSticker}</p>}
        {open && badges.map((id) => {
          const b = BADGES.find((x) => x.id === id);
          return b ? <p key={id} className="bb-reward-badge"><Picto token={b.icon} /> {a.reward.newBadge} <b>{a.badges.items[id][0]}</b></p> : null;
        })}
        <div className="bb-modal-actions">
          <button type="button" className="btn btn-soft" onClick={onAlbum}>{a.reward.album}</button>
          <button type="button" className="btn btn-primary" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
};

export default GiftModal;
