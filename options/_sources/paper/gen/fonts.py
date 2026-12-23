"""Subset Latin Modern (all the optical sizes a LaTeX paper uses) for the web.
   Vertical metrics become 0.75 / 0.25 em, i.e. the height and depth of a Computer Modern bracket,
   so a CSS inline box is as tall as the box hyperref draws and half-leading is symmetrical."""
import sys,os
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/pylib')
from fontTools.ttLib import TTFont, newTable
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
B='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/dl/lm/usr/share/texmf/fonts/opentype/public/'
OUT='/home/user/personal-website/options/paper/fonts/'
latin=list(range(0x20,0x7f))+list(range(0xa0,0x100))+[0x131,0x152,0x153,0x160,0x161,0x17d,0x17e,0x141,0x142,0x106,0x107,0x10c,0x10d,0x11b,0x159]
punct=[0x2010,0x2011,0x2012,0x2013,0x2014,0x2018,0x2019,0x201a,0x201c,0x201d,0x201e,0x2020,0x2021,0x2022,0x2026,0x2030,0x2044,0x20ac,0x2122,0x2212,0xfb00,0xfb01,0xfb02,0xfb03,0xfb04]
def finish(f,name,out):
    f['hhea'].ascent=750; f['hhea'].descent=-250; f['hhea'].lineGap=0
    o=f['OS/2']; o.sTypoAscender=750; o.sTypoDescender=-250; o.sTypoLineGap=0; o.usWinAscent=1000; o.usWinDescent=300
    c=f.getBestCmap()
    if 0xa0 in c and 0x20 in c: f['hmtx'][c[0xa0]]=(f['hmtx'][c[0x20]][0],0)   # a tie is as wide as a space
    n=f['name']; n.names=[r for r in n.names if r.nameID in (0,1,2,3,4,5,6,13,14)]
    for r in list(n.names):
        if r.nameID in (1,4): n.setName(name,r.nameID,r.platformID,r.platEncID,r.langID)
        if r.nameID==6: n.setName(name.replace(' ',''),6,r.platformID,r.platEncID,r.langID)
        if r.nameID==3: n.setName(name+' web subset of Latin Modern 2.005',3,r.platformID,r.platEncID,r.langID)
    f.flavor='woff2'; f.save(OUT+out); print(f'{os.path.getsize(OUT+out):7d} {out}')
def opts():
    o=subset.Options(); o.layout_features=['kern','liga']; o.name_IDs=['*']; o.name_legacy=True; o.notdef_outline=True
    o.hinting=True; o.desubroutinize=False; o.drop_tables+=['GDEF'] if False else []; o.legacy_kern=False; return o
def text(src,name,out,uni):
    f=TTFont(B+'lm/'+src+'.otf'); s=subset.Subsetter(opts()); s.populate(unicodes=uni); s.subset(f); finish(f,name,out)
full=latin+punct
text('lmroman17-regular','Sands Roman 17','roman17.woff2',full)
text('lmroman12-regular','Sands Roman 12','roman12.woff2',full)
text('lmroman12-bold','Sands Roman 12 Bold','roman12-bold.woff2',full)
text('lmroman10-regular','Sands Roman 10','roman10.woff2',full)
text('lmroman10-italic','Sands Roman 10 Italic','roman10-italic.woff2',full)
text('lmroman10-bold','Sands Roman 10 Bold','roman10-bold.woff2',full)
text('lmroman9-regular','Sands Roman 9','roman9.woff2',full)
text('lmroman9-italic','Sands Roman 9 Italic','roman9-italic.woff2',full)
text('lmroman8-regular','Sands Roman 8','roman8.woff2',full)
text('lmmono10-regular','Sands Mono 10','mono10.woff2',latin+punct)
text('lmromancaps10-regular','Sands Caps 10','caps10.woff2',list(range(0x41,0x5b))+list(range(0x61,0x7b))+[0x20])
# math: symbols at their own code points; italic letters and Greek moved to where one types them
MI={}
for i in range(26):
    MI[0x1d434+i]=0x41+i
    MI[0x1d44e+i if i!=7 else 0x210e]=0x61+i
greek='αβγδεζηθικλμνξοπρςστυφχψω'
for i,c in enumerate(greek): MI[0x1d6fc+i]=ord(c)
MI[0x1d716]=0x3f5; MI[0x1d719]=0x3d5
src=B+'lm-math/latinmodern-math.otf'
f=TTFont(src); cm=f.getBestCmap(); gs=f.getGlyphSet()
for a in (0x1d453,0x1d458,0x1d462,0x1d6c9 if 0 else 0x1d703,0x1d45b,0x1d439,0x1d43b,0x1d43f): print(hex(a),cm.get(a),gs[cm[a]].width)
o=opts(); o.layout_features=[]; s=subset.Subsetter(o); s.populate(unicodes=list(MI)); s.subset(f)
for t in f['cmap'].tables:
    t.cmap={MI[k]:v for k,v in t.cmap.items() if k in MI}
f['cmap'].tables=[t for t in f['cmap'].tables if t.format in (4,12) and t.cmap]
for t in ('MATH',):
    if t in f: del f[t]
finish(f,'Sands Math Italic','math-italic.woff2')
sym='∗∈∉≡≠∪∩∅∖→↦≤≥∞∀∃−×·⋅′∘□∎⟨⟩±≈∼√∣∑∏⋯…ℓ{}()[]|=+<>,.;:!/0123456789 '+'𝔽ℕℤ'
f=TTFont(src); o=opts(); o.layout_features=[]; s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in sym]); s.subset(f)
if 'MATH' in f: del f['MATH']
finish(f,'Sands Math Symbols','math-symbols.woff2')
