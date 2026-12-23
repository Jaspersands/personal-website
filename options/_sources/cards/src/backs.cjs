/* everything on the backs. Facts from FACTS.md. Jasper talks, plainly. */
const a = (href, t, note = '') => `<li><a href="${href}" target="_blank" rel="noopener">${t}${note ? `<small>${note}</small>` : ''}</a></li>`;
const links = (...l) => `<ul class="links">${l.join('')}</ul>`;
const x = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
const vit = rows => `<dl class="vitals">${rows.map(([k, v]) => `<div><dt>${k}</dt> <dd>${v}</dd></div>`).join('')}</dl>`;
const table = (cap, head, rows, foot, cls = '') => `<table class="stats${cls ? ' ' + cls : ''}">${cap ? `<caption>${cap}</caption>` : ''}${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr></tfoot>` : ''}</table>`;
const bio = (...p) => `<div class="bio">${p.map(q => `<p>${q}</p>`).join('')}</div>`;
const lead = q => `<p class="lead">${q}</p>`;
const ask = (q, ans) => `<div class="trivia"><p class="q">${q}</p><p class="ans">${ans}</p></div>`;
const list = rows => `<ul class="posts">${rows.map(([t, note, text, ln]) => `<li><h4>${t}</h4>${note ? `<small>${note}</small>` : ''}${text ? `<p>${text}</p>` : ''}${ln ? `<p class="ln">${ln}</p>` : ''}</li>`).join('')}</ul>`;
const S = 'https://jaspersands.com/assets/';

const C = [
{ n: 1, id: 'checklist', name: 'Checklist', short: 'Checklist', sub: '18 cards', col: '#3A4660', alt: 'Card 1, the checklist: all eighteen cards by number, with boxes to tick.',
  back: lead('Each card you look at gets a tick on the front.') + table('', null, [['The paper', '3'], ['Projects', '4 to 7'], ['Thesis', '8'], ['Write-ups', '9 to 11'], ['Research, jobs and school', '12 to 14'], ['Bikes, rings and triathlon', '15 to 17'], ['Small sites', '18']]) + bio('The foil cards are 3 to 7. Tilt them.') },

{ n: 2, id: 'jasper', name: 'Jasper Sands', short: 'Jasper Sands', sub: 'Master’s student, Columbia', col: '#24407F', alt: 'Card 2: Jasper Sands, quantum error correction. A portrait.',
  back: lead('I’m a master’s student in computer science at Columbia, writing my thesis in Sydney until May 2027. I work on quantum error correction, which is how you get a right answer out of a quantum computer that keeps making mistakes.') +
    vit([['Looking for', 'A <span class="nb">full-time</span> job in quantum computing or AI research, from July 2027'], ['Email', '<a href="mailto:jaspersands02@gmail.com">jaspersands02@gmail.com</a>'], ['Outside work', 'Long bike tours (card 15), twelve years of gymnastics (16) and triathlon (17)']]) +
    links(a(S + 'jaspersands_resume.pdf', 'Résumé', 'PDF'), a(S + 'jaspersands_cv.pdf', 'CV', 'PDF'), a('https://github.com/Jaspersands', 'GitHub'), a('https://www.linkedin.com/in/jaspersands', 'LinkedIn')) +
    table('Skills', null, [['Quantum', 'Qiskit, Cirq, PennyLane, CUDA-Q, Stim, PyMatching. Surface and gross codes, decoding, lattice surgery, magic states, QSVT, phase and amplitude estimation'], ['Machine learning', 'PyTorch, TensorFlow, scikit-learn, Hugging Face, CUDA'], ['Languages', 'Python, C++, Rust, C, Go, Java, TypeScript, MATLAB'], ['Systems', 'Linux, Git, Docker, AWS, GCP, Elasticsearch, PostgreSQL'], ['Math', 'Linear algebra, spectral graph theory, tensor networks, probability, optimization, quantum complexity']], null, 'two') },

{ n: 3, id: 'paper', name: 'The paper', short: 'The paper', sub: 'with Muhammad Imran', col: '#8A6414', foil: 'gold', finish: 'Tilt it. The same 13 dots get joined in a different order.', alt: 'Card 3, in gold foil: the paper, by Imran and Sands. A thirteen-pointed star.',
  back: `<p class="lead">Polynomial sequences and hidden subgroups in nilpotent groups</p>` +
    links(a('https://arxiv.org/abs/2612.21838', 'arXiv:2612.21838', '14 December 2026'), a('https://arxiv.org/pdf/2612.21838', 'PDF', '28 pages')) +
    bio('Shor’s algorithm factors numbers by finding a pattern that repeats. It relies on the order of the steps not mattering, so that a then b gives the same thing as b then a. Our algorithm is for a family of problems where the order does matter, up to a point. It’s exact: it gives the right answer with probability one.',
      '<b>How it saves work.</b> Every copy of the quantum state carries a number, and you need copies whose numbers add up to zero. Say every number is 1 and you’re counting mod 5. That takes five copies. We move the problem into a bigger group, where a copy can be stretched. Stretch one by 2 and its 1 becomes a 4. Then 1&nbsp;+&nbsp;4&nbsp;=&nbsp;5, and two copies are enough.') +
    table('Copies needed, when every number is a 1', ['Mod', 'Before', 'Ours', 'Because'], [['5', '5', '2', '1 + 4 = 5'], ['7', '7', '3', '1 + 4 + 9 = 14'], ['11', '11', '3', '1 + 1 + 9 = 11'], ['13', '13', '2', '4 + 9 = 13'], ['101', '101', '2', '1 + 100 = 101']], null, 'figs sums') +
    bio('That table is for the Heisenberg group, for each of the two steps. It never takes more than three.', '<b>The careful version.</b> An exact, <span class="nb">polynomial-time</span> algorithm for the hidden subgroup problem in nilpotent groups of fixed class, given the primes that divide the group’s order.', 'One step was inspired by a manuscript from <span class="nb">Q-Search</span> (card 6). We haven’t verified its claims, and nothing in the paper is built on them.') },

{ n: 4, id: 'qec', name: 'stabilizer-qec', short: 'stabilizer-qec', sub: 'Simulator and decoders, in Rust', col: '#24407F', foil: 'lattice', finish: 'Tilt it one way for the X checks and the other way for the Z checks.', alt: 'Card 4, in foil: stabilizer-qec. A checkerboard surface code with three red errors and the two yellow checks that noticed them.',
  back: lead('Qubits flip by themselves, and you can’t look to see whether they have, because looking spoils them. So you build one good qubit out of many bad ones, with checks in between.') +
    bio('A check can’t say which qubit flipped, only that one next to it did. Working out the rest is called decoding. I wrote a simulator for machines like this, and the decoders, in Rust.', 'To test it I rebuilt the check results of 550 of Google’s Willow and Sycamore memory experiments from the raw measurements, and compared them with Google’s own.') +
    table('', null, [['Google shots rebuilt', '27.5 million'], ['Bits that didn’t match', '0'], ['Threshold, exact matching', '3.2%'], ['Threshold, <span class="nb">Union-Find</span>', '2.7%']]) +
    bio('Below the threshold, a bigger code protects you better. Those two are for phenomenological noise.') +
    vit([['Codes', 'Rotated and XZZX surface codes, IBM’s gross code, lattice surgery'], ['Decoders', 'Sparse blossom, correlated matching, BP+OSD, <span class="nb">Union-Find</span>'], ['Checked against', 'Stim’s error models edge for edge, and PyMatching shot for shot (the matching)']]) +
    links(a('https://qcompiler.jaspersands.com/', 'Try it', 'qcompiler.jaspersands.com'), a('https://github.com/Jaspersands/quantum-simulator-qec', 'Code', 'GitHub'), a('https://qcompiler.jaspersands.com/report/report.html', 'Report'), a('https://pypi.org/project/stabilizer-qec/', 'PyPI'), a('https://doi.org/10.5281/zenodo.23212075', 'DOI')) +
    ask('Three qubits on the front have flipped. Why are only two checks lit?', 'The checks between them touch two flipped qubits each, and two flips cancel out. Only the ends of the chain show.') },

{ n: 5, id: 'ft', name: 'ft-algorithms', short: 'ft-algorithms', sub: 'Fault-tolerant Shor, and more', col: '#B23E26', foil: 'dots', finish: '143 foil dots, 11 across and 13 down.', alt: 'Card 5, in foil: ft-algorithms. 143 foil dots, 11 across and 13 down.',
  back: lead('Shor’s algorithm, on a simulated quantum computer that goes wrong as often as a real one would.') +
    bio('I ran 316 experiments on the simulator from card 4 to learn how often each basic operation fails while errors are being corrected. Then I ran whole algorithms with failures at those rates. The biggest number I’ve run it on is 143.') +
    table('Shor’s algorithm for 35, at 0.1% noise: share of runs that find a right answer', ['Code distance', 'Cultivated', 'Injected'], [['9', '.006', '.003'], ['11', '.288', '.222'], ['13', '.703', '.549'], ['15', '.775', '.607'], ['17', '.794', '.612'], ['19', '.790', '']], ['No noise', '.79', ''], 'figs') +
    bio('Code distance is how big the error-correcting grid is. Cultivated and injected are two ways of making magic states, an ingredient the algorithm runs through quickly.') +
    vit([['Also runs', 'Phase estimation for H₂, HeH⁺ and LiH'], ['Matches', 'The distance of 25 in Gidney’s 2025 estimate for <span class="nb">RSA-2048</span>, and the 31 in Lee et al. for FeMoco'], ['With my error rates', 'One <span class="nb">RSA-2048</span> shot needs distance 27 to 29']]) +
    links(a('https://ft.jaspersands.com/', 'Try it', 'ft.jaspersands.com'), a('https://github.com/Jaspersands/ft-algorithms', 'Code', 'GitHub'), a('https://ft.jaspersands.com/report/report.html', 'Report'), a('https://pypi.org/project/ftalgo/', 'PyPI', 'ftalgo'), a('https://doi.org/10.5281/zenodo.23792569', 'DOI')) +
    ask('How many foil dots go across the front, and how many go down?', '11 and 13. You just factored 143.') },

{ n: 6, id: 'qsearch', name: 'Q-Search', short: 'Q-Search', sub: 'An AI search for new quantum speedups', col: '#1D5446', foil: 'crosses', finish: '966 crosses, one for each idea ruled out.', alt: 'Card 6, in foil: Q-Search. 966 small crosses on green, one for every idea ruled out.',
  back: lead('There’s a short list of jobs where a quantum computer beats an ordinary one, like factoring. Q-Search tries to add to it, with a lot of help from AI.') +
    bio('Every idea that fails is written up with the reason, so nobody has to try it again.') +
    table('On 12 November 2026', null, [['Ideas ruled out', '966'], ['Experiments', '796'], ['Proofs still owed', '24'], ['Breakthroughs', '0']]) +
    links(a('https://qsearch.jaspersands.com/', 'Read them', 'qsearch.jaspersands.com'), a('https://github.com/Jaspersands/qsearch', 'Code', 'GitHub')) },

{ n: 7, id: 'duck', name: 'WhatTheDuck', short: 'WhatTheDuck', sub: 'and other hackathons', col: '#2F6F94', foil: 'streaks', finish: 'The duck is only the name.', alt: 'Card 7, in foil: WhatTheDuck, winner of its challenge at iQuHACK 2026. A rubber duck sits in a gold trophy.',
  back: lead('It works out how much money a bank could lose on a bad day. It won the State Street and Classiq challenge at iQuHACK 2026, MIT’s quantum hackathon, and NVIDIA’s award on top.') +
    bio('The usual way is to simulate a lot of days. To get within ε you need about 1/ε² of them. With quantum amplitude estimation it’s about 1/ε, and our simulations came close to that. I wrote the GPU state preparation, the threshold oracle and the bisection search, in <span class="nb">CUDA-Q</span>.') +
    links(a('https://github.com/ShayManor/WhatTheDuck', 'Code', 'GitHub'), a('https://github.com/ShayManor/WhatTheDuck/blob/main/docs/iQuHack_2026_presentation.pdf', 'Slides', 'PDF')) +
    table('Hackathons', null, [['iQuHACK, <span class="nb">State Street</span> and Classiq challenge', 'Overall winner'], ['iQuHACK, NVIDIA', 'Ecosystem Award'], ['Harmoniqs Quantum Design', 'Audience Favorite'], ['Qualcomm Snapdragon', '<span class="nb">Runner-Up</span>'], ['NYU Abu Dhabi, 2027', 'Qualified']], null, 'pair') +
    bio('I also took part in Columbia’s <span class="nb">Lab-to-Market</span> Quantum &amp; AI hackathon, with QubitYield, which puts a price on a better quantum processor. (Fictional data, simulated results.)') },

{ n: 8, id: 'thesis', name: 'The thesis', short: 'The thesis', sub: 'Diraq and UNSW Sydney', col: '#6E3A74', finish: 'A synthetic measurement. Count the bright stripes.', alt: 'Card 8: the thesis. A purple and orange charge-stability map, crossed by seven bright stripes.',
  back: lead('A qubit in silicon starts out as a tiny box with a few electrons in it. Before you can use it you need to know how many.') +
    bio('You find out from a grainy picture like the one on the front, by counting stripes: one stripe, one electron. People do it by hand. My thesis is about having a neural network do it.') +
    vit([['When', 'September 2026 to May 2027'], ['With', 'Dr. Nard Dumoulin Stuyck (Diraq and UNSW) and <span class="nb">Dr. Henry Yuen</span> (Columbia)'], ['Starts from', x('https://arxiv.org/abs/2607.20871', 'Vallabhapurapu et al., arXiv:2607.20871') + ', which isn’t my paper']]) +
    table('2,000 synthetic maps, electrons counted exactly right', null, [['My small copy of their network, trained on synthetic maps', '99.65%'], ['A line counter without a network, tuned on the same maps', '75.4%']]) +
    bio('No real device was measured for those two numbers.') +
    ask('How many electrons are in the box on the front?', 'Seven.') },

{ n: 9, id: 'compression', name: 'Compression', short: 'Compression', sub: 'with Mike Azure, 2025', col: '#7A5A10', finish: 'The faint words are the ones a model could guess.', alt: 'Card 9: Compression. A sentence in which the easy words are faint: once upon a time there was a lighthouse who was afraid of the dark.',
  back: lead('A language model is good at guessing the next word. If both sides run the same model, you only have to send the words it gets wrong.') +
    table('', null, [['Smaller, on average', '5 to 16 times'], ['At best', '39 times'], ['Against gzip and zstd', 'Smaller files, far slower']], null, 'pair') +
    links(a(S + 'practical-llm-based-lossless-compression.pdf', 'Write-up', 'PDF'), a('https://github.com/Jaspersands/LLMcompression', 'Code', 'GitHub')) +
    bio('The sentence on the front is my own illustration, not output from the program.') },

{ n: 10, id: 'adiabatic', name: 'Adiabatic', short: 'Adiabatic', sub: 'with Kate Bonner', col: '#4C5E9E', finish: 'All 16 energy levels of four spins. The trick is to stay on the yellow one.', alt: 'Card 10: Adiabatic. Sixteen curves, the energy levels of four spins, with the lowest one in yellow.',
  back: lead('Start a quantum system in a state that’s easy to make, change the rules slowly, and it ends up in the answer to a hard problem. Go too fast and it jumps off the bottom curve.') +
    bio('We had a correction for going too fast that is exact on paper. In a simulator given the noise of a real IBM chip, it cost more than it saved.') +
    links(a(S + 'noise-aware-adiabatic-ansatz.pdf', 'Write-up', 'PDF'), a('https://github.com/Jaspersands/digitized-adiabatic-tfim', 'Code', 'GitHub')) +
    table('Two talks', null, [['Matrix product states', x(S + 'mps_presentation.pdf', 'Slides')], ['Quantum signal processing via QSVT', x(S + 'qsvt_presentation.pdf', 'Slides')]], null, 'pair') },

{ n: 11, id: 'hyperamr', name: 'HyperAMR', short: 'HyperAMR', sub: 'with John C. Papciak, 2025', col: '#2C6E63', finish: '13 branches for 13 classes. Every line is the same length, in hyperbolic space.', alt: 'Card 11: HyperAMR. A tree with thirteen branches, drawn inside a disk that stands for the hyperbolic plane.',
  back: lead('Bacteria pass around genes that make antibiotics stop working. We put pieces of bacterial DNA and the names of the resistance classes in the same space, so that a piece lands near the class it belongs to.') +
    bio('The space is hyperbolic. It has room for a whole family tree, because there’s more and more of it as you go out.') +
    table('', null, [['Pieces of DNA (contigs)', '254,497'], ['Species', '25'], ['Resistance classes', '13']]) +
    links(a(S + 'hyperamr_paper.pdf', 'Write-up', 'PDF')) },

{ n: 12, id: 'research', name: 'Research', short: 'Research', sub: 'Six groups', col: '#8A4A38', alt: 'Card 12: Research. Six small pictures, one for each group: a qubit, a letter, a field, a protein, a house and two speech bubbles.',
  back: list([
    ['Diraq and UNSW Sydney', 'September 2026 to May 2027', 'My thesis, on card 8.'],
    ['Cidon Systems Research Lab, Columbia', 'September 2025 to June 2026', 'Catching spam and phishing, with Dr. Asaf Cidon and Barracuda Networks.'],
    [x('https://columbia-desdr.github.io/', 'Desdr, Columbia'), 'September to December 2025', 'An open toolkit for crop insurance, with Dr. Eugene Wu. I estimated crop losses in places with little history.'],
    ['CRIS Lab, Columbia', 'May to December 2025', 'Fewer hallucinations in generative protein models, with Dr. Venkat Venkatasubramanian.'],
    [x('https://github.com/Jaspersands/fosterTuning', 'Foster Care Policy Database, WashU'), 'September 2024 to May 2025', '<span class="nb">LLaMA-3</span>, fine-tuned to answer questions about foster-care rules from about 50,000 policy documents.'],
    ['Computer Vision &amp; AI Lab, WashU', 'September 2024 to June 2025', 'Pipelines that parsed billions of forum posts, with Dr. Umar Iqbal.']]) },

{ n: 13, id: 'jobs', name: 'Jobs', short: 'Jobs', sub: 'The next one starts in July 2027', col: '#24407F', alt: 'Card 13: Jobs. Five colored bands: Smack Technologies, Highnote, Mindtrip, Bugcrowd and Sparkiverse.',
  back: list([
    ['Smack Technologies', 'AI intern, May to August 2026', 'Physics and sensor simulation for their AI. I got corpus generation to run 64 times faster. One shortcut in the simulator costs at most 0.55%, checked against an independent source.'],
    ['Highnote', 'Cybersecurity engineer intern, May to July 2024', 'Security monitoring for a company that issues payment cards: more than 100 detections, on over a terabyte of logs a day.'],
    ['Mindtrip', 'Software engineer intern, May to July 2023', 'Engineers were editing the live database by hand. I built them proper tools, which saved about 250 hours a month.'],
    ['Bugcrowd', 'Associate application security engineer, May to July 2020', 'Security reports came in from all over the world, and I worked out which were real.'],
    ['Sparkiverse', 'Programming instructor, January to July 2020', 'Taught kids to code. When COVID hit, class moved to Zoom and our own Minecraft servers.']]) +
    links(a(S + 'jaspersands_resume.pdf', 'Résumé', 'PDF')) },

{ n: 14, id: 'school', name: 'School', short: 'School', sub: 'and teaching', col: '#2F4F46', finish: 'A quantum Fourier transform on three qubits.', alt: 'Card 14: School. A quantum circuit in chalk, the Fourier transform on three qubits.',
  back: list([
    ['Columbia University', 'September 2025 to May 2027', 'MS in computer science, quantum computing track. The thesis year is in Sydney.'],
    ['Washington University in St. Louis', 'August 2021 to May 2025', 'BS in computer science and economics.'],
    ['DIS Copenhagen', 'Spring 2024']]) +
    vit([['Reading group', 'I ran Columbia’s quantum algorithms reading group. We got through all 33 chapters of Andrew Childs’ notes'], ['Teaching assistant', 'Intro to Quantum Computing (Columbia), Parallel &amp; Concurrent Programming, Reverse Engineering &amp; Malware Analysis (both WashU)'], ['Clubs', 'Columbia Autonomous Racing Club since its first semester, WashU Votes, St. Louis Tutor Me']]) },

{ n: 15, id: 'bike', name: 'Bike tours', short: 'Bike tours', sub: 'Four trips', col: '#3C5A4A', finish: 'Icefields Parkway, on the way from Jasper to Banff.', alt: 'Card 15: Bike tours, about 6,200 miles in four trips.',
  back: table('', ['Year', 'Route', 'Miles'], [['2018', 'Amsterdam to Barcelona', '1,500'], ['2019', 'Savannah to Los Angeles', '3,200'], ['2021', 'The Montana Rockies', '1,000'], ['2025', 'Jasper to Banff', '500']], ['Total', '', '6,200'], 'figs wide2') +
    bio('Everything I needed was strapped to the bike: tent, food, tools and water.', 'Jasper, the town, is no relation.') },

{ n: 16, id: 'rings', name: 'Still rings', short: 'Still rings', sub: 'Gymnastics', col: '#7A2331', finish: 'At a college meet.', alt: 'Card 16: Still rings, twelve years of gymnastics.',
  back: lead('Twelve years of gymnastics.') + table('', null, [['Stanford Boys Gymnastics', 'Gymnast'], ['WashU club team', 'Captain']], null, 'pair') },

{ n: 17, id: 'triathlon', name: 'Triathlon', short: 'Triathlon', sub: 'Two races in 2025', col: '#7A2331', finish: 'The finish at Oceanside.', alt: 'Card 17: Triathlon. Oceanside 70.3 in 5 hours 18 minutes.',
  back: table('', ['Race', 'Result'], [['Oceanside 70.3', '5 hours 18 minutes'], ['Ironman Lake Placid', 'Cut short by a stress fracture']], null, 'two') +
    bio('I also go for long swims in the ocean.') },

{ n: 18, id: 'side', name: 'Side projects', short: 'Side projects', sub: 'Four small sites', col: '#B23E26', alt: 'Card 18: Side projects. Four pictures: a word game made of gates, a racing car, a mountain road and letter tiles.',
  back: list([
    [x('https://qwordle.jaspersands.com', 'QWordle'), '', 'Guess the quantum circuit. Five gates, six tries, and a new one every day.'],
    [x('https://f1.jaspersands.com', 'F1 Fantasy Helper'), '', 'Builds a Formula 1 fantasy team that fits under the budget cap.'],
    [x('https://tdf.jaspersands.com', 'Tour de France Fantasy Helper'), '', 'The same idea for cycling. Rebuilt from Marek Šulik’s site.'],
    [x('https://crossplay.jaspersands.com', 'CrossplayAI'), '', 'Looks at a screenshot of your Crossplay board and suggests moves.'],
    ['ASLingo', '', 'An app for learning sign language, made for a class by three of us in fall 2024. It won first place.']]) }
];
module.exports = { C };
