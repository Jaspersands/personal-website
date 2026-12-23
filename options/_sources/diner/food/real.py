"""Things lying on the table, seen from straight above: crayons, a paper napkin, a bulldog clip."""
import sys, math, os
from sdf import *
import bpy
from mathutils import Vector, Matrix
OUT='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food/real/'
def lin(c): return tuple((x/255/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4) for x in c)
def start(samples=80,world=.55,wc=(.86,.95,.96,1)):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
    sc.render.threads_mode='FIXED'; sc.render.threads=3; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
    sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5
    w=bpy.data.worlds.new('w'); sc.world=w
    try: w.use_nodes=True
    except Exception: pass
    bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0]; bg.inputs[0].default_value=wc; bg.inputs[1].default_value=world; return sc
def mat(name,col,rough=.5,spec=.5,metal=0,sss=0,coat=0,trans=0):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]; I=b.inputs
    I['Base Color'].default_value=(*lin(col),1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    for k,v in (('Specular IOR Level',spec),('Subsurface Weight',sss),('Coat Weight',coat)):
        if k in I: I[k].default_value=v
    return m
def add(nm,v,f,m,smooth=True,par=None):
    me=bpy.data.meshes.new(nm); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(int(i) for i in t) for t in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(nm,me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m)
    if par: o.parent=par
    return o
def area(loc,size,energy,t=(0,0,0),sy=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=energy; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(W,H,ppu,c=(0,0)):
    sc=bpy.context.scene; cm=bpy.data.cameras.new('c'); cm.type='ORTHO'; co=bpy.data.objects.new('c',cm); sc.collection.objects.link(co); sc.camera=co
    co.location=(c[0],c[1],40); cm.clip_end=100; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100; cm.ortho_scale=max(W,H)/ppu
def ground(col=(255,255,255)):
    o=add('g',[(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],mat('g',col,.9,0),False); o.is_shadow_catcher=True
def save(n):
    sc=bpy.context.scene; im=sc.render.image_settings; im.file_format='PNG'; im.color_mode='RGBA'; im.color_depth='8'; sc.render.filepath=OUT+n+'.png'; bpy.ops.render.render(write_still=True)

def crayon(col,wrap,ang,at,seed,wear=.0,label=True):
    """standard wax crayon: 92 mm long, 8 mm thick, paper sleeve with two dark bands"""
    rng=np.random.default_rng(seed); root=bpy.data.objects.new('r',None); bpy.context.scene.collection.objects.link(root)
    R=.40; Lb=7.4; tip=1.05-wear
    wax=mat('wax%d'%seed,col,.42,.45,coat=.15); pap=mat('pap%d'%seed,wrap,.75,.25); ink=mat('ink%d'%seed,tuple(int(c*.62) for c in col),.7,.2)
    prof=catmull([(.0,Lb+tip),(.10,Lb+tip-.015),(.155,Lb+tip-.07),(.20,Lb+tip-.22),(.30,Lb+.18),(.335,Lb+.03)],8).tolist()+[(.36,Lb),(R-.02,Lb),(R-.02,Lb-.5)]
    v,f=lathe(prof,72); add('tip',v,f,wax,par=root)
    v,f=lathe([(R-.02,.6),(R-.02,.05),(R-.05,0),(0,0)],72); add('butt',v,f,wax,par=root)
    v,f=lathe([(R-.02,.34),(R,.345)]+[(R,z) for z in np.linspace(.36,Lb-.36,30)]+[(R,Lb-.345),(R-.02,Lb-.34)],72); add('sleeve',v,f,pap,par=root)
    for z0,z1 in ((.70,1.02),(1.14,1.24),(1.9,Lb-1.9),(Lb-1.24,Lb-1.14),(Lb-1.02,Lb-.70)):
        v,f=lathe([(R+.002,z0),(R+.002,z1)],72); add('band',v,f,ink,par=root)
    a=math.radians(ang); d=Vector((math.cos(a),math.sin(a),0)); q=d.to_track_quat('Z','Y'); root.rotation_mode='QUATERNION'; root.rotation_quaternion=q@Matrix.Rotation(rng.uniform(-.5,.5),4,'Z').to_quaternion()
    root.location=(at[0],at[1],R); return root
def crayons():
    start(80,.50); area((-9,8,14),3.6,1900); area((7,-4,16),10,300); ground()
    crayon((206,26,32),(232,70,66),9,(-4.35,1.75),1,.12); crayon((30,95,180),(84,142,212),-7,(-3.75,1.02),2)
    crayon((244,186,24),(252,214,92),16,(-4.55,-2.35),3,.3); crayon((31,145,82),(98,182,124),2,(-3.1,-2.45),4,.05)
    cam(980,680,92,(.25,-.15)); save('crayons')
def one():
    """a colourless crayon, tinted in the page"""
    start(96,.55,(1,1,1,1)); area((-6,8,12),3.6,1500); area((7,-4,16),10,260)
    crayon((226,226,226),(246,246,246),180,(4.2,0),1,.1); cam(900,130,98,(0,0)); save('crayon-one')
def napkin():
    """a paper napkin somebody has already used once: folded in four, edges embossed, corners lifting"""
    start(72,.62,(.93,.97,.98,1)); area((-10,9,9),3,1700); area((8,-6,14),9,260); ground()
    n=260; g=np.linspace(-1,1,n); X,Y=np.meshgrid(g,g); S=3.1; P=np.stack([X*S,Y*S],-1)
    rr=np.maximum(np.abs(X),np.abs(Y)); q=np.stack([X.ravel()*S,Y.ravel()*S,0*X.ravel()],-1)
    def ridge(a,off,w,h): u=X*math.cos(a)+Y*math.sin(a)-off; return h*np.exp(-np.abs(u)/w)
    Z=.12+.05*np.sin(X*2.1+1)*np.cos(Y*1.7)
    rng=np.random.default_rng(4)
    for i in range(26): Z+=ridge(rng.uniform(0,math.pi),rng.uniform(-1,1),rng.uniform(.03,.12),rng.uniform(-.055,.075))*np.clip(1.2-np.hypot(X-rng.uniform(-.8,.8),Y-rng.uniform(-.8,.8)),0,1)
    Z+=.50*np.clip((X+Y)/2-.55,0,1)**1.3*2+.35*np.clip((-X+Y)/2-.68,0,1)*2
    # embossed border: two lines of little coins
    for k,(lo) in enumerate((.90,.955)):
        band=np.exp(-((rr-lo)/.018)**2); dots=.5+.5*np.sign(np.sin((np.where(np.abs(X)>np.abs(Y),Y,X))*70+k*1.5)); Z+=-.045*band*dots
    Z-=Z.min()-.02
    pap=mat('p',(252,252,250),.95,.12)
    for lay,(dz,rot,off) in enumerate(((0,0,(0,0)),(-.05,-2.2,(.05,-.06)),(-.09,2.0,(-.05,-.10)))):
        a=math.radians(rot); x=X*S; y=Y*S; v=np.stack([(x*math.cos(a)-y*math.sin(a)+off[0]).ravel(),(x*math.sin(a)+y*math.cos(a)+off[1]).ravel(),(Z*(1 if lay==0 else .55)+dz+.10).ravel()],-1)
        i=np.arange(n*n).reshape(n,n); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); add('n%d'%lay,v,f,pap)
    cam(760,760,104); save('napkin')
def clip():
    """a bulldog clip gripping the top of a card: chrome, 60 mm wide"""
    start(110,.55); 
    # long strips of light so the metal has something to reflect
    area((-7,7,7),1.2,900,sy=12); area((5,-6,9),2.0,420,sy=10); area((0,2,16),9,500); ground()
    ch=mat('c',(236,240,242),.14,.6,1); dk=mat('d',(40,40,44),.35,.5)
    def plate(pts,th,z0,m,name,bend=None):
        pass
    # jaw: a rolled cylinder along the top, a skirt that slopes down to the grip
    W=2.6
    def ext(profile,w,m,name,taper=None):
        P=np.array(profile,float); xs=np.linspace(-1,1,40); v=[];
        for x in xs:
            for (y,z) in P:
                t=1 if taper is None else taper(y); v.append((x*w*t,y,z))
        k=len(P); f=[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(len(xs)-1) for j in range(k-1)]; return add(name,v,f,m)
    t=np.linspace(math.radians(-40),math.radians(200),36); roll=[(.0+.62*math.sin(a)*-1+.0,.62+.55*math.cos(a)) for a in t]
    roll=[(.95+.55*math.cos(a),.60+.52*math.sin(a)) for a in np.linspace(math.radians(-20),math.radians(215),44)]
    skirt=[(.62,.30),(.30,.36),(-.10,.42),(-.50,.42),(-.82,.34),(-1.02,.20),(-1.08,.10)]
    skirt=catmull(roll[-1:]+[(.30,.34),(-.05,.42),(-.45,.44),(-.80,.36),(-1.02,.20),(-1.06,.06)],8).tolist()
    ext(roll+skirt[1:],W,ch,'jaw',taper=lambda y:1.0 if y>-.2 else 1.0)
    # handles: two flat lugs with round holes standing back over the roll
    def lug():
        n=140; a=np.linspace(0,2*np.pi,n,endpoint=False); out=[]; pts=[]
        for th in a:
            c,s=math.cos(th),math.sin(th); r=1/((abs(c)/1.05)**3.2+(abs(s)/.98)**3.2)**(1/3.2); pts.append((r*c,1.95+r*s))
        hole=[(.40*math.cos(th),2.32+.40*math.sin(th)) for th in a]; H=lambda y:.62+.42*math.sin(min(1,max(0,(y-.95)/2.0))*1.4)
        v=[(x,y,H(y)+.04) for x,y in pts]+[(x,y,H(y)+.04) for x,y in hole]+[(x,y,H(y)-.03) for x,y in pts]+[(x,y,H(y)-.03) for x,y in hole]
        f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(2*n+i,i,(i+1)%n,2*n+(i+1)%n)[::-1] for i in range(n)]+[(3*n+i,3*n+(i+1)%n,n+(i+1)%n,n+i)[::-1] for i in range(n)]
        o=add('lug',v,f,ch,False); 
        b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=3; return o
    lug()
    cam(720,560,118,(0,1.0)); save('clip')
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
