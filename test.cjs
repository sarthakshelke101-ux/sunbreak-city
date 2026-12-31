const assert=require('node:assert/strict')
const gradient=()=>({addColorStop(){}})
const p=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient}, {get:(t,k)=>t[k]??(()=>{})})
global.document={createElement:()=>({getContext:()=>p})}
const storage={};global.localStorage={setItem(k,v){storage[k]=v},getItem(k){return storage[k]||null}}
;(async()=>{
 const world=await import(process.cwd()+'/dist/world.js')
 const game=await import(process.cwd()+'/dist/game.js')
 const models=await import(process.cwd()+'/dist/models.js')
 const {actorModel}=await import(process.cwd()+'/dist/cast.js')
 const {sportBody}=await import(process.cwd()+'/dist/coupe.js')
 const {illuminate}=await import(process.cwd()+'/dist/lighting.js')
 world.buildCity();models.buildModels();game.startGame()
 const checkModel=({data})=>{
   assert(data.length>0 && data.length%18===0,'Incomplete triangle')
   assert(data.every(Number.isFinite),'Invalid mesh data')
 }
 checkModel(sportBody(models.colors[0],[0,0,256,128]))
 for(let frame=0;frame<13;frame++)checkModel(actorModel(0,frame,true))
 for(let skin=1;skin<=9;skin++)checkModel(actorModel(skin,7,skin>=7,skin>=7))
 assert.equal(illuminate().width,512)
 console.log('City and model textures, coupe, character poses and light map passed')
 let {walls,chunks,props,ramps}=world,{G,jobs,cars,loot,keys,actor,simulate,enter,step,resetStage}=game
 G.started=true
 const tick=(dur=.045)=>{for(let n=0;n<dur*90;n++)simulate(1/90)}
 const teleport=(x,z,a=0)=>Object.assign(actor(),{x,z,a,y:0,v:0,vy:0,dx:0,dz:0})
 game.takeJob(-1);G.started=true
 let original=G.drive
 const test=()=>{
  for(let q of loot)assert(!walls.some(w=>q.x>w.l-.3&&q.x<w.r+.3&&q.z>w.f-.3&&q.z<w.b+.3),'Blocked case')
  for(let q of jobs.flatMap(j=>j[2])){let [x,z]=q;assert(!walls.some(w=>x>w.l-.35&&x<w.r+.35&&z>w.f-.35&&z<w.b+.35),'Blocked objective')}
  for(let j=0;j<jobs.length;j++){
   assert.equal(G.rank,j)
   for(let s=0;s<jobs[j][2].length;s++){
    G.wait=0
    let [x,z,task,kind]=step()
    assert.equal(s,G.stage)
    if(kind==='steal'){
      if(G.drive)enter();teleport(x+1.8,z);enter();assert(G.drive&&G.drive.color===2);tick()
    }else if(kind==='escape'){
      assert(G.heat>0)
      for(let k=0;k<10*90&&G.heat;k++){if(k%70===0)teleport(-200,k%140?350:-350);tick(.01)}
      assert(!G.heat)
    }else if(kind==='foot'||kind==='bank'){
      if(G.drive)enter()
      assert(!G.drive)
      teleport(x,z);tick()
    }else if(kind==='jump'){
      teleport(x,z-18,Math.PI);keys.KeyW=true;tick(1.87);keys.KeyW=false
      console.log('ramp test',actor().x,actor().z,actor().y,actor().v)
    }else{
      if(!G.drive){teleport(original.x-2,original.z);enter();assert(G.drive)}
      teleport(x,z);tick()
    }
    console.log(task,G.rank,G.stage,G.heat,G.cash,G.deadline>0)
    assert.equal(G.stage,(s+1)%jobs[j][2].length)
   }
  }
 }
 test()
 console.log('all jobs passed')
 assert.equal(G.rank,6);assert.equal(G.deadline,0)
 game.newCampaign()
 assert.equal(G.rank,0)
 G.rank=2;resetStage(true);teleport(-400,-100);tick();G.deadline=G.time+.1;tick(.4);assert(G.respawn>0);tick(3);assert.equal(G.stage,0)
 console.log('race timeout passed')
 G.rank=0;resetStage(true);enter();assert(!G.drive);keys.KeyJ=true;tick(.1);keys.KeyJ=false;assert(G.heat>0);console.log('wanted and shots',G.clip,G.heat,game.cops.length)
 tick(13);console.log(G.msg,G.cash,G.heat);assert(G.drive);assert.equal(G.heat,0)
 G.rank=3;G.roam=true;game.fare()
 const startCash=G.cash
 assert(step()[3]==='pickup')
 teleport(...step().slice(0,2));tick()
 assert(step()[3]==='drop')
 teleport(...step().slice(0,2));tick()
 assert(G.cash>startCash&&G.rank===3&&G.fares===1&&!G.taxi)
 console.log('taxi payout and story progress passed')
 G.roam=false;game.resetStage(true)
 assert.equal(step()[2],jobs[3][2][0][2])
 const before=G.cash;game.purchase(0);assert.equal(G.cash,before-750);game.paint(3);assert.equal(G.drive.color,3)
 assert.equal(JSON.parse(Object.values(storage)[0]).up[0],1);console.log('shop and save passed')

 // Use the live combat, equipment, collision and contract code. Reposition
 // between distant objectives to keep the suite short and deterministic.
 const {cam}=await import(process.cwd()+'/dist/render.js')
 const {arsenal}=await import(process.cwd()+'/dist/arsenal.js')
 const start=n=>{game.takeJob(n);G.started=true;game.camera(1,true)}
 const shoot=seconds=>{keys.KeyJ=true;tick(seconds);keys.KeyJ=false;tick(.065)}
 const stage=k=>assert.equal(step()?.[3],k,game.missionText()+' / '+G.msg)
 const getCar=c=>{teleport(c.x+1.8,c.z);enter();tick();assert.equal(G.drive?.id,c.id)}
 const destination=()=>{teleport(...step().slice(0,2));tick()}
 const evade=()=>{
  stage('escape');assert(G.heat>0)
  for(let k=0;k<14*90&&G.heat;k++){if(k%70===0)teleport(-200,k%140?350:-350);tick(.01)}
  assert.equal(G.heat,0)
 }
 const done=n=>{assert(G.roam&&G.cleared.includes(n));assert.equal(G.contract,-1);assert.equal(G.rank,3);assert.equal(game.alive().length,12)}
 start(0)
 assert(!G.drive&&G.nearest===original);enter();assert.equal(G.drive,original)
 start(0);teleport(G.van.x+1.9,G.van.z);enter();assert(!G.drive)
 start(0);assert.equal(game.alive().length,3)
 shoot(4);assert.equal(G.clip,21);stage('truck')
 assert(!G.heat&&G.van.hp===100);assert.equal(game.drops.length,3)
 game.reload();tick(1.65);assert.equal(G.clip,30);assert.equal(game.bag[3].spare,141)
 keys.KeyW=true;tick(4.4);keys.KeyW=false;enter();tick()
 assert.equal(G.drive,G.van);assert.equal(G.heat,2);assert(!G.respawn)
 keys.ShiftLeft=keys.KeyW=true;tick(1);keys.ShiftLeft=keys.KeyW=false
 assert(G.drive.v>12&&G.nitro<100&&game.cops.length)
 evade();stage('handoff');destination();done(0)
 console.log('Armored truck lock, gunfight, ammo, sprint route, pursuit, payout passed')
 start(1);shoot(4);stage('foot');destination();stage('gate');assert(G.deadline>G.time)
 getCar(original);destination();done(1)
 console.log('Uplinks, stolen data and getaway passed')
 start(2)
 for(let i=1;i<=3;i++){
  assert.equal(G.wave,i)
  if(i===3){game.reload();tick(1.5)}
  for(let j=0;j<25&&game.alive().length;j++){
   let e=game.alive()[0];cam.a=Math.atan2(e.x-actor().x,actor().z-e.z);shoot(.46)
  }
  assert.equal(game.alive().length,0);assert(G.ally.hp>0)
  if(i<3)tick(3.2)
 }
 stage('rescue');getCar(original);if(step()[3]==='rescue')destination()
 stage('escort');destination();done(2);console.log('Three waves, ally pickup and escort passed')
 start(3);stage('chase');assert(G.drive&&G.van.courier)
 keys.KeyW=true;tick(4.8);assert(G.deadline>G.time);shoot(2)
 keys.KeyW=false;stage('grab');assert(G.van.burnt&&G.objective)
 teleport(G.objective.x+4,G.objective.z);enter();assert(!G.drive);teleport(G.objective.x,G.objective.z);tick()
 assert.equal(G.heat,3);getCar(original);evade();stage('any');destination();done(3)
 console.log('Moving drive-by, case recovery and escape passed')
 start(4);shoot(4.1);stage('safe')
 teleport(-450,-50);game.reload();tick(3.2);stage('hold');assert.equal(game.alive().length,4)
 G.view=Math.PI;game.camera(1,true)
 assert(cam.z>-51.8,'Vault doors must not obstruct the reverse camera')
 shoot(3.8)
 for(let i=0;i<6&&game.alive().length;i++){
  let e=game.alive()[0];cam.a=Math.atan2(e.x-actor().x,actor().z-e.z);shoot(.7)
 }
 if(step()[3]==='bullion')destination()
 assert.equal(G.heat,5);getCar(original);evade();stage('drive');destination();done(4)
 console.log('Vault, reinforcements, five-star escape and delivery passed')
 const data=JSON.parse(Object.values(storage)[0])
 assert.deepEqual(data.cleared,[0,1,2,3,4]);assert.equal(data.rank,3);assert.equal(data.paint,3);assert.equal(data.up[0],1)
 for(let i=0;i<6;i++){
  start(0);game.equip(i);tick(.15);shoot(.05);assert.equal(G.clip,arsenal[i].clip-1)
  if(i===5){assert(game.missiles.length);tick(.35);assert(game.blasts.length)}
  game.reload();tick(arsenal[i].reload+.1);assert.equal(G.clip,arsenal[i].clip)
 }
 start(0);G.hp=20;G.armor=0;let bal=G.cash;game.buyKit(1);game.buyKit(2)
 assert.equal(G.cash,bal-500);assert.equal(G.hp,100);assert.equal(G.armor,100)
 G.hp=0;tick();assert(G.respawn>0);tick(3.1);assert.equal(G.hp,100);assert.equal(game.alive().length,3)
 console.log('Career persistence, six weapons, reloads, rockets, armory and respawn passed')
 start(-2);assert.equal(game.alive().length,12)
 game.equip(3);enter();teleport(-50,264);game.camera(1,true);tick(.25)
 const turf=game.props.find(p=>p.kind==='camp')
 for(let i=0;i<12&&!turf.post.done;i++){
  const enemy=game.alive().find(e=>e.post===turf.post)
  if(!enemy)break
  cam.a=Math.atan2(enemy.x-actor().x,actor().z-enemy.z)
  shoot(.55)
 }
 assert(turf.post.done&&game.alive().length===9)
 start(-2);enter();G.heat=3
 game.cops.push({x:actor().x,z:actor().z-12,a:Math.PI,hp:100,v:0,type:2,cop:true,stuck:0,cool:0})
 tick(.15);assert(game.enemies.some(e=>e.officer))
 console.log('Free roam gang payout and police deployment passed')
})()
