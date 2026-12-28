"""Trim and normalize the CC0 animal recordings used by Animal Voices.

The source MP3s were downloaded from the Internet Archive items listed in
docs/ANIMAL-SOUNDS.md. Run from the project root with ffmpeg on PATH.
"""
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / ".tools" / "animal_src"
OUT = ROOT / "public" / "audio" / "animals"
FFMPEG = shutil.which("ffmpeg") or str(Path.home() / "ffmpeg.exe")

# id: (source file, start seconds, length seconds)
CUTS = {
    "cow": ("G12-16-Cows Mooing.mp3", 11.0, 3.0),
    "dog": ("G12-11-Collie Barking.mp3", 6.0, 3.0),
    "cat": ("G12-36-Cat Meows.mp3", 1.05, 3.0),
    "sheep": ("R01-05-Sheep Bleating.mp3", 0.50, 2.9),
    "pig": ("R01-56-Pig Snorts and Squeals.mp3", 0.85, 2.15),
    "duck": ("duck sounds.mp3", 0.30, 3.0),
    "horse": ("ANMLHors_Horse neighing 3 (ID 0863)_BSB.mp3", 0.00, 2.6),
    "frog": ("G12-20-Frogs Croaking.mp3", 40.0, 3.0),
    "bird": ("G12-34-Bird Calls.mp3", 2.95, 3.0),
    "elephant": ("G12-17-Elephant Trumpeting.mp3", 2.05, 3.0),
    "monkey": ("G12-21-Monkey Chattering.mp3", 8.0, 3.0),
    "rooster": ("G12-24-Rooster Crow.mp3", 1.75, 3.0),
}

OUT.mkdir(parents=True, exist_ok=True)
for animal, (filename, start, length) in CUTS.items():
    source = SRC / filename
    if not source.exists():
        raise SystemExit(f"Missing source `{source}`. Run the download script first.")
    target = OUT / f"{animal}.mp3"
    fade_out = max(0.15, length - 0.25)
    filters = (
        f"loudnorm=I=-16:TP=-1.5:LRA=7,"
        f"afade=t=in:st=0:d=0.05,afade=t=out:st={fade_out:.2f}:d=0.22"
    )
    cmd = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-ss", str(start), "-t", str(length),
           "-i", str(source), "-af", filters, "-ar", "44100", "-ac", "1", "-b:a", "96k", str(target)]
    subprocess.run(cmd, check=True)
    print(animal, target.stat().st_size)
