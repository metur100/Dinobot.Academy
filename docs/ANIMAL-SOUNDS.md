# Animal recordings — sources and licence

Animal Voices no longer uses speech synthesis for animal calls. Each call is a short,
real recording, trimmed, level-normalised and faded for play. The source recordings
are all released under **CC0 1.0 Universal (public domain dedication)**. Attribution
is not required by CC0; it is included here as good practice and to make the
provenance of every file easy to check.

| Game file | Animal | Source item (Internet Archive) | Original file |
| --- | --- | --- | --- |
| `public/audio/animals/cow.mp3` | cow | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-16-Cows Mooing.mp3` |
| `public/audio/animals/dog.mp3` | dog | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-11-Collie Barking.mp3` |
| `public/audio/animals/cat.mp3` | cat | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-36-Cat Meows.mp3` |
| `public/audio/animals/sheep.mp3` | sheep | [Red Library: Animals Farm](https://archive.org/details/Red_Library_Animals_Farm) | `R01-05-Sheep Bleating.mp3` |
| `public/audio/animals/pig.mp3` | pig | [Red Library: Animals Farm](https://archive.org/details/Red_Library_Animals_Farm) | `R01-56-Pig Snorts and Squeals.mp3` |
| `public/audio/animals/duck.mp3` | duck | [Duck Sounds](https://archive.org/details/duck-sounds) | `duck sounds.mp3` |
| `public/audio/animals/horse.mp3` | horse | [Horse Sound Effects](https://archive.org/details/horse-sound-effects) | `ANMLHors_Horse neighing 3 (ID 0863)_BSB.mp3` |
| `public/audio/animals/frog.mp3` | frog | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-20-Frogs Croaking.mp3` |
| `public/audio/animals/bird.mp3` | bird | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-34-Bird Calls.mp3` |
| `public/audio/animals/elephant.mp3` | elephant | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-17-Elephant Trumpeting.mp3` |
| `public/audio/animals/monkey.mp3` | monkey | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-21-Monkey Chattering.mp3` |
| `public/audio/animals/rooster.mp3` | rooster | [GOLD TAPE: 12 Animals](https://archive.org/details/GOLD_TAPE_12_Animals) | `G12-24-Rooster Crow.mp3` |

The original items were digitised from the USC Cinema / Sunset Editorial sound-effects
collections and deposited on the Internet Archive under CC0. Licence pages:
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

## Reproducing

```powershell
python scripts/download_animal_sounds.py
python scripts/process_animal_sounds.py
```

The first script downloads the source MP3s into `.tools/animal_src/` (git-ignored).
The second trims each clip, normalises loudness and writes compact mono MP3s into
`public/audio/animals/` using ffmpeg. Exact start times and lengths are in the
`CUTS` table in `scripts/process_animal_sounds.py`.

## 3.0 clean-segment pass

The 2.0 cuts started at the head of the archive recordings, where the digital transfers contain narrator slates (for example “sixteen”, “eleven” and “twenty one”). Those human numbers have been removed. In 3.0 the clips use later, speech-free sections:

| Clip | New source window |
| --- | --- |
| cow | 11.0 s, 3.0 s long |
| dog | 6.0 s, 3.0 s long |
| frog | 40.0 s, 3.0 s long |
| monkey | 8.0 s, 3.0 s long |
| pig | 0.85 s, 2.15 s long |

The first seconds of the GOLD TAPE sources contain spoken catalog numbers; those sections are now excluded. A local Vosk English ASR scan was used to check 3-second windows through the source files and the rebuilt clips. No spoken number survives. Very short animal vocalisations can of course be misrecognised by an ASR model as syllables (a bark as “that”, a moo as “ah”); these are not human speech and the untouched sources are CC0 animal recordings.

Animal Voices opens silently. A real animal clip is requested only when a child taps an animal or when the sound quiz plays its current animal call. The game opener no longer says an automatic sentence or number.
