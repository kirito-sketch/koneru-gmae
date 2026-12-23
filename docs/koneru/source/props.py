"""Run blender -b -t 4 -P source/props.py from the pack directory. Metres, +Y up in exported glTF."""
import bpy,math,os,json,struct,random
from math import sin,cos,pi
from mathutils import Vector as V,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(52)
os.makedirs('glb',exist_ok=True)
v=[];f=[];co=[];allinfo={}
wood='894727';dark='4D3026';light='B36A3B';brass='D7973B';sun='FFCD66';cream='FFE09E';clay='BB532D';indigo='255A62';teal='3B938C';rope='D6A664';rock=['A58368','B39675','96745A','C19C76','A88663']
mat=bpy.data.materials.new('Paint');mat.use_nodes=True
n=mat.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Paint'
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.77
mat.node_tree.links.new(n.outputs[0],bs.inputs['Base Color'])
def face(points,c):
 f.append(tuple(range(len(v),len(v)+len(points))));v.extend(points);co.extend([tuple(bytes.fromhex(c))+(255,)]*len(points))
def box(x,y,z,a,b,h,c,r=0):
 R=Matrix.Rotation(r,3,'Z')
 p=[R@V((i*a/2,j*b/2,k*h/2))+V((x,y,z)) for k in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 for q in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:face([p[i] for i in q],c)
def lathe(x,y,z,path,n=16,axis='Z'):
 R=V((0,0,1)).rotation_difference(V({'X':(1,0,0),'Y':(0,1,0),'Z':(0,0,1)}[axis]))
 def pt(r,h,i):return R@V((r*cos(2*pi*i/n),r*sin(2*pi*i/n),h))+V((x,y,z))
 for (r,h,_),(s,g,c) in zip(path,path[1:]):
  for i in range(n):
   pts=[pt(r,h,i),pt(r,h,i+1),pt(s,g,i+1),pt(s,g,i)]
   if r==0:pts.pop(0)
   if s==0:pts.pop(-1)
   face(pts,c)
def rod(x,y,z,r,h,c,n=12,axis='Z'):lathe(x,y,z,[(0,-h/2,c),(r,-h/2,c),(r,h/2,c),(0,h/2,c)],n,axis)
def ring(x,y,z,r,w,h,c,axis='Z',n=20):lathe(x,y,z,[(r-w,-h/2,c),(r,-h/2,c),(r,h/2,c),(r-w,h/2,c),(r-w,-h/2,c)],n,axis)
def group(name,pos=(0,0,0)):
 m=bpy.data.meshes.new(name);m.from_pydata([V(p)-V(pos) for p in v],[],f);m.update()
 att=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
 for e,col in zip(att.data,co):e.color_srgb=tuple(a/255 for a in col)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);o.location=pos;bpy.context.collection.objects.link(o); v.clear();f.clear();co.clear()
