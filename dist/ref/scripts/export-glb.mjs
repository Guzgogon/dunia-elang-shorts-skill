// Static glTF 2.0. Keep the pose hierarchy, bake the procedural face, embed all buffers.
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import * as T from '../vendor/three.mjs'
import { scene } from './avatar.mjs'
import { face } from './face.mjs'

const output = process.argv[2]
if (!output || !/.glb$/i.test(output)) throw Error('node scripts/export-glb.mjs OUTPUT.glb')

function be32(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n >>> 0)
  return b
}
function chunk(name, data) {
  const payload = Buffer.concat([Buffer.from(name), data])
  let crc = -1
  for (const value of payload) {
    crc ^= value
    for (let bit=0; bit<8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return Buffer.concat([be32(data.length), payload, be32(~crc)])
}

// The cylindrical head has radius 164 and height 327. The texture's centre faces +Z.
const width = 2048, height = 1024, vertical = 344
function facePng() {
  const pixels = Buffer.alloc((width * 3 + 1) * height)
  let index = 0
  for (let row=0; row<height; row++) {
    pixels[index++] = 0
    const y = (.5 - (row+.5)/height) * vertical
    const radius = y < -72 ? 69 + Math.sqrt(Math.max(0,95**2-(y+72)**2)) :
      y > 78 ? 82 + Math.sqrt(Math.max(0,82**2-(y-78)**2)) : 164
    for (let col=0; col<width; col++) {
      const theta = ((col+.5)/width - .5) * Math.PI*2
      const x = Math.sin(theta) * radius, z = Math.cos(theta) * radius
      const rgb = z > 0 ? face([255,223,191], x, y, z) : [255,223,191]
      for (const value of rgb) pixels[index++] = Math.max(0, Math.min(255, Math.round(value)))
    }
  }
  const header = Buffer.concat([be32(width),be32(height),Buffer.from([8,2,0,0,0])])
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(pixels,{level:9})),chunk('IEND',Buffer.alloc(0))])
}

const doc = {
  asset:{version:'2.0', generator:'Raka 3D'}, scene:0, scenes:[{name:'Raka',nodes:[0]}],
  nodes:[], meshes:[], materials:[], bufferViews:[], accessors:[]
}
const blocks = []
let length = 0
function bufferView(data, target) {
  const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength)
  const view = {buffer:0, byteOffset:length, byteLength:bytes.length, target}
  const pad = Buffer.alloc((-bytes.length)&3)
  blocks.push(bytes,pad)
  length += bytes.length + pad.length
  return doc.bufferViews.push(view)-1
}
function accessor(data, dims, bounds={}) {
  const isFloat = data instanceof Float32Array
  return doc.accessors.push({bufferView:bufferView(data,isFloat?34962:34963),
    componentType:isFloat?5126:data instanceof Uint16Array?5123:5125,
    type:['','SCALAR','VEC2','VEC3'][dims], count:data.length/dims, ...bounds})-1
}
doc.images = [{bufferView:bufferView(facePng()),mimeType:'image/png',name:'Wajah'}]
doc.textures = [{source:0}]
const materials = new Map()
function material(paint) {
  if (materials.has(paint)) return materials.get(paint)
  const pbr = {metallicFactor:0,roughnessFactor:0.62}
  if (paint==='skin') pbr.baseColorTexture = {index:0}
  else pbr.baseColorFactor = [...new T.Color(paint).toArray(),1]
  const id = doc.materials.push({name:paint==='skin'?'Wajah':'#'+paint.toString(16).padStart(6,'0'),
    pbrMetallicRoughness:pbr,doubleSided:true})-1
  materials.set(paint,id)
  return id
}

