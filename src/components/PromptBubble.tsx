import React from "react";
import { useLang } from "../data/LangContext";
import BuddyFace from "./art/BuddyFace";
import { IconSound } from "./Icons";

interface Props {
  text: string;
  onRepeat: () => void;
  mascot?: "tala" | "tiko";
  tone?: "plain" | "good";
  compact?: boolean;
}

/** A picture-first instruction bubble. Kids can tap the speaker to hear it again. */
const PromptBubble: React.FC<Props> = ({ text, onRepeat, mascot = "tala", tone = "plain", compact = false }) => {
  const { t } = useLang();
  return (
    <div className={`prompt prompt--${tone}${compact ? " prompt--compact" : ""}`}>
      <div className={`prompt-mascot prompt-mascot--${mascot}`} aria-hidden="true">
        <BuddyFace type={mascot} />
      </div>
      <p className="prompt-text">{text}</p>
      <button type="button" className="prompt-repeat" onClick={onRepeat} aria-label={t.common.listen} title={t.common.listen}>
        <IconSound on size={22} />
      </button>
    </div>
  );
};

export default PromptBubble;
