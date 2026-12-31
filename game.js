import {arsenal} from './arsenal.js'
import {contracts} from './contract-list.js'
import {project} from './render.js'
import {PI,TAU,cos,sin,clamp,mix,wrap,rndg,cam} from './render.js'
import {walls,ramps} from './world.js'
const rng=rndg(6442),int=n=>Math.floor(rng()*n),rand=(a,b)=>mix(a,b,rng());
const road=n=>100*Math.round(n/100),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pos=(x,z)=>({x,z}),move=(a,b,step)=>a+clamp(b-a,-step,step)
export const keys={},cars=[],people=[],cops=[],loot=[],smoke=[],sparks=[],trails=[],shots=[];

export const enemies=[],drops=[],props=[],missiles=[],blasts=[],wrecks=[];
export const bag=arsenal.map(w=>({rounds:w.clip,spare:w.reserve}));
export const jobs=[
 ['Pier pickup',950,[
  [2.4,-63,'Drive to Sunbreak Pier','drive'],
  [14.8,-63,'Get out and grab the case','foot'],
  [-200,-100,'Deliver the case to Midtown','drive']
 ]],
 ['Grand theft',1800,[
  [-207,-133,'Steal the gold Viper','steal'],
  [0,0,'Lose the patrols','escape'],
  [-400,-198,'Take the Viper to the chop shop','return']
 ]],
 ['Rush hour',2250,[
  [-400,-100,'Drive to the starting line','drive'],
  [-300,-100,'Race to the first gate','gate',52],
  [-300,100,'Head south to the park','gate'],
  [-100,100,'Cut east through Miramar','gate'],
  [-100,200,'Cross the finish line','gate']
 ]],
 ['Inside job',3200,[
  [-312,300,'Meet the lookout on foot','foot'],
  [-411,200,'Grab the bank haul on foot','bank'],
  [0,0,'Escape the police','escape'],
  [-600,40,'Drop the haul at the docks','any']
 ]],
 ['Hang time',2750,[
  [-506,243,'Drive south to the launch point','drive'],
  [-506,260,'Hit the ramp above 60 km/h','jump'],
  [-500,400,'Reach the south quay','drive']
 ]],
 ['The last run',5200,[
  [-600,284,'Collect the cargo in a car','cargo'],
  [-600,0,'Pass the port checkpoint','gate',82],
  [-400,0,'Break through the city','gate'],
  [-400,-300,'Turn east at North Hills','gate'],
  [0,-300,'Get to the coast','gate'],
  [0,0,'Shake the last patrols','escape'],
  [0,-63,'Return to the pier','any']
 ]]
];
export const G={time:0,contract:0,cleared:[],weapon:3,armor:65,notice:'',noticeTime:0,scope:false,
 cursor:null,flash:0,lastHit:0,kill:0,damageAngle:0,crew:0,score:0,combo:0,
 alert:false,damageTime:0,deal:0,objective:null,ally:null,van:null,wave:0,respawnWave:0,held:0,night:false,taxi:null,fares:0,drive:null,foot:{x:2,z:68,a:0,skin:0,y:0,vy:0},cash:1250,hp:100,heat:0,seen:0,busted:0,rank:0,stage:0,mode:'play',camera:0,look:0,pitch:0,view:0,started:false,boost:false,nitro:100,slide:false,impact:0,msg:'',rem:0,sub:'',msgType:0,timer:0,deadline:0,wait:0,respawn:0,streak:0,stashes:[],up:[0,0,0],roam:false,pin:null,aim:0,shot:0,clip:12,reload:0,nearest:null,saveOk:true,paint:0,marker:null,hit:0,drift:0,air:0,fire:false,stun:0};
