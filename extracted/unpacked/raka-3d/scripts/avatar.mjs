import * as T from '../vendor/three.mjs'
const {PI,sin,cos,sqrt,abs}=Math
export const scene=new T.Group()

const head=new T.Group(),body=new T.Group()
scene.add(head,body)
head.name='Head';body.name='Body';scene.name='Raka'
head.rotation.set(-.018,.061,.024,'YXZ')
body.rotation.set(.018,.087,.016,'YXZ')
function mesh(g,mat,parent,x=0,y=0,z=0){
 let o=new T.Mesh(g);o.position.set(x,y,z);o.userData.paint=mat;parent.add(o);return o
}
function box(group,x,y,z,w,h,d,r,color){
 let g=new T.BoxGeometry(w,h,d,14,14,14),v=g.attributes.position,n=g.attributes.normal
 let X=w/2-r,Y=h/2-r,Z=d/2-r
 for(let i=0;i<v.count;i++){
  let p=new T.Vector3().fromBufferAttribute(v,i)
  let q=new T.Vector3(),s=new T.Vector3()
  for(let [k,L,F] of [['x',w,X],['y',h,Y],['z',d,Z]]){
   let u=p[k]*2/L;q[k]=F*Math.max(-1,Math.min(1,u*4));s[k]=Math.sign(u)*Math.max(0,(abs(u)-.25)/.75)
  }
  s.normalize();q.addScaledVector(s,r);v.setXYZ(i,q.x,q.y,q.z);n.setXYZ(i,s.x,s.y,s.z)
 }
 return mesh(g,color,group,x,y,z)
}
function cylinder(group,x,y,z,r,d,c){
 let g=new T.CylinderGeometry(r,r,d,64);g.rotateX(PI/2);return mesh(g,c,group,x,y,z)
}
function stroke(group,pts,w,c){
 let path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 return mesh(new T.TubeGeometry(path,32,w,12,false),c,group)
}
const vertices=[],normals=[],idx=[]
let rings=[]
for(let i=0;i<=32;i++){let a=PI*.5*(i/32-1);rings.push([69+95*cos(a),-72+95*sin(a),a])}
for(let i=0;i<=28;i++){let a=PI*.5*i/28;rings.push([82+82*cos(a),78+82*sin(a),a])}
for(let [j,[r,y,a]] of rings.entries())for(let i=0;i<192;i++){
 let t=2*PI*i/192;vertices.push(r*sin(t),y,r*cos(t));normals.push(cos(a)*sin(t),sin(a),cos(a)*cos(t))
 if(j){let k=(j-1)*192+i,l=(j-1)*192+(i+1)%192;idx.push(k,l,k+192,k+192,l,l+192)}
}
function geom(v,n,id){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 if(id)g.setIndex(id)
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals()
 return g
}
mesh(geom(vertices,normals,idx),'skin',head)
// Sculpted chestnut crop with a diagonal caramel forelock.
const bark=0x36212a,coffee=0x4c2824,copper=0x884130,red=0x743328,amber=0xe48641
function mass(x,y,z,w,h,d,c){let g=new T.SphereGeometry(1,64,40);g.scale(w,h,d);mesh(g,c,head,x,y,z)}
mass(0,137,-50,228,179,174,coffee)
mass(0,181,8,219,145,159,red)
mass(0,160,60,183,89,119,bark)
for(let s of [-1,1]){
 mass(s*165,38,-26,57,118,146,bark)
 mass(s*170,88,30,52,104,103,coffee)
 mass(s*140,89,-127,62,141,103,coffee)
}
// Paired cubic outlines define each swept strand in the front reference plane.
function wave(c,...p){
 const A=new T.CatmullRomCurve3(p.map(([x,y,u,v,z,r])=>new T.Vector3(x,y,z)),false,'catmullrom',.43)
 const B=new T.CatmullRomCurve3(p.map(([x,y,u,v,z,r])=>new T.Vector3(u,v,z)),false,'catmullrom',.43)
 const H=new T.CatmullRomCurve3(p.map(([x,y,u,v,z,r],i)=>new T.Vector3(i,r,0)),false,'catmullrom',.42)
 let V=[],I=[],M=36,N=32
 for(let i=0;i<=M;i++){
  let t=i/M,a=A.getPoint(t),b=B.getPoint(t),h=H.getPoint(t).y
  for(let j=0;j<N;j++){
   let theta=j*2*PI/N,s=.5+.5*cos(theta),m=sin(theta),ridge=1+.042*cos(theta*6+t*2)+.015*sin(theta*10+2*t)
   V.push(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s,a.z+h*m*ridge)
   if(i>0){let k=(i-1)*N+j,l=(i-1)*N+(j+1)%N;I.push(k,l,k+N,k+N,l,l+N)}
  }
 }
 mesh(geom(V,null,I),c,head)
}
for(let s of [-1,1]){
 wave(coffee,[s*132,207,s*87,103,42,14],[s*213,156,s*146,85,59,59],[s*229,66,s*157,21,63,45],[s*199,-30,s*199,-30,43,1])
 wave(red,[s*92,236,s*68,176,50,32],[s*188,218,s*133,122,80,72],[s*231,151,s*172,86,97,49],[s*248,109,s*209,85,82,26],[s*266,102,s*266,102,60,1])
 wave(coffee,[s*142,165,s*133,140,86,27],[s*193,112,s*143,81,104,40],[s*192,30,s*155,35,103,25],[s*172,-5,s*172,-5,93,1])
}
wave(red,[-201,149,-143,106,49,20],[-189,262,-115,163,82,75],[-107,335,-42,229,68,84],[-32,351,4,278,54,48],[26,372,26,372,32,1])
wave(copper,[-172,204,-92,143,107,23],[-73,326,-8,182,112,84],[57,347,78,249,93,68],[153,371,153,371,23,1])
wave(red,[-27,295,-49,167,53,35],[111,310,73,155,67,81],[202,250,166,136,70,64],[242,211,219,156,59,43],[263,208,263,208,40,1])
wave(coffee,[-144,135,-116,212,114,11],[-63,74,14,182,145,50],[69,62,116,177,146,55],[164,92,176,143,118,34],[215,65,215,65,96,1])
wave(copper,[-107,265,-108,157,124,44],[39,320,-5,166,138,78],[164,292,101,156,139,73],[228,239,194,175,98,48],[290,211,290,211,86,1])
wave(red,[-162,207,-128,157,116,18],[-107,274,-46,118,155,62],[35,259,40,96,163,69],[178,192,127,86,144,61],[236,150,210,103,118,42],[278,162,278,162,95,1])
wave(copper,[-90,189,-129,122,152,17],[-10,174,-85,94,179,36],[71,145,-10,76,196,44],[135,128,85,87,181,34],[182,142,182,142,143,1])
wave(amber,[-122,228,-120,228,212,0],[-63,222,-76,201,223,13],[16,194,-3,165,235,15],[100,158,84,139,224,12],[173,148,173,148,197,1])
wave(0x96503a,[-146,261,-176,184,110,31],[-194,205,-148,121,143,55],[-192,121,-112,93,145,46],[-166,57,-118,59,133,28],[-141,24,-141,24,122,0])
wave(red,[-36,256,-116,239,127,27],[-16,205,-129,180,168,51],[-39,141,-117,115,186,43],[-36,97,-76,92,177,28],[-16,74,-16,74,168,0])
const pine=0x126057,deep=0x103c3d,cream=0xffebc9, gold=0xf7b54b, denim=0x24242d
box(body,0,-422,0,443,493,233,29,deep)
box(body,0,-184,0,360,51,243,19,cream)
box(body,0,-647,0,440,64,241,21,deep)
box(body,0,-649,0,443,11,244,5,gold)
for(let s of [-1,1]){
 box(body,s*110,-395,0,222,470,256,21,pine)
 box(body,s*164,-161,7,108,89,247,19,deep)
 box(body,s*165,-138,9,110,12,250,5,gold)
 let arm=new T.Group();body.add(arm);arm.name=s<0?'Right arm':'Left arm';arm.position.set(s*337,-193,0);arm.rotation.z=s*.078
 box(arm,0,-126,0,209,263,228,27,cream)
 box(arm,0,-292,0,205,92,224,22,cream)
 box(arm,0,-431,0,197,146,208,26,0xf5d8b5)
 box(arm,0,-345,0,208,64,226,16,deep)
 box(arm,0,-344,0,210,13,228,5,gold)
 for(let i=0;i<2;i++)box(arm,0,-74-i*33,0,211,19,230,8,i?gold:pine)
 stroke(arm,[[-62,-206,114],[-21,-218,114],[20,-214,114]],2.4,0xe2cba8)
 let x=s*167
 cylinder(body,x,-237,140,69,40,0x20212b)
 cylinder(body,x,-237,162,54,10,0xc2c3cc)
 cylinder(body,x,-237,168,50,3,0xe0dfe8)
 let pocket=box(body,s*153,-537,129,25,121,9,4,deep);pocket.rotation.z=-s*.5
 let welt=box(body,s*145,-534,134,6,119,5,2,0x359988);welt.rotation.z=-s*.5
 const leg=new T.Group();body.add(leg);leg.name=s<0?'Right leg':'Left leg';leg.position.set(s*111,-674,0)
 box(leg,0,-106,0,221,216,236,21,denim)
 box(leg,0,-42,3,216,77,238,15,0x39353b)
 stroke(leg,[[-s*81,-19,125],[-s*19,-44,125],[s*11,-44,125],[s*86,-17,125]],4,0x939098)
 box(leg,0,-300,0,219,176,231,20,0x292932)
 box(leg,0,-249,1,219,67,233,15,0x373640)
 stroke(leg,[[-s*86,-227,121],[s*2,-250,121],[s*74,-230,121]],4,0x8f8d95)
 for(const y of [-176,-354]){
  stroke(leg,[[-s*86,y,117],[-s*31,y-12,119],[s*16,y+4,118]],3,0x3d3c45)
  stroke(leg,[[s*11,y-9,118],[s*48,y-12,118],[s*84,y-2,117]],2,0x444451)
 }
 box(leg,0,-433,16,220,110,276,22,0xfffbf4)
 box(leg,0,-493,16,221,30,280,10,0x191b23)
}
stroke(body,[[-147,-207,162],[-117,-208,193],[-57,-214,218],[0,-217,223],[57,-214,218],[117,-208,193],[147,-207,162]],17,0x181a21)
box(body,0,-420,127,31,484,12,5,deep)
box(body,0,-426,134,6,468,5,2,0xcba96f)
box(body,0,-311,144,18,44,12,5,gold)
box(body,0,-319,151,8,12,4,1,deep)
// A sunrise patch on the wearer's left.
cylinder(body,119,-389,129,56,7,deep)
cylinder(body,119,-389,134,50,5,cream)
cylinder(body,119,-389,138,42,4,pine)
cylinder(body,119,-380,142,22,4,gold)
for(let [y,w] of [[-392,81],[-401,61],[-410,44]])box(body,119,y,146,w,5,4,1,cream)
scene.updateMatrixWorld(true)
export const inv=head.matrixWorld.clone().invert().elements
