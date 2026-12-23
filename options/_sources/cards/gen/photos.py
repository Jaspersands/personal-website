"""the photos: crop and resize only, straight from the originals. Each one is saved at the lowest quality that is
at least as close to the original as the old JPEG was, and never below a floor that keeps the grain in skin."""
import io
import numpy as np
from PIL import Image

P = '/tmp/claude-0/s/409494755769/scratchpad/kit/photos/'
O = '/home/user/personal-website/options/cards/img/'
JOBS = {'portrait': ('portrait', (129, 0, 815, 1036), 640), 'oceanside': ('oceanside', (324, 0, 416, 528), 416), 'pizzas': ('frozen-pizzas', (100, 0, 1023, 1300), 640),
        'rings': ('rings-tall', (40, 150, 740, 740), 640), 'bike': ('bike-icefields-tall', (100, 0, 844, 1182), 760), 'ketchup': ('kid-ketchup', None, None),
        'laptop': ('kid-laptop', (300, 0, 960, 1125), 720), 'sourpatch': ('sour-patch', (0, 0, 1128, 1396), 760), 'cheesecake': ('cheesecake', (10, 0, 1207, 1125), 860),
        'foodgroups': ('five-food-groups', (90, 20, 1180, 880), 720), 'yogurt': ('kid-yogurt', (0, 40, 768, 900), 560)}


def gaussian_filter(x, sigma):
    r = np.arange(-5, 6); k = np.exp(-r * r / (2 * sigma * sigma)); k /= k.sum()
    for axis in (0, 1):
        pad = [(5, 5) if a == axis else (0, 0) for a in (0, 1)]
        y = np.pad(x, pad, mode='edge')
        x = sum(w * np.take(y, range(i, i + x.shape[axis]), axis=axis) for i, w in enumerate(k))
    return x


def laplace(x):
    y = np.pad(x, 1, mode='edge')
    return y[:-2, 1:-1] + y[2:, 1:-1] + y[1:-1, :-2] + y[1:-1, 2:] - 4 * x


def ssim(a, b):
    a, b = a.astype(float), b.astype(float)
    f = lambda x: gaussian_filter(x, 1.5)
    ma, mb = f(a), f(b)
    va, vb, cov = f(a * a) - ma * ma, f(b * b) - mb * mb, f(a * b) - ma * mb
    return (((2 * ma * mb + 6.5) * (2 * cov + 58.5)) / ((ma * ma + mb * mb + 6.5) * (va + vb + 58.5))).mean()


grey = lambda im: np.asarray(im.convert('L'))
grain = lambda im: float(np.abs(laplace(grey(im).astype(float))).mean())
total = [0, 0]
for name, (src, box, width) in JOBS.items():
    im = Image.open(P + src + '.jpg').convert('RGB')
    old = Image.open(O + name + '.jpg').convert('RGB')
    if box:
        x, y, w, h = box
        im = im.crop((x, y, min(x + w, im.width), min(y + h, im.height)))
    if im.size != old.size:
        im = im.resize(old.size, Image.LANCZOS)
    goal = ssim(grey(im), grey(old))
    for q in range(78, 97, 2):
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=q, method=6)
        new = Image.open(io.BytesIO(buf.getvalue())).convert('RGB')
        s = ssim(grey(im), grey(new))
        if s >= goal and grain(new) >= .9 * grain(im):
            break
    open(O + name + '.webp', 'wb').write(buf.getvalue())
    import os
    j = os.path.getsize(O + name + '.jpg')
    total[0] += j
    total[1] += len(buf.getvalue())
    print(f'{name:11s} q{q}  likeness {goal:.4f} -> {s:.4f}   grain kept {grain(new) / grain(im):.2f}   {j // 1024} KB -> {len(buf.getvalue()) // 1024} KB')
print('total', total[0] // 1024, 'KB ->', total[1] // 1024, 'KB')
