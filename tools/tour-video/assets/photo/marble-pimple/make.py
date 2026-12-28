from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
CROP = (204.8, 655, 1603.7, 1441.9)
SPOTS = [((450, 470), 100, (1262, 636), .85), ((680, 680), 66, (1380, 740), .56)]

photo = Image.open(HERE / 'head.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS, box=CROP)
pimples = Image.open(HERE / 'pimples.png').convert('RGB')
for (x, y), reach, (left, top), scale in SPOTS:
    wide = round(2 * reach * scale)
    spot = pimples.resize((wide, wide), Image.LANCZOS, box=(x - reach, y - reach, x + reach, y + reach))
    fade = wide // 8
    around = Image.new('L', (wide, wide))
    ImageDraw.Draw(around).ellipse((fade, fade, wide - fade, wide - fade), fill=255)
    photo.paste(spot, (left - wide // 2, top - wide // 2), around.filter(ImageFilter.GaussianBlur(fade / 2.5)))
photo.save(HERE.parent / 'marble-pimple.jpg', quality=94, subsampling=0)
