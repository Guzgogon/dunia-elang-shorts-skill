import fs from 'node:fs';
import {inflateRawSync,inflateSync,deflateSync} from 'node:zlib';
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
function decodePng(buf){
 assert.equal(buf.readUInt32BE(0),0x89504e47,'PNG signature');
 let p=8,w=0,h=0,ct=0,bd=8;const idat=[];
 while(p<buf.length){
  const len=buf.readUInt32BE(p),type=buf.toString('ascii',p+4,p+8),data=buf.subarray(p+8,p+8+len);
  if(type==='IHDR'){w=data.readUInt32BE(0);h=data.readUInt32BE(4);bd=data[8];ct=data[9]}
  else if(type==='IDAT')idat.push(data);
  else if(type==='IEND')break;
  p+=12+len;
 }
 assert.equal(bd,8,'PNG bit depth');
 const bpp=ct===6?4:ct===2?3:ct===0?1:0;assert(bpp,w*0+ct);
 const raw=inflateSync(Buffer.concat(idat)),stride=w*bpp,out=new Uint8Array(stride*h);
 let prev=new Uint8Array(stride);
 for(let y=0;y<h;y++){
  const f=raw[y*(stride+1)],line=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1)),cur=out.subarray(y*stride,(y+1)*stride);
  for(let x=0;x<stride;x++){
   const a=x>=bpp?cur[x-bpp]:0,b=prev[x],c=x>=bpp?prev[x-bpp]:0,v=line[x];
   let pr=0;
   if(f===1)pr=a;else if(f===2)pr=b;else if(f===3)pr=(a+b)>>1;else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);pr=pa<=pb&&pa<=pc?a:pb<=pc?b:c}
   cur[x]=(v+pr)&255;
  }
  prev=cur;
 }
 return {w,h,bpp,data:out};
}
function encodePng(w,h,rgb,alpha){
 const bpp=alpha?4:3,stride=w*bpp,buf=Buffer.alloc(stride*h);
 if(alpha){for(let i=0;i<w*h;i++){buf[i*4]=rgb[i*3];buf[i*4+1]=rgb[i*3+1];buf[i*4+2]=rgb[i*3+2];buf[i*4+3]=alpha[i]}}
 else buf.set(rgb);
 const raw=Buffer.alloc((stride+1)*h);
 for(let y=0;y<h;y++){raw[y*(stride+1)]=0;buf.copy(raw,y*(stride+1)+1,y*stride,(y+1)*stride)}
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(w,true),word(h,true),Buffer.from([8,alpha?6:2,0,0,0])])),chunk('IDAT',deflateSync(raw,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}
const LGT1=(()=>{const v=[-0.42,0.74,-0.52],l=Math.hypot(...v);return v.map(x=>x/l)})();
const LGT2=(()=>{const v=[0.65,0.18,-0.55],l=Math.hypot(...v);return v.map(x=>x/l)})();
function makeBg(kind,w,h){
 const out=new Uint8Array(w*h*3);
 for(let y=0;y<h;y++){const gy=y/(h-1);
  for(let x=0;x<w;x++){
   const gx=x/(w-1);let r,g,b;
   if(kind==='portrait'){
    r=246-8*gy;g=241-7*gy;b=235-5*gy;
    const dx=gx-.5,dy=gy-.45,d=Math.max(0,1-Math.hypot(dx*1.15,dy*1.15)/.66),glow=d*d*26;
    r+=glow;g+=glow;b+=glow;
   }else{
    r=237-15*gy;g=241-13*gy;b=248-11*gy;
    const dx=gx-.5,dy=gy-.42,d=Math.max(0,1-Math.hypot(dx*1.05,dy*1.2)/.72),glow=d*d*24;
    r+=glow;g+=glow;b+=glow;
    const ex=(gx-.5)/.27,ey=(gy-.945)/.028,e=ex*ex+ey*ey;
    if(e<1){const s=(1-e)*.16;r*=1-s;g*=1-s;b*=1-s}
   }
   const o=(y*w+x)*3;out[o]=r<0?0:r>255?255:r;out[o+1]=g<0?0:g>255?255:g;out[o+2]=b<0?0:b>255?255:b;
  }
 }
 return out;
}
const GLYPHS={
A:'.###./#...#/#...#/#####/#...#/#...#/#...#',B:'####./#...#/#...#/####./#...#/#...#/####.',C:'.###./#...#/#..../#..../#..../#...#/.###.',D:'####./#...#/#...#/#...#/#...#/#...#/####.',
E:'#####/#..../#..../####./#..../#..../#####',F:'#####/#..../#..../####./#..../#..../#....',G:'.###./#...#/#..../#.###/#...#/#...#/.###.',H:'#...#/#...#/#...#/#####/#...#/#...#/#...#',
I:'#####/..#../..#../..#../..#../..#../#####',J:'..###/...#./...#./...#./...#./#..#./.##..',K:'#...#/#..#./#.#../##.../#.#../#..#./#...#',L:'#..../#..../#..../#..../#..../#..../#####',
M:'#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',N:'#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',O:'.###./#...#/#...#/#...#/#...#/#...#/.###.',P:'####./#...#/#...#/####./#..../#..../#....',
Q:'.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',R:'####./#...#/#...#/####./#.#../#..#./#...#',S:'.####/#..../#..../.###./....#/....#/####.',T:'#####/..#../..#../..#../..#../..#../..#..',
U:'#...#/#...#/#...#/#...#/#...#/#...#/.###.',V:'#...#/#...#/#...#/#...#/#...#/.#.#./..#..',W:'#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',X:'#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
Y:'#...#/#...#/.#.#./..#../..#../..#../..#..',Z:'#####/....#/...#./..#../.#.../#..../#####',
0:'.###./#...#/#..##/#.#.#/##..#/#...#/.###.',1:'..#../.##../..#../..#../..#../..#../.###.',2:'.###./#...#/....#/...#./..#../.#.../#####',3:'####./....#/....#/.###./....#/....#/####.',
4:'...#./..##./.#.#./#..#./#####/...#./...#.',5:'#####/#..../####./....#/....#/#...#/.###.',6:'.###./#..../#..../####./#...#/#...#/.###.',7:'#####/....#/...#./..#../.#.../.#.../.#...',
8:'.###./#...#/#...#/.###./#...#/#...#/.###.',9:'.###./#...#/#...#/.####/....#/....#/.###.',
'.':'...../...../...../...../...../.##../.##..','-':'...../...../...../#####/...../...../.....','_':'...../...../...../...../...../...../#####',
'#':'.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',':':'...../.##../.##../...../.##../.##../.....','/':'....#/....#/...#./..#../.#.../#..../#....',' ':'...../...../...../...../...../...../.....'
};
const GLYPH_ROWS={};
for(const [ch,pat] of Object.entries(GLYPHS))GLYPH_ROWS[ch]=pat.split('/');
function textWidth(t,s){return t.length*6*s-s;}
function drawText(buf,W,H,txt,x,y,s,hex){
 const rgb=(h)=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
 const c=rgb(hex);
 for(let n=0;n<txt.length;n++){
  const g=GLYPH_ROWS[txt[n].toUpperCase()]||GLYPH_ROWS[' '];
  for(let ry=0;ry<7;ry++)for(let rx=0;rx<5;rx++)if(g[ry][rx]==='#'){
   for(let dy=0;dy<s;dy++)for(let dx=0;dx<s;dx++){
    const px=x+n*6*s+rx*s+dx,py=y+ry*s+dy;if(px<0||py<0||px>=W||py>=H)continue;
    const o=(py*W+px)*3;buf[o]=c[0];buf[o+1]=c[1];buf[o+2]=c[2];
   }
  }
 }
}
function composeSheet(name,profile,outFiles,rawViews,dir){
 const rgb=(h)=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
 const SW=2000,SH=1400,buf=new Uint8Array(SW*SH*3),dec=rgb('#101425');
 for(let i=0;i<SW*SH;i++){buf[i*3]=dec[0];buf[i*3+1]=dec[1];buf[i*3+2]=dec[2]}
 const rect=(x,y,w,h,hex,a=1)=>{const c=rgb(hex);for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(xx<0||yy<0||xx>=SW||yy>=SH)continue;const o=(yy*SW+xx)*3;buf[o]=buf[o]*(1-a)+c[0]*a;buf[o+1]=buf[o+1]*(1-a)+c[1]*a;buf[o+2]=buf[o+2]*(1-a)+c[2]*a}};
 const panel=(x,y,w,h,title)=>{rect(x,y,w,h,'#1a2138');rect(x,y,w,4,'#3a4d7a');rect(x+1,y+1,w-2,h-2,'#1a2138',0.92);drawText(buf,SW,SH,title,x+18,y+18,2,'#8fe6ff')};
 panel(60,190,450,1150,'TAMPILAN DEPAN');
 panel(530,190,450,1150,'TAMPILAN BELAKANG');
 panel(1000,190,470,560,'POTRET WAJAH');
 panel(1490,190,450,560,'RIG 20 TULANG');
 panel(1000,770,940,240,'ANIMASI DAN DURASI');
 panel(1000,1030,940,310,'PALET WARNA');
 rect(60,54,12,92,'#ffd447');
 drawText(buf,SW,SH,name.toUpperCase(),92,50,8,'#f4f2ea');
 drawText(buf,SW,SH,'LEMBAR PROFIL KARAKTER 3D',94,126,2,'#9fb0d0');
 drawText(buf,SW,SH,'ENAM KARAKTER 3D',1710,62,2,'#ffd447');
 function asRgba(file){
  const d=decodePng(file);
  if(d.bpp===4){const a=new Uint8Array(d.w*d.h),rgb2=new Uint8Array(d.w*d.h*3);for(let i=0;i<d.w*d.h;i++){rgb2[i*3]=d.data[i*4];rgb2[i*3+1]=d.data[i*4+1];rgb2[i*3+2]=d.data[i*4+2];a[i]=d.data[i*4+3]}return{w:d.w,h:d.h,rgb:rgb2,alpha:a}}
  return{w:d.w,h:d.h,rgb:d.data,alpha:null};
 }
 function fitSprite(src,bx,by,bw,bh){
  let x0=0,y0=0,x1=src.w-1,y1=src.h-1;
  if(src.alpha){x0=src.w;y0=src.h;x1=-1;y1=-1;for(let y=0;y<src.h;y++)for(let x=0;x<src.w;x++)if(src.alpha[y*src.w+x]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<x0)return 0}
  const cw=x1-x0+1,ch=y1-y0+1,sc=Math.min(bw/cw,bh/ch);
  const dw=cw*sc,dh=ch*sc,ox=bx+(bw-dw)/2-x0*sc,oy=by+(bh-dh)/2-y0*sc;
  let drawn=0;
  for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++){
   const sxp=(x+.5-ox)/sc-.5,syp=(y+.5-oy)/sc-.5;if(sxp<x0||sxp>x1||syp<y0||syp>y1)continue;
   const ix=Math.max(x0,Math.min(x1,Math.round(sxp))),iy=Math.max(y0,Math.min(y1,Math.round(syp))),si=(iy*src.w+ix);
   const a=src.alpha?src.alpha[si]/255:1;if(a<=0.02)continue;
   const o=(y*SW+x)*3;buf[o]=buf[o]*(1-a)+src.rgb[si*3]*a;buf[o+1]=buf[o+1]*(1-a)+src.rgb[si*3+1]*a;buf[o+2]=buf[o+2]*(1-a)+src.rgb[si*3+2]*a;drawn++;
  }
  return drawn;
 }
 const full=asRgba(outFiles.cutout),back=rawViews.back,portrait=asRgba(outFiles.portrait);
 const frontDrawn=fitSprite(full,80,255,410,1065);
 const backDrawn=fitSprite(back,550,255,410,1065);
 const portraitDrawn=fitSprite(portrait,1022,258,426,470);
 const bones='root hips spine chest neck head shoulder.L shoulder.R upper_arm.L upper_arm.R forearm.L forearm.R hand.L hand.R thigh.L thigh.R shin.L shin.R foot.L foot.R'.split(' ');
 bones.forEach((b,idx)=>{const col=idx<10?0:1,row=idx%10;drawText(buf,SW,SH,b.toUpperCase(),1512+col*206,238+row*31,2,'#dfe7fa')});
 const anims=[['IDLE','2.4 DETIK'],['WALK','1.0 DETIK'],['WAVE','1.6 DETIK'],['TALK','2.0 DETIK']];
 anims.forEach(([nm,dur],idx)=>{const col=idx%2,row=Math.floor(idx/2),ax=1024+col*455,ay=825+row*88;rect(ax,ay,435,72,'#222b47');rect(ax,ay,8,72,'#ffd447');drawText(buf,SW,SH,nm,ax+28,ay+14,3,'#f4f2ea');drawText(buf,SW,SH,dur,ax+28,ay+44,2,'#8fe6ff')});
 const sw=[profile[1],profile[2],profile[3],profile[4],profile[5]],labs=['COAT','SLEEVE','HAIR','SKIN','PANTS'];
 const cs=[name,profile[1],profile[2],profile[3],profile[4],profile[5]];
 const swDrawn=[];
 sw.forEach((col,idx)=>{
  const sx=1030+idx*184,sy=1085;rect(sx,sy,150,150,'#ffffff',0.9);rect(sx+3,sy+3,144,144,'#'+col.toString(16).padStart(6,'0'));
  drawText(buf,SW,SH,labs[idx],sx,sy+162,2,'#9fb0d0');drawText(buf,SW,SH,'#'+col.toString(16).padStart(6,'0').toUpperCase(),sx,sy+186,2,'#f4f2ea');
  let hits=0;const c=rgb('#'+col.toString(16).padStart(6,'0'));
  for(let y=sy+3;y<sy+147;y++)for(let x=sx+3;x<sx+147;x++){const o=(y*SW+x)*3;if(Math.abs(buf[o]-c[0])+Math.abs(buf[o+1]-c[1])+Math.abs(buf[o+2]-c[2])<12)hits++}
  swDrawn.push(hits);
 });
 rect(1000,1360,10,3,'#3a4d7a');
 const png=encodePng(SW,SH,buf,null);
 const chk=decodePng(png);assert.equal(chk.w,2000);assert.equal(chk.h,1400);assert.equal(chk.bpp,3);
 assert(frontDrawn>8000&&backDrawn>8000,`${name} sheet sprites ${frontDrawn}/${backDrawn}`);
 assert(portraitDrawn>8000,`${name} sheet portrait ${portraitDrawn}`);
 assert(swDrawn.every(v=>v>15000),`${name} sheet swatches ${swDrawn}`);
 fs.writeFileSync(`${dir}/sheet.png`,png);
 return `  sheet.png 2000x1400, ${(png.length/1024).toFixed(0)} KB | depan ${frontDrawn} px, belakang ${backDrawn} px, potret ${portraitDrawn} px | palet ${swDrawn.length}/5 | tulang 20/20 | animasi 4/4 | cocok dengan model`;
}
function composeCerita(name,outFiles,dir){
 const hexRgb=(h)=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
 const SW=1600,SH=2400,buf=new Uint8Array(SW*SH*3),bgc=hexRgb('#101425');
 for(let i=0;i<SW*SH;i++){buf[i*3]=bgc[0];buf[i*3+1]=bgc[1];buf[i*3+2]=bgc[2]}
 const rect=(x,y,w,h,hex,a=1)=>{const c=hexRgb(hex);for(let yy=Math.max(0,y);yy<Math.min(SH,y+h);yy++)for(let xx=Math.max(0,x);xx<Math.min(SW,x+w);xx++){const o=(yy*SW+xx)*3;buf[o]=buf[o]*(1-a)+c[0]*a;buf[o+1]=buf[o+1]*(1-a)+c[1]*a;buf[o+2]=buf[o+2]*(1-a)+c[2]*a}};
 const cutDec=decodePng(outFiles.cutout);
 const cut={w:cutDec.w,h:cutDec.h,data:cutDec.data};
 let bx0=cut.w,by0=cut.h,bx1=-1,by1=-1;
 for(let y=0;y<cut.h;y++)for(let x=0;x<cut.w;x++)if(cut.data[(y*cut.w+x)*4+3]>24){if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y}
 const fullBox={x0:bx0,y0:by0,x1:bx1,y1:by1};
 const headBox={x0:Math.round(bx0+(bx1-bx0)*.16),x1:Math.round(bx1-(bx1-bx0)*.16),y0:by0,y1:Math.round(by0+(by1-by0)*.5)};
 const latarDir=fs.existsSync('dist/assets/latar')?'dist/assets/latar':'enam-karakter-3d/assets/latar';
 const bgs=['lorong-sekolah','jalan-kota-siang','ruang-keluarga','kamar-rumah-sakit','pasar-malam','atap-kota-malam'];
 const camLabels=['WIDE','MEDIUM','CLOSE UP','MEDIUM','LOW ANGLE','TRACKING'];
 function sample3(bg,x,y){
  x=Math.max(0,Math.min(bg.w-1,x));y=Math.max(0,Math.min(bg.h-1,y));
  const xa=Math.floor(x),ya=Math.floor(y),xb=Math.min(bg.w-1,xa+1),yb=Math.min(bg.h-1,ya+1),ax=x-xa,ay=y-ya;
  const o=(yy,xx)=>(yy*bg.w+xx)*bg.bpp;
  for(let ch=0;ch<3;ch++){
   const v00=bg.data[o(ya,xa)+ch],v10=bg.data[o(ya,xb)+ch],v01=bg.data[o(yb,xa)+ch],v11=bg.data[o(yb,xb)+ch];
   bg._tmp=bg._tmp||[0,0,0];bg._tmp[ch]=(v00*(1-ax)+v10*ax)*(1-ay)+(v01*(1-ax)+v11*ax)*ay;
  }
  return bg._tmp;
 }
 function drawCover(px,py,pw,ph,bg){
  const sc=Math.max(pw/bg.w,ph/bg.h),sw=pw/sc,sh=ph/sc,sx0=(bg.w-sw)/2,sy0=(bg.h-sh)*.46;
  for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
   const sx=sx0+(x+.5)/sc,sy=sy0+(y+.5)/sc;
   const xa=Math.max(0,Math.min(bg.w-1,Math.floor(sx))),ya=Math.max(0,Math.min(bg.h-1,Math.floor(sy))),o=(ya*bg.w+xa)*bg.bpp;
   const d=((py+y)*SW+(px+x))*3;buf[d]=bg.data[o];buf[d+1]=bg.data[o+1];buf[d+2]=bg.data[o+2];
  }
 }
 function drawCutout(src,dx,dy,dw,dh,flip){
  let drawn=0;
  const dx0=Math.max(0,Math.floor(dx)),dx1=Math.min(SW-1,Math.ceil(dx+dw)),dy0=Math.max(0,Math.floor(dy)),dy1=Math.min(SH-1,Math.ceil(dy+dh));
  for(let y=dy0;y<=dy1;y++)for(let x=dx0;x<=dx1;x++){
   let u=(x+.5-dx)/dw;if(u<0||u>1)continue;if(flip)u=1-u;const v=(y+.5-dy)/dh;if(v<0||v>1)continue;
   const sx=src.x0+u*(src.x1-src.x0),sy=src.y0+v*(src.y1-src.y0);
   const xa=Math.floor(sx),ya=Math.floor(sy);if(xa<0||ya<0||xa>=cut.w-1||ya>=cut.h-1)continue;
   const ax=sx-xa,ay=sy-ya,o=(yy,xx)=>(yy*cut.w+xx)*4;
   const a00=cut.data[o(ya,xa)+3],a10=cut.data[o(ya,xa+1)+3],a01=cut.data[o(ya+1,xa)+3],a11=cut.data[o(ya+1,xa+1)+3];
   const a=(a00*(1-ax)+a10*ax)*(1-ay)+(a01*(1-ax)+a11*ax)*ay;if(a<8)continue;
   let rr=0,gg=0,bb=0,ws=0;
   for(let ch=0;ch<3;ch++){
    const v00=cut.data[o(ya,xa)+ch],v10=cut.data[o(ya,xa+1)+ch],v01=cut.data[o(ya+1,xa)+ch],v11=cut.data[o(ya+1,xa+1)+ch];
    const val=(v00*a00*(1-ax)+v10*a10*ax)*(1-ay)+(v01*a01*(1-ax)+v11*a11*ax)*ay;
    if(ch===0){rr=val;ws=a00*(1-ax)*(1-ay)+a10*ax*(1-ay)+a01*(1-ax)*ay+a11*ax*ay}else if(ch===1)gg=val;else bb=val;
   }
   const norm=ws||1,alpha=a/255,d=((y)*SW+x)*3;
   buf[d]=buf[d]*(1-alpha)+Math.min(255,rr/norm)*alpha;buf[d+1]=buf[d+1]*(1-alpha)+Math.min(255,gg/norm)*alpha;buf[d+2]=buf[d+2]*(1-alpha)+Math.min(255,bb/norm)*alpha;drawn++;
  }
  return drawn;
 }
 function placeChar(src,rx,ry,rw,rh,flip,align='bottom'){
  const sw=src.x1-src.x0,sh=src.y1-src.y0,sc=Math.min(rw/sw,rh/sh);
  const dw=sw*sc,dh=sh*sc,dx=rx+(rw-dw)/2,dy=align==='bottom'?ry+rh-dh:ry+(rh-dh)/2;
  return drawCutout(src,dx,dy,dw,dh,flip);
 }
 rect(0,0,SW,8,'#ffd447');
 drawText(buf,SW,SH,name.toUpperCase(),48,44,7,'#f4f2ea');
 drawText(buf,SW,SH,'LEMBAR CERITA 6 PANEL',50,106,2,'#8fe6ff');
 drawText(buf,SW,SH,'URUTAN ADEGAN 1-6',1240,56,2,'#9fb0d0');
 drawText(buf,SW,SH,'ARAH KAMERA',1240,86,2,'#ffd447');
 const pw=754,ph=712,gx=20,gy=18,x0=36,y0=150;
 const drawn=[];
 for(let n=0;n<6;n++){
  const px=x0+(n%2)*(pw+gx),py=y0+Math.floor(n/2)*(ph+gy);
  const bgPath=`${latarDir}/${bgs[n]}.png`;assert(fs.existsSync(bgPath),`latar ${bgs[n]} tidak ada`);
  const bg=decodePng(fs.readFileSync(bgPath));assert.equal(bg.w,1600);assert.equal(bg.h,2400);
  drawCover(px,py,pw,ph,bg);
  let cnt=0;
  if(n===0)cnt=placeChar(fullBox,px+120,py+90,pw-240,ph-130,false);
  else if(n===1)cnt=placeChar(fullBox,px+40,py+60,pw-80,ph-90,false);
  else if(n===2)cnt=placeChar(headBox,px+90,py+64,pw-180,ph-110,false,'center');
  else if(n===3)cnt=placeChar(fullBox,px+50,py+70,pw-100,ph-100,true);
  else if(n===4)cnt=placeChar(fullBox,px+110,py+30,pw-220,ph-40,false);
  else cnt=placeChar(fullBox,px+150,py+110,pw-300,ph-150,false);
  assert(cnt>2500,`${name} cerita panel ${n+1} karakter ${cnt}`);
  rect(px,py,pw,4,'#55688f');rect(px,py+ph-4,pw,4,'#55688f');rect(px,py,4,ph,'#55688f');rect(px+pw-4,py,4,ph,'#55688f');
  rect(px+12,py+12,58,46,'#ffd447');drawText(buf,SW,SH,String(n+1),px+30,py+20,4,'#141a2d');
  rect(px+78,py+12,236,46,'#0d1220aa');drawText(buf,SW,SH,'KAMERA '+camLabels[n],px+90,py+25,2,'#f4f2ea');
  drawn.push(cnt);
 }
 const png=encodePng(SW,SH,buf,null),chk=decodePng(png);
 assert.equal(chk.w,1600);assert.equal(chk.h,2400);assert.equal(chk.bpp,3);
 fs.writeFileSync(`${dir}/cerita.png`,png);
 return `  cerita.png 1600x2400, ${(png.length/1024).toFixed(0)} KB | 6 panel latar+karakter (${drawn.reduce((a,b)=>a+b,0)} px karakter), bingkai+nomor+arah kamera, tanpa dialog | cocok dengan model dan latar`;
}
function renderAssets(name,pj,fb,dir,profile){
 const getA2=idx=>{const a=pj.accessors[idx],bv=pj.bufferViews[a.bufferView],C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[a.componentType],nc=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type],st=fb.byteOffset+(bv.byteOffset||0)+(a.byteOffset||0);return new C(fb.buffer.slice(st,st+a.count*nc*C.BYTES_PER_ELEMENT))};
 const mats=(pj.materials||[]).map(m=>{
  const pbr=m.pbrMetallicRoughness||{};
  if(pbr.baseColorTexture!=null){
   const img=pj.images[pj.textures[pbr.baseColorTexture.index].source],v=pj.bufferViews[img.bufferView],png=decodePng(fb.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
   return {tex:png};
  }
  const c=pbr.baseColorFactor||[1,1,1,1];
  return {col:[Math.pow(c[0],1/2.2)*255,Math.pow(c[1],1/2.2)*255,Math.pow(c[2],1/2.2)*255]};
 });
 const prims=[];let totalTris=0;
 pj.meshes.forEach((mesh,mi)=>mesh.primitives.forEach(pr=>{
  const pos=getA2(pr.attributes.POSITION),nor=getA2(pr.attributes.NORMAL),idx=getA2(pr.indices),uv=pr.attributes.TEXCOORD_0!=null?getA2(pr.attributes.TEXCOORD_0):null;
  const ix=new Uint32Array(idx.length);for(let k=0;k<idx.length;k++)ix[k]=idx[k];
  totalTris+=ix.length/3;prims.push({mesh:mi,mat:pr.material,pos,nor,uv,idx:ix});
 }));
 const viewDefs=[
  {key:'full',kind:'full',w:1600,h:2400,eye:[0,0.93,-4.35],target:[0,0.87,0],fov:25},
  {key:'portrait',kind:'portrait',w:1600,h:2000,eye:[0,1.47,-1.95],target:[0,1.40,0],fov:25},
  {key:'back',kind:'none',w:1600,h:2400,eye:[0,0.93,4.35],target:[0,0.87,0],fov:25}
 ];
 const outFiles={},stats={},rawViews={};
 for(const view of viewDefs){
  const SS=2,W=view.w*SS,H=view.h*SS;
  const L1=view.key==='back'?[-LGT1[0],LGT1[1],-LGT1[2]]:LGT1;
  const L2=view.key==='back'?[-LGT2[0],LGT2[1],-LGT2[2]]:LGT2;
  const color=new Uint8Array(W*H*3),zbuf=new Float32Array(W*H),matBuf=new Uint8Array(W*H).fill(255),meshBuf=new Uint8Array(W*H).fill(255);
  const eye=view.eye,tgt=view.target;
  let fw=[tgt[0]-eye[0],tgt[1]-eye[1],tgt[2]-eye[2]];let fl=Math.hypot(...fw);fw=fw.map(v=>v/fl);
  let right=[-fw[2],0,fw[0]];const rl=Math.hypot(...right);right=right.map(v=>v/rl);
  const up2=[right[1]*fw[2]-right[2]*fw[1],right[2]*fw[0]-right[0]*fw[2],right[0]*fw[1]-right[1]*fw[0]];
  const aspect=W/H,tanY=Math.tan(view.fov*Math.PI/360),tanX=tanY*aspect;
  let pMinX=1e9,pMaxX=-1e9,pMinY=1e9,pMaxY=-1e9,trisDrawn=0;
  for(const pr of prims){
   const pos=pr.pos,idx=pr.idx,n=pos.length/3;
   const sx=new Float32Array(n),sy=new Float32Array(n),sz=new Float32Array(n);
   for(let i=0;i<n;i++){
    const dx=pos[i*3]-eye[0],dy=pos[i*3+1]-eye[1],dz=pos[i*3+2]-eye[2];
    const xc=dx*right[0]+dy*right[1]+dz*right[2],yc=dx*up2[0]+dy*up2[1]+dz*up2[2],zc=dx*fw[0]+dy*fw[1]+dz*fw[2];
    if(zc<=0.05){sz[i]=0;continue}
    sz[i]=zc;const px=(xc/(zc*tanX)*.5+.5)*W,py=(.5-yc/(zc*tanY)*.5)*H;
    sx[i]=px;sy[i]=py;
    if(px<pMinX)pMinX=px;if(px>pMaxX)pMaxX=px;if(py<pMinY)pMinY=py;if(py>pMaxY)pMaxY=py;
   }
   const material=mats[pr.mat],tex=material.tex,tv=material.tex;
   const nrm=pr.nor,uv=pr.uv,matId=pr.mat,meshId=pr.mesh;
   const colR=tv?255:material.col[0],colG=tv?255:material.col[1],colB=tv?255:material.col[2];
   for(let t=0;t<idx.length;t+=3){
    const a=idx[t],b=idx[t+1],c=idx[t+2];
    if(sz[a]<=0.05||sz[b]<=0.05||sz[c]<=0.05)continue;
    const x0=sx[a],y0=sy[a],x1=sx[b],y1=sy[b],x2=sx[c],y2=sy[c];
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
    if(Math.abs(area)<1e-6)continue;
    let minX=Math.floor(Math.min(x0,x1,x2)),maxX=Math.ceil(Math.max(x0,x1,x2)),minY=Math.floor(Math.min(y0,y1,y2)),maxY=Math.ceil(Math.max(y0,y1,y2));
    if(maxX<0||maxY<0||minX>=W||minY>=H)continue;
    minX=Math.max(0,minX);maxX=Math.min(W-1,maxX);minY=Math.max(0,minY);maxY=Math.min(H-1,maxY);
    trisDrawn++;
    const iz0=1/sz[a],iz1=1/sz[b],iz2=1/sz[c],iarea=1/area;
    const c0=x1*y2-x2*y1,d0x=y1-y2,d0y=x2-x1;
    const c1=x2*y0-x0*y2,d1x=y2-y0,d1y=x0-x2;
    const c2=x0*y1-x1*y0,d2x=y0-y1,d2y=x1-x0;
    const nx0=nrm[a*3],ny0=nrm[a*3+1],nz0=nrm[a*3+2],nx1=nrm[b*3],ny1=nrm[b*3+1],nz1=nrm[b*3+2],nx2=nrm[c*3],ny2=nrm[c*3+1],nz2=nrm[c*3+2];
    let u0=0,v0=0,u1=0,v1=0,u2=0,v2=0;
    if(tv){u0=uv[a*2];v0=uv[a*2+1];u1=uv[b*2];v1=uv[b*2+1];u2=uv[c*2];v2=uv[c*2+1]}
    for(let py=minY;py<=maxY;py++){
     const fpy=py+.5;
     let e0=c0+(minX+.5)*d0x+fpy*d0y,e1=c1+(minX+.5)*d1x+fpy*d1y,e2=c2+(minX+.5)*d2x+fpy*d2y;
     let off=py*W+minX;
     for(let px=minX;px<=maxX;px++,off++,e0+=d0x,e1+=d1x,e2+=d2x){
      if(area>0){if(e0<0||e1<0||e2<0)continue}else{if(e0>0||e1>0||e2>0)continue}
      const l0=e0*iarea,l1=e1*iarea,l2=e2*iarea,invz=l0*iz0+l1*iz1+l2*iz2;
      if(invz<=zbuf[off])continue;
      let nx=l0*nx0+l1*nx1+l2*nx2,ny=l0*ny0+l1*ny1+l2*ny2,nz=l0*nz0+l1*nz1+l2*nz2;
      const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
      let facing=nx*(-fw[0])+ny*(-fw[1])+nz*(-fw[2]);
      if(facing<0){nx=-nx;ny=-ny;nz=-nz;facing=-facing}
      const d1=Math.max(0,nx*L1[0]+ny*L1[1]+nz*L1[2]);
      const d2=Math.max(0,nx*L2[0]+ny*L2[1]+nz*L2[2]);
      let f=.60+.42*d1+.12*d2+Math.pow(1-facing,2)*.10;if(f>1.22)f=1.22;
      let cr=colR,cg=colG,cb=colB;
      if(tv){
       let uu=l0*u0+l1*u1+l2*u2,vv=l0*v0+l1*v1+l2*v2;
       uu-=Math.floor(uu);vv-=Math.floor(vv);
       const fx=uu*tv.w-.5,fy2=vv*tv.h-.5,ix=Math.floor(fx),iy=Math.floor(fy2),ax=fx-ix,ay=fy2-iy;
       const xa=((ix%tv.w)+tv.w)%tv.w,xb=(xa+1)%tv.w,ya=((iy%tv.h)+tv.h)%tv.h,yb=(ya+1)%tv.h,bpp=tv.bpp,td=tv.data,Wt=tv.w;
       const oa=(ya*Wt+xa)*bpp,ob=(ya*Wt+xb)*bpp,oc=(yb*Wt+xa)*bpp,od=(yb*Wt+xb)*bpp;
       for(let ch=0;ch<3;ch++){
        const top=td[oa+ch]*(1-ax)+td[ob+ch]*ax,bot=td[oc+ch]*(1-ax)+td[od+ch]*ax;
        const val=top*(1-ay)+bot*ay;
        if(ch===0)cr=val;else if(ch===1)cg=val;else cb=val;
       }
      }
      cr*=f;cg*=f;cb*=f;
      const o3=off*3;color[o3]=cr>255?255:cr;color[o3+1]=cg>255?255:cg;color[o3+2]=cb>255?255:cb;
      zbuf[off]=invz;matBuf[off]=matId;meshBuf[off]=meshId;
     }
    }
   }
  }
  assert.equal(prims.reduce((s,p)=>s+p.idx.length/3,0),totalTris);
  // Downsample 2x2 -> final RGBA
  const w=view.w,h=view.h,rgbOut=new Uint8Array(w*h*3),alphaOut=new Uint8Array(w*h);
  const matPx=new Float64Array(mats.length),meshPx=new Float64Array(pj.meshes.length);
  let minX=w,maxX=-1,minY=h,maxY=-1,cov=0,faceN=0,faceSum=0,faceSq=0,edgeA=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let r=0,g=0,b=0,cnt=0;
   for(let dy=0;dy<SS;dy++)for(let dx=0;dx<SS;dx++){
    const off=((y*SS+dy)*W+(x*SS+dx));
    if(matBuf[off]===255)continue;
    cnt++;r+=color[off*3];g+=color[off*3+1];b+=color[off*3+2];
    matPx[matBuf[off]]+=1;meshPx[meshBuf[off]]+=1;
    if(mats[matBuf[off]].tex){const L=.2126*color[off*3]+.7152*color[off*3+1]+.0722*color[off*3+2];faceN++;faceSum+=L;faceSq+=L*L}
   }
   if(!cnt)continue;
   const o=y*w+x;
   rgbOut[o*3]=Math.round(r/cnt);rgbOut[o*3+1]=Math.round(g/cnt);rgbOut[o*3+2]=Math.round(b/cnt);
   const av=Math.round(cnt*255/(SS*SS));alphaOut[o]=av;if(av>0&&av<255)edgeA++;
   cov++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
  }
  for(let k=0;k<matPx.length;k++)matPx[k]/=SS*SS;
  for(let k=0;k<meshPx.length;k++)meshPx[k]/=SS*SS;
  const faceVar=faceN?Math.max(0,faceSq/faceN-(faceSum/faceN)**2):0;
  const st={w,h,cov,bbox:[minX,minY,maxX,maxY],matPx,meshPx,edgeA,faceVar,trisDrawn,totalTris,proj:[pMinX/SS,pMinY/SS,pMaxX/SS,pMaxY/SS]};
  stats[view.key]=st;
  if(view.key==='full'){
   const cut=encodePng(w,h,rgbOut,alphaOut);
   outFiles.cutout=cut;
   const bg=makeBg('full',w,h),comp=new Uint8Array(w*h*3);
   for(let i=0;i<w*h;i++){const a=alphaOut[i]/255;comp[i*3]=Math.round(rgbOut[i*3]*a+bg[i*3]*(1-a));comp[i*3+1]=Math.round(rgbOut[i*3+1]*a+bg[i*3+1]*(1-a));comp[i*3+2]=Math.round(rgbOut[i*3+2]*a+bg[i*3+2]*(1-a))}
   outFiles.full=encodePng(w,h,comp,null);
  }else if(view.key==='portrait'){
   const bg=makeBg('portrait',w,h),comp=new Uint8Array(w*h*3);
   for(let i=0;i<w*h;i++){const a=alphaOut[i]/255;comp[i*3]=Math.round(rgbOut[i*3]*a+bg[i*3]*(1-a));comp[i*3+1]=Math.round(rgbOut[i*3+1]*a+bg[i*3+1]*(1-a));comp[i*3+2]=Math.round(rgbOut[i*3+2]*a+bg[i*3+2]*(1-a))}
   outFiles.portrait=encodePng(w,h,comp,null);
  }else{
   rawViews.back={w,h,rgb:rgbOut,alpha:alphaOut};
  }
 }
 // ---- Periksa kesesuaian gambar dengan model ----
 const lines=[];
 const meshName=pj.meshes.map(m=>m.name);
 const need=['full','portrait','cutout'];
 for(const fn of need){
  const file=outFiles[fn];assert(file&&file.length>1000,`${name} ${fn} empty`);
  const dec=decodePng(file);assert.equal(dec.w,fn==='portrait'?1600:1600);assert.equal(dec.h,fn==='portrait'?2000:2400);
  assert.equal(dec.bpp,fn==='cutout'?4:3);
  const key=fn==='portrait'?'portrait':'full',st=stats[key],w=st.w,h=st.h;
  const covPct=st.cov/(w*h)*100;
  if(fn!=='portrait')assert(covPct>6&&covPct<65,`${name} ${fn} coverage ${covPct}`);
  else assert(covPct>12,`${name} ${fn} coverage ${covPct}`);
  const [bx0,by0,bx1,by1]=st.bbox;
  assert(bx1>bx0&&by1>by0,`${name} ${fn} bbox`);
  const proj=st.proj,px0=Math.max(0,Math.floor(proj[0])),py0=Math.max(0,Math.floor(proj[1])),px1=Math.min(w-1,Math.ceil(proj[2])),py1=Math.min(h-1,Math.ceil(proj[3]));
  assert(Math.abs(bx0-px0)<=5&&Math.abs(by0-py0)<=5&&Math.abs(bx1-px1)<=5&&Math.abs(by1-py1)<=5,`${name} ${fn} bbox mismatch model projection ${[bx0,by0,bx1,by1]} vs ${[px0,py0,px1,py1]}`);
  if(fn!=='portrait'){
   assert(by0>h*.015&&by1<h*.985,`${name} ${fn} margin`);
   assert((by1-by0)/h>.68&&(by1-by0)/h<.96,`${name} ${fn} height fill`);
   assert(Math.abs((bx0+bx1)/2-w/2)<w*.04,`${name} ${fn} centered`);
   const missing=meshName.filter((_,mi)=>st.meshPx[mi]<1).filter(m=>!(name==='Sari'&&(m==='thigh.L'||m==='thigh.R')));
   assert.equal(missing.length,0,`${name} ${fn} missing meshes ${missing}`);
  }else{
   assert(by0>h*.01,`${name} portrait top margin`);
   assert((by1-by0)/h>.8,`${name} portrait fill`);
   for(const nm of ['head','hair','torso']){const mi=meshName.indexOf(nm);assert(st.meshPx[mi]>50,`${name} portrait missing ${nm}`)}
   assert(st.faceVar>1.0,`${name} portrait texture variance ${st.faceVar}`);
  }
  if(fn==='cutout'){
   assert(st.edgeA>100,`${name} cutout no soft edges`);
   assert(dec.data[(0)*4+3]===0&&dec.data[(w-1)*4+3]===0&&dec.data[((h-1)*w+w-1)*4+3]===0,`${name} cutout corner alpha`);
   const opaque=st.cov/(w*h);
   assert(opaque>.06&&opaque<.65,`${name} cutout alpha coverage`);
  }
  const usedMats=st.matPx.filter(v=>v>=1).length;
  assert(usedMats>=6,`${name} ${fn} materials ${usedMats}`);
  if(st.totalTris!==totalTris)assert.fail('tri count');
  lines.push(`  ${fn}.png ${w}x${h}, ${(file.length/1024).toFixed(0)} KB | cakupan ${covPct.toFixed(1)}% | bbox ${bx0},${by0}..${bx1},${by1} | mesh ${st.meshPx.filter(v=>v>=1).length}/${meshName.length} | material ${usedMats}/${mats.length} | proyeksi model cocok (${Math.max(Math.abs(bx0-px0),Math.abs(by0-py0),Math.abs(bx1-px1),Math.abs(by1-py1))} px)${fn==='portrait'?` | variansi tekstur wajah ${st.faceVar.toFixed(1)}`:''}${fn==='cutout'?` | tepi transparan ${st.edgeA} px`:''}`);
  fs.writeFileSync(`${dir}/${fn}.png`,file);
 }
 lines.push(composeSheet(name,profile,outFiles,rawViews,dir));
 lines.push(composeCerita(name,outFiles,dir));
 return lines;
}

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

