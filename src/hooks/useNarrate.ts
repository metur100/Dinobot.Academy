import { useEffect, useRef } from "react";
import { sounds } from "../audio/sound";
import { useLang } from "../data/LangContext";

/**
 * Speak a prompt shortly after it appears. `signature` should change whenever
 * the prompt changes (round number, phase, language, ...).
 */
export function useNarrate(keys: string[], signature: string | number) {
  const { lang } = useLang();
  const keysRef = useRef(keys);
  keysRef.current = keys;

  useEffect(() => {
    const id = window.setTimeout(() => {
      sounds.sayKeys(keysRef.current, lang);
    }, 420);
    return () => window.clearTimeout(id);
  }, [signature, lang]);
}