def save(name,desc,levels):
 if v:group('Body')
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('glb/'+name+'.glb'),export_format='GLB',export_vertex_color='MATERIAL',export_yup=True,export_texcoords=False,export_animations=False,export_cameras=False)
 raw=open('glb/'+name+'.glb','rb').read();g=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 parts=[p for m in g['meshes'] for p in m['primitives']]
 assert all('COLOR_0' in p['attributes'] and 'NORMAL' in p['attributes'] for p in parts)
 allinfo[name]={'use':desc,'levels':levels,'triangles':sum(g['accessors'][p['indices']]['count']//3 for p in parts),'nodes':[n['name'] for n in g['nodes']],'bytes':len(raw)}
 for o in list(bpy.context.scene.objects):bpy.data.objects.remove(o,do_unlink=True)
lathe(0,0,0,[(0,0,clay),(.115,0,clay),(.18,.073,'9A4328'),(.221,.18,clay),(.222,.235,clay),(.219,.25,cream),(.214,.26,clay),(.21,.273,cream),(.187,.31,clay),(.129,.35,'CC6840'),(.118,.388,clay),(.147,.40,clay),(.147,.422,'DC7440'),(.099,.422,'ED995D'),(.096,.38,dark),(.16,.26,dark),(0,.25,dark)],20)
save('pot','Carry at the waist. Add a separate fill surface.','01 06 14 15')
for j in range(5):
 for i in range(16):
  a=(i+(j%2)*.5)*pi/8;r=.97
  box(r*cos(a),r*sin(a),.11+j*.215,.35 if j in [0,4] else .27,.408,.21,random.choice(rock),a)
for x in [-.87,.87]:
 box(x,0,1.81,.116,.14,1.93,wood)
 for z in [1.14,1.26,2.48,2.7]:box(x,0,z,.134,.16,.048,brass)
box(0,0,2.59,2.24,.153,.168,dark)
rod(0,0,2.36,.174,.103,light,16,'X');rod(0,0,2.36,.06,.215,brass,12,'X')
for x in [-.077,.077]:box(x,0,2.48,.026,.085,.285,dark)
for y in [-.167,.167]:rod(0,y,1.72,.015,1.29,rope,7)
group('Well')
lathe(0,-.167,0,[(0,.78,dark),(.139,.78,wood),(.166,1.035,light),(.17,1.06,indigo),(.145,1.06,brass),(.12,.82,dark),(0,.82,dark)],12)
group('Bucket',(0,-.167,.78))
save('well','Animate Bucket vertically. Extend the two rope ends separately for long drops.','01 02 15')
def straight():
 box(0,0,.06,1.4,2,.12,'79604E')
 for x in [-.585,.585]:
  for i in range(4):box(x,-.75+i*.5,.253,.23,.492,.32,random.choice(rock))
straight();save('channel','Two metres along Z. Water plane fits a 0.94 m opening.','01 02 04 07 14 15')
for i in range(8):box(0,-.7+i*.2,.06,2,.19,.12,[wood,light,wood][i%3])
for x in [-.72,.72]:
 box(x,0,.148,.067,1.6,.06,dark)
 for y in [-.69,.69]:rod(x,y,.181,.03,.015,brass,8)
save('raft','Raise with pool height. Use one box collider and inherit motion on contact.','06')
straight()
for x in [-.56,.56]:
 box(x,0,1.046,.167,.19,1.54,wood)
 for z in [.53,1.55,1.73]:box(x,0,z,.185,.212,.07,brass)
box(0,0,1.63,1.6,.21,.16,dark);group('Frame')
for j in range(6):box(0,0,.19+j*.143,.95,.093,.14,[wood,light][j%2])
for x in [-.33,.33]:
 box(x,-.062,.55,.063,.05,.85,dark)
 for z in [.24,.86]:rod(x,-.095,z,.021,.03,brass,8,'Y')
box(0,0,1.24,.072,.072,.58,brass)
group('Gate',(0,0,.12));save('sluice','Move Gate up by 0 to 0.57 m. The narrow centre bar slides through the header.','02 06 08 13 14')
rod(0,0,.083,.997,.166,rock[2],24);ring(0,0,.203,.99,.092,.085,rock[1],n=24);group('Base')
rod(0,0,.213,.878,.12,indigo,24);ring(0,0,.278,.86,.031,.03,brass,n=24)
for i in range(2):
 a=pi*i/2;box(.434*cos(a),.434*sin(a),.306,.82,.205,.069,teal if i in [0,1] else indigo,a)
 if i<2:
  for side in [-1,1]:box(.43*cos(a)-side*.139*sin(a),.43*sin(a)+side*.139*cos(a),.363,.84,.063,.15,cream,a)
rod(0,0,.325,.179,.05,teal,12);group('Rotor',(0,0,.18));save('elbow','Quarter turns around Rotor local Y. Open ports initially +X and -Z.','07 12')
for ang in range(8):
 a=ang*pi/4;box(.313*cos(a),.313*sin(a),.078,.32,.045,.06,brass,a)
ring(0,0,.08,.35,.04,.12,brass);rod(0,0,.096,.119,.15,dark);rod(0,0,.18,.077,.04,sun)
group('Wheel');save('wheel','Turn around local Y. Rotate a parent for wall placement.','08 11 13')
for z,r,h,c in [(.112,.48,.224,rock[2]),(.27,.41,.1,rock[0]),(.345,.355,.057,brass),(.8,.278,.89,rock[1]),(1.25,.32,.09,brass),(1.36,.4,.15,rock[0])]:rod(0,0,z,r,h,c,8)
for x in [-.21,0,.21]:rod(x,-.37,1.35,.044,.08,teal,8,'Y')
save('waystone','Three inlays denote a resting place. Readable from the +Z side.','04 07 09')
box(0,0,.028,.38,.49,.046,cream)
for z in [.008,.058]:box(0,0,z,.409,.505,.015,dark)
box(-.183,0,.03,.05,.509,.065,wood);box(.105,0,.036,.037,.519,.073,light)
for y in [-.075,0,.075]:rod(-.037,y,.071,.016,.021,brass,10)
save('journal','Closed notebook with three dots. Open the journal UI on examine.','01 03 11')
for x in [-.36,.36]:box(x,0,.464,.06,.085,.85,wood)
box(0,0,.086,1,.34,.17,rock[2]);rod(0,0,.79,.042,.88,brass,12,'X');group('Cradle')
rod(0,0,.79,.315,.06,'6DB9B0',24,'Y');ring(0,0,.79,.346,.039,.094,brass,'Y',24)
group('Mirror',(0,0,.79));save('mirror','Rotate Mirror around X. Use a baked echo or decal for the reflected arch.','09')
rod(0,0,.77,.029,1.54,wood)
for z,r,h,c in [(.09,.033,.18,brass),(1.21,.036,.29,dark),(1.38,.041,.07,brass),(1.48,.054,.12,brass),(1.566,.034,.053,sun)]:rod(0,0,z,r,h,c)
for i in range(5):ring(0,0,1.09+.055*i,.038,.006,.014,rope,n=12)
group('Staff',(0,0,1.2));save('staff','Attach Staff node to hand with translation reset. Grip origin at 1.2 m.','12')
rod(0,0,.042,.35,.084,brass,24);rod(0,0,.097,.293,.041,dark,24);rod(0,0,.136,.212,.063,sun,16)
for i in range(8):
 a=i*pi/4;box(.339*cos(a),.339*sin(a),.088,.22,.095,.056,brass,a)
 rod(.247*cos(a),.247*sin(a),.133,.022,.042,sun,8)
save('seal','Eight rays. Rotate parent to set against an inscription or chest.','05 12 13')
json.dump(allinfo,open('data/props.json','w'),indent=2)
