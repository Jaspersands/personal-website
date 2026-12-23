"""Writes options/roll/index.html. The words are here, the page around them is template.html, the order comes from order.cjs.
Pictures: img/t is what the wall shows, img/f is what opens, img/f/NAME-tall is what opens on a phone. Run: python3 -I build.py"""
import html, io, json, math, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
O = '/home/user/personal-website/options/roll/'
# palette picked out of the photographs
RED, NEON, NAVY, LEAF, PINE, SKY, ORANGE, PINK, WHITE, INK = '#d3202a', '#f3ef2b', '#1c2b55', '#8cc63f', '#1e4a3a', '#bfe0f7', '#ff9a2e', '#ff9ec4', '#ffffff', '#111318'
dark_ink = {NEON, LEAF, SKY, ORANGE, PINK, WHITE, '#f0efe9', '#ffd21f', '#e9e9ee', '#bfe5d8', '#e6e1f5', '#a9c6e8', '#d9a55f'}      # flat colours that take black type; the rest take white
R = 'https://jaspersands.com/assets/'; SUB = 'https://sasperjands.substack.com'; MAIL = 'jaspersands02@gmail.com'
def A(t, u): return f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
def go(*links): return '<p class="links">' + ''.join(A(t, u) for t, u in links) + '</p>'
def names(*rows): return '<ul class="names">' + ''.join(f'<li><b>{a}</b> <span>{b}</span></li>' for a, b in rows) + '</ul>'
def quote(t): return f'<blockquote>{t}</blockquote>'
mail = f'<a href="mailto:{MAIL}">{MAIL}</a>'
T = []
def add(id, kind, tag, span, c, name, h, body=(), bar=None, y=70, pos=None, at=None, alt='', tile=None, cls='', fig=None, link=None, says='', top=None):
    """span = desktop w,h then phone w,h · name = plain title · h = heading once opened · bar = caption, y = how far down it sits · pos, at = what to keep in frame on the wall, and opened (after the slash: opened on a tablet, where tall pictures get cut) · top = the shape of the picture above the words on a phone, if not its own"""
    T.append(dict(id=id, kind=kind, tag=tag, span=span, c=c, name=name, h=h, body=body, bar=bar, y=y, pos=pos, at=at, alt=alt, tile=tile, cls=cls, fig=fig, link=link, says=says, top=top))

add('me', 'photo', 'work words', (2,2,2,2), NAVY, 'Me', 'Hi, I’m Jasper', [
  'I’m a master’s student in computer science at Columbia, spending this year in Sydney to write my thesis. From July 2027 I’d like a full-time job in quantum computing or AI research.',
  f'<p class="links">{A("Résumé", R + "jaspersands_resume.pdf")}{A("CV", R + "jaspersands_cv.pdf")}{mail}</p>',
  'I mostly work on getting quantum computers to remember things, which they’re terrible at.'],
  bar='me, looking employable', y=80, pos='50% 20%', at='50% 25%', top=1.09, alt='Jasper smiling, in a navy sweater over a light blue collar')
add('patch', 'live', 'work', (2,2,1,2), SKY, 'Quantum error correction, live', 'What I do all day', [
  'Qubits make mistakes constantly, and you can’t look at them to check, because looking ruins them. So you spread one good qubit over a whole grid of mediocre ones and put little checks between the neighbors. When something goes wrong a couple of checks light up, and from those lights you have to work out what happened.',
  '<b>Tap the dots to break them.</b> Break any three and it copes. Four side by side is the end. (Four in a stack is somehow fine.)',
  'The green guesses come from a real decoder, the one in <a href="#qec">stabilizer-qec</a>, running in your browser.'],
  bar='everything is fine', y=82, alt='A checkerboard of square tiles with a dot on every corner', says='Nothing is broken yet. Tap a dot.')
add('paper', 'photo', 'work words', (2,2,2,2), RED, 'The paper', 'We wrote a paper', [
  f'{A("Polynomial sequences and hidden subgroups in nilpotent groups", "https://arxiv.org/abs/2612.21838")}, by Muhammad Imran and me. 28&nbsp;pages, December 2026.',
  'Shor’s algorithm factors numbers by finding a hidden pattern, and it can because order doesn’t matter in that problem: a then b is the same as b then a. Ours is for a family of problems where order does matter, up to a point. (Officially it’s the hidden subgroup problem in nilpotent groups of fixed class, if you’d like to ruin a dinner party.) It’s exact, which means it gives the right answer with probability one.',
  'One step was inspired by a manuscript my AI search project wrote. We don’t rely on it and haven’t verified it, so it got a citation and a raised eyebrow.',
  f'<p class="links">{A("Read it on arXiv", "https://arxiv.org/abs/2612.21838")}<a href="#trick">Play with the trick</a></p>'],
  bar='WE WROTE A PAPER', y=66, cls='doc', link='https://arxiv.org/abs/2612.21838', alt='The first page of the paper: title, two authors, a dense abstract')
add('banff', 'photo', 'outside', (3,2,3,2), '#2f7f86', 'Bike touring', 'Jasper to Banff', [
  'This is the Icefields Parkway. The whole trip was about 500 miles, in 2025, with the tent, the food, the tools and the water on the bike.',
  'It’s the shortest of four trips like this. <a href="#miles">The other three are over here.</a>'],
  bar='Jasper to Banff. no relation', y=84, pos='50% 60%', at='58% 60%', alt='A loaded touring bike seen from behind, rolling down a mountain road toward a turquoise lake and glaciers')
