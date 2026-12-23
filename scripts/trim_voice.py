"""Trim excessive leading/trailing silence from the bundled neural voice clips.

Keeps a tiny pad so words still sound natural, but removes the long gaps that
made spoken prompts feel sluggish. Run after scripts/generate_voice.py.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent
VOICE = ROOT / "public" / "audio" / "voice"
FFMPEG = shutil.which("ffmpeg")
FILTER = (
    "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:detection=peak,"
    "areverse,"
    "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB:detection=peak,"
    "areverse"
)

if not FFMPEG:
    raise SystemExit("ffmpeg is required on PATH to trim the voice clips.")


def trim(path: Path) -> tuple[str, bool]:
    tmp = path.with_suffix(".trim.mp3")
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", str(path),
        "-af", FILTER, "-ar", "24000", "-ac", "1", "-b:a", "48k", str(tmp),
    ]
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode == 0 and tmp.exists() and tmp.stat().st_size > 500:
        tmp.replace(path)
        return path.name, True
    tmp.unlink(missing_ok=True)
    return path.name, False


files = sorted(VOICE.glob("*/*.mp3"))
with ThreadPoolExecutor(max_workers=6) as pool:
    results = list(pool.map(trim, files))
failed = [name for name, ok in results if not ok]
print(f"Trimmed {len(results) - len(failed)} / {len(results)} clips")
if failed:
    print("Failed:", ", ".join(failed[:10]))
