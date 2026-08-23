from PIL import Image

src = r"C:\dev\Discordia\frontend\public\logo-source.png"
img = Image.open(src).convert("RGBA")
pixels = img.load()
w, h = img.size

for y in range(h):
    for x in range(w):
        r, g, b, a = pixels[x, y]
        if r < 28 and g < 28 and b < 28:
            pixels[x, y] = (0, 0, 0, 0)

bbox = img.getbbox()
if not bbox:
    raise SystemExit("empty image")
img = img.crop(bbox)
w, h = img.size

side = max(w, h)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(img, ((side - w) // 2, (side - h) // 2), img)

cx = cy = side / 2
radius = side / 2 - 1
mask = Image.new("L", (side, side), 0)
mp = mask.load()
for y in range(side):
    for x in range(side):
        if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= radius ** 2:
            mp[x, y] = 255

out = Image.new("RGBA", (side, side), (0, 0, 0, 0))
out.paste(canvas, (0, 0), mask)

outputs = [
    (r"C:\dev\Discordia\frontend\public\logo.png", 512),
    (r"C:\dev\Discordia\frontend\public\favicon.png", 64),
    (r"C:\dev\Discordia\frontend\public\logo-mark.png", 256),
]
for path, size in outputs:
    out.resize((size, size), Image.Resampling.LANCZOS).save(path, "PNG")
    print("wrote", path, size)
print("done", side)
