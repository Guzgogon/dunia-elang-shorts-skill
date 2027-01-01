import fs from 'node:fs';
import {inflateRawSync,deflateSync} from 'node:zlib';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.core.min.js';

const zip=fs.existsSync('scripts/raka-3d.zip')?fs.readFileSync('scripts/raka-3d.zip'):Buffer.from(await (await fetch('https://drive.usercontent.google.com/download?id=1l20A_ZaBtrPVYEOCLIpVABVIHBWcO4G-&export=download')).arrayBuffer());
function source(path){
 let p=zip.readUInt32LE(zip.lastIndexOf(Buffer.from('PK\x05\x06'))+16);
 while(zip.readUInt32LE(p)===0x02014b50){
  const n=zip.readUInt16LE(p+28),a=zip.readUInt32LE(p+42),b=a+30+zip.readUInt16LE(a+26)+zip.readUInt16LE(a+28);
  if(zip.toString('utf8',p+46,p+46+n)===`raka-3d/${path}`){const raw=zip.subarray(b,b+zip.readUInt32LE(p+20));return zip.readUInt16LE(p+10)===0?raw:inflateRawSync(raw)}
  p+=46+n+zip.readUInt16LE(p+30)+zip.readUInt16LE(p+32);
 }throw Error(path);
}
const raw=source('assets/Raka.glb'),end=20+raw.readUInt32LE(12),src=JSON.parse(raw.toString('utf8',20,end)),bin=raw.subarray(end+8);
function view(i){const v=src.bufferViews[i];return bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)}

const profiles=[
 ['Raka',0x126057,0xffebc9,0x884130,0xffdfbf,0x24242d],
 ['Dimas',0xf27623,0xe75822,0x211c2a,0xad623e,0x24304a],
 ['Bayu',0x376389,0x4b80ad,0xe8b454,0xe1a374,0x594637],
 ['Nara',0xb82441,0x961e3d,0x211d30,0xffcca9,0x292538],
 ['Sari',0x9862cd,0xb892e3,0x55302a,0xbb744c,0x352354],
 ['Mira',0xffbf14,0xffd349,0x1849a7,0xf3b586,0x172747]
];
const word=(x,be=false)=>{const b=Buffer.alloc(4);b[be?'writeUInt32BE':'writeUInt32LE'](x>>>0);return b};
function chunk(name,data){let b=Buffer.concat([Buffer.from(name),data]),c=-1;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return Buffer.concat([word(data.length,true),b,word(~c,true)])}

