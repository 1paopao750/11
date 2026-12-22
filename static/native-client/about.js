// A folding notebook and a few enlarged tools in the same 3D space.
import { k as Basic, S as Shader } from './Background-DpyJh-o1.js';
import { studio, group, smooth, geometry, quad, flat } from './studio.js';
import { createNotebook } from './notebook.js';

const dusk=`
void main(){
  float wide=smoothstep(.9,1.4,ratio);
  vec2 p=vec2((v.x-.5-.17*wide)*ratio-pointer*.42,v.y-.59);
  float wave=.018*sin(time*.35+p.x*4.);
  float k=p.y-.27*p.x+wave+.11*(1.-travel);
  float band=exp(-pow(abs(k+.12*sin(p.x*4.)+.12)*5.,2.));
  float edge=exp(-pow(abs(k-.06+.12*sin(p.x*4.5))*12.,2.));
  vec3 col=vec3(.004,.007,.032);
  col+=vec3(.038,.056,.34)*exp(-2.95*dot(p,p));
  col+=vec3(.15,.05,.32)*band;
  col+=vec3(.019,.027,.14)*edge;
  col+=vec3(.034,.26,.43)*exp(-9.*dot(p+vec2(.29,-.09),p+vec2(.29,-.09)));
  col+=vec3(.27,.11,.47)*exp(-6.8*dot(p-vec2(.29,.07),p-vec2(.29,.07)));
  col+=vec3(.035,.075,.123)*exp(-abs(k-.254)*12.);
  col*=1.-.65*smoothstep(.22,.73,length(v-.5));
  col*=.31+.69*smoothstep(.10,.70,v.y+.15*v.x);
  col*=1.-.66*read;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(col*(.944+.112*grain),1.);
}`;
const circle=Math.PI*2;

