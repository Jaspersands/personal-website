"""joins the parts into index.html (only used while writing; the result is the plain file Jasper gets)"""
import re
P='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/'; D='/home/user/personal-website/options/diner/'
parts=['1-head','2-cover','3-mains','4-kids','5-dessert','6-off','7-wall','8-counter']
s=''.join(open(P+f'parts/{p}.html').read() for p in parts)
logo=open(P+'logo/logo.svg').read().replace('<svg ','<svg aria-hidden="true" focusable="false" class="sign__art" ',1)
s=s.replace('<!--LOGO-->',logo)
sl=open(P+'food/out_slice.svg').read(); sl=re.sub(r'<style>.*?</style>','',sl).replace('<svg ','<svg focusable="false" class="slice" ',1)
s=s.replace('<!--SLICE-->',sl)
open(D+'index.html','w').write(s); print(len(s)//1024,'KB')
