import {sportBody,coachwork} from './coupe.js'
import {actorModel,buildInsignia} from './cast.js'
import {TAU,PI,sin,cos,clamp,cam,group,use,seal,batch,draw,box,quad,tri,disc,beam,floor,tint,blend,texture} from './render.js'
const black=0x161525,rubber=0x201c2b,chrome=0xccd5df,glass=0x273556;
export const colors=[0xf52b36,0x21bec3,0xffb123,0xfff3dd,0x504277,0x477fe0,0xe75487,0x43465a,0x98dc6e,0xb87ae4];
let plate,security,patrol,glassTex,stamp,carCache={},wheel,lights=[],shadow,flame,loot;
function model(r=4){let g=use(group());g.r=r;return g}
function circle(x,y,z,r,c,axis=0,n=14){
 for(let i=0;i<n;i++){
  let v=a=>axis===0?[x,y+r*cos(a),z+r*sin(a)]:[x+r*cos(a),y+r*sin(a),z];
  tri([x,y,z],v(i*TAU/n),v((i+1)*TAU/n),c)
 }
}
function panel(x,y,z,w,h,c,t){
 quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,t)
}
function ring(Y,W,B,F,N=.15){
 return [[-W+N,Y,F],[W-N,Y,F],[W,Y,F+N],[W,Y,B-N],[W-N,Y,B],[-W+N,Y,B],[-W,Y,B-N],[-W,Y,F+N]]
}
function connect(a,b,c,light=1){
 for(let i=0;i<8;i++){
  let j=(i+1)%8;
  quad(a[i],a[j],b[j],b[i],tint(c,[1.03,1.08,1,.94,.87,.73,.78,.86][i]*light))
 }
}
function cap(v,c){for(let i=1;i<7;i++)tri(v[0],v[i],v[i+1],c)}
function carModel(type,num,lod){
 let c=type===2?0x25283d:colors[num],sport=type===0,police=type===2;
 let g=model(),w=sport?1.095:1.035,high=sport?.91:1.04,end=sport?2.31:2.18,front=-end;
 let hi=blend(c,0xffdfab,.23),deep=tint(c,.57);
 let a=ring(.18,w-.06,end-.1,front+.1),b=ring(.33,w,end,front),d=ring(high-.14,w,end-.012,front+.06),e=ring(high,w-.055,end-.08,front+.18);
 connect(a,b,black);connect(b,d,c);connect(d,e,hi);cap(e,tint(c,1.06));
 let H=sport?1.37:1.62,top=ring(H,.823,.61,-.49,.1),sill=ring(high,w-.107,1.54,-1.39,.18);
 connect(sill,top,glass);cap(top,hi);
 quad(top[5],top[4],sill[4],sill[5],0xffffff,glassTex);
 quad(top[1],top[0],sill[0],sill[1],0xffffff,glassTex);
 for(let i of [0,1,4,5,6,3])beam(sill[i],top[i],.049,c,4);
 for(let s of [-1,1]){
  let x=w*s;
  if(!sport)box(s*(w+.001),.675,0,.026,.7,2.17,police?0xf5f5e7:c);
  if(police)quad([x*1.02,1,s*.94],[x*1.02,1,-s*.94],[x*1.02,.42,-s*.94],[x*1.02,.42,s*.94],0xffffff,patrol);
  beam([s*(w-.1),high,.18],[s*.82,H,.18],.046,black,4);
  box(x*.987,high+.058,-.85,.35,.049,.103,black);
  box(x*1.128,high+.09,-.85,.237,.146,.27,c);
  box(x*1.128,high+.09,-.71,.192,.09,.035,0x8f9fba);
  for(let z of [-1.46,1.45]){
   if(!lod){
    for(let j=0;j<10;j++){
     let pt=(i,r)=>[s*(w+.014),.362+sin(i*PI/10)*r,z+cos(i*PI/10)*r];
     quad(pt(j,.4),pt(j+1,.4),pt(j+1,.457),pt(j,.457),j<6?hi:deep)
    }
   }
   circle(s*(w+.018),.36,z,.415,black,0,12)
  }
  box(x,.25,0,.077,.18,2.15,deep);box(x,.33,0,.078,.047,2.1,hi);
  box(x,.74,.39,.06,.055,.26,black);
  if(sport){
   for(let k=0;k<3;k++)box(x*1.01,.45+k*.079,.82,.028,.053,.38,black);
   box(x*.81,.97,.95,.129,.12,.91,c);
  }
  box(s*.64,.617,front+.08,.55,.182,.139,black);
  box(s*.64,.623,front+.002,.476,.118,.03,0xfff7c8);
  box(s*.85,.48,front+.008,.137,.057,.027,0xff9131)
 }
 // rear fascia and light housings
 box(0,high-.219,end-.013,1.965,.317,.077,black);
 box(0,high-.387,end-.015,2.014,.055,.096,deep);
 box(0,high-.433,end-.011,1.962,.08,.1,c);
 box(0,.307,end-.057,1.95,.192,.12,black);
 for(let s of [-1,1]){
  let x=s*.652;
  box(x,high-.215,end+.027,.608,.216,.074,0x7d1528);
  for(let k=0;k<(sport?2:1);k++){
   box(x,high-(sport?.153:.207)-k*.11,end+.069,.545,sport?.063:.13,.022,0xff2043);
   box(x,high-(sport?.15:.2)-k*.11,end+.082,.485,.021,.018,0xff9181)
  }
  box(s*.93,high-.21,end+.083,.053,.175,.024,0xff8d29);
  if(!lod){
   for(let l of [0,1]){
    let X=s*(.67+l*.169);
    beam([X,.239,end-.22],[X,.239,end+.08],.086,0x9aa8b4,10);
    circle(X,.239,end+.082,.086,chrome,1);circle(X,.239,end+.085,.065,0x100e19,1)
   }
   for(let z of [-1.46,1.45])box(.833*s,.185,z,.429,.276,.586,rubber);
   box(s*.71,.386,end+.037,.32,.043,.044,0xfe3e3e);
   if(sport){
    box(s*.778,1.056,end-.42,.084,.275,.237,black);
    box(s*1.015,1.184,end-.44,.057,.192,.42,deep)
   }
  }
 }
 if(sport){
  for(let k=0;k<6;k++)box(0,high+.026,1.55+k*.098,1.39,.041,.059,black);
  box(0,1.181,end-.42,2.086,.066,.285,black,0x38334a);
  box(0,1.186,end-.265,2.07,.033,.048,c);
  box(0,high+.037,end-.124,1.96,.055,.17,hi);
  box(0,high+.046,end-.026,1.89,.035,.025,0xff4950)
 }
 if(police){
  box(0,H+.046,0,1.49,.1,.43,black);
  box(-.422,H+.15,0,.609,.145,.39,0xff2438);box(.422,H+.15,0,.609,.145,.39,0x3d78fc)
 }
 box(0,high-.218,end+.034,.563,.276,.045,black);
 panel(0,high-.218,end+.062,.504,.236,0xffffff,plate);
 box(0,.323,front+.015,1.77,.178,.061,black);
 box(0,.24,front-.034,2.089,.075,.08,rubber);
 if(!lod){
  box(0,high+.02,-1.739,.7,.04,.19,deep);box(0,high+.048,-1.739,.612,.021,.127,black);
  for(let s of [-1,1])box(.71*s,high+.019,-1.754,.031,.038,.53,hi);
  for(let j=-2;j<=2;j++)box(j*.188,.221,end-.06,.055,.126,.19,0x363049);
  box(0,high-.12,end+.055,.079,.035,.018,0xffc149)
 }
 return seal(g)
}
function makeWheel(){
 wheel=model(1);
 beam([-.202,0,0],[.202,0,0],.357,rubber,18);
 for(let s of [-1,1]){
  let x=s*.204;
  circle(x,0,0,.359,0x12121f,0,20);circle(x*1.01,0,0,.271,chrome,0,18);circle(x*1.03,0,0,.244,black,0,18);
  for(let i=0;i<6;i++){
   let v=(k,r)=>[x*1.04,cos(k)*r,sin(k)*r],a=i*TAU/6;
   quad(v(a-.5,.048),v(a+.5,.048),v(a+.21,.254),v(a-.061,.254),0x9191ac)
  }
  circle(x*1.05,0,0,.079,0xe7c4ab)
 }
 seal()
}
export function buildModels(){
 plate=texture(256,128,(p,w,h)=>{
  p.fillStyle='#fff1c3';p.fillRect(0,0,w,h);p.fillStyle='#ec3756';p.font='29px Brush';p.textAlign='center';p.fillText('Sunbreak',128,31);p.font='83px Label';p.fillStyle='#282545';p.fillText('RUSH 01',128,108,230)
 });
 security=texture(512,132,(p,w,h)=>{
  p.fillStyle='#344158';p.fillRect(0,0,w,h);p.fillStyle='#ffbb32';p.font='74px Race';p.textAlign='center';p.fillText('ATLAS',256,72);
  p.fillStyle='#f4ece1';p.font='29px Label';p.fillText('C A S H    T R A N S I T',256,111)
 });
 patrol=texture(256,90,(p,w,h)=>{p.fillStyle='#ffffef';p.fillRect(0,0,w,h);p.fillStyle='#172449';p.textAlign='center';p.font='80px Race';p.fillText('POLICE',128,73)});
 glassTex=texture(256,128,(p,w,h)=>{
  let g=p.createLinearGradient(50,0,42,h);g.addColorStop(0,'#464578');g.addColorStop(.4,'#24365b');g.addColorStop(1,'#151831');
  p.fillStyle=g;p.fillRect(0,0,w,h);p.fillStyle='#a0cdff22';p.beginPath();p.moveTo(0,0);p.lineTo(249,0);p.lineTo(0,79);p.fill();
  p.fillStyle='#f6ad9340';for(let k=0;k<7;k++)p.fillRect(0,k*16,w,1)
 });
 coachwork();buildInsignia();makeWheel();buildGear();
 shadow=model();disc(-.26,.052,.17,1.58,2.53,0x3d3648);disc(0,.057,.129,1.342,2.47,0x252237);seal();
 for(let i of [-1,1]){let light=model();box(.42*i,1.78,0,.65,.17,.442,i===1?0x67dbff:0xff5641,0xffffff);lights.push(seal())}
 flame=model();for(let s of [-1,1]){beam([s*.76,.265,2.32],[s*.76,.29,3.59],.136,0x00cfff,6,.02);beam([s*.76,.268,2.42],[s*.76,.277,3.1],.153,0xc3ffff,6,.03)}seal();
 loot=model(2);box(0,0,0,.982,.674,.413,0xffbf28);box(0,.394,0,.397,.127,.206,0x603342);
 for(let s of [-1,1])box(s*.286,0,0,.103,.68,.42,0x6a3541);seal();
 stamp=model();disc(0,.046,0,.4,.42,0x41374b);seal()
}
export function drawCar(q,t,player=false,boost=false){
 let {x,z,a,type,color,y=0}=q,dx=x-cam.x,dz=z-cam.z,dist=Math.hypot(dx,dz);
 if(dist>150)return;
 let lod=dist>23&&!player,k=[type,color,lod].join('-');
 if(!carCache[k])carCache[k]=type===3?truckModel():type===0&&!lod?sportBody(colors[color],plate):carModel(type,color,lod);
 if(dist>35)draw(shadow,x,0,z,a);
 draw(carCache[k],x,y,z,a);
 if(!lod){
  for(let s of [-1,1])for(let l of [-1,1]){
   let X=s*(type?.926:.96),Z=l*1.455;
   draw(wheel,x+X*cos(a)-Z*sin(a),y+.366,z+X*sin(a)+Z*cos(a),a+(l<0?(q.turn||0)*.29:0))
  }
 }
 if(type===2)draw(lights[(t*7|0)%2],x,y,z,a);
 if(boost)draw(flame,x,y,z,a)
}
export function drawHuman(q,t,shoot=false,weapon=null){
 let far=Math.hypot(q.x-cam.x,q.z-cam.z);
 if(far>(q.armed?148:69))return;
 let armed=weapon!==null||!!q.armed,idx=q.skin||0,frame=q.moving?1+Math.floor(t*(q.fast?27:17))%12:0;
 let hi=far<26&&(armed||far<12);
 if(!hi&&frame)frame=1+Math.floor((frame-1)/3)*3;
 let sidewalk=q.x>10.2||(q.x<-10.2&&Math.abs(q.x-Math.round(q.x/100)*100)>10.2&&Math.abs(q.z-Math.round(q.z/100)*100)>10.2);
 let elevation=sidewalk?.175:0;
 if(elevation||far>35)draw(stamp,q.x,elevation,q.z,q.a);
 let y=elevation+(q.y||0)+(q.moving?.035*Math.abs(sin(t*9)):0);
 let k=[idx,frame,hi,armed].join('/');
 if(!fighters[k])fighters[k]=actorModel(idx,frame,armed,hi);
 draw(fighters[k],q.x,y,q.z,q.a);
 if(armed)draw(guns[weapon??q.weapon],q.x-.014*cos(q.a),y+(shoot?.016:0),q.z-.014*sin(q.a),q.a)
}
export function drawCase(q,t){draw(loot,q.x,.87+.135*sin(t*3),q.z,t*1.5)}

