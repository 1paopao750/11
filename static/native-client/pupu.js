// 朴朴鲜食季 · the basket, produce and chilli are meshes in the native chapter camera.
// Batch geometry by moving part. Only the printed label and the shop use an image.
import {
  aH as Group, g as Mesh, k as Basic, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader, V as V
} from './Background-DpyJh-o1.js';

const pi = Math.PI, tau = pi * 2, { sin, cos } = Math;
const vec = (x,y,z) => new V(x,y,z);
function smooth(a,b,t) {
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
function geometry(p,indices,name,data,n) {
  const g=new Geometry();
  g.setAttribute('position',new Attribute(new Float32Array(p),3));
  g.setAttribute(name,new Attribute(new Float32Array(data),n));
  g.setIndex(indices);
  return g;
}
const quad=(w,h)=>geometry([-w,-h,0,w,-h,0,w,h,0,-w,h,0],[0,1,2,0,2,3],'uv',[0,0,1,0,1,1,0,1],2);

class Sculpture {
  positions=[]; faces=[]; inks=[];
  grid(nx,ny,ink,point,gloss=.25) {
    const rgb=[ink>>16,(ink>>8)&255,ink&255].map(x=>(x/255)**2.2);
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const index=this.positions.length/3;
      const [x,y,z,tint=1]=point(i/nx,j/ny);
      this.positions.push(x,y,z);
      this.inks.push(rgb[0]*tint,rgb[1]*tint,rgb[2]*tint,gloss);
      if(i&&j) this.faces.push(index-nx-2,index-nx-1,index,index-nx-2,index,index-1);
    }
  }
  // Sweep a rounded tube, including the handle bends and pepper's tapered tip.
  tube(path,radius,axis,ink,steps=32,gloss=.36) {
    let c,x,y,r;
    this.grid(12,steps,ink,(u,v)=>{
      if(!u) {
        c=path(v);
        const t=path(Math.min(1,v+.0001)).sub(path(Math.max(0,v-.0001))).normalize();
        x=t.clone().cross(axis).normalize(); y=x.clone().cross(t);
        r=typeof radius==='number'?radius:radius(v);
      }
      return c.clone().addScaledVector(x,r*cos(tau*u)).addScaledVector(y,r*sin(tau*u)).toArray();
    },gloss);
  }
  // A bent blade with a prominent midrib, asymmetrical edges and a pointed tip.
  leaf(base,direction,normal,width,ink) {
    const edge=direction.clone().cross(normal).normalize();
    const up=edge.clone().cross(direction).normalize();
    this.grid(6,14,ink,(u,v)=>{
      const h=sin(pi*v), k=u*2-1;
      const p=base.clone().addScaledVector(direction,v)
        .addScaledVector(edge,width*h*k)
        .addScaledVector(up,width*(h*(.62-.4*Math.abs(k))-.32*v));
      return [...p.toArray(),(.65+.35*v)*(k===0?1.5:1)];
    },.15);
  }
  fruit(base,size,ink,kind='orange',gloss=.28) {
    this.grid(40,26,ink,(u,v)=>{
      const a=u*tau,b=(v-.5)*pi,s=sin(b),r=cos(b);
      const lobe=kind==='apple'?.038*cos(5*a)*s*s:0;
      const waist=kind==='pear'?(.87-.24*Math.tanh(3*s)):1;
      const d=kind==='apple'?.25*Math.exp(-11*r*r)*s:0;
      return [base.x+size.x*r*cos(a)*(waist+lobe),base.y+size.y*(s-d),
        base.z+size.z*r*sin(a)*(waist+lobe),.65+.35*v];
    },gloss);
  }
  finish() {
    const g=geometry(this.positions,this.faces,'ink',this.inks,4);
    g.computeVertexNormals();
    return g;
  }
}

