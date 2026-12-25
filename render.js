const gl = document.querySelector('#world').getContext('webgl2',{alpha:true,antialias:true});
const program=gl.createProgram();
function shader(type,body){
  const s=gl.createShader(type);
  gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+body);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec3 origin;
layout(location=4) in vec2 timing;
uniform float reveal;
uniform vec2 wind; // air displacement and gust speed
uniform vec4 parcel; // screen anchor, depth and roll for sleigh deliveries
uniform vec4 camera; // distance, pitch, vertical shift, focal length
uniform vec4 frame; // aspect, height, seconds, palette
uniform vec4 model; // yaw, scale, elevation, particle type
out vec3 N,C,V,P;
out float opacity;
void main(){
 float t=frame.z;
 float a=model.x;
 mat3 rot=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
 vec3 local=position;
 float growth=1.;
 if(timing.y>0.){
   growth=smoothstep(timing.x,timing.x+timing.y,reveal);
   local=mix(origin,position,growth);
 }
 vec3 p=rot*local*model.y+vec3(0,model.z,0);
 // Bend branches and bulbs together, keeping the trunk rooted.
 if(timing.y>0.) p.x+=p.y*p.y*.006*wind.y;
 if(parcel.z>0.){
   float cs=cos(parcel.w), sn=sin(parcel.w);
   mat3 roll=mat3(cs,sn,0.,-sn,cs,0.,0.,0.,1.);
   p=roll*p;
   rot=roll*rot;
 }
 P=p; N=rot*normal; C=color; opacity=1.;
 float size=normal.x*model.y;
 if(model.w==1.){ // falling snow
   p.y=mod(p.y-t*(.36+normal.y*.47),13.)-4.;
   p.x+=wind.x*(.65+.65*normal.y)+.34*sin(t*1.4+position.y);
   p.y+=.11*sin(position.x+t*1.7+wind.x);
   opacity=.32+.55*normal.y;
 }
 if(model.w==2.){
   float phase=position.y*27.+position.x*12.;
   C=vec3(1.,.63,.18);
   if(frame.w==1.) C=vec3(.39,.83,1.);
   if(frame.w==2.) C=.54+.46*cos(phase+vec3(0,2,4));
   opacity=growth*(.75+.25*sin(phase+3.*t));
   // Brief sparks trace growing branches. Bulbs remain lit.
   if(normal.y>0.) opacity=4.*growth*(1.-growth);
   size*=1.+2.*(1.-growth);
 }
 if(model.w==3.){
   float h=fract(position.y+t*.19);
   p=vec3(sin(position.x+t*.6)*position.z,h*3.,cos(position.x+t*.6)*position.z);
   p.x+=wind.y*h*.46;
   opacity=sin(h*3.14159)*model.y;
 }
 if(model.w==4.){ // Scatter gold sparks as the parcel reaches the treeline.
   float age=model.z;
   vec2 ray=vec2(cos(position.x),sin(position.x));
   p=vec3(ray*age*position.y*1.3,0.);
   p.y-=age*age*.42;
   p.x+=wind.y*age*.2;
   opacity=sin(age*3.14159);
 }
 float s=sin(camera.y), c=cos(camera.y);
 float distanceToCenter=parcel.z>0.?parcel.z:camera.x;
 vec2 anchor=parcel.z>0.?parcel.xy:vec2(0,camera.z);
 float d=distanceToCenter-p.z*c-p.y*s;
 V=vec3(0,s,c)*distanceToCenter-p;
 gl_Position=vec4(camera.w*2.*vec2(p.x/frame.x,p.y*c-p.z*s)+anchor*d,d*1.004-.2,d);
 gl_PointSize=clamp(size*camera.w*frame.y/d,1.,240.);
}`);
shader(gl.FRAGMENT_SHADER,`
in vec3 N,C,V,P;
in float opacity;
uniform vec4 model;
out vec4 result;
void main(){
 if(model.w>0.){
   float r=length(gl_PointCoord-.5)*2.;
   if(r>1.)discard;
   if(model.w==1.) result=vec4(C,opacity*(1.-smoothstep(.24,1.,r)));
   else {
     float core=1.-smoothstep(.07,.21,r);
     result=vec4(mix(C,vec3(1.,1.,.86),core),opacity*(core+.65*pow(1.-r,3.)));
   }
   return;
 }
 vec3 v=normalize(V), n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 key=normalize(vec3(-.45,.79,.66));
 float diffuse=max(0.,dot(n,key));
 float rim=pow(1.-abs(dot(n,v)),3.);
 float shine=pow(max(0.,dot(n,normalize(key+v))),26.);
 vec3 lit=C*(vec3(.48,.56,.71)+vec3(.72,.63,.49)*diffuse)
     +vec3(.24,.35,.52)*rim+vec3(1.,.86,.56)*shine*(.07+.44*C.r);
 // Warm reflected light from the snow and softer shade near the ground.
 vec3 source=vec3(.75,.35,1.9)-P;
 float warmth=max(dot(n,normalize(source)),0.)/(1.+dot(source,source));
 lit*=.67+.33*smoothstep(-.2,1.35,P.y);
 lit+=vec3(1.,.54,.12)*(.26+C)*warmth;
 result=vec4(lit,1.);
}`);
gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const uniform=(name,...values)=>gl.uniform4f(gl.getUniformLocation(program,name),...values);
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.BLEND);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
function buffer(data,indices,growth){
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);
  }
  if(growth?.length){
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(growth),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3,3,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4,2,gl.FLOAT,false,20,12);
  }
  if(indices){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW);
  }
  const count=indices?indices.length:data.length/9;
  return (yaw,scale,y,kind=0)=>{
    uniform('model',yaw,scale,y,kind);
    gl.bindVertexArray(vao);
    gl.depthMask(!kind);
    gl.blendFunc(gl.SRC_ALPHA,kind>1?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
    if(indices) gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
    else gl.drawArrays(gl.POINTS,0,count);
    gl.depthMask(true);
  }
}
function geometry(build){
  const vertices=[],indices=[],lights=[];
  const growth=[],lightGrowth=[];
  let step;
  function face(points,color){
    const [a,b,c]=points;
    const n=unit(cross(sub(b,a),sub(c,a)));
    const value=parseInt(color.slice(1),16);
    const i=vertices.length/9;
    for(const p of points){
      vertices.push(...p,...n,(value>>16)/255,((value>>8)&255)/255,(value&255)/255);
      if(step) growth.push(...step);
    }
    indices.push(i,i+1,i+2);
    if(points.length===4) indices.push(i,i+2,i+3);
  }
  build({
    tri:(a,b,c,col)=>face([a,b,c],col),
    grow(origin,start,duration){step=[...origin,start,duration]},
    light(x,y,z,r,spark=false){
      lights.push(x,y,z,r*11,Number(spark),0,1,1,1);
      if(step) lightGrowth.push(...step);
    },
    box(x,y,z,w,h,d,col){
      const p=Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
      for(const f of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]]) face(f.map(i=>p[i]),col);
    },
    sphere(x,y,z,r,col){
      function point(i,j){
        const a=i*Math.PI/5,b=j*Math.PI/5;
        return [x+r*Math.sin(a)*Math.cos(b),y+r*Math.cos(a),z+r*Math.sin(a)*Math.sin(b)];
      }
      for(let i=0;i<5;i++)for(let j=0;j<10;j++){
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
        face(i===0?[a,b,c]:i===4?[a,b,d]:[a,b,c,d],col);
      }
    },
    tube(a,b,r,col){
      const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);
      const at=(p,i)=>p.map((x,k)=>x+r*(u[k]*Math.cos(i*Math.PI/4)+v[k]*Math.sin(i*Math.PI/4)));
      for(let i=0;i<8;i++)face([at(a,i),at(b,i),at(b,i+1),at(a,i+1)],col);
    }
  });
  const solid=buffer(vertices,indices,growth),glow=buffer(lights,null,lightGrowth);
  return (yaw,scale,y)=>{solid(yaw,scale,y);glow(yaw,scale,y,2)};
}
const flakes=[],sparks=[];
for(let i=0;i<2600;i++) flakes.push(Math.random()*40-20,Math.random()*13,Math.random()*22-14,.016+Math.random()*.042,Math.random(),0,.84,.93,1);
for(let i=0;i<95;i++) sparks.push(Math.random()*6.28,Math.random(),1.1+Math.random()*1.1,.08+Math.random()*.19,0,0,1,.67,.22);
const snow=buffer(flakes),magic=buffer(sparks);

