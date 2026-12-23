p = '/home/user/personal-website/options/cards/cards.css'; s = open(p).read()
a = ".record a { display: inline-block; padding: 13px 8px 13px 0; margin: -13px 0; }"; assert s.count(a) == 1
s = s.replace(a, a + " .back dd a { padding: 12px 0; }")
open(p, 'w').write(s); print('ok')
