// Use the portfolio's own Three.js exports. Do not install a second WebGL renderer.
import {
  aH as Group, g as Mesh, k as Basic, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader, j as Box, V as Vector3
} from './Background-DpyJh-o1.js';

const p = Math.PI;
const smooth = (lo,hi,v) => {
  const x = Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
  return x*x*(3-2*x);
};

function geometry(pos,uv,faces) {
  const geo = new Geometry();
  geo.setAttribute('position', new Attribute(new Float32Array(pos),3));
  geo.setAttribute('uv', new Attribute(new Float32Array(uv),2));
  geo.setIndex(faces);
  return geo;
}
function quad(w,h) {
  const a=w/2, b=h/2;
  return geometry([-a,-b,0, a,-b,0, a,b,0, -a,b,0], [0,0,1,0,1,1,0,1],[0,1,2,0,2,3]);
}
function surface(w,h,paint) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  paint(c.getContext('2d'));
  const map=new CanvasTexture(c);
  map.colorSpace='srgb';
  map.anisotropy=4;
  return map;
}

function frame(w,h,r) {
  const points=[];
  for (let corner=0;corner<4;corner++) {
    const x0 = (corner===0 || corner===3 ? 1:-1)*(w/2-r);
    const y0 = (corner<2 ? 1:-1)*(h/2-r);
    for (let i=0;i<=16;i++){
      const a=(corner+i/16)*p/2;
      points.push([x0+Math.cos(a)*r,y0+Math.sin(a)*r]);
    }
  }
  return points;
}
function bezel(w,h,r,z) {
  const pos=[0,0,z], uv=[.5,.5], indices=[];
  const path=frame(w,h,r);
  path.forEach(([x,y],i)=>{
    pos.push(x,y,z); uv.push(x/w+.5,y/h+.5);
    indices.push(0,i+1,(i+1)%path.length+1);
  });
  return geometry(pos,uv,indices);
}

