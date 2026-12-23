"""Final store asset polish: RGB screenshots, opaque icons and exact icon sizes.

Run after compose-store-assets.mjs. Requires Pillow (bundled Python has it).
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "store"
ASSETS = STORE / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

# Store screenshots and graphics must not have transparency.
for folder in ["phone", "tablet", "apple-phone", "apple-tablet"]:
    for path in sorted((STORE / "screenshots" / folder).glob("*.png")):
        im = Image.open(path)
        if im.mode not in ("RGB", "P") and path.name not in ("android-adaptive-foreground.png",):
            im.convert("RGB").save(path, "PNG")
for name in ["feature-graphic-1024x500.png", "og-image-1200x630.png"]:
    path = ASSETS / name
    im = Image.open(path)
    if im.mode not in ("RGB", "P"):
        im.convert("RGB").save(path, "PNG")

# App icons: full-bleed opaque background, correct dimensions.
src = Image.open(ROOT / "public/icons/icon-512.png").convert("RGBA")
bg = Image.new("RGBA", src.size, (124, 200, 224, 255))
bg.alpha_composite(src)
opaque = bg.convert("RGB")
for name, size in [
    ("app-store-icon-1024.png", 1024),
    ("play-store-icon-512.png", 512),
    ("icon-512.png", 512),
]:
    opaque.resize((size, size), Image.Resampling.LANCZOS).save(ASSETS / name, "PNG")

# Adaptive foreground from the Expo project (may contain alpha; 512×512 RGB here).
fg = ROOT / "mobile/assets/android-icon-foreground.png"
if fg.exists():
    Image.open(fg).save(ASSETS / "android-adaptive-foreground.png")

for folder in ["phone", "tablet", "apple-phone", "apple-tablet"]:
    files = sorted((STORE / "screenshots" / folder).glob("*.png"))
    if files:
        print(folder, len(files), Image.open(files[0]).size, Image.open(files[0]).mode)
for name in ["app-store-icon-1024.png", "play-store-icon-512.png", "feature-graphic-1024x500.png", "og-image-1200x630.png"]:
    im = Image.open(ASSETS / name)
    print(name, im.size, im.mode)
