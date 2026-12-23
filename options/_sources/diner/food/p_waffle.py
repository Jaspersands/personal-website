from press import *
P=Press('waffle',400)
P.tone('waffle',dict(y=.95,r=.30),shade=dict(y=1,r=.48),s1=.46,deep=dict(y=1,r=.62,k=.18),s2=.28,hi=dict(y=.55,r=.12),h=.75,blur=.5)
P.tone('pocket',dict(y=1,r=.46),shade=dict(y=1,r=.66,k=.20),s1=.40,blur=.4)
P.tone('syrup',dict(y=1,r=.72,k=.52),shade=dict(y=1,r=.8,k=.78),s1=.42,hi=dict(y=.5,r=.1),h=1.2,blur=.7)
P.tone('butter',dict(y=.42),shade=dict(y=.95,r=.10),s1=.52,hi=dict(y=0),h=1.2)
P.contour(w=1.1,thick=1.5,merge=[('waffle','pocket')])
P.svg('out_waffle.svg',shadow=.55)