// Cherry satin cyclorama. Broad highlights follow the camera, leaving the
// lower-left reading area in the folds of the fabric.
function backdrop() {
  return new Shader({
    depthTest:false,depthWrite:false,
    uniforms:{ratio:{value:1},time:{value:0},travel:{value:0},motion:{value:0}},
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform float ratio,time,travel,motion;
      void main(){
        float wide=smoothstep(.6,1.4,ratio);
        vec2 q=(v-vec2(.5+.205*wide,.61))*vec2(ratio,1.);
        q.x+=motion*.4;
        float x=q.x-.48*q.y+.075*sin(q.y*4.+q.x*2.+.33*time)+.1*travel;
        float f=.52+.24*sin(13.*x)+.15*sin(21.*x+.2)+.08*sin(47.*x);
        float light=exp(-2.7*dot(q,q));
        float shade=mix(.35,1.,smoothstep(.06,.72,v.y));
        vec3 color=vec3(.035,.002,.009)+shade*(
          vec3(.23,.003,.017)*f*f +light*(vec3(.47,.015,.042)+vec3(.59,.175,.089)*f*f));
        float rim=exp(-abs(x+.42)*10.);
        color+=vec3(.76,.19,.086)*rim*shade*light;
        color*=1.-.50*smoothstep(.29,.71,length(v-.5));
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        gl_FragColor=vec4(color*(.948+.104*grain),1.);
      }`
  });
}

// Studio highlights in view space, independent of other chapters' lights.
function satin(base,metal=.3) {
  return new Shader({
    side:2,
    uniforms:{dye:{value:new Vector3(...base)},metal:{value:metal}},
    vertexShader:`
      varying vec3 n; varying vec3 eye;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal; eye=-pos.xyz;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 n; varying vec3 eye;
      uniform vec3 dye;
      uniform float metal;
      void main(){
        vec3 view=normalize(eye);
        vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
        vec3 r=reflect(-view,N);
        float key=max(0.,dot(N,normalize(vec3(-.5,.9,.58))));
        float fres=pow(1.-max(0.,dot(N,view)),3.);
        float stripe=exp(-10.*abs(r.x+.26*r.y+.22))+.68*exp(-15.*abs(r.y-.45));
        vec3 spec=mix(vec3(1.),dye,metal*.8);
        vec3 light=dye*(.27+.75*key)+spec*(fres*.41+stripe*(.16+metal));
        gl_FragColor=vec4(light,1.);
      }`
  });
}

// Project the box edges onto a rounded profile. Retain analytic normals so
// metallic reflections roll smoothly across the seam and the corners.
function rounded(w,h,d,r) {
  const geo=new Box(w,h,d,7,7,7);
  const {position:v,normal:n}=geo.attributes;
  const a=new Vector3(),b=new Vector3(),delta=new Vector3();
  for(let i=0;i<v.count;i++){
    a.fromBufferAttribute(v,i);
    for(const [axis,span] of [['x',w],['y',h],['z',d]]) {
      const sign=Math.sign(a[axis]);
      b[axis]=sign*(span/2-r);
      a[axis]=b[axis]+sign*r*Math.max(0,(Math.round(Math.abs(a[axis])*14/span)-1)/6);
    }
    delta.subVectors(a,b).normalize();
    a.copy(b).addScaledVector(delta,r);
    v.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,delta.x,delta.y,delta.z);
  }
  return geo;
}

function strip(steps,path){
  const pos=[],uv=[],faces=[];
  for(let i=0;i<=steps;i++){
    for(const k of [-1,1]){
      pos.push(...path(i/steps,k));uv.push(i/steps,(k+1)/2);
    }
    const a=i*2;
    if(i)faces.push(a-2,a,a-1,a-1,a,a+1);
  }
  const geo=geometry(pos,uv,faces);
  geo.computeVertexNormals();
  return geo;
}

function webbing(){
  return surface(4096,116,c=>{
    c.fillStyle='#fc1e38';c.fillRect(0,0,4096,116);
    c.fillStyle='#fff4e6';
    c.font='italic 900 78px Helvetica Neue,Arial,sans-serif';
    c.textBaseline='middle';
    for(let n=0;n<8;n++){
      c.fillText(n%2?'11.11   ×   12.12':'KUAISHOU',n*512+13,63,430);
      c.fillStyle='#ffea1c';c.beginPath();c.arc(n*512+480,58,12,0,p*2);c.fill();
      c.fillStyle='#fff4e6';
    }
    c.fillStyle='rgba(50,0,12,.13)';
    for(let x=0;x<4096;x+=4)c.fillRect(x,0,1,116);
    for(let y=0;y<116;y+=4)c.fillRect(0,y,4096,1);
    c.fillStyle='rgba(255,206,177,.72)';c.fillRect(0,2,4096,2);c.fillRect(0,112,4096,2);
    const g=c.createLinearGradient(0,0,4096,0);
    for(let i=0;i<=28;i++)g.addColorStop(i/28,'rgba(45,0,12,'+(.28+.26*Math.sin(1.25*i))+')');
    c.fillStyle=g;c.fillRect(0,0,4096,116);
  });
}

function minted(){
  return surface(512,512,c=>{
    const g=c.createLinearGradient(0,0,480,410);
    ['#fb9135','#ffe68a','#ffbd28','#ffffad','#f39c16'].forEach((s,i)=>g.addColorStop(i/4,s));
    c.fillStyle=g;c.fillRect(0,0,512,512);
    for(let k=0;k<2;k++){
      c.strokeStyle=k?'#fff4bc':'#d67806';c.lineWidth=7;
      c.beginPath();c.arc(256,252+7*k,221,0,p*2);c.stroke();
    }
    c.textAlign='center';c.textBaseline='middle';c.font='900 342px Arial,sans-serif';
    c.fillStyle='#ab4600';c.fillText('%',256,289);
    c.fillStyle='#ff8f00';c.fillText('%',256,282);
    c.fillStyle='#fff7bb';c.fillText('%',256,273);
  });
}

export function buildStage() {
  const root=new Group(),rig=new Group(),badge=new Group(),parcel=new Group(),coin=new Group();
  root.add(rig);rig.add(badge,parcel,coin);
  const resources=new Set();
  let disposed=false;
  function item(parent,geo,mat,x=0,y=0,z=0){
    const mesh=new Mesh(geo,mat);
    mesh.position.set(x,y,z);parent.add(mesh);
    resources.add(geo);resources.add(mat);if(mat.map)resources.add(mat.map);
    return mesh;
  }
  const flat=color=>new Basic({color,side:2});
  const mapped=map=>new Basic({map,side:2});
  const bg=backdrop(), plane=item(root,quad(2,2),bg);
  plane.frustumCulled=false;plane.renderOrder=-10;
  const gold=satin([1,.49,.035],.88),silver=satin([.85,.81,.74],.93);
  const red=satin([.89,.009,.015],.055);

  // Clear-edge event pass. Print cropped from the user's winter campaign,
  // p. 2, at source resolution. Keep the complete date and search lockup.
  const perimeter=frame(.414,.618,.038);
  const holder=strip(perimeter.length,(u,k)=>{
    const [x,y]=perimeter[Math.round(perimeter.length*u)%perimeter.length];
    return [x,y,.0115*k];
  });
  item(badge,holder,silver);
  item(badge,bezel(.414,.618,.038,-.0115),flat(0xf3bab8));
  item(badge,bezel(.414,.618,.038,.0115),flat(0xc8a5a6));
  item(badge,bezel(.409,.613,.036,.0118),flat(0xfff9f4));
  const ink=flat(0xffb6d8);
  item(badge,bezel(.396,.602,.030,.0124),ink);
  const img=new Image();
  img.onload=()=>{
    if(disposed)return;
    const map=new CanvasTexture(img);map.colorSpace='srgb';map.anisotropy=4;
    resources.add(map);ink.map=map;ink.color.set(0xffffff);ink.needsUpdate=true;
  };
  img.src='/11/assets/portfolio/ks-winter.jpg';
  // Folded metal clamp with a dark inset and two rivets.
  item(badge,rounded(.096,.044,.036,.006),silver,0,.31,0);
  item(badge,rounded(.079,.014,.004,.001),flat(0x45151f),0,.313,.0185);
  for(const sign of [-1,1])item(badge,bezel(.008,.008,.004,.021),flat(0xffefe3),.032*sign,.313);
  // A continuous woven lanyard leaves the clamp and curves behind the print.
  const belt=strip(320,(u,k)=>{
    const a=u*2*p;
    const twist=Math.sin(a*1.5)*.95;
    const x=.498*Math.sin(a),y=.078+.234*Math.cos(a)+.11*Math.sin(2*a);
    return [x-.018*k*Math.cos(a),y+.036*k*Math.cos(twist),-.3*(1-Math.cos(a))-.11*Math.sin(a)**2+.036*k*Math.sin(twist)];
  });
  const outer=mapped(webbing()),inner=flat(0xb51124);
  outer.side=0;inner.side=1;
  item(badge,belt,outer);
  item(badge,belt,inner);
  // Satin-wrapped gift, separate lid and crossed bands, plus two bow loops.
  item(parcel,rounded(.196,.156,.182,.009),red);
  item(parcel,rounded(.198,.008,.185,.003),flat(0x7e0612),0,.042);
  item(parcel,rounded(.208,.054,.194,.007),red,0,.07);
  item(parcel,rounded(.034,.16,.185,.003),gold);
  item(parcel,rounded(.199,.16,.034,.003),gold);
  item(parcel,rounded(.035,.056,.197,.003),gold,0,.07);
  item(parcel,rounded(.211,.055,.035,.003),gold,0,.07);
  for(const s of [-1,1]){
    const bow=strip(80,(u,k)=>{
      const a=u*2*p;
      return [s*.039*(1-Math.cos(a)),.112+.021*(1-Math.cos(a))+.023*Math.sin(a),.016*k+.008*s*Math.sin(a)];
    });
    item(parcel,bow,gold);
  }
  item(parcel,rounded(.036,.034,.049,.009),gold,0,.117,0);
  // Embossed gold discount coin.
  const disk=strip(96,(u,k)=>[.082*Math.cos(2*p*u),.082*Math.sin(2*p*u),.011*k]);
  item(coin,disk,gold);
  const coinFace=bezel(.164,.164,.082,.011);
  coinFace.computeVertexNormals();
  item(coin,coinFace,mapped(minted()));
  item(coin,coinFace,gold).rotation.y=p;
  // Candy and gold fragments sit at different depths within the stage volume.
  const flecks=[];
  let seed=212;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const foil=[0xff3d47,0xffddcf,0xffc13e,0xff98b4].map(flat);
  const chip=quad(.007,.022);
  for(let i=0;i<40;i++){
    const angle=rand()*2*p, distance=.46+rand()*.57;
    const m=item(rig,chip,foil[i%4],Math.cos(angle)*distance,Math.sin(angle)*distance*.69,rand()*.86-.49);
    m.scale.setScalar(.44+rand()*.87);
    flecks.push({m,angle,rate:rand()*.5+.2,base:m.position.y});
  }
  const forward=new Vector3();
  function update(t,time,size,camera) {
    const ratio=size.width/size.height;
    const wide=smooth(.91,1.40,ratio);
    const show=smooth(.20,1.03,t);
    const read=smooth(1.12,2.28,t);
    const dolly=smooth(.05,1.85,t);
    const compact=(1-smooth(495,785,size.height))*(1-smooth(.9,1.25,ratio));
    const scale=Math.min(1,ratio*.85+.135,.73+.27*smooth(1.02,1.52,ratio),1-.608*compact);
    const pointer=camera.position.x-.058+.054*smooth(0,4.4,t);
    const u=bg.uniforms;
    u.ratio.value=ratio;u.travel.value=dolly;u.time.value=time;u.motion.value=pointer;
    // Keep framing legible on portrait screens while retaining the native
    // camera projection, small pointer orbit and the depth between props.
    const distance=camera.position.z;
    const height=2*Math.tan(camera.fov*p/360)*distance;
    forward.set(0,0,-distance).applyQuaternion(camera.quaternion).add(camera.position);
    rig.position.copy(forward);
    rig.position.x+=height*(ratio*(.046+.171*smooth(.90,1.25,ratio))+.12*read)-pointer*.62;
    rig.position.y+=height*(.146-.11*wide+.016*read+.065*compact);
    rig.scale.setScalar(height*scale*(1.035-.19*dolly-.17*read));
    const tilt=.024*Math.sin(time*.81);
    const release=smooth(.32,1.09,t);
    badge.position.set(.012+.18*(1-show),-.019+.013*Math.sin(time*.93)+read*.068,-.024);
    badge.rotation.set(-.104+tilt,-.19+1.03*(1-show)+.45*read,-.152+tilt+.43*(1-show));
    parcel.position.set(-.235-.24*(1-release)+read*.11,-.196-.126*(1-release)+.015*Math.sin(.87*time+.74),.145);
    parcel.rotation.set(.25+tilt,.55-.8*(1-release)+.09*Math.sin(time*.60),.19+tilt-.27*read);
    coin.position.set(.264+.24*(1-show),.073+.07*read+.023*Math.sin(.92*time+1.4),.108);
    coin.rotation.set(-.20+tilt,-.5+.24*Math.sin(time*.81)+.94*(1-show),-.22+tilt);
    for(const {m,angle,rate,base} of flecks) {
      m.position.y=base+Math.sin(time*rate+angle)*.044+.22*(1-show)-.05*read;
      m.rotation.set(angle+time*rate,angle*.5+.76*time*rate,angle+show*.91);
    }
  }
  return {root,update,dispose(){disposed=true;img.onload=null;resources.forEach(r=>r.dispose());resources.clear();}};
}