add('trick', 'live', 'work', (1,1,1,1), PINK, 'The trick in the paper', 'The trick in the paper', [
  'Every copy of the quantum state carries a number you don’t want, and you need a few copies whose numbers add up to zero. Say every number is 1, and you’re counting around a ring of 17 dots. Adding ones takes 17 copies to get back to the top.',
  'So we swap the problem for a bigger one where a copy can be stretched: you visit every second dot, or every third, and not one at a time. The dots are the same, so the secret survives. But the annoying number gets multiplied by the stretch, twice.',
  '<b>Stretch a copy until the big dot lands on top.</b>'],
  bar='same dots, different order', y=74, cls='dim', alt='Seventeen dots in a ring, joined into a star. One of them is marked with a big black dot', says='Not stretched yet.')
add('qec', 'photo', 'work', (1,2,1,2), PINE, 'stabilizer-qec', 'stabilizer‑qec', [
  'I wrote a simulator for error-corrected quantum computers in Rust, along with the decoders that work out what went wrong. To check it, I took the raw measurements from 550 of Google’s Willow and Sycamore memory experiments, 27.5 million shots, and worked out which checks had lit up in every one. It matches Google’s own answer bit for bit.',
  'Below about 3.2% noise, a bigger grid protects you better. Above it, a bigger grid is just more places to break. (That’s in a simple model of the noise. Phenomenological, if you’re the kind of person who asks.)',
  go(('The site', 'https://qcompiler.jaspersands.com/'), ('The code', 'https://github.com/Jaspersands/quantum-simulator-qec'), ('The report', 'https://qcompiler.jaspersands.com/report/report.html')) + '<p>Or <code>pip install stabilizer-qec</code>.</p>'],
  bar='checked Google’s homework', y=69, cls='doc', link='https://qcompiler.jaspersands.com/', alt='The stabilizer-qec site, headed Keeping a qubit alive')
add('sour-patch', 'photo', 'food', (2,2,2,2), RED, 'Hugging a giant Sour Patch Kid', '“My one true love”', [
  '“During two cross-continental bike trips in high school, I lived entirely on Sour Patch Kids and Nutella bagels.”'],
  pos='60% 30%', at='55% 20%', alt='Jasper, eyes closed, hugging a shoulder-high red Sour Patch Kid statue')
add('stripes', 'live', 'work', (2,2,1,2), INK, 'My thesis', 'My thesis', [
  'Before you can use a silicon qubit you have to find it, which means staring at grainy pictures and counting stripes, one per electron. People do this by hand. My thesis, at Diraq and UNSW in Sydney, is teaching a neural network to do the staring. (Supervised by Dr. Nard Dumoulin Stuyck, with Dr. Henry Yuen back at Columbia.)',
  f'It continues work by {A("Vallabhapurapu and others", "https://arxiv.org/abs/2607.20871")}, and the red pen is my small copy of their network, running in your browser. The pictures are synthetic. On 2,000 of them it had never seen, it counted right 99.65% of the time. An old-fashioned line counter gets 75.4%, and that’s after tuning it.'],
  bar='my thesis: count the (synthetic) stripes', y=80, alt='A grainy grey picture with a few dark stripes, each one crossed through in red pen, and the count in a red circle', says='One moment, it’s squinting.')
add('humanity', 'words', 'words', (2,1,2,1), INK, 'Humanity was never the goal', 'Humanity was never the goal', [
  quote('“This essay is, in a way, a very lossy backup of my brain. Please do not restore from it.”'),
  'Evolution, AI, and why I don’t think we get to be in charge forever. About 8,500 words and 25 footnotes, December 2026. Bring a snack.',
  go(('Read it on Substack', SUB + '/p/humanity-was-never-the-goal'))], tile='<b>Humanity was never the goal</b><span>an essay, with 25 footnotes</span>')
add('ft', 'live', 'work', (2,1,2,1), ORANGE, 'ft-algorithms', 'ft‑algorithms', [
  'What does it take to run an algorithm on a quantum computer that’s busy fixing its own mistakes? I ran 316 simulated experiments to learn how often the basic operations fail, built a pretend machine out of those numbers, and ran Shor’s algorithm on it while it kept breaking. The biggest number it has been run on is 143. (It’s 11 × 13. You’re welcome.)',
  'The dots are factoring 35 on bigger and bigger grids, at 0.1% noise, and how often a run lands on a right answer. A machine with no noise at all tops out at 79%.',
  go(('The site', 'https://ft.jaspersands.com/'), ('The code', 'https://github.com/Jaspersands/ft-algorithms'), ('The report', 'https://ft.jaspersands.com/report/report.html'))],
  tile='<span class="lab">factoring 35,<br>eventually</span>', alt='A chart. At grid size 9 a run is right 0.6% of the time, at 11 29%, at 13 70%, at 15 78%, at 17 and 19 79%')
add('rings', 'photo', 'outside', (2,2,2,1), '#5c1424', 'Gymnastics', 'Gymnastics', [
  'Twelve years of it: Stanford Boys Gymnastics, then captain of the WashU club team. This is still rings at a college meet.',
  quote('“After twelve years as a gymnast, both my ankles had been destroyed.”')],
  bar='RIP my ankles', y=76, pos='50% 46%', at='50% 50%', alt='Jasper holding a position on the still rings in a dark arena, in a maroon singlet')
add('qsearch', 'photo', 'work', (1,2,1,2), WHITE, 'Q-Search', 'Q-Search', [
  'Quantum computers beat ordinary ones at a few things, like factoring. Q-Search looks for more of those things, with a lot of help from AI, and writes down every idea that fails and why, so nobody has to fail the same way twice.',
  'The score, as of November 2026, is 966 ideas ruled out, 0 breakthroughs. They’re all in <a href="#deleted">Recently deleted</a>.',
  go(('The site', 'https://qsearch.jaspersands.com/'), ('The code', 'https://github.com/Jaspersands/qsearch'))],
  bar='it did not work', y=74, cls='doc', link='https://qsearch.jaspersands.com/', alt='The Q-Search site: Looking for quantum speedups, and keeping every idea that fails')
