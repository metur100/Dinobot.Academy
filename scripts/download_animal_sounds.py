import json, urllib.parse, urllib.request, pathlib, time
UA = "PippityAppAssetDownload/1.0 (local build)"
items = {
    "GOLD_TAPE_12_Animals": ["G12-16-Cows Mooing.mp3", "G12-11-Collie Barking.mp3", "G12-36-Cat Meows.mp3",
                              "G12-20-Frogs Croaking.mp3", "G12-34-Bird Calls.mp3", "G12-17-Elephant Trumpeting.mp3",
                              "G12-21-Monkey Chattering.mp3", "G12-24-Rooster Crow.mp3"],
    "Red_Library_Animals_Farm": ["R01-05-Sheep Bleating.mp3", "R01-56-Pig Snorts and Squeals.mp3"],
    "duck-sounds": ["duck sounds.mp3"],
    "horse-sound-effects": ["ANMLHors_Horse neighing 3 (ID 0863)_BSB.mp3"],
}
out = pathlib.Path(".tools/animal_src"); out.mkdir(parents=True, exist_ok=True)
for item, files in items.items():
    for fn in files:
        target = out / fn
        if target.exists() and target.stat().st_size > 1000:
            print("have", fn, target.stat().st_size); continue
        url = "https://archive.org/download/" + item + "/" + urllib.parse.quote(fn)
        for attempt in range(4):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                data = urllib.request.urlopen(req, timeout=90).read()
                if len(data) < 1000: raise RuntimeError("too small")
                target.write_bytes(data)
                print("saved", fn, len(data)); break
            except Exception as e:
                print("retry", fn, attempt, e); time.sleep(3)
        time.sleep(0.4)