// These two stashes would overlap the case and vault props while their jobs are active.
export const visibleCase=item=>!(G.contract===1&&item.id===2||G.contract===4&&item.id===7);
export const actor=()=>G.drive||G.foot;
export const contract=()=>contracts[G.contract];
export const job=()=>G.taxi||(contract()?[contract().name,contract().fee,contract().stages]:G.roam?undefined:jobs[G.rank]);
export const step=()=>job()?.[2][G.stage];
export function target(){
 if(G.pin)return G.pin;
 let s=step(),kind=s?.[3];
 if(!s||kind==='escape')return null;
 if(kind==='return'&&G.drive!==gold||kind==='steal')return gold;
 if(kind==='truck'||kind==='handoff'&&G.drive!==G.van||kind==='chase')return G.van;
 if(kind==='grab')return G.objective;
 if(kind==='jam')return nearest(props.filter(p=>p.kind==='tower'&&p.hp>0));
 if(['fight','defend','hold'].includes(kind))return nearest(enemies.filter(e=>!e.officer&&e.hp>0))||pos(...s);
 if(kind==='rescue'||kind==='escort'&&G.drive!==G.cab)return kind==='escort'?G.cab:G.ally;
 return pos(...s)
}
export function region(q){
 if(q.x>-42)return q.z< -207?'North Beach':q.z<5?'Sunbreak Pier':q.z>238?'South Beach':'Ocean Drive';
 if(q.x< -494)return q.z<0?'Port Azure':'The Docks';
 return q.z<-250?'North Hills':q.z>233?'Palm Heights':q.x<-309?'West End':q.z>12?'Miramar':'Midtown'
}
const SAVE='sunbreak.city.career.v3';
export function save(){
 let {cash,rank,up,stashes,paint,fares,weapon,contract,cleared,roam}=G;
 try{localStorage.setItem(SAVE,JSON.stringify({cash,rank,up,stashes,paint,fares,weapon,contract,cleared,roam}));G.saveOk=true}catch{G.saveOk=false}
}
export function tell(msg,sub='',sec=2.6,type=0){Object.assign(G,{msg,sub,rem:sec,msgType:type})}
let gold,hero,steer=0,lastCrash=0,pursuit=0,nextCar=0,driftClock=0,dragDelay=0;
export let emit=()=>{};
export function setSound(f){emit=f}
function makeCar(x,z,a,type=1,color=int(10),auto=false){
 let q={x,z,a,type,color,auto,v:auto?rand(8,14):0,turn:0,y:0,vy:0,dx:0,dz:0,hp:100,id:nextCar++,cool:0};
 cars.push(q);return q
}
export function startGame(){
 try{
 let d=JSON.parse(localStorage.getItem(SAVE));
 if(d&&Array.isArray(d.up)&&d.up.length===3&&Array.isArray(d.stashes)&&Number.isInteger(d.rank)&&d.rank>=0&&d.rank<=jobs.length)Object.assign(G,{cash:d.cash,rank:d.rank,up:d.up,stashes:d.stashes,paint:d.paint||0,fares:d.fares||0,weapon:arsenal[d.weapon]?d.weapon:3,contract:Number.isInteger(d.contract)&&d.contract>=-1&&d.contract<contracts.length?d.contract:0,cleared:Array.isArray(d.cleared)?d.cleared:[],roam:d.roam===true})
 }catch{G.saveOk=false}
 hero=G.drive=makeCar(2.35,68,0,0,G.paint);
 gold=makeCar(-207,-133,0,0,2);
 for(let i=0;i<7;i++)for(let j=-4;j<4;j++){
  let x=-100*i,z=j*100+50,s=int(2)?1:-1;
  if(i===0&&j===0)continue;
  for(let k=0;k<2;k++){
   let q=makeCar(x+s*(k?6.37:2.16),z+rand(-35,35),s>0?0:PI,int(4)?1:0,int(10),true);
   if(i===0&&j===-1&&q.a===PI)q.z=-71;
   s=-s
  }
  if(i<6)makeCar(x-50+rand(-32,32),j*100+s*2.2,s>0?PI/2:-PI/2,int(3)?1:0,int(10),true);
  if(!(i===2&&j===-2))makeCar(x+9.15,z+rand(-31,31),0,int(3)?1:0);
  if(i>0&&int(2))makeCar(x-9.15,z-13,PI,int(3)?1:0)
 }
 makeCar(-2.8,45,PI,1,1,true);makeCar(6.25,31,0,1,2,true);
 makeCar(-9.12,31,PI,0,4);makeCar(9.1,86,0,1,6);
 for(let k=0;k<255;k++){
 let i=int(7),j=int(8)-4,a=int(2)?0:PI,s=int(2)?1:-1;
 let x=-100*i+s*rand(11.45,13.7),z=100*j+rand(13,87);
 people.push({x,z,a,home:j*100+50,speed:rand(.65,1.72),skin:1+int(6),moving:true,down:0,panic:0})
 }
 for(let q of [[13.55,42,0,3],[-12.7,44,PI,5],[14.4,23,0,6],[-11.38,12,PI,1],[13.45,12,PI,4]])people.push({x:q[0],z:q[1],a:q[2],home:50,speed:1,skin:q[3],moving:true,down:0,panic:0});
 let locations=[[24,56],[-50,150],[-250,-350],[-545,55],[-300,350],[-117,-50],[-350,-121],[-450,-50],[-12,312],[-575,-100],[-259,0],[22,-183]];
 locations.forEach(([x,z],id)=>{if(!G.stashes.includes(id))loot.push({x,z,id})});
 resetStage(true);
 camera(1,true)
}
const wallCells=new Map();
function obstacles(x,z){
 let i=Math.floor(x/20),j=Math.floor(z/20),key=i*1000+j;
 if(!wallCells.has(key))wallCells.set(key,walls.filter(w=>w.r>i*20-3&&w.l<i*20+23&&w.b>j*20-3&&w.f<j*20+23));
 return wallCells.get(key)
}
function behindVault(x,z,r=0){
 // The metal cabinet is a movable mission prop. Don't allow the character
 // or an over-the-shoulder camera to clip through its doors.
 return G.contract===4&&Math.abs(x+450)<2.2+r&&Math.abs(z+53)<1.2+r
}
function free(x,z,r=.45,playerY=0,ignorePalm=false){
 if(x< -610+r||x>34.8-r||z< -411+r||z>411-r)return false;
 for(let w of obstacles(x,z)){
 if(x>w.l-r&&x<w.r+r&&z>w.f-r&&z<w.b+r&&playerY<w.h&&!(ignorePalm&&w.kind==='palm'))return false
 }
 return true
}
function nearCar(){
 let best=4.55,q=null;
 for(let c of cars)if(!c.burnt&&c!==G.drive&&c.hp>0&&c.y<1&&!c.courier){let d=dist(c,G.foot);if(d<best){best=d;q=c}}
 return q
}
export function enter(){
 if(G.respawn>0||G.mode!=='play')return;
 let q=G.drive,f=G.foot;
 if(q){
  if(Math.abs(q.v)>13||q.y>.35){tell('Slow down','Brake before getting out',1.4);return}
  let found=false;
  for(let s of [1.97,-1.97,2.63,-2.63]){
   let x=q.x+s*cos(q.a),z=q.z+s*sin(q.a);
   if(free(x,z)){Object.assign(f,{x,z,a:q.a,y:0,vy:0,moving:false});found=true;break}
  }
  if(!found){tell('Doors blocked','Move the car and try again');return}
  G.drive=null;G.boost=false;q.v=q.dx=q.dz=0;G.view=q.a;G.look=0;G.pitch=0;
  G.slide=false;G.nearest=q;emit('door');return
 }
 q=nearCar();
 if(!q){tell('No ride nearby','Stand beside a car and press F',1.8);return}
 if(q===G.van&&step()?.[3]==='fight'){tell('Truck locked','Take out the guards first',1.45);return}
 if(q===gold&&!contract()&&!G.roam&&G.rank===0){tell('Locked','This ride is reserved for a job');return}
 if(q.auto)crime(1);
 G.drive=q;G.scope=false;G.aim=0;q.auto=false;q.v=0;q.dx=q.dz=0;G.view=q.a;G.look=0;G.pitch=0;emit('door');
 tell(q.type===0?'Viper GT':q.type===1?'Marino LX':q.type===3?'Atlas armored':'Patrol 8','Ride acquired',1.4)
}
function crime(n){
 if(!G.heat)pursuit=0;
 G.heat=clamp(Math.max(G.heat,n),1,5);G.seen=0;
}
function clearHeat(){cops.length=0;for(let i=enemies.length-1;i>=0;i--)if(enemies[i].officer)enemies.splice(i,1);G.heat=G.seen=G.busted=0;pursuit=0}
export function resetStage(initial=false){
 let spawns=[[2.35,68,0],[-204,-101,0],[-398,-180,PI],[-102,204,-PI/2],[-506,201,PI],[-592,393,0]];
 clearEncounter();
 let [x,z,a]=contract()?.spawn||spawns[G.roam?0:G.rank]||spawns[0];G.taxi=null;
 Object.assign(hero,{x,z,a,type:0,color:G.paint,hp:100,y:0,vy:0,v:0,dx:0,dz:0,auto:false,burnt:false});
 Object.assign(gold,{x:-207,z:-133,a:0,hp:100,v:0,dx:0,dz:0,burnt:false,y:0,vy:0});
 Object.assign(G,{drive:hero,view:a,stage:0,wait:0,deadline:0,respawn:0,hp:100,nitro:100,look:0,pitch:0,boost:false,pin:null,clip:12,reload:0,fire:false,aim:0,slide:false});
 clearHeat();refill();G.armor=65;G.rem=0;G.damageTime=-10;G.fireTap=false;G.triggerLatch=false;G.scope=false;G.cursor=null;G.impact=0;G.shot=0;G.air=0;G.drift=0;G.busted=0;
 if(contract())setupContract();else if(G.roam||G.rank===jobs.length)spawnCamps();
 if(!initial)tell('Back on the road',job()?.[0]||'Free roam',1.8)
}
export function recover(){
 if(G.heat){tell('Still wanted','Lose the patrols before recovering');return}
 let q=actor(),x=clamp(road(q.x),-600,0),z=clamp(road(q.z),-400,400);
 if(Math.abs(q.x-x)<Math.abs(q.z-z)){q.x=x+2.2;q.a=0}
 else{q.z=z+2.2;q.a=PI/2}
 Object.assign(q,{y:0,vy:0,v:0,dx:0,dz:0});G.view=q.a;G.look=0;G.pitch=0;G.air=0;tell('Recovered','Back on the street',1.2)
}
export function newCampaign(){
 Object.assign(G,{rank:0,contract:-1,roam:false,stage:0,pin:null});resetStage();save()
}
function fail(reason,cost=0){
 if(G.respawn>0)return;
 G.cash=Math.max(0,G.cash-cost);G.respawn=2.8;G.boost=false;G.slide=false;G.deadline=0;
 tell(reason,cost?'$'+cost+' fine  /  Returning to your ride':'Retrying from the job start',2.7,2);emit('crash');save()
}
export function purchase(i){
 if(i===3){let price=250;if(!G.drive||G.cash<price||G.drive.hp>=100)return;G.drive.hp=100;G.cash-=price}
 else{let cost=[750,900,1200][i]*(G.up[i]+1);if(G.cash<cost||G.up[i]>=3)return;G.up[i]++;G.cash-=cost}
 save();emit('cash')
}
export function paint(i){if(G.drive){G.drive.color=i;if(G.drive===hero){G.paint=i;save()}}}
function complete(){
 let name=job()[0],money=job()[1];G.cash+=money;G.rank++;if(G.rank===1)Object.assign(gold,{x:-207,z:-133,a:0,burnt:false,v:0,hp:100});G.stage=0;G.wait=3;G.deadline=0;G.pin=null;
 tell(G.rank===jobs.length?'City legend':'Job complete',name+'   +$'+money.toLocaleString('en-US'),3,1);emit('cash');save()
}
export function fare(){
 G.contract=-1;G.roam=true;G.stage=0;G.wait=0;G.deadline=0;G.pin=null;
 if(G.taxi){G.taxi=null;tell('Off duty','Free roam');return}
 let q=actor(),x=clamp(road(q.x),-600,0),z=clamp(road(q.z),-400,400),u,v;
 if(Math.abs(q.x-x)<Math.abs(q.z-z))z=clamp(q.z-Math.sign(cos(q.a)||1)*54,-394,394);
 else x=clamp(q.x+Math.sign(sin(q.a)||1)*54,-594,-6);
 do{u=-100*int(7);v=(int(9)-4)*100}while(Math.abs(x-u)+Math.abs(z-v)<310);
 let pay=200+Math.floor((Math.abs(x-u)+Math.abs(z-v))*.67);
 G.taxi=['Taxi duty',pay,[[x,z,'Stop for your passenger','pickup'],[u,v,'Stop at '+region({x:u,z:v}),'drop']]];
 tell('Taxi duty','Stop in the marker to pick up a fare')
}
export function isViper(){return G.drive===gold}
function missions(dt){
 let q=actor();
 if(G.pin&&dist(q,G.pin)<6){G.pin=null;tell('Waypoint reached','',1.5)}
 if(G.wait>0){G.wait-=dt;return}
 let s=step();if(!s)return;
 let [x,z,text,kind,clock]=s;
 if(clock&&!G.deadline)G.deadline=G.time+clock;
 if(G.deadline&&G.time>=G.deadline){fail('Time expired');return}
 if(!contract()&&!G.roam&&G.rank===1&&gold.burnt){fail('Viper wrecked');return}
 if(contract()){contractTick(s,dt);return}
 if(G.taxi){
  if(G.heat){G.taxi=null;G.stage=0;tell('Fare cancelled','Lose the patrols',1.6,2);return}
  if(kind==='drop'&&q!==G.cab){G.taxi=null;G.stage=0;tell('Fare cancelled','You left the car',1.7,2);return}
  if(!G.drive||dist(q,{x,z})>8||Math.abs(q.v)>3)return;
  if(kind==='pickup'){G.cab=q;G.stage=1;G.picked=G.time;tell('Passenger aboard',step()[2]);emit('door')}
  else{let pay=G.taxi[1]+Math.max(0,Math.floor(180-3*(G.time-G.picked)));G.cash+=pay;G.fares++;
   G.taxi=null;G.stage=0;save();emit('cash');tell('Fare complete','+$'+pay+'   /   Y for another fare',3,1)}
  return
 }
 let radius=kind==='foot'||kind==='bank'?3.1:kind==='gate'?10:8;
 let ok=dist(q,pos(x,z))<radius;
 switch(kind){
 case 'steal':ok=G.drive===gold;break;
 case 'escape':ok=G.heat===0;break;
 case 'return':ok=ok&&G.drive===gold&&!G.heat;break;
 case 'bank':case 'foot':ok=ok&&!G.drive;break;
 case 'jump':ok=q.y>1.8&&ok&&Math.abs(q.v)>16;break;
 case 'any':break;
 default:ok=ok&&!!G.drive;
 }
 if(!ok)return;
 if(kind==='bank'||kind==='steal'||kind==='cargo')crime(kind==='cargo'?4:kind==='bank'?3:2);
 if(G.stage===job()[2].length-1){complete();return}
 G.stage++;if(step()[3]==='escape')G.deadline=0;
 let message={foot:'Case secured',bank:'Grab the wheel!',steal:'Viper stolen',cargo:'Cargo loaded',escape:'In the clear',jump:'Clean takeoff'}[kind];
 if(message)tell(message,step()[2],2,1);
 emit('check')
}
function particle(x,y,z,hot=false){
 let a=rand(0,TAU),s=rand(1,hot?8:2);
 (hot?sparks:smoke).push({x,y,z,dx:s*sin(a),dz:s*cos(a),dy:hot?rand(1,7):rand(.5,2),life:hot?.53:.83})
}
function impact(n,x,z){
 if(G.time-lastCrash<.43||n<5)return;
 lastCrash=G.time;G.impact=clamp(n*.009,0,.38);
 if(G.drive)G.drive.hp-=Math.max(0,(n-8)*.64)/(1+.32*G.up[2]);else G.hp-=8;
 for(let i=0;i<15;i++)particle(x,.62,z,true);emit('crash')
}
function steerCar(dt,q){
 let gas=keys.KeyW||keys.ArrowUp,back=keys.KeyS||keys.ArrowDown,
 input=+(!!(keys.KeyD||keys.ArrowRight))-(!!(keys.KeyA||keys.ArrowLeft)),shift=keys.ShiftLeft||keys.ShiftRight;
 let v=Math.abs(q.v),sgn=Math.sign(q.v),speed=q.type===0?46:36,land=q.y<.26,offroad=q.x>18.8;
 G.slide=!!(keys.Space&&v>6&&land);
 if(!shift)G.stun=0;
 G.boost=!!(shift&&gas&&q.v>1&&G.nitro>0&&G.stun<=0);
 G.nitro=clamp(G.nitro+dt*(G.boost?-28/(1+.27*G.up[1]):9),0,100);
 if(G.nitro<.05)G.stun=1;
 let vmax=speed*(1+.09*G.up[0])*(offroad?.54:1);
 steer=move(steer,input,dt*(input?5.8:8.75));q.turn=steer;
 let steerRate=(1.59-.016*clamp(v-12,0,29))*(G.slide?1.76:1);
 let oldAngle=q.a; q.a=wrap(q.a+steer*steerRate*clamp(v*.227,0,1)*dt*sgn*(land?1:.65));
 if(gas&&!back){q.v+=dt*(q.v<-.3?25:(q.type===0?13.6:10.4)*(1-.46*v/vmax)*(1+.1*G.up[0])+(G.boost?21:0))}
 else if(back){q.v-=dt*(q.v>.15?26:8.5)}
 else q.v=move(q.v,0,dt*(2.8+v*.04));
 if(keys.Space&&land)q.v=move(q.v,0,dt*(gas?13:22));
 let limit=vmax+(G.boost?17:0);if(q.v>limit)q.v=Math.max(limit,q.v-dt*17);
 q.v=Math.max(q.v,-12);
 let blend=1-Math.exp(-dt*(land?(G.slide?3.4:11):2)),s=sin(q.a),c=cos(q.a);
 q.dx=mix(q.dx,q.v*s,blend);q.dz=mix(q.dz,-q.v*c,blend);
 let x=q.x+q.dx*dt,z=q.z+q.dz*dt;
 const valid=(X,Z)=>!behindVault(X,Z,1.45)&&free(X,Z,1.04,q.y)&&free(X+s*1.24,Z-c*1.24,.89,q.y)&&free(X-s*1.24,Z+c*1.24,.91,q.y);
 if(!valid(q.x,q.z)){q.a=oldAngle;s=sin(q.a);c=cos(q.a)}
 let bump=false;
 if(valid(x,q.z))q.x=x;
 else{if(Math.abs(s)>.17&&Math.abs(q.dx)>2)bump=true;q.dx*=-.26}
 if(valid(q.x,z))q.z=z;
 else{if(Math.abs(c)>.17&&Math.abs(q.dz)>2)bump=true;q.dz*=-.26}
 if(bump){impact(v,q.x+s*2*sgn,q.z-c*2*sgn);q.v=-q.v*.235}
 // Ramps and ballistic airtime
 let surface=0,launch=false;
 for(let r of ramps)if(Math.abs(q.x-r.x)<2.62){
 let u=5-(q.z-r.z)*r.s;
 if(u>=0&&u<=10){surface=.08+.262*u;launch=u>9&&q.v*c*r.s>5}
 }
 q.vy-=dt*21;q.y+=q.vy*dt;
 if(q.y<=surface){if(G.air>.6){let pay=Math.round(G.air*100);G.cash+=pay;tell('Air time',G.air.toFixed(1)+' s   +$'+pay,1.6,1);save()}G.air=0;q.y=surface;q.vy=launch?Math.min(13,4+v*.18):0}
 else G.air+=dt;
 if(G.slide){
  if(Math.abs(steer)>.4){G.drift+=v*dt*2;driftClock=.72}
  if(rng()<.55)for(let k of [-1,1]){
   let X=q.x+k*c*.93-1.48*s,Z=q.z+k*s*.93+1.48*c;
   particle(X,.23,Z);trails.push({x:X,z:Z,a:q.a,life:4})
  }
 }
 driftClock-=dt;
 if(driftClock<=0&&G.drift>2){let val=Math.floor(G.drift);G.cash+=val;G.drift=0;if(G.rem<=0)tell('Drift','+$'+val,1,1);save()}
 if(q.hp<32&&rng()<.32)particle(q.x+1.4*s,1.3,q.z-1.4*c);
 if(q.hp<=0){destroyCar(q);fail('Wrecked',250)}
}
function walk(dt){
 let f=G.foot,h=+(!!keys.KeyD)-+(!!keys.KeyA),v=+(!!(keys.KeyW||keys.ArrowUp))-+(!!(keys.KeyS||keys.ArrowDown));
 G.view+=dt*2.66*(+(!!(keys.KeyE||keys.ArrowRight))-+(!!(keys.KeyQ||keys.ArrowLeft)));
 let a=G.view+Math.atan2(h,v),speed=keys.ShiftLeft||keys.ShiftRight?9:5.5;
 f.moving=!!(h||v);f.fast=speed>6;
 if(f.moving){
  let x=f.x+sin(a)*speed*dt,z=f.z-cos(a)*speed*dt;
  if(!behindVault(x,f.z,.32)&&free(x,f.z,.32,f.y))f.x=x;
  if(!behindVault(f.x,z,.32)&&free(f.x,z,.32,f.y))f.z=z
 }
 if(G.scope||G.aim>0)f.a=G.aim>0?G.gunAngle:G.view;else if(f.moving)f.a=a;else f.a=G.view;
 if(keys.Space&&f.y===0)f.vy=6.4;
 f.vy-=dt*17;f.y=Math.max(0,f.y+f.vy*dt);
 G.nearest=nearCar();
}
// Project onto the nearest street, then choose the shortest pair of intersections.
function anchors(q){
 let x=clamp(road(q.x),-600,0),z=clamp(road(q.z),-400,400);
 let vertical=Math.abs(q.x-x)<Math.abs(q.z-z);
 let p=vertical?pos(x,q.z):pos(q.x,z),ends=[];
 for(let op of [Math.floor,Math.ceil]){
  let e=vertical?pos(x,clamp(op(q.z/100)*100,-400,400)):pos(clamp(op(q.x/100)*100,-600,0),z);
  if(!ends.length||dist(e,ends[0])>0)ends.push(e)
 }
 return {p,ends,vertical}
}
export function route(q,d){
 if(!d)return [];
 let a=anchors(q),b=anchors(d),best=1e6,path=[];
 if(a.p.x===b.p.x||a.p.z===b.p.z)return [q,a.p,b.p,d];
 for(let u of a.ends)for(let v of b.ends){
  let l=dist(a.p,u)+Math.abs(u.x-v.x)+Math.abs(u.z-v.z)+dist(v,b.p);
  if(l<best){best=l;path=[q,a.p,u,a.vertical?pos(v.x,u.z):pos(u.x,v.z),v,b.p,d]}
 }
 return path
}
function spawnPatrol(){
 let q=actor(),pos0=anchors(q).p,car;
 for(let i=0;i<12;i++){
  let side=int(2)?1:-1,x=pos0.x,z=pos0.z;
  if(x===road(x))z+=rand(32,62)*side;else x+=rand(32,62)*side;
  if(!free(x,z,1.25)||cops.some(c=>dist(c,{x,z})<7))continue;
  car={x,z,a:Math.atan2(q.x-x,z-q.z),type:2,color:0,v:15,turn:0,hp:100,cop:true,cool:0,stuck:0};
  cops.push(car);break
 }
}
function police(dt){
 if(!G.heat)return;
 let q=actor();pursuit-=dt;
 if(pursuit<0&&cops.length<Math.min(6,G.heat+1)&&G.seen<2.3){spawnPatrol();pursuit=3.6}
 let watching=false,grabbing=false;
 for(let i=cops.length-1;i>=0;i--){
  let c=cops[i],d=dist(q,c);
  if(d>194||c.burnt||c.stuck>5){cops.splice(i,1);continue}
  if(!G.drive&&d<17&&!c.deployed&&G.heat>=2&&enemies.filter(e=>e.officer&&e.hp>0).length<3){
   const officer=spawnEnemy(c.x+1.8*cos(c.a),c.z+1.8*sin(c.a),false,true);
   c.deployed=officer;c.v=0
  }
  if(c.deployed&&c.deployed.hp>0&&!G.drive&&d<36){
   if(d<25&&canSee(c.deployed,q))watching=true;
   if(d<2.2)grabbing=true;
   continue
  }
  let clear=true;
  for(let f=3;f<d-2;f+=4)if(!free(mix(c.x,q.x,f/d),mix(c.z,q.z,f/d),.8,.1,true)){clear=false;break}
  if(clear&&d<38+G.heat*3)watching=true;
  let dest=clear?q:route(c,q).slice(2).find(p=>dist(p,c)>4.5)||q;
  let a=Math.atan2(dest.x-c.x,c.z-dest.z),dif=wrap(a-c.a);
  c.a+=clamp(dif,-dt*3.2,dt*3.2);c.turn=clamp(dif*2,-1,1);
  c.v=move(c.v,Math.min(18+G.heat*3,d*.88+6,Math.abs(dif)>.56?8:39),dt*14);
  let x=c.x+c.v*dt*sin(c.a),z=c.z-c.v*dt*cos(c.a);
  for(let o of cops)if(o!==c&&dist(o,c)<3.4){x+=(c.x-o.x)*dt*2;z+=(c.z-o.z)*dt*2}
  if(d<(G.drive?3.35:2.3)&&(!q.y||q.y<1.4)){
   grabbing=true;
   if(c.cool<=0){
    c.cool=1.2;
    if(G.drive){impact(Math.abs(q.v)*.42+6,c.x,c.z);q.v*=.85;q.hp-=3/(1+G.up[2]*.3)}
    else{G.hp-=9;G.impact=.09}
    c.hp-=Math.abs(q.v||0)*.87;if(c.hp<=0)c.burnt=true;
   }
   c.v=0
  }else if(free(x,z,1)){c.x=x;c.z=z;c.stuck=0}
  else{c.stuck+=dt;c.v=-6;c.a+=dt*1.51}
  c.cool-=dt
 }
 G.busted=clamp(G.busted+dt*(grabbing&&Math.abs(q.v||0)<4?1:-1.65),0,3.3);
 if(G.busted>=3.28||G.hp<=0){fail('Busted',500);return}
 G.seen=watching?0:G.seen+dt;
 if(G.seen>5.5+G.heat*.85){
  let pay=G.heat*125;G.cash+=pay;clearHeat();tell('Escaped','Patrols lost   +$'+pay,2.1,1);emit('cash');save()
 }
}
function traffic(dt){
 let q=actor(),f=G.foot;
 for(let c of cars){
  if(c===q||c.burnt)continue;
  c.cool-=dt;
  if(c.auto){
   if(contract()&&G.contract===0&&G.stage===0&&Math.abs(c.x)<10&&c.z>28&&c.z<82){c.z=c.a===0?-123:125;continue}
   let s=sin(c.a),k=cos(c.a);
   let d=dist(q,c),braking=d<13&&Math.abs((q.x-c.x)*k+(q.z-c.z)*s)<1.96&&((q.x-c.x)*s-(q.z-c.z)*k)>0;
   if(!braking&&d<125&&(!c.scan||G.time>=c.scan)){
    c.scan=G.time+.12;c.queue=false;
    for(let o of cars){
     if(c===o||o.burnt||Math.abs(c.x-o.x)>11||Math.abs(c.z-o.z)>11)continue;
     let ahead=(o.x-c.x)*s-(o.z-c.z)*k;
     if(ahead>.12&&ahead<9&&Math.abs((o.x-c.x)*k+(o.z-c.z)*s)<1.65&&(!o.auto||Math.abs(o.a-c.a)<.05)){c.queue=true;break}
    }
   }
   braking=braking||c.queue;c.v=move(c.v,braking?0:9+c.id%7,dt*(braking?23:4));
   c.x+=s*c.v*dt;c.z-=k*c.v*dt;
   if(c.x< -607)c.x=-2;else if(c.x>7)c.x=-601;
   if(c.z< -406)c.z=399;else if(c.z>406)c.z=-399
  }
  if(q.y>1.6||Math.abs(q.x-c.x)>5||Math.abs(q.z-c.z)>5)continue;
  let dx=q.x-c.x,dz=q.z-c.z,lat=dx*cos(c.a)+dz*sin(c.a),lon=dx*sin(c.a)-dz*cos(c.a);
  if(!G.drive){
   if(Math.abs(lat)<1.23&&Math.abs(lon)<2.42){
    let overlap=1.28-Math.abs(lat),s=lat<0?-1:1;
    let x=q.x+s*overlap*cos(c.a),z=q.z+s*overlap*sin(c.a);
    if(free(x,z))Object.assign(q,{x,z})
   }
   continue
  }
  let a=q.a-c.a,minX=2.02+Math.abs(sin(a))*1.08,minZ=3.12+Math.abs(cos(a))*1.08;
  if(Math.abs(lat)<minX&&Math.abs(lon)<minZ&&c.cool<=0){
   let v=Math.abs(q.v-c.v*cos(a));
   if(v>19&&c.auto)crime(Math.min(5,G.heat+1));
   if(v>4)impact(v,(q.x+c.x)*.5,(q.z+c.z)*.5);
   c.cool=.91;
   if(v>7){c.hp-=v*.92;if(c.hp<=0)destroyCar(c)}
   let off=Math.sign(lat||1)*Math.min(minX-Math.abs(lat)+.33,1.97);
   let X=c.x-off*cos(c.a),Z=c.z-off*sin(c.a);
   if(free(X,Z,1.07)&&c!==gold&&c!==G.van&&!c.auto){c.x=X;c.z=Z}
   if(c.auto)c.v*=.38;
   q.v*=v>12?-.19:.23;q.dx*=-.19;q.dz*=-.19;
   if(v>12)emit('horn')
  }
 }
 for(let p of people){
  if(p.down>0){p.down-=dt;continue}
  if(dist(q,p)>106)continue;
  let d=dist(q,p),speed=p.speed;
  if(d<17&&((q.v&&Math.abs(q.v)>7)||G.heat||G.aim>0)){p.panic=2.2;p.a=p.z>q.z?PI:0}
  p.panic=Math.max(0,p.panic-dt);if(p.panic>0)speed*=3.5;
  p.z-=cos(p.a)*dt*speed;
  if(p.z<p.home-37)p.a=PI;if(p.z>p.home+37)p.a=0;
  if(d<1.66&&G.drive&&Math.abs(q.v)>5&&q.y<1.6){p.down=18;crime(Math.min(5,G.heat+1));q.v*=.86;emit('door')}
 }
}
export function lookAround(x,y){
 if(G.drive){G.look=wrap(G.look+x);dragDelay=1.4}
 else G.view=wrap(G.view+x);
 G.pitch=clamp(G.pitch+y,-.22,.245)
}
export function camera(dt,instant=false){
 let q=actor(),v=Math.abs(q.v||0),car=!!G.drive;
 dragDelay-=dt;if(dragDelay<=0&&car)G.look*=Math.exp(-dt*4.1);
 if(car)G.pitch*=Math.exp(-dt*2.7);
 if(car)G.view=instant?q.a:wrap(G.view+wrap(q.a-G.view)*(1-Math.exp(-dt*8.4)));
 cam.a=G.view+G.look+(keys.KeyV?PI:0);
 let mode=G.camera,dist=car?[8.45,5.72,11.3][mode]:4.36,height=car?[3.29,2.25,5.45][mode]:2.24;
 if(!car){
   height=2.09;dist=4.62;
   if(G.scope){dist=2.73;height=1.855}
  }
 let s=sin(cam.a),c=cos(cam.a),shake=G.impact*.23;
 dist+=car?Math.min(v*.015,.68):0;
 let sh=car?0:G.scope?.64:.86;
 let x=q.x+sh*c,z=q.z+sh*s;
 if(behindVault(x,z,.23)){x=q.x;z=q.z}
 for(let n=.4;n<dist;n+=.3){
  let px=x-s*n,pz=z+c*n;
  if(behindVault(px,pz,.27)||!free(px,pz,.22,1.56+q.y,true)){
   dist=Math.max(.67,n-.29);
   height=car?clamp(.68+(dist-1.5)*.47,1.28,height):clamp(1.22+dist*.24,1.53,height);break
  }
 }
 if(behindVault(x-s*dist,z+c*dist,.17)){dist=0;height=1.66}
 cam.near=dist;cam.x=x-s*dist+shake*(rng()-.5);cam.z=z+c*dist+shake*(rng()-.5);
 cam.y=height+q.y*.81+shake*(rng()-.5);
 let base=car?(mode===2?.344:mode===1?.332:.385):G.scope?.425:.404;
 cam.sunVisible=true;for(let n=2;n<158;n+=2){if(!free(cam.x+n*.161,cam.z-n*.987,.05,cam.y+n*.104,true)){cam.sunVisible=false;break}}
 cam.horizon=base-G.pitch+(G.flash*.037);
 cam.lens=mix(cam.lens,car?(G.boost?.79:.921):G.scope?(G.weapon===4?2.32:1.14):.965,clamp(dt*12,0,1))
}
export function simulate(dt){
 if(G.mode!=='play')return;
 G.time+=dt;G.rem-=dt;G.hit=Math.max(0,G.hit-dt);G.impact=move(G.impact,0,dt*.89);
 if(G.respawn>0){G.respawn-=dt;if(G.respawn<=0)resetStage();return}
 if(!G.started)return;
 if(G.drive)steerCar(dt,G.drive);else walk(dt);
 weaponsTick(dt);combatTick(dt);traffic(dt);
 if(!G.respawn){if(G.hp<=0)fail('Downed',250);else if(G.drive&&G.drive.hp<=0)fail('Wrecked',250);else police(dt)}
 if(!G.respawn)missions(dt);
 if(!G.heat&&G.time-G.damageTime>6)G.hp=Math.min(100,G.hp+dt*3);
 let q=actor();
 for(let j=loot.length-1;j>=0;j--){
  if(visibleCase(loot[j])&&dist(q,loot[j])<2.6){
   G.stashes.push(loot[j].id);loot.splice(j,1);G.cash+=500;save();emit('cash');tell('Hidden cash','+$500   /   '+G.stashes.length+' of 12 cases',2.3,1)
  }
 }
 for(let arr of [smoke,sparks,trails,shots])for(let i=arr.length-1;i>=0;i--){
  let p=arr[i];p.life-=dt;
  if(p.life<=0){arr.splice(i,1);continue}
  if(p.dx!=null){p.x+=dt*p.dx;p.z+=dt*p.dz;p.y+=dt*p.dy;if(arr===sparks)p.dy-=15*dt}
 }
}

