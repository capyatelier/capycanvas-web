import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
d = '/mnt/localssd/speed/art/starry/'
tiles = {(0, 0): 'x0-y0.jpg', (29696, 0): 'x1-y0.jpg', (0, 29696): 'x0-y1.jpg', (29696, 29696): 'x1-y1.jpg'}
whole = Image.new('RGB', (44567, 35291))
for at, name in tiles.items(): whole.paste(Image.open(d + name), at)
whole.save('/mnt/localssd/speed/art/starry-night.jpg', quality=92)
whole.resize((3840, round(3840 * 35291 / 44567)), Image.LANCZOS, reducing_gap=2).save('/mnt/localssd/speed/art/view/starry-3840.png')
print(whole.size, whole.size[0] * whole.size[1] / 1e9)
