// Rebuild the light and shadow field near the camera in world space so the
// same soft contacts and moving headlight pools work with either renderer.
import {cam,canvas,cos,sin} from './render.js'
import {G,people,cars,cops,enemies,props,blasts} from './game.js'
export const field=canvas(512),ctx=field.getContext('2d',{willReadFrequently:true})
const halo=canvas(64),p=halo.getContext('2d'),stops=p.createRadialGradient(32,32,1,32,32,32);
stops.addColorStop(0,'#fff');stops.addColorStop(.52,'#ffffffa0');stops.addColorStop(1,'#ffffff00');p.fillStyle=stops;p.fillRect(0,0,64,64)
function spot(x,z,r,l,a,k){
 ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.globalAlpha=k;ctx.drawImage(halo,-r,-l,r*2,l*2);ctx.restore()
}
function close(q){return Math.abs(q.x-cam.x)<42&&Math.abs(q.z-cam.z)<42}
function person(q){
 if(!close(q)||q.down||q.hp<=0)return;
 const {x,z,a}=q;
 const stride=q.moving?.29*sin(G.time*(q.fast?14.13:8.9)):.08;
 ctx.fillStyle='#ff0000';
 for(let s of [-1,1]){
  let u=x+s*(.135*cos(a)-stride*sin(a)),v=z+s*(.135*sin(a)+stride*cos(a));
  ctx.globalAlpha=.91;ctx.beginPath();ctx.ellipse(u,v,.125,.22,a,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#ff0000';ctx.lineWidth=.163;ctx.globalAlpha=.69;
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x-.45+s*.07,z+1.52);ctx.stroke()
 }
 ctx.globalAlpha=.8;
 ctx.beginPath();ctx.ellipse(x-.556,z+1.88,.285,.658,.29,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.arc(x-.748,z+2.49,.151,0,Math.PI*2);ctx.fill()
}
export function illuminate(){
 const x=cam.x,z=cam.z;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,512,512);
 ctx.setTransform(7,0,0,7,256-7*x,256-7*z);
 if(!G.drive)person(G.foot);
 for(let e of enemies)person(e);
 for(let e of people)person(e);
 if(G.ally)person(G.ally);
 for(let c of [...cars,...cops]){
  if(c.burnt||!close(c))continue;
  ctx.save();ctx.translate(c.x,c.z);ctx.rotate(c.a);ctx.fillStyle='#ff0000';
  ctx.globalAlpha=.61;ctx.beginPath();ctx.roundRect(-1.39,-2.42,2.78,4.98,.54);ctx.fill();
  ctx.globalAlpha=.97;ctx.beginPath();ctx.roundRect(-1.183,-2.243,2.366,4.61,.42);ctx.fill();
  ctx.restore()
 }
 for(let q of props)if(close(q)&&q.hp>0&&q.kind!=='camp'){
  ctx.fillStyle='#ff0000';ctx.globalAlpha=.74;
  ctx.beginPath();ctx.ellipse(q.x-.24,q.z+.56,q.kind==='drum'?.47:.874,1.04,.3,0,Math.PI*2);ctx.fill()
 }
 // Green stores the warm lighting contribution, blue the rear light.
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let c of [...cars,...cops]){
  if(c.burnt||!close(c))continue;
  let s=sin(c.a),k=cos(c.a);
  for(let d of [-.64,.64]){
   spot(c.x+s*7+d*k,c.z-k*7+d*s,2.71,6.14,c.a,G.night?.69:.135)
  }
 }
 for(let b of blasts)spot(b.x,b.z,b.r,b.r,0,b.life);
 ctx.restore();
 ctx.globalCompositeOperation='multiply';ctx.globalAlpha=1;ctx.fillStyle='#ffFF00';
 ctx.fillRect(x-40,z-40,80,80);ctx.globalCompositeOperation='source-over';
 for(let c of [...cars,...cops]){
  if(c.burnt||!close(c))continue;
  ctx.save();ctx.translate(c.x,c.z);ctx.rotate(c.a);ctx.fillStyle='#0000ff';
  for(let s of [-.71,.71]){
   for(let j=1;j<6;j++){
    ctx.globalAlpha=.078;ctx.beginPath();ctx.ellipse(s,2.95,j*.138,j*.3,0,0,Math.PI*2);ctx.fill()
   }
  }
  ctx.restore()
 }
 return field
}
