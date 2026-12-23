import sys
ROOT = '/home/user/personal-website/options/paper/'


def edit(name, pairs):
    path = ROOT + name
    s = open(path, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (name, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w', encoding='utf8').write(s)


edit('figures.js', [
    ("""      this.ring = new Set(fix);
      this.paint();
      const finish""", """      const bit = logical ? 1 - this.bit : this.bit;
      this.ring = new Set(fix);
      this.paint();
      const finish"""),
    ("""          this.bit = 1 - this.bit;
        } else""", """          this.bit = bit;
        } else"""),
    ("""The stored bit is now ${1 - this.bit}, and nobody will be told.`""",
     """The stored bit is now ${bit}, and nobody will be told.`"""),
    ("""so the decoder did nothing. The stored bit is now ${1 - this.bit}.`)""",
     """so the decoder did nothing. The stored bit is now ${bit}.`)"""),
])

edit('tex.js', [
    ("""      size: parseFloat(s.fontSize),
      whole: s.whiteSpace === 'nowrap'
    };""", """      size: parseFloat(s.fontSize),
      whole: s.whiteSpace === 'nowrap' && !el.matches('.tt'),
      url: el.matches('.tt')
    };"""),
    ("""            let w = node.getBoundingClientRect().width;
            if (node.matches('.rigid')) w -= overhang(el);""",
     """            const s = getComputedStyle(node);
            let w = node.getBoundingClientRect().width + parseFloat(s.marginLeft) + parseFloat(s.marginRight);
            if (node.matches('.rigid')) w -= overhang(el);"""),
    ("""    const addText = (node, { font, size, whole }) => {""",
     """    const addText = (node, { font, size, whole, url }) => {"""),
    ("""        const parts = token.match(/.+?[a-z0-9][-–](?=\\w)|.+$/gi);""",
     """        // (an address may also be cut after a stop or a slash, as \\url does, and never hyphenated)
        const parts = token.match(url ? /.+?[./](?=\\w)|.+$/g : /.+?[a-z0-9][-–](?=\\w)|.+$/gi);"""),
    ("""          const letters = parts.length === 1 && /[A-Za-z]{5,}/.exec(part);""",
     """          const letters = !url && parts.length === 1 && /[A-Za-z]{5,}/.exec(part);"""),
])

edit('main.js', [
    ("""undefined on input line ${link.dataset.line}.</p><p class="go">There is, however, a photograph: <a class="r" href="#photo-6">Figure&nbsp;A.6</a>.</p>`;""",
     """undefined on input line ${link.dataset.line}.</p><p class="but">There is, however, a photograph: <a class="r" href="#photo-6">Figure&nbsp;A.6</a>.</p>`;"""),
    ("""    if (touch && !link.matches('.undef')) {""", """    if (touch) {"""),
    ("""    TeX.setParagraphs($$('p:not(.go):not(.warn):not(.tnote), figcaption', card));""",
     """    TeX.setParagraphs($$('p:not(.go):not(.warn):not(.but):not(.tnote), figcaption', card));"""),
])

edit('style.css', [
    ("""#card .go { margin-top: calc(var(--u) * 7); text-indent: 0; }""",
     """#card .but { margin-top: calc(var(--u) * 6); text-align: left; }"""),
    ("""#card.low .go { margin-top: 16px; }""",
     """#card.low p { text-align: left; }
#card.low .go { margin-top: 16px; }"""),
    (""".toc a > .t:first-child { font-weight: 700; }""",
     """.toc .t { font-weight: 700; }
.toc .t i { font-weight: 400; }"""),
    (""".opened { display: block; white-space: normal; padding: calc(var(--u) * 5) 0 calc(var(--u) * 6);""",
     """.opened { display: block; white-space: normal; padding: calc(var(--u) * 5) 0 calc(var(--u) * 7);"""),
])
print('all edits applied')