const guns=[],fighters={},gear={};
function buildGear(){
 for(let i=0;i<6;i++){
  let g=model(2),x=.38,dark=0x242237,trim=0x565773,accent=[0xcbd3e1,0xf6b647,0xad683b,0xf49544,0x5dd2d8,0xe85a41][i];
  let length=[.82,1.02,1.5,1.45,1.8,1.62][i];
  if(i===5){
   beam([x,1.51,-.12],[x,1.51,-1.5],.123,0x4f6e55,9);
   for(let z of [-.15,-.56,-1.26])beam([x,1.51,z],[x,1.51,z-.08],.153,dark,10);
   beam([x,1.51,-1.52],[x,1.51,-1.87],.178,0xd25939,8,.01);
   box(x,1.668,-.604,.064,.17,.073,dark);
  }else{
   box(x,1.478,-.61,.139,.148,i===0?.372:.574,dark);
   box(x,1.535,-.665,.146,.055,i===0?.33:.46,trim);
   if(i>0){
    box(x,1.466,-.307,.113,.127,.31,dark);
    box(x,1.438,-.188,.135,.208,.157,trim);
    box(x,1.439,-.881,.155,.091,i===1?.216:.361,accent);
    beam([x,1.49,-.836],[x,1.49,-length],i===2?.054:.039,dark,7);
    beam([x,1.49,-length+.091],[x,1.49,-length-.039],.06,trim,7)
   }
   if(i===1||i===3||i===4)box(x,1.292,-.763,.094,.238,.131,0x1b1b31);
   if(i===4||i===3){
    box(x,1.598,-.668,.054,.091,.151,dark);
    beam([x,1.645,-.482],[x,1.645,i===4?-1.029:-.764],.07,dark,8);
    circle(x,1.645,-.481,.048,0x38d1d9,1,9)
   }
   for(let k=0;k<3;k++)box(x+.069,1.492,-.514-.043*k,.014,.054,.017,accent)
  }
  box(x,1.398,-.545,.097,.202,.112,0x272438);guns.push(seal())
 }
 for(let kind of ['drum','box','tower','safe','open','ammo','health','armor','gold','wreck','rocket']){
  let g=model(4);
  if(kind==='drum'){
   beam([0,.04,0],[0,1.24,0],.448,0xe82e38,12);
   for(let y of [.08,.448,.901,1.22])beam([0,y,0],[0,y+.047,0],.466,0x592436,12);
   disc(0,1.264,0,.443,.443,0x843448);box(0,.698,.45,.335,.339,.021,0xffe361);box(0,.7,.47,.077,.195,.024,black)
  }else if(kind==='box'){
   box(0,.571,0,1.39,1.135,1.3,0xb67943);
   for(let i of [-1,1]){box(i*.587,.58,0,.132,1.18,1.335,0x80503e);box(0,.576+i*.49,0,1.455,.11,1.361,0xe6a462)}
  }else if(kind==='tower'){
   box(0,1.15,0,1.67,2.3,1.44,0x3b3658);
   box(0,1.633,.73,1.395,.759,.052,0x1b1a29);
   for(let k of [-1,0,1])box(.4*k,1.585,.78,.215,.42,.02,0xff2f64);
   beam([0,1.96,0],[0,5.11,0],.13,chrome);box(0,5.14,0,.37,.304,.37,0xff3456);
   for(let k=0;k<4;k++)box(0,2.91+k*.46,0,2.54-k*.35,.095,.121,0x373646)
  }else if(kind==='safe'||kind==='open'){
   box(0,1.68,0,4.4,3.36,2,0x272841);box(0,1.683,1.01,3.85,3.01,.21,0x787d96);
   box(0,1.58,1.131,3.35,2.691,.11,kind==='safe'?0x3b4259:0x120f24);
   if(kind==='safe'){
    circle(0,1.624,1.203,.653,0xecc074,1);circle(0,1.624,1.221,.485,0x272741,1);
    for(let i of [-1,1])beam([-.36,1.624+i*.36,1.27],[.36,1.624-i*.36,1.27],.081,chrome)
   }else for(let i=-2;i<=2;i++)for(let k=0;k<4;k++)box(i*.545,.57+k*.262,1.24,.501,.246,.446,0xffbb17)
  }else if(kind==='wreck'){
   box(0,.464,0,2.05,.572,4.056,0x393141);box(0,1.011,0,1.572,.612,1.932,black);box(0,1.29,.22,1.44,.112,1.27,0x4b3543)
  }else if(kind==='rocket'){
   beam([0,0,-.5],[0,0,.1],.091,0xff6743,7);beam([0,0,0],[0,0,1.05],.136,0xffc124,7,.007)
  }else{
   box(0,0,0,.859,.547,.476,{ammo:0x438055,health:0xe03954,armor:0x308fa1,gold:0xffc42f}[kind]);
   if(kind==='ammo')for(let j of [-1,0,1])box(j*.153,0,.261,.08,.265,.061,0xffcb46);
   else{box(0,0,.252,.409,.152,.036,0xf7eede);box(0,0,.254,.152,.411,.036,0xf7eede)}
  }
  gear[kind]=seal()
 }
}
function truckModel(){
 let g=model(4),shell=0x384459,gold=0xffb528;
 box(0,.53,0,2.22,.623,4.9,0x19192c);box(0,1.37,.53,2.245,2.06,3.51,shell);
 box(0,1.24,-1.632,2.13,1.786,1.26,0x56647b);box(0,1.661,-1.732,2.159,.513,1.19,0x20304a);
 box(0,1.694,-2.34,.115,.624,.062,black);box(0,.921,-2.18,2.136,.565,.725,shell);
 box(0,2.448,.56,2.342,.14,3.639,0x819197);
 for(let s of [-1,1]){
  box(s*1.138,1.42,.485,.061,.359,3.657,gold);
  box(s*.527,1.431,2.32,.984,1.741,.12,0x495974);
  box(s*.53,1.955,2.391,.81,.247,.05,black);
  box(s*.53,1.428,2.394,.976,.325,.052,gold);
  box(s*.15,1.34,2.439,.062,1.47,.061,chrome);
  for(let j of [-1,1]){
   box(s*.87,1.439+j*.555,2.438,.082,.144,.057,0x20263a);
   box(s*.87,1.439+j*.555,2.473,.145,.066,.022,chrome);
  }
  box(s*.852,.497,2.468,.348,.22,.063,0x121727);
  box(s*.852,.528,2.506,.299,.098,.025,0xff2546);
  box(s*.84,.429,2.505,.249,.039,.018,0xffb531);
  box(s*.82,.992,-2.568,.316,.201,.072,0xffedd4);
  for(let k of [-1,1])circle(s*1.136,.367,k*1.458,.384,black);
  for(let k=0;k<5;k++)box(s*1.134,1.914,-.738+k*.655,.04,.54,.077,0x212137);
 }
 panel(0,1.426,2.482,1.08,.28,0xffffff,security);
 for(let k=-3;k<=3;k++)box(.255*k,2.433,2.39,.119,.058,.039,0xff583a);
 box(0,.322,2.421,2.345,.212,.22,black);panel(0,.383,2.546,.625,.278,0xffffff,plate);
 return seal()
}
export function drawProp(q,t){
 let kind=q.open?'open':q.kind;if(!gear[kind])return;
 let pickup=['ammo','armor','health','gold'].includes(kind);
 draw(gear[kind],q.x,pickup?.7+.128*sin(t*3):q.y||0,q.z,pickup?sin(t)*.5:q.a||0)
}
