SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'style.css', [
    ("/* middling widths: the gum gets a strip of its own under the barcode */",
     """/* tablets and side panes: two columns, so no line runs the whole width */
@media (min-width: 640px) and (max-width: 899px) {
  .sheet { grid-template-columns: 1fr 1fr; gap: 42px 40px; padding: 54px 40px 44px; } .offer, .food, .legal { grid-column: 1 / -1; } .offer { margin: 0 -40px; padding: 40px 40px 46px; } .coupon { padding: 34px 34px 36px; }
  .food { display: grid; grid-template-columns: 1.25fr 1fr; gap: 0 28px; align-content: start; } .food h3 { grid-column: 1 / -1; } .food img { grid-row: 2 / 5; margin: 4px 0 0; } .food p { grid-column: 2; } .food p:nth-of-type(1) { font-size: 21px; font-weight: 700; line-height: 1.25; }
  .sheet > .chew { align-self: end; }
}
@media (max-width: 899px) { .sticker { right: -2%; } }

/* middling widths: the gum gets a strip of its own under the barcode */"""),
])
print('ok')