// Mission state lives separately from the original six street jobs.
function nearest(items,origin=actor()){
 let near=null,best=Infinity;
 for(let item of items){let d=dist(item,origin);if(d<best){best=d;near=item}}
 return near
}
function clearEncounter(){
 for(let i=cars.length-1;i>=0;i--)if(cars[i]===G.van||cars[i].type===3)cars.splice(i,1);
 for(let list of [drops,props,enemies,wrecks,blasts,missiles,sparks,smoke,shots,trails])list.length=0;
 Object.assign(G,{van:null,alert:false,crew:0,objective:null,ally:null,cab:null,held:0,respawnWave:0,wave:0,deal:0,noticeTime:0,flash:0,kill:0,combo:0,gunAngle:0,score:0,fireTap:false})
}
export function takeJob(n){
 G.contract=n;G.roam=n===-2;if(G.roam)G.contract=-1;
 resetStage(true);G.started=false;camera(1,true);save()
}
function findSpot(x,z,r=.53){
 if(free(x,z,r))return {x,z};
 for(let i=1;i<120;i++){
  let d=Math.ceil(i/12)*1.1,a=i*2.4,X=x+d*sin(a),Z=z+d*cos(a);
  if(free(X,Z,r))return {x:X,z:Z}
 }
 return anchors({x,z}).p
}
export function spawnEnemy(x,z,big=false,officer=false,post=null){
 let p=findSpot(x,z),max=officer?83:big?170:88;
 let e={...p,sx:p.x,sz:p.z,a:Math.atan2(actor().x-p.x,p.z-actor().z),skin:officer?9:big?8:7,
 hp:max,max,officer,big,post,armed:true,weapon:big?3:officer?0:1,delay:rand(1.15,2.4),
 strafe:int(2)?1:-1,alert:officer,moving:false,pulse:0,scatter:rand(0,6),speed:rand(1.55,2.33),reaction:0};
 enemies.push(e);return e
}
function crate(x,z,kind='box'){
 let q={x,z,kind,hp:kind==='tower'?92:kind==='drum'?28:kind==='safe'?1e4:72,max:kind==='tower'?92:kind==='drum'?28:72};
 props.push(q);return q
}
function spawnCamps(){
 for(let [x,z] of [[-50,250],[-250,-350],[-450,-50],[-150,150]]){
  let post={x,z,active:false,done:false};props.push({x,z,kind:'camp',hp:1,post});
  for(let j of [-1,0,1])spawnEnemy(x+j*7,z-4+j*2,j===0,false,post);
  crate(x-6,z+3,'drum');crate(x+6,z+3)
 }
}
function wave(){
 G.wave++;
 let safe=G.contract===4,x=safe?-450:4,z=safe?-52:271;
 let count=safe?4:2+G.wave;
 for(let i=0;i<count;i++){
  let X=safe?x+(i-1.5)*6:x-7+14*i/(count-1),Z=z+((safe||G.wave===2)?1:-1)*(17+rand(0,9));
  if(G.wave===3&&i===0)Z=z+17;
  let e=spawnEnemy(X,Z,(safe||G.wave===3)&&i===1);e.alert=true;e.delay+=.55;
 }
 G.respawnWave=0
}
function setupContract(){
 let v=contract(),[x,z,a]=v.spawn;
 if(v.onFoot){
  Object.assign(G.foot,{x,z,a,vy:0,y:0,moving:false,fast:false});
  Object.assign(hero,{x:x-3.36,z:z-(G.contract===0?2.75:0),a:G.contract===0?-.18:PI});
  // Keep the exit lane through the parks clear for the getaway car.
  if(G.contract===1||G.contract===4){hero.x=x-3.5;hero.z=z+2}
  G.drive=null;G.nearest=nearCar()
 }
 switch(G.contract){
 case 0:
  G.van=makeCar(1.15,42,0,3,7);G.van.hp=100;
  spawnEnemy(-2.55,50);spawnEnemy(3.8,52.2);spawnEnemy(8.25,47.7);
  crate(-5.8,48,'drum');crate(-4.4,48.9);crate(6.6,46.4);crate(9.1,45,'drum');
  for(let c of cars)if(c!==G.van&&c!==hero&&Math.abs(c.x)<10&&c.z>32&&c.z<81)c.z=c.auto?(c.a?121:-144):92;
  for(let p of people)if(p.z>35&&p.z<68&&Math.abs(p.x)<16)p.z=13+rand(0,9);
  break;
 case 1:
  for(let [X,Z] of [[-263,-350],[-250,-358],[-237,-350]])crate(X,Z,'tower');
  spawnEnemy(-257,-346);spawnEnemy(-245,-349);spawnEnemy(-253,-357,true);crate(-259.6,-349,'drum');break;
 case 2:
  G.ally={x:4,z:271,a:PI,skin:3,hp:100};wave();G.alert=false;
  for(let c of cars)if(c.auto&&Math.abs(c.x)<11&&dist(c,G.ally)<40)c.z=-80;
  break;
 case 3:
  // Keep the courier out of initial firing range. The first stretch is a pursuit.
  for(let c of cars)if(c!==hero&&Math.abs(c.x+597.7)<2.4&&c.z>95&&c.z<340)c.z=-308-(c.id%11)*6;
  G.van=makeCar(-597.7,208,0,0,4);Object.assign(G.van,{hp:360,max:360,courier:true,leg:0});break;
 case 4:
  spawnEnemy(-450,-38);spawnEnemy(-443,-44);spawnEnemy(-456,-43);spawnEnemy(-454,-50,true);spawnEnemy(-445,-52);
  crate(-450,-53,'safe');crate(-455,-44,'drum');crate(-441,-48,'drum');crate(-446,-39);crate(-458,-41);break
 }
}
export function alive(){return enemies.filter(e=>e.hp>0&&!e.officer)}
export function missionText(){
 let s=step(),kind=s?.[3];if(!s)return 'Explore Sunbreak City';
 let n=alive().length;
 if(kind==='fight')return (G.contract===0?'Take out the guards':'Clear the courtyard')+'  ·  '+n+' left';
 if(kind==='jam')return 'Destroy uplinks  ·  '+(3-props.filter(p=>p.kind==='tower'&&p.hp>0).length)+'/3';
 if(kind==='hold')return 'Repel the Kings  ·  '+n+' left';
 if(kind==='defend'&&G.respawnWave)return 'Next wave in '+Math.max(1,Math.ceil(G.respawnWave-G.time))+' s';
 if(kind==='defend')return 'Protect Sol  ·  Wave '+G.wave+'/3  ·  '+n+' left';
 if(kind==='safe'&&G.held>0)return 'Opening vault  ·  '+Math.ceil(G.held/3*100)+'%';
 if(kind==='truck')return G.drive?'Exit and take the truck':'Steal the armored truck';
 if(kind==='handoff'&&G.heat)return 'Lose the police';
 if(kind==='handoff'&&G.drive!==G.van)return 'Get back in the truck';
 if(kind==='escort'&&G.drive!==G.cab)return 'Return to the passenger';
 if(kind==='chase'&&dist(actor(),G.van)>arsenal[G.weapon].reach)return 'Chase the purple car';
 if(kind==='chase')return 'Stop the courier  ·  '+Math.ceil(100*G.van.hp/G.van.max)+'%';
 return s[2]
}
function nextStage(title='',subtitle='',time=1.9){
 // End the burst when the objective changes. In particular, don't hose the armored truck.
 if(['fight','jam','hold','defend','chase'].includes(step()?.[3]))G.triggerLatch=true;
 G.pin=null;G.held=0;G.deadline=0;G.stage++;
 if(!step()){
  let c=contract(),n=G.contract;
  if(!G.cleared.includes(n))G.cleared.push(n);
  G.cash+=c.fee;G.contract=-1;G.roam=true;G.stage=0;
  if(G.van)G.van.courier=false;
  if(G.van?.burnt){let i=cars.indexOf(G.van);if(i>=0)cars.splice(i,1)}
  G.van=null;props.length=0;G.ally=null;
  for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].officer)enemies.splice(i,1);
  spawnCamps();
  save();emit('cash');tell('Contract complete','+$'+c.fee.toLocaleString('en-US')+'   /   Open Jobs for another mission',4,1);return
 }
 if(title)tell(title,subtitle||step()[2],time,1);
 emit('check')
}
function contractTick(s,dt){
 let [x,z,text,kind]=s,q=actor(),d=dist(q,{x,z});
 if(G.contract===0&&G.van.burnt){fail('Truck destroyed');return}
 switch(kind){
  case 'fight':
   if(!alive().length)nextStage(G.contract===0?'Keys recovered':'Courtyard clear');
   break;
  case 'truck':
   if(q===G.van){crime(2);nextStage('Payroll secured','Break line of sight to lose the police')}break;
  case 'escape':
   if(!G.heat)nextStage('Coast clear');break;
  case 'handoff':
   if(d<10&&q===G.van&&!G.heat)nextStage();break;
  case 'jam':
   if(!props.some(o=>o.kind==='tower'&&o.hp>0))nextStage('Signal lost');break;
  case 'foot':
   if(!G.drive&&d<3.6){crime(2);nextStage('Drive recovered','Reach the beach in 57 seconds')}break;
  case 'gate':if(G.drive&&d<11)nextStage();break;
  case 'defend':
   if(G.ally.hp<=0){fail('Driver lost');return}
   if(!alive().length){
    if(G.wave===3)nextStage('All clear');
    else if(!G.respawnWave){G.respawnWave=G.time+3;G.triggerLatch=true;tell('Wave clear',G.wave===1?'Next wave behind you':'Watch both ends of the street',2.4)}
    else if(G.time>=G.respawnWave)wave()
   }break;
  case 'rescue':if(G.drive&&d<8&&Math.abs(q.v)<5){G.ally=null;G.cab=q;crime(2);nextStage('Sol is aboard')}break;
  case 'escort':if(G.cab.burnt)fail('Escape car lost');else if(q===G.cab&&d<10)nextStage();break;
  case 'chase':{
   let v=G.van;
   if(v.hp<=0||v.burnt){G.objective={x:v.x,z:v.z};v.burnt=true;nextStage('Courier stopped');return}
   const path=[[-597.7,-297.7],[-102.3,-297.7],[-102.3,297.7],[-597.7,297.7]];
   let [X,Z]=path[v.leg],a=Math.atan2(X-v.x,v.z-Z);
   v.a=a;v.v=dist(q,v)>90?9:18.5;v.x+=dt*v.v*sin(a);v.z-=dt*v.v*cos(a);
   if(Math.hypot(v.x-X,v.z-Z)<.6)v.leg=(v.leg+1)%path.length;
   break
  }
  case 'grab':if(!G.drive&&dist(q,G.objective)<3.8){crime(3);nextStage('Case secured')}break;
  case 'safe':G.held=clamp(G.held+(d<3.6&&!G.drive?dt:-dt*.5),0,3);
    if(G.held>=3){props.find(p=>p.kind==='safe').open=true;wave();nextStage('Vault open','Reinforcements behind you!')}break;
  case 'hold':if(!alive().length)nextStage('Area clear');break;
  case 'bullion':if(!G.drive&&d<3.6){crime(5);nextStage('Gold secured','Five stars. Get to a car.')}break;
  case 'drive':if(G.drive&&d<9)nextStage();break;
  case 'any':if(d<9)nextStage();break
 }
}

