import sys
from PIL import Image
T='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/'
n=[int(x) for x in sys.argv[1].split(',')]; out=sys.argv[2]; f=float(sys.argv[3]) if len(sys.argv)>3 else .667
ims=[]
for k in n:
    im=Image.open(T+f'pages/p{k:02d}.png').convert('RGB'); s=im.width/612; ims.append(im.crop((int(60*s),int(58*s),int(552*s),int(760*s))))
S=Image.new('RGB',(sum(i.width for i in ims)+30*(len(ims)-1),ims[0].height),'#555'); x=0
for i in ims: S.paste(i,(x,0)); x+=i.width+30
S=S.resize((int(S.width*f),int(S.height*f)),Image.LANCZOS); S.save(T+out); print(S.size)
