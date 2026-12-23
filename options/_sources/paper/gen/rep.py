"""rep.py file pairs.txt  : exact, once-only replacements in a site file.
pairs.txt holds blocks:  <<<< old ==== new >>>>  each marker on its own line."""
import sys, re
name, pairs = sys.argv[1], sys.argv[2]
path = '/home/user/personal-website/options/paper/' + name
s = open(path, encoding='utf8').read()
blocks = re.findall(r'^<<<<\n(.*?)\n====\n(.*?)\n?>>>>$', open(pairs, encoding='utf8').read(), re.S | re.M)
assert blocks, 'no blocks'
for old, new in blocks:
    assert s.count(old) == 1, (name, s.count(old), old[:100])
    s = s.replace(old, new)
open(path, 'w', encoding='utf8').write(s)
print(name, len(blocks), 'replacements')
