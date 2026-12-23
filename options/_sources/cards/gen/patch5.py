SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'main.js', [
    ("  const Tilt = window.DeviceOrientationEvent; let mustAsk = !!Tilt && typeof Tilt.requestPermission === 'function' && matchMedia('(pointer: coarse)').matches;",
     "  const Tilt = window.DeviceOrientationEvent, rules = document.featurePolicy;                         // a page shown inside another page may not be allowed to feel movement\n  const tiltable = !!Tilt && matchMedia('(pointer: coarse)').matches && (!rules || ['accelerometer', 'gyroscope'].every(f => rules.allowsFeature(f)));\n  let mustAsk = tiltable && typeof Tilt.requestPermission === 'function';"),
    ("  addEventListener('deviceorientation', e => {", "  if (tiltable) addEventListener('deviceorientation', e => {"),
])
print('ok')
