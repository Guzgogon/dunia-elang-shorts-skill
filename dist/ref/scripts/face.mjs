const {min,max,hypot,abs,pow}=Math
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
export function face(col,x,y,z,home=false){
 if(z<=0)return col
 let u=abs(x)-53,v=y+3
 if(abs(x)<26&&abs(y+72)<13){
  let a=abs(x),dy=home?y+71+.018*a*a:y+72+.002*a*a
  if(abs(dy)<2.55-.0019*a*a)return [44,19,25]
 }
 let b=u+2
 if(abs(b)<43){
  let t=(b+48)/96,mid=home?54-b*.24:58+.087*b-b*b*.003
  if(abs(y-mid)<(home?10.6:10)*(1-.63*t*t)*clamp((43-abs(b))*.55))return [35,21,31]
 }
 let lid=home?23-u*.16-u*u*.004:27-.055*u-.006*u*u,base=-31+.006*u*u
 if(abs(u)<42&&v<lid+6&&v>lid-5+max(0,abs(u)-36)*.68)return [24,16,27]
 if(v<lid&&v>base&&abs(u)<36+v*.14-.008*v*v){
  let t=clamp((-v+9)/42),k=hypot((u+5)/(home?19.8:22.3),(v-3)/35)
  col=mix([235,229,242],[255,254,255],clamp(t+.14))
  if(u>32+v*.14-.008*v*v)col=[41,21,30]
  if(k<1){
   col=mix([9,15,28],[109,163,215],pow(t,2.18))
   if(k>.90)col=mix(col,[3,5,17],.75)
   if(hypot(u+6,v-4)<13)col=mix(col,[6,8,18],.79)
   if(hypot(u+12.5,v-10.5)<5.6)col=[255,255,255]
   if(hypot((u+4)*.6,v+26)<2.1)col=[180,223,255]
  }
  if(v>lid-10)col=mix(col,[36,19,32],.28*clamp((v-lid+10)/6))
  if(home&&v<base+3)col=mix(col,[183,229,254],.67)
 }
 return col
}
