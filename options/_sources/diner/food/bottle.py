import sys, math
from sdf import *
import bpy
from mathutils import Vector
OUT='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food/real/'
import os; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.threads_mode='FIXED'; sc.render.threads=3
sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
sc.cycles.samples=int(os.environ.get('SAMPLES','96')); sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0]; bg.inputs[0].default_value=(.75,.88,.90,1); bg.inputs[1].default_value=.42
def mat(name,col,rough,spec=.5,sss=0,coat=0,metal=0):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; I=b.inputs
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    for k,v in (('Specular IOR Level',spec),('Subsurface Weight',sss),('Subsurface Scale',.35),('Coat Weight',coat),('Coat Roughness',.12)):
        if k in I: I[k].default_value=v
    if 'Subsurface Radius' in I: I['Subsurface Radius'].default_value=(1,.18,.10)
    return m
def lin(c): return tuple((x/255/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4) for x in c)
red=mat('red',lin((206,22,28)),.30,.55,.35,.25); cap=mat('cap',lin((190,16,22)),.24,.6,.25,.3); inside=mat('k',lin((90,6,8)),.4)
# profile, base at z=0
L=[]
def addobj(nm,v,f,m,par,smooth=True):
    me=bpy.data.meshes.new(nm); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(int(i) for i in t) for t in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(nm,me); sc.collection.objects.link(o); o.data.materials.append(m); o.parent=par; return o
root=bpy.data.objects.new('root',None); sc.collection.objects.link(root)
body=catmull([(0,.10),(.55,.06),(.95,.02),(1.10,.10),(1.16,.34),(1.16,.60)],10).tolist()
# body with a faint waist ring and a filled-in shoulder
body+=[(1.16,z) for z in np.linspace(.62,1.20,8)]+[(1.135,1.24),(1.13,1.28),(1.135,1.32),(1.16,1.36)]+[(1.16,z) for z in np.linspace(1.38,3.95,24)]
body+=catmull([(1.16,3.97),(1.15,4.12),(1.10,4.27),(1.00,4.38),(.92,4.42)],8).tolist()
v,f=lathe(body,220); addobj('body',v,f,red,root)
# cap skirt with knurls
nz=np.linspace(4.40,5.02,14); n=360; a=np.linspace(0,2*np.pi,n,endpoint=False)
R=np.array([.98 if (z>4.43 and z<4.97) else .955 for z in nz]); kn=.018*np.clip(np.cos(a*44)*2.2,-1,1)
v=[]; 
for i,z in enumerate(nz):
    r=R[i]+(kn if 4.47<z<4.93 else 0*kn); v.append(np.stack([r*np.cos(a),r*np.sin(a),0*a+z],-1))
addobj('skirt',np.concatenate(v),gridfaces(len(nz),n,True),cap,root)
cone=catmull([(.955,5.02),(.90,5.09),(.76,5.13),(.60,5.17),(.50,5.26),(.43,5.46),(.375,5.80),(.32,6.20),(.262,6.62),(.215,6.98),(.20,7.10)],10).tolist()+[(.205,7.13),(.195,7.165),(.165,7.18),(.12,7.18),(.105,7.15),(.10,6.9)]
v,f=lathe(cone,160); addobj('cone',v,f,cap,root)
for z,r in ((5.40,.452),(5.62,.415),):
    v,f=lathe([(r-.02,z-.045),(r+.028,z-.02),(r+.028,z+.02),(r-.02,z+.045)],160); addobj(f'ring{z}',v,f,cap,root)
v,f=lathe([(0,6.95),(.105,6.95)],40); addobj('hole',v,f,inside,root,False)
key=bpy.data.lights.new('k','AREA'); key.shape='RECTANGLE'; key.size=1.7; key.size_y=9; key.energy=900
ko=bpy.data.objects.new('k',key); sc.collection.objects.link(ko)
fill=bpy.data.lights.new('f','AREA'); fill.size=7; fill.energy=130; fo=bpy.data.objects.new('f',fill); sc.collection.objects.link(fo)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0,0,30); co.rotation_euler=(0,0,0); cam.clip_end=100
g=bpy.data.meshes.new('g'); B=40; g.from_pydata([(-B,-B,0),(B,-B,0),(B,B,0),(-B,B,0)],[],[(0,1,2,3)]); go=bpy.data.objects.new('g',g); sc.collection.objects.link(go); go.data.materials.append(mat('w',(.8,.8,.8),.9,0)); go.is_shadow_catcher=True
def aim(o,loc,t=(0,0,1)): o.location=loc; o.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def shot(name,ang,scale_px,W,H,lift=0,tiltdown=0,shadow=True):
    """ang: direction the nozzle points, degrees counter-clockwise from +x; units: scale_px pixels per unit"""
    a=math.radians(ang); d=Vector((math.cos(a),math.sin(a),-math.sin(math.radians(tiltdown)))).normalized()
    q=d.to_track_quat('Z','Y'); root.rotation_euler=q.to_euler(); c=d*3.55
    root.location=(-c.x,-c.y,1.17+lift-(c.z if tiltdown else 0))
    # a long soft tube, up and to the left, parallel to the bottle so the highlight runs along it
    side=Vector((-1,1,0)).normalized(); per=Vector((-d.y,d.x,0)); per=per if per.dot(side)>0 else -per
    loc=per*4.6+Vector((0,0,1.2+lift+6.6)); ko.location=loc; z=(loc-Vector((0,0,1.2+lift))).normalized(); y=Vector((d.x,d.y,0)).normalized(); x=y.cross(z).normalized(); y=z.cross(x)
    from mathutils import Matrix
    ko.rotation_euler=Matrix((x,y,z)).transposed().to_euler()
    aim(fo,(6,-7,9)); go.hide_render=not shadow
    sc.render.resolution_x=W; sc.render.resolution_y=H; cam.ortho_scale=max(W,H)/scale_px
    im=sc.render.image_settings; im.file_format='PNG'; im.color_mode='RGBA'; im.color_depth='8'
    sc.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    which=sys.argv[1:] or ['up','side','hand']
    if 'up' in which: shot('bottle-up',90,92,340,720)
    if 'side' in which: shot('bottle-side',180,46,390,150)
    if 'hand' in which: shot('bottle-hand',222,84,640,640,shadow=False)
