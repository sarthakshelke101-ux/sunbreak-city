import {art} from './materials.js'
// Sunbreak's two rendering paths share a vertex format, a texture atlas, and a perspective camera.
// Angles increase clockwise. World units are metres, with north along negative Z.
export const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
export const wrap=a=>a-TAU*Math.floor((a+PI)/TAU),rndg=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
export const canvas=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const atlas=canvas(4096), pen=atlas.getContext('2d',{willReadFrequently:true});
export const shadow=canvas(3072),shadeCtx=shadow.getContext('2d',{willReadFrequently:true});
shadeCtx.setTransform(3,0,0,3,2184,1536); // -728 .. 296 ; -512 .. 512
export const random=rndg(10323);
let tx=2,ty=2,rh=0;
export function texture(w,h,fn){
 if(tx+w+4>=4096){tx=2;ty+=rh+4;rh=0}
 if(ty+h>=4096)throw Error('Atlas full');
 pen.save();pen.translate(tx,ty);pen.beginPath();pen.rect(0,0,w,h);pen.clip();fn(pen,w,h);pen.restore();
 let r=[tx+.55,ty+.55,tx+w-.55,ty+h-.55];tx+=w+4;rh=Math.max(rh,h);return r
}
export function tint(c,m=1,add=0){let r=c>>16&255,g=c>>8&255,b=c&255;return Math.min(255,r*m+add)<<16|Math.min(255,g*m+add)<<8|Math.min(255,b*m+add)}
export function blend(a,b,t){return mix(a>>16,b>>16,t)<<16|mix(a>>8&255,b>>8&255,t)<<8|mix(a&255,b&255,t)}
export function group(x=0,y=0,z=0,angle=0){return {x,y,z,angle,data:[],r:0}}
export let batch;
export function use(g){batch=g;return g}
export function seal(g=batch){g.data=new Float32Array(g.data);return g}
// Each vertex stores position, texture coordinates and sRGB in one exact 24-bit float.
// u = -1 means untextured, -2 asphalt, -3 concrete, -4 shadowed ground.
export function tri(a,b,c,col){
 batch.data.push(...a,-1,0,col,...b,-1,0,col,...c,-1,0,col)
}
export function quad(a,b,c,d,col,t){
 let l=-1,r=-1,u=0,v=0;
 if(t){if(typeof t==='number')l=r=t;else [l,u,r,v]=t}
 batch.data.push(...a,l,u,col,...b,r,u,col,...c,r,v,col,...a,l,u,col,...c,r,v,col,...d,l,v,col)
}
export function floor(x,z,w,d,c,y=.015,t=-4){
 let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2;
 quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],c,t)
}
export function box(x,y,z,w,h,d,c,top,sides=1){
 let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h/2,o=y-h/2;
 let A=[l,t,f],B=[r,t,f],C=[r,t,b],D=[l,t,b],E=[l,o,f],F=[r,o,f],G=[r,o,b],H=[l,o,b];
 quad(D,C,G,H,tint(c,.79));quad(B,A,E,F,tint(c,1.04));quad(C,B,F,G,c);quad(A,D,H,E,tint(c,.68));quad(A,B,C,D,top??tint(c,1.16,9));if(sides)quad(E,F,G,H,tint(c,.53))
}
export function beam(a,b,r,c,s=5,r2=r){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
 dx/=len;dy/=len;dz/=len;
 let n=Math.hypot(dx,dz),xx=n?dz/n:1,xz=n?-dx/n:0,yx=dy*xz,yy=dz*xx-dx*xz,yz=-dy*xx,A,B;
 for(let i=0;i<=s;i++){
  let e=i*TAU/s,cs=cos(e),sn=sin(e),px=cs*xx+sn*yx,py=sn*yy,pz=cs*xz+sn*yz;
  let C=[a[0]+r*px,a[1]+r*py,a[2]+r*pz],D=[b[0]+r2*px,b[1]+r2*py,b[2]+r2*pz];
  if(i)quad(A,B,D,C,tint(c,.83+.22*px+.16*py-.11*pz));
  A=C; B=D
 }
}
export function disc(x,y,z,rx,rz,c,t=-1,N=14){
 for(let i=0;i<N;i++){
  let a=i*TAU/N,b=(i+1)*TAU/N;
  batch.data.push(x,y,z,t,0,c,x+rx*cos(a),y,z+rz*sin(a),t,0,c,x+rx*cos(b),y,z+rz*sin(b),t,0,c)
 }
}
export const cam={x:0,y:0,z:0,a:0,horizon:.36,lens:.9,w:0,h:0};
export function project(x,y,z){
 let dx=x-cam.x,dz=z-cam.z,cs=cos(cam.a),sn=sin(cam.a),d=dx*sn-dz*cs;
 return [cam.w*.5+(dx*cs+dz*sn)*cam.f/d,cam.h*cam.horizon-(y-cam.y)*cam.f/d,d]
}
let lightmap,lightTex,screen,gl,soft,atlasData,groundData,streetData,reflection,streetScene,buf,zbuf,image,W,H,f,mid,hor,cs,sn,fog=0xffc2a1;
const nightColors=new Map();
function afterDark(col){
 let n=nightColors.get(col);if(n!==undefined)return n;
 let r=col>>16,g=col>>8&255,b=col&255;
 if(r>235&&g<135)n=(r<<16)|((g*.75|0)<<8)|Math.min(254,b*1.25+31);
 else if((r>235&&g>203&&b<210)||(b>210&&g>200&&r<140))n=col;
 else n=((r*.37+6)|0)<<16|((g*.41+6)|0)<<8|Math.min(255,b*.65+21);
 nightColors.set(col,n);return n
}
const grain=new Uint8Array(512*512);
export function initRenderer(el){
 screen=el;
 const rng=rndg(1179);
 const tar=canvas(1024),ctx=tar.getContext('2d',{willReadFrequently:true});
 if(art.asphalt)ctx.drawImage(art.asphalt,0,0,1024,1024);
 else{ctx.fillStyle='#393939';ctx.fillRect(0,0,1024,1024)}
 let pixelsRoad=ctx.getImageData(0,0,1024,1024).data;
 streetData=new Uint8Array(1024*1024);
 for(let i=0;i<streetData.length;i++)streetData[i]=pixelsRoad[i*4];
 let prev=batch;
 streetScene=use(group());streetScene.r=1100;
 for(let i=-6;i<=0;i++)for(let j=-4;j<=4;j++)floor(i*100,j*100,100.04,100.04,0x393540,0,-2);
 seal();use(prev);
 for(let j=0;j<512;j++)for(let i=0;i<512;i++)grain[(j<<9)+i]=Math.floor((rng()-.5)*16+(rng()-.5)*7+128)
 gl=el.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
 if(gl){
  try{initGPU();if(gl.getError()!==gl.NO_ERROR)throw Error('Graphics memory limit');return true}catch(e){
   console.warn('Selecting the software renderer.',e);
   let replacement=el.cloneNode(false);el.replaceWith(replacement);el=screen=replacement;gl=null
  }
 }
 soft=el.getContext('2d',{alpha:true});atlasData=new Uint32Array(pen.getImageData(0,0,4096,ty+rh+1).data.buffer);
 let pixels=shadeCtx.getImageData(0,0,3072,3072).data;
 groundData=new Uint8Array(3072*3072);
 for(let i=0;i<groundData.length;i++)groundData[i]=pixels[i*4+3];
 return false
}
export function resize(w,h,ratio){
 cam.w=w;cam.h=h;W=screen.width=Math.round(w*ratio);H=screen.height=Math.round(h*ratio);
 if(gl){
  gl.viewport(0,0,W,H);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,reflection);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 }
 else{image=soft.createImageData(W,H);buf=new Uint32Array(image.data.buffer);zbuf=new Float32Array(W*H)}
}
let program,modelLoc,altLoc;
function initGPU(){
 program=gl.createProgram();
 function attach(type,src){
 let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)
 }
 attach(gl.VERTEX_SHADER,`
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 tc;
 layout(location=2) in float rgb;
 uniform vec4 view,model;
 uniform vec3 proj;
 uniform float altitude;
 out vec3 colour;out vec2 uv;out vec2 ground;out float depth;
 void main(){
 vec2 p=vec2(model.z*pos.x-model.w*pos.z,model.w*pos.x+model.z*pos.z)+model.xy;
 ground=p;
 vec2 delta=p-view.xy;
 float z=delta.x*view.w-delta.y*view.z;
 float x=delta.x*view.z+delta.y*view.w;
 gl_Position=vec4(x*proj.x,(pos.y+altitude)*proj.y+proj.z*z,z*1.00036-.24,z);
 uv=tc;depth=z;
 int c=int(rgb);colour=vec3(c>>16,(c>>8)&255,c&255)/255.;
 }`);
 attach(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 colour;in vec2 uv;in vec2 ground;in float depth;
 uniform sampler2D paint,occ,noiseMap,tar,environment,lights;
 uniform vec4 lens;uniform vec4 view;uniform float sunLit;
 uniform bool isRoad;
 uniform vec3 haze; uniform float night;
 out vec4 FragColor;
 void main(){
 vec3 c=colour;
 if(isRoad){
  vec2 eye=ground-view.xy;
  vec2 ray=eye/max(.1,length(eye));
  float contact=texture(occ,(ground+vec2(728.,512.))/1024.).a;
  vec2 roadUV=ground/8.;
  float gravel=texture(tar,roadUV).r;
  float rough=texture(tar,roadUV*.34+vec2(.14,.22)).r-.222;
  float irregular=texture(tar,vec2(roadUV.x*.21,roadUV.y*.5)).r-.222;
  float diff=(gravel-.22)*.61+rough*.33+irregular*.19;
  vec2 screen=gl_FragCoord.xy/lens.xy;
  float dy=1.-lens.z-screen.y;
  vec2 coord=vec2(screen.x+diff*.036,1.-lens.z+dy*.71+diff*.145);
  vec4 mirror=texture(environment,clamp(coord,vec2(0.),vec2(1.)));
  vec3 sky=mix(vec3(.94,.50,.35),vec3(.31,.32,.49),smoothstep(.035,.44,dy));
  if(night>.5)sky=vec3(.15,.17,.31);
  vec3 refl=mirror.rgb+sky*(1.-mirror.a);
  vec3 base=mix(vec3(.202,.19,.233),vec3(.068,.071,.12),night);
  float facing=dot(ray,vec2(.161,-.987));
  float fade=1.-smoothstep(.4,1.,contact)*.52;
  float trail=pow(max(0.,facing),330.)*sunLit*(1.-night);
  float gloss=clamp(.33+rough*.45+irregular*.44-dy*.15,.05,.58);
  c=mix(base,refl,gloss)+diff*vec3(.68,.67,.72)*mix(1.,.56,night);
  c*=mix(vec3(1.),vec3(.58,.63,.81),contact*.83);
  c+=vec3(1.,.52,.21)*trail*(.32+diff*1.35)*fade;
  c+=max(vec3(0.),refl-.6)*vec3(.25,.25,.29);
  vec2 litUV=(ground-view.xy)*.013671875+.5;
  vec3 lit=texture(lights,litUV).rgb*(1.-smoothstep(.415,.5,max(abs(litUV.x-.5),abs(litUV.y-.5))));
  c*=1.-.68*max(0.,lit.r-lit.g);
  c+=vec3(.34,.223,.107)*lit.g+vec3(.47,.025,.037)*lit.b;
  float track=min(abs(abs(ground.x-100.*round(ground.x/100.))-2.18),abs(abs(ground.y-100.*round(ground.y/100.))-2.18));
  c*=1.-.082*exp(-9.*pow(abs(track-.76),2.));
  c=mix(c,haze,.54*smoothstep(45.,270.,depth));
  FragColor=vec4(c,1.);return;
 }
 if(uv.x>0.)c*=texture(paint,uv*(1./4096.)).rgb;
 else if(uv.x< -1.5){
 float s=texture(occ,(ground+vec2(728.,512.))/1024.).a;
 if(uv.x> -3.5){
 float n=texture(noiseMap,ground*.091).r-.5;
 c+=n*clamp(1.4-depth*.023,0.,1.);
 }
 c=mix(c,c*vec3(.55,.63,.8)+vec3(.017,.017,.04),s);
 }
 if(night>.5){
  bool lit=(c.r>.92&&c.g<.53)||(c.r>.92&&c.g>.79&&c.b<.82)||(c.b>.82&&c.g>.79&&c.r<.55);
  if(!lit)c=c*vec3(.37,.41,.65)+vec3(.024,.024,.083);
  if(uv.x>0.&&c.b>.32&&c.g<.3)c+=vec3(.05,.05,.12);
 }
 if(night<.5){
  c*=vec3(1.,.89,.825);c+=vec3(.009,.008,.038);
 }
 float fog=smoothstep(2.,315.,depth)*.75+min(depth*.00124,.25);
 FragColor=vec4(mix(c,haze,fog),1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 modelLoc=gl.getUniformLocation(program,'model');altLoc=gl.getUniformLocation(program,'altitude');
 for(let [i,name,src] of [[0,'paint',atlas],[1,'occ',shadow],[2,'noiseMap',null]]){
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.uniform1i(gl.getUniformLocation(program,name),i);
 if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 else gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,grain);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,streetData);
 gl.uniform1i(gl.getUniformLocation(program,'tar'),3);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.activeTexture(gl.TEXTURE4);
 reflection=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,reflection);
 gl.uniform1i(gl.getUniformLocation(program,'environment'),4);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.activeTexture(gl.TEXTURE5);
 lightTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lightTex);
 gl.uniform1i(gl.getUniformLocation(program,'lights'),5);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 for(let i=0;i<3;i++)gl.enableVertexAttribArray(i)
}
export function begin(field){
 if(gl){
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,lightTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,field)
 }else lightmap=field.getContext('2d').getImageData(0,0,512,512).data;
 fog=cam.night?0x372550:0xff987a;cs=cos(cam.a);sn=sin(cam.a);cam.f=cam.lens*Math.min(cam.h,cam.w*1.18);f=cam.f*(W/cam.w);mid=W/2;hor=H*cam.horizon;
 if(!gl){buf.fill(0);zbuf.fill(0);return}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1i(gl.getUniformLocation(program,'isRoad'),0);
 gl.uniform4f(gl.getUniformLocation(program,'lens'),W,H,cam.horizon,cam.f);
 gl.uniform1f(gl.getUniformLocation(program,'sunLit'),cam.sunVisible?1:0);
 gl.uniform1f(gl.getUniformLocation(program,'night'),cam.night?1:0);
 gl.uniform4f(gl.getUniformLocation(program,'view'),cam.x,cam.z,cs,sn);
 gl.uniform3f(gl.getUniformLocation(program,'proj'),2*f/W,2*f/H,1-2*cam.horizon);
 gl.uniform3f(gl.getUniformLocation(program,'haze'),(fog>>16)/255,(fog>>8&255)/255,(fog&255)/255)
}
// Reflect the finished scene through the asphalt's local roughness field.
export function end(){
 if(gl){
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,reflection);
  gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);
  gl.uniform1i(gl.getUniformLocation(program,'isRoad'),1)
 }
 draw(streetScene,0,0,0,0);
 if(!gl)soft.putImageData(image,0,0)
}
export function draw(g,x=g.x,y=g.y,z=g.z,a=g.angle){
 if(!g.data.length)return;
 let dx=x-cam.x,dz=z-cam.z,depth=dx*sn-dz*cs,side=dx*cs+dz*sn;
 if(depth < -g.r || Math.abs(side)>depth*mid/f+g.r*(1+mid/f)||depth>360+g.r)return;
 if(gl){
 let data=g.data;
 if(!g.vbo){g.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)}
 else gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,24,20);
 gl.uniform4f(modelLoc,x,z,cos(a),sin(a));gl.uniform1f(altLoc,y-cam.y);
 gl.drawArrays(gl.TRIANGLES,0,data.length/6);return
 }
 let c=cos(a-cam.a),s=sin(a-cam.a),t=g.data,dy=y-cam.y;
 for(let i=0;i<t.length;i+=18){
  let d0=depth-s*t[i]-c*t[i+2],d1=depth-s*t[i+6]-c*t[i+8],d2=depth-s*t[i+12]-c*t[i+14];
  if(d0<.12&&d1<.12&&d2<.12)continue;
  let x0=side+c*t[i]-s*t[i+2],x1=side+c*t[i+6]-s*t[i+8],x2=side+c*t[i+12]-s*t[i+14],y0=t[i+1]+dy,y1=t[i+7]+dy,y2=t[i+13]+dy;
  if(d0<.12||d1<.12||d2<.12){clip([[x0,y0,d0,t[i+3],t[i+4]],[x1,y1,d1,t[i+9],t[i+10]],[x2,y2,d2,t[i+15],t[i+16]]],t[i+5]);continue}
  let w0=1/d0,w1=1/d1,w2=1/d2;
  let u0=mid+x0*f*w0,u1=mid+x1*f*w1,u2=mid+x2*f*w2;
  if((u0<0&&u1<0&&u2<0)||(u0>=W&&u1>=W&&u2>=W))continue;
  let v0=hor-y0*f*w0,v1=hor-y1*f*w1,v2=hor-y2*f*w2;
  if((v0<0&&v1<0&&v2<0)||(v0>=H&&v1>=H&&v2>=H))continue;
  raster(u0,v0,w0,u1,v1,w1,u2,v2,w2,t[i+3],t[i+4],t[i+9],t[i+10],t[i+15],t[i+16],t[i+5])
 }
}
function clip(arr,col){
 let out=[];
 for(let i=0;i<3;i++){
  let a=arr[i],b=arr[(i+1)%3];
  if(a[2]>=.12)out.push(a);
  if((a[2]>=.12)!=(b[2]>=.12)){let t=(.12-a[2])/(b[2]-a[2]);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t),.12,mix(a[3],b[3],t),mix(a[4],b[4],t)])}
 }
 for(let i=2;i<out.length;i++){
 let a=out[0],b=out[i-1],c=out[i],p=1/a[2],q=1/b[2],r=1/c[2];
 raster(mid+a[0]*f*p,hor-a[1]*f*p,p,mid+b[0]*f*q,hor-b[1]*f*q,q,mid+c[0]*f*r,hor-c[1]*f*r,r,a[3],a[4],b[3],b[4],c[3],c[4],col)
 }
}
function raster(x0,y0,w0,x1,y1,w1,x2,y2,w2,u0,v0,u1,v1,u2,v2,col){
 let dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0,det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<.38)return;
 let lo=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),hi=Math.min(H,Math.ceil(Math.max(y0,y1,y2)-.5));
 if(lo>=hi)return;
 let iw=1/det,dwx=((w1-w0)*dy2-(w2-w0)*dy1)*iw,dwy=((w2-w0)*dx1-(w1-w0)*dx2)*iw;
 let tx=u0>0,ground=u0< -1.5,rough=ground&&u0> -3.5,ux,uy,vx,vy;
 if(tx){
  u0*=w0;u1=u1*w1-u0;u2=u2*w2-u0;v0*=w0;v1=v1*w1-v0;v2=v2*w2-v0;
  ux=(u1*dy2-u2*dy1)*iw;uy=(u2*dx1-u1*dx2)*iw;vx=(v1*dy2-v2*dy1)*iw;vy=(v2*dx1-v1*dx2)*iw
 }
 if(cam.night&&!tx)col=afterDark(col);
 let r=col>>16,g=col>>8&255,b=col&255,dist=3/(w0+w1+w2),fogT=clamp((dist-2)/313,0,1),m=1-Math.min(1,fogT*fogT*(3-2*fogT)*.75+dist*.00124);
 let rf=(1-m)*(fog>>16),gf=(1-m)*(fog>>8&255),bf=(1-m)*(fog&255);
 if(!cam.night){g*=.89;b*=.825;rf+=2;gf+=2;bf+=9}
 r*=m;g*=m;b*=m;
 rf=Math.min(255-r,rf);gf=Math.min(255-g,gf);bf=Math.min(255-b,bf);
 let flat=0xff000000|((b+bf)<<16)|((g+gf)<<8)|(r+rf)|0;
 let l1=dx1/dy1,l2=dx2/dy2,l3=(x2-x1)/(y2-y1);
 let invF=1/f;
 for(let y=lo;y<hi;y++){
  let py=y+.5,ay=py-y0,ab=(py<y0)!=(py<y1),ac=(py<y0)!=(py<y2);
  let xa=ab?x0+ay*l1:x1+(py-y1)*l3,xb=ac?x0+ay*l2:x1+(py-y1)*l3;
  let from=Math.max(0,Math.ceil(Math.min(xa,xb)-.50001)),to=Math.min(W,Math.ceil(Math.max(xa,xb)-.49999));
  if(from>=to)continue;
  let ax=from+.5-x0,wp=w0+dwy*ay+dwx*ax;
  let i=y*W+from,limit=y*W+to;
  if(ground){
   let d=1/wp,px=(from+.5-mid)*d*invF,wx=cam.x+sn*d+cs*px,wz=cam.z-cs*d+sn*px,incx=cs*d*invF,incz=sn*d*invF;
   if(u0===-2){
    let dy=(y-hor)/H,mirrorY=hor-(y-hor)*.71;
    let a=Math.min(1,dy*2.9),dim=cam.night;
    const sr=dim?39:236-154*a,sg=dim?44:128-45*a,sb=dim?78:93+34*a;
    let glint=cam.sunVisible&&!dim,far=Math.min(1,Math.max(0,(d-45)/220))*.54;
    let signX=wx-cam.x,signZ=wz-cam.z;
    for(;i<limit;i++,wx+=incx,wz+=incz,signX+=incx,signZ+=incz){
     if(wp<zbuf[i])continue;
     zbuf[i]=wp;
     let sh=(groundData[(((wz+512)*3)|0)*3072+(((wx+728)*3)|0)]||0)/255;
     let noise=streetData[(((wz*128|0)&1023)<<10)+((wx*128|0)&1023)]-57;
     let roughness=streetData[(((wz*43.52|0)&1023)<<10)+((wx*43.52|0)&1023)]-57;
     let ripple=(noise*.46+roughness*.35)/(1+d*.024);
     let ref=buf[Math.max(0,Math.min(hor-1,mirrorY-ripple*H*.00067)|0)*W+Math.max(0,Math.min(W-1,(i%W+ripple*W*.00014)|0))];
     let wet=Math.min(.57,Math.max(.09,.33+roughness*.0022-dy*.15));
     let ray=glint&&signX*.161-signZ*.987>0?(signX*.987+signZ*.161)/d:10;
     let spec=ray<.35&&ray>-.35?(78+ripple*1.34)/(1+228*ray*ray):0;
     const base=(dim?18:51)*(1-wet)+ripple*(dim?.38:.76);
     let R=(base+wet*(ref?ref&255:sr)+spec)*(1-sh*.45),G=(base+wet*(ref?(ref>>8)&255:sg)+spec*.54)*(1-sh*.39),B=(base+9+wet*(ref?(ref>>16)&255:sb)+spec*.24)*(1-sh*.23);
     if(d<37&&Math.abs(signX)<36.5&&Math.abs(signZ)<36.5){
      let uv=((256+signZ*7|0)*512+(256+signX*7|0))*4;
      let strength=Math.min(1,(36.5-Math.max(Math.abs(signX),Math.abs(signZ)))*.16);
      let shade=1-.68*Math.max(0,lightmap[uv]-lightmap[uv+1])*strength/255;
      let lamp=lightmap[uv+1]*strength,tail=lightmap[uv+2]*strength;
      R=R*shade+lamp*.34+tail*.47;G=G*shade+lamp*.223+tail*.025;B=B*shade+lamp*.107+tail*.037
     }
     buf[i]=0xff000000|(Math.min(255,Math.max(0,B+(sb-B)*far))<<16)|(Math.min(255,Math.max(0,G+(sg-G)*far))<<8)|Math.min(255,Math.max(0,R+(sr-R)*far))
    }
    continue
   }
   let amt=rough?clamp(1.4-d*.023,0,1):0;
   for(;i<limit;i++,wx+=incx,wz+=incz){
    if(wp<zbuf[i])continue;zbuf[i]=wp;
    let sh=groundData[(((wz+512)*3)|0)*3072+(((wx+728)*3)|0)]||0;
    let n=amt?(grain[(((wz*46|0)&511)<<9)+((wx*46|0)&511)]-128)*amt:0;
    let R=r+n+rf+sh*(4-r*.45)/255,G=g+n+gf+sh*(4-g*.37)/255,B=b+n+bf+sh*(10-b*.2)/255;
    buf[i]=0xff000000|(Math.min(255,B)<<16)|(Math.min(255,G)<<8)|Math.min(255,R)
   }
  }else if(tx){
   let u=u0+ux*ax+uy*ay,v=v0+vx*ax+vy*ay;
   for(;i<limit;i++,wp+=dwx,u+=ux,v+=vx){
    if(wp<zbuf[i])continue;zbuf[i]=wp;
    let p=atlasData[((v/wp|0)<<12)+(u/wp|0)];
    let R=(p&255)*r/255+rf,G=(p>>8&255)*g/255+gf,B=(p>>16&255)*b/255+bf;
    if(cam.night&&!(R>227||(G>196&&B>205))){R=R*.39+8;G=G*.42+8;B=B*.68+27}
    buf[i]=0xff000000|(B<<16)|(G<<8)|R
   }
  }else for(;i<limit;i++,wp+=dwx)if(wp>=zbuf[i]){zbuf[i]=wp;buf[i]=flat}
 }
}