/* Face atlas: 1024 x 512 cylindrical map, front centre at u=.5, v=.5. */
function faceTexture(i,skin){
 const W=1024,H=512,p=Buffer.alloc((W*3+1)*H),S=[(skin>>16)&255,(skin>>8)&255,skin&255];
 const iris=[[38,78,140],[92,58,40],[104,131,144],[83,52,43],[104,90,48],[62,44,37]][i];
 const brow=[[58,36,25],[30,22,24],[125,92,52],[36,27,38],[79,46,29],[50,35,44]][i];
 const eyeRx=[20,20,18,24,20,23][i],eyeRy=[21,24,17,27,21,26][i];
 const eyeCx=[58,61,57,60,58,60][i],eyeCy=[0,1,3,2,2,1][i];
 const browY=[52,54,50,52,54,52][i],browT=[11,10,11,7,8,10][i],browTilt=[-3,2,0,-2,1,-1][i];
 const mouthY=[-72,-71,-73,-70,-72,-69][i];
 const mouthW=[21,27,19,17,26,28][i],lipColor=[null,null,null,[169,71,87],[155,74,72],[151,62,74]][i];
 for(let row=0;row<H;row++){
  const y=(.5-(row+.5)/H)*344;
  for(let col=0;col<W;col++){
   const theta=((col+.5)/W-.5)*Math.PI*2,x=Math.sin(theta)*164,z=Math.cos(theta)*164;
   let c=S;
   if(z>20&&Math.abs(x)<150){
    const ax=Math.abs(x);
    const ellipse=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
    // brows
    const browMid=browY+browTilt*(ax-eyeCx)/40;
    if(ax>14&&ax<92&&Math.abs(y-browMid)<browT*(1-.25*Math.abs(ax-55)/45))c=brow;
    // eyes
    for(const s of [-1,1]){
     const ex=s*eyeCx;
     if(ellipse(ex,eyeCy,eyeRx,eyeRy)){
      c=[250,248,246];
      if(ellipse(ex+s*1.5,eyeCy+1,eyeRx*.62,eyeRy*.78))c=iris;
      if(ellipse(ex+s*1.5,eyeCy,eyeRx*.32,eyeRy*.5))c=[18,16,22];
      if(ellipse(ex-4,eyeCy-eyeRy*.38,eyeRx*.2,eyeRy*.22))c=[255,255,255];
      if(i===3&&y>eyeCy+eyeRy*.72)c=[48,30,40];
     }
     if(i===3&&Math.abs(y-(eyeCy+eyeRy*.92))<2.3&&Math.abs(x-ex)<eyeRx*1.08&&x*ex>0)c=[40,26,36];
    }
    // glasses for Bayu
    if(i===2){
     for(const s of [-1,1]){
      const ex=s*eyeCx;
      if(Math.abs(Math.hypot((x-ex)/30,(y-eyeCy)/26)-1)<.075)c=[40,44,52];
      if(Math.abs(y-eyeCy)<1.4&&Math.abs(x)<12)c=[40,44,52];
     }
    }
    // nose
    if(Math.abs(x)<5&&y>-45&&y<-34&&(y+45)<(5-Math.abs(x))*.5)c=[Math.max(0,S[0]-22),Math.max(0,S[1]-22),Math.max(0,S[2]-20)];
    // blush / freckles
    if((i===3||i===4)&&ellipse(72,-38,22,12))c=c.map((v,k)=>v+( [255,170,160][k]-v)*.28);
    if((i===1||i===5)&&ellipse(58,-36,26,10)&&(Math.round(x*1.7)+Math.round(y*1.7))%3===0)c=[Math.max(0,S[0]-45),Math.max(0,S[1]-38),Math.max(0,S[2]-32)];
    if(i===4&&Math.hypot(x+30,y+52)<3)c=[70,38,28];
    // mouth
    if(i>=3&&Math.abs(x)<mouthW&&Math.abs(y-mouthY)<[0,0,0,8,7,9][i])c=lipColor;
    if(Math.abs(x)<mouthW&&Math.abs(y-(mouthY+(i===1?3*Math.cos(x/mouthW*1.57):i===4?2*Math.cos(x/mouthW*1.57):0)))<2.6)c=i>=3?[112,50,60]:[52,30,30];
    if(i===5&&Math.abs(x)<mouthW*.8&&Math.abs(y-mouthY+1)<4)c=[250,244,238];
   }
   p.writeUIntBE((Math.min(255,Math.max(0,Math.round(c[0])))<<16)|(Math.min(255,Math.max(0,Math.round(c[1])))<<8)|Math.min(255,Math.max(0,Math.round(c[2]))),row*(3*W+1)+1+col*3,3);
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(W,true),word(H,true),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(p)),chunk('IEND',Buffer.alloc(0))]);
}