reel = [('kid-bread', '“I’ve always loved bread”'), ('kid-yogurt', '“Yogurt my day 1 fr”'), ('kid-ketchup', '“I used to dip EVERYTHING in ketchup”'), ('kid-first-pizza', '“First photo I can find of me eating pizza”'), ('carnivore', '“I was practically carnivorous until college”'),
  ('triple-steak', '“One might go as far as to say I was the pickiest eater of all time”'), ('lettuce', 'And then, one day, lettuce.'), ('five-food-groups', '“All five food groups”'), ('tomahawk-film', '“I became a vacuum.”'), ('cheesecake', '“I’m so proud of this cheesecake I made.”'), ('frozen-pizzas', '“I love food, I’m so excited to eat tomorrow.”')]
card = lambda big, small: f'<div class="card"><b>{big}</b> <span>{small}</span></div>'
add('film', 'film', 'food small', (2,1,2,1), INK, 'Eating, the motion picture', 'Eating: the motion picture', tile='<b>EATING</b><span>the motion picture</span>')
add('duck', 'words', 'work', (1,1,1,1), '#ffd21f', 'WhatTheDuck', 'WhatTheDuck', [
  'We won the State Street and Classiq challenge at iQuHACK 2026, MIT’s quantum hackathon, plus NVIDIA’s award, by estimating how much money a bank could lose on a bad day. Yes, it’s really called WhatTheDuck.',
  'The ordinary way, ten times the precision costs a hundred times the work. The quantum way it’s about ten. I wrote the state preparation, the threshold oracle and the search, on GPUs.',
  'The same year there was an Audience Favorite at the Harmoniqs Quantum Design Hackathon and a runner-up at the Qualcomm Snapdragon one.',
  go(('The code', 'https://github.com/ShayManor/WhatTheDuck'), ('The slides', 'https://github.com/ShayManor/WhatTheDuck/blob/main/docs/iQuHack_2026_presentation.pdf'))],
  tile='<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M14 62c4 26 22 38 48 38 28 0 46-14 46-36 0-12-8-10-14-4-8 8-20 8-28 2 8-6 12-14 12-24 0-15-12-26-27-26S24 23 24 38c0 8 3 14 8 19-8-2-14 0-18 5z" fill="#fff" stroke="#111318" stroke-width="5" stroke-linejoin="round"/><path d="M25 34 6 38c-3 1-3 5 0 6l20 3z" fill="#ff7a1a" stroke="#111318" stroke-width="5" stroke-linejoin="round"/><circle cx="43" cy="32" r="4.5" fill="#111318"/></svg><b>WhatTheDuck</b>', cls='duck', fig='tile')
add('triple-steak', 'photo', 'food', (1,2,1,2), '#14508f', 'Triple steak', '“My Chipotle order was a bowl of triple steak with no other ingredients…”', [
  '“Maybe I was just early on the keto wave.”', '(Before college I had never tried rice. Or berries.)'],
  pos='50% 60%', at='50% 40% / 50% 84%', alt='Jasper staring into the distance with a bowl that contains only steak; the photo is captioned um')
add('oceanside', 'photo', 'outside', (2,2,2,1), '#8f1d22', 'Triathlon', 'Oceanside 70.3', [
  'That’s a triathlon: swim, bike, run, 5:18, in 2025. Lake Placid was the same year, until a stress fracture had other ideas.',
  'I also do long ocean swims.', quote('“It’s definitely the least stimulating thing I do.”')],
  bar='5 hours 18 minutes later', y=80, pos='46% 50%', at='48% 8%', alt='Jasper crossing a finish line with both arms thrown wide')
trips = [(1500, '1,500 miles', 'Amsterdam to Barcelona, 2018'), (3200, '3,200 miles', 'Savannah to Los Angeles, 2019'), (1000, '1,000 miles', 'the Montana Rockies, 2021'), (500, '500 miles', 'Jasper to Banff, 2025')]
add('miles', 'words', 'outside', (2,1,2,1), NEON, 'Four bike trips, to scale', 'Four trips, about 6,200 miles', [
  '<ol class="trips">' + ''.join(f'<li style="--m:{m}"><b>{a}</b> <span>{b}</span></li>' for m, a, b in trips) + '</ol>',
  'All of it self-supported, which is a nice way of saying I carried everything.'], tile='<span class="to">' + ''.join(f'<span style="--m:{m}">{a}</span>' for m, a, b in trips) + '</span>', cls='miles')
add('qwordle', 'photo', 'work', (2,2,2,2), '#257d47', 'QWordle', 'QWordle', [
  'The word is a quantum circuit: five gates, six guesses, a new one every day. There are three difficulty levels, in case quantum wasn’t difficult enough.',
  go(('Play today’s', 'https://qwordle.jaspersands.com'))], bar='wordle, but quantum, sorry', y=79.5, cls='doc', link='https://qwordle.jaspersands.com', alt='A QWordle game solved in five guesses, letters on green, yellow and grey squares')
add('kid-laptop', 'photo', 'work small', (2,2,2,2), '#14508f', 'Small Jasper at a laptop', '“I was getting ready for our technological future from a young age”', [
  'The sheet on the table is about timing a hamster in a maze, first with broccoli and then with cheese.'],
  bar='first day at work', y=82, pos='46% 40%', at='46% 30%', alt='Jasper as a small kid in a racing-car T-shirt, typing on a large black laptop')
