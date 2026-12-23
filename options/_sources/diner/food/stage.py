"""Blender stage: one camera, one light from the upper left, a few data passes for the print step."""
import sys, os, math
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import bpy, numpy as np
from mathutils import Vector
OUT='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food/passes/'
os.makedirs(OUT,exist_ok=True)

class Stage:
    def __init__(s,name,size=1200,elev=52,azim=0,span=8,target=(0,0,0),lens=95,threads=3,aspect=1.0):
        s.name=name; s.objs=[]; s.size=size
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc=s.sc=bpy.context.scene
        sc.render.engine='CYCLES'; sc.cycles.device='CPU'
        sc.render.threads_mode='FIXED'; sc.render.threads=threads
        sc.render.resolution_x=int(size*aspect); sc.render.resolution_y=size; sc.render.resolution_percentage=100
        sc.render.film_transparent=True
        sc.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in type(sc.view_settings).bl_rna.properties['view_transform'].enum_items] else 'Standard'
        w=bpy.data.worlds.new('w'); sc.world=w
        try: w.use_nodes=True
        except Exception: pass
        s.world=w
        cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
        cam.lens=lens; cam.sensor_width=36
        dist=span*lens/36/ (1 if aspect>=1 else 1)
        e,a=math.radians(elev),math.radians(azim)
        t=Vector(target); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
        co.location=t+d*dist; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
        cam.clip_end=1000
        s.cam=co
    def add(s,name,v,f,mat,smooth=True,gloss=.25,spec=1.0):
        me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,t)) for t in f]); me.update()
        if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        o=bpy.data.objects.new(name,me); s.sc.collection.objects.link(o)
        o['mat']=mat; o['gloss']=gloss; o['spec']=spec; s.objs.append(o); return o
    def addnp(s,name,v,f,mat,smooth=True,gloss=.25,spec=1.0):
        me=bpy.data.meshes.new(name); v=np.asarray(v,np.float32); f=np.asarray(f,np.int32)
        me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel())
        me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel())
        me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,f.shape[1],dtype=np.int32))
        try: me.polygons.foreach_set('loop_total',np.full(len(f),f.shape[1],np.int32))
        except Exception: pass
        me.update(); me.validate()
        if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        o=bpy.data.objects.new(name,me); s.sc.collection.objects.link(o)
        o['mat']=mat; o['gloss']=gloss; o['spec']=spec; s.objs.append(o); return o
    def light(s,energy=900,loc=(-7,5,11),size=4.5,fill=.35):
        l=bpy.data.lights.new('key','AREA'); l.energy=energy; l.size=size; l.shape='DISK'
        o=bpy.data.objects.new('key',l); s.sc.collection.objects.link(o); o.location=loc
        o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.key=o
        bg=[n for n in s.world.node_tree.nodes if n.type=='BACKGROUND'][0]
        bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=fill; s.bg=bg
    def mat(s,kind,col=(1,1,1),rough=.3):
        m=bpy.data.materials.new('m'); 
        try: m.use_nodes=True
        except Exception: pass
        nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial')
        if kind=='emit':
            e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); nt.links.new(e.outputs[0],out.inputs[0])
        elif kind=='clay':
            e=nt.nodes.new('ShaderNodeBsdfDiffuse'); e.inputs[0].default_value=(.8,.8,.8,1); nt.links.new(e.outputs[0],out.inputs[0])
        elif kind=='gloss':
            try: e=nt.nodes.new('ShaderNodeBsdfGlossy')
            except Exception: e=nt.nodes.new('ShaderNodeBsdfAnisotropic')
            e.inputs['Color'].default_value=(1,1,1,1); e.inputs['Roughness'].default_value=rough; nt.links.new(e.outputs[0],out.inputs[0])
        elif kind=='normal':
            g=nt.nodes.new('ShaderNodeNewGeometry'); t=nt.nodes.new('ShaderNodeVectorTransform'); t.vector_type='NORMAL'; t.convert_from='WORLD'; t.convert_to='CAMERA'
            nt.links.new(g.outputs['Normal'],t.inputs[0]); a=nt.nodes.new('ShaderNodeVectorMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=(.5,.5,.5); a.inputs[2].default_value=(.5,.5,.5)
            nt.links.new(t.outputs[0],a.inputs[0]); e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(a.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],out.inputs[0])
        elif kind=='depth':
            c=nt.nodes.new('ShaderNodeCameraData'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=col[0]; mr.inputs[2].default_value=col[1]
            nt.links.new(c.outputs['View Z Depth'],mr.inputs[0]); e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(mr.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],out.inputs[0])
        return m
    def render(s,tag,samples,filt=1.5,denoise=False):
        sc=s.sc; sc.cycles.samples=samples; sc.cycles.use_denoising=denoise; sc.cycles.filter_width=filt; sc.cycles.use_adaptive_sampling=False
        sc.cycles.max_bounces=2; sc.cycles.diffuse_bounces=1; sc.cycles.glossy_bounces=1
        im=sc.render.image_settings; im.file_format='OPEN_EXR'; im.color_mode='RGBA'; im.color_depth='32'
        p=OUT+f'{s.name}_{tag}.exr'; sc.render.filepath=p; bpy.ops.render.render(write_still=True)
        img=bpy.data.images.load(p); a=np.empty(img.size[0]*img.size[1]*4,np.float32); img.pixels.foreach_get(a)
        a=a.reshape(img.size[1],img.size[0],4)[::-1].copy(); bpy.data.images.remove(img); os.remove(p); return a
    def passes(s,ground=0.0,samples=36,normals=False):
        mats=sorted({o['mat'] for o in s.objs}); res={'mats':np.array(mats),'names':np.array([o.name for o in s.objs])}
        def setall(fn):
            for o in s.objs:
                o.data.materials.clear(); o.data.materials.append(fn(o))
        strength=s.bg.inputs[1].default_value
        # ids
        s.bg.inputs[1].default_value=0
        cache={m:s.mat('emit',((i+1)/32,0,0)) for i,m in enumerate(mats)}
        setall(lambda o:cache[o['mat']]); a=s.render('id',1,filt=.01); res['id']=np.where(a[...,3]>.5,np.rint(a[...,0]*32),0).astype(np.uint8)
        # object ids for contours between two things of the same material
        oc={o.name:s.mat('emit',((i+1)/256,0,0)) for i,o in enumerate(s.objs)}
        setall(lambda o:oc[o.name]); a=s.render('oid',1,filt=.01); res['oid']=np.where(a[...,3]>.5,np.rint(a[...,0]*256),0).astype(np.uint8)
        if normals:
            nm=s.mat('normal'); setall(lambda o:nm); a=s.render('n',4); res['n']=a[...,:3]*2-1
        s.bg.inputs[1].default_value=strength
        cl=s.mat('clay'); setall(lambda o:cl); a=s.render('clay',samples,denoise=True); res['clay']=a[...,0]; res['alpha']=a[...,3]
        s.bg.inputs[1].default_value=0
        gc={}
        def g(o):
            k=round(o['gloss'],2)
            if k not in gc: gc[k]=s.mat('gloss',rough=k)
            return gc[k]
        setall(g); a=s.render('gloss',samples,denoise=True); res['gloss']=a[...,0]
        for o in s.objs:
            pass
        if ground is not None:
            s.bg.inputs[1].default_value=strength
            B=60; p=s.add('ground',[(-B,-B,ground),(B,-B,ground),(B,B,ground),(-B,B,ground)],[(0,1,2,3)],'g',smooth=False); s.objs.pop()
            p.data.materials.append(cl)
            for o in s.objs: o.data.materials.clear(); o.data.materials.append(cl); o.visible_camera=False
            a=s.render('sh',samples,denoise=True); sh=a[...,0].copy()
            for o in s.objs: o.hide_render=True
            a=s.render('sh0',16,denoise=True); res['shadow']=np.clip(sh/np.maximum(a[...,0],1e-4),0,2).astype(np.float32)
            for o in s.objs: o.hide_render=False
            for o in s.objs: o.visible_camera=True
            bpy.data.objects.remove(p)
        np.savez(OUT+s.name+'.npz',**{k:(v.astype(np.float16) if v.dtype==np.float32 else v) for k,v in res.items()}); return res
