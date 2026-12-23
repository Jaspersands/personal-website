import pdfplumber,sys,logging
logging.disable(logging.CRITICAL)
P='/tmp/claude-0/s/409494755769/scratchpad/research/arxiv/paper.pdf'
pages=[int(a) for a in sys.argv[1:]] or [1]
with pdfplumber.open(P) as pdf:
    for pn in pages:
        pg=pdf.pages[pn-1]; H=float(pg.height)
        rows={}
        for c in pg.chars:
            if not c['upright']: continue
            base=round(H-c['matrix'][5],1)      # baseline from top
            rows.setdefault(base,[]).append(c)
        prev=None
        print('PAGE',pn,pg.width,pg.height)
        for b in sorted(rows):
            cs=sorted(rows[b],key=lambda c:c['x0'])
            t=''; last=None
            for c in cs:
                if last and c['x0']-last['x1']>1.2: t+=' '
                t+=c['text']; last=c
            fs={}
            for c in cs: k=(c['fontname'].split('+')[-1],round(c['size'],2)); fs[k]=fs.get(k,0)+1
            top=sorted(fs.items(),key=lambda kv:-kv[1])[:2]
            print(f"{b:7.1f} {'' if prev is None else f'{b-prev:5.1f}':>6} x0={cs[0]['x0']:.1f} x1={cs[-1]['x1']:.1f} {top} {t[:70]}")
            prev=b
        for l in pg.lines+pg.rects: print('RULE',round(l['x0'],1),round(l['top'],1),round(l['x1'],1),round(l['bottom'],1),'h',round(l['height'],2),'w',round(l['width'],2),l.get('linewidth'))
