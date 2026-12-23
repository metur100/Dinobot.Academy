"""Generate the bundled, offline voice pack for Tala & Tiko.

Usage:
    python scripts/generate_voice.py [--force]

Requires `edge-tts` (pip install edge-tts) and network access for generation only.
The generated MP3 files are committed to public/audio/voice, so the app itself
never needs the network to speak.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / ".tools" / "edge_tts"
if TOOLS.exists():
    sys.path.insert(0, str(TOOLS))

try:
    import edge_tts
except ImportError as exc:  # pragma: no cover - helpful local error
    raise SystemExit("Install edge-tts first: pip install edge-tts") from exc

SOURCE = ROOT / "src" / "data" / "voice-source.json"
OUT_DIR = ROOT / "public" / "audio" / "voice"
MANIFEST = ROOT / "src" / "data" / "voiceManifest.json"

VOICES = {
    "en": {"voice": "en-US-AvaNeural", "rate": "-8%", "pitch": "+4Hz"},
    "de": {"voice": "de-DE-KatjaNeural", "rate": "-8%", "pitch": "+3Hz"},
    "bs": {"voice": "bs-BA-VesnaNeural", "rate": "-9%", "pitch": "+2Hz"},
}

# A little character for the short animal-call clips. Sentences stay untouched.
CALL_STYLE = {
    "cow": {"pitch": "-14Hz", "rate": "-8%"},
    "dog": {"pitch": "+8Hz", "rate": "-4%"},
    "cat": {"pitch": "+14Hz", "rate": "-6%"},
    "sheep": {"pitch": "+2Hz", "rate": "-8%"},
    "duck": {"pitch": "+18Hz", "rate": "-2%"},
    "pig": {"pitch": "-8Hz", "rate": "-6%"},
    "owl": {"pitch": "-16Hz", "rate": "-14%"},
    "horse": {"pitch": "+5Hz", "rate": "-2%"},
}


def safe_name(key: str) -> str:
    return re.sub(r"[^a-z0-9_.-]", "_", key.lower())


def build_catalog(src: dict) -> dict[str, dict[str, str]]:
    catalog: dict[str, dict[str, str]] = {lang: {} for lang in VOICES}

    for key, values in src["lines"].items():
        for lang in VOICES:
            catalog[lang][key] = values[lang]

    for vocab_id, values in src["vocab"].items():
        for lang in VOICES:
            catalog[lang][f"word.{vocab_id}"] = values[lang]

    for lang, words in src["numbers"].items():
        for i, word in enumerate(words, start=1):
            catalog[lang][f"number.{i}"] = word

    for lang, calls in src["animalCalls"].items():
        for animal, call in calls.items():
            catalog[lang][f"animal.{animal}.call"] = call
    for animal, values in src["animalSentences"].items():
        for lang in VOICES:
            catalog[lang][f"animal.{animal}.sentence"] = values[lang]

    for lang, items in src["syllables"].items():
        for item in items:
            catalog[lang][f"syllable.word.{item['id']}"] = src["vocab"][item["vocab"]][lang]
            catalog[lang][f"syllable.parts.{item['id']}"] = ", ".join(item["parts"])

    return catalog


async def synth_one(key: str, text: str, lang: str, out_path: Path, sem: asyncio.Semaphore, force: bool) -> None:
    if out_path.exists() and out_path.stat().st_size > 1000 and not force:
        return
    style = dict(VOICES[lang])
    if key.startswith("animal.") and key.endswith(".call"):
        animal = key.split(".")[1]
        style.update(CALL_STYLE.get(animal, {}))
    async with sem:
        for attempt in range(4):
            try:
                out_path.parent.mkdir(parents=True, exist_ok=True)
                communicate = edge_tts.Communicate(text, style["voice"], rate=style["rate"], pitch=style["pitch"])
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 500:
                    return
            except Exception as exc:  # retry transient network failures
                if attempt == 3:
                    raise RuntimeError(f"Could not generate {lang}/{key}: {exc}") from exc
                await asyncio.sleep(1.5 * (attempt + 1))


async def main_async(args: argparse.Namespace) -> None:
    src = json.loads(SOURCE.read_text(encoding="utf-8"))
    catalog = build_catalog(src)
    manifest: dict[str, dict[str, str]] = {lang: {} for lang in VOICES}
    sem = asyncio.Semaphore(args.concurrency)
    tasks = []
    for lang, entries in catalog.items():
        for key, text in entries.items():
            filename = f"{safe_name(key)}.mp3"
            rel = f"{lang}/{filename}"
            manifest[lang][key] = rel
            out_path = OUT_DIR / lang / filename
            tasks.append(synth_one(key, text, lang, out_path, sem, args.force))
    print(f"Generating {len(tasks)} voice clips in {OUT_DIR} ...")
    await asyncio.gather(*tasks)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Done. Manifest: {MANIFEST.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Regenerate clips that already exist")
    parser.add_argument("--concurrency", type=int, default=4)
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
