import * as T from '../vendor/three.mjs'
import {scene,inv} from './avatar.mjs'
import fs from 'node:fs'
const {min,max,cos,sin,hypot,abs,exp,sqrt,round,floor,pow,PI}=Math
import {face} from './face.mjs'
import {deflateSync} from 'node:zlib'
const [dest,view='full',size='2',mood='neutral']=process.argv.slice(2)
const portrait=view==='portrait',home=mood==='sad',cutout=view==='cutout'
if(!dest||!['full','portrait','cutout'].includes(view)||!['1','2','3'].includes(size)||!['neutral','sad'].includes(mood))throw Error('node render.mjs OUTPUT.png [full|portrait|cutout] [1|2|3] [neutral|sad]')
const mag=portrait?.98:.68,cy=portrait?457:317
const S=Number(size),W=800*S,H=(portrait?1000:1200)*S,N=W*H
const z=new Float32Array(N).fill(-1000),nx=new Float32Array(N),ny=new Float32Array(N),nz=new Float32Array(N),paint=new Int32Array(N)
const V=new T.Vector3(),K=new T.Vector3()
scene.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,v=g.attributes.position,n=g.attributes.normal,ix=g.index
 const normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld)
 const points=Array.from({length:v.count},(_,i)=>{
  V.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld);K.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize()
  return [(400+V.x*mag)*S,(cy-V.y*mag)*S,V.z*mag,K.x,K.y,K.z]
 })
 const m=o.userData.paint==='skin'?-1:o.userData.paint
 for(let i=0;i<(ix?.count||v.count);i+=3){
  let a=points[ix?ix.getX(i):i],b=points[ix?ix.getX(i+1):i+1],c=points[ix?ix.getX(i+2):i+2]
  const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],D=bx*cy-cx*by
  if(abs(D)<1e-9)continue
  const x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(W-1,floor(max(a[0],b[0],c[0])))
  const y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(H-1,floor(max(a[1],b[1],c[1])))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const dx=x-a[0],dy=y-a[1],u=(dx*cy-dy*cx)/D,t=(dy*bx-dx*by)/D,s=1-u-t
   if(u<-.000001||t<-.000001||s<-.000001)continue
   const j=y*W+x,d=a[2]*s+b[2]*u+c[2]*t
   if(d<=z[j])continue
   const X=a[3]*s+b[3]*u+c[3]*t,Y=a[4]*s+b[4]*u+c[4]*t,Z=a[5]*s+b[5]*u+c[5]*t,l=(Z<0?-1:1)/(hypot(X,Y,Z)||1)
   nx[j]=X*l;ny[j]=Y*l;nz[j]=Z*l;z[j]=d;paint[j]=m
  }
 }
})
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function background(x,y){
 const glow=exp(-(((x-92)/416)**2+((y-344)/482)**2))
 let c=mix([116,176,184],[238,236,216],clamp(y/1080))
 c=mix(c,[255,232,183],glow*.8)
 if(!portrait){
  let shade=.22*exp(-(((x-439)/237)**2+((y-1115)/36)**2))+.37*exp(-(((x-402)/145)**2+((y-1120)/13)**2))
  c=mix(c,[38,62,77],shade)
 }
 return c
}
let seed=1353652
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const rays=[]
for(let i=0;i<36;i++){let t=(i+1)/36,b=2.399963*i,r=3+66*t*t;let dx=round(S*r*cos(b)),dy=round(S*r*sin(b));rays.push([dx/S,-dy/S,dy*W+dx,r])}
let out=Buffer.alloc((W*4+1)*H)
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let j=y*W+x,d=z[j],c,px=x/S,py=y/S
 let X=nx[j],Y=ny[j],Z=nz[j],m=paint[j]
 if(d===-1000)c=background(px,py)
 else{
  let occ=0,shadow=0
  for(let k=0;k<rays.length;k++){
   let [a,b,dj,r]=rays[k],h=z[j+dj]-d
   if(!h||abs(h)>175||px+a<0||px+a>=800)continue
   let dist=sqrt(h*h+r*r)
   occ+=max(0,(a*X+b*Y+h*Z)/dist-.04)*clamp(1-dist/165)
   if(b>0&&a<0&&h>r*.6&&h<r*4)shadow+=.029
  }
  let skin=m===-1,hair=py<cy+69*mag&&!skin
  let ao=clamp(1-occ*(hair?.055:.046)-shadow*.46,.31,1)
  let diffuse=.50+.58*max(0,-.48*X+.58*Y+.66*Z)+.12*max(0,X+.18*Y)
  let rim=max(0,-.79*X+.60*Y-.23*Z),blue=max(0,.86*X+.42*Y-.17*Z)
  let spec=pow(max(0,-.285*X+.34*Y+.895*Z),hair?48:45)*((m<0x303030&&!skin)?74:hair?85:19)
  let lighting=diffuse*ao
  if(hair){lighting*=.77+.28*clamp((cy+36-py)/(mag*320));spec*=.68}
  if(skin){m=0xffdfbf;lighting=(.54+.49*max(0,-.22*X+.41*Y+.85*Z))*sqrt(ao);spec*=.16;lighting*=1-.12*exp(-(((py-cy)/mag+88)**2/3200))}
  let warm=pow(rim,3)*(224),cool=pow(blue,3)*112
  c=[(m>>16)*lighting*(1.01)+warm+cool*.69+spec,((m>>8)&255)*lighting+warm*(.96)+cool*.84+spec*.98,(m&255)*lighting*(1.02)+warm*(.87)+cool+spec*.97]
  if(skin){
   let xx=(px-400)/mag,yy=(cy-py)/mag,dd=d/mag
   c=face(c,inv[0]*xx+inv[4]*yy+inv[8]*dd,inv[1]*xx+inv[5]*yy+inv[9]*dd,inv[2]*xx+inv[6]*yy+inv[10]*dd,home)
  }
 }
 let vignette=1-.078*((px-400)**2/160000+(py-510)**2/390000),grain=(rnd()+rnd()-1)*1.9
 const offset=y*(W*4+1)+1+4*x
 if(cutout&&d===-1000)continue
 for(let k=0;k<3;k++)out[offset+k]=round(clamp(c[k]*vignette+grain+3,0,255))
 out[offset+3]=255
}
// Standard RGBA PNG, one filter byte per row.
function u32(n){const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(name,data){
 const payload=Buffer.concat([Buffer.from(name),data]);let crc=-1
 for(const v of payload){crc^=v;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return Buffer.concat([u32(data.length),payload,u32(~crc)])
}
const header=Buffer.concat([u32(W),u32(H),Buffer.from([8,6,0,0,0])])
fs.writeFileSync(dest,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(out)),chunk('IEND',Buffer.alloc(0))]),{flag:'wx'})
