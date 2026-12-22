// Use the portfolio's own Three.js exports. Do not install a second WebGL renderer.
import {
  aH as Group, g as Mesh, k as Basic, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader, j as Box, V as Vector3
} from './Background-DpyJh-o1.js';
import { paintPass } from './pass.js';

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

// Swept polished metal housing, including two fine chamfers.
function rim() {
  const v=[],u=[],faces=[];
  const profiles=[[-.027,.003],[-.025,.0008],[-.022,0],[.022,0],[.024,.0006],[.026,.0025]];
  profiles.forEach(([z,inset],row)=>{
    const pts=frame(.283-inset*2,.63-inset*2,.044-inset);
    const n=pts.length;
    pts.forEach(([x,y],i)=>{
      v.push(x,y,z); u.push(i/n,row/5);
      if (row) {
        const a=i+row*n, b=(i+1)%n+row*n;
        faces.push(a-n,b-n,b, a-n,b,a);
      }
    });
  });
  return geometry(v,u,faces);
}

function band() {
  // Ribbon follows an inclined ellipse in 3D, with a half twist near the clasp.
  const pos=[],uv=[],idx=[];
  for(let i=0;i<=256;i++){
    const a=i/256*p*2;
    for(const k of [-1,1]){
      const twist=.25*Math.cos(a*2.0)+.24*Math.sin(a*3);
      const f=Math.cos(a),s=Math.sin(a);
      pos.push((.522+k*.035*twist)*f,.04*Math.sin(2*a)+k*.036,(.356+k*.035*twist)*s);
      // Only print onto the outer face. Keep the reverse dark red.
      uv.push(1-i/256, (k+1)*.5);
    }
    if (i) idx.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1);
  }
  return geometry(pos,uv,idx);
}

function makeBandTexture() {
  return surface(4096,112,c=>{
    c.fillStyle='#ff3f4e';c.fillRect(0,0,4096,112);
    c.fillStyle='#fff4df';
    c.textBaseline='middle';
    c.font='italic 900 68px Helvetica Neue,Arial,sans-serif';
    for(let n=0;n<8;n++){
      const x=n*512;
      c.fillText(n%2===0?'FENWANDAO':'LIVE  PASS',x+12,60,416);
      c.save();c.translate(x+466,56);
      c.beginPath();c.moveTo(0,-31);
      for(let k=0;k<4;k++) {c.quadraticCurveTo(1,-3,30,0); c.rotate(p/2);}
      c.fill();c.restore();
    }
    c.fillStyle='rgba(0,0,0,.14)';
    for(let x=0;x<4096;x+=4)c.fillRect(x,0,1,112);
    for(let y=0;y<112;y+=4)c.fillRect(0,y,4096,1);
    const g=c.createLinearGradient(0,0,4096,0);
    for(let i=0;i<=16;i++) g.addColorStop(i/16,'rgba(36,0,4,'+(.24+.22*Math.sin(i*1.2))+')');
    c.fillStyle=g;c.fillRect(0,0,4096,112);
    c.fillStyle='rgba(255,240,228,.6)';c.fillRect(0,0,4096,3);c.fillRect(0,108,4096,2);
  });
}

function page(n) {
  const img=new Image();
  img.src='/11/assets/portfolio/details/fenwandao-ux/page-'+n+'.webp';
  return img.decode().then(()=>img);
}