// The stepped cross sections catch light on the moulded edge of the keycap.
function rounded(width,height,r,z) {
  const row=[];
  for(let j=0;j<4;j++){
    for(let i=0;i<=8;i++){
      const a=(j+i/8)*circle/4;
      row.push([(j===0||j===3?1:-1)*(width*.5-r)+r*Math.cos(a),
        (j<2?1:-1)*(height*.5-r)+r*Math.sin(a),z]);
    }
  }
  return row;
}
function loft(rows){
  const pos=[],uv=[],idx=[];
  rows.forEach((row,k)=>{
    row.forEach((v,i)=>{
      const n=row.length;
      pos.push(...v);uv.push(i/n,k/(rows.length-1));
      if(k){const a=k*n+i,b=k*n+(i+1)%n;idx.push(a-n,b-n,b,a-n,b,a);}
    });
  });
  return geometry(pos,uv,idx);
}
function face(row,w,h) {
  const pos=[0,0,row[0][2]],uv=[.5,.5],idx=[];
  row.forEach(([x,y,z],i)=>{
    pos.push(x,y,z);uv.push(x/w+.5,y/h+.5);idx.push(0,i+1,(i+1)%row.length+1);
  });
  return geometry(pos,uv,idx);
}
function ceramic(){
  return new Shader({side:2,vertexShader:`
    varying vec3 n;void main(){n=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 n;void main(){
      vec3 a=normalize(n);
      float lam=dot(a,normalize(vec3(-.57,.79,.5)))*.5+.5;
      float glint=pow(max(dot(a,normalize(vec3(-.6,.6,1.))),0.),15.);
      vec3 col=mix(vec3(.11,.10,.24),vec3(.98,.982,1.),lam*lam)+.52*glint;
      col+=vec3(.14,.14,.28)*pow(1.-abs(a.z),6.);
      gl_FragColor=vec4(col,1.);
    }`});
}
function keycap(s,label,w,h) {
  const cap=group(s.rig),r=h*.17;
  const rows=[[.003,-.032],[0,-.029],[.001,-.027],[.006,-.022],[.015,.013],[.018,.018],[.022,.020]];
  const body=rows.map(([d,z])=>rounded(w-2*d,h-2*d,r-d*.5,z));
  s.mesh(cap,loft(body),ceramic());
  const width=w-.044,height=h-.044;
  const ratio=width/height,W=Math.round(256*ratio);
  const map=s.print(W,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#fff');g.addColorStop(.45,'#e7e6fc');g.addColorStop(1,'#fafaff');
    c.fillStyle=g;c.fillRect(0,0,W,256);
    c.fillStyle='#262643';c.textAlign='center';c.textBaseline='middle';
    c.font='600 '+(label==='shift'?89:147)+'px -apple-system, "Helvetica Neue", Arial, sans-serif';
    const m=c.measureText(label);
    c.fillText(label,W/2,128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  });
  s.mesh(cap,face(body.at(-1),width,height),new Basic({map}));
  return cap;
}
function pointerProp(s) {
  const prop=group(s.rig);
  // Concave, extruded selection arrow. The white rim reads against the dark screen.
  const corners=[[-.047,.088],[-.042,-.067],[-.008,-.034],[.025,-.096],[.056,-.078],[.023,-.018],[.075,-.012]];
  const row=(k,z)=>corners.map(([x,y])=>[x*k,y*k,z]);
  const back=row(1,-.014),front=row(1,.012);
  s.mesh(prop,loft([back,front]),ceramic());
  const top=(k,z,color)=>{
    const vertices=row(k,z);
    const edges=[0,1,2, 0,2,5, 0,5,6, 2,3,4, 2,4,5];
    s.mesh(prop,geometry(vertices.flat(),Array(14).fill(0),edges),flat(color));
  };
  top(1,.0121,0xffffff);top(.78,.0126,0x212040);
  return prop;
}
function colorDeck(s) {
  const deck=group(s.rig);
  const cards=[];
  const palettes=[
    ['#3d2196','#613add','#9362ff','#d1b2ff'],
    ['#076684','#009fce','#08d7ee','#b6f9ff'],
    ['#bd2c49','#ff4868','#ff899b','#ffccd7'],
    ['#dc5618','#ff8d20','#ffc425','#ffe691']
  ];
  for (const colors of palettes) {
    const pivot=group(deck);
    const w=.09,h=.236;
    const map=s.print(180,472,c=>{
      c.fillStyle='#fffbf2';c.fillRect(0,0,180,472);
      colors.forEach((color,i)=>{c.fillStyle=color;c.fillRect(4,4+i*91,172,91)});
      c.fillStyle='#333343';c.font='500 15px monospace';c.fillText(colors[1].toUpperCase(),13,397);
      c.fillStyle='#343341';c.beginPath();c.arc(90,437,14,0,circle);c.fill();
      c.fillStyle='#dadcea';c.beginPath();c.arc(88,434,9,0,circle);c.fill();
    });
    const g=rounded(w,h,.006,0);
    s.mesh(pivot,loft([rounded(w,h,.006,-.005),g]),flat(0xa9a2bb),0,h/2-.017,0);
    s.mesh(pivot,face(g,w,h),new Basic({map,side:2}),0,h/2-.017,.0001);
    pivot.position.z=cards.length*.006;
    cards.push(pivot);
  }
  return {deck,cards};
}
function guides(s){
  const frame=group(s.rig);
  // A Bézier stroke with two handles, and the corners of the selected layer.
  const map=s.print(1760,1100,c=>{
    c.strokeStyle='#99dfff';c.lineWidth=3;
    c.beginPath();c.moveTo(26,764);c.bezierCurveTo(225,706,145,345,418,282);
    c.bezierCurveTo(784,197,1161,816,1634,493);c.stroke();
    c.strokeStyle='#63cdff';c.lineWidth=2;
    c.beginPath();c.moveTo(145,345);c.lineTo(784,197);c.stroke();
    c.fillStyle='#bdefff';
    for(const [x,y] of [[145,345],[784,197],[1634,493],[26,764]]){
      c.beginPath();c.arc(x,y,10,0,circle);c.fill();
    }
    c.strokeStyle='#12a5ff';c.fillStyle='white';c.lineWidth=4;
    c.fillRect(406,270,24,24);c.strokeRect(406,270,24,24);
    c.save();c.translate(975,560);c.rotate(.195);
    c.strokeStyle='#49baff';c.lineWidth=2;c.strokeRect(-495,-380,990,760);
    for(const x of [-495,495])for(const y of [-380,380]){
      c.fillRect(x-9,y-9,18,18);c.strokeRect(x-9,y-9,18,18);
    }
    c.restore();
  });
  s.mesh(frame,quad(1.47,.92),new Basic({map,transparent:true,depthWrite:false,side:2}));
  return frame;
}