add('f1', 'photo', 'work', (2,1,2,1), INK, 'F1 Fantasy Helper', 'F1 Fantasy Helper', [
  'Picks a Formula 1 fantasy team under the budget cap. Computer scientists call this the knapsack problem. The knapsack is full of cars.',
  go(('Try it', 'https://f1.jaspersands.com'))], bar='no favorite driver', y=80, cls='doc', link='https://f1.jaspersands.com', alt='The F1 Fantasy Helper with a team it picked: five drivers and two constructors for $98.6 million')
add('tdf', 'photo', 'work', (2,1,2,1), '#ffd21f', 'Tour de France Fantasy Helper', 'Tour de France Fantasy Helper', [
  f'Same idea as the Formula 1 one, but the engines are people. It’s a rebuild of Marek Šulik’s site of the same name.',
  go(('Try it', 'https://tdf.jaspersands.com'))], bar='same but with climbing', y=80, cls='doc', link='https://tdf.jaspersands.com', alt='The Tour de France Fantasy Helper, a long list of riders and prices')
add('memoir', 'words', 'food words', (2,1,2,1), LEAF, 'Memoir of a reformed picky eater', 'Memoir of a reformed picky eater', [
  quote('“I know all the foods I like, and anything I don’t like, I hate.”'),
  'How I went from eating almost nothing to eating everything on the table, including yours. September 2026.',
  go(('Read it on Substack', SUB + '/p/memoir-of-a-reformed-picky-eater'))], tile='<b>Memoir of a reformed picky eater</b><span>an essay, with ketchup</span>')
add('tomahawk', 'photo', 'food', (1,1,1,1), INK, '34oz Tomahawk Ribeye', '“Food challenge heaven. They’d never seen anyone eat the steak this fast”', [
  'Yes, I logged it as a workout.'],
  pos='50% 0', at='0 0', alt='A workout app: 34oz Tomahawk Ribeye, still hungry tbh, 99% Jasper 1% Tomahawk, with two photos of Jasper eating a very large steak')
add('kid-ketchup', 'photo', 'food small', (1,1,1,1), '#7a2a16', 'Small Jasper and ketchup', '“I used to dip EVERYTHING in ketchup, including the apples and bananas you see in the background…”',
  bar='yes, that’s ketchup', y=80, pos='30% 50%', at='30% 50%', alt='Jasper as a small kid with a plate of apple and banana slices and a separate plate of ketchup')
add('cheesecake', 'photo', 'food', (2,2,2,2), '#d9a55f', 'A cheesecake', '“I’m so proud of this cheesecake I made. Cheesecake used to be a very scary thing to see on my plate.”', [
  '“Just because I became an adventurous eater doesn’t mean I became an adventurous cook.”'],
  bar='I MADE this', y=72, pos='30% 50%', at='30% 50%', alt='Jasper, completely deadpan, next to a homemade cheesecake on the stove')
add('deleted', 'live', 'work', (1,1,1,1), '#e9e9ee', 'Recently deleted (966)', 'Recently deleted', [
  'These are <a href="#qsearch">Q-Search’s</a> 966 ideas for new quantum speedups. Each one got attacked until it broke.'],
  tile='<b>Recently deleted (966)</b>', alt='A grid of 966 small grey crosses', says='Items here stay deleted. Go on, try.')
add('jobs', 'words', 'work words', (1,1,1,1), PINE, 'People who have paid me: 5', 'People who have paid me', [names(
  ('Smack Technologies', 'AI intern, summer 2026. I built the physics and sensor simulations under their AI, and made corpus generation 64 times faster.'),
  ('Highnote', 'Security engineering, summer 2024. I built the security monitoring for a company that issues payment cards. Over a terabyte of logs a day, more than 100 alarms.'),
  ('Mindtrip', 'Software engineering, summer 2023. I built the tools that stopped engineers from editing the live database by hand. Saved about 250 hours a month and an unknown number of heart rates.'),
  ('Bugcrowd', 'Application security, summer 2020. I read bug reports from hackers all over the world and worked out which ones were real.'),
  ('Sparkiverse', '2020. I taught kids to code. When COVID hit, class moved into Minecraft.'))], tile='<b>People who have paid me</b><span>5</span>', cls='num')
add('candy', 'photo', 'food', (1,2,1,2), PINK, 'In a sweet shop', '“Can’t get enough of the sour patch”', ['It’s all in the face.'],
  pos='14% 40%', at='20% 30% / 20% 4%', alt='Jasper with both hands behind the head, grinning at bowls of candy in a sweet shop')
add('labs', 'words', 'work words', (1,1,1,1), SKY, 'People who have let me near their data: 6', 'People who have let me near their data', [names(
  ('Diraq and UNSW', 'Sydney, 2026 to 2027. <a href="#stripes">My thesis.</a>'),
  ('Cidon Systems Research Lab', 'Columbia. Catching spam and phishing, with Dr. Asaf Cidon and Barracuda Networks.'),
  (A('Desdr', 'https://columbia-desdr.github.io/'), 'Columbia. Working out crop losses for insurance where there’s barely any history, with Dr. Eugene Wu.'),
  ('CRIS Lab', 'Columbia. Stopping protein models from making things up, with Dr. Venkat Venkatasubramanian.'),
  (A('Foster Care Policy Database', 'https://github.com/Jaspersands/fosterTuning'), 'WashU. A language model that answers questions about foster-care rules. There are about 50,000 documents of them.'),
  ('Computer Vision &amp; AI Lab', 'WashU. Billions of forum posts, with Dr. Umar Iqbal.'))], tile='<b>People who have let me near their data</b><span>6</span>', cls='num')
