import {illuminate} from './lighting.js'
import {loaded} from './materials.js'
import {arsenal,weaponSVG,ammoText} from './arsenal.js'
import {contracts} from './contract-list.js'
import {contract,missionText,visibleCase,takeJob,bag,enemies,equip,reload,buyKit,drops,missiles,props,wrecks} from './game.js'
import {initRenderer,resize,cam,begin,end,clamp,group,use,seal,floor,draw} from './render.js'
import {buildCity,renderCity} from './world.js'
import {buildModels,drawCar,drawHuman,drawCase,colors,drawProp} from './models.js'
import {drawSky} from './sky.js'
import {G,keys,cars,cops,people,loot,actor,startGame,simulate,camera,lookAround,enter,job,step,region,tell,setSound,jobs,newCampaign,paint,purchase,resetStage,recover,trails,fare} from './game.js'
import {buildMap,hudSize,fullMap,renderHUD,shoe} from './hud.js'
import {unlock,sound,updateSound,toggleMusic,toggleSound,muted,music} from './audio.js'
const $=id=>document.getElementById(id);
let resizeNextFrame=false,gpu=false,prev=0,frames=0,spent=0,scale=1,shownScale=1,carHints=null,needsFrame=true,lastPaint=0,hand=null,track,lastAnnounce='';
function setup(){
 buildCity();buildModels();buildMap();startGame();setSound(sound);
 gpu=initRenderer($('view'));
 track=use(group());track.r=2;floor(0,0,.19,1.14,0x30303c,.065,-1);seal();
 document.body.classList.toggle('touch',shoe());
 changeSize();window.addEventListener('resize',changeSize);register();requestAnimationFrame(frame)
}
const modes=['Auto','High','Ultra','Performance'];
let level=0,qualityChanged=false;
try{level=Math.max(0,modes.indexOf(localStorage.getItem('sunbreak.quality')))}catch{}
function changeSize(){
 scale=gpu?Math.min(1.6,devicePixelRatio):Math.min(1,Math.sqrt(1500000/(innerWidth*innerHeight)));
 if(level>0)scale=Math.min([1,1.16,1.55,.8][level],Math.sqrt([0,4400000,7600000,1450000][level]/(innerWidth*innerHeight)));
 shownScale=scale;resizeNextFrame=false;
 resize(innerWidth,innerHeight,scale);hudSize();needsFrame=true
}
function drawScene(){
 cam.night=G.night;begin(illuminate());drawSky(G.time,G.night);
 if(G.drive){if(cam.near>3.46)drawCar(G.drive,G.time,true,G.boost)}else if(cam.near>1.56)drawHuman(G.foot,G.time,G.aim>0,G.weapon);
 for(let e of enemies)if(e.hp>0)drawHuman(e,G.time,e.pulse>0,e.weapon);
 for(let p of props)if(p.hp>0)drawProp(p,G.time);
 for(let q of drops)drawProp(q,G.time);
 for(let q of missiles)drawProp({...q,kind:'rocket'},G.time);
 for(let q of wrecks)drawProp({...q,kind:'wreck'},G.time);
 if(G.ally)drawHuman(G.ally,G.time);
 if(step()?.[3]==='grab'&&G.objective)drawCase(G.objective,G.time);
 if(step()?.[3]==='bullion')drawProp({x:-450,z:-51,kind:'gold'},G.time);
 for(let c of cars)if(c!==G.drive&&!c.burnt&&Math.abs(c.x-cam.x)<170&&Math.abs(c.z-cam.z)<170)drawCar(c,G.time);
 for(let c of cops)drawCar(c,G.time);
 for(let q of people)if(q.down<=0)drawHuman(q,G.time);
 for(let q of loot)if(visibleCase(q))drawCase(q,G.time);
 for(let q of trails)draw(track,q.x,0,q.z,q.a);
 if(['foot','bank'].includes(step()?.[3]))drawCase({x:step()[0],z:step()[1]},G.time);
 if(step()?.[3]==='pickup')drawHuman({x:step()[0]+1.51,z:step()[1],a:Math.PI,skin:3},G.time);
 renderCity(G.time);end();renderHUD()
}
function frame(now){
 let dt=prev?clamp((now-prev)*.001,0,.134):.016;prev=now;
 if(G.mode==='play'&&!document.hidden){
  let t=performance.now();
  if(qualityChanged){changeSize();qualityChanged=false}
  if(resizeNextFrame){resize(innerWidth,innerHeight,shownScale);resizeNextFrame=false}
  for(let left=dt;left>0;left-=1/90)simulate(Math.min(left,1/90));
  camera(dt);refreshHints();updateSound();
  if(G.started||needsFrame||now-lastPaint>(gpu?32:120)){
   drawScene();needsFrame=false;lastPaint=now;
   if($('loading'))$('loading').remove();
   if(!gpu&&G.started&&!level){
    spent+=performance.now()-t;
    if(++frames>7){
     let avg=spent/frames;
     let max=Math.min(1,Math.sqrt(1300000/(innerWidth*innerHeight))),goal=avg>35?Math.max(max*.63,shownScale*.83):avg<19?Math.min(max,shownScale*1.11):shownScale;
     if(Math.abs(goal-shownScale)>.035){resizeNextFrame=true;shownScale=goal}spent=0;frames=0
    }
   }
  }
  let desc=G.rem>0?G.msg+' '+G.sub:missionText();
  if(desc!==lastAnnounce){$('announce').textContent=desc;lastAnnounce=desc}
 }
 requestAnimationFrame(frame)
}
function refreshHints(){
 let c=!!G.drive;if(c===carHints)return;carHints=c;
 let hints=c?[['WASD','Drive'],['Shift','Nitro'],['F','Exit'],['J','Hold to fire'],['Tab','Weapons'],['M','Map']]:[['WASD','Move'],['F','Enter'],['J','Hold to fire'],['R','Reload'],['Tab','Weapons'],['M','Map']];
 $('hints').innerHTML=hints.map(([key,label])=>['F','M','Tab','R'].includes(key)?'<button data-key="'+(key==='Tab'?'Tab':'Key'+key)+'"><kbd>'+key+'</kbd>'+label+'</button>':'<div><kbd>'+key+'</kbd>'+label+'</div>').join('');
 $('use').textContent=c?'Exit':'Enter';$('brake').textContent=c?'Drift':'Jump';$('sprint').textContent=c?'Nitro':'Run';$('aim').hidden=false
}
function inputStart(){unlock();if(!gpu&&!level&&!G.started){shownScale=scale*.74;resizeNextFrame=true}G.started=true}
function release(){
 for(let k in keys)keys[k]=false;G.scope=G.fire=G.fireTap=G.triggerLatch=false;G.cursor=null;hand=null;
 document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))
}
function action(k){
 if(k==='Tab'){if(G.mode==='play'||G.mode==='wheel')openPage(G.mode==='wheel'?'play':'wheel');return}
 if(k==='KeyI'){openPage(G.mode==='jobs'?'play':'jobs');return}
 if(k==='KeyK'){openPage(G.mode==='kit'?'play':'kit');return}
 if(k.startsWith('Digit')&&+k.slice(5)>=1&&+k.slice(5)<=6&&(G.mode==='play'||G.mode==='wheel')){
  equip(+k.slice(5)-1);if(G.mode==='wheel')openPage('play');return
 }
 if(k==='Escape'||k==='KeyP'){openPage(G.mode==='play'?'pause':'play');return}
 if(k==='KeyM'){openPage(G.mode==='map'?'play':'map');return}
 if(k==='KeyG'){openPage(G.mode==='shop'?'play':'shop');return}
 if(G.mode!=='play')return;
 switch(k){
 case 'KeyF':enter();break;
 case 'KeyN':G.night=!G.night;tell(G.night?'Midnight':'Golden hour','',1.15);break;
 case 'KeyY':if(job()&&!G.taxi)tell('Taxi duty','Switch to free roam in the pause menu');else if(G.heat)tell('Still wanted','Lose the patrols first');else fare();break;
 case 'KeyC':G.camera=(G.camera+1)%3;break;
 case 'KeyR':if(G.drive&&G.clip===arsenal[G.weapon].clip)recover();else reload();break;
 case 'KeyX':recover();break;
 case 'KeyJ':G.cursor=null;G.fireTap=true;break;
 case 'KeyZ':if(!G.drive)G.scope=true;break;
 case 'KeyH':sound('horn');break;
 case 'KeyB':changeAudio();break;
 case 'KeyT':toggleMusic();audioGlyph();tell(music?'Paradise FM':'Radio off',music?'98.6  /  Sunset drive':'',1.8);break
 }
}
function audioGlyph(){
 $('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14');$('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
}
function changeAudio(){toggleSound();audioGlyph()}
function register(){
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.code==='Tab'&&!['play','wheel'].includes(G.mode))return;
  if(e.code==='Space'&&G.mode!=='play'&&document.activeElement?.tagName==='BUTTON')return;
  if(e.code==='Enter')return;
  if(!e.code.startsWith('Key')&&!e.code.startsWith('Arrow')&&!e.code.startsWith('Digit')&&!['Tab','ShiftLeft','ShiftRight','Space','Escape'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(G.mode==='play'){if(!['Tab','Escape','KeyP','KeyM','KeyG','KeyI','KeyK'].includes(e.code))inputStart();keys[e.code]=true}
  action(e.code)
 });
 window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyZ')G.scope=false});
 $('call').onclick=()=>openPage('jobs');$('wheelKey').onclick=()=>openPage('wheel');
 $('wheelUI').onclick=e=>{if(e.target===$('wheelUI'))openPage('play')};
 window.addEventListener('blur',()=>{release();if(G.started&&G.mode==='play')openPage('pause')});
 document.addEventListener('visibilitychange',()=>{release();updateSound()});
 $('pause').onclick=()=>openPage('pause');$('resume').onclick=()=>openPage('play');
 $('audio').onclick=()=>{unlock();changeAudio()};$('radarButton').onclick=()=>openPage('map');
 $('menu').addEventListener('click',e=>{if(e.target===$('menu'))openPage('play')});
 document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>openPage(b.dataset.page));
 for(let b of document.querySelectorAll('[data-hold]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);inputStart();keys[b.dataset.hold]=true;if(b.dataset.hold==='KeyJ'){G.cursor=null;G.fireTap=true}b.classList.add('down')};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[b.dataset.hold]=false;b.classList.remove('down')}
 }
 document.addEventListener('click',e=>{let b=e.target.closest('[data-key]');if(b){inputStart();action(b.dataset.key)}});
 let el=$('hud');el.oncontextmenu=e=>e.preventDefault();
 el.addEventListener('wheel',e=>{if(G.mode!=='play')return;e.preventDefault();equip((G.weapon+(e.deltaY>0?1:5))%6)},{passive:false});
 const point=e=>{G.cursor={x:e.clientX,y:e.clientY,until:G.time+1.8,direct:true}};
 el.onpointerdown=e=>{
  e.preventDefault();el.setPointerCapture(e.pointerId);inputStart();
  let mouse=e.pointerType==='mouse',shoot=mouse&&e.button===0;
  if(shoot){G.fire=true;G.fireTap=true;point(e);return}
  if(mouse&&e.button===2&&!G.drive)G.scope=true;
  G.cursor=null;hand={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 el.onpointermove=e=>{
  if(e.pointerType==='mouse'&&(e.buttons&1)){point(e);G.fire=true;return}
  if(!hand||hand.id!==e.pointerId)return;
  let dx=e.clientX-hand.x,dy=e.clientY-hand.y;hand.x=e.clientX;hand.y=e.clientY;
  lookAround(dx*(G.scope?.0035:.006),dy*.0012)
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(e.pointerType==='mouse'){G.fire=false;G.scope=false}
  if(hand?.id===e.pointerId)hand=null
 };
}
function openPage(page){
 release();G.mode=page;$('menu').hidden=page==='play'||page==='wheel';$('wheelUI').hidden=page!=='wheel';needsFrame=true;prev=0;
 if(page==='wheel'){wheelMenu();updateSound();return}
 if(page==='play'){document.activeElement?.blur();updateSound();return}
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===page));
 $('content').replaceChildren();$('content').scrollTop=0;showMenu();updateSound()
}
function showMenu(){
 let el=$('content'),page=G.mode,jobName=job()?.[0]||'Free roam',money='$'+G.cash.toLocaleString('en-US');
 let eye=s=>'<div class="eyebrow">'+s+'</div>';
 let task=missionText();
 if(page==='jobs'){jobsMenu(el);return}
 if(page==='kit'){armory(el);return}
 if(page==='pause'){
 el.innerHTML=eye(region(actor())+'  /  '+(contract()?'Contract for '+contract().client:G.roam?'Free roam':G.rank===jobs.length?'Story complete':'Job 0'+(G.rank+1)+' of 06'))+'<h1>'+jobName+'</h1><p>'+task+'</p>'+
 '<div class="stat"><span>'+money+'<small>Cash</small></span><span>'+(G.rank+G.cleared.length)+' / 11<small>Jobs complete</small></span><span>'+G.stashes.length+' / 12<small>Hidden cases</small></span></div>'+
 '<div class="actionRow"><button id="reset">Restart job</button><button id="roam">'+(contract()?'Free roam':G.rank===jobs.length?'Replay street jobs':G.roam?'Resume street jobs':'Free roam')+'</button><button id="recover">Recover ride</button><button id="fm">Radio · '+(music?'Paradise FM':'Off')+'</button><button id="master">Sound · '+(muted?'Off':'On')+'</button></div>'+
 '<div class="actionRow"><button id="quality">Graphics · '+modes[level]+'</button><button id="night">'+(G.night?'Golden hour':'Night drive')+'</button>'+(document.fullscreenEnabled?'<button id="fullscreen">'+(document.fullscreenElement?'Exit fullscreen':'Fullscreen')+'</button>':'')+((!contract()&&(G.roam||G.rank===jobs.length))?'<button id="taxi">'+(G.taxi?'Cancel fare':'Taxi duty')+'</button><small>Fares completed · '+G.fares+'</small>':'')+'</div>'+
 '<div class="row"><small>'+(G.saveOk?'Cash, upgrades, cases and completed jobs save in this browser.':'Storage unavailable. Progress lasts for this session.')+'</small></div>';
 if($('fullscreen'))$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();openPage('play')}catch{openPage('play');tell('Fullscreen unavailable','Try the browser fullscreen shortcut')}};
 $('quality').onclick=()=>{level=(level+1)%modes.length;try{localStorage.setItem('sunbreak.quality',modes[level])}catch{}
 resizeNextFrame=true;$('quality').textContent='Graphics · '+modes[level];qualityChanged=true};
 $('night').onclick=()=>{G.night=!G.night;openPage('play')};
 if($('taxi'))$('taxi').onclick=()=>{if(G.heat)tell('Still wanted','Lose the patrols first');else fare();openPage('play')};
 $('reset').textContent=job()&&!G.taxi?'Restart job':'Respawn';
 $('reset').onclick=()=>{resetStage();openPage('play')};
 $('roam').onclick=()=>{if(!contract()&&G.rank===jobs.length)newCampaign();else takeJob(G.roam?-1:-2);openPage('play')};
 $('recover').onclick=()=>{recover();openPage('play')};$('fm').onclick=()=>{toggleMusic();audioGlyph();showMenu()};$('master').onclick=()=>{changeAudio();showMenu()}
 }
 if(page==='map'){
 el.innerHTML='<div class="split"><canvas id="citymap" aria-label="Click the city map to set a custom destination"></canvas><div>'+eye(region(actor()))+'<h1>City map</h1><p>Tap a street to set your own waypoint. The game pauses while the map is open.</p><div class="legend"><div><span style="color:#ffdc43">⚑</span>'+jobName+'</div><div><span style="color:#7bffac">$</span>Hidden cash</div><div><span style="color:#ff607d">◢</span>Stunt ramp</div><div><span style="color:#ff6578">◆</span>Rivals and gang turf</div><div><span>▲</span>Your position</div></div><div class="actionRow"><button id="unset">'+(G.pin?'Clear waypoint':'Follow mission')+'</button></div></div></div>';
 let city=$('citymap');fullMap(city);
 city.onclick=e=>{let box=city.getBoundingClientRect(),x=clamp((e.clientX-box.left)/box.width*720-637,-604,29),z=clamp((e.clientY-box.top)/box.height*850-425,-404,404);
 if(Math.min(Math.abs(x-Math.round(x/100)*100),Math.abs(z-Math.round(z/100)*100))>11&&x<11){
 if(Math.abs(x-Math.round(x/100)*100)<Math.abs(z-Math.round(z/100)*100))x=Math.round(x/100)*100;else z=Math.round(z/100)*100}
 G.pin={x,z};openPage('play');tell('Route set','Open the map to clear it',1.5)};
 $('unset').onclick=()=>{G.pin=null;openPage('play')}
 }
 if(page==='shop'){
 el.innerHTML=eye('Garage   /   '+money)+'<h1>Street tuning</h1><p>Performance upgrades apply to every car you drive.</p>'+
 [['Engine','Higher top speed and acceleration',750],['Nitro','Longer boost duration',900],['Armor','Less collision damage',1200],['Bodywork','Restore vehicle health',250]].map(([name,detail,base],i)=>{
 let lv=G.up[i]||0,price=base*(1+lv),max=lv===3,unavailable=i===3&&(!G.drive||G.drive.hp>=100);
 return '<div class="row"><div><strong>'+name+(i!==3?'   '+lv+'/3':'')+'</strong><small>'+detail+'</small></div><button data-buy="'+i+'" '+(max||price>G.cash||unavailable?'disabled':'class="gold"')+'>'+(max?'Max':unavailable?G.drive?'Full':'On foot':'$'+price.toLocaleString('en-US'))+'</button></div>'
 }).join('')+'<div class="actionRow"><span>Paint</span>'+colors.map((c,i)=>'<button aria-label="Paint '+['red','aqua','gold','ivory','purple','blue','pink','gray','lime','lilac'][i]+'" data-paint="'+i+'" class="swatch '+(G.drive?.color===i?'selected':'')+'" style="background:#'+c.toString(16).padStart(6,'0')+'" '+(!G.drive?'disabled':'')+'></button>').join('')+'</div>';
 el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{purchase(+b.dataset.buy);showMenu()});
 el.querySelectorAll('[data-paint]').forEach(b=>b.onclick=()=>{paint(+b.dataset.paint);showMenu()})
 }
 if(page==='controls'){
 let binds=a=>a.map(([k,n])=>'<div class="bind"><span>'+n+'</span><kbd>'+k+'</kbd></div>').join('');
 el.innerHTML='<div class="split"><div><h2>Driving</h2>'+binds([['WASD / ↑↓←→','Drive / reverse'],['Space','Handbrake drift'],['Shift','Nitro'],['F','Exit or take car'],['C / V','Camera / look back'],['H','Horn'],['T','Radio'],['X','Recover vehicle'],['Y','Taxi duty in free roam']])+'</div><div><h2>On foot & city</h2>'+binds([['WASD','Move'],['Right drag / Q E','Turn view'],['Shift','Sprint'],['Space','Jump'],['Click / hold J','Shoot / aim assist'],['Z / right click','Aim down sights'],['Tab / 1–6','Weapon wheel'],['R','Reload'],['I / K','Jobs / armory'],['M / G','Map / garage'],['B','Toggle sound'],['Esc / P','Pause'],['N','Day / night']])+'</div></div><p style="margin-top:16px">Aim with the mouse and hold left click to fire. Hold J to target enemies ahead, even while driving. On touchscreens, drag to look around and hold Fire. Open Jobs to switch contracts.</p>'
 }
}
try{await loaded;await Promise.all(['Body','Label','Race','Brush'].map(f=>document.fonts.load('30px '+f)));setup()}
catch(e){console.error(e);$('loading').querySelector('p').textContent='Engine failed to start. Reload the tab to try again.'}

