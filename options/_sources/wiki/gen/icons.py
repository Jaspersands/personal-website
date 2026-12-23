# Makes the picture for browser tabs and for a phone's home screen from the drawing of the stone.
# python3 icons.py /path/to/wiki/img/
from PIL import Image
import sys
IMG = sys.argv[1]
stone = Image.open(IMG + 'stone.webp').convert('RGBA')
stone = stone.crop(stone.getchannel('A').getbbox())
def on(size, share, ground):
    w = round(size * share); h = round(stone.height * w / stone.width)
    page = Image.new('RGBA', (size, size), ground)
    page.alpha_composite(stone.resize((w, h), Image.LANCZOS), ((size - w) // 2, (size - h) // 2))
    return page
on(180, .8, (255, 255, 255, 255)).convert('RGB').quantize(96, method=Image.MEDIANCUT, dither=Image.NONE).save(IMG + 'icon-180.png', optimize=True)
on(48, 1, (255, 255, 255, 0)).save(IMG + 'icon-48.png', optimize=True)