add('five-food-groups', 'photo', 'food', (2,2,2,1), '#1f7f9c', 'All five food groups', '“Pretty much what I had for every lunch and dinner of freshman and sophomore year. All five food groups: chicken, broccoli, apple, banana, chocolate milk”',
  bar='all five food groups', y=78, pos='50% 62%', at='50% 50%', alt='A takeout tray of broccoli and chicken with an apple, a banana and a bottle of chocolate milk; Jasper holds a knife and fork upright')
add('crossplay', 'photo', 'work', (2,2,2,2), '#bfe5d8', 'CrossplayAI', 'CrossplayAI', [
  'Show it a screenshot of your Crossplay board and it suggests moves. It won’t be offended if you ignore them.', '(This board is made up. Nobody ever gets KETCHUP.)',
  go(('Try it', 'https://crossplay.jaspersands.com'))], bar='not cheating (?)', y=88, cls='doc', link='https://crossplay.jaspersands.com', alt='A Crossplay board with the words JASPER, SANDS, KETCHUP, PASTA, STEAK and PIZZA, twice')
add('lettuce', 'photo', 'food', (1,1,1,1), '#3f7d20', 'First lettuce', '“Pictured: Jasper with his first ever Chipotle including an ingredient other than steak”',
  bar='not pictured: joy', y=82, pos='30% 30%', at='40% 30% / 40% 88%', alt='Jasper, glum, holding a burrito bowl full of lettuce')
add('school', 'words', 'work words', (1,1,1,1), NEON, 'People who have graded me: 2', 'People who have graded me', [names(
  ('Columbia', 'MS in computer science, quantum computing track, until May 2027. On the side I ran the quantum algorithms reading group. We got through all 33 chapters of Andrew Childs’ notes.'),
  ('WashU in St. Louis', 'BS in computer science and economics, 2021 to 2025, with a spring in Copenhagen.')),
  'I’ve graded back, too: teaching assistant for Intro to Quantum Computing, for Parallel and Concurrent Programming, and for Reverse Engineering and Malware Analysis.'], tile='<b>People who have graded me</b><span>2</span>', cls='num')
def squares(words):      # one square of text, and what is left of it at 1/5, 1/16 and 1/39 of the area
    s = ''.join(f'<path fill="{c}" d="M0 0h{100/k**.5:.2f}v{100/k**.5:.2f}H0z"/>' for k, c in ((1, NAVY), (5, SKY), (16, PINK), (39, NEON)))
    if words: s += '<g font-weight="700" font-size="4.6" fill="#111318"><text x="2.4" y="6.6">1/39</text><text x="2.4" y="22.6">1/16</text><text x="2.4" y="42">1/5</text><text x="2.4" y="96" fill="#fff">the original</text></g>'
    return f'<svg class="fill" viewBox="0 0 100 100" preserveAspectRatio="xMinYMin slice"{"" if words else " aria-hidden=true"}>{s}</svg>'
add('compression', 'words', 'work words', (1,1,1,1), NAVY, 'LLM-based compression', 'Practical LLM‑based lossless compression', [
  'If a language model can guess the next word, you don’t have to save it. Storing only the surprises makes text 5 to 16 times smaller on average, and 39 times on its best day. It is also so slow that you should keep using gzip.', 'With Mike Azure, 2025.',
  go(('The write-up', R + 'practical-llm-based-lossless-compression.pdf'), ('The code', 'https://github.com/Jaspersands/LLMcompression'))],
  tile=squares(False), bar='smaller, slower', y=66, fig=squares(True), alt='A big navy square for the original text, with squares a fifth, a sixteenth and a thirty-ninth of its size in the corner')
def tree(n):      # a tree in the hyperbolic plane, on the Poincaré disk: every branch has the same length there
    t = math.tanh(1.02 / 2); mob = lambda z, a: (z + a) / (1 + a.conjugate() * z); seg = {k: [] for k in range(n)}
    def grow(z, ang, k):      # z = where we are, ang = the direction we came in, seen from z
        if k == n: return
        for d in ((0, 2.0944, 4.18879) if k == 0 else (ang + 1.0472, ang - 1.0472)):
            w = mob(t * complex(math.cos(d), math.sin(d)), z); pts = [mob(t * s / 4 * complex(math.cos(d), math.sin(d)), z) for s in (0, 2, 4)]
            seg[k].append('M' + 'L'.join(f'{50+48*p.real:.1f} {50+48*p.imag:.1f}' for p in pts)); back = mob(z, -w); grow(w, math.atan2(-back.imag, -back.real), k + 1)
    grow(0j, 0, 0); return ''.join(f'<path stroke-width="{max(.28, 1.5*.74**k):.2f}" d="{"".join(v)}"/>' for k, v in seg.items())
def disk(n): return f'<svg class="fill" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.6" fill="#fff" stroke="#111318" stroke-width="1"/><g fill="none" stroke="#111318" stroke-linecap="round" stroke-linejoin="round">{tree(n)}</g></svg>'
add('hyperamr', 'words', 'work words', (1,1,1,1), '#e6e1f5', 'HyperAMR', 'HyperAMR', [
  'Bits of bacterial DNA and the antibiotics they shrug off, filed together in a curved space that has more room the further out you go. (Every branch in this drawing is the same length. That’s the curved part.)', 'With John C. Papciak, 2025.',
  go(('The write-up', R + 'hyperamr_paper.pdf'))], tile=disk(6), bar='bacteria, curved room', y=74, cls='dim', fig=disk(8), alt='A tree drawn inside a circle, its branches crowding toward the edge')