const zAxis=vec(0,0,1), yAxis=vec(0,1,0);
function marketBasket() {
  const s=new Sculpture();
  const green=0x98cc24, lime=0xb7e632;
  // Tapered slatted body with two rolled lips and a recessed foot.
  const rounded=(w,d,r,t)=>{
    const a=Math.floor(4*t)%4, k=4*t%1;
    const corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
    const [x,z]=corners[a], [xx,zz]=corners[(a+1)%4];
    const f=Math.max(0,k*2-1), angle=(a+Math.min(1,k*2))*pi/2;
    return [(w-r)*(x+(xx-x)*f)+r*cos(angle),(d-r)*(z+(zz-z)*f)+r*sin(angle)];
  };
  function lip(w,d,y,r,ink) {
    s.tube(t=>{
      const [x,z]=rounded(w,d,.047,t);
      return vec(x,y,z);
    },r,yAxis,ink,64);
  }
  lip(.331,.194,-.038,.023,lime);
  lip(.324,.187,-.067,.013,green);
  lip(.294,.16,-.276,.017,green);
  lip(.298,.164,-.257,.017,green);
  lip(.318,.18,-.137,.009,green);
  for(const sign of [-1,1]) {
    for(let i=-8;i<=8;i++)
      s.tube(t=>vec(i*(.031+.004*t),-.27+.225*t,sign*(.16+.033*t)),.011,zAxis,green,3);
    for(let i=-4;i<=4;i++)
      s.tube(t=>vec(sign*(.294+.037*t),-.27+.225*t,i*(.028+.009*t)),.011,zAxis,green,3);
    for(const other of [-1,1])
      s.tube(t=>vec(sign*(.281+.037*t),-.27+.225*t,other*(.147+.033*t)),.019,zAxis,green,3);
  }
  s.fruit(vec(0,-.263,0),vec(.31,.019,.179),0x659314);
  // Hinged honey-coloured handle behind the produce.
  s.tube(t=>{
    const a=t*pi;
    return vec(.337*Math.sign(cos(a))*Math.abs(cos(a))**.54,-.048+.39*sin(a)**.55,-.022-.119*sin(a));
  },t=>.013+.01*smooth(.22,.28,t)*(1-smooth(.72,.78,t)),zAxis,0xffb632,96,.42);
  for(const sign of [-1,1]){
    s.fruit(vec(sign*.346,-.047,-.022),vec(.021,.032,.032),0xffb623);
    s.fruit(vec(sign*.36,-.047,-.022),vec(.011,.018,.018),0xffe2a1);
  }
  // A pear, a mandarin and a dimpled apple packed above the rim.
  s.fruit(vec(.176,.043,-.012),vec(.116,.165,.113),0xd5e62c,'pear');
  s.fruit(vec(-.033,.077,-.046),vec(.145,.137,.142),0xff9410);
  s.fruit(vec(-.19,.024,.037),vec(.112,.125,.107),0xff3622,'apple',.48);
  s.fruit(vec(.066,-.012,.096),vec(.091,.092,.09),0xffcd1c);
  for(const [x,y,z,d] of [[.176,.205,-.012,1],[-.033,.21,-.046,-1],[-.19,.114,.037,-1]]) {
    s.tube(t=>vec(x+d*.023*t*t,y+.047*t,z),.006,zAxis,0x774316,8);
    s.leaf(vec(x,y+.018,z),vec(d*.119,.038,.018),zAxis,.039,0x459b21);
    s.leaf(vec(x,y+.018,z),vec(-d*.064,.05,-.017),zAxis,.025,0x85c630);
  }
  for(let i=0;i<6;i++) {
    const a=i*.76;
    s.leaf(vec(.231,-.062,.038),vec(.075+.061*sin(a),.124+.056*cos(a),.068*cos(a*2)),zAxis,.04,i%2?0x69b421:0x2e881d);
  }
  return s.finish();
}
function pepper() {
  const s=new Sculpture();
  s.tube(t=>vec(.29*t-.145,.123*t*t-.062,.036*sin(pi*t)),
    t=>.058*Math.pow(t,.68)*Math.sqrt(1-t**13)+.0001,zAxis,0xf51915,50,.55);
  s.tube(t=>vec(.14+.048*t,.057+.067*t+.015*sin(pi*t),0),t=>.009+.018*(1-t)**5,zAxis,0x7cb629);
  for(let i=0;i<6;i++) s.leaf(vec(.147,.062,0),vec(-.036+.034*cos(i),-.042-.035*cos(i),.056*sin(i)),zAxis,.016,0x69a724);
  return s.finish();
}
function studio() {
  return new Shader({
    side:2,
    vertexShader:`
    attribute vec4 ink; varying vec4 pigment; varying vec3 n; varying vec3 eye;
    void main(){
      pigment=ink;
      n=normalMatrix*normal;
      vec4 view=modelViewMatrix*vec4(position,1.);
      eye=-view.xyz;
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader:`
    varying vec4 pigment; varying vec3 n; varying vec3 eye;
    void main(){
      vec3 N=normalize(n), V=normalize(eye);
      if(dot(N,V)<0.) N=-N;
      vec3 key=normalize(vec3(-.46,.78,.51));
      vec3 rim=normalize(vec3(.76,.59,-.58));
      float H=clamp(dot(N,normalize(V+key)),0.,1.);
      float K=clamp(.24+.76*dot(N,key),0.,1.);
      float R=max(0.,dot(N,rim));
      vec3 col=pigment.rgb*(vec3(.25,.27,.19)+vec3(1.16,1.13,1.09)*K);
      col+=pigment.w*(pow(H,74.)+.18*pow(H,12.))*vec3(1.,.94,.78);
      col+=vec3(1.,.81,.4)*R*R*.57;
      col+=vec3(.1,.15,.1)*pow(1.-clamp(dot(N,V),0.,1.),3.);
      gl_FragColor=vec4(col,1.);
    }`
  });
}
function shop() {
  return new Shader({
    depthWrite:false,depthTest:false,
    uniforms:{photo:{value:null},ratio:{value:1},offset:{value:0},time:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D photo; uniform float ratio,offset,time;
    void main(){
      vec2 q=v-.5;
      vec2 uv=q*vec2(min(1.,ratio/1.65),min(1.,1.65/ratio))*.89+.5;
      vec3 plate=texture2D(photo,uv+vec2(offset,0.)).rgb;
      float aisle=dot(plate,vec3(.22,.69,.09));
      float sky=smoothstep(.16,1.,v.y);
      float glow=exp(-4.*dot(q-vec2(.24,.08),q-vec2(.24,.08)));
      float sun=exp(-13.*pow(abs(v.x-.23-.47*v.y+.027*sin(.5*time)),2.));
      vec3 col=vec3(.002,.012,.01)+vec3(.025,.103,.06)*aisle;
      col+=glow*vec3(.11,.24,.039)*(.15+.85*aisle)+vec3(.103,.106,.025)*sun*sky;
      col+=plate*vec3(.065,.048,.018)*glow;
      col*=.48+.52*sky;
      col*=1.-.73*smoothstep(.31,.69,length(q));
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
      gl_FragColor=vec4(col*(.944+.112*grain),1.);
    }`
  });
}
export function buildStage() {
  const root=new Group(),rig=new Group(),basket=new Group();
  root.add(rig); rig.add(basket);
  const resources=new Set();
  let disposed=false;
  function mesh(parent,geometry,material) {
    const obj=new Mesh(geometry,material);
    parent.add(obj);resources.add(geometry);resources.add(material);
    return obj;
  }
  const bg=shop(),wall=mesh(root,quad(1,1),bg);
  wall.frustumCulled=false; wall.renderOrder=-10;
  const enamel=studio();
  mesh(basket,marketBasket(),enamel);
  const chili=mesh(rig,pepper(),enamel);
  const print=new Basic({alphaTest:.5,side:2});
  const label=mesh(basket,quad(.229,.139),print);
  label.position.set(.006,-.158,.211);label.rotation.set(.143,0,.038);label.visible=false;

  const texture=(w,h,draw)=>{
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'));
    const map=new CanvasTexture(canvas);
    map.colorSpace='srgb';map.anisotropy=4;resources.add(map);
    return map;
  };
  const cover=new Image();
  cover.src='/11/assets/portfolio/cover-pupu-operations.webp';
  cover.decode().then(()=>{
    if(disposed)return;
    // Original campaign art, retaining the mascot, campaign headline and store signage.
    print.map=texture(1200,728,c=>{
      c.beginPath();c.roundRect(0,0,1200,728,58);c.fillStyle='#fff7d9';c.fill();
      c.beginPath();c.roundRect(14,14,1172,700,45);c.clip();
      c.drawImage(cover,0,0,1200,715,14,14,1172,700);
    });
    print.needsUpdate=true;label.visible=true;
  }).catch(error=>{if(!disposed)console.warn('Pupu campaign label unavailable',error);});
  // Project the unlettered Figma art into the distance, away from the printed label.
  const original=new Image();
  original.src='/11/assets/portfolio/pp-fresh.jpg';
  original.decode().then(()=>{
    if(disposed)return;
    bg.uniforms.photo.value=texture(960,575,c=>{
      c.filter='blur(2px)';
      c.drawImage(original,-6,-6,972,587);
    });
  }).catch(error=>{if(!disposed)console.warn('Pupu backdrop unavailable',error);});
  const leaves=[];
  for(const color of [0xb2d924,0x63bc1f,0xe9e241]) {
    const s=new Sculpture();
    s.leaf(vec(-.5,0,0),vec(1,0,0),zAxis,.24,color);
    const g=s.finish();
    for(let i=0;i<4;i++) leaves.push(mesh(rig,g,enamel));
  }
  const forward=new V();
  function update(t,time,size,camera) {
    const ratio=size.width/size.height,wide=smooth(.91,1.4,ratio);
    const show=smooth(.2,1.03,t),read=smooth(1.12,2.28,t),dolly=smooth(.05,1.85,t);
    const compact=(1-smooth(495,785,size.height))*(1-smooth(.9,1.25,ratio));
    const scale=Math.min(1,ratio*.85+.135,.73+.27*smooth(1.02,1.52,ratio),1-.608*compact);
    const pointer=camera.position.x-.058+.054*smooth(0,4.4,t);
    const u=bg.uniforms;
    u.ratio.value=ratio;u.offset.value=.028*pointer-.036*dolly;u.time.value=time;
    const distance=camera.position.z,height=2*Math.tan(camera.fov*pi/360)*distance;
    forward.set(0,0,-distance).applyQuaternion(camera.quaternion).add(camera.position);
    rig.position.copy(forward);
    rig.position.x+=height*(ratio*(.046+.171*smooth(.90,1.25,ratio))+.12*read)-pointer*.62;
    rig.position.y+=height*(.146-.11*wide+.016*read+.065*compact);
    rig.scale.setScalar(height*scale*(1.035-.19*dolly-.17*read));
    const idle=sin(time*.86);
    basket.position.set(.022+.25*(1-show),.023+.013*idle+.06*read,-.035);
    basket.rotation.set(.197+.033*idle+.19*(1-show),-.36+.043*cos(time*.61)+1.45*(1-show)+.61*read,-.14+.022*idle+.37*(1-show));
    chili.position.set(-.346-.19*(1-show),-.167+.023*cos(.88*time)+.12*read,.226);
    chili.rotation.set(.15,.12+.12*idle,.48+.12*cos(time*.74)+1.6*(1-show)-.5*read);
    leaves.forEach((m,i)=>{
      const a=i*2.399+.38,d=.49+.1*(i%4);
      m.position.set(cos(a)*d,sin(a)*d*.68+.032*sin(time*.77+i)+.18*(1-show),-.36+.154*(i%5));
      m.rotation.set(.58*sin(time*.81+a),.45*cos(time*.74+i),a+.52+.35*idle+.91*show);
      m.scale.setScalar(.05+.022*(i%4));
    });
  }
  return {root,update,dispose(){disposed=true;resources.forEach(r=>r.dispose());resources.clear();}};
}