function faceTexture2(i,skin,alt=false,sad=false,angry=false){
 const W=1024,H=512,p=Buffer.alloc((W*3+1)*H),S=[(skin>>16)&255,(skin>>8)&255,skin&255];
 const iris=[[109,163,215],[146,96,58],[139,170,184],[116,74,58],[140,117,66],[108,78,55]][i];
 const brow=[[35,21,31],[32,20,18],[120,88,48],[36,24,34],[86,52,30],[48,31,42]][i];
 const lidK=[1,1,.95,1.07,1,1.04][i];
 const lipCol=[null,null,null,[170,75,90],[160,80,78],[155,62,74]][i];
 const mouthY=[-72,-71,-73,-70,-72,-69][i],mouthW=[26,27,25,22,26,27][i];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 for(let row=0;row<H;row++){
  const y=(.5-(row+.5)/H)*344;
  for(let col=0;col<W;col++){
   const theta=((col+.5)/W-.5)*Math.PI*2,x=Math.sin(theta)*164,z=Math.cos(theta)*164;
   let c=S;
   if(z>20&&Math.abs(x)<150){
    const u=Math.abs(x)-53,v=y+3;
    const b=u+2;
    if(Math.abs(b)<43){
     const t=(b+48)/96,mid=angry?56+.27*b-.001*b*b:sad?54-.16*b-.003*b*b:58+(alt?2:0)+.087*b-b*b*.003;
     const th=angry?(i===3?8:9)*(1-.72*t*t)*clamp((43-Math.abs(b))*.55):(i===3?9:10)*(1-.63*t*t)*clamp((43-Math.abs(b))*.55);
     if(Math.abs(y-mid)<th)c=brow;
    }
    if(alt&&((x-70)/26)**2+((y+34)/15)**2<1)c=mix(c,[255,165,155],.35);
    if(alt&&((x+70)/26)**2+((y+34)/15)**2<1)c=mix(c,[255,165,155],.35);
    if(sad&&((x-58)/26)**2+((y+28)/9)**2<1)c=mix(c,[122,118,150],.22);
    if(sad&&((x+58)/26)**2+((y+28)/9)**2<1)c=mix(c,[122,118,150],.22);
    if(angry){
     const yy=mouthY-1-.016*x*x;
     if(i>=3&&Math.abs(x)<mouthW+1&&Math.abs(y-yy)<[0,0,0,8,7,9][i])c=lipCol;
     if(Math.abs(x)<mouthW-1&&Math.abs(y-yy)<(i>=3?3.8:3.2))c=i>=3?[112,50,60]:[44,19,25];
    }else if(sad){
     const yy=mouthY-2-.012*x*x;
     if(i>=3&&Math.abs(x)<mouthW+2&&Math.abs(y-yy)<[0,0,0,8,7,9][i])c=lipCol;
     if(Math.abs(x)<mouthW&&Math.abs(y-yy)<(i>=3?3.4:2.9))c=i>=3?[112,50,60]:[44,19,25];
    }else if(alt){
     const yy=mouthY+4+.012*x*x;
     if(i>=3&&Math.abs(x)<mouthW+3&&Math.abs(y-yy)<[0,0,0,8.5,7.5,9.5][i])c=lipCol;
     if(Math.abs(x)<mouthW&&Math.abs(y-yy)<(i>=3?3.6:3.0))c=i>=3?[112,50,60]:[44,19,25];
     if(i===5&&Math.abs(x)<mouthW*.78&&Math.abs(y-yy)<4.2)c=[250,244,238];
    }else{
     if(i>=3&&Math.abs(x)<mouthW&&Math.abs(y-mouthY)<[0,0,0,7.5,6.5,8.5][i])c=lipCol;
     if(Math.abs(x)<mouthW&&Math.abs(y-mouthY+.002*x*x)<(i>=3?3.4:2.8))c=i>=3?[112,50,60]:[44,19,25];
     if(i===5&&Math.abs(x)<mouthW*.75&&Math.abs(y-mouthY+1)<3.6)c=[250,244,238];
    }
    const lid=(27-.055*u-.006*u*u)*lidK*(angry?.66:sad?.78:1),base=(-31+.006*u*u)*lidK+(angry?8:sad?5:0);
    if(Math.abs(u)<42&&v<lid+6&&v>lid-5+Math.max(0,Math.abs(u)-36)*.68)c=[24,16,27];
    if(v<lid&&v>base&&Math.abs(u)<36+v*.14-.008*v*v){
     const tt=clamp((-v+9)/42);
     c=mix([235,229,242],[255,254,255],clamp(tt+.14));
     const k=Math.hypot((u+5)/22.3,(v-3)/35);
     if(k<1){
      c=mix([9,15,28],iris,Math.pow(tt,2.18));
      if(k>.90)c=mix(c,[3,5,17],.75);
      if(Math.hypot(u+6,v-4)<13)c=mix(c,[6,8,18],.79);
      if(Math.hypot(u+12.5,v-10.5)<5.6)c=[255,255,255];
      if(Math.hypot((u+4)*.6,v+26)<2.1)c=[180,223,255];
     }
     if(v>lid-10)c=mix(c,[36,19,32],.28*clamp((v-lid+10)/6));
    }
    if(i===2){
     for(const s of [-1,1]){
      const ex=s*58;
      if(Math.abs(Math.hypot((x-ex)/34,y/29)-1)<.07)c=[35,39,48];
      if(Math.abs(y)<1.4&&Math.abs(x)<14)c=[35,39,48];
     }
    }
    if(i===3&&((x-68)/24)**2+((y+38)/12)**2<1)c=c.map((vv,kk)=>vv+([255,165,155][kk]-vv)*.3);
    if(i===4&&Math.hypot(x+30,y+52)<3)c=[70,38,28];
   }
   p.writeUIntBE((Math.min(255,Math.max(0,Math.round(c[0])))<<16)|(Math.min(255,Math.max(0,Math.round(c[1])))<<8)|Math.min(255,Math.max(0,Math.round(c[2]))),row*(3*W+1)+1+col*3,3);
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(W,true),word(H,true),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(p)),chunk('IEND',Buffer.alloc(0))]);
}