add('adiabatic', 'photo', 'work words', (2,1,2,1), '#c8431c', 'Perfect on paper', 'Perfect on paper', [
  'We had a correction that was exact on paper. Then we simulated it with a real IBM chip’s noise, and the computer did better without it.', 'With Kate Bonner.',
  go(('The paper', R + 'noise-aware-adiabatic-ansatz.pdf'), ('The code', 'https://github.com/Jaspersands/digitized-adiabatic-tfim'))],
  bar='made it worse', y=74, cls='doc', alt='A slide that says RESULTS in enormous letters')
add('kid-first-pizza', 'photo', 'food small', (1,1,1,1), ORANGE, 'Small Jasper, pizza', '“First photo I can find of me eating pizza”', [
  '“For every single lunch at my middle school and high school cafeteria, I had cheese or pepperoni pizza (my very, very favorite foods in the world). Without fail. I wish I had receipts for this”'],
  bar='pizza no. 1', y=80, pos='50% 40%', at='50% 40%', alt='Jasper as a small kid eating triangles of pizza at a table by a window')
add('mps', 'words', 'work', (1,1,1,1), '#0f172a', 'A talk: matrix product states', 'Matrix product states', [
  'A talk about how to write down a quantum state that shouldn’t fit in your computer, and when that stops working.', go(('The slides', R + 'mps_presentation.pdf'))], tile='<b>Matrix product states</b><span>a talk</span>', cls='sun')
add('salad', 'photo', 'food', (1,1,1,1), '#5f7d33', 'A salad', '“The world was unprepared for the change it was about to experience”',
  bar='SALAD. AT LUNCH.', y=84, pos='50% 62%', at='50% 60% / 50% 72%', alt='Jasper leaning back at an outdoor table behind a salad')
add('photos-essay', 'words', 'food words', (2,1,2,1), PINK, 'Bonus food photos for all my super fans', 'Bonus food photos for all my super fans', [
  quote('“Maybe went a bit overkill here but it’s my substack so whatever”'),
  'The evidence, September 2026. A lot of the pictures on this wall came from there.',
  go(('See it on Substack', SUB + '/p/bonus-photos-for-all-my-super-fans'))], tile='<b>Bonus food photos for all my super fans</b><span>the evidence</span>')
add('qsvt', 'words', 'work', (1,1,1,1), '#1f6fd0', 'Another talk: quantum signal processing', 'Quantum signal processing', [
  'Another talk. Many quantum algorithms turn out to be one idea wearing different hats.', go(('The slides', R + 'qsvt_presentation.pdf'))], tile='<b>Quantum signal processing</b><span>another talk</span>')
add('frozen-pizzas', 'photo', 'food', (2,2,2,2), RED, 'Three frozen pizzas', '“Katie’s found in NYC!”', [
  'For context: “Me and my favorite food ever: Ezzo Pepperoni Pizza at Katie’s Pizza and Pasta. Unbeaten”'],
  bar='do not speak to me', y=84, pos='50% 40%', at='50% 30% / 50% 24%', alt='Jasper solemnly presenting a stack of three frozen pizzas in a shop')
add('carnivore', 'photo', 'food small', (1,1,1,1), '#6d4408', 'Small Jasper, ribs', '“I was practically carnivorous until college”', [
  '“My go-to order at restaurants was plain chicken or plain steak, ideally alone on the plate. They could NOT be touching other foods or have any sauce on them.”'],
  pos='55% 50%', at='52% 50%', alt='Jasper as a kid gnawing a rack of ribs in front of a mural')
add('lettuce-one', 'photo', 'food', (1,1,1,1), NAVY, 'At the burrito counter', '“No commentary necessary…”',
  bar='NO MORE JUST STEAK', y=74, cls='dim', pos='50% 30%', at='50% 60% / 50% 18%', alt='Jasper at a burrito counter, unsmiling; the photo is captioned First time getting lettuce (NO MORE JUST STEAK)')
add('kid-yogurt', 'photo', 'food small', (1,1,1,1), PINE, 'Small Jasper, yogurt', '“Yogurt my day 1 fr”', pos='50% 40%', at='50% 40% / 50% 54%', alt='Jasper as a toddler with a yogurt mustache')
add('aslingo', 'words', 'work', (2,1,2,1), RED, 'ASLingo', 'FIRST PLACE BABY!!!!', [
  'That’s what the README says, in those capitals. ASLingo is an app for learning sign language, made for a class by a team of three in the fall of 2024.'], tile='<b>FIRST PLACE BABY!!!!</b><span>from the README of ASLingo</span>', cls='loud')
add('qubityield', 'words', 'work', (1,1,1,1), WHITE, 'QubitYield', 'Better qubits, price on request', [
  'QubitYield puts a price on a better quantum processor. We made it at Columbia’s Lab-to-Market Quantum &amp; AI hackathon in November 2026. The data is fictional and the results are simulated, so please don’t buy anything.'], tile='<b>Better qubits</b><span>price on request</span>', cls='sale')
add('dirt', 'words', 'work', (1,1,1,1), '#6b3f1d', 'JaspersCoolDirt', 'Jaspers<wbr>Cool<wbr>Dirt', [
  'A public repository of mine, September 2020. It isn’t even the oldest one. That one is from October 2017 and holds a single file, a README that is only its own name.'], tile='<b>Jaspers<wbr>Cool<wbr>Dirt</b><span>a real repository</span>', cls='dirt')
