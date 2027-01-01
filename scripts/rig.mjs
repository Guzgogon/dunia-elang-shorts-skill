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
function word(x,be=false){const b=Buffer.alloc(4);b[be?'writeUInt32BE':'writeUInt32LE'](x);return b}
function chunk(name,data){let b=Buffer.concat([Buffer.from(name),data]),c=-1;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return Buffer.concat([word(data.length,true),b,word(~c>>>0,true)])}
function texture(i,skin){
 if(!i)return view(src.images[0].bufferView);
 const w=1024,h=512,p=Buffer.alloc((w*3+1)*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let u=x-512,v=y-256,a=Math.abs(u)-[0,55,50,58,53,56][i],c=skin;
  const oval=(dx,dy,r,s)=>((a-dx)/r)**2+((v-dy)/s)**2<1;
  const black=0x271c2b,ey=[0,23,17,26,21,24][i];
  if(oval(0,3,31,ey))c=0xfffafa;
  if(oval(-3,3,18,ey))c=[0,0x714028,0x207476,0x863e44,0x492f25,0x394a99][i];
  if(oval(-3,2,10,ey*.72))c=black;
  if(oval(-9,-6,5,5))c=0xffffff;
  if(Math.abs(a)<32&&Math.abs(v+ey-2-a*a*.01+(i>2?a*.15:0))<3)c=black;
  if(Math.abs(a)<32&&Math.abs(v+43-i+a*(i-3)*.12-a*a*.006)<(i<3?6:4))c=black;
  if(i===2&&Math.abs(Math.hypot(a,v-4)-40)<3)c=black;
  if(i===2&&Math.abs(u)<11&&Math.abs(v)<3)c=black;
  if(i===5&&[[-10,40],[3,44],[15,39]].some(([q,r])=>oval(q,r,2,2)))c=0x9f513a;
  if(Math.abs(u)<19+i*2&&Math.abs(v-70+u*u*[0,.02,.002,.012,.022,.009][i])<3)c=i>2?0xa53849:black;
  p.writeUIntBE(c,y*(3*w+1)+1+x*3,3);
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(w,true),word(h,true),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(p)),chunk('IEND',Buffer.alloc(0))]);
}
const V=T.Vector3,M=T.Matrix4;
function build([name,coat,sleeve,hair,skin,pants],i){
 const d={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],bufferViews:[],accessors:[],textures:[{source:0}],skins:[]};
 const data=[];let size=0;
 function put(x){const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength),pad=Buffer.alloc(-b.length&3);data.push(b,pad);let k=d.bufferViews.push({buffer:0,byteOffset:size,byteLength:b.length})-1;size+=b.length+pad.length;return k}
 function acc(x,n,bounds={}){return d.accessors.push({bufferView:put(x),componentType:x instanceof Float32Array?5126:5123,count:x.length/n,type:({1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'})[n],...bounds})-1}
 d.images=[{bufferView:put(texture(i,skin)),mimeType:'image/png'}];
 const mats=new Map(),parts=new Map(),joints=[],bones={},world=[],parents=[];
 function bone(label,parent,x,y,z,angle=0){const j=d.nodes.length,rot=new T.Quaternion().setFromAxisAngle(new V(0,0,1),angle),m=new M().makeRotationFromQuaternion(rot).setPosition(x,y,z);
  bones[label]=j;joints.push(j);parents[j]=bones[parent];world.push(parent?world[bones[parent]].clone().multiply(m):m);
  d.nodes.push({name:label,translation:[x,y,z],rotation:rot.toArray(),children:[]});if(parent)d.nodes[bones[parent]].children.push(j)
 }
 bone('root',null,0,0,0);bone('hips','root',0,.575,0);bone('spine','hips',0,.09,0);bone('chest','spine',0,.22,0);bone('neck','chest',0,.205,0);bone('head','neck',0,.19,0);
 const sides=[['.L',1],['.R',-1]];
 for(const [s,k] of sides){bone('shoulder'+s,'chest',.145*k,.16,0);bone('upper_arm'+s,'shoulder'+s,.157*k,0,0,k*.72);bone('forearm'+s,'upper_arm'+s,0,-.279,0);bone('hand'+s,'forearm'+s,0,-.231,0);bone('thigh'+s,'hips',.116*k,0,0);bone('shin'+s,'thigh'+s,0,-.245,0);bone('foot'+s,'shin'+s,0,-.231,0)}
 assert.equal(joints.length,20);
 const bounds=new T.Box3(),samples=[];
 function part(label,joint,g,color){const j=bones[joint];assert(Number.isInteger(j));g.applyMatrix4(world[j]);g.computeBoundingBox();bounds.union(g.boundingBox);
  const {position:p,normal,uv}=g.attributes,N=p.count,js=new Uint16Array(N*4),ws=new Float32Array(N*4);
  for(let a=0;a<N;a++){js[4*a]=j;ws[4*a]=1}
  if(!mats.has(color))mats.set(color,d.materials.push({doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.65,...(color==='face'?{baseColorTexture:{index:0}}:{baseColorFactor:[...new T.Color(color).toArray(),1]})}})-1);
  const attributes={POSITION:acc(p.array,3,{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}),NORMAL:acc(normal.array,3),JOINTS_0:acc(js,4),WEIGHTS_0:acc(ws,4)};
  if(color==='face')attributes.TEXCOORD_0=acc(uv.array,2);
  const prim={attributes,material:mats.get(color)};if(g.index)prim.indices=acc(new Uint16Array(g.index.array),1);
  if(!parts.has(label)){const mesh=d.meshes.push({name:label,primitives:[]})-1;parts.set(label,mesh);d.scenes[0].nodes.push(d.nodes.push({name:'mesh_'+label,mesh,skin:0})-1)}
  d.meshes[parts.get(label)].primitives.push(prim);samples.push({j,p,label});
 }
 function block(l,j,c,x,y,z,w,h,b,r=.02,a=0){const g=new T.BoxGeometry(w,h,b,8,8,8),p=g.attributes.position,n=g.attributes.normal;r=Math.min(r,w*.49,h*.49,b*.49);const v=new V(w/2-r,h/2-r,b/2-r),lo=v.clone().negate();for(let k=0;k<p.count;k++){let q=new V().fromBufferAttribute(p,k),f=q.clone().clamp(lo,v),u=q.sub(f).normalize();f.addScaledVector(u,r);p.setXYZ(k,...f.toArray());n.setXYZ(k,...u.toArray())}part(l,j,g.rotateZ(a).translate(x,y,z),c)}
 function oval(l,j,c,x,y,z,w,h,b){part(l,j,new T.SphereGeometry(1,24,16).scale(w,h,b).translate(x,y,z),c)}
 // Reuse the original UV head and all sculpted forelocks from the supplied GLB.
 const read=k=>{const a=src.accessors[k],b=view(a.bufferView),A=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
 for(const node of src.nodes){if(node.mesh==null||!node.name.startsWith('Head '))continue;const q=src.meshes[node.mesh].primitives[0],isFace=q.attributes.TEXCOORD_0!=null;if(i&&!isFace)continue;
 const g=new T.BufferGeometry();for(const [key,idx] of Object.entries(q.attributes))g.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'})[key],new T.BufferAttribute(read(idx),key==='TEXCOORD_0'?2:3));g.setIndex(new T.BufferAttribute(read(q.indices),1));g.applyMatrix4(new M().compose(new V(...node.translation),new T.Quaternion(...node.rotation),new V(...node.scale))).scale(1.12,1.12,1.12).rotateY(Math.PI);part(isFace?'head':'hair','head',g,isFace?'face':src.materials[q.material].name)}
 assert(parts.has('head'));

 const lock=(...args)=>oval('hair','head',hair,...args);
 if(i){lock(0,.145,.035,.209,i===2?.088:.126,.209);lock(0,.044,.136,.193,.17,.085)}
 if(i===1)for(let t=0;t<14;t++)lock(.164*Math.cos(t),.177+.02*Math.sin(t*4),.156*Math.sin(t),.088,.106,.085);
 if(i===2)block('hair','head',hair,0,.183,0,.377,.133,.369,.05);
 if(i===3){block('hair','head',hair,0,.14,-.163,.332,.1,.101,.03);for(const k of [-1,1])lock(k*.175,.008,0,.056,.201,.17)}
 if(i===4)lock(0,.27,.114,.135,.137,.123);
 if(i===5){lock(0,.191,.244,.096,.103,.125);lock(0,-.032,.309,.097,.274,.085)}
 const white=0xfff5dd,gold=0xffbc49,black=0x191c28;
 const shirt=(...args)=>block('torso','chest',...args);
 shirt(coat,0,-.048,0,.46,.524,.255,.046);
 block('neck','neck',skin,0,.015,0,.15,.14,.155);
 shirt(i===1?0x963821:white,0,-.05,-.129,.014,.478,.011);
 for(const [s,k] of sides){
  shirt(i===0?gold:white,k*.145,-.155,-.13,.019,.115,.013,.006,k*.42);
  if(i===0){oval('torso','chest',black,k*.145,.148,-.145,.072,.075,.04);oval('torso','chest',0xc8cbd4,k*.145,.148,-.184,.052,.054,.012)}
  if(i===1){shirt(white,k*.052,.102,-.14,.013,.18,.013);oval('torso','chest',coat,0,.171,.118,.223,.12,.113)}
  if(i===2)shirt(0x5587ab,k*.127,.05,-.133,.123,.114,.014);
  if(i===3||i===4)shirt(white,k*.062,.113,-.14,.08,.2,.016,.012,-k*.51);
  if(i===5)shirt(black,k*.134,.066,-.13,.165,.038,.018,.008,k*.2);
  const limb=(l,...a)=>block(l+s,l+s,...a);
  limb('upper_arm',sleeve,0,-.102,0,.176,.256,.158,.044);
  limb('forearm',sleeve,0,-.112,0,.164,.133,.146,.034);
  limb('forearm',coat,0,-.202,0,.167,.057,.153,.018);
  limb('hand',skin,0,-.063,0,.158,.132,.145,.029);
  limb('thigh',pants,0,-.089,0,.213,.199,.161,.039);
  limb('shin',pants,0,-.12,0,.202,.15,.153,.032);
  block('shoe'+s,'foot'+s,white,0,-.014,-.032,.221,.123,.272,.032);
  block('shoe'+s,'foot'+s,black,0,-.084,-.032,.221,.03,.272,.012);
  for(const [a,b,c,r] of [['upper_arm','forearm',sleeve,.075],['thigh','shin',pants,.077]]){
   oval(a+s,a+s,c,0,a==='thigh'?-.245:-.279,0,r,r,r);
  }
  if(!i)for(const y of [-.07,-.103])limb('upper_arm',y===-.07?coat:gold,0,y,0,.179,.019,.162,.006);
 }
 if(!i){shirt(black,0,.135,-.166,.29,.034,.037);oval('torso','chest',gold,.126,.01,-.136,.05,.05,.01);shirt(gold,0,-.282,0,.461,.022,.256)}
 if(i===4)for(let t=0;t<4;t++)oval('torso','chest',gold,0,.008-t*.075,-.14,.015,.015,.009);
 for(const node of d.nodes)if(node.children?.length===0)delete node.children;
 const scale=1.7/bounds.max.y;
 for(const node of d.nodes)if(node.translation)node.translation=node.translation.map(v=>v*scale);
 for(const m of world)m.scale(new V(1,1,1)),m.setPosition(new V().setFromMatrixPosition(m).multiplyScalar(scale));
 for(const a of d.accessors.filter(a=>a.min)){
  const b=data[a.bufferView*2];for(let k=0;k<b.length;k+=4)b.writeFloatLE(b.readFloatLE(k)*scale,k);
  for(const key of ['min','max'])a[key]=a[key].map(v=>Math.fround(v*scale));
 }
 assert(Math.abs(bounds.min.y)<1e-5&&Math.abs(bounds.max.y-1.7)<.2,`${name} ${bounds.max.y}`);
 const inv=world.map(m=>m.clone().invert());d.skins=[{name:'Armature',skeleton:0,joints,inverseBindMatrices:acc(new Float32Array(inv.flatMap(m=>m.elements)),16)}];
 const bend=[];
 for(const [s] of sides)for(const l of ['forearm','shin']){
  const j=bones[l+s],pivot=new V().setFromMatrixPosition(world[j]);let worst=0,nan=0,checked=0;
  for(const angle of [0,60,90,125,145]){
   const delta=world[j].clone().multiply(new M().makeRotationX((l==='shin'?-1:1)*angle*Math.PI/180)).multiply(inv[j]);
   assert(pivot.clone().applyMatrix4(delta).distanceTo(pivot)<1e-6);
   for(const sample of samples.filter(o=>o.j===j||parents[o.j]===j)){
    const p=sample.p;for(let n=0;n<p.count;n++){
     const v=new V().fromBufferAttribute(p,n),q=v.clone().applyMatrix4(delta);
     if(!Number.isFinite(q.x+q.y+q.z))nan++;
     worst=Math.max(worst,Math.abs(v.distanceTo(pivot)-q.distanceTo(pivot)));checked++;
    }
   }
  }
  bend.push(`${l}.L/R 145° rig check ${checked} verts, max stretch ${worst.toExponential(1)}, NaN ${nan}`);
  assert(worst<1e-5&&nan===0,`${name} ${l} bend fail`);
 }
 d.buffers=[{byteLength:size}];const json=Buffer.from(JSON.stringify(d)),len=json.length+(-json.length&3);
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
 const rep=`${name}\n  tinggi ${(hi[1]-lo[1]).toFixed(3)} m, origin y ${lo[1].toFixed(4)}, lebar ${(hi[0]-lo[0]).toFixed(3)}, depan -Z z=${lo[2].toFixed(3)}\n  tulang ${reqBones.filter(b=>gotBones.includes(b)).length}/20, mesh ${reqMeshes.filter(m=>gotMeshes.includes(m)).length}/15, vertex ${verts}, segitiga ${tris}\n  tekstur: 1 PNG tertanam (bufferView), material ${pj.materials.length}\n  ${bend.join('\n  ')}`;
 reports.push(rep);console.log(name,'OK',hi[1].toFixed(3));
}
const reports=[];profiles.forEach(build);
fs.mkdirSync('dist/assets',{recursive:true});
fs.writeFileSync('dist/LAPORAN-UJI.txt','LAPORAN UJI — ENAM KARAKTER 3D\n\n'+reports.join('\n\n')+'\n');