const V=T.Vector3,M=T.Matrix4;
const reports=[];
function build([name,coat,sleeve,hair,skin,pants],i){
 const d={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],bufferViews:[],accessors:[],textures:[{source:0}],skins:[]};
 const data=[];let size=0;
 function put(x){const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength),pad=Buffer.alloc(-b.length&3);data.push(b,pad);const k=d.bufferViews.push({buffer:0,byteOffset:size,byteLength:b.length})-1;size+=b.length+pad.length;return k}
 function acc(x,n,bounds={}){return d.accessors.push({bufferView:put(x),componentType:x instanceof Float32Array?5126:5123,count:x.length/n,type:({1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'})[n],...bounds})-1}
 d.images=[{bufferView:put(faceTexture(i,skin)),mimeType:'image/png'}];
 const mats=new Map(),parts=new Map(),joints=[],bones={},world=[],parents=[];
 function bone(label,parent,x,y,z,angle=0){
  const j=d.nodes.length,rot=new T.Quaternion().setFromAxisAngle(new V(0,0,1),angle);
  const m=new M().makeRotationFromQuaternion(rot).setPosition(x,y,z);
  bones[label]=j;joints.push(j);parents[j]=bones[parent];world.push(parent?world[bones[parent]].clone().multiply(m):m);
  d.nodes.push({name:label,translation:[x,y,z],rotation:rot.toArray(),children:[]});
  if(parent)d.nodes[bones[parent]].children.push(j);
 }
 bone('root',null,0,0,0);bone('hips','root',0,.90,0);bone('spine','hips',0,.10,0);bone('chest','spine',0,.16,0);bone('neck','chest',0,.22,0);bone('head','neck',0,.05,0);
 const sides=[['.L',-1],['.R',1]];
 for(const [s,k] of sides){
  bone('shoulder'+s,'chest',.09*k,.19,0);
  bone('upper_arm'+s,'shoulder'+s,.135*k,0,0,k*.35);
  bone('forearm'+s,'upper_arm'+s,0,-.29,0);
  bone('hand'+s,'forearm'+s,0,-.25,0);
  bone('thigh'+s,'hips',.105*k,0,0);
  bone('shin'+s,'thigh'+s,0,-.40,0);
  bone('foot'+s,'shin'+s,0,-.40,0);
 }
 assert.equal(joints.length,20);
 const bounds=new T.Box3(),samples=[];
 function part(label,joint,g,color,skipShift){
  const j=bones[joint];
  g.applyMatrix4(world[j]);g.computeBoundingBox();bounds.union(g.boundingBox);
  const {position:p,normal,uv}=g.attributes,N=p.count,js=new Uint16Array(N*4),ws=new Float32Array(N*4);
  for(let a=0;a<N;a++){js[4*a]=j;ws[4*a]=1}
  if(!mats.has(color))mats.set(color,d.materials.push({doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.65,...(color==='face'?{baseColorTexture:{index:0}}:{baseColorFactor:[...new T.Color(color).toArray(),1]})}})-1);
  const attributes={POSITION:acc(p.array,3,{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}),NORMAL:acc(normal.array,3),JOINTS_0:acc(js,4),WEIGHTS_0:acc(ws,4)};
  if(color==='face')attributes.TEXCOORD_0=acc(uv.array,2);
  const prim={attributes,material:mats.get(color)};if(g.index)prim.indices=acc(new Uint16Array(g.index.array),1);
  if(!parts.has(label)){const mesh=d.meshes.push({name:label,primitives:[]})-1;parts.set(label,mesh);d.scenes[0].nodes.push(d.nodes.push({name:'mesh_'+label,mesh,skin:0})-1)}
  d.meshes[parts.get(label)].primitives.push(prim);samples.push({j,p,label});
 }
 function block(l,j,c,x,y,z,w,h,b,r=.02,a=0){
  const g=new T.BoxGeometry(w,h,b,8,8,8),p=g.attributes.position,n=g.attributes.normal;
  r=Math.min(r,w*.49,h*.49,b*.49);const v=new V(w/2-r,h/2-r,b/2-r),lo=v.clone().negate();
  for(let k=0;k<p.count;k++){let q=new V().fromBufferAttribute(p,k),f=q.clone().clamp(lo,v),u=q.clone().sub(f).normalize();f.addScaledVector(u,r);p.setXYZ(k,...f.toArray());n.setXYZ(k,...u.toArray())}
  part(l,j,g.rotateZ(a).translate(x,y,z),c);
 }
 function oval(l,j,c,x,y,z,w,h,b){part(l,j,new T.SphereGeometry(1,24,16).scale(w,h,b).translate(x,y,z),c)}
 // Head and Raka's sculpted forelocks reused from the supplied GLB.
 const read=k=>{const a=src.accessors[k],b=view(a.bufferView),A=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
 let headFound=false;
 for(const node of src.nodes){
  if(node.mesh==null||!(node.name==='Head'||node.name.startsWith('Head ')))continue;
  const q=src.meshes[node.mesh].primitives[0],isFace=q.attributes.TEXCOORD_0!=null;
  if(!isFace&&i)continue;
  const g=new T.BufferGeometry();
  for(const [key,idx] of Object.entries(q.attributes))g.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'})[key],new T.BufferAttribute(read(idx),key==='TEXCOORD_0'?2:3));
  g.setIndex(new T.BufferAttribute(read(q.indices),1));
  g.applyMatrix4(new M().compose(new V(...node.translation),new T.Quaternion(...node.rotation),new V(...node.scale))).rotateY(Math.PI).translate(0,.13,0);
  part(isFace?'head':'hair','head',g,isFace?'face':src.materials[q.material].name,true);
  if(isFace)headFound=true;
 }
 assert(headFound,name+' head mesh missing');
 const H=.13;
 const lock=(...a)=>oval('hair','head',hair,...a);
 if(i===1){lock(0,H+.11,0,.34,.13,.33);for(let t=0;t<16;t++)lock(.145*Math.cos(t*2.4),H+.125+.03*Math.sin(t*3.1),.12*Math.sin(t*2.4),.082,.085,.082)}
 if(i===2){block('hair','head',hair,0,H+.16,0,.365,.072,.35,.03);block('hair','head',hair,0,H+.105,.02,.35,.09,.33,.03);for(const k of [-1,1])block('hair','head',hair,k*.176,H+.06,.02,.05,.15,.20,.02)}
 if(i===3){lock(0,H+.09,.03,.345,.17,.33);for(const k of [-1,1])block('hair','head',hair,k*.166,H-.005,.02,.075,.22,.19,.03);block('hair','head',hair,0,H+.135,-.145,.31,.075,.075,.025);for(const k of [-1,1])block('hair','head',hair,k*.115,H+.08,-.15,.105,.13,.06,.02)}
 if(i===4){lock(0,H+.09,0,.325,.15,.315);lock(0,H+.105,.125,.085,.085,.085);for(const k of [-1,1])lock(k*.16,H+.02,.02,.045,.10,.06)}
 if(i===5){lock(0,H+.095,0,.34,.155,.325);lock(0,H+.13,.225,.09,.10,.09);lock(0,H-.02,.265,.085,.15,.075);lock(0,H-.17,.28,.07,.14,.06);lock(0,H-.29,.28,.05,.10,.045)}
 const white=0xfff5dd,gold=0xffbc49,black=0x191c28;
 const shirt=(c,...a)=>block('torso','chest',c,...a);
 shirt(coat,0,-.02,0,.46,.48,.255,.046);
 block('torso','chest',skin,0,.275,0,.15,.12,.155,.02);
 shirt(i===1?0x963821:white,0,-.02,-.128,.014,.44,.012);
 for(const [s,k] of sides){
  shirt(i===0?gold:white,k*.145,-.14,-.129,.019,.115,.014,.006,k*.42);
  if(i===0){oval('torso','chest',black,k*.145,.165,-.145,.072,.075,.04);oval('torso','chest',0xc8cbd4,k*.145,.165,-.184,.052,.054,.012)}
  if(i===1){shirt(white,k*.052,.115,-.14,.013,.18,.013);oval('torso','chest',coat,0,.195,.118,.223,.12,.113)}
  if(i===2)shirt(0x5587ab,k*.127,.06,-.133,.123,.114,.014);
  if(i===3||i===4)shirt(white,k*.062,.12,-.14,.08,.2,.016,.012,-k*.51);
  if(i===5)shirt(black,k*.134,.08,-.13,.165,.038,.018,.008,k*.2);
  const limb=(l,...a)=>block(l+s,l+s,...a);
  limb('upper_arm',sleeve,0,-.145,0,.176,.27,.158,.044);
  limb('forearm',sleeve,0,-.12,0,.164,.23,.146,.034);
  limb('forearm',coat,0,-.22,0,.167,.05,.153,.018);
  limb('hand',skin,0,-.07,0,.158,.14,.145,.029);
  limb('thigh',pants,0,-.20,0,.213,.40,.161,.039);
  limb('shin',pants,0,-.20,0,.202,.40,.153,.032);
  block('shoe'+s,'foot'+s,white,0,-.04,-.032,.221,.12,.272,.032);
  block('shoe'+s,'foot'+s,black,0,-.085,-.032,.221,.03,.272,.012);
  oval('upper_arm'+s,'upper_arm'+s,sleeve,0,-.29,0,.075,.075,.075);
  oval('thigh'+s,'thigh'+s,pants,0,-.40,0,.077,.077,.077);
  if(!i)for(const y of [-.105,-.14])limb('upper_arm',y===-.105?coat:gold,0,y,0,.179,.019,.162,.006);
 }
 if(!i){shirt(black,0,.185,-.166,.29,.034,.037);oval('torso','chest',gold,-.126,.02,-.136,.05,.05,.01);shirt(gold,0,-.25,0,.461,.022,.256)}
 if(i===4)for(let t=0;t<4;t++)oval('torso','chest',gold,0,.04-t*.075,-.14,.015,.015,.009);
 const scale=1.7/bounds.max.y;
 for(const node of d.nodes)if(node.translation)node.translation=node.translation.map(v=>v*scale);
 for(const m of world)m.setPosition(new V().setFromMatrixPosition(m).multiplyScalar(scale));
 for(const a of d.accessors)if(a.min){const b=data[a.bufferView*2];for(let k=0;k<b.length;k+=4)b.writeFloatLE(b.readFloatLE(k)*scale,k);for(const key of ['min','max'])a[key]=a[key].map(v=>Math.fround(v*scale))}
 const inv=world.map(m=>m.clone().invert());d.skins=[{name:'Armature',skeleton:0,joints,inverseBindMatrices:acc(new Float32Array(inv.flatMap(m=>m.elements)),16)}];
 const bend=[];
 for(const [s] of sides)for(const l of ['forearm','shin']){
  const j=bones[l+s],pivot=new V().setFromMatrixPosition(world[j]);let worst=0,nan=0,checked=0;
  for(const angle of [0,60,90,125,145]){
   const delta=world[j].clone().multiply(new M().makeRotationX((l==='shin'?-1:1)*angle*Math.PI/180)).multiply(inv[j]);
   for(const sample of samples.filter(o=>o.j===j||parents[o.j]===j)){
    const p=sample.p;for(let n=0;n<p.count;n++){
     const v=new V().fromBufferAttribute(p,n),q=v.clone().applyMatrix4(delta);
     if(!Number.isFinite(q.x+q.y+q.z))nan++;
     worst=Math.max(worst,Math.abs(v.distanceTo(pivot)-q.distanceTo(pivot)));checked++;
    }
   }
  }
  bend.push(`${l} ${s} 145°: ${checked} vertex, regangan ${worst.toExponential(1)}, NaN ${nan}`);
  assert(worst<1e-4&&nan===0,`${name} ${l+s} bend fail`);
 }
 d.buffers=[{byteLength:size}];
 for(const node of d.nodes)if(node.children?.length===0)delete node.children;
 const json=Buffer.from(JSON.stringify(d)),len=json.length+(-json.length&3);
 const out=Buffer.concat([Buffer.from('glTF'),word(2),word(28+len+size),word(len),Buffer.from('JSON'),json,Buffer.alloc(len-json.length,32),word(size),word(0x004e4942),...data]);
 const dir=`dist/assets/${name}`;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(`${dir}/${name}.glb`,out);
 const pj=JSON.parse(out.toString('utf8',20,20+out.readUInt32LE(12)));
 const reqBones='root hips spine chest neck head shoulder.L shoulder.R upper_arm.L upper_arm.R forearm.L forearm.R hand.L hand.R thigh.L thigh.R shin.L shin.R foot.L foot.R'.split(' ');
 const gotBones=pj.nodes.map(n=>n.name);
 for(const b of reqBones)assert(gotBones.includes(b),`${name} missing bone ${b}`);
 const reqMeshes='head hair torso upper_arm.L upper_arm.R forearm.L forearm.R hand.L hand.R thigh.L thigh.R shin.L shin.R shoe.L shoe.R'.split(' ');
 const gotMeshes=pj.meshes.map(m=>m.name);
 for(const m of reqMeshes)assert(gotMeshes.includes(m),`${name} missing mesh ${m}`);
 assert.equal(pj.skins.length,1);assert.equal(pj.skins[0].joints.length,20);assert.equal(pj.accessors[pj.skins[0].inverseBindMatrices].count,20);
 assert.equal(pj.images.length,1);assert(pj.images[0].bufferView!=null&&pj.images[0].mimeType==='image/png');assert.equal(pj.textures.length,1);
 let lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9],verts=0,tris=0;
 for(const m of pj.meshes)for(const p of m.primitives){
  for(const k of ['POSITION','NORMAL','JOINTS_0','WEIGHTS_0'])assert(p.attributes[k]!=null,`${name} ${m.name} missing ${k}`);
  const pa=pj.accessors[p.attributes.POSITION];verts+=pa.count;tris+=pj.accessors[p.indices].count/3;
  for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],pa.min[k]);hi[k]=Math.max(hi[k],pa.max[k])}
 }
 assert(lo[1]>-0.002&&lo[1]<0.002,`${name} feet not on ground ${lo[1]}`);
 assert(hi[1]>1.64&&hi[1]<1.76,`${name} height ${hi[1]}`);
 assert(Math.abs((lo[0]+hi[0])/2)<0.02,`${name} origin x ${lo[0]} ${hi[0]}`);
 assert(lo[2]<-0.1,'facing wrong way: toes must be on -Z');
 reports.push(`${name}\n  tinggi ${(hi[1]-lo[1]).toFixed(3)} m, origin y ${lo[1].toFixed(4)}, rentang x ${lo[0].toFixed(3)}..${hi[0].toFixed(3)}, ujung depan z ${lo[2].toFixed(3)}\n  tulang ${reqBones.length}/20, mesh ${reqMeshes.length}/15, vertex ${verts}, segitiga ${Math.round(tris)}\n  tekstur 1 PNG tertanam, material ${pj.materials.length}\n  ${bend.join('\n  ')}`);
 console.log(name,'OK',hi[1].toFixed(3));
}
profiles.forEach(build);
fs.mkdirSync('dist/assets',{recursive:true});
fs.writeFileSync('dist/LAPORAN-UJI.txt','LAPORAN UJI — ENAM KARAKTER 3D\n\n'+reports.join('\n\n')+'\n');
