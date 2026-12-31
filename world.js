import {art} from './materials.js'
import {TAU,PI,sin,cos,random as rand,clamp,cam,group,use,seal,batch,draw,box,quad,tri,disc,beam,floor,tint,blend,texture,shadeCtx as sh} from './render.js'
const pick=a=>a[Math.floor(rand()*a.length)], white=0xffffff,metal=0x39314a;
export const lamps=[],walls=[],chunks=[],props=[],ramps=[],coast=35;
let tiles=[],lounge,logos=[],palmModels=[],palmFar=[],spinner,baseWheel;
const near=(x,z)=>Math.hypot(x-cam.x,z-cam.z);
function block(x,z,w,d,h=30,kind='wall'){walls.push({x,z,l:x-w*.5,r:x+w*.5,f:z-d*.5,b:z+d*.5,h,kind})}
function start(){use(group())}
function finish(x,z,r,max=360){
 let g=batch;g.x=x;g.z=z;g.r=r;g.max=max;
 for(let j=0;j<g.data.length;j+=6){g.data[j]-=x;g.data[j+2]-=z}
 chunks.push(seal())
}
function add(g,x,z,a=0,max=150,y=0){props.push({g,x,z,a,max,y})}
function cast(x,z,w,d,h){
 let l=x-w*.5,r=x+w*.5,f=z-d*.5,b=z+d*.5;
 sh.fillStyle='rgba(0,0,0,.9)';sh.beginPath();sh.moveTo(l,f);sh.lineTo(r,f);sh.lineTo(r,b);
 sh.lineTo(r-1.2*h,b+.72*h);sh.lineTo(l-1.2*h,b+.72*h);sh.lineTo(l-1.2*h,f+.72*h);sh.fill()
}
function shadowLine(x,z,X,Z,w,opacity=.95){
 sh.lineWidth=w;sh.strokeStyle='rgba(0,0,0,'+opacity+')';sh.beginPath();sh.moveTo(x,z);sh.lineTo(X,Z);sh.stroke()
}
function sign(x,y,z,w,h,t,side=0,col=white){
 let dx=cos(side)*w/2,dz=sin(side)*w/2;
 quad([x-dx,y+h/2,z-dz],[x+dx,y+h/2,z+dz],[x+dx,y-h/2,z+dz],[x-dx,y-h/2,z-dz],col,t)
}
function logo(text,c,fg,style='Race',sz=512){
 return texture(sz,128,(p,w,h)=>{
  p.fillStyle=c;p.fillRect(0,0,w,h);
  p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle';p.font='94px '+style;p.fillText(text,w/2,h*.48,w*.89);
  p.strokeStyle=fg;p.lineWidth=4;p.strokeRect(7,7,w-14,h-14)
 })
}
function makeTextures(){
 lounge=texture(960,320,(p,w,h)=>{
  if(art.lounge)p.drawImage(art.lounge,0,0,w,h);
  else{p.fillStyle='#342946';p.fillRect(0,0,w,h)}
 });
 let combos=[['#fdd9ba','#594578','#427395'],['#fff4dd','#3c709c','#439fc0'],['#f49195','#534b7e','#346689'],['#84dbc9','#41496d','#357691'],['#e4e0f2','#755575','#875e86'],['#ffd071','#8f5276','#664768'],['#5babcc','#373f6c','#389fca'],['#526496','#302f58','#635989'],['#ffc49e','#4b6992','#7083b0'],['#fbefe4','#66558b','#4579ad']];
 for(let i=0;i<combos.length;i++){
  let [a,b,c]=combos[i];
  for(let k=0;k<2;k++)tiles.push(texture(384,512,(p,w,h)=>{
   p.fillStyle=a;p.fillRect(0,0,w,h);
   p.fillStyle='#30233965';p.fillRect(0,0,w,h);
   let rows=k?10:5,cols=k?8:5;
   for(let j=0;j<rows;j++){
    let x=0,y=h*j/rows,d=h/rows,m=w/cols;
    p.fillStyle='#3b164947';p.fillRect(0,y,w,k?5:12);
    p.fillStyle='#fff7d5ba';p.fillRect(0,y+d-5,w,5);
    for(let l=0;l<cols;l++){
     let X=m*l+(k?1:8),Y=y+(k?3:15),W=m-(k?3:16),H=d-(k?10:33);
     let g=p.createLinearGradient(X,Y,X+W*.3,Y+H);g.addColorStop(0,b);g.addColorStop(.9,c);p.fillStyle=g;p.fillRect(X,Y,W,H);
     p.fillStyle=rand()<.18?'#ffa79375':'#1d1c4426';p.fillRect(X,Y,W*rand(),H);
     if(rand()>.7){p.fillStyle='#f0feff26';p.beginPath();p.moveTo(X,Y+H);p.lineTo(X+W*.6,Y);p.lineTo(X+W,Y);p.lineTo(X+W*.4,Y+H);p.fill()}
     if((i*17+j*7+l*23)%11===1){
      p.fillStyle='#ffe7a0';p.fillRect(X,Y+H*.5,W*.88,H*.41)
     }
     let on=(i*71+j*13+l*31)%7<2;
     let glaze=p.createLinearGradient(X,Y,X,Y+H);
     glaze.addColorStop(0,on?'#ffc55b':'#221f34');glaze.addColorStop(.3,on?'#ffae4b':'#353151');
     glaze.addColorStop(1,on?'#984639':'#884459');p.fillStyle=glaze;p.fillRect(X,Y,W,H);
     p.fillStyle=on?'#48172a8a':'#14192d75';p.fillRect(X,Y,.26*W,H);
     p.fillRect(X+W*.79,Y,.21*W,H);p.fillRect(X,Y+H*.82,W,H*.18);
     p.fillStyle='#171631bf';p.fillRect(X+W*.48,Y,2,H);p.fillRect(X,Y+H*.26,W,1.5);
     if(!k){
      p.fillStyle='#110d2caa';p.fillRect(X-6,Y-6,W+12,6);p.fillRect(X-5,Y+H,W+10,4);
      p.fillStyle='#ffb882';p.fillRect(X-6,Y+H-2,W+12,2)
     }
    }
   }
  }))
 }
 const store=[['Luna','#df3166','#fff3d8','Brush'],['BAY CLUB','#272744','#73f5ea'],['SURF & CO.','#16747c','#ffede4'],['OCTANE','#e84824','#ffdf80'],['PALMA','#5f3878','#ffa6ec'],['TACO LOCO','#ffc348','#a5254e'],['KOKO','#f45c8c','#fff3e2','Brush'],['RAPID AUTO','#28405a','#ffee74'],['SEABIRD','#ffede1','#da4f63'],['VISTA','#145968','#a1ead0'],['SODA POP','#fc6132','#fff8d7'],['VELOCE','#453354','#ffcf44'],['CLUB 96','#6d346c','#ffdfab'],['HI-FI','#318fad','#fff0c5']];
 logos=store.map(a=>logo(...a));
 let vertical=(s,bg,fg)=>texture(144,640,(p,w,h)=>{
  p.fillStyle=bg;p.fillRect(0,0,w,h);p.strokeStyle=fg;p.lineWidth=7;p.strokeRect(8,8,w-16,h-16);
  p.fillStyle=fg;p.font='113px Race';p.textAlign='center';p.textBaseline='middle';
  [...s].forEach((c,i)=>p.fillText(c,w*.49,(i+.48)*h/s.length,105))
 });
 logos.push(vertical('MOTEL','#ed3762','#ffedbd'),vertical('HOTEL','#208994','#ffefbe'),vertical('ARCADE','#593769','#ff88c2'))
 logos.push(logo('SUNBREAK PIER','#0f7583','#fff8cb','Race',640));
 logos.push(texture(512,256,(p,w,h)=>{
 let c=p.createLinearGradient(0,0,w,h);c.addColorStop(0,'#642e7e');c.addColorStop(1,'#fd4069');p.fillStyle=c;p.fillRect(0,0,w,h);
 p.fillStyle='#ffba48';p.beginPath();p.arc(130,135,92,0,TAU);p.fill();
 for(let i=0;i<8;i++){p.fillStyle='#ea5284';p.fillRect(20,125+i*14,220,3+i)}
 p.fillStyle='#fff8d4';p.font='101px Brush';p.textAlign='center';p.fillText('Paradise',267,147,465);
 p.font='25px Label';p.fillText('FM    /    98.6',376,210)
 }))
}
function building(x,z,w,d,h,id,style=0){
 let c=[0xf9b99e,0xffefd5,0xf68787,0x73d5c8,0xe3d9f2,0xffc15f,0x6babc9,0x6a6c9e,0xffbd99,0xffebde][id];
 let accent=pick([0xf77570,0x36adad,0xffb732,0xff545c,0x6e5283,0x334466]),glass=h>27?1:0;
 start();block(x,z,w+.3,d+.3,h);cast(x,z,w,d,Math.min(45,h));
 let X=x+w/2,Z=z+d/2;
 box(x,2.15,z,w,4.3,d,0x314467,undefined,0);
 let cols=Math.max(1,Math.round((h-4)/(glass?29:17))),hh=(h-4.2)/cols;
 for(let i=0;i<cols;i++){
  let t=tiles[id*2+glass],y=4.2+hh*(i+.5);
  sign(x,y,Z,w,hh,t,0,0xe6d7e9);sign(x,y,z-d/2,w,hh,t,PI);
  sign(X,y,z,d,hh,t,-PI/2);sign(x-w/2,y,z,d,hh,t,PI/2,0xb2aec7)
 }
 box(x,h+.14,z,w+.65,.55,d+.65,c);box(x-.8,h+.8,z+.9,w*.55,1.5,d*.52,tint(c,.8));
 if(h>39){box(x,h+2,z,w*.3,3.6,d*.4,c);beam([x,h,z],[x,h+10,z],.18,metal,4,.07);box(x,h+10,z,.33,.38,.33,0xff415b)}
 if(style===2||h>30){
  for(let k of [-1,1])box(x+k*(w*.5-.45),h*.5,z,.88,h,d+.2,c)
 }
 if(style===1||(!glass&&rand()<.5)){
  for(let i=0;i<5;i++)box(x,4.25+(i+1)*hh/5,z,w+1.8,.28,d+1.8,i%2===0?c:0xffebd6)
 }
 box(x,4.21,z,w+1.5,.5,d+1.5,c);
 box(x,3.95,z,w+1.6,.16,d+1.6,accent);
 box(x,3.825,z,w+1.64,.079,d+1.64,id%2?0xff4d65:0x60f7fa);
 box(x,3.723,z,w+1.36,.125,d+1.36,0x2e1e34);
 if(style===1||(!glass&&id%3===0)){
  for(let j=1;j<=5;j++){
   let y=4.21+j*hh/5;
   box(x,y,z,w+2,.216,d+2,0x4b3946);
   box(x,y+.13,z,w+2.018,.053,d+2.018,style?0xff3e68:0xffab66);
   box(x,y-.119,z,w+1.93,.027,d+1.93,0xffda8e)
  }
 }
 for(let i=0;i<=4;i++){
  let k=i/4-.5;
  box(X,1.9,z+d*k,.55,4.1,.58,c);box(x+w*k,1.9,Z,.5,4.1,.52,c);
  box(x-w*.5,1.9,z+d*k,.5,4.1,.5,c);box(x+w*k,1.9,z-d*.5,.5,4.1,.5,c)
 }
 // The street level glass uses long strips, divided into individual bays.
 let tintShop=[0xffe6de,0x9abaff,0xb9eaf9,0xffacca][id%4];
 for(let j of [-1,1])for(let k of [-1,1]){
   sign(x+j*(w*.5+.06),1.995,z+k*d/4,d*.5-.21,3.45,lounge,-j*PI/2,tintShop);
   sign(x+k*w/4,1.995,z+j*(d*.5+.06),w*.5-.21,3.45,lounge,j<0?PI:0,tintShop);
 }
 let logoId=style===1?0:Math.floor(rand()*14);
 sign(X+.36,3.37,z,Math.min(d*.66,9),1.46,logos[logoId],-PI/2);
 sign(x,3.32,Z+.3,Math.min(w*.66,9),1.42,logos[logoId]);
 sign(x-w/2-.3,3.37,z,Math.min(d*.66,9),1.46,logos[logoId],PI/2);
 sign(x,3.37,z-d/2-.3,Math.min(w*.66,9),1.46,logos[logoId],PI);
 if(style===1||rand()<.14){
  let s=style===1?14:pick([15,16]),sx=X+1.28,sz=Z-(style===1?6.25:1);
  box(sx,9.7,sz,2.35,9.3,.66,0x552e51);
  sign(sx,9.7,sz+.345,2.32,9.28,logos[s]);sign(sx,9.7,sz-.345,2.32,9.28,logos[s],PI);
  box(sx,14.55,sz,2.68,.18,.83,0xffb335);box(sx,4.86,sz,2.68,.19,.83,0xffad44)
 }
 if(style===3||rand()<.065){
  for(let k of [-4,4])box(x+k,h+2,z,.29,5,.29,metal);
  box(x,h+5,z,14,6,.5,metal);sign(x,h+5,z+.27,13.75,5.78,logos[18])
 }
 finish(x,z,Math.max(w,d)+3,340)
}
function makePalm(j){
 let g=use(group()),H=[10,13,8,11.4,15][j],lean=rand()*1.9-1;
 g.r=8;g.h=H;g.lean=lean;
 let prev=[0,0,0];
 for(let i=1;i<=9;i++){
  let p=[lean*i*i/81,H*i/9,0];beam(prev,p,.29-.014*i,i%2?0x563741:0x4c3141,7,.267-.014*i);prev=p
 }
 let greens=[0x183b3e,0x112f34,0x253b31,0x525133,0x1e3532,0x142735,0x59613b,0x273736];
 for(let i=0;i<17;i++){
  let a=i*2.399,q=i/17,L=2.6+rand()*2.1,dh=(q-.48)*5.6,c=pick(greens);
  let point=(t,side=0)=>[lean+L*t*cos(a)-side*sin(a),H+dh*t+1.35*sin(t*PI)-Math.abs(side)*.65,L*t*sin(a)+side*cos(a)];
  for(let k=0;k<17;k++){
   let u=k/17,v=(k+1)/17,ww=.59*sin((u+.031)*PI)**.7*(1.12-q*.41);
   quad(point(u,-.029),point(v,-.019),point(v,.019),point(u,.029),0x363634);
   for(let f of [-1,1]){
    let col=tint(c,(f>0?1.12:.77)+.21*sin(i*24+k*8+f));
    let a=point(u),b=point(v+.025),e=point(u+.1,ww*f*.62),t=point(u+.16,ww*f*1.09);
    t[1]-=ww*(.43+.44*sin(i*5+k*6+f));
    quad(a,b,point(v+.064,ww*f*.52),e,col);
    tri(e,point(v+.064,ww*f*.52),t,tint(col,.84));
    if(k%3===0)tri(point(u+.012),point(u+.043),point(u+.11,ww*f*1.26),tint(col,1.32))
   }
  }
 }
 palmModels.push(seal());
 let far=use(group());far.r=7;
 beam([0,0,0],[lean,H,0],.31,0x73423e,4,.157);
 for(let k=0;k<12;k++){
  let a=k*2.399,len=3.3+.6*sin(a*7),Y=H+1.6*sin(a*5),tip=[lean+len*cos(a),Y-.65,len*sin(a)];
  let left=[lean+.51*len*cos(a)+.73*sin(a),Y+.54,.51*len*sin(a)-.73*cos(a)],right=[lean+.51*len*cos(a)-.73*sin(a),Y+.54,.51*len*sin(a)+.73*cos(a)];
  quad([lean,H,0],left,tip,right,greens[k%8])
 }
 g.far=seal()
}
function palm(x,z,id=Math.floor(rand()*5)){
 let g=palmModels[id],a=rand()*TAU;add(g,x,z,a,179);
 let X=x-1.2*g.h+cos(a)*g.lean,Z=z+.72*g.h+sin(a)*g.lean;
 shadowLine(x,z,X,Z,.45);for(let i=0;i<14;i++){
 let s=i*2.399+a,r=2.4+rand()*3.5,dx=r*cos(s),dz=r*sin(s);
 sh.fillStyle='rgba(0,0,0,.87)';sh.beginPath();sh.moveTo(X,Z);sh.lineTo(X+dx*.6-.51*sin(s),Z+dz*.6+.51*cos(s));sh.lineTo(X+dx,Z+dz);sh.lineTo(X+dx*.5+.51*sin(s),Z+dz*.5-.51*cos(s));sh.fill()
 }
 block(x,z,.39,.39,g.h,'palm')
}
function lamp(x,z,s=1,traffic=false){
 let d=traffic?7:2.4,h=traffic?6.3:7.35;
 beam([x,0,z],[x,h,z],.118,0x444458,6,.071);
 box(x,.45,z,.37,.9,.37,metal);
 beam([x,h-.77,z],[x+s*1.04,h,z],.052,metal,5);
 beam([x,h,z],[x+s*d,h,z],.082,metal,5);
 if(traffic){
  for(let k of [3,6.9]){
   let X=x+s*k;
   box(X,h-.55,z,.58,1.47,.52,0x26233c);
   for(let i=0;i<3;i++)box(X,h-.08-i*.47,z+.244,.32,.33,.125,i==2?0x5affb9:0x532b43)
  }
 }else{
  lamps.push([x+s*d,h-.14,z]);box(x+s*d,h,z,.93,.18,.42,0x49384a);box(x+s*d,h-.12,z,.72,.1,.37,0xffeda1)
 }
 shadowLine(x,z,x-h*1.2,z+h*.72,.18,.8);shadowLine(x-h*1.2,z+h*.72,x-h*1.2+s*d,z+h*.72,.17,.8)
}
function lanes(x,z,v){
 start();
 function line(a,b,w,d,c,y=.026,t=-4){if(v)floor(x+a,z+b,w,d,c,y,t);else floor(x+b,z+a,d,w,c,y,t)}
 
 for(let s of [-1,1]){
  line(s*.19,0,.135,79,0xffc249);
  line(s*8.37,0,.145,79,0xc2b3a9);
  for(let i=-4;i<=4;i++)line(s*4.27,i*8.3,.152,3.55,0xcebcad);
  for(let i=0;i<16;i++)line(s*10.32,-37.5+i*5,.27,4.98,i%3?0xe45c54:0xffd9b7,.172);
  line(s*4.42,-s*(v?34:-34),7.86,.34,0xfff4db)
 }
 for(let end of [-37.4,37.4])for(let k=-9;k<=9;k++)line(k*.96,end,.57,2.55,0xd3bba7);
 if(v){
  lamp(x-10.8,z+17,1);lamp(x+10.8,z-17,-1);
  if(x%200===0&&z%200===50)lamp(x-10.8,z-32,1,true)
 }
 finish(x,z,53,210)
}
function park(x,z){
 start();floor(x,z,72,72,0x697f55,.19);floor(x,z,6,72,0xf3cda2,.2);floor(x,z,72,6,0xf3cda2,.2);
 for(let i of [-1,1])for(let j of [-1,1]){
  box(x+15*i,.57,z+12*j,18,.7,1.3,0x398256);block(x+15*i,z+12*j,18,1.3,.95);
  for(let q=0;q<4;q++)palm(x+i*(8+rand()*21),z+j*(6+rand()*22))
 }
 finish(x,z,58)
}
function ramp(x,z,s){
 ramps.push({x,z,s});
 start();
 let a=[x-2.6,.08,z+s*5],b=[x+2.6,.08,z+s*5],c=[x+2.6,2.7,z-s*5],d=[x-2.6,2.7,z-s*5];
 quad(a,b,c,d,0x5a4155);
 for(let k=0;k<4;k++){
  function v(px,i){return[x+px,.12+i*.262,z+s*(5-i)]}
  let l=1+k*2;
  for(let j of [-1,1])quad(v(j*2.4,l),v(0,l+.86),v(0,l+1.5),v(j*2.4,l+.64),0xffb925)
 }
 tri(a,d,[d[0],0,d[2]],0xf47147);tri(b,c,[c[0],0,c[2]],0xd0473e);
 quad(d,c,[c[0],0,c[2]],[d[0],0,d[2]],0x392d48);
 finish(x,z,9)
}
function pier(){
 start();
 box(76,.5,-63,85,2,26,0xb77c5f,0xffce93);
 block(76,-63,85,26,2);
 for(let i=37;i<=115;i+=6)for(let z of [-51,-75]){
  box(i,0,z,.85,6,.85,0x5b404d);
  box(i,2.6,z,6,.2,.16,0xfb7358)
 }
 for(let i of [49,70,91]){
  box(i,4,-68,13,5,8,0xfd9d8c);box(i,6.6,-68,14,.6,9,0xffecc8);
  sign(i,5,-63.97,11,1.7,logos[5])
 }
 for(let s of [-1,1])for(let l of [-1,1])beam([75+l*11,1,-55+s*2],[75,25,-55+s*2],.71,0xe54462,7);
 box(75,6,-49,28,4,.55,0x144b62);sign(75,6,-48.69,27.84,3.9,logos[17]);
 finish(75,-62,53);
 let g=use(group(75,25,-55));g.r=28;
 for(let i=0;i<24;i++){
  let point=(j,R,z)=>[R*cos(j*TAU/24),R*sin(j*TAU/24),z];
  for(let s of [-1,1]){
   beam(point(i,21,s*1.42),point(i+1,21,s*1.42),.28,0xfff1c8,4);
   beam(point(i,19,s*1.42),point(i+1,19,s*1.42),.2,0xff6d61,4);
   beam(point(i,2,s*1.42),point(i,21,s*1.42),.112,0xffe8cf,4)
  }
  let [x,y]=point(i,21,0);box(x,y,0,1.95,1.64,3.65,[0xfa3867,0xffb62e,0x0a9a9c][i%3])
 }
 beam([0,0,-3],[0,0,3],2.9,0xfc5d48,12);box(0,0,3,4,4,.7,0xffbd44);spinner=seal();
}
function beach(){
 for(let k=-4;k<4;k++){
  let z=k*100+50;
  start();box(15,-.29,z,9,.9,100,0xbca599,0xf2cba4,0);floor(15,z,8.97,100,0xb49791,.171);
  floor(27,z,16.5,100,0xf7c99a,.025,-3);
  floor(35,z,1.2,100,0xffebd0,.03,-4);
  for(let n of [-38,-12,12,38]){
   let u=z+n;
   for(let j of [0,1,2,3])box(16.6,.655+j*.132,u,.119,.087,2.46,0x54343b);
   for(let j of [0,1,2])box(16.42-j*.145,.625,u,.125,.078,2.46,0x754535);
   for(let j of [-.86,.86])box(16.39,.398,u+j,.53,.44,.119,0x262236);
   beam([17.35,.16,u+2],[17.35,1.022,u+2],.345,0x30293c,10);
   box(17.35,.934,u+2,.63,.041,.63,0x8a7574)
  }
  for(let i=0;i<10;i++){
   let a=z-45+i*10;
   if(i%5!==0){box(18.4,.41,a,.39,.58,10,0xffb678);block(18.4,a,.39,10,.73);box(18.4,.74,a,.48,.15,10,0xffede4)}
   for(let j=0;j<=1;j++)floor(15,a+j*5,8.87,.041,0xcb9385,.178);
   if(i%2===0){
    let x=22+rand()*10,y=2.15;
    beam([x,0,a],[x,y,a],.056,0x845245,4);
    let color=pick([0xf54f54,0x00b7c5,0xfa7f37,0xfa4076]);
    for(let k=0;k<10;k++){
     let f=j=>[x+1.68*cos(j*TAU/10),y-.65,a+1.68*sin(j*TAU/10)];tri([x,y,a],f(k),f(k+1),k%2?color:0xfff7d9)
    }
    floor(x+.6,a,1.16,2.6,color,.06);cast(x,a,2,2,1.5)
   }
  }
  for(let i of [-39,-21,0,21,39])palm(12.1,z+i,(z===50&&i===0)?2:Math.floor(rand()*5));
  if(k%2===0){
   box(28,2.3,z,4.3,2.6,4.8,0x24b5b9);box(28,3.77,z,5.6,.38,5.6,0xff604b);
   box(28,2.9,z,4.4,.69,4.86,0x363550);block(28,z,4.5,4.8,4);cast(28,z,4.4,4.8,4);
   for(let s of [-2,2])box(28,.55,z+s,4.3,1,.22,0xad6549)
  }
  finish(24,z,55,320)
 }
 pier()
}
export function buildCity(){
 makeTextures();for(let j=0;j<5;j++)makePalm(j);
 // A continuous gate-free waterfront grid
 for(let i=-6;i<=0;i++)for(let j=-4;j<=4;j++){
  let x=i*100,z=j*100;
  // Reflective asphalt is drawn after the architecture.
  if(j!==4)lanes(x,z+50,true);
  if(i!==0)lanes(x+50,z,false);
  if(i===0||j===4)continue;
  let X=x+50,Z=z+50,downtown=i>=-4&&i<=-2&&j<=0&&j>=-3;
  start();box(X,-.22,Z,79.65,.76,79.65,0x98787b,0xf6c7ae,0);
  floor(X,Z,79.66,79.66,0xad9191,.165,-3);
  for(let k=0;k<20;k++){
   let t=k*4-38;
   for(let s of [-37.2,37.2]){floor(X+s,Z+t,5.22,.042,0xc1998e,.169);floor(X+t,Z+s,.042,5.22,0xc1998e,.169)}
  }
  finish(X,Z,58);
  if((i===-2&&j===1)||(i===-5&&j===-1)||(i===-3&&j===-4)||(i===-1&&j===2)){park(X,Z);continue}
  let aw=rand()*10-5,az=rand()*10-5;
  for(let a of [-1,1])for(let b of [-1,1]){
   let w=31-aw*a,d=31-az*b,bx=X+a*(35-w/2),bz=Z+b*(35-d/2);
   let h=(downtown?28:7)+rand()**2*(downtown?58:21),id=downtown?pick([1,4,6,7,9]):Math.floor(rand()*10),style=0;
   if(i===-1&&a===1){
    if(j===0){h=b===1?9.5:15.4;id=b===1?3:2;style=b===1?3:1}
    if(j===-1){h=b===1?28:21;id=b===1?1:3}
    if(j===-2){h=b===1?67:45;id=b===1?6:8;style=2}
    if(j===-3){h=86;id=4}
   }
   building(bx,bz,w,d,h,id,style)
  }
  for(let s of [-1,1])for(let k of [-30,-9,12,30]){
   if(i===-1&&j===0&&s===1)continue;
   palm(X+37.5*s,Z+k);
   if(k===12||k===-30)palm(X+k,Z+37.5*s)
  }
 }
 for(let [z,id] of [[82,3],[53,1],[29,0],[13,4]])palm(-11.95,z,id);
 beach();
 // Industrial quays and distant skyline
 for(let s of [-1,1]){
  start();box(-290,.4,412*s,647,.91,1.4,0xff916c);finish(-290,412*s,340);
  for(let i=0;i<24;i++){
   let x=-620+i*29;
   building(x,s*(448+rand()*24),25,26,18+rand()*68,pick([4,6,8,3]))
  }
 }
 start();box(-612,.43,0,1.5,.97,825,0xff916c);finish(-612,0,420);
 for(let z=-4;z<=4;z++){
  start();for(let i=0;i<12;i++){let zz=z*100+i*7.2;box(-624,3,zz,15,6,7,pick([0xe36152,0x4d978e,0x845f79]))}finish(-624,z*100+42,50)
 }
 for(let [x,z,s] of [[-105,145,1],[-204,-155,-1],[-506,260,-1],[-395,32,1],[6,-259,1],[-306,-338,1]])ramp(x,z,s)
}
export function renderCity(t){
 for(let q of chunks)if(near(q.x,q.z)<q.max+q.r)draw(q);
 for(let p of props){let d=near(p.x,p.z);if(d<p.max)draw(d>75&&p.g.far?p.g.far:p.g,p.x,p.y,p.z,p.a)}
 draw(spinner)
}