// Greyscale crowd and beam come directly from the user's page 1.
// The image is projected as a distant stage, behind the three solid props.
function backdrop() {
  return new Shader({
    depthWrite:false, depthTest:false,
    uniforms:{ photo:{value:null}, live:{value:0}, time:{value:0}, ratio:{value:1.7}, travel:{value:0}, motion:{value:0} },
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.9999,1.);}',
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D photo;
    uniform float live, time, ratio, travel, motion;
    void main(){
      vec2 q=v-.5;
      float wide=smoothstep(.68,1.4,ratio);
      float zoom=.89-.07*travel;
      vec2 tex=q*vec2(min(1.,ratio/1.4),min(1.,1.4/ratio))*zoom+.5;
      tex.x+=.048*wide+motion*.03;
      tex.y+=.17*wide-.035*travel;
      float light=texture2D(photo,clamp(tex,.002,.998)).r*live;
      float beam=exp(-pow(abs((v.x-.18-.49*v.y+.022*sin(.42*time))*ratio),2.)*9.);
      float glow=exp(-3.3*length(vec2((v.x-.8)*ratio,(v.y-.47)*1.12)));
      float mask=smoothstep(.13,.62,v.y+.09*v.x);
      vec3 tint=mix(vec3(.90,.86,.80),vec3(.95,.05,.07),smoothstep(.35,.92,v.x));
      vec3 col=vec3(.006,.004,.008)+light*(.08+.42*mask)*tint;
      col+=beam*mask*vec3(.063,.048,.046);
      col+=vec3(.80,.017,.027)*glow*(.33+.8*light);
      col+=vec3(.05,.001,.003)*smoothstep(.5,.95,v.x)*v.y;
      col*=1.-.49*(1.-smoothstep(.09,.64,v.y));
      col*=1.-.64*smoothstep(.28,.73,length(q*vec2(.95,1.1)));
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
      gl_FragColor=vec4(max(col*(.934+.132*grain),vec3(0.)),1.);
    }`
  });
}

export function buildStage() {
  const root=new Group(), rig=new Group(), phone=new Group(), ticket=new Group(), strap=new Group();
  root.add(rig);rig.add(phone,ticket,strap);
  const resources = new Set();
  let disposed = false;
  function item(parent,geo,mat,x=0,y=0,z=0) {
    const mesh=new Mesh(geo,mat);
    mesh.position.set(x,y,z);parent.add(mesh);
    resources.add(geo);resources.add(mat);
    if(mat.map)resources.add(mat.map);
    return mesh;
  }
  const flat = color=>new Basic({color,side:2});
  const colorMap = map=>new Basic({map,side:2,alphaTest:.45});
  const bg=backdrop(), plane=item(root,quad(2,2),bg);
  plane.frustumCulled=false;
  plane.renderOrder=-10;

  const titanium=surface(1024,32,c=>{
    const g=c.createLinearGradient(0,0,1024,0);
    ['#555253','#e9d9ce','#827d7d','#f8f8f5','#aaa29e','#393237','#e2d9c9','#827b7d','#b9ada7','#585657','#d0c6bc','#555253'].forEach((a,i)=>g.addColorStop(i/11,a));
    c.fillStyle=g;c.fillRect(0,0,1024,32);c.fillStyle='#fff4e4';c.fillRect(0,0,1024,4);
  });
  item(phone,rim(),colorMap(titanium));
  item(phone,bezel(.28,.627,.042,-.027),flat(0x413f41));
  item(phone,bezel(.278,.625,.042,.0265),flat(0x0d0d0f));
  const lcd = flat(0x161415);
  item(phone,bezel(.263,.608,.035,.0275),lcd);
  item(phone,bezel(.076,.021,.0105,.028),flat(0x09080a),0,.287);
  item(phone,bezel(.011,.011,.0055,.029),flat(0x222235),.026,.287);
  for(const y of [.092,.02,.186])item(phone,new Box(.005,y>.15?.033:.057,.013),flat(0xa59a96),-.142,y,0);
  item(phone,new Box(.005,.085,.013),flat(0xb9afa1),.142,.068,0);

  const beltGeo=band();
  const webbing = colorMap(makeBandTexture());
  webbing.side=0;
  const lining = colorMap(surface(1024,32,c=>{
    const g=c.createLinearGradient(0,0,1024,0);
    ['#fe5960','#791021','#400812','#9f091b','#f43a51','#871627','#fe5960']
      .forEach((a,i)=>g.addColorStop(i/6,a));
    c.fillStyle=g;c.fillRect(0,0,1024,32);
    c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,0,1024,1);c.fillRect(0,31,1024,1);
  }));
  lining.side=1;
  item(strap,beltGeo,webbing);
  item(strap,beltGeo,lining);
  // A second, recessed edge gives the pass a slight paper thickness.
  const passMaterial = flat(0xff474c);
  passMaterial.alphaTest=.46;
  const face=quad(.61,.61*540/1440);
  item(ticket,face,passMaterial);
  const edge=flat(0x8a6461);edge.alphaTest=.46;
  item(ticket,face,edge,0,-.002,-.002);
  ticket.visible=false;
  page('01').then(img=>{
    if(disposed)return;
    const photo=surface(424,296,c=>c.drawImage(img,389,1545,424,296,0,0,424,296));
    bg.uniforms.photo.value=photo;
    bg.uniforms.live.value=1;
    resources.add(photo);
    const ink=surface(1440,540,c=>paintPass(c,img));
    resources.add(ink);
    for(const mat of [passMaterial,edge]){mat.map=ink;mat.needsUpdate=true;}
    passMaterial.color.set(0xffffff);
    ticket.visible=true;
  }).catch(err=>console.warn('Fenwandao print unavailable',err));
  // Render the actual home screen from Figma, with the old board as an offline fallback.
  const home = new Image();
  home.src='/11/assets/portfolio/fw-home.webp';
  home.decode().then(()=>home).catch(()=>page('12')).then(img=>{
    if(disposed)return;
    const screen=img===home
      ?surface(home.naturalWidth,home.naturalHeight,c=>c.drawImage(home,0,0))
      :surface(500,1186,c=>c.drawImage(img,120,837,248,594,0,0,500,1186));
    lcd.map=screen;resources.add(screen);
    lcd.color.set(0xffffff);lcd.needsUpdate=true;
  }).catch(err=>console.warn('Fenwandao display unavailable',err));

  // Red and silver fragments sit at different depths within the stage volume.
  const flecks=[];
  let seed=212;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const foil=[0xff3d47,0xffddcf,0xb5aaa8,0x772028].map(flat);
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
    phone.position.set(.028+(1-show)*.25, .012+Math.sin(time*.83)*.012+read*.10, -.028);
    phone.rotation.set(-.105+tilt, -.39+(1-show)*1.49+read*.52, -.182+tilt+(1-show)*.4);
    const release=smooth(.38,1.19,t);
    ticket.position.set(-.043-.28*(1-release)+.19*read, -.198-.092*(1-release)+Math.sin(time*.92+.7)*.014, .188+.07*read);
    ticket.rotation.set(.055+tilt-.4*(1-release),.22-(1-release)*1.02, .142+.37*(1-release)+tilt-.13*read);
    strap.position.set(-.012,.033+.017*Math.cos(time*.79),-.43);
    strap.rotation.set(.206+.3*(1-show)+tilt,.02+.09*Math.sin(time*.42)+.23*read, .42+.05*Math.sin(time*.78)+.4*(1-show));
    for(const {m,angle,rate,base} of flecks) {
      m.position.y=base+Math.sin(time*rate+angle)*.044+.22*(1-show)-.05*read;
      m.rotation.set(angle+time*rate,angle*.5+.76*time*rate,angle+show*.91);
    }
  }
  return {root,update,dispose(){disposed=true; resources.forEach(r=>r.dispose());resources.clear();}};
}
