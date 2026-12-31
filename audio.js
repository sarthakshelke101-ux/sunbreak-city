// Continuous effects respond to throttle, gear changes, tyre slip, and pursuit distance.
import {G,actor,cops} from './game.js'
let ctx,master,engine,sub,siren,air,noise,active=false;
const radio=new Audio('paradise.mp3');radio.loop=true;radio.volume=.27;radio.preload='none';
export let muted=false,music=false;
function tone(freq,type='sine'){
 let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=0;o.connect(g);g.connect(master);o.start();return {o,g}
}
function init(){
 if(ctx)return;
 try{
 ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);master.gain.value=muted?0:.42;
 engine=tone(60,'triangle');sub=tone(47,'sawtooth');siren=tone(600);
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let n=ctx.createBufferSource(),b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=1670;n.buffer=noise;n.loop=true;air=ctx.createGain();air.gain.value=0;
 n.connect(b);b.connect(air);air.connect(master);n.start()
 }catch{}
}
export function unlock(){init();if(ctx?.state==='suspended')ctx.resume()}
export function toggleSound(){unlock();muted=!muted;updateSound();return muted}
export function toggleMusic(){unlock();music=!music;if(music)muted=false;updateSound();return music}
export function updateSound(){
 let playing=G.mode==='play'&&!document.hidden&&!muted;
 let on=playing&&music&&!!G.drive;
 if(on!==active){active=on;if(on)radio.play().catch(()=>{active=false});else radio.pause()}
 if(!ctx||!engine)return;
 let t=ctx.currentTime,v=Math.abs(G.drive?.v||0),pitch=42+(v%10)*5+v*.68;
 master.gain.setTargetAtTime(playing?.44:0,t,.045);
 engine.o.frequency.setTargetAtTime(pitch,t,.08);
 sub.o.frequency.setTargetAtTime(pitch*.51,t,.075);
 engine.g.gain.setTargetAtTime(G.drive?.15+v*.0025:0,t,.082);
 sub.g.gain.setTargetAtTime(G.drive?.033:0,t,.09);
 air.gain.setTargetAtTime(G.slide?.42:G.boost?.25:v*.0018,t,.07);
 let dist=99;for(let c of cops)dist=Math.min(dist,Math.hypot(actor().x-c.x,actor().z-c.z));
 siren.o.frequency.setTargetAtTime(725+Math.sin(t*4.45)*241,t,.055);
 siren.g.gain.setTargetAtTime(G.heat?Math.max(0,.11-dist*.0014):0,t,.16)
}
export function sound(kind){
 if(!ctx||muted)return;
 const impactSounds={shot:[3500,.147,.53,126],smg:[5220,.116,.37,166],boom:[1320,.367,.81,98],rifle:[2550,.174,.57,142],sniper:[3060,.486,.72,90],launch:[870,.423,.9,117],blast:[593,.73,1.02,69],enemy:[1680,.121,.19,146],rack:[6900,.123,.23,317]};
 if(impactSounds[kind]){
  let [pitch,dur,gain,hz]=impactSounds[kind],t=ctx.currentTime;
  const crack=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
  crack.buffer=noise;crack.playbackRate.value=.8+Math.random()*.31;
  filter.type='lowpass';filter.frequency.setValueAtTime(pitch,t);filter.frequency.exponentialRampToValueAtTime(pitch*.25,t+dur);
  amp.gain.setValueAtTime(gain,t);amp.gain.exponentialRampToValueAtTime(.001,t+dur);
  crack.connect(filter);filter.connect(amp);amp.connect(master);crack.start(t,.2*Math.random(),dur);
  const low=ctx.createOscillator(),env=ctx.createGain();
  low.frequency.setValueAtTime(hz,t);low.frequency.exponentialRampToValueAtTime(33,t+dur*.76);
  env.gain.setValueAtTime(kind==='rack'?.04:gain*.56,t);env.gain.exponentialRampToValueAtTime(.002,t+dur*.84);
  low.connect(env);env.connect(master);low.start(t);low.stop(t+dur);return
 }
 let t=ctx.currentTime,s=ctx.createGain(),o,fx={horn:[275,265,.29,.21],crash:[100,31,.42,.55],door:[95,38,.12,.47],check:[600,890,.108,.15],cash:[770,1490,.24,.14],shot:[156,45,.24,.6]}[kind];
 if(!fx)return;
 let [f,h,d,v]=fx;
 if(['crash','door','shot'].includes(kind)){
 o=ctx.createBufferSource();o.buffer=noise;let filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=kind==='shot'?3700:kind==='door'?540:1270;o.connect(filter);filter.connect(s)
 }else{
 o=ctx.createOscillator();o.type=kind==='horn'?'sawtooth':'sine';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(h,t+d);o.connect(s)
 }
 s.connect(master);s.gain.setValueAtTime(v,t);s.gain.exponentialRampToValueAtTime(.001,t+d);o.start();o.stop(t+d+.02)
}