const metres = .001
function primitive(mesh) {
  const g = mesh.geometry, pos = g.attributes.position, normal = g.attributes.normal
  const skinned = mesh.userData.paint==='skin'
  const p=[], n=[], uv=[], ids=[]
  const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity]
  const center = new T.Box3().setFromBufferAttribute(pos).getCenter(new T.Vector3())
  const v = new T.Vector3(), vn = new T.Vector3()
  for(let j=0; j<pos.count; j++) {
    v.fromBufferAttribute(pos,j)
    vn.fromBufferAttribute(normal,j)
    if(vn.lengthSq()<1e-10) vn.copy(v).sub(center)
    if(vn.lengthSq()<1e-10) vn.set(0,1,0)
    n.push(...vn.normalize().toArray())
    if(skinned) uv.push(.5+Math.atan2(v.x,v.z)/(Math.PI*2),.5-v.y/vertical)
    for(let axis=0;axis<3;axis++) {
      const value=Math.fround(v.getComponent(axis)*metres)
      p.push(value)
      min[axis]=Math.min(min[axis],value)
      max[axis]=Math.max(max[axis],value)
    }
  }
  // Some sculpted locks have reverse winding. Test their signed volume, then
  // select the matching normal direction independently of the input winding.
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), diff=new T.Vector3()
  const seam = new Map()
  function wrap(i) {
    if(uv[2*i]>.5) return i
    if(!seam.has(i)) {
      seam.set(i,p.length/3)
      p.push(...p.slice(i*3,i*3+3))
      n.push(...n.slice(i*3,i*3+3))
      uv.push(uv[i*2]+1,uv[i*2+1])
    }
    return seam.get(i)
  }
  let volume=0, alignment=0
  const indices = g.index?.array
  for(let k=0;k<(indices?.length ?? pos.count);k+=3) {
    let i=indices?.[k]??k, j=indices?.[k+1]??(k+1), l=indices?.[k+2]??(k+2)
    a.fromBufferAttribute(pos,i).sub(center)
    b.fromBufferAttribute(pos,j).sub(center).sub(a)
    c.fromBufferAttribute(pos,l).sub(center).sub(a)
    diff.crossVectors(b,c)
    if(diff.lengthSq()<1e-12) continue
    volume+=diff.dot(a)
    alignment+=diff.dot(vn.fromArray(n,3*i))
    if(skinned && Math.max(uv[i*2],uv[j*2],uv[l*2])-Math.min(uv[i*2],uv[j*2],uv[l*2])>.5) {
      i=wrap(i); j=wrap(j); l=wrap(l)
    }
    ids.push(i,j,l)
  }
  if(volume<0) for(let i=0;i<ids.length;i+=3) [ids[i],ids[i+1]]=[ids[i+1],ids[i]]
  if((volume<0)!==(alignment<0)) for(let i=0;i<n.length;i++) n[i]=-n[i]
  const attributes = {POSITION:accessor(new Float32Array(p),3,{min,max}), NORMAL:accessor(new Float32Array(n),3)}
  if(skinned) attributes.TEXCOORD_0=accessor(new Float32Array(uv),2)
  const indexType = p.length/3<65535 ? Uint16Array : Uint32Array
  return {attributes,indices:accessor(new indexType(ids),1),material:material(mesh.userData.paint)}
}
function append(object, fallback) {
  const name = object.name || fallback
  const node = {name,translation:object.position.toArray().map(x=>x*metres),
    rotation:object.quaternion.toArray(),scale:object.scale.toArray()}
  const index = doc.nodes.push(node)-1
  if(object.isMesh) node.mesh=doc.meshes.push({name,primitives:[primitive(object)]})-1
  const children = object.children.filter(child=>child.visible)
  if(children.length) node.children=children.map((child,i)=>append(child,
    object===scene && i<2 ? ['Kepala','Badan'][i] : name+' '+(i+1)))
  return index
}
scene.updateMatrixWorld(true)
const floorY = new T.Box3().setFromObject(scene,true).min.y
doc.nodes.push({name:'Raka',translation:[0,-floorY*metres,0],children:[1]})
append(scene,'Model')
doc.buffers=[{byteLength:length}]
const json = Buffer.from(JSON.stringify(doc))
const padded = Buffer.concat([json,Buffer.alloc((-json.length)&3,32)])
const words = (...v)=>Buffer.from(new Uint32Array(v).buffer)
const file = Buffer.concat([words(0x46546c67,2,28+padded.length+length,padded.length,0x4e4f534a),
  padded,words(length,0x004e4942),...blocks])
writeFileSync(output,file,{flag:'wx'})
