"""TeX adds a letter's italic correction to its width in formulas: F = L, not F= L. The browser does not know that,
   so put it into the advance widths of the subset (both in hmtx and in the CFF charstrings)."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/pylib')
from fontTools.ttLib import TTFont
from fontTools.pens.t2CharStringPen import T2CharStringPen
SRC='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/dl/lm/usr/share/texmf/fonts/opentype/public/lm-math/latinmodern-math.otf'
OUT='/home/user/personal-website/options/paper/fonts/math-italic.woff2'
src=TTFont(SRC); info=src['MATH'].table.MathGlyphInfo.MathItalicsCorrectionInfo
ic=dict(zip(info.Coverage.glyphs,[v.Value for v in info.ItalicsCorrection]))
f=TTFont(OUT); gs=f.getGlyphSet(); td=f['CFF '].cff.topDictIndex[0]; cs=td.CharStrings; priv=td.Private if hasattr(td,'Private') else None
n=0
for g in f.getGlyphOrder():
    base=src['hmtx'][g][0] if g in src['hmtx'].metrics else None
    if base is None or not ic.get(g): continue
    w=base+ic[g]; lsb=f['hmtx'][g][1]
    p=cs[g].private; pen=T2CharStringPen(None if w==getattr(p,'defaultWidthX',0) else w-getattr(p,'nominalWidthX',0),gs); gs[g].draw(pen)
    new=pen.getCharString(private=p,globalSubrs=cs[g].globalSubrs); cs[g]=new
    f['hmtx'][g]=(w,lsb); n+=1
f['hhea'].advanceWidthMax=max(m[0] for m in f['hmtx'].metrics.values())
f.flavor='woff2'; f.save(OUT)
c=TTFont(OUT); m=c.getBestCmap(); print(n,'glyphs widened;',{ch:c['hmtx'][m[ord(ch)]][0] for ch in 'abpunxNFLHXθε'})
from fontTools.pens.boundsPen import BoundsPen
s=c.getGlyphSet()
for ch in 'FNH':
    b=BoundsPen(s); s[m[ord(ch)]].draw(b); b0=BoundsPen(src.getGlyphSet()); src.getGlyphSet()[src.getBestCmap()[{'F':0x1d439,'N':0x1d441,'H':0x1d43b}[ch]]].draw(b0); print(ch,b.bounds,b0.bounds,s[m[ord(ch)]].width)
