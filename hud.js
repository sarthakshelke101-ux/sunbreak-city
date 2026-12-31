import {grade} from './sky.js'
import {arsenal,ammoText,icons} from './arsenal.js'
import {contract,missionText,visibleCase,enemies,bag,canSee,props,drops,blasts,sight} from './game.js'
import {PI,TAU,cos,sin,clamp,cam,project,rndg,canvas} from './render.js'
import {actor,G,cars,region,jobs,job,step,target,loot,cops,route,isViper,smoke,sparks,trails,shots} from './game.js'
import {ramps,lamps} from './world.js'
const hud=document.querySelector('#hud'),p=hud.getContext('2d'),navy='#18182e',yellow='#ffdb42',aqua='#57f5ea',white='#fffdf4',coral='#ff5069',mint='#75ffae';
const map=canvas(1080,1275),m=map.getContext('2d');
export const shoe=()=>matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let W,H,S,scale,R,dpr;
function polygon(ctx,points,color,stroke,width=1){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function line(c,x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function round(c,x,y,w,h,r,color,border,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
}
function disk(c,x,y,r,color,stroke,w=1){
 c.beginPath();c.arc(x,y,r,0,TAU);if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function word(c,str,x,y,size,face='Label',col=white,align='left',ol=0){
 c.textAlign=align;c.textBaseline='middle';c.font=size+'px '+face;
 if(ol){c.lineWidth=ol;c.strokeStyle=navy;c.lineJoin='round';c.strokeText(str,x,y)}
 c.fillStyle=col;c.fillText(str,x,y)
}
function flag(c,x,y,size,bg=yellow){
 c.save();c.translate(x,y);c.scale(size/32,size/32);c.rotate(PI*.25);round(c,-13,-13,26,26,5,bg,navy,2.5);c.rotate(-PI*.25);c.transform(1,0,-.18,1,0,0);
 line(c,-6,-8,-6,8,navy,2);c.fillStyle=navy;
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(-6+i*3.55,-8+j*3.8,3.65,3.92);
 c.strokeStyle=navy;c.lineWidth=1.2;c.strokeRect(-6,-8,14,11.2);c.restore()
}
export function buildMap(){
 m.save();m.scale(1.5,1.5);m.translate(637,425);
 m.fillStyle='#259cb5';m.fillRect(-637,-425,720,850);
 m.fillStyle='#52c6cd';m.fillRect(22,-420,20,840);m.fillStyle='#edbd86';m.fillRect(15,-415,19,830);
 m.fillStyle='#37324d';m.fillRect(-613,-413,630,826);m.fillStyle='#4d4561';m.fillRect(-610,-410,620,820);
 m.fillStyle='#d1a08e';m.fillRect(35,-77,70,28);
 const rx=rndg(29);
 for(let x=-600;x<0;x+=100)for(let z=-400;z<400;z+=100){
  let park=(x===-200&&z===100)||(x===-500&&z===-100)||(x===-300&&z===-400)||(x===-100&&z===200);
  m.fillStyle=park?'#427869':'#605775';m.fillRect(x+9,z+9,82,82);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   m.fillStyle=park?'#569178':rx()>.5?'#776985':'#6f617b';
   m.fillRect(x+14+i*38,z+14+j*38,28+rx()*5,27+rx()*7);
   if(!park){m.fillStyle='#5a546e';m.fillRect(x+17+i*38,z+21+j*38,12+rx()*10,11+rx()*10)}
  }
 }
 for(let bold of [true,false]){
  let c=bold?'#312c4a':'#c9c0d1',d=bold?17:13;
  for(let x=-600;x<=0;x+=100)line(m,x,-406,x,406,c,d);
  for(let z=-400;z<=400;z+=100)line(m,-606,z,6,z,c,d)
 }
 m.restore()
}
function direction(c,x,y,a,r){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);polygon(c,[0,-1.16,.815,.91,0,.593,-.815,.91],white,navy,.22);c.restore()
}
function mapIcons(c,projectMap,size,full){
 for(let i of loot)if(visibleCase(i)){
  let [x,y]=projectMap(i);disk(c,x,y,size*.56,'#206254',navy,1.6);word(c,'$',x,y,size*.88,'Label',mint,'center')
 }
 for(let i of ramps){
  let [x,y]=projectMap(i);polygon(c,[x-6,y+4,x+6,y+4,x+6,y-5],coral,navy,1.5)
 }
 for(let o of props)if(o.kind==='camp'&&!o.post.done){let [x,y]=projectMap(o);disk(c,x,y,full?25:13,'#ff325735','#ed456d',1.8)}
 for(let o of enemies)if(o.hp>0){
  let [x,y]=projectMap(o),r=full?5.5:4.4;polygon(c,[x-r,y,x,y-r,x+r,y,x,y+r],o.officer?'#829cff':'#ff375b',navy,1.3)
 }
 for(let i of cops){
  let [x,y]=projectMap(i);disk(c,x,y,size*.44,(G.time*7|0)%2?'#ff4465':'#49a0ff',white,1.5)
 }
 if(full&&target()){let [x,y]=projectMap(target());flag(c,x,y,25,G.pin?aqua:yellow)}
}
function mapPath(c,pt,w){
 let q=actor(),end=target();if(!end)return;
 c.beginPath();for(let v of route(q,end)){let [x,y]=pt(v);c.lineTo(x,y)}
 c.lineJoin='round';c.lineCap='round';c.lineWidth=w+3;c.strokeStyle='#352337ab';c.stroke();c.lineWidth=w;c.strokeStyle=G.pin?aqua:yellow;c.stroke()
}
function radar(){
 let q=actor(),angle=cam.a,x=R+31,y=H/S-R-39;
 if(shoe()){x=R+16;y=H/S-R-Math.max(148,108/S)}
 p.save();p.translate(x,y);
 disk(p,0,3,R+6,'#111026a6');disk(p,0,0,R+3,navy,navy,3);disk(p,0,0,R+1,navy,'#fff8e8',2.6);
 p.save();disk(p,0,0,R-2,'#279cb4');p.clip();p.rotate(-angle);
 let k=R/158,pt=c=>[(c.x-q.x)*k,(c.z-q.z)*k];
 p.drawImage(map,(-637-q.x)*k,(-425-q.z)*k,720*k,850*k);
 mapPath(p,pt,5.4);
 p.rotate(angle);
 let rot=c=>{let [x,y]=pt(c);return [x*cos(angle)+y*sin(angle),-x*sin(angle)+y*cos(angle)]};
 mapIcons(p,rot,19,false);
 if(target()&&!target().armed){let [x,y]=rot(target()),d=Math.hypot(x,y)||1,s=Math.min(1,(R-16)/d);flag(p,x*s,y*s,23,G.pin?aqua:yellow)}
 p.restore();
 direction(p,0,0,q.a-angle,10.7);
 let nx=-sin(angle)*R,ny=-cos(angle)*R;
 disk(p,nx,ny,11.7,navy,white,1.3);word(p,'N',nx,ny,13,'Label',white,'center');
 let name=region(q);word(p,name,1,R+18,21,'Brush','#fff3d6','center',4.7);
 p.restore()
}
export function fullMap(el){
 let c=el.getContext('2d'),q=actor();el.width=1008;el.height=1190;
 c.scale(1.4,1.4);c.drawImage(map,0,0,720,850);
 let pt=v=>[v.x+637,v.z+425];
 for(let [name,x,y] of [['North Hills',330,75],['Midtown',375,302],['West End',183,351],['Miramar',423,524],['Palm Heights',344,765],['The Docks',109,675],['Port Azure',102,162]]){
 word(c,name,x,y,25,'Brush','#fff5ed','center',5)
 }
 mapPath(c,pt,6);mapIcons(c,pt,23,true);let [x,y]=pt(q);direction(c,x,y,q.a,13)
}
export function hudSize(){
 W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio);
 hud.width=W*dpr;hud.height=H*dpr;S=clamp(Math.min(W/1375,H/905),.68,1.48);
 if(W<680)S=Math.max(.57,W/650);
 if(shoe()&&H<600)S=Math.min(S,.66);
 R=shoe()?71:80;
 document.documentElement.style.setProperty('--scale',S)
}
function logo(){
 p.save();p.translate(29,24);p.rotate(-.061);
 let g=p.createLinearGradient(0,0,0,72);g.addColorStop(0,'#ffe455');g.addColorStop(.55,'#ff9050');g.addColorStop(1,'#f73384');
 disk(p,38,35,35,g,navy,2.5);
 for(let i=0;i<4;i++)line(p,5+i*2,43+i*6,71-i*2,43+i*6,navy,i+1.6);
 p.beginPath();p.moveTo(18,60);p.quadraticCurveTo(32,35,25,19);p.lineWidth=4;p.strokeStyle=navy;p.stroke();
 for(let i=0;i<7;i++){
  let a=i*TAU/7;
  p.save();p.translate(25,19);p.rotate(a);
  p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(9,-9,20,3);p.quadraticCurveTo(10,-1,3,3);p.fillStyle=navy;p.fill();p.restore()
 }
 p.save();p.translate(30,39);p.scale(1.025,1);
 word(p,'SUNBREAK',0,4,51,'Race',navy,'left',8);word(p,'SUNBREAK',0,1,51,'Race','#ed3966','left',5);word(p,'SUNBREAK',0,-2,51,'Race',white);p.restore();
 p.rotate(-.05);word(p,'City',158,74,39,'Brush',navy,'left',6);word(p,'City',158,71,39,'Brush',yellow);p.restore()
}
function mission(){
 let s=step(),task=G.pin?'Custom waypoint':s?s[2]:'Explore Sunbreak City',label=G.pin?'Navigation':job()?.[0]||'Free roam';
 let x=28,y=G.started?29:98;
 if(shoe()||W<680){x=16;y=21}
 if(s&&!G.pin){
 if(contract())task=missionText();
 if(s[3]==='foot'&&!G.drive&&!contract())task='Walk to the yellow marker';
 if((s[3]==='drive'||s[3]==='pickup'||s[3]==='gate'||s[3]==='cargo')&&!G.drive)task='Get in a car';
 if(s[3]==='return'&&!isViper())task='Get back in the Viper';
 if(s[3]==='escape'&&G.seen>0)task='Stay out of sight'
 }
 p.save();p.translate(x,y);
 p.font='17px Body';let w=Math.max(253,80+p.measureText(task).width);
 let grad=p.createLinearGradient(0,0,w+33,0);grad.addColorStop(0,'#17162eee');grad.addColorStop(.66,'#17152de3');grad.addColorStop(1,'#19152b00');
 round(p,0,0,w+33,64,6,grad);round(p,0,2,3.6,60,2,G.pin?aqua:yellow);
 if(contract()&&!G.pin){
  disk(p,32,32,19,contract().tone);word(p,contract().client[0],32,32,23,'Brush',navy,'center')
 }else flag(p,32,32,31,G.pin?aqua:yellow);
 word(p,label.toUpperCase(),59,19,22,'Race',G.pin?aqua:yellow);
 word(p,task,59,43,17,'Body',white);
 if(contract()&&!G.pin){
  let count=contract().stages.length;
  for(let j=0;j<count;j++)round(p,4+j*33,66,29,3,1,j<=G.stage?yellow:'#15183080')
  if(G.ally&&step()?.[3]==='defend'){
   word(p,'SOL',3,86,17,'Race',white,'left',3);
   round(p,39,81,106,10,3,navy);round(p,42,84,Math.max(0,G.ally.hp),4,1,mint)
  }
 }
 p.restore()
}
function stars(){
 p.save();p.translate(W/S-32,30);
 for(let i=0;i<5;i++){
  let xy=[];
  for(let k=0;k<10;k++){let a=k*PI/5,r=k%2?6.75:13.66;xy.push((-4+i)*32+sin(a)*r,8-cos(a)*r)}
  let active=i<G.heat;
  p.lineJoin='round';
  polygon(p,xy,navy,navy,4.8);
  polygon(p,xy,active?yellow:'#3b364e',active?'#fff1a8':'#fffbf2',1.65)
 }
 word(p,'$'+G.cash.toLocaleString('en-US'),11,52,43,'Race',navy,'right',6.6);
 word(p,'$'+G.cash.toLocaleString('en-US'),11,50,43,'Race',mint,'right',3);
 let y=83;
 round(p,-143,y,155,12,4,navy);round(p,-140,y+3,149*clamp((G.drive?G.drive.hp:G.hp)/100,0,1),6,1.5,(G.drive?G.drive.hp:G.hp)>32?mint:coral);
 for(let i=1;i<5;i++)line(p,-140+29.8*i,y+1,-140+29.8*i,y+11,navy,2);
 p.save();p.translate(-160,y+5);
 if(G.drive){
  polygon(p,[-11,5,-11,-3,-8,-5,-5,-10,5,-10,8,-5,11,-3,11,5,7,5,7,8,4,8,4,5,-4,5,-4,8,-8,8,-8,5],white,navy,3);
  polygon(p,[-6,-4,-4,-8,4,-8,6,-4],navy);disk(p,-6,.5,1.8,navy);disk(p,6,.5,1.8,navy)
 }else polygon(p,[0,9,-10,-1,-10,-6,-5,-9,0,-6,5,-9,10,-6,10,-1],coral,navy,2);
 p.restore();
 if(!G.drive){
  round(p,-143,y+14,155,8,3,navy);round(p,-141,y+16,151*G.armor/100,4,2,aqua)
 }
 p.restore()
}
function dash(){
 p.save();p.translate(W/S-32,H/S-35-(shoe()?Math.max(138,119/S):0));if(shoe())p.scale(.76,.76);
 if(G.drive){
  p.save();p.transform(1,0,-.16,1,0,0);
  let v=Math.round(Math.abs(G.drive.v)*3.6),t=v/210;
  for(let k=0;k<21;k++){
   let x=-213+k*10,y=-121-k*.78,h=8+k*.31;
   round(p,x,y,7,h,1,k<t*21?(k>16?coral:yellow):'#302941bb','#fff7fa90',.8)
  }
  p.restore();
  let n=String(v).padStart(3,'0');
  p.save();p.shadowBlur=6;p.shadowColor='#1b0e27aa';p.shadowOffsetY=4;
  word(p,n,-63,-69,93,'Race',white,'right',3);
  p.restore();
  word(p,'KM/H',0,-48,24,'Race',yellow,'right',4.2);
  let gear=G.drive.v<-.13?'R':v===0?'N':String(Math.min(6,1+Math.floor(v/35)));
  round(p,-43,-94,38,27,5,navy,'#fff4dfb5',1.5);
  word(p,gear,-25,-80,21,'Race',white,'center');
  p.save();p.transform(1,0,-.25,1,0,0);
  round(p,-180,-21,179,15,2,'#17162df0',navy,1.4);
  for(let j=0;j<9;j++)round(p,-177+j*19.4,-18,17,9,1,j<G.nitro*.09?(G.boost?white:aqua):'#51465f');
  p.restore();
  polygon(p,[-201,-28,-187,-28,-196,-16,-187,-16,-208,1,-202,-11,-210,-11],aqua,navy,2.6)
 }else{
  weaponCard()
 }
 if(G.drive&&(G.aim>0||G.reload>0||step()?.[3]==='chase')){p.save();p.translate(0,-161);p.scale(.8,.8);weaponCard();p.restore()}
 p.restore()
}
function weaponCard(){
 let w=arsenal[G.weapon],a=bag[G.weapon];
 let grad=p.createLinearGradient(-240,0,5,0);grad.addColorStop(0,'#15162d00');grad.addColorStop(1,'#15152ded');
 round(p,-244,-120,252,124,9,grad);
 p.save();p.translate(-224,-92);p.scale(1.21,1.21);p.fillStyle=white;p.shadowColor='#141125';p.shadowBlur=4;p.fill(icons[G.weapon],'evenodd');p.restore();
 word(p,w.name.toUpperCase(),-5,-99,25,'Race',yellow,'right',3);
 word(p,String(a.rounds).padStart(2,'0'),-49,-57,51,'Race',white,'right',4);
 word(p,'/ '+ammoText(a.spare),-6,-51,22,'Race',white,'right',3);
 for(let k=0;k<Math.min(w.clip,16);k++){
  let n=Math.min(w.clip,16),width=159/n;
  round(p,-167+k*width,-28,width-2,6,1,k/n<a.rounds/w.clip?yellow:'#756277')
 }
 if(G.reload>0){round(p,-168,-28,160*(1-G.reload/w.reload),7,2,aqua)}
 word(p,G.reload>0?'RELOADING':shoe()?'WEAPONS':'TAB   /   WEAPONS',-6,-9,12.5,'Label',G.reload>0?aqua:white,'right',2)
}
function waypoint(){
 let dest=target();if(!dest)return;
 if((dest.armed||dest.kind==='tower')&&Math.abs(Math.atan2(sin(Math.atan2(dest.x-cam.x,cam.z-dest.z)-cam.a),cos(Math.atan2(dest.x-cam.x,cam.z-dest.z)-cam.a)))<Math.atan2(W*.43,cam.f))return;
 let q=actor(),d=Math.hypot(dest.x-q.x,dest.z-q.z),color=G.pin?aqua:yellow;
 let [x,y,z]=project(dest.x,.25,dest.z);
 if(z>1&&z<240&&Math.abs(x-W*.5)<W*.68){
  let r=Math.min(W*.38,cam.f*(step()?.[3]==='foot'?2.6:4.5)/z);
  let g=p.createLinearGradient(0,y-r*.89,0,y);g.addColorStop(0,color+'00');g.addColorStop(1,color+'77');
  p.fillStyle=g;p.fillRect(x-r,y-r*.89,r*2,r*.88);
  p.beginPath();p.ellipse(x,y,r,r*.13,0,0,TAU);p.strokeStyle=color;p.lineWidth=3;p.stroke();
  p.fillStyle=color+'39';p.fill()
 }
 let a=Math.atan2(dest.x-cam.x,cam.z-dest.z)-cam.a,angle=Math.atan2(sin(a),cos(a));
 let edge=Math.abs(angle)>Math.atan2(W*.46,cam.f);
 x=edge?angle>0?W-38*S:38*S:clamp(x,38*S,W-38*S);
 y=edge?H*.445:clamp(y-S*(31+Math.min(64,440/z))-sin(G.time*3)*4*S,126*S,H*.56);
 p.save();p.translate(x,y);p.scale(S,S);
 let met=d>1000?(d*.001).toFixed(1)+' km':Math.round(d)+' m';
 word(p,met,0,-44,21,'Race',white,'center',4);
 p.rotate(edge?(-PI/2*Math.sign(angle)):0);
 polygon(p,[-18,-27,0,-20,18,-27,18,-15,0,-5,-18,-15],color,navy,2.2);
 polygon(p,[-15,-9,0,-1,15,-9,15,0,0,10,-15,0],color,navy,2.1);
 p.restore()
}
function glow(x,y,r,col){
 let g=p.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col+'bc');g.addColorStop(.21,col+'5c');g.addColorStop(1,col+'00');
 p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
}
function effects(){
 p.save();p.globalCompositeOperation='lighter';
 {
  p.globalAlpha=G.night?1:.7;
  for(let [a,b,c] of lamps){
   let [x,y,z]=project(a,b,c);
   if(z>2&&z<85&&x>0&&x<W&&y>0&&y<H){
    glow(x,y,Math.min(cam.f*2.3/z,83),'#ff9655');glow(x,y,Math.min(cam.f*.55/z,25),'#ffda8c')
   }
  }
 }
 p.globalAlpha=1;
 let visibleCars=cars;
 for(let car of visibleCars){
  let dx=car.x-cam.x,dz=car.z-cam.z,d=Math.hypot(dx,dz);
  if(car.burnt||d>59||d<2.9)continue;
  const facing=(dx*sin(car.a)-dz*cos(car.a))/d,back=facing>0;
  if(Math.abs(facing)<.34||!canSee(cam,car))continue;
  let len=(car.type===3?2.55:car.type===0?2.42:2.28)*(back?1:-1);
  for(let j of [-1,1]){
   let wx=car.x+j*.69*cos(car.a)-len*sin(car.a),wz=car.z+len*cos(car.a)+j*.69*sin(car.a);
   let [x,y,z]=project(wx,(car.y||0)+(car.type===3?.6:car.type===1?.82:.675),wz);
   if(z<1||x<0||x>W||y>H||y<0)continue;
   let c=back?'#ff1329':'#ffe6b1',r=Math.min(76,cam.f*.62/z);
   p.globalAlpha=(G.night?.61:.37)*Math.abs(facing);
   glow(x,y,r,c);
   let [X,Y,Z]=project(wx,.024,wz);
   if(Z>1){p.save();p.translate(X,Y);p.scale(.48,1.58);p.globalAlpha*=.58;glow(0,0,r*.93,c);p.restore()}
  }
 }
 p.globalAlpha=1;
 for(let q of cops){
  let j=(G.time*7|0)%2?1:-1,[x,y,z]=project(q.x+.42*j*cos(q.a),1.75,q.z+.42*j*sin(q.a));
  if(z>1&&z<30){p.globalAlpha=.87;glow(x,y,Math.min(84,cam.f*1.32/z),j===1?'#396bff':'#ff353d')}
 }
 p.restore();
 for(let i of shots){
  let [x,y,z]=project(i.x,i.y,i.z),[a,b,c]=project(i.X,i.Y??1.35,i.Z);if(z>0&&c>0){p.globalAlpha=clamp(i.life*9,0,1);line(p,x,y,a,b,i.foe?'#ff7259':'#ffec97',1.8);glow(x,y,Math.min(54,cam.f*.21/z),i.foe?'#ff5a34':'#ffba37');p.globalAlpha=1}
 }
 for(let i of smoke){let [x,y,z]=project(i.x,i.y,i.z);if(z>.5){p.globalAlpha=.33*i.life;disk(p,x,y,(1-i.life)*cam.f*.58/z,'#fff2eb')}}
 p.globalAlpha=1;
 for(let i of sparks){
  let [x,y,z]=project(i.x,i.y,i.z),[a,b,c]=project(i.x-i.dx*.052,i.y-i.dy*.05,i.z-i.dz*.05);
  if(z>.3&&c>.3)line(p,x,y,a,b,'#ffdb60',3)
 }
 if(G.impact>.03){let g=p.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.56);g.addColorStop(0,'#ff263000');g.addColorStop(1,'rgba(255,42,28,'+G.impact+')');p.fillStyle=g;p.fillRect(0,0,W,H)}
 if(G.boost){
  let r=rndg(G.time*13|0);
  for(let i=0;i<32;i++){
    let a=r()*TAU,x=cos(a)*W*.58,y=sin(a)*H*.63;
    line(p,W/2+x,H/2+y,W/2+x*.74,H/2+y*.74,'#d2ffff86',1+r()*2)
  }
 }
 drawCombat()
}
function drawCombat(){
 for(let b of blasts){
  let [x,y,z]=project(b.x,1.07,b.z);if(z<.3)continue;
  let f=1-b.life/.63,r=clamp(cam.f*b.r/z*(.32+f*.53),1,W*.57);
  let rng=rndg(77);p.save();p.globalCompositeOperation='lighter';p.globalAlpha=1-f;
  glow(x,y,r*1.66,'#ff4528');for(let i=0;i<13;i++){
   let a=rng()*TAU,o=rng()*r*.72;
   disk(p,x+cos(a)*o,y+sin(a)*o-f*r*.63,r*(.09+.3*rng()),i%2?'#ff7d26':'#ffcf48')
  }p.restore()
 }
 for(let o of [...enemies,...props,...drops,...(G.ally?[G.ally]:[])]){
  if(o.hp<=0||o.kind==='camp'||o.kind==='box'||o.kind==='safe')continue;
  let d=Math.hypot(actor().x-o.x,actor().z-o.z);
  if(d>72||!canSee(actor(),o))continue;
  let [x,y,z]=project(o.x,o.kind==='tower'?5.26:o.kind?1.46:2.12,o.z);if(z<1||x<0||x>W)continue;
  let col=o.officer?'#6eaaff':o===G.ally?aqua:coral;
  if(o.life){
   if(d<20)word(p,o.kind.toUpperCase(),x,y-11*S,12*S,'Label',mint,'center',3);
   continue
  }
  if(o.kind==='drum')continue;
  p.save();p.translate(x,y);p.scale(S,S);
  polygon(p,[-6,-8,6,-8,0,0],col,navy,1.6);
  let r=clamp(550/z,16,29);
  round(p,-r,-18,r*2,7,2,navy);round(p,-r+2,-16,(r*2-4)*o.hp/(o.max||100),3,1,col);
  if(o.big||o===G.ally||o.kind==='tower')word(p,o.big?'ENFORCER':o===G.ally?'SOL':'UPLINK',0,-28,13,'Label',white,'center',3);
  p.restore()
 }
 if(G.time-G.damageTime<.76){
  p.save();p.translate(W/2,H*.479);p.rotate(G.damageAngle-cam.a);
  p.globalAlpha=clamp(1.3-(G.time-G.damageTime)*1.67,0,1);
  polygon(p,[-18,-88,0,-103,18,-88,0,-94],coral,navy,1.7);p.restore()
 }
 if(!G.drive||G.aim>0||step()?.[3]==='chase'){
  let [x,y]=sight();
  if(!G.drive&&G.scope&&G.weapon===4){
   x=W/2;y=H*.48;let r=Math.min(W,H)*.36;
   p.beginPath();p.rect(0,0,W,H);p.arc(x,y,r,0,TAU,true);p.fillStyle='#080914dc';p.fill('evenodd');disk(p,x,y,r,null,navy,6);
   line(p,x-r,y,x+r,y,navy,2);line(p,x,y-r,x,y+r,navy,2);
   for(let k=-6;k<=6;k++){let u=k*r/8;line(p,x+u,y-5,x+u,y+5,navy,1);line(p,x-5,y+u,x+5,y+u,navy,1)}
  }
  if(Number.isFinite(x+y)){
   for(let i=0;i<4;i++){
    let a=i*PI/2+(G.hit?PI*.25:0),r=5+G.flash*39+(G.weapon===2?5:0);
    let args=[x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+9),y+sin(a)*(r+9)];
    line(p,...args,navy,4);line(p,...args,G.kill?coral:G.hit?yellow:white,2.2)
   }
   disk(p,x,y,2,white,navy,1)
  }
 }
}
function info(){
 let cx=W/S/2,h=H/S;
 if(G.noticeTime>0&&G.rem<=0){
  p.globalAlpha=clamp(G.noticeTime*3,0,1);
  word(p,G.notice,cx,h*.24,24,'Race',G.kill?yellow:white,'center',4);p.globalAlpha=1
 }
 if(G.rem>0){
  let y=h*(shoe()?.223:.165);
  let col=G.msgType===2?coral:G.msgType===1?yellow:white;
  p.save();p.translate(cx,y);p.rotate(-.032);
  p.globalAlpha=clamp(G.rem*3,0,1);
  word(p,G.msg.toUpperCase(),0,0,G.msgType?48:35,'Race',col,'center',6);
  if(G.sub)word(p,G.sub,0,35,17,'Label',white,'center',4);
  p.restore()
 }
 if(G.heat||G.deadline){
  let y=45;
  if(G.deadline){let t=Math.max(0,G.deadline-G.time);word(p,t.toFixed(1)+' s',cx,y,36,'Race',t>10?white:coral,'center',6);y+=41}
  if(G.heat){
   let text=G.busted>.16?'BUSTING':G.seen>.4?'LOSING HEAT':'IN PURSUIT',t=G.busted>.16?G.busted/3.3:G.seen/(5.5+G.heat*.85);
   word(p,text,cx,y,23,'Race',G.seen>.4?aqua:coral,'center',4);
   if(t>0){round(p,cx-61,y+17,122,7,2,navy);round(p,cx-60,y+18,t*120,5,1,G.busted>.16?coral:aqua)}
  }
 }
 if(G.drift>3||G.air>.35)word(p,G.drift>3?'DRIFT  +$'+Math.floor(G.drift):'AIR  '+G.air.toFixed(1)+' s',cx,h*.82,32,'Race',yellow,'center',4);
 let hint=!G.drive&&G.nearest?(G.nearest===G.van?'Take truck':'Enter car'):G.drive&&step()?.[3]==='foot'&&Math.hypot(actor().x-step()[0],actor().z-step()[1])<24?'Exit car':null;
 if(hint&&(!contract()||G.started)&&!(G.contract===0&&G.stage===0&&G.aim>0)){
  round(p,cx-75,h-88,150,39,8,navy);word(p,(shoe()?'':'[ F ]  ')+hint,cx,h-69,17,'Label',yellow,'center')
 }
}
export function renderHUD(){
 p.setTransform(dpr,0,0,dpr,0,0);p.clearRect(0,0,W,H);
 let grad=p.createLinearGradient(0,H*.68,0,H);grad.addColorStop(0,'#0f092700');grad.addColorStop(1,'#100e2975');p.fillStyle=grad;p.fillRect(0,H*.68,W,H*.32);
 grade(p);waypoint();effects();p.scale(S,S);
 if(!shoe()&&W>=680&&!G.started){p.save();p.scale(.79,.79);logo();p.restore()}
 mission();radar();dash();stars();info()
}
