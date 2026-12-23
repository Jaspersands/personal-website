/* everything on the backs. Facts from FACTS.md, quotes word for word.
   Voice: the back of a baseball card. The card talks about the player, in shorthand and without pronouns; the player only talks in quotation marks. */
const a = (href, t, note = '') => `<li><a href="${href}" target="_blank" rel="noopener">${t}${note ? `<small>${note}</small>` : ''}</a></li>`;
const links = (...l) => `<ul class="links">${l.join('')}</ul>`;
const vit = rows => `<dl class="vitals">${rows.map(([k, v]) => `<div><dt>${k}</dt> <dd>${v}</dd></div>`).join('')}</dl>`;
const table = (cap, head, rows, foot, cls = '') => `<table class="stats${cls ? ' ' + cls : ''}"><caption>${cap}</caption>${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr></tfoot>` : ''}</table>`;
const bio = (...p) => `<div class="bio">${p.map(x => `<p>${x}</p>`).join('')}</div>`;
const trivia = (q, ans) => `<div class="trivia"><p class="q"><b>Trivia</b> ${q}</p><p class="ans">${ans}</p></div>`;
const post = (href, t, note, text) => `<li><a href="${href}" target="_blank" rel="noopener"><b>${t}</b><small>${note}</small></a><p>${text}</p></li>`;

const C = [
{ n: 1, id: 'checklist', name: 'Checklist', short: 'Checklist', sub: 'Series One', alt: 'Card 1, the checklist: all eighteen cards by number, with boxes to tick. Nobody has ever been happy to pull this card.',
  back: table('Set totals', null, [['Cards', '18'], ['With foil', '@FOILS@'], ['One-of-ones', '1'], ['Misprints', '1'], ['Photographs', '9'], ['Doubles', '0'], ['Sticks of gum', '1']]) +
    bio('All statistics are real. The gum is simulated.', 'Blue ticks on the front: cards seen so far.') +
    trivia('How many packs to finish the set?', 'One. Terrible way to run a card company.') },

{ n: 2, id: 'jasper', name: 'Jasper Sands', short: 'Jasper Sands', sub: 'Base card', alt: 'Card 2, the base card: Jasper Sands, Columbia, on loan to Sydney. Position MS. Free agent July 2027.',
  back: vit([['Position', 'Master’s student, quantum computing'], ['Club', 'Columbia'], ['On loan to', 'Diraq and UNSW Sydney, until May 2027'], ['Contract', 'Free agent from July 2027. Open to <span class="nb">full-time</span> offers in quantum computing and AI research']]) +
    links(a('https://jaspersands.com/assets/jaspersands_resume.pdf', 'Résumé', 'PDF'), a('https://jaspersands.com/assets/jaspersands_cv.pdf', 'CV', 'PDF')) +
    table('Complete record, latest season first', ['Year', 'Team', 'Position', 'Notable'], [
      ['2026–27', 'Diraq and UNSW Sydney', 'Thesis', 'Training a neural network to scout silicon qubits (card 8)'],
      ['2025–27', 'Columbia', 'MS, computer science', 'Track: quantum computing'],
      ['2026', 'Smack Technologies', 'AI intern', 'Physics and sensor simulation under their AI. Corpus generation: 64× faster'],
      ['2025–26', 'Columbia quantum algorithms reading group', 'Player-manager', '33 for 33: every chapter of Andrew Childs’ notes'],
      ['2025–26', 'Cidon Systems Research Lab, Columbia', 'Research', 'Defense: spam and phishing detection, with Barracuda Networks'],
      ['2025', '<a href="https://columbia-desdr.github.io/" target="_blank" rel="noopener">Desdr, Columbia</a>', 'Research', 'Crop-loss estimates for places with little history. Small sample size'],
      ['2025', 'CRIS Lab, Columbia', 'Research', 'Generative protein models that hallucinate less'],
      ['2021–25', 'WashU, St. Louis', 'BS, computer science and economics', 'Also captain, club gymnastics (card 9)'],
      ['2024–25', '<a href="https://github.com/Jaspersands/fosterTuning" target="_blank" rel="noopener">Foster Care Policy Database, WashU</a>', 'Research', 'LLaMA-3, fine-tuned to field questions about foster-care rules. Policy documents: about 50,000'],
      ['2024–25', 'Computer Vision &amp; AI Lab, WashU', 'Research', 'Pipelines for parsing forum posts. Career total: billions'],
      ['2024', 'Highnote', 'Cybersecurity engineer intern', 'Security monitoring for a card company (the payment kind). Detections: 100+, on more than a terabyte of logs a day'],
      ['2024', 'DIS Copenhagen', 'Spring semester', 'Away game'],
      ['2023', 'Mindtrip', 'Software engineer intern', 'AI travel startup, internal tools. Saves: about 250 engineering hours a month'],
      ['2020', 'Bugcrowd', 'Associate application security engineer', 'Security-bug reports from around the world, called fair or foul'],
      ['2020', 'Sparkiverse', 'Programming instructor', 'Coached kids in code. COVID season played on Zoom and custom Minecraft servers']
    ], ['Career', '3 schools', '5 jobs', '6 research groups'], 'record') +
    vit([['Assistant coach', 'TA for Intro to Quantum Computing (Columbia), Parallel &amp; Concurrent Programming, Reverse Engineering &amp; Malware Analysis (both WashU)'], ['Also played for', 'Columbia Autonomous Racing Club, WashU Votes, St. Louis Tutor Me']]) +
    trivia('Name Jasper’s three best positions.', '“my areas of mediocre expertise, computer science, math, and physics”') },

{ n: 3, id: 'paper', name: 'The paper', short: 'The paper', sub: 'with Muhammad Imran', foil: 'gold', finish: 'Gold foil, one of one. Tilt it: the same 13 dots, joined in a different order each time.', alt: 'Card 3, one of one, in gold foil: The paper, by Imran and Sands. Around a thirteen-pointed star runs the title, Polynomial sequences and hidden subgroups in nilpotent groups. arXiv, 14 December 2026.',
  back: `<p class="full-title">Polynomial sequences and hidden subgroups in nilpotent groups</p>` +
    vit([['Authors', 'Muhammad Imran (Universitas Indonesia and University of Birmingham) and <span class="nb">Jasper Sands (Columbia)</span>'], ['Position', 'Exact quantum algorithm'], ['Opponent', 'The hidden subgroup problem'], ['League', 'Nilpotent groups of fixed class']]) +
    links(a('https://arxiv.org/abs/2612.21838', 'arXiv:2612.21838', '14 December 2026'), a('https://arxiv.org/pdf/2612.21838', 'PDF', '28 pages')) +
    bio('Shor’s algorithm finds a hidden pattern that repeats, and that’s enough to factor numbers. Needs a game where batting order doesn’t matter: a then b, b then a, same score. In this league the order counts. Swap two and it does damage, though the damage dies out after a fixed number of steps. The paper’s algorithm finds the pattern anyway, every time (probability one).',
      '<b>Trick play.</b> Every copy of the quantum state carries a number. The numbers have to add up to zero. Say they’re all 1s, on a counter that rolls over at 5. With singles only, that takes five copies. The paper moves the game to a bigger group, where a copy can be stretched. Stretch it by 2 and its 1 counts as 4: a single stretched into a home run. 1&nbsp;+&nbsp;4&nbsp;=&nbsp;5, back to zero, in two copies.') +
    table('Copies needed when every number is a 1 <span class="nb">(Heisenberg group, each step)</span>', ['Counter', 'Singles', 'Stretched', 'The sum'], [['5', '5', '2', '1 + 4 = 5'], ['7', '7', '3', '1 + 4 + 9 = 14'], ['11', '11', '3', '1 + 1 + 9 = 11'], ['13', '13', '2', '4 + 9 = 13'], ['101', '101', '2', '1 + 100 = 101']], ['At worst', 'no limit', '3', ''], 'figs sums') +
    bio('<b>Scorer’s note.</b> One step was inspired by a manuscript from <span class="nb">Q-Search</span>, Jasper’s AI search (card 6). The authors haven’t verified it and the paper doesn’t rely on it. Ruled no assist.') +
    trivia('What is this algorithm’s average?', '1.000. That’s what exact means.') },

{ n: 4, id: 'qec', name: 'stabilizer-qec', short: 'stabilizer-qec', sub: 'Decoder', foil: 'lattice', finish: 'Lattice foil. Tilt one way for the X checks, the other way for the Z checks.', alt: 'Card 4, in lattice foil: stabilizer-qec, 27.5 million shots. A checkerboard surface code with three red errors and the two yellow checks that noticed them.',
  back: bio('Qubits commit errors all game long, and nobody gets to look. A qubit is like a sealed pack: open it and it’s ruined. So one good qubit gets spread over a grid of so-so ones, with umpires in between, officially called checks. An umpire can’t say who slipped, only that somebody close by did. Working out who is called decoding.',
      'stabilizer-qec is a simulator for that game, plus the decoders, written in Rust. Tested on replays: 550 of Google’s Willow and Sycamore memory experiments, rebuilt from the raw measurements.') +
    table('Career totals', null, [['Google shots rebuilt', '27.5 million'], ['Bits that didn’t match', '0'], ['Threshold, exact matching', '3.2%'], ['Threshold, Union-Find', '2.7%']]) +
    bio('Under 3.2% noise, a bigger roster helps. Over it, that’s just more players making errors. (Phenomenological noise, if you’re keeping score.)') +
    vit([['Home fields', 'Surface codes (rotated, XZZX), IBM’s gross code'], ['Also plays', 'Lattice surgery'], ['Decoders', 'Sparse blossom, BP+OSD, Union-Find'], ['Sparse blossom vs. PyMatching', 'Dead even, shot for shot']]) +
    links(a('https://qcompiler.jaspersands.com/', 'Try it', 'qcompiler.jaspersands.com'), a('https://github.com/Jaspersands/quantum-simulator-qec', 'Code', 'GitHub'), a('https://qcompiler.jaspersands.com/report/report.html', 'Report'), a('https://pypi.org/project/stabilizer-qec/', 'PyPI'), a('https://doi.org/10.5281/zenodo.23212075', 'DOI')) +
    trivia('Three qubits on the front have gone wrong. Why are only two tiles lit?', 'A chain of errors only shows at its ends. Working out the middle is the job.') },

{ n: 5, id: 'ft', name: 'ft-algorithms', short: 'ft-algorithms', sub: 'Shor’s algorithm, with injuries', foil: 'dots', finish: 'Dot foil. There are 143 dots. Go ahead and count.', alt: 'Card 5, in dot foil: ft-algorithms. 143 equals 11 times 13. Not prime. The foil is 143 dots.',
  back: bio('Spring training: 316 experiments on the simulator from card 4, to learn how often the basic moves go wrong while a quantum computer is correcting its own errors. Regular season: Shor’s factoring algorithm, on a simulated machine that gets hurt exactly that often, taking it one injury at a time. Biggest number faced: 143.') +
    table('Shor’s algorithm, N = 35, 0.1% noise: share of runs that hit a right answer', ['Distance', 'Cultivated', 'Injected'], [['9', '.006', '.003'], ['11', '.288', '.222'], ['13', '.703', '.549'], ['15', '.775', '.607'], ['17', '.794', '.612'], ['19', '.790', '']], ['No noise', '.79', ''], 'figs') +
    bio('Not batting averages. They just look great in this column. Distance: how big the error-correcting grid is. Cultivated and injected: two ways to make magic states, which is the real name.', 'Also runs phase estimation for H₂, HeH⁺ and LiH. Projection for one RSA-2048 shot: distance 27 to 29, going by the simulated error rates.') +
    links(a('https://ft.jaspersands.com/', 'Try it', 'ft.jaspersands.com'), a('https://github.com/Jaspersands/ft-algorithms', 'Code', 'GitHub'), a('https://ft.jaspersands.com/report/report.html', 'Report'), a('https://pypi.org/project/ftalgo/', 'PyPI', 'ftalgo'), a('https://doi.org/10.5281/zenodo.23792569', 'DOI')) +
    trivia('How many foil dots across the front? How many down?', '11 and 13. You just factored 143.') },

{ n: 6, id: 'qsearch', name: 'Q-Search', short: 'Q-Search', sub: '0 wins, 966 losses', finish: '966 crosses in the grass. One per loss.', alt: 'Card 6: Q-Search. A green ballpark scoreboard reads won 0, lost 966. No breakthrough yet. There are 966 crosses in the grass.',
  back: bio('966 up, 966 down. Quantum computers outrun ordinary ones at a short list of jobs. Factoring numbers is the famous one. <span class="nb">Q-Search</span> sends AI out looking for more. Every idea that fails goes in the scorebook, with the reason.') +
    table('Season to date (12 November 2026)', null, [['Ideas ruled out', '966'], ['Experiments', '796'], ['Proofs still owed', '24'], ['Speedups claimed', '0']]) +
    links(a('https://qsearch.jaspersands.com/', 'Read the losses', 'qsearch.jaspersands.com'), a('https://github.com/Jaspersands/qsearch', 'Code', 'GitHub')) +
    trivia('What does the scoreboard do after a win?', 'Unknown. Never been tested.') },

{ n: 7, id: 'duck', name: 'WhatTheDuck', short: 'WhatTheDuck', sub: 'Challenge winners, 2026', foil: 'streaks', finish: 'Rainbow streak foil, the cheap and cheerful kind.', alt: 'Card 7, in rainbow foil: WhatTheDuck, challenge winners 2026. A ray-traced rubber duck sits in a gold trophy.',
  back: bio('Won the State Street × Classiq challenge at iQuHACK 2026, MIT’s quantum hackathon, with NVIDIA’s award on top. The event: work out how much a bank could lose on a bad day. Name printed as submitted.') +
    vit([['Method', 'Quantum amplitude estimation'], ['Positions played', 'GPU state preparation, threshold oracle, bisection search (all CUDA-Q)']]) +
    bio('Ten times the precision costs ordinary sampling about 100 times the samples. Costs the duck about 10. (1/ε² against 1/ε. Simulations came close.)') +
    table('Tournament record', ['Year', 'Event', 'Finish'], [['2026', 'MIT iQuHACK, <span class="nb">State Street</span> × Classiq challenge', 'Overall winner'], ['2026', 'MIT iQuHACK', 'NVIDIA Ecosystem Award'], ['2026', 'Harmoniqs Quantum Design Hackathon', 'Audience Favorite'], ['2026', 'Qualcomm Snapdragon Hackathon', 'Runner-Up'], ['2026', 'Columbia Lab-to-Market Quantum &amp; AI, with QubitYield, a price tag for better quantum processors', 'Exhibition: fictional data, simulated results'], ['2027', 'NYU Abu Dhabi hackathon', 'Qualified']], null, 'three') +
    links(a('https://github.com/ShayManor/WhatTheDuck', 'Code', 'GitHub'), a('https://github.com/ShayManor/WhatTheDuck/blob/main/docs/iQuHack_2026_presentation.pdf', 'Slides', 'PDF')) +
    trivia('In 2024 Jasper and two teammates made ASLingo for a class. It teaches sign language. How did it finish, according to its README?', '“FIRST PLACE BABY!!!!”') },

{ n: 8, id: 'thesis', name: 'The thesis', short: 'The thesis', sub: 'Top prospect 2027', alt: 'Card 8: top prospect 2027. The back of a pinstriped jersey, THESIS, number 7. Diraq and UNSW Sydney. The seven pinstripes are a synthetic charge-stability map.',
  back: bio('A silicon qubit has to be scouted before it can play. Somebody takes a grainy picture and counts the stripes: one stripe, one electron. Still done by hand. The thesis signs a neural network as the scout.') +
    vit([['Topic', 'Automating the measurement of silicon spin qubits with machine learning'], ['Season', 'September 2026 to May 2027'], ['Coaches', 'Dr. Nard Dumoulin Stuyck (Diraq/UNSW), <span class="nb">Dr. Henry Yuen (Columbia)</span>'], ['Builds on', '<a href="https://arxiv.org/abs/2607.20871" target="_blank" rel="noopener">Vallabhapurapu et al., arXiv:2607.20871</a> (their paper, not Jasper’s)']]) +
    table('Tryout: 2,000 synthetic maps, stripes counted exactly right', null, [['Jasper’s small copy of their network, trained on <span class="nb">synthetic maps</span>', '99.65%'], ['Old-fashioned line counter, tuned', '75.4%']]) +
    trivia('Why is the jersey number 7?', 'Count the pinstripes. They’re a synthetic charge-stability map: seven lines, seven electrons.') },

{ n: 9, id: 'rings', name: 'Still rings', short: 'Still rings', sub: 'Ring leader', alt: 'Card 9: ring leader. The photo is seen through a wooden gymnastics ring. Gymnast, twelve years.',
  back: table('Club record', ['Club', 'Role'], [['Stanford Boys Gymnastics', 'Gymnast'], ['WashU club team', 'Captain']], ['Career', '12 years'], 'two') +
    bio('“After twelve years as a gymnast, both my ankles had been destroyed.”', 'Front photo: collegiate meet.') +
    trivia('How many ankles did Jasper start with?', 'Two.') },

{ n: 10, id: 'bike', name: 'Bike touring', short: 'Bike touring', sub: 'Self-supported', alt: 'Card 10: bike touring. An odometer reads 06200 miles. Four tours, one set of legs.',
  back: table('Touring record', ['Year', 'Route', 'Miles'], [['2018', 'Amsterdam to Barcelona', '1,500'], ['2019', 'Savannah to Los Angeles', '3,200'], ['2021', 'Montana Rockies', '1,000'], ['2025', 'Jasper to Banff', '500']], ['Career', '4 tours', '6,200'], 'figs wide2') +
    bio('Tent, food, tools and water all rode on the bike. <span class="nb">No team bus.</span>', 'Front photo: Icefields Parkway, 2025.') +
    trivia('Who left Jasper in 2025?', 'Jasper. Reached Banff 500 miles later.') },

{ n: 11, id: 'oceanside', name: 'Oceanside 70.3', short: 'Oceanside 70.3', sub: 'Finisher', alt: 'Card 11: Oceanside Ironman 70.3, 2025. 5 hours 18.',
  back: table('Triathlon record', ['Year', 'Race', 'Time'], [['2025', 'Oceanside Ironman 70.3', '5:18'], ['2025', 'Lake Placid Ironman', 'See card 12']], null, 'figs wide2') +
    table('Fuel', null, [['Calories a day, in training', '4,000 to 8,000'], ['Leftovers', '0']]) +
    bio('“I became a vacuum. Especially of pizza.”') +
    trivia('How does Jasper feel about long ocean swims?', '“It’s definitely the least stimulating thing I do.”') },

{ n: 12, id: 'placid', name: 'Lake Placid', short: 'Lake Placid', sub: 'Injured list', alt: 'Card 12: Lake Placid Ironman 2025, injured list. The card itself has a stress fracture and is held together with tape.',
  back: table('Injury report', ['Injury', 'Sport', 'Missed'], [['Stress fracture', 'Triathlon', 'The finish line at Lake Placid'], ['Ankles (2)', 'Gymnastics', 'See card 9']], null, 'three') +
    bio('2025 season: one finish, one fracture.') +
    trivia('What’s holding this card together?', 'Tape.') },

{ n: 13, id: 'ketchup', name: 'Ketchup', short: 'Ketchup', sub: 'Rookie card', alt: 'Card 13, rookie card: Ketchup. Dips everything. Bats: spoon. Throws: crusts.',
  back: bio('“I used to dip EVERYTHING in ketchup”') +
    table('Rookie stats', ['Stat', 'Food'], [['Longest streak', 'Cheese or pepperoni pizza, at every cafeteria lunch of middle and high school'], ['Triples', 'Steak, in one Chipotle bowl, with no other ingredients'], ['Contact', 'None allowed. Foods may not touch'], ['Never faced', 'Rice or berries, until college']], null, 'two') +
    bio('“I know all the foods I like, and anything I don’t like, I hate.”') +
    links(a('https://sasperjands.substack.com/p/memoir-of-a-reformed-picky-eater', 'Memoir of a reformed picky eater', 'the whole career')) +
    trivia('What are the apple and banana doing in the background?', 'Waiting their turn. They got dipped too.') },

{ n: 14, id: 'future', name: 'Future stars', short: 'Future stars', sub: 'Minor league record', alt: 'Card 14: Future Stars, in rainbow lettering.',
  back: bio('“I was getting ready for our technological future from a young age”') +
    table('Smaller write-ups and early work', ['Year', 'Project'], [
      ['2025', '<b>Compression with language models</b>, with Mike Azure. A language model guesses the next word. Only the misses get stored. Averages 5 to 16 times smaller, career high 39. Beats gzip and zstd on size. Far slower on the bases.<span class="ln"><a href="https://jaspersands.com/assets/practical-llm-based-lossless-compression.pdf" target="_blank" rel="noopener">Write-up</a> <a href="https://github.com/Jaspersands/LLMcompression" target="_blank" rel="noopener">Code</a></span>'],
      ['2025', '<b>HyperAMR</b>, with John C. Papciak. Puts bits of bacterial DNA and antibiotic-resistance labels in the same ballpark. The ballpark is hyperbolic space.<span class="ln"><a href="https://jaspersands.com/assets/hyperamr_paper.pdf" target="_blank" rel="noopener">Write-up</a></span>'],
      ['Also', '<b>Noise-aware adiabatic ansatz</b>, with Kate Bonner. A correction that’s exact on paper. Played a simulated game with the noise of a real IBM chip, Heron r2. Net loss.<span class="ln"><a href="https://jaspersands.com/assets/noise-aware-adiabatic-ansatz.pdf" target="_blank" rel="noopener">Write-up</a> <a href="https://github.com/Jaspersands/digitized-adiabatic-tfim" target="_blank" rel="noopener">Code</a></span>'],
      ['Talks', '<span class="ln"><a href="https://jaspersands.com/assets/mps_presentation.pdf" target="_blank" rel="noopener">Matrix product states</a> <a href="https://jaspersands.com/assets/qsvt_presentation.pdf" target="_blank" rel="noopener">Quantum signal processing via QSVT</a></span>'],
      ['2017', '<b>Debut.</b> Oldest public repository. Its README is its own name and nothing else']], null, 'two prose') +
    trivia('What is JaspersCoolDirt?', 'A public repository from September 2020. Next question.') },

{ n: 15, id: 'dream', name: 'Dream team', short: 'Dream team', sub: 'Starting lineup', foil: 'ice', finish: 'Sour-sugar foil. Tilt it.', alt: 'Card 15, in sour-sugar foil: Dream Team. Jasper and Red.',
  back: bio('“My one true love”') +
    table('Depth chart', ['When', 'Player'], [['Home', '<b>Pepperoni pizza.</b> “Me and my favorite food ever: Ezzo Pepperoni Pizza at Katie’s Pizza and Pasta. Unbeaten”'], ['Road', '<b>Sour Patch Kids, backed up by Nutella bagels.</b> “During two cross-continental bike trips in high school, I lived entirely on Sour Patch Kids and Nutella bagels.”'], ['Daily', '<b>Oat bran.</b> “I bring dry oats, specifically oat bran, with me everywhere I go.”'], ['Bench', 'All other food. Called up in college']], null, 'two prose') +
    trivia('Does Jasper stand by the oat bran?', '“I stand by it.”') },

{ n: 16, id: 'cheesecake', name: 'Cheesecake', short: 'Cheesecake', sub: 'Comeback player', alt: 'Card 16, comeback player: Cheesecake. Not scared any more.',
  back: bio('“I’m so proud of this cheesecake I made. Cheesecake used to be a very scary thing to see on my plate.”') +
    table('The comeback', ['Season', 'Result'], [['Childhood', 'Signing bonus for one bite of something new: Legos, iPad time or dessert'], ['Once', 'Faked out. Was told the pasta was dessert'], ['Junior year of high school', 'Next bite of pasta (pesto)'], ['College', 'Started trying everything'], ['Postseason', 'Baked a cheesecake']], null, 'two') +
    bio('“I rate being a picky eater 2.5/10, would not recommend.” Stat since corrected to 1.5/10.') +
    trivia('The shirt on the front says Silicon Valley Bank, Risk Management Team, 2023. Who knows more about a bank’s bad day, the shirt or the duck on card 7?', 'The duck.') },

{ n: 17, id: 'essays', name: 'The essays', short: 'The essays', sub: 'Error card', alt: 'Card 17, an error card: the name is misprinted SASPER JANDS and the printing is crooked.',
  back: bio('The front gets the name wrong. So does the Substack address, sasperjands.substack.com, on purpose. Day job: error correction.') +
    `<ul class="posts">${post('https://sasperjands.substack.com/p/humanity-was-never-the-goal', 'Humanity was never the goal', '4 December 2026', 'Evolution, AI and who’s up after people. About 8,500 words, 25 footnotes. Goes to extra innings.')}${post('https://sasperjands.substack.com/p/memoir-of-a-reformed-picky-eater', 'Memoir of a reformed picky eater', '17 September 2026', 'The long version of cards 13, 15 and 16. Starts on plain steak and gets as far as everything.')}${post('https://sasperjands.substack.com/p/bonus-photos-for-all-my-super-fans', 'Bonus food photos for all my super fans', '17 September 2026', 'Insert set. Goes with the memoir.')}</ul>` +
    table('Attendance', null, [['<span class="nb">This season</span>', '“my eleven loyal subscribers”'], ['<span class="nb">Next season</span>', '“subscriber goal for the <span class="nb">follow-up: twelve”</span>']], null, 'two prose') +
    trivia('What causes errors like this one?', '“SEUs (stray cosmic rays flipping computer bits, funniest part of our universe)”') },

{ n: 18, id: 'utility', name: 'Utility players', short: 'Utility players', sub: 'Side projects', alt: 'Card 18: utility players, four side projects on one card. QWordle, the F1 helper, the Tour helper and CrossplayAI.',
  back: `<ul class="posts">${post('https://qwordle.jaspersands.com', 'QWordle', 'qwordle.jaspersands.com', 'Wordle rules, but the word is a five-gate quantum circuit. Six tries. New game daily, three difficulty levels.')}${post('https://f1.jaspersands.com', 'F1 Fantasy Helper', 'f1.jaspersands.com', 'General manager. Picks a Formula 1 fantasy lineup and stays under the budget cap.')}${post('https://tdf.jaspersands.com', 'Tour de France Fantasy Helper', 'tdf.jaspersands.com', 'Same general manager, hired away by a bike team. Rebuilt from Marek Šulik’s. Rebuilt from Marek Šulik’s. Rebuilt from Marek Šulik’s.')}${post('https://crossplay.jaspersands.com', 'CrossplayAI', 'crossplay.jaspersands.com', 'Reads a screenshot of your Crossplay board, suggests moves. In baseball that’s called stealing signs.')}</ul>` +
    trivia('On the QWordle board, what does H stand for?', 'Hadamard. It puts a qubit in two minds.') }
];
C.forEach(c => { c.back = c.back.replace('@FOILS@', String(C.filter(x => x.foil).length)); });
module.exports = { C };
