// Jointed clothing profiles with shaped sections and baked rim light.
import {group,use,seal,texture,quad,beam,box,tint,blend,PI,TAU,sin,cos,clamp} from './render.js'
import {art} from './materials.js'
let emblem;
export function buildInsignia(){
 emblem=texture(480,480,(p,w,h)=>{
  if(art.tiger)p.drawImage(art.tiger,0,0,w,h);
  else{p.fillStyle='#17151e';p.fillRect(0,0,w,h);p.font='95px Brush';p.fillStyle='#ffd066';p.fillText('SC',140,260)}
 })
}
const ink=0x10101b,white=0xe1dbca,gold=0xf9aa46;
const pal=[0xbc7856,0x965537,0xcd8261,0x73412e,0xf4b38b];
const sets=[0x181925,0x3b7693,0xa53a48,0xffbb38,0xe4ddcb,0x4b385b,0xcc5d32,0xb72741,0x372832,0x242b44];
function shade(c,x,y,z,shine=.22){
 const l=.35*x+.53*y-.86*z;
 let k=.745+Math.max(-.19,l*.41)+.19*y;
 let rim=clamp((Math.abs(x)*.9-y*.07+Math.max(0,-z)*.48-.74)*4,0,1);
 let a=blend(tint(c,k),0x6e7192,.055+(.5+.5*x)*.046);
 return blend(a,0xffac65,Math.min(.65,shine*(rim*(.67+x*.34)+Math.max(0,l-.1)*.34)))
}
// Each section contains height, two radii, depth offset, and horizontal shift.
function form(rings,c,n=12,glint=.21,wrinkle=0){
 let prev,band=0;
 for(let [y,w,d,z=0,x=0] of rings){
  let pts=[];
  for(let j=0;j<n;j++){
   let a=TAU*j/n,fold=1+wrinkle*(sin(a*5+y*57)*.47+sin(a*3-y*39)*.5);
   pts.push([x+sin(a)*w*fold,y+wrinkle*.14*sin(a*2+y*14),z+d*cos(a)*fold])
  }
  if(prev){
   let a=rings[band-1],slope=clamp(((a[1]-w)+(a[2]-d))*.5/Math.max(.02,y-a[0]),-1,1);
   for(let j=0;j<n;j++){
    let b=(j+1)%n,u=TAU*(j+.5)/n;
    let k=shade(Array.isArray(c)?c[band-1]||c.at(-1):c,sin(u),slope,cos(u),glint);
    if(wrinkle)k=tint(k,1+wrinkle*sin(u*4+band*4));
    quad(prev[j],prev[b],pts[b],pts[j],k)
   }
  }
  prev=pts;band++
 }
}
function limb(a,b,rings,c,n=9,shine=.19){
 let [x,y,z]=b.map((v,i)=>v-a[i]),l=Math.hypot(x,y,z)||1;
 x/=l;y/=l;z/=l;
 let m=Math.hypot(z,y)||1,X=[m,-x*y/m,-x*z/m],Y=[0,z/m,-y/m],prev;
 for(let i=0;i<rings.length;i++){
  let [t,rx,ry=rx,fold=0]=rings[i],p=a.map((v,k)=>v+(b[k]-v)*t),pts=[];
  for(let j=0;j<n;j++){
   let u=j*TAU/n,d=1+fold*sin(j*4+i*3.4);
   pts.push(p.map((v,k)=>v+d*(X[k]*rx*sin(u)+Y[k]*ry*cos(u))))
  }
  if(prev)for(let j=0;j<n;j++){
    let k=(j+1)%n,u=(j+.5)*TAU/n,c0=Array.isArray(c)?c[i-1]||c.at(-1):c;
    let normal=X.map((v,m)=>v*sin(u)+Y[m]*cos(u));
    let lum=1+clamp((rings[i-1][1]-rx)*6,-.18,.2)+fold*sin(j*2+i);
    quad(prev[j],pts[j],pts[k],prev[k],shade(tint(c0,lum),...normal,shine))
  }
  prev=pts
 }
}
function ball(x,y,z,w,h,d,c,n=10){
 form([[-1,.04],[-.65,.76],[0,1],[.62,.79],[1,.04]].map(([k,s])=>[y+h*k,w*s,d*s,z,x]),c,n,.14)
}
function cord(a,b,r,c){beam(a,b,r,c,5)}
function head(idx,skin,armed,bob,n){
 let h=1.686+bob,z=armed?-.088:-.033;
 form([[h-.125,.053,.084,z-.015],[h-.083,.086,.103,z-.005],[h-.014,.092,.107,z],[h+.052,.093,.11,z],[h+.09,.076,.09,z],[h+.12,.006,.005,z]],skin,n,.13);
 for(let s of [-1,1])ball(s*.093,h-.028,z+.004,.017,.036,.023,skin,7);
 if(!idx||!armed){
  const hair=idx===3?0x472327:0x221a22;
  form([[h-.091,.06,.036,z+.063],[h-.058,.087,.057,z+.046],[h-.017,.097,.073,z+.039],[h+.028,.102,.104,z+.009],[h+.075,.096,.107,z+.008],[h+.104,.083,.091,z],[h+.125,.041,.058,z-.018],[h+.126,0,0,z]], [0x483136,0x34252b,hair,hair,hair,0x281f26,hair],n,.13,.037);
  for(let i=0;i<(idx?4:12);i++){
   let a=(i/(idx?3:11)-.5)*.166;
   let y=h+.111-.049*(a/.09)**2;
   limb([a,y-.032,z-.091],[a+.019,y-.007,z+.053],[[0,.012],[.2,.023],[.58,.025],[1,.004]],i%3?0x19171e:0x2a2024,6,.125)
  }
  if(idx===3)ball(0,h+.049,z+.133,.066,.079,.076,hair);
  for(let s of [-1,1]){
   box(s*.039,h-.021,z-.102,.049,.011,.014,0x372430);
   box(s*.04,h+.003,z-.103,.058,.011,.016,0x321f23)
  }
  if(!idx){
   for(let s of [-1,1]){
    ball(s*.048,h-.012,z-.104,.05,.036,.024,0x151526);
    cord([0,h+.006,z-.123],[s*.09,h+.003,z-.106],.006,gold);
    cord([s*.09,h+.003,z-.106],[s*.1,h-.008,z+.018],.006,ink)
   }
   for(let s of [-1,1])ball(.105*s,h-.056,z+.014,.009,.009,.009,gold,7)
  }
  ball(0,h-.045,z-.107,.018,.032,.026,skin,7)
 }else{
  const mask=idx===9?0x1b2644:idx===8?0x372631:0x301820;
  form([[h-.139,.087,.082,z],[h-.099,.098,.107,z],[h-.039,.098,.108,z],[h+.014,.102,.116,z],[h+.091,.091,.103,z],[h+.129,.025,.033,z],[h+.131,0,0,z]], [mask,idx===9?mask:0xc01d3e,mask,mask,mask,mask],n,.17);
  box(0,h-.013,z-.11,.162,.05,.041,ink);
  box(0,h-.008,z-.132,.143,.018,.006,idx===9?0x6bc4eb:0xff8b43);
  if(idx!==7)form([[h+.016,.109,.126,z],[h+.04,.125,.142,z],[h+.102,.098,.109,z],[h+.14,.04,.066,z],[h+.144,0,0,z]],idx===9?0x202338:0x53403a,n)
 }
}
export function actorModel(idx,frame,armed,detail=true){
 const g=use(group());g.r=2.4;
 const main=idx===0,n=detail?16:8,coat=sets[idx],skin=pal[idx%5],jeans=main?0x303446:idx===4?0x567488:0x202131;
 const stride=frame===0?0:sin((frame-1)*TAU/12),bob=frame===0?0:Math.abs(stride)*.029,phase=frame===0?0:cos((frame-1)*TAU/12);
 const lean=armed?-.063:0;
 form([[.803+bob,.14,.111],[.86+bob,.181,.132,.01],[.98+bob,.164,.127],[1.018+bob,.146,.11]],jeans,n,.089);
 for(let s of [-1,1]){
  let lift=Math.max(0,s*phase),z=s*stride*.322+(frame===0&&armed?s*.107:0);
  let hip=[s*.092,.886+bob,0],knee=[s*.113,.499+lift*.073,-.052+z*.51-lift*.135],boot=[s*.135,.119+lift*.189,z+lift*.123];
  limb(hip,knee,[[0,.084,.115],[.2,.098,.119],[.5,.094,.108,.04],[.74,.077,.095,.035],[.83,.085,.09,.06],[.9,.078,.089,.07],[1.07,.074,.076]],jeans,detail?11:7,.105);
  limb(knee,boot,[[-.11,.066],[.04,.077,.083,.07],[.11,.068,.072],[.24,.078,.08,.05],[.47,.072,.081,.05],[.69,.064,.069],[.75,.071,.071,.07],[.81,.065,.071,.1],[.91,.072,.076,.06],[1,.059,.068]],jeans,detail?11:7,.095);
  let [x,y,d]=boot;y-=.119;
  form([[.008,.068,.133,-.05],[.035,.071,.151,-.056],[.051,.071,.152,-.056],[.08,.067,.145,-.054],[.104,.064,.106,-.02],[.165,.062,.076,.002],[.177,.055,.064,0]].map(([h,w,l,u])=>[h+y,w,l,d+u,x]),[idx?0x3e3740:0xc7ab8f,white,ink,0x2f2c36,ink,0x544440],detail?11:7,.115);
  if(detail){
   box(x,y+.098,d+.079,.075,.036,.015,main?0xaa4432:ink);
   for(let j=0;j<3;j++)cord([x-.043,y+.137-j*.013,d-.067-j*.02],[x+.043,y+.137-j*.013,d-.067-j*.02],.004,main?white:ink)
  }
  if(armed&&!main){
   box(s*.176,.739+bob,z*.15,.069,.174,.184,0x292531);
   box(s*.178,.799+bob,z*.15,.081,.056,.19,0x52414b);
   ball(knee[0],knee[1],knee[2]-.049,.078,.091,.051,0x171926,7)
  }
 }
 form([[1.392+bob,.087,.093,lean],[1.606+bob,.068,.072,lean]],skin,n);
 let top=main?0x1e2028:coat;
 let body=[[.91,.18,.136,.016],[.94,.188,.139,.017],[.962,.188,.142,.017],[.983,.191,.143,.016],[1.011,.203,.159,.016],[1.048,.211,.162,.014],[1.082,.201,.159,.01],[1.15,.203,.16,.002],[1.28,.218,.175,lean*.37],[1.372,.247,.175,lean*.6],[1.431,.25,.135,lean*.75],[1.475,.18,.123,lean*.86],[1.502,.114,.095,lean]];
 form(body.map(([y,w,d,z])=>[y+bob,w,d,z]),main?[ink,0xd1ae74,ink,0x272329,top,0x191922,top,top,top,0x272834,top,ink]:coat,n,main?.32:.16,.032);
 if(main){
  const point=(u,v)=>{
   let k=u*2-1;
   return [.18*k,1.429+bob-v*.364,.15+v*.04-.075*k*k+.016*sin(PI*v)]
  };
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
   let u=i/10,v=j/6,U=(i+1)/10,V=(j+1)/6,[x,y,r,b]=emblem;
   quad(point(u,v),point(U,v),point(U,V),point(u,V),tint(0xffffff,1-.07*Math.abs(2*u-1)),[x+(r-x)*u,y+(b-y)*v,x+(r-x)*U,y+(b-y)*V])
  }
  for(let s of [-1,1]){
   cord([s*.12,1.468+bob,.037],[s*.247,1.427+bob,.039],.009,0xf79c4a);
   cord([s*.199,1.069+bob,.06],[s*.221,1.337+bob,.071],.006,0x774645)
  }
  cord([0,1.031+bob,-.146],[0,1.374+bob,-.216],.008,0xbf8b53)
 }
 if(armed&&!main){
  let trim=idx===9?0x334c75:idx===8?0xe58541:0xf52d4c;
  form([[1+bob,.194,.152],[1.079+bob,.209,.18],[1.327+bob,.242,.192,-.039],[1.39+bob,.22,.172,-.05]],0x23212e,10,.12);
  for(let s of [-1,1]){
   cord([s*.13,1.46+bob,-.132],[s*.115,1.19+bob,-.227],.039,trim);
   box(s*.105,1.167+bob,-.205,.15,.152,.069,0x38313c);
   box(s*.105,1.208+bob,-.246,.153,.027,.016,0x564755)
  }
  box(0,1.327+bob,-.233,.181,.042,.016,trim)
 }
 form([[1.466+bob,.128,.124,lean],[1.502+bob,.134,.123,lean],[1.524+bob,.13,.126,lean],[1.534+bob,.121,.12,lean],[1.55+bob,.113,.103,lean],[1.552+bob,.082,.089,lean]], [ink,main?0xebb269:coat,ink,coat,ink],n);
 for(let s of [-1,1]){
  let shoulder=[s*.218,1.394+bob,lean*.55],elbow=[s*.283,1.109+bob,-s*stride*.14],hand=[s*.275,.887+bob,-.135-s*stride*.27];
  if(armed){elbow=s>0?[.392,1.208+bob,-.182]:[-.124,1.179+bob,-.316];hand=[.339+s*.023,1.392,s>0?-.531:-.796]}
  let sleeve=main?0xa03529:coat;
  ball(...shoulder,.101,.095,.097,sleeve,detail?12:7);
  limb(shoulder,elbow,[[-.13,.089],[.08,.102,.098,.034],[.24,.097,.091],[.33,.094,.092],[.4,.094,.091],[.53,.088,.089,.045],[.72,.081,.08,.04],[.94,.079,.082,.09],[1.1,.069]],main?[sleeve,sleeve,0xc34b2a,0xffc469,ink,sleeve,sleeve,0x7f2a29]:sleeve,detail?12:7,.24);
  limb(elbow,hand,[[-.079,.062],[.06,.079,.079,.023],[.14,.074,.076,.1],[.36,.075,.076],[.53,.07,.076,.065],[.75,.062,.072,.058],[.828,.068,.071],[.863,.055],[.914,.054],[.988,.049]],main?[sleeve,sleeve,0x842526,sleeve,sleeve,sleeve,ink,0xe7b676,ink]:armed?coat:skin,detail?11:7,.18);
  ball(...hand,.052,.068,.054,armed?ink:skin,detail?10:6)
 }
 head(idx,skin,armed,bob,n);
 return seal(g)
}