add('hello', 'words', 'work words outside food', (2,1,3,1), ORANGE, 'Say hello', 'Say hello', [
  f'<p class="mail">{mail}</p>',
  'I’m looking for a full-time job in quantum computing or AI research from July 2027. I’m also happy to talk about the Vikings, Lego, Harry Potter or Formula 1.',
  quote('“You probably feel like you know me a bit better now. But I don’t know you any better. So if you read this, you’re now obligated to tell me a deep, dark secret. I await.”'),
  go(('Résumé', R + 'jaspersands_resume.pdf'), ('CV', R + 'jaspersands_cv.pdf'), ('GitHub', 'https://github.com/Jaspersands'), ('LinkedIn', 'https://www.linkedin.com/in/jaspersands')) + f'<p>I write at {A("sasperjands.substack.com", SUB)}, which isn’t a typo.</p>'],
  tile=f'<b>Say hello</b><span>{MAIL}</span>')
add('kid-bread', 'photo', 'food small', (2,2,3,3), '#a9c6e8', 'The oldest one', '“Under one year old. Don’t worry. I’ve always loved bread”',
  bar='the beginning', y=84, pos='50% 42%', at='50% 42% / 50% 28%', alt='Jasper as a baby in a blue sweater, biting into a bread roll bigger than a fist')

# Lines for whatever squares are left over at the end of a wall: (words, essay it is from, tabs it suits)
spare = [('At any dinner I was at, there were no leftovers.', 'memoir', 'food small'), ('This is why we have error-correcting codes!', 'humanity', 'work'),
  ('All eleven of you, form an orderly line.', 'humanity', 'words'), ('I eat, sleep, and scroll just like any other human.', 'humanity', 'outside'),
  ('AI has not solved writing yet. It’s pretty clunky.', 'humanity', 'work words'), ('I have come to the conclusion that taste is the most overrated sense. Feel free to debate me on this.', 'memoir', 'food'),
  ('You are a new person every single second (this is my official position on anything I’ve said in the past).', 'humanity', 'outside words small'), ('I bring dry oats, specifically oat bran, with me everywhere I go.', 'memoir', 'food outside'),
  ('Throw whatever you got at me. The comments are open.', 'humanity', 'words work')]

# ---- order: packs flush at 8 and 3 columns; order.cjs looks for it again when the tiles change ----
json.dump([dict(id=t['id'], span=t['span'], c=t['c'], kind=t['kind']) for t in T], open('tiles.json', 'w'))
if not os.path.exists('order.json') or sorted(json.load(open('order.json'))) != sorted(t['id'] for t in T): subprocess.run(['node', 'order.cjs'], check=True)
T = [next(t for t in T if t['id'] == i) for i in json.load(open('order.json'))]

e = lambda s: html.escape(s, quote=True)
def size(d, n): return subprocess.run(['identify', '-format', '%w %h', f'{O}img/{d}/{n}.webp'], capture_output=True, text=True).stdout.split()
def plain(t): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]*>', ' ', t))).strip()
EM = {c: w for w, cs in {0.25: 'j', 0.30: '’!.,', 0.35: 'il', 0.40: 'frt-‑', 0.45: '1I', 0.50: 'c“”', 0.55: '79asvxyzFL', 0.60: '235bdeghknopquEJSZ?', 0.65: '0468BCPRTV', 0.70: 'ADHKUXY', 0.75: 'wGNOQ', 0.85: '…', 0.90: 'mMW'}.items() for c in cs}      # how wide each letter of the heavy weight is, in ems
def ems(t): return sum(EM.get(c, .3) - .04 for c in t)
def poster(q, rest, extra, ar, at):      # the biggest a heading can be next to its picture (in vw, for a 1440 x 900 screen), under it (for a 390 x 844 phone) and under it on a tablet (768 x 960)
    words = [ems(w) for w in re.split(r'(?<=-)|\s', q) if w]; quoted = q[0] == '“'
    def tall(size, W):      # height once wrapped, or too much if a word doesn't fit
        x, n = 0, 1
        for w in words: x, n = (w * size, n + 1) if x and x + (w + .22) * size > W else (x + (w + .22) * size, n)
        return 1e9 if max(words) * size > W - 4 else n * size * 1.02 + .5 * size
    def biggest(W, H, small, lo, hi):
        H = min(H * .74, H - (math.ceil(len(rest) * .5 * small / W + extra) * small * 1.42 if rest else 0))
        return next((s for s in range(hi, lo, -1) if tall(s, W * .95) <= H), lo)
    side = min(max(.42 * 1440, 900 * ar), .68 * 1440); top = min(max(.46 * 844, 390 / at), .62 * 844); mid = min(max(.4 * 960, 768 / at), .54 * 960)
    return f'--q:{biggest(1440 - side - 43 - 63, 900 - 43 - 90, 27 if len(rest) < 175 else 22, 34, 136 if quoted else 112) / 14.4:.2f};--qt:{biggest(350, 844 - top - 18 - 76, 20, 23 if quoted else 33, 66 if quoted else 40) / 3.9:.2f};--qs:{biggest(722, 960 - mid - 18 - 76, 20, 32 if quoted else 44, 92 if quoted else 64) / 7.68:.2f};--l:{max(words):.2f};'