function wheelMenu(){
 const ring=$('ring');
 ring.innerHTML='<div class="rings"></div><div class="wheelCore"></div>'+
  arsenal.map((w,i)=>'<button class="sector" aria-label="'+w.name+'" data-weapon="'+i+'" style="--a:'+i*60+'deg"><span class="number">'+(i+1)+'</span>'+weaponSVG(i)+'<strong>'+w.name+'</strong><small>'+bag[i].rounds+' / '+ammoText(bag[i].spare)+'</small></button>').join('')+
  '<button class="closeWheel" aria-label="Close weapon wheel">×</button>';
 const buttons=[...ring.querySelectorAll('.sector')];
 function focus(i){
  const w=arsenal[i];buttons.forEach((b,j)=>b.classList.toggle('active',i===j));
  ring.querySelector('.wheelCore').innerHTML='<small>'+(G.weapon===i?'EQUIPPED':'SELECT')+'</small><strong>'+w.model+'</strong>'+
  '<div class="meter"><span>Power</span><i style="--v:'+Math.min(100,15+w.damage*(w.pellets||1)/2)+'%"></i></div><div class="meter"><span>Range</span><i style="--v:'+Math.min(100,w.reach/1.25)+'%"></i></div><div class="meter"><span>Rate</span><i style="--v:'+Math.max(8,100-w.delay*102)+'%"></i></div>';
 }
 buttons.forEach((b,i)=>{b.onpointerenter=()=>focus(i);b.onfocus=()=>focus(i);b.onclick=()=>{equip(i);openPage('play')}});
 ring.querySelector('.closeWheel').onclick=()=>openPage('play');focus(G.weapon)
}
function jobsMenu(el){
 let current=G.contract>=0?G.contract:G.roam?-2:-1;
 el.innerHTML='<div class="jobHeader"><div><div class="eyebrow">Sunbreak dispatch</div><h1>Jobs</h1></div><span>'+G.cleared.length+' / 5 contracts</span></div><div class="contracts"></div><div class="jobBrief"></div>';
 const choices=[...contracts.map((c,i)=>({...c,id:i})),{id:-1,client:'City',tone:'#ffdb42',name:'Street jobs',area:G.rank+' of 6 complete',briefing:'Run the original six jobs. Deliver a case, steal a sports car, race the clock and make the final getaway.'},{id:-2,client:'City',tone:'#72ffaf',name:'Free roam',area:'Open city',briefing:'Explore, take taxi fares and hunt down four rival crews. Clear a red turf marker for $1,200.'}];
 const list=el.querySelector('.contracts'),brief=el.querySelector('.jobBrief');
 list.innerHTML=choices.map(c=>'<button class="jobChoice" data-job="'+c.id+'" style="--tint:'+c.tone+'"><div class="initial">'+c.client[0]+'</div><div><strong>'+c.name+'</strong><small>'+c.area+'</small></div><span>'+(current===c.id?'Active':G.cleared.includes(c.id)?'✓':c.fee?'$'+c.fee.toLocaleString('en-US'):'')+'</span></button>').join('');
 function view(c){
  list.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',+b.dataset.job===c.id));
  brief.innerHTML='<div class="eyebrow">'+c.client+(c.fee?'   /   $'+c.fee.toLocaleString('en-US'):'')+'</div><h2>'+c.name+'</h2><p>'+c.briefing+'</p>'+
   (current===c.id?'<p class="current">'+missionText()+'</p>':'<small>Switching jobs restarts the current mission. Completed jobs and cash stay saved.</small>')+
   '<button class="gold" id="takeJob">'+(current===c.id?'Resume':c.id===-1&&G.rank===6?'Replay street jobs':c.id===-2?'Enter free roam':'Start job')+'</button>';
  $('takeJob').onclick=()=>{if(current!==c.id){if(c.id===-1&&G.rank===6)newCampaign();else takeJob(c.id)}openPage('play')}
 }
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>view(choices[i]));
 view(choices.find(c=>c.id===current)||choices[0])
}
function armory(el){
 el.innerHTML='<div class="eyebrow">Armory  /  $'+G.cash.toLocaleString('en-US')+'</div><h1>Loadout</h1><div class="loadout">'+arsenal.map((w,i)=>'<button class="'+(G.weapon===i?'equipped':'')+'" data-equip="'+i+'">'+weaponSVG(i)+'<div><strong>'+w.name+'</strong><small>'+bag[i].rounds+' / '+ammoText(bag[i].spare)+'</small></div></button>').join('')+'</div><p>'+arsenal[G.weapon].tip+'</p><div class="actionRow">'+['Restock ammo','Body armor','Medkit'].map((name,i)=>{
 let price=[250,350,150][i],full=[bag.every((a,j)=>a.spare===arsenal[j].reserve&&a.rounds===arsenal[j].clip),G.armor===100,G.hp===100][i];
 return '<button data-kit="'+i+'" '+(G.cash<price||full?'disabled':'class="gold"')+'>'+name+' · '+(full?'Full':'$'+price)+'</button>'
 }).join('')+'</div>';
 el.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{equip(+b.dataset.equip);armory(el)});
 el.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{buyKit(+b.dataset.kit);armory(el)})
}