export function buildStage(){
  const s=studio(dusk),laptop=createNotebook();s.rig.add(laptop.root);
  const keys=[keycap(s,'⌘',.146,.146),keycap(s,'Z',.126,.126),keycap(s,'shift',.188,.108)];
  const arrow=pointerProp(s),{deck,cards}=colorDeck(s),selection=guides(s);
  arrow.scale.setScalar(.78);
  const sparks=[];
  const speck=quad(.006,.006),white=flat(0xcfeaff);
  for(let i=0;i<23;i++){
    const a=s.mesh(s.rig,speck,white,Math.sin(i*13.29)*.79,0,-.2+.18*Math.sin(i*44.9));
    a.scale.setScalar(.28+.19*(i%4));sparks.push(a);
  }
  function update(t,time,size,camera){
    const {read,show}=s.layout(t,time,size,camera);
    const drift=Math.sin(time*.74), lift=Math.cos(time*.81);
    const approach=1-show, swivel=smooth(.24,1.08,t);
    const lid=smooth(.145,.98,t);
    laptop.open(lid);
    const base=laptop.root;
    base.scale.setScalar(.57+.075*show-.038*read);
    base.position.set(.024+.17*approach+.57*read,-.079+.012*drift-.08*approach+.156*read,-.148-.27*approach+.10*read);
    base.rotation.set(.397+.031*lift+.29*approach,-.48+.034*drift+.94*(1-swivel)+.49*read,-.112-.017*lift+.31*approach+.2*read,'YXZ');
    const slide=.31*approach+.35*read;
    keys[0].position.set(-.395-slide,.18+.02*lift+.11*read,.052);
    keys[0].rotation.set(.35+.17*lift,.43+.06*drift+approach,.25+.056*drift+.49*approach);
    keys[1].position.set(-.44-slide,-.038+.014*drift-.11*read,.024);
    keys[1].rotation.set(.17+.15*drift,-.32-.10*lift,-.28+.1*lift-.68*approach);
    keys[2].position.set(.07+slide,-.358+.016*lift-.10*read,.318);
    keys[2].rotation.set(.18+.08*lift,-.24+.14*drift,.067-.044*drift+approach);
    arrow.position.set(.138+.11*approach+.26*read,.018+.018*drift+.07*read,.236);
    arrow.rotation.set(.11+.047*drift,-.33+.16*lift,.18+.093*lift+.62*approach);
    deck.position.set(.268+slide,-.201+.016*lift,.156);
    deck.rotation.set(-.19+.086*drift,.16+.082*lift,-.19+.078*lift);
    cards.forEach((card,i)=>card.rotation.z= .215-(i*.397)*swivel);
    selection.position.set(-.036-slide*.25,.018+.019*drift,-.305);
    selection.rotation.set(.07,.11*lift,.082*approach+.018*drift);
    for (const [i,spark] of sparks.entries()){
      spark.position.y=.47*Math.cos(i*7.88)+.044*Math.sin(i+time*.44);
      spark.rotation.z=i+.13*time;
    }
  }
  return {root:s.root,update,dispose(){laptop.dispose();s.dispose();}};
}