wall = views = ''
for i, t in enumerate(T):
    id, k, (w, h, pw, ph) = t['id'], t['kind'], t['span']; i_ = '#111318' if t['c'] in dark_ink else '#fff'; col = f'--c:{t["c"]};--i:{i_}'
    # the tile
    inner = ''
    if k in ('photo', 'film'): iw, ih = size('t', id); inner = f'<img src="img/t/{id}.webp" width="{iw}" height="{ih}" alt=""{"" if i < 6 else " loading=lazy"}>'
    if k == 'live': inner = f'<canvas data-toy="{id}" aria-hidden="true"></canvas>'
    seen = re.sub(r'\s+', ' ', re.sub('<[^>]*>', ' ', t['tile'] or '')).strip()
    if t['tile']: inner += t['tile'] if t['tile'].startswith(('<svg class="fill"', '<span class="lab"', '<span class="to"')) else f'<span class="in">{t["tile"]}</span>'
    inner = re.sub(r'(</b>|</span>)(?=<span)|(?=<br>)', r'\1 ', inner)      # so the parts don't run together when the page is read aloud or copied
    if t['bar']: inner += f' <span class="bar">{e(t["bar"])}</span>'
    title = '' if (seen and k != 'live' and id != 'miles') or id == 'deleted' or (t['bar'] or '').startswith(t['name']) else f'<span class="vh">{e(t["name"])}{": " if t["bar"] or seen else ""}</span>'
    st = f'--w:{w};--h:{h};--pw:{pw};--ph:{ph};{col}' + (f';--p:{t["pos"]}' if t['pos'] else '') + (f';--y:{t["y"]}%' if t['bar'] else '')
    wall += f'<li class="{" ".join(filter(None, [k, t["cls"]]))}" data-k="{t["tag"]}" style="{st}"><a href="#{id}" id="t-{id}">{title}{inner}</a></li>\n'
    # the page it opens
    fig = ar = ''
    if k == 'photo':
        iw, ih = map(int, size('f', id)); ar = iw / ih; at = ar; tw, th = map(int, size('t', id)); same = abs(tw / th / ar - 1) < .02; tall = os.path.exists(f'{O}img/f/{id}-tall.webp'); src = ''
        if tall: tw, th = map(int, size('f', id + '-tall')); at = tw / th; src = f'<source media="(max-aspect-ratio: 11/10)" srcset="img/f/{id}-tall.webp" width="{tw}" height="{th}">'
        img = f'<img src="img/f/{id}.webp" width="{iw}" height="{ih}" loading="lazy" alt="{e(t["alt"])}">'; img = f'<picture>{src}{img}</picture>' if tall else img
        at = t['top'] or at; fig = f'<a href="{t["link"]}" target="_blank" rel="noopener">{img}</a>' if t['link'] else img; ar = f'--ar:{ar:.3f};--at:{at:.3f};' + ('--low:0px;' if t['top'] else '') + (f'--p:{t["at"].replace(" / ", ";--ps:")};' if t['at'] else '') + (f'--thumb:url(img/t/{id}.webp);' if same else '')
    elif k == 'live': ar = '--ar:.92;'; fig = f'<canvas data-toy="{id}" data-big role="img" aria-label="{e(t["alt"])}"></canvas>'
    elif k == 'film':
        shots = ''
        for n, line in reel: iw, ih = map(int, size('f', n)); alt = next((x['alt'] for x in T if x['id'] == n), 'Two pictures of Jasper eating the same very large steak'); shots += f'<div{" class=tall" if iw / ih < .8 else ""}{" style=--p:20%" if n == "lettuce" else ""}><img src="img/f/{n}.webp" width="{iw}" height="{ih}" loading="lazy" alt="{e(alt)}"><p><span>{line}</span></p></div>\n'
        fig = f'<div class="reel">{card("EATING", "the motion picture")}\n{shots}{card("The end", "“I rate being a picky eater 2.5/10, would not recommend.”")}</div>'
    elif t['fig'] == 'tile': fig = re.sub('<b>.*?</b>', '', t['tile'])
    elif t['fig']: fig = f'<div role="img" aria-label="{e(t["alt"])}">{t["fig"]}</div>'
    body = ''.join(p if p.startswith(('<p', '<ul', '<ol', '<blockquote')) else f'<p>{p}</p>' for p in t['body']).replace('Dr. ', 'Dr.&nbsp;')
    rest = plain(body); q = ' class="q"' if t['h'].startswith('“') else ''; ends = body.count('</p>') * .6 + ('links' in body) * 1.6 + (k == 'live') * 5; st = ar + (poster(plain(t['h']), rest, ends, *((iw / ih, at) if k == 'photo' else (.92, 1) if k == 'live' else (1, 1))) if fig else '')
    mood = ['' if fig else 'flat', 'pano' if k == 'photo' and iw / ih > 1.9 else '', 'short' if fig and 0 < len(rest) < 175 and '<ul' not in body and 'links' not in body else '']
    ctl = f'<div class="ctl"><p class="says" aria-live="polite">{t["says"]}</p></div>' if t['says'] else '<div class="ctl vh"><p class="says" aria-live="polite"></p></div>' if k == 'film' else ''
    title = re.sub(r'(\S+…”)$|(\S*‑\S*)', lambda m: f'<span>{m[0].replace("‑", "-")}</span>', t['h']); say = f'<div class="say"><h2 id="h-{id}" tabindex="-1"{q}>{title}</h2>{f"<div class=body>{body}</div>" if body else ""}</div>'
    views += f'<article class="view {" ".join(filter(None, [k, t["cls"], *mood]))}" id="{id}" data-name="{e(t["name"])}" style="{st}{col}" aria-labelledby="h-{id}">\n{say}\n{f"<figure>{fig}</figure>" if fig else ""}{ctl}\n</article>\n'
spares = ''.join(f'<li data-k="{k}"><a href="#{i}">“{q}”</a></li>\n' for q, i, k in spare)
tpl = io.open('template.html', encoding='utf8').read().replace('@@WALL@@', wall).replace('@@VIEWS@@', views).replace('@@SPARE@@', spares)
home = re.search(r'<script src="\.\./back\.js".*?</script>\n', io.open(O + 'index.html', encoding='utf8').read())      # the corner button that leads back to the list of sites is added from outside: keep it
if home: tpl = tpl.replace('</body>', home[0] + '</body>')
io.open(O + 'index.html', 'w', encoding='utf8').write(tpl)
print(len(T), 'tiles, index.html', len(tpl.encode()) // 1024, 'KB')