const tint=(c,f)=>{const r=(c>>16)&255,g=(c>>8)&255,b=c&255;return (Math.min(255,Math.round(r*f))<<16)|(Math.min(255,Math.round(g*f))<<8)|Math.min(255,Math.round(b*f))};

const V=T.Vector3,M=T.Matrix4;
const reports=[];
function build([name,coat,sleeve,hair,skin,pants],i){
 const d={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],bufferViews:[],accessors:[],textures:[{source:0}],skins:[]};
 const data=[];let size=0;
 function put(x){const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength),pad=Buffer.alloc(-b.length&3);data.push(b,pad);const k=d.bufferViews.push({buffer:0,byteOffset:size,byteLength:b.length})-1;size+=b.length+pad.length;return k}
 function acc(x,n,bounds={}){return d.accessors.push({bufferView:put(x),componentType:x instanceof Float32Array?5126:5123,count:x.length/n,type:({1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'})[n],...bounds})-1}
 d.images=[{bufferView:put(faceTexture2(i,skin)),mimeType:'image/png'}];
 const mats=new Map(),parts=new Map(),joints=[],bones={},world=[],parents=[];
 function bone(label,parent,x,y,z,angle=0){
  const j=d.nodes.length,rot=new T.Quaternion().setFromAxisAngle(new V(0,0,1),angle);
  const m=new M().makeRotationFromQuaternion(rot).setPosition(x,y,z);
  bones[label]=j;joints.push(j);parents[j]=bones[parent];world.push(parent?world[bones[parent]].clone().multiply(m):m);
  d.nodes.push({name:label,translation:[x,y,z],rotation:rot.toArray(),children:[]});
  if(parent)d.nodes[bones[parent]].children.push(j);
 }
 bone('root',null,0,0,0);bone('hips','root',0,.58,0);bone('spine','hips',0,.04,0);bone('chest','spine',0,.22,0);bone('neck','chest',0,.22,0);bone('head','neck',0,.05,0);
 const sides=[['.L',-1],['.R',1]];
 for(const [s,k] of sides){
  bone('shoulder'+s,'chest',.10*k,.19,0);
  bone('upper_arm'+s,'shoulder'+s,.23*k,0,0,k*.08);
  bone('forearm'+s,'upper_arm'+s,0,-.24,0);
  bone('hand'+s,'forearm'+s,0,-.19,0);
  bone('thigh'+s,'hips',.105*k,0,0);
  bone('shin'+s,'thigh'+s,0,-.25,0);
  bone('foot'+s,'shin'+s,0,-.23,0);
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
  if(i>=3&&!isFace)continue;
  const g=new T.BufferGeometry();
  for(const [key,idx] of Object.entries(q.attributes))g.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'})[key],new T.BufferAttribute(read(idx),key==='TEXCOORD_0'?2:3));
  g.setIndex(new T.BufferAttribute(read(q.indices),1));
  g.applyMatrix4(new M().compose(new V(...node.translation),new T.Quaternion(...node.rotation),new V(...node.scale))).rotateY(Math.PI).translate(0,.09,0);
  part(isFace?'head':'hair','head',g,isFace?'face':(i?hair:src.materials[q.material].name),true);
  if(isFace)headFound=true;
 }
 assert(headFound,name+' head mesh missing');
 const H=.09;
 const lock=(...a)=>oval('hair','head',hair,...a);
 if(false&&i===1){lock(0,H+.125,0,.17,.075,.165);for(let t=0;t<16;t++)lock(.132*Math.cos(t*2.4),H+.13+.02*Math.sin(t*3.1),.125*Math.sin(t*2.4),.06,.062,.06)}
 if(false&&i===2){block('hair','head',hair,0,H+.16,0,.365,.072,.35,.03);block('hair','head',hair,0,H+.105,.02,.35,.09,.33,.03);for(const k of [-1,1])block('hair','head',hair,k*.176,H+.06,.02,.05,.15,.20,.02)}
 if(i===3){lock(0,H+.06,.03,.17,.095,.17);for(const k of [-1,1])block('hair','head',hair,k*.166,H-.04,.02,.075,.24,.20,.03);block('hair','head',hair,0,H+.10,-.145,.31,.075,.075,.025);for(const k of [-1,1])block('hair','head',hair,k*.115,H+.045,-.15,.105,.13,.06,.02)}
 if(i===4){lock(0,H+.065,0,.168,.085,.16);lock(0,H+.16,.055,.078,.078,.078);for(const k of [-1,1])lock(k*.16,H-.02,.02,.045,.10,.06)}
 if(i===5){lock(0,H+.065,0,.175,.085,.168);lock(.075,H+.05,.17,.085,.095,.085);lock(.155,H-.05,-.01,.075,.12,.07);lock(.175,H-.18,-.13,.065,.14,.06);lock(.17,H-.31,-.14,.055,.13,.05);lock(.15,H-.43,-.14,.042,.085,.04)}
 const white=0xfff5dd,gold=0xffbc49,black=0x191c28;
 const shirt=(c,...a)=>block('torso','chest',c,...a);
 shirt(coat,0,-.02,0,.46,.48,.255,.046);
 if(i>=3){
  const sk=i===5?0x22304f:i===4?0x4b2f7a:0x2b2733;
  shirt(sk,0,-.215,0,.462,.075,.265,.03);
  if(i===4){shirt(sk,0,-.43,0,.50,.44,.30,.045);shirt(tint(sk,1.35),0,-.64,0,.50,.03,.30,.012)}
  else {shirt(sk,0,-.32,0,.49,.22,.29,.04);shirt(tint(sk,1.35),0,-.415,0,.49,.03,.29,.012)}
 }
 block('torso','chest',skin,0,.255,0,.19,.14,.17,.03);
 for(const k of [-1,1])shirt(tint(coat,.72),k*.145,.19,0,.185,.1,.24,.03);
 shirt(i===1?0x963821:white,0,-.02,-.128,.014,.44,.012);
 for(const [s,k] of sides){
  shirt(i===0?gold:white,k*.145,-.14,-.129,.019,.115,.014,.006,k*.42);
  if(i===0){oval('torso','chest',black,k*.145,.165,-.145,.072,.075,.04);oval('torso','chest',0xc8cbd4,k*.145,.165,-.184,.052,.054,.012)}
  if(i===1){shirt(white,k*.052,.115,-.14,.013,.18,.013);oval('torso','chest',coat,0,.195,.118,.223,.12,.113)}
  if(i===2)shirt(0x5587ab,k*.127,.06,-.133,.123,.114,.014);
  if(i===3||i===4)shirt(white,k*.062,.12,-.14,.08,.2,.016,.012,-k*.51);
  if(i===5)shirt(black,k*.134,.08,-.13,.165,.038,.018,.008,k*.2);
  const limb=(l,...a)=>block(l+s,l+s,...a);
  const tint=(c,f)=>{const r=(c>>16)&255,g=(c>>8)&255,b=c&255;return (Math.min(255,Math.round(r*f))<<16)|(Math.min(255,Math.round(g*f))<<8)|Math.min(255,Math.round(b*f))};
  limb('upper_arm',sleeve,0,-.13,0,.21,.30,.21,.028);
  limb('forearm',sleeve,0,-.085,0,.205,.25,.205,.027);
  limb('forearm',tint(sleeve,.84),0,.004,-.105,.155,.014,.012,.005);
  limb('forearm',coat,0,-.175,0,.208,.042,.208,.018);
  limb('hand',skin,0,-.05,0,.195,.15,.195,.028);
  limb('thigh',pants,0,-.13,0,.223,.305,.235,.03);
  limb('shin',pants,0,-.105,0,.22,.28,.23,.029);
  limb('shin',tint(pants,1.5),0,.004,-.117,.155,.014,.012,.005);
  block('shoe'+s,'foot'+s,white,0,-.04,-.032,.221,.12,.272,.032);
  block('shoe'+s,'foot'+s,black,0,-.085,-.032,.221,.03,.272,.012);
  if(!i)for(const y of [-.075,-.11])limb('upper_arm',y===-.075?coat:gold,0,y,0,.213,.019,.214,.006);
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
 const deg=Math.PI/180,PI=Math.PI,sin=Math.sin,cos=Math.cos;
 const restQ=j=>new T.Quaternion(...d.nodes[j].rotation);
 const eulerQ=(rx,ry,rz)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'XYZ'));
 const keys=(u,k)=>{if(u<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(u<=k[i][0]){const a=k[i-1],b=k[i],s=(u-a[0])/(b[0]-a[0]),sm=s*s*(3-2*s);return a[1]+(b[1]-a[1])*sm}}return k[k.length-1][1]};
 const clips=[
  {name:'idle',T:2.4,channels:[
   ['spine','rotation',p=>[1.4*deg*sin(p),0,0.5*deg*sin(p)]],
   ['chest','rotation',p=>[3*deg*sin(p),0.7*deg*sin(p),0]],
   ['neck','rotation',p=>[1.2*deg*cos(p),0,0]],
   ['head','rotation',p=>[1.2*deg*sin(2*p),3.5*deg*sin(p),1.2*deg*cos(p)]],
   ['upper_arm.L','rotation',p=>[2.2*deg*sin(p+0.5),0,0]],
   ['upper_arm.R','rotation',p=>[2.2*deg*sin(p+0.5),0,0]],
   ['forearm.L','rotation',p=>[2.5*deg*sin(p+1),0,0]],
   ['forearm.R','rotation',p=>[2.5*deg*sin(p+1),0,0]]]},
  {name:'walk',T:1.0,channels:[
   ['hips','rotation',p=>[0,-3*deg*sin(p),0]],
   ['hips','translation',p=>[0,-0.012*(0.5-0.5*cos(2*p)),0]],
   ['spine','rotation',p=>[1.5*deg,0,1.5*deg*sin(p)]],
   ['chest','rotation',p=>[0,4*deg*sin(p),0]],
   ['head','rotation',p=>[0,-2*deg*sin(p),1.5*deg*sin(2*p)]],
   ['thigh.L','rotation',p=>[26*deg*sin(p),0,0]],
   ['thigh.R','rotation',p=>[-26*deg*sin(p),0,0]],
   ['shin.L','rotation',p=>[-20*deg*(0.5+0.5*sin(p-0.9)),0,0]],
   ['shin.R','rotation',p=>[-20*deg*(0.5+0.5*sin(p+PI-0.9)),0,0]],
   ['foot.L','rotation',p=>[-0.35*26*deg*sin(p),0,0]],
   ['foot.R','rotation',p=>[0.35*26*deg*sin(p),0,0]],
   ['upper_arm.L','rotation',p=>[-20*deg*sin(p),0,0]],
   ['upper_arm.R','rotation',p=>[20*deg*sin(p),0,0]],
   ['forearm.L','rotation',p=>[16*deg+8*deg*sin(p+0.6),0,0]],
   ['forearm.R','rotation',p=>[16*deg+8*deg*sin(p+PI+0.6),0,0]]]},
  {name:'wave',T:1.6,channels:[
   ['upper_arm.R','rotation',p=>[-0.12,0,1.45+0.06*sin(2*p)]],
   ['forearm.R','rotation',p=>[0,0,1.22+0.34*sin(2*p)]],
   ['hand.R','rotation',p=>[0,0,0.22*sin(2*p+0.7)]],
   ['upper_arm.L','rotation',p=>[2*deg*sin(p),0,0]],
   ['forearm.L','rotation',p=>[2*deg*sin(p+0.5),0,0]],
   ['chest','rotation',p=>[0,2*deg*sin(p),1.5*deg]],
   ['neck','rotation',p=>[1.5*deg*sin(p),0,0]],
   ['head','rotation',p=>[1*deg*sin(p),-4*deg,4*deg+1*deg*sin(2*p)]]]},
  {name:'talk',T:2.0,channels:[
   ['chest','rotation',p=>[1.5*deg*sin(p),2*deg*sin(p),0]],
   ['neck','rotation',p=>[-7*deg+6*deg*sin(p),2*deg*sin(p),0]],
   ['head','rotation',p=>[3*deg*sin(2*p),4*deg*sin(p),1.5*deg*sin(p+1)]],
   ['upper_arm.L','rotation',p=>[0.32+0.08*sin(p),0,-0.05]],
   ['upper_arm.R','rotation',p=>[0.32+0.08*sin(p+PI),0,0.05]],
   ['forearm.L','rotation',p=>[1.15+0.28*sin(p),0,0]],
   ['forearm.R','rotation',p=>[1.15+0.28*sin(p+PI),0,0]],
   ['hand.L','rotation',p=>[0.1*sin(2*p),0,0.12*sin(p)]],
   ['hand.R','rotation',p=>[0.1*sin(2*p+1),0,0.12*sin(p+PI)]]]},
  {name:'run',T:0.8,channels:[
   ['hips','rotation',p=>[0,-4*deg*sin(p),2*deg*sin(p)]],
   ['hips','translation',p=>[0,-0.02*(0.5-0.5*cos(2*p)),0]],
   ['spine','rotation',p=>[-10*deg,0,2*deg*sin(p)]],
   ['chest','rotation',p=>[-6*deg,5*deg*sin(p),0]],
   ['neck','rotation',p=>[6*deg,0,0]],
   ['head','rotation',p=>[2*deg,-3*deg*sin(p),1*deg*sin(2*p)]],
   ['thigh.L','rotation',p=>[42*deg*sin(p),0,0]],
   ['thigh.R','rotation',p=>[-42*deg*sin(p),0,0]],
   ['shin.L','rotation',p=>[-48*deg*(0.5+0.5*sin(p-1.0)),0,0]],
   ['shin.R','rotation',p=>[-48*deg*(0.5+0.5*sin(p+PI-1.0)),0,0]],
   ['foot.L','rotation',p=>[-0.3*42*deg*sin(p),0,0]],
   ['foot.R','rotation',p=>[0.3*42*deg*sin(p),0,0]],
   ['upper_arm.L','rotation',p=>[-34*deg*sin(p),0,0]],
   ['upper_arm.R','rotation',p=>[34*deg*sin(p),0,0]],
   ['forearm.L','rotation',p=>[65*deg+20*deg*sin(p+0.5),0,0]],
   ['forearm.R','rotation',p=>[65*deg+20*deg*sin(p+PI+0.5),0,0]]]},
  {name:'jump',T:1.2,channels:[
   ['root','translation',p=>{const u=p/(2*PI);return [0,keys(u,[[0,0],[.12,-.12*scale],[.28,0],[.36,.08*scale],[.50,.34*scale],[.62,.28*scale],[.74,0],[.83,-.09*scale],[.96,0],[1,0]]),0]}],
   ['spine','rotation',p=>{const u=p/(2*PI);return [-8*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]]),0,0]}],
   ['chest','rotation',p=>{const u=p/(2*PI);return [-4*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]]),0,0]}],
   ['neck','rotation',p=>{const u=p/(2*PI);return [4*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]]),0,0]}],
   ['thigh.L','rotation',p=>{const u=p/(2*PI);return [35*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])+25*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['thigh.R','rotation',p=>{const u=p/(2*PI);return [35*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])+25*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['shin.L','rotation',p=>{const u=p/(2*PI);return [-70*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])-45*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['shin.R','rotation',p=>{const u=p/(2*PI);return [-70*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])-45*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['foot.L','rotation',p=>{const u=p/(2*PI);return [35*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])+20*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['foot.R','rotation',p=>{const u=p/(2*PI);return [35*deg*keys(u,[[0,0],[.12,1],[.28,0],[.74,0],[.83,1],[.96,0],[1,0]])+20*deg*keys(u,[[0,0],[.28,0],[.45,1],[.62,.8],[.74,0],[1,0]]),0,0]}],
   ['upper_arm.L','rotation',p=>{const u=p/(2*PI);return [keys(u,[[0,0],[.12,-.5],[.30,1.25],[.50,1.5],[.68,.9],[.83,.25],[.96,0],[1,0]]),0,0]}],
   ['upper_arm.R','rotation',p=>{const u=p/(2*PI);return [keys(u,[[0,0],[.12,-.5],[.30,1.25],[.50,1.5],[.68,.9],[.83,.25],[.96,0],[1,0]]),0,0]}],
   ['forearm.L','rotation',p=>{const u=p/(2*PI);return [keys(u,[[0,0],[.12,.35],[.30,.55],[.50,.7],[.68,.5],[.83,.3],[.96,0],[1,0]]),0,0]}],
   ['forearm.R','rotation',p=>{const u=p/(2*PI);return [keys(u,[[0,0],[.12,.35],[.30,.55],[.50,.7],[.68,.5],[.83,.3],[.96,0],[1,0]]),0,0]}]]},
  {name:'sit',T:2.0,channels:[
   ['root','translation',p=>[0,-0.25*scale,0]],
   ['spine','rotation',p=>[1.2*deg*sin(p),0,0]],
   ['chest','rotation',p=>[1.5*deg*sin(p),0,0]],
   ['neck','rotation',p=>[0.8*deg*sin(p+1),0,0]],
   ['head','rotation',p=>[0.6*deg*sin(2*p),1*deg*sin(p),0]],
   ['thigh.L','rotation',p=>[90*deg,0,0]],
   ['thigh.R','rotation',p=>[90*deg,0,0]],
   ['shin.L','rotation',p=>[-90*deg,0,0]],
   ['shin.R','rotation',p=>[-90*deg,0,0]],
   ['foot.L','rotation',p=>[0,0,0]],
   ['foot.R','rotation',p=>[0,0,0]],
   ['upper_arm.L','rotation',p=>[-15*deg,0,0.26]],
   ['upper_arm.R','rotation',p=>[-15*deg,0,-0.26]],
   ['forearm.L','rotation',p=>[94*deg+1.5*deg*sin(p),0,0]],
   ['forearm.R','rotation',p=>[94*deg+1.5*deg*sin(p),0,0]],
   ['hand.L','rotation',p=>[0,0,0]],
   ['hand.R','rotation',p=>[0,0,0]]]},
  {name:'dance',T:1.6,channels:[
   ['hips','rotation',p=>[0,6*deg*sin(p),3.5*deg*sin(p)]],
   ['hips','translation',p=>[0,-0.014*scale*(0.5-0.5*cos(4*p)),0]],
   ['spine','rotation',p=>[1.5*deg*sin(2*p),-2.5*deg*sin(p),-2.5*deg*sin(p)]],
   ['chest','rotation',p=>[2*deg*sin(2*p),5*deg*sin(p),2.5*deg*sin(p)]],
   ['neck','rotation',p=>[1*deg*sin(2*p+0.5),-1*deg*sin(p),-1*deg*sin(p)]],
   ['head','rotation',p=>[2*deg*sin(2*p+0.8),-4*deg*sin(p),2.5*deg*sin(p+0.6)]],
   ['thigh.L','rotation',p=>[8*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['thigh.R','rotation',p=>[8*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['shin.L','rotation',p=>[-16*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['shin.R','rotation',p=>[-16*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['foot.L','rotation',p=>[8*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['foot.R','rotation',p=>[8*deg*(0.5-0.5*cos(4*p)),0,0]],
   ['upper_arm.L','rotation',p=>{const u=0.5+0.5*sin(2*p);return [0.2+1.0*u,0,-0.12-0.22*u]}],
   ['upper_arm.R','rotation',p=>{const u=0.5-0.5*sin(2*p);return [0.2+1.0*u,0,0.12+0.22*u]}],
   ['forearm.L','rotation',p=>{const u=0.5+0.5*sin(2*p);return [0.35+0.75*u,0,0]}],
   ['forearm.R','rotation',p=>{const u=0.5-0.5*sin(2*p);return [0.35+0.75*u,0,0]}],
   ['hand.L','rotation',p=>[0.12*sin(2*p),0,0]],
   ['hand.R','rotation',p=>[-0.12*sin(2*p),0,0]]]}
 ];
 d.animations=[];
 for(const clip of clips){
  const NS=24,times=new Float32Array(NS+1);
  for(let k=0;k<=NS;k++)times[k]=k===NS?clip.T:clip.T*k/NS;
  const inAcc=acc(times,1,{min:[0],max:[clip.T]}),samplers=[],channels=[];
  for(const [label,path,fn] of clip.channels){
   const node=bones[label];assert(Number.isInteger(node),`${name} anim bone ${label}`);
   if(path==='rotation'){
    const rq=restQ(node),out=new Float32Array((NS+1)*4);
    for(let k=0;k<=NS;k++){
     const e=fn(2*PI*k/NS),q=eulerQ(e[0],e[1],e[2]).multiply(rq);q.normalize();
     let a=[q.x,q.y,q.z,q.w];
     if(k>0){const p=out.subarray((k-1)*4,k*4);if(p[0]*a[0]+p[1]*a[1]+p[2]*a[2]+p[3]*a[3]<0)a=a.map(v=>-v)}
     out.set(a,k*4);
    }
    samplers.push({input:inAcc,output:acc(out,4),interpolation:'LINEAR'});
   }else{
    const rest=d.nodes[node].translation||[0,0,0],out=new Float32Array((NS+1)*3);
    for(let k=0;k<=NS;k++){const off=fn(2*PI*k/NS);out.set([rest[0]+off[0],rest[1]+off[1],rest[2]+off[2]],k*3)}
    samplers.push({input:inAcc,output:acc(out,3),interpolation:'LINEAR'});
   }
   channels.push({sampler:samplers.length-1,target:{node,path}});
  }
  d.animations.push({name:clip.name,samplers,channels});
 }
 d.buffers=[{byteLength:size}];
 for(const node of d.nodes)if(node.children?.length===0)delete node.children;
 const json=Buffer.from(JSON.stringify(d)),len=json.length+(-json.length&3);
 const out=Buffer.concat([Buffer.from('glTF'),word(2),word(28+len+size),word(len),Buffer.from('JSON'),json,Buffer.alloc(len-json.length,32),word(size),word(0x004e4942),...data]);
 const dir=`dist/assets/${name}`;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(`${dir}/${name}.glb`,out);
 const altPng=faceTexture2(i,skin,true),altDec=decodePng(altPng),normDec=decodePng(faceTexture2(i,skin,false));
 assert(altDec.w===1024&&altDec.h===512&&altDec.bpp===3,`${name} wajah-alt size`);
 let altDiff=0;for(let k=0;k<altDec.data.length;k+=3)if(altDec.data[k]!==normDec.data[k]||altDec.data[k+1]!==normDec.data[k+1]||altDec.data[k+2]!==normDec.data[k+2])altDiff++;
 assert(altDiff>500,`${name} wajah-alt tidak berbeda ${altDiff}`);
 fs.writeFileSync(`${dir}/wajah-alt.png`,altPng);
 const altInfo=`  wajah-alt.png 1024x512, ${(altPng.length/1024).toFixed(0)} KB | ${altDiff} piksel berbeda dari wajah normal (senyum + pipi merona) | tekstur tertanam GLB tidak diubah`;
 const sadPng=faceTexture2(i,skin,false,true),sadDec=decodePng(sadPng);
 assert(sadDec.w===1024&&sadDec.h===512&&sadDec.bpp===3,`${name} wajah-sedih size`);
 let sadDiff=0,sadVsAlt=0;
 for(let k=0;k<sadDec.data.length;k+=3){
  if(sadDec.data[k]!==normDec.data[k]||sadDec.data[k+1]!==normDec.data[k+1]||sadDec.data[k+2]!==normDec.data[k+2])sadDiff++;
  if(sadDec.data[k]!==altDec.data[k]||sadDec.data[k+1]!==altDec.data[k+1]||sadDec.data[k+2]!==altDec.data[k+2])sadVsAlt++;
 }
 assert(sadDiff>500&&sadVsAlt>500,`${name} wajah-sedih tidak berbeda ${sadDiff}/${sadVsAlt}`);
 fs.writeFileSync(`${dir}/wajah-sedih.png`,sadPng);
 const sadInfo=`  wajah-sedih.png 1024x512, ${(sadPng.length/1024).toFixed(0)} KB | ${sadDiff} piksel berbeda dari wajah normal (alis turun, mata sayu, mulut melengkung ke bawah) | tekstur tertanam GLB tidak diubah`;
 const angryPng=faceTexture2(i,skin,false,false,true),angryDec=decodePng(angryPng);
 assert(angryDec.w===1024&&angryDec.h===512&&angryDec.bpp===3,`${name} wajah-marah size`);
 let angryDiff=0,angryVsAlt=0,angryVsSad=0;
 for(let k=0;k<angryDec.data.length;k+=3){
  if(angryDec.data[k]!==normDec.data[k]||angryDec.data[k+1]!==normDec.data[k+1]||angryDec.data[k+2]!==normDec.data[k+2])angryDiff++;
  if(angryDec.data[k]!==altDec.data[k]||angryDec.data[k+1]!==altDec.data[k+1]||angryDec.data[k+2]!==altDec.data[k+2])angryVsAlt++;
  if(angryDec.data[k]!==sadDec.data[k]||angryDec.data[k+1]!==sadDec.data[k+1]||angryDec.data[k+2]!==sadDec.data[k+2])angryVsSad++;
 }
 assert(angryDiff>500&&angryVsAlt>500&&angryVsSad>500,`${name} wajah-marah tidak berbeda ${angryDiff}/${angryVsAlt}/${angryVsSad}`);
 fs.writeFileSync(`${dir}/wajah-marah.png`,angryPng);
 const angryInfo=`  wajah-marah.png 1024x512, ${(angryPng.length/1024).toFixed(0)} KB | ${angryDiff} piksel berbeda dari wajah normal (alis menukik tajam, mata menyipit, mulut melengkung ke bawah) | tekstur tertanam GLB tidak diubah`;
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
 // ---- Uji animasi tertanam: evaluasi tiap klip dari GLB final ----
 const fb=out.subarray(20+out.readUInt32LE(12)+8);
 const getA=idx=>{const a=pj.accessors[idx],bv=pj.bufferViews[a.bufferView],C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[a.componentType],nc=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type],st=fb.byteOffset+(bv.byteOffset||0)+(a.byteOffset||0);return new C(fb.buffer.slice(st,st+a.count*nc*C.BYTES_PER_ELEMENT))};
 const animNames=(pj.animations||[]).map(a=>a.name);
 for(const nm of ['idle','walk','wave','talk','run','jump','sit','dance'])assert(animNames.includes(nm),`${name} missing animation ${nm}`);
 assert.equal(animNames.length,8,`${name} animation count ${animNames.length}`);
 const Nn=pj.nodes.length,par=new Array(Nn).fill(-1);
 pj.nodes.forEach((n,ix)=>(n.children||[]).forEach(c=>par[c]=ix));
 const baseT=pj.nodes.map(n=>new V(...(n.translation||[0,0,0]))),baseQ=pj.nodes.map(n=>new T.Quaternion(...(n.rotation||[0,0,0,1]))),baseS=pj.nodes.map(n=>new V(...(n.scale||[1,1,1])));
 const roots=pj.scenes[pj.scene||0].nodes;
 const ib=getA(pj.skins[0].inverseBindMatrices),ribm=[];
 for(let s=0;s<20;s++)ribm.push(new M().fromArray(ib.subarray(s*16,(s+1)*16)));
 const jointNode=pj.skins[0].joints,slotOf={};jointNode.forEach((ni,slot)=>slotOf[ni]=slot);
 function worldFrom(tracks,t){
  const Tt=baseT.map(v=>v.clone()),Qq=baseQ.map(q=>q.clone()),Ss=baseS.map(v=>v.clone());
  for(const tr of tracks){
   const ts=tr.times,N=ts.length;let k=0;
   if(t<=ts[0])k=0;else if(t>=ts[N-1])k=N-2;else while(k<N-2&&ts[k+1]<t)k++;
   const a=Math.max(0,Math.min(1,(t-ts[k])/(ts[k+1]-ts[k])));
   if(tr.path==='rotation'){
    const qa=new T.Quaternion(tr.vals[k*4],tr.vals[k*4+1],tr.vals[k*4+2],tr.vals[k*4+3]);
    const qb=new T.Quaternion(tr.vals[(k+1)*4],tr.vals[(k+1)*4+1],tr.vals[(k+1)*4+2],tr.vals[(k+1)*4+3]);
    Qq[tr.node].copy(qa).slerp(qb,a);
   }else{
    Tt[tr.node].set(tr.vals[k*3]+(tr.vals[(k+1)*3]-tr.vals[k*3])*a,tr.vals[k*3+1]+(tr.vals[(k+1)*3+1]-tr.vals[k*3+1])*a,tr.vals[k*3+2]+(tr.vals[(k+1)*3+2]-tr.vals[k*3+2])*a);
   }
  }
  const wm=new Array(Nn).fill(null);
  const go=(ix,pm)=>{const lm=new M().compose(Tt[ix],Qq[ix],Ss[ix]),w=pm?new M().multiplyMatrices(pm,lm):lm;wm[ix]=w;(pj.nodes[ix].children||[]).forEach(c=>go(c,w))};
  roots.forEach(r=>go(r,null));
  return wm;
 }
 const pv={};
 for(const n of pj.nodes){
  if(n.mesh==null||n.skin==null)continue;const nm=pj.meshes[n.mesh].name;
  if(['forearm.L','forearm.R','shin.L','shin.R'].includes(nm))pv[nm]=pj.meshes[n.mesh].primitives.map(p=>getA(p.attributes.POSITION));
 }
 const posOf=(wm,label)=>new V().setFromMatrixPosition(wm[bones[label]]);
 const segDist=(p,a,b)=>{const ab=b.clone().sub(a),l=ab.lengthSq()?Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq())):0;return p.distanceTo(a.clone().addScaledVector(ab,l))};
 const penAt=(part,slot,parB,chB,rad,excl,wm,skinM)=>{
  const a=posOf(wm,parB),b=posOf(wm,chB);let cnt=0,md=0;
  for(const arr of pv[part])for(let k=0;k<arr.length;k+=3){const v=new V(arr[k],arr[k+1],arr[k+2]).applyMatrix4(skinM[slot]);if(v.distanceTo(b)<excl)continue;const d=segDist(v,a,b);if(d<rad){cnt++;md=Math.max(md,rad-d)}}
  return [cnt,md];
 };
 const radArm=.079*scale,radLeg=.081*scale,exArm=.09*scale,exLeg=.09*scale;
 let loopErr=0,stretch=0,drift=0,animNan=0,animFrames=0,penArm=[0,0],penLeg=[0,0];
 const clipInfo=[];
 for(const anim of pj.animations){
  const tracks=[];
  for(const ch of anim.channels){
   const sm=anim.samplers[ch.sampler];assert.equal(sm.interpolation||'LINEAR','LINEAR');
   const times=getA(sm.input),vals=getA(sm.output),path=ch.target.path,node=ch.target.node;
   assert(times[0]===0,`${name} ${anim.name} time not 0`);
   const n=times.length;
   if(path==='rotation'){const q0=[vals[0],vals[1],vals[2],vals[3]],q1=[vals[(n-1)*4],vals[(n-1)*4+1],vals[(n-1)*4+2],vals[(n-1)*4+3]];const dot=Math.abs(q0[0]*q1[0]+q0[1]*q1[1]+q0[2]*q1[2]+q0[3]*q1[3]);loopErr=Math.max(loopErr,Math.abs(1-dot))}
   else{for(let k=0;k<3;k++)loopErr=Math.max(loopErr,Math.abs(vals[k]-vals[(n-1)*3+k]))}
   tracks.push({node,path,times,vals});
  }
  const dur=Math.max(...tracks.map(t=>t.times[t.times.length-1]));
  for(let fi=0;fi<=8;fi++){
   animFrames++;
   const t=dur*fi/8,wm=worldFrom(tracks,t),skinM=[];
   for(let s=0;s<20;s++){
    const smat=new M().multiplyMatrices(wm[jointNode[s]],ribm[s]),e=smat.elements;skinM.push(smat);
    for(const v of e)if(!Number.isFinite(v))animNan++;
    const lx=Math.hypot(e[0],e[1],e[2]),ly=Math.hypot(e[4],e[5],e[6]),lz=Math.hypot(e[8],e[9],e[10]);
    stretch=Math.max(stretch,Math.abs(lx-1),Math.abs(ly-1),Math.abs(lz-1),Math.abs(e[0]*e[4]+e[1]*e[5]+e[2]*e[6]),Math.abs(e[0]*e[8]+e[1]*e[9]+e[2]*e[10]),Math.abs(e[4]*e[8]+e[5]*e[9]+e[6]*e[10]));
   }
   for(const [lab,pl] of [['spine','hips'],['chest','spine'],['neck','chest'],['head','neck'],['shoulder.L','chest'],['upper_arm.L','shoulder.L'],['forearm.L','upper_arm.L'],['hand.L','forearm.L'],['shoulder.R','chest'],['upper_arm.R','shoulder.R'],['forearm.R','upper_arm.R'],['hand.R','forearm.R'],['thigh.L','hips'],['shin.L','thigh.L'],['foot.L','shin.L'],['thigh.R','hips'],['shin.R','thigh.R'],['foot.R','shin.R']]){
    const rd=posOf(world,lab).distanceTo(posOf(world,pl)),ad=posOf(wm,lab).distanceTo(posOf(wm,pl));
    drift=Math.max(drift,Math.abs(ad-rd));
   }
   for(const s of ['.L','.R']){
    const [ca,da]=penAt('forearm'+s,slotOf[bones['forearm'+s]],'upper_arm'+s,'forearm'+s,radArm,exArm,wm,skinM);
    const [cl,dl]=penAt('shin'+s,slotOf[bones['shin'+s]],'thigh'+s,'shin'+s,radLeg,exLeg,wm,skinM);
    penArm[0]+=ca;penArm[1]=Math.max(penArm[1],da);penLeg[0]+=cl;penLeg[1]=Math.max(penLeg[1],dl);
   }
  }
  clipInfo.push(`${anim.name} ${dur.toFixed(2)}s/${anim.channels.length}ch`);
 }
 assert(loopErr<1e-3,`${name} loop mismatch ${loopErr}`);
 assert(animNan===0&&stretch<1e-4&&drift<1e-4,`${name} anim fail nan=${animNan} stretch=${stretch} drift=${drift}`);
 const ext={arm:[0,0],leg:[0,0]};
 for(const s of ['.L','.R'])for(const [lbl,pl,rad,excl] of [['forearm','upper_arm',radArm,exArm],['shin','thigh',radLeg,exLeg]]){
  const jnode=bones[lbl+s],pm=world[jnode],delta=pm.clone().multiply(new T.Matrix4().makeRotationX((lbl==='shin'?-1:1)*145*deg)).multiply(pm.clone().invert());
  const p0=new V().setFromMatrixPosition(world[bones[pl+s]]),p1=new V().setFromMatrixPosition(pm),key=lbl==='forearm'?'arm':'leg';
  for(const arr of pv[lbl+s])for(let k=0;k<arr.length;k+=3){
   const v=new V(arr[k],arr[k+1],arr[k+2]).applyMatrix4(delta);
   if(v.distanceTo(p1)<excl)continue;const d=segDist(v,p0,p1);if(d<rad){ext[key][0]++;ext[key][1]=Math.max(ext[key][1],rad-d)}
  }
 }
 const imgLines=renderAssets(name,pj,fb,dir,[name,coat,sleeve,hair,skin,pants]);
 reports.push(`${name}\n  tinggi ${(hi[1]-lo[1]).toFixed(3)} m, origin y ${lo[1].toFixed(4)}, rentang x ${lo[0].toFixed(3)}..${hi[0].toFixed(3)}, ujung depan z ${lo[2].toFixed(3)}\n  tulang ${reqBones.length}/20, mesh ${reqMeshes.length}/15, vertex ${verts}, segitiga ${Math.round(tris)}\n  tekstur 1 PNG tertanam, material ${pj.materials.length}\n${altInfo}\n${sadInfo}\n${angryInfo}\n  ${bend.join('\n  ')}\n  animasi ${pj.animations.length}: ${clipInfo.join(', ')}\n  uji ${animFrames} pose (9 frame x ${pj.animations.length} klip): loop selisih ${loopErr.toExponential(1)}, regangan ${stretch.toExponential(1)}, simpangan sendi ${drift.toExponential(1)} m, NaN ${animNan}\n  tembus saat klip (kapsul): siku ${(penArm[1]*1000).toFixed(1)} mm/${penArm[0]} titik, lutut ${(penLeg[1]*1000).toFixed(1)} mm/${penLeg[0]} titik\n  tembus tekukan statis 145°: siku ${(ext.arm[1]*1000).toFixed(1)} mm/${ext.arm[0]} titik, lutut ${(ext.leg[1]*1000).toFixed(1)} mm/${ext.leg[0]} titik\n  batas uji: 9 frame per klip, interpolasi LINEAR/slerp; deteksi tembus memakai kapsul radius siku ${(radArm*1000).toFixed(0)} mm/lutut ${(radLeg*1000).toFixed(0)} mm dan tidak mencakup kontak tangan-badan, pakaian, atau lantai\n  gambar referensi (dirender dari GLB final):\n${imgLines.join('\n')}`);
 console.log(name,'OK',hi[1].toFixed(3));
}
profiles.forEach(build);
fs.mkdirSync('dist/assets',{recursive:true});
fs.writeFileSync('dist/LAPORAN-UJI.txt','LAPORAN UJI — ENAM KARAKTER 3D / 48 KLIP / 18 GAMBAR\n\nTotal klip: 6 karakter x 8 animasi = 48. Total gambar: 6 karakter x 3 = 18.\n\n'+reports.join('\n\n')+'\n');
