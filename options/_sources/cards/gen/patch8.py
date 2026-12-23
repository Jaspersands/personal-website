SITE = '/home/user/personal-website/options/cards/'
p = SITE + 'style.css'; s = open(p).read()
a = "/* ---------- the binder ---------- */\n"; assert s.count(a) == 1
s = s.replace(a, "/* very wide: keep the words and the pack together in the middle of the table */\n@media (min-width: 1700px) { .counter, .bar { padding-left: max(5vw, 50vw - 850px); padding-right: max(5vw, 50vw - 850px); } .stage { justify-self: center; } }\n\n" + a)
open(p, 'w').write(s); print('ok')
