import {cam,cos,sin,clamp,wrap,rndg,TAU,PI,canvas} from './render.js'
import {art} from './materials.js'
const sky=document.querySelector('#sky'),p=sky.getContext('2d'),rand=rndg(198),birds=[],hills=[];
let source,X,Y;
for(let i=0;i<3;i++){
 let arr=[];for(let j=0;j<512;j++){let a=j*TAU/512;arr.push((.039-i*.012+sin(8*a+i*4)*.011+sin(19*a+i)*.007+sin(a*3)*.014+rand()*.005)*(.87-.49*sin(a)))}
 hills.push(arr)
}
for(let i=0;i<18;i++)birds.push([rand()*6,.07+rand()*.34,rand()*20]);
for(let i=0;i<5;i++)birds.push([-.08+i*.044,.168+rand()*.065,rand()*25])
function prepare(){
 let c=canvas(4096,690),g=c.getContext('2d'),pic=art.afterglow;
 g.drawImage(pic,0,0,2172,687,1024,0,2048,690);
 for(let s of [0,1]){
  g.save();if(s){g.translate(4096,0);g.scale(-1,1)}
  g.translate(1025,0);g.scale(-1,1);
  if(s){g.translate(1025,0);g.scale(-1,1)}
  g.drawImage(pic,s?1570:0,0,602,687,0,0,1025,690);
  if(s){g.translate(1025,0);g.scale(-1,1)}
  let fade=g.createLinearGradient(0,0,1024,0);fade.addColorStop(0,'#432a7900');fade.addColorStop(1,'#514877');
  g.fillStyle=fade;g.fillRect(0,0,1024,690);g.restore()
 }
 source=c
}
export function drawSky(t,night){
 const W=cam.w,H=cam.h,F=cam.f,h=H*cam.horizon;
 if(W!==sky.width||H!==sky.height){sky.width=W;sky.height=H}
 if(!source&&art.afterglow)prepare();
 const sun=wrap(.162-cam.a);
 let g=p.createLinearGradient(0,h-F*.72,0,h+F*.05);
 for(let [i,c] of night?[[0,'#050912'],[.4,'#091534'],[.76,'#26234c'],[1,'#88416a']]:[[0,'#1b254e'],[.52,'#806b9d'],[.75,'#f59378'],[1,'#ff9751']])g.addColorStop(i,c);
 p.fillStyle=g;p.fillRect(0,0,W,H);
 if(source&&h>0){
  p.globalAlpha=night?.094:1;
  const stride=Math.max(2,Math.ceil(W/580));
  for(let x=0;x<W;x+=stride){
   let a=Math.atan((x-W/2)/F),b=Math.atan((x+stride-W/2)/F),sx=(.5+wrap(a-sun)/TAU)*4096;
   let u=Math.hypot(F,x-W/2)*1.08;
   p.drawImage(source,sx,0,Math.max(.55,(b-a)*4096/TAU+.16),690,x,h-u,stride,u+1)
  }
  p.globalAlpha=1
 }
 if(night){
  let rr=rndg(505);for(let k=0;k<980;k++){
   let a=wrap(rr()*TAU-cam.a),y=rr()*.72+.075,s=rr();
   if(Math.abs(a)>1.35)continue;
   p.fillStyle='rgba(225,235,255,'+(.35+.28*sin(t*1.4+k))+')';
   p.fillRect(W/2+F*Math.tan(a),h-F*y/cos(a),s*1.38+.25,s*1.38+.25)
  }
 }
 if(Math.abs(sun)<1.43){
  X=W*.5+Math.tan(sun)*F;Y=h-F*(night?.215:.102)/cos(sun);
  let r=F*(night?.024:.014)/cos(sun);
  g=p.createRadialGradient(X,Y,r*.32,X,Y,r*10);
  g.addColorStop(0,night?'#effcff':'#fffcdb');g.addColorStop(.24,night?'#81afff42':'#ffcf566a');g.addColorStop(1,'#ff9e4e00');
  p.fillStyle=g;p.fillRect(0,0,W,h+3);
  p.beginPath();p.arc(X,Y,r,0,TAU);p.fillStyle=night?'#e2eaff':'#fffde2';p.fill()
 }
 for(let j=0;j<3;j++){
  p.fillStyle=night?['#37315e','#292143','#1d1a39'][j]:['#d87665','#af5a60','#824558'][j];p.beginPath();p.moveTo(-10,h+3);
  for(let i=-5;i<=W+5;i+=4){
   let v=(Math.atan((i-W*.5)/F)+cam.a)/TAU*512,a=Math.floor(v),s=hills[j];
   p.lineTo(i,h-Math.max(0,s[a&511]+(s[(a+1)&511]-s[a&511])*(v-a))*Math.hypot(F,i-W*.5))
  }
  p.lineTo(W+5,h+4);p.fill()
 }
 g=p.createLinearGradient(0,h,0,h+F*.16);
 if(night){g.addColorStop(0,'#28254c');g.addColorStop(1,'#0d1427')}
 else{g.addColorStop(0,'#f59879');g.addColorStop(.16,'#956777');g.addColorStop(.45,'#555577');g.addColorStop(1,'#24465d')}
 p.fillStyle=g;p.fillRect(0,h,W,H);
 let r=rndg(921);
 for(let n=0;n<600;n++){
  let y=r()**2*F*.24,x=(r()*W+t*(n%3+1)*2)%(W+60)-50;
  let day=Math.abs(x-W*.5-F*Math.tan(sun))<F*.1&&Math.abs(sun)<1.4;
  p.fillStyle=night?'#9cbdff50':day?'#fff6cdcc':'#ffcca663';p.fillRect(x,h+y,(4+y*.28)*r(),1+y/160)
 }
 if(night)return;p.strokeStyle='#33273c';p.lineWidth=Math.max(1,F/780);
 for(let [an,el,k] of birds){
 let a=wrap(an+t*.011-cam.a);if(Math.abs(a)>1.3)continue;
 let x=W/2+F*Math.tan(a),y=h-F*(el+.005*cos(k+t))/cos(a),w=F*.007,v=sin(k+t*2.8)*w*.44;
 p.beginPath();p.moveTo(x-w,y-v);p.quadraticCurveTo(x-w*.4,y-w*.52,x,y);p.quadraticCurveTo(x+w*.4,y-w*.52,x+w,y-v);p.stroke()
 }
}
export function grade(p){
 const W=cam.w,H=cam.h,s=wrap(.162-cam.a);
 p.save();
 if(!cam.night&&Math.abs(s)<1.03&&cam.sunVisible){
  p.globalCompositeOperation='screen';
  let r=cam.f*.39,g=p.createRadialGradient(X,Y,2,X,Y,r);
  g.addColorStop(0,'#fffacdd2');g.addColorStop(.14,'#ffc06f67');g.addColorStop(.46,'#ff7d3823');g.addColorStop(1,'#ff542300');
  p.fillStyle=g;p.fillRect(X-r,Y-r,r*2,r*2);
  p.translate(X,Y);p.scale(1,.065);
  g=p.createRadialGradient(0,0,1,0,0,r*1.47);g.addColorStop(0,'#ffd89180');g.addColorStop(.2,'#ff945333');g.addColorStop(1,'#ff611800');
  p.fillStyle=g;p.fillRect(-r*1.5,-r*1.5,r*3,r*3);
 }
 p.restore();
 const v=p.createRadialGradient(W*.5,H*.45,H*.25,W*.5,H*.5,Math.hypot(W,H)*.56);
 v.addColorStop(0,'#07071800');v.addColorStop(.65,'#08082413');v.addColorStop(1,'#06061772');
 p.fillStyle=v;p.fillRect(0,0,W,H)
}
