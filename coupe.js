import {use,group,seal,box,tint,blend,quad,beam,tri,cos,sin,PI,texture} from './render.js'
import {art} from './materials.js'
let glass,badge
export function coachwork(){
 glass=texture(512,224,(p,w,h)=>{
  let grad=p.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#a191ae');grad.addColorStop(.25,'#664f6b');grad.addColorStop(.62,'#272339');grad.addColorStop(1,'#161526');
  p.fillStyle=grad;p.fillRect(0,0,w,h);
  if(art.afterglow){p.globalAlpha=.31;p.drawImage(art.afterglow,0,25,804,459,0,0,w,h);p.globalAlpha=1}
  for(let i=0;i<7;i++){
   p.fillStyle='#070c20a0';p.beginPath();
   p.moveTo(i*46-18,h);p.lineTo(i*46-57,h*.24+59*sin(i*6.7));p.lineTo(i*46-14,h*.24+59*sin(i*6.7));p.lineTo(i*46+27,h);p.fill()
  }
  p.fillStyle='#eeaed53a';for(let j=0;j<11;j++)p.fillRect(0,17+j*19,w,1)
 })
 badge=texture(256,56,(p,w,h)=>{
  p.fillStyle='#13131d';p.fillRect(0,0,w,h);p.fillStyle='#ffdbb8';p.textAlign='center';p.font='44px Label';p.fillText('V I P E R',128,44,239)
 })
}
const dark=0x0d101b,steel=0x586279;
function hoop(x,y,z,r,col){
 for(let i=0;i<20;i++){
  const pt=j=>[x+cos(j*PI/10)*r,y+sin(j*PI/10)*r,z];
  tri([x,y,z],pt(i),pt(i+1),col)
 }
}
function pane(z,x,y,w,h,tex){
 quad([x-w,y+h,z],[x+w,y+h,z],[x+w,y-h,z],[x-w,y-h,z],0xffffff,tex)
}
export function sportBody(c,plate){
 const g=use(group());g.r=3.4;
 const shine=blend(c,0xffd092,.47),base=tint(c,.58),shade=tint(c,.31);
 // Sculpted haunches over four independent wheel wells.
 let sections=[[-2.335,.848,.595],[-2.265,.982,.643],[-2.08,1.028,.711],[-1.88,1.078,.795],[-1.67,1.094,.862],[-1.45,1.1,.887],[-1.24,1.089,.877],[-1.012,1.071,.84],[-.69,1.017,.851],[-.12,1.003,.867],[.57,1.04,.88],[.967,1.085,.927],[1.24,1.119,.952],[1.46,1.127,.967],[1.743,1.121,.94],[2.046,1.09,.906],[2.251,1.036,.857],[2.316,.948,.842]];
 for(let side of [-1,1]){
  let prev;
  for(let [z,w,h] of sections){
   let a=Math.abs(Math.abs(z)-1.456),arch=a<.442?.373+Math.sqrt(.442**2-a*a):.167;
   let profile=[[0,h-.028],[.69,h-.026],[.79,h-.011],[.868,h+.008],[.949,h-.012],[.988,h-.037],[1,h-.084],[.991,Math.max(h-.143,arch)],[.973,Math.max(.45,arch)],[.985,Math.max(.279,arch)],[.991,Math.max(.21,arch)],[.984,arch]];
   let pts=profile.map(([u,y])=>[w*side*u,y,z]);
   let paints=[blend(c,0xff9c86,.21),tint(c,.91),shine,blend(c,0xffc9b0,.28),c,blend(c,0xffdbc3,.26),base,tint(c,.86),tint(c,.68),shade,dark];
   if(prev)for(let i=0;i<pts.length-1;i++){
    let col=tint(paints[i],1+.06*sin(z*3+i));quad(prev[i],prev[i+1],pts[i+1],pts[i],col)
   }
   prev=pts
  }
  for(let l of [-1,1])for(let j=0;j<18;j++){
   let pt=(u,r,x)=>[side*x,.357+sin(u*PI/18)*r,l*1.455+cos(u*PI/18)*r];
   quad(pt(j,.382,1.124),pt(j+1,.382,1.124),pt(j+1,.446,1.114),pt(j,.446,1.114),dark);
   quad(pt(j,.446,1.114),pt(j+1,.446,1.114),pt(j+1,.46,1.14),pt(j,.46,1.14),j<8?c:base);
   quad(pt(j,.382,1.124),pt(j+1,.382,1.124),pt(j+1,.375,.78),pt(j,.375,.78),dark)
  }
  box(1.023*side,.194,0,.099,.084,2.008,dark);
  box(1.013*side,.258,0,.07,.024,2.038,shine);
  for(let j=0;j<5;j++)box(1.072*side,.38+j*.062,.846-j*.028,.024,.037,.272,0x1c1721);
  box(1.048*side,.717,.421,.039,.038,.231,shade);
  box(1.069*side,.724,.421,.024,.017,.191,shine);
  // Side glazing, quarter light and painted door mirror.
  let p=(x,y,z)=>[side*x,y,z];
  const A=p(.943,.842,-1.13),B=p(.754,1.27,-.397),C=p(.758,1.278,.51),D=p(.932,.918,1.318),E=p(.921,.879,.332);
  quad(A,B,C,E,0x242236,glass);tri(E,C,D,0x282640);
  beam(A,B,.041,c,7);beam(B,C,.041,shine,7);beam(C,D,.1,c,8);
  beam(A,E,.025,dark,6);beam(D,E,.027,dark,6);beam(E,C,.048,base,6);
  beam(p(.931,.89,-.759),p(1.148,.93,-.793),.038,dark,6);
  box(side*1.145,.956,-.777,.227,.092,.166,c,shine);
  box(side*1.15,.954,-.685,.206,.069,.021,steel);
  beam(p(.719,1.265,.545),p(.831,.918,1.713),.084,c,9);
  beam(p(.853,.919,1.41),p(.94,.903,2.024),.052,shine,7);
 }
 box(0,.395,0,1.921,.46,4.466,shade);
 box(0,.266,0,1.946,.193,4.573,dark);
 box(0,.491,0,1.723,.56,3.878,base);
 // Curved glass and roof
 for(let j=-8;j<8;j++){
  let p=(k,v)=>{
   let u=k/8;
   return [u*(.75+v*.099),1.299-.412*v-u*u*.041,.518+1.12*v-u*u*.037]
  };
  let [l,t,r,b]=glass,uv=[l+(j+8)/16*(r-l),t,l+(j+9)/16*(r-l),b];
  quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),0xe4cfdc,uv);
  let f=(k,v)=>[k/8*(.75+v*.185),1.307-.463*v-(k/8)**2*.035,-.379-.817*v];
  quad(f(j,0),f(j+1,0),f(j+1,1),f(j,1),0xfcdae7,uv);
  let y=k=>1.34-(k/8)**4*.056;
  quad([j*.095,y(j),-.395],[(j+1)*.095,y(j+1),-.395],[(j+1)*.095,y(j+1),.553],[j*.095,y(j),.553],Math.abs(j)>6?shine:blend(c,0xffbeaa,.18))
 }
 for(let j=0;j<7;j++){
  let z=1.613+j*.073;
  box(0,.954-j*.012,z,1.448,.028,.049,dark,0x453344)
 }
 // Recessed light bar, individual LEDs and a sculpted diffuser.
 box(0,.591,2.287,1.975,.485,.086,base);
 box(0,.659,2.333,1.987,.28,.038,dark);
 box(0,.458,2.322,2.021,.152,.062,c,tint(c,.77));
 box(0,.334,2.341,1.976,.162,.09,dark);
 box(0,.879,2.171,2.03,.048,.207,dark,0x564256);
 box(0,.909,2.271,2.01,.018,.021,shine);
 box(0,.783,2.369,1.919,.024,.026,0xff1939);
 box(0,.783,2.386,1.906,.009,.012,0xffb888);
 pane(2.371,0,.671,.227,.05,badge);
 box(0,.405,2.39,.58,.246,.039,0x171725);pane(2.418,0,.404,.505/2,.105,plate);
 for(let s of [-1,1]){
  box(.663*s,.672,2.364,.604,.139,.063,0x930929);
  for(let j=0;j<12;j++){
   let x=(.395+j*.049)*s;
   box(x,.674,2.402,.032,.085,.017,0xff1642,0xff8795);
   box(x,.681,2.414,.019,.048,.012,0xff6d66)
  }
  box(.672*s,.517,2.374,.56,.019,.021,shine);
  box(.787*s,.358,2.414,.262,.026,.017,0xfe3454);
  for(let l=0;l<2;l++){
   let x=(.701+l*.162)*s;
   beam([x,.239,2.236],[x,.239,2.438],.077,steel,14);
   hoop(x,.239,2.446,.075,0xdda88d);hoop(x,.239,2.452,.061,ink)
  }
  box(.652*s,.554,-2.32,.568,.138,.083,0x121726);
  box(.652*s,.58,-2.371,.504,.034,.018,0xfff4d2);
  box(.886*s,.532,-2.375,.043,.078,.029,0xffecd2)
 }
 box(0,.393,-2.319,1.803,.164,.066,ink);
 box(0,.179,-2.323,1.995,.045,.13,ink);
 for(let j=-3;j<=3;j++)box(j*.175,.185,2.299,.044,.144,.212,0x252331);
 return seal(g)
}
const ink=0x141321
