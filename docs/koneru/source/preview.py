import bpy,math,os,json
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.render.resolution_x=1600;s.render.resolution_y=996;s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Air');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.85,.89,1,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.84
bpy.ops.object.camera_add(location=(0,-16,11));cam=s.camera=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=11
bpy.context.view_layer.update();R=cam.matrix_world.to_3x3()
for i,(name,stat) in enumerate(json.load(open('data/props.json')).items()):
 bpy.ops.object.select_all(action='DESELECT')
 bpy.ops.import_scene.gltf(filepath=os.path.abspath('glb/'+name+'.glb'));obs=bpy.context.selected_objects
 assert len(obs)==len(stat['nodes']) and all(o.type=='MESH' and len(o.data.color_attributes)>0 for o in obs)
 a=Matrix.Rotation(2.68 if name=="mirror" else -.44 if name in ['elbow','sluice','mirror'] else .48,4,'Z')
 pts=[a@o.matrix_world@Vector(p) for o in obs for p in o.bound_box]
 dims=list(zip(*[R.inverted()@p for p in pts]))
 scale=min([2.23/(max(dims[0])-min(dims[0])),1.71/(max(dims[1])-min(dims[1]))])
 target=R@Vector(((i%4-1.5)*2.73,(1-i//4)*2.25,0));center=R@Vector([(max(d)+min(d))*.5 for d in dims]);t=target-scale*center;t+=Vector((0,1,0))*0
 for o in obs:o.matrix_world=Matrix.Translation(t)@Matrix.Scale(scale,4)@a@o.matrix_world
bpy.ops.object.light_add(type='SUN', location=(1,1,8));sun=bpy.context.object;sun.data.energy=2.3;sun.data.angle=.28;sun.rotation_euler=(.3,-.45,-.4)
s.render.film_transparent=True;s.render.filepath=os.path.abspath('props-preview.png');bpy.ops.render.render(write_still=True)