// Combat uses the same sight lines and positions as navigation and car collisions.
export function canSee(a,b){
 let d=dist(a,b);
 for(let i=.62;i<d-.32;i+=.72){
  if(!free(mix(a.x,b.x,i/d),mix(a.z,b.z,i/d),.03,1.46,true))return false
 }
 return true
}
function notify(str){G.notice=str;G.noticeTime=1.5}
function refill(){
 arsenal.forEach((w,i)=>{bag[i].rounds=w.clip;bag[i].spare=w.reserve});
 G.clip=bag[G.weapon].rounds;G.reload=0
}
export function buyKit(i){
 const cost=[250,350,150][i];
 if(G.cash<cost)return false;
 if(i===0)refill();else if(i===1)G.armor=100;else G.hp=100;
 G.cash-=cost;emit('cash');save();return true
}
export function equip(i){
 if(!arsenal[i]||i===G.weapon)return;
 G.weapon=i;G.clip=bag[i].rounds;G.reload=0;G.scope=false;G.aim=0;G.shot=G.time+.12;
 emit('door');notify(arsenal[i].model+'  /  '+arsenal[i].name);save()
}
export function reload(){
 let w=arsenal[G.weapon],a=bag[G.weapon];
 if(G.reload>0||a.rounds===w.clip)return;
 if(!a.spare){notify('Empty  /  Switch weapon or buy ammo');return}
 G.reload=w.reload;emit('rack')
}
function weaponsTick(dt){
 G.flash=Math.max(0,G.flash-dt);G.kill=Math.max(0,G.kill-dt);G.noticeTime-=dt;
 G.aim=Math.max(0,G.aim-dt);
 if(G.reload>0){
  G.reload-=dt;
  if(G.reload<=0){
   let a=bag[G.weapon],count=Math.min(arsenal[G.weapon].clip-a.rounds,a.spare);
   a.rounds+=count;a.spare-=count;G.clip=a.rounds;emit('door')
  }
 }
 if((!G.fire&&!keys.KeyJ)||G.fireTap)G.triggerLatch=false;
 if(!G.triggerLatch&&(G.fire||keys.KeyJ||G.fireTap))fire();
 G.fireTap=false;
 if(G.aim>0&&!G.drive)G.foot.a=G.gunAngle
}
function directionalPoint(q,angle,d){return {x:q.x+sin(angle)*d,z:q.z-cos(angle)*d}}
function aimPoint(q){
 let aim=G.cursor;
 if((G.fire||aim?.until>G.time)&&aim?.direct)return [aim.x,aim.y];
 return [cam.w*.5,cam.h*cam.horizon+cam.f*(cam.y-1.37-(q.y||0))/20]
}
export function sight(){return aimPoint(actor())}
function destructibles(){
 return props.filter(p=>p.hp>0&&['tower','box','drum'].includes(p.kind))
}
function hostile(q){
 return q.armed||q.kind==='tower'||q.courier
}
function aimAt(q,w){
 let fromCar=!!G.drive,range=w.reach,point=aimPoint(q),focus=null,score=1e6;
 let angle=cam.a,manual=G.cursor?.direct&&(G.fire||G.cursor.until>G.time);
 if(manual&&cam.f)angle+=Math.atan2(point[0]-cam.w/2,cam.f);
 let potential=[...enemies,...destructibles(),...cops,...cars,...people];
 for(let o of potential){
  if(o===q||o.burnt||o.down||o.hp<=0)continue;
  let d=dist(q,o);
  if(d>range||d<.2)continue;
  let a=Math.atan2(o.x-q.x,q.z-o.z),delta=Math.abs(wrap(a-angle));
  let priority=hostile(o),assist=fromCar?.69:.46;
  if(!manual&&delta>(priority?assist:o.cop?.28:.034)+(o.type!==undefined?1.18:.42)/d)continue;
  let rank=delta*3+d*.006+(priority?0:o.cop?.48:o.kind?.84:2);
  if(manual){
   let [u,v,z]=project(o.x,o.kind==='tower'?2.1:o.type!==undefined?.94:1.24,o.z);
   if(z<.2)continue;
   let gap=Math.hypot(u-point[0],v-point[1]);
   if(gap>Math.max(22,cam.f*.055)+cam.f*(o.type!==undefined?1.88:.87)/z)continue;
   rank=gap/Math.max(cam.f,1)+d*.00025+(priority?0:.016)
  }
  if(rank<score&&canSee(q,o)){focus=o;score=rank}
 }
 if(focus)angle=Math.atan2(focus.x-q.x,q.z-focus.z);
 return {angle,focus}
}
function ray(q,a,limit,prefer=null){
 let x=sin(a),z=-cos(a),d=limit,obj=null;
 for(let i=.45;i<d;i+=.61)if(!free(q.x+x*i,q.z+z*i,.04,1.44,true)){d=i;break}
 for(let t of [...enemies,...destructibles(),...cops,...cars,...people]){
  if(t===q||t.down||t.burnt||t.hp<=0)continue;
  let X=t.x-q.x,Z=t.z-q.z,depth=X*x+Z*z;
  if(depth<.18||depth>d)continue;
  let r=t.type!==undefined?1.28:t.kind==='tower'?.9:t.kind?.68:.52;
  if(Math.abs(X*z-Z*x)>r+(t===prefer?.017*depth:0))continue;
  if(prefer&&t!==prefer&&!hostile(t)&&!t.cop&&!t.kind&&t.type===undefined)continue;
  if(prefer&&t!==prefer&&t.type!==undefined&&t!==G.van&&!t.cop&&depth<3.65)continue;
  obj=t;d=depth
 }
 return {x:q.x+x*d,z:q.z+z*d,d,obj}
}
function fire(){
 if(G.shot>G.time||G.reload>0||G.respawn>0)return;
 let q=actor(),i=G.weapon,w=arsenal[i],a=bag[i];
 if(!a.rounds){reload();G.shot=G.time+.2;return}
 let {angle,focus}=aimAt(q,w);
 G.flash=.112;G.gunAngle=angle;G.aim=.8;G.shot=G.time+w.delay;
 G.clip=--a.rounds;G.alert=true;
 if(!G.drive)G.foot.a=angle;
 emit(['shot','smg','boom','rifle','sniper','launch'][i]);
 const fighting=!!contract()&&['jam','hold','defend','fight','chase','safe'].includes(step()?.[3])||enemies.some(e=>e.post&&e.hp>0&&dist(e,q)<38);
 if(!fighting)crime(Math.min(5,1+Math.floor((w.clip-G.clip)/Math.max(3,w.clip*.29))));
 let start=directionalPoint(q,angle,G.drive?1.3:1.18),y=G.drive?1.32:1.44+q.y;
 if(i===5){
  let end=ray(q,angle,w.reach,focus);
  missiles.push({x:start.x,z:start.z,y,a:angle,range:Math.max(.5,end.d-1.2),focus:end.obj})
 }else{
  for(let k=0;k<(w.pellets||1);k++){
   let spread=w.spread*(G.scope?.35:1),ang=angle+rand(-spread,spread);
   if(w.pellets&&k===0)ang=angle;
   let hit=ray(q,ang,w.reach,focus),v=hit.obj;
   shots.push({x:start.x,y,z:start.z,X:hit.x,Z:hit.z,Y:v?.kind==='tower'?2.1:1.35+rand(-.18,.18),life:.112});
   if(v)damage(v,w.damage);
   if(v||hit.d<w.reach)for(let k=0;k<4;k++)particle(hit.x,1.1,hit.z,true)
  }
 }
 if(!a.rounds&&a.spare)reload()
}
function hurtPlayer(n,from){
 if(G.respawn>0)return;
 let q=actor();G.damageTime=G.time;G.impact=Math.min(.25,.08+n*.005);G.damageAngle=Math.atan2(from.x-q.x,q.z-from.z);
 if(G.drive){q.hp-=n*.46/(1+G.up[2]*.28);if(q.hp<=0){destroyCar(q);fail('Wrecked',250)}}
 else{let absorb=Math.min(G.armor,n);G.armor-=absorb;G.hp=Math.max(0,G.hp-n+absorb);if(G.hp<=0)fail('Downed',250)}
}
function damage(o,n){
 if(!o||o.hp<=0||o.burnt||o.down)return;
 G.hit=.154;
 if(o.armed){
  o.hp-=n;o.alert=true;o.reaction=.105;
  if(o.officer)crime(Math.min(5,G.heat+1));
  if(o.hp<=0){
   o.moving=false;G.kill=.37;G.crew++;
   G.combo=G.time-G.lastHit<3.3?G.combo+1:1;G.lastHit=G.time;
   drops.push({x:o.x,z:o.z,life:65,kind:o.big?'armor':G.crew%3===0?'health':'ammo'});
   if(!o.officer){let pay=65+Math.min(G.combo-1,4)*25;G.cash+=pay;G.score+=pay;notify((G.combo>1?G.combo+'x streak   ':'Rival down   ')+'+$'+pay);save()}
   else notify('Officer down')
  }
 }else if(o.kind){
  o.hp-=n;
  if(o.hp<=0){
   if(o.kind==='drum')explode(o.x,o.z,6.2,160);
   else {for(let j=0;j<12;j++)particle(o.x,1.5,o.z,true);emit('crash')}
  }
 }else if(o.skin){
  o.down=20;crime(Math.max(2,G.heat))
 }else{
  o.hp-=o===G.van&&G.contract===0?n*.2:n;
  if(!o.courier)o.v*=.5;
  if(o.cop)crime(Math.min(5,G.heat+1));
  if(o.hp<=0)destroyCar(o)
 }
}
function destroyCar(c){
 if(c.burnt)return;
 c.burnt=true;c.v=0;c.auto=false;c.hp=0;
 wrecks.push({x:c.x,z:c.z,a:c.a,life:16});explode(c.x,c.z,4.8,68)
}
function explode(x,z,r,n){
 let center={x,z};
 blasts.push({x,z,r,life:.63});
 emit('blast');
 for(let i=0;i<22;i++)particle(x,.93,z,i%3!==0);
 for(let o of [...enemies,...cops,...destructibles(),...cars]){
  if(o.burnt||o===G.drive||o.hp<=0)continue;
  let d=dist(o,center);
  if(d<r&&canSee(center,o))damage(o,n*(1-.68*d/r))
 }
 let d=dist(actor(),center);
 if(d<r&&canSee(center,actor())&&!actor().burnt)hurtPlayer(n*.53*(1-d/r),center)
}
function combatTick(dt){
 let q=actor();
 for(let a of [blasts,wrecks,missiles,drops]){
  for(let i=a.length-1;i>=0;i--){
   let p=a[i];
   if(a===missiles){
    let l=Math.min(dt*52,p.range);p.range-=l;p.x+=l*sin(p.a);p.z-=l*cos(p.a);
    if(rng()<.42)particle(p.x,1.23,p.z);
    if(p.range<=0||p.focus&&dist(p,p.focus)<1.7||!free(p.x,p.z,.12,1.38,true)){
     a.splice(i,1);explode(p.x,p.z,7.3,210)
    }
    continue
   }
   p.life-=dt;
   if(a===wrecks&&rng()<.09)particle(p.x,1,p.z);
   if(a===drops&&dist(q,p)<2.5){
    if(p.kind==='armor')G.armor=Math.min(100,G.armor+48);
    else if(p.kind==='health')G.hp=Math.min(100,G.hp+42);
    else for(let j=1;j<bag.length;j++)bag[j].spare=Math.min(arsenal[j].reserve,bag[j].spare+arsenal[j].clip);
    notify(p.kind==='armor'?'Armor pickup':p.kind==='health'?'Health pickup':'Ammo pickup');emit('check');p.life=0
   }
   if(p.life<=0)a.splice(i,1)
  }
 }
 for(let e of enemies){
  if(e.hp<=0)continue;
  e.pulse=Math.max(0,e.pulse-dt);e.reaction=Math.max(0,e.reaction-dt);
  let d=dist(e,q);
  if(e.post){
   if(d<19||d<39&&G.aim>.1)e.post.active=true;
   if(!e.post.active||d>59)continue
  }else if(!e.officer&&!G.alert&&d<12)G.alert=true;
  if(d>88)continue;
  e.a=Math.atan2(q.x-e.x,e.z-q.z);
  if(!e.officer&&!e.post&&!G.alert&&!e.alert)continue;
  if(G.drive&&d<1.89&&Math.abs(q.v)>7&&q.y<1.6){damage(e,Math.abs(q.v)*8);q.v*=.8;continue}
  let guard=step()?.[3]==='defend'&&G.ally&&e.scatter>3.4;
  let t=guard?G.ally:q;d=dist(t,e);e.a=Math.atan2(t.x-e.x,e.z-t.z);
  let clear=canSee(e,t),stride=(d>16||!clear)?1:d<6?-.75:0;
  let side=sin(G.time*1.45+e.scatter)*.64,dx=sin(e.a)*stride+cos(e.a)*side,dz=-cos(e.a)*stride+sin(e.a)*side;
  let X=e.x+dt*e.speed*dx,Z=e.z+dt*e.speed*dz;
  e.moving=false;
  if(!e.reaction&&(!e.post||dist({x:X,z:Z},e.post)<23)){
   if(free(X,e.z,.32)&&(!G.van||dist({x:X,z:e.z},G.van)>2.22)){e.x=X;e.moving=true}
   if(free(e.x,Z,.32)&&(!G.van||dist({x:e.x,z:Z},G.van)>2.22)){e.z=Z;e.moving=true}
  }
  e.delay-=dt;
  if(e.delay>0||!clear||e.reaction>0||d>39)continue;
  let cover=cars.some(c=>{if(c.burnt||c===q||dist(e,c)>d)return false;
   let dx=c.x-e.x,dz=c.z-e.z,k=dx*sin(e.a)-dz*cos(e.a);
   return k>1&&k<d-.15&&Math.abs(dx*cos(e.a)+dz*sin(e.a))<1.13});
  e.delay=rand(1.06,1.72)*(e.big?.78:1);e.pulse=.16;
  let hit=!cover&&rng()<(guard?.41:G.drive?.65:.57)*(G.foot.fast&&G.foot.moving&&!G.drive?.64:1);
  let off=hit?0:rand(.8,2.4)*e.strafe;
  if(!cover){
   shots.push({x:e.x+sin(e.a),y:1.48,z:e.z-cos(e.a),X:t.x+off,Z:t.z-off,Y:1.18,foe:true,life:.146});
   emit('enemy');
   if(hit){if(guard)G.ally.hp-=6;else hurtPlayer(e.big?13:8,e)}
  }else e.strafe*=-1;
 }
 for(let p of props)if(p.post&&!p.post.done&&!enemies.some(e=>e.post===p.post&&e.hp>0)){
  p.post.done=true;p.hp=0;G.cash+=1200;tell('Block cleared','+$1,200',2.1,1);emit('cash');save()
 }
}
