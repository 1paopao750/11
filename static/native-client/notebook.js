// Local origin at the display hinge. +Z points toward the typist, +Y upward.
import { aH as Group, g as Mesh, k as Basic, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader } from './Background-DpyJh-o1.js';

const pi=Math.PI;
const quadCorner=[[1,1],[-1,1],[-1,-1],[1,-1]];
// Rounded rectangular sections with independent edge fillets and flat faces.
// Build parts sharing a finish together, including all 78 sculpted keycaps.
class Parts {
  points=[]; normals=[]; uv=[]; index=[];
  body(x,y,z,w,h,d,r,b,steps=7,atlas=null) {
    const start=this.points.length/3, count=(steps+1)*4;
    const rings=d ? [[b,0,-pi/2],[.293*b,.293*b,-pi/4],[0,b,0],
      [0,d-b,0],[.293*b,d-.293*b,pi/4],[b,d,pi/2]] : [[0,0,pi/2]];
    rings.forEach(([inset,height,angle],row)=>{
      const at=start+count*row;
      for(let i=0;i<count;i++) {
        const k=Math.floor(i/(steps+1)),[sx,sy]=quadCorner[k];
        const t=pi/2*(k+(i%(steps+1))/steps),cx=Math.cos(t),cy=Math.sin(t);
        const X=sx*(w/2-r)+(r-inset)*cx,Y=sy*(h/2-r)+(r-inset)*cy;
        this.points.push(X+x,Y+y,z+height);
        this.normals.push(cx*Math.cos(angle),cy*Math.cos(angle),Math.sin(angle));
        if(atlas) this.uv.push((X+x)/atlas[0]+.5,(Y+y)/atlas[1]+.5);
        else this.uv.push(X/w+.5,Y/h+.5);
        const a=at+i,next=at+(i+1)%count;
        if(row)this.index.push(a-count,next-count,next,a-count,next,a);
        if(i>0&&i<count-1){
          if(row===0&&d)this.index.push(at,next,a);
          if(row===rings.length-1)this.index.push(at,a,next);
        }
      }
    });
    return this;
  }
  geo(){
    const g=new Geometry();
    const attr=(name,data,n)=>g.setAttribute(name,new Attribute(new Float32Array(data),n));
    attr('position',this.points,3);attr('normal',this.normals,3);attr('uv',this.uv,2);
    g.setIndex(this.index);return g;
  }
}
const part=(...p)=>new Parts().body(...p);
function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const map=new CanvasTexture(c); map.colorSpace='srgb';map.anisotropy=4;
  return [map,c.getContext('2d')];
}

// Reflect two soft boxes and an indigo rim across the chamfers as the lid moves.
function aluminum(tone=1){
  return new Shader({
    uniforms:{tone:{value:tone}},
    vertexShader:`
      varying vec3 eye,N; varying vec2 st;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        eye=-mv.xyz; N=normalMatrix*normal; st=uv;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 eye,N; varying vec2 st; uniform float tone;
      void main(){
        vec3 n=normalize(N), v=normalize(eye), r=reflect(-v,n);
        float edge=pow(max(0.,1.-dot(v,n)),3.);
        float lamp=max(dot(n,normalize(vec3(-.3,.85,.35))),0.);
        float sweep=.33*st.x-.18*st.y;
        float bright=exp(-5.*abs(r.x-.7*r.z+sweep-.18));
        float line=exp(-22.*abs(.9*r.y+.48*r.x+sweep-.32));
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(56.773,85.181)))*45847.5453);
        vec3 body=vec3(.53,.54,.59)*(.35+.72*lamp+.15*st.x+.043*grain);
        vec3 refl=vec3(.87,.92,1.)*(.53*bright+.82*line)+vec3(.37,.36,.73)*edge;
        gl_FragColor=vec4(tone*(body+refl),1.);
      }`
  });
}

function keyboard() {
  const keys=new Parts(), [map,c]=canvas(1536,576);
  const rows=[
    'esc ☼ ☀ ▤ ⌕ ♩ ☾ ⏮ ▶ ⏭ ◁ ⊲ ⊳ ◉',
    '` 1 2 3 4 5 6 7 8 9 0 - = delete',
    'tab Q W E R T Y U I O P [ ] ＼',
    "caps A S D F G H J K L ; ’ return",
    'shift Z X C V B N M , . / shift',
    'fn ⌃ ⌥ ⌘ space ⌘ ⌥ ← ↕ →'
  ];
  const widths={tab:1.5,delete:1.5,caps:1.78,return:1.72,shift:2.25,space:5.4,'⌘':1.25};
  const atlas=[.84,.333];
  c.fillStyle='#17181e';c.fillRect(0,0,1536,576);
  c.textAlign='center';c.textBaseline='middle';
  rows.forEach((str,j)=>{
    const row=str.split(' '), units=row.map(v=>j?(widths[v]||1):1);
    const unit=.832/units.reduce((a,b)=>a+b,0),y=j? .133-.054*j : .136;
    let x=-.416;
    row.forEach((label,i)=>{
      const cell=unit*units[i],mid=x+cell*.5;
      const h=j?.0475:.043;
      keys.body(mid,y,0,cell-.0065,h,.0054,.006,.0018,3,atlas);
      const cx=(mid/atlas[0]+.5)*1536,cy=(.5-y/atlas[1])*576;
      const g=c.createLinearGradient(cx,cy-40,cx,cy+40);
      g.addColorStop(0,'#464753');g.addColorStop(.11,'#33343d');g.addColorStop(1,'#1a1b21');
      c.fillStyle=g;c.fillRect(cx-cell*906,cy-h*918,cell*1812,h*1836);
      c.fillStyle='#f7f7fc';
      c.font='500 '+(label.length>1?18:j===0?23:29)+'px Arial, sans-serif';
      if(label!=='space') c.fillText(label,cx,cy);
      x+=cell;
    });
  });
  return [keys,new Basic({map})];
}

function workbench(ctx,home,detail) {
  // The three phone frames use the same project art as the Fenwandao chapter.
  const c=ctx;
  function box(x,y,w,h,r,color){
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color;c.fill();
  }
  function text(label,x,y,size,color='#ebebf2',weight=500){
    c.fillStyle=color; c.font=weight+' '+size+'px Arial, "PingFang SC", sans-serif';
    c.fillText(label,x,y);
  }
  function line(x,y,w,h,color='#44444e'){c.fillStyle=color;c.fillRect(x,y,w,h);}
  // 1600×1000, with a UI-scale canvas and a small floating tool shelf.
  line(0,0,1600,1000,'#303037');
  for(let y=30;y<1000;y+=28)for(let x=30;x<1600;x+=28)line(x,y,1.8,1.8,'#52525b');
  line(0,0,228,1000,'#222226');line(1384,0,216,1000,'#222226');
  line(0,0,1600,72,'#1f1f24');
  line(0,71,1600,1);line(227,72,1,928);line(1384,72,1,928);
  ['#ff645b','#ffc347','#27ce47'].forEach((a,i)=>box(16+i*30,27,17,17,9,a));
  ['#f24e1e','#ff7262','#a259ff','#1abcfe','#0acf83'].forEach((a,i)=>box(150+(i%2)*15,13+Math.floor(i/2)*15,15,15,i===3?8:i%2?[0,9,9,0]:i===4?[8,0,8,8]:[9,0,0,9],a));
  text('纷玩岛    /    FENWANDAO   ·   APP REDESIGN',531,46,23,'#fafaff',600);
  text('▷',1398,49,31);
  box(1464,13,112,45,10,'#158bfa');text('Share',1490,43,22,'white',600);
  text('Pages',20,123,21,'white',600);text('＋',178,122,24);
  ['Cover','Design system','Ticketing','Components'].forEach((t,i)=>{
    if(i===2) box(12,238,202,41,8,'#414149');
    text(t,31,165+i*49,19,i===2?'white':'#c4c5d0');
  });
  line(0,357,226,1);
  text('Layers',20,403,21,'white',600);
  ['首页','导航栏','主视觉','抢票倒计时','演出详情','选座购票','订单信息','确认支付'].forEach((label,i)=>{
    const x=(i>0&&i<4)?40:16, y=454+48*i;
    if(!i) box(8,y-28,211,42,8,'#195989');
    text(i>0&&i<4?'◇':'#',x,y,22,'#b2cbe0');
    text(label,x+32,y,18);
  });
  text('Design',1402,122,20,'white',600);text('Prototype',1484,122,18,'#a2a2ab');
  text('Frame',1403,205,21,'white',600);
  ['X   0','Y   0','W  402','H   954'].forEach((label,i)=>{
    const x=1400+90*(i%2),y=229+Math.floor(i/2)*49;
    box(x,y,84,39,7,'#37373e');text(label,x+10,y+26,17);
  });
  line(1385,348,215,1);text('Local styles',1403,398,20);
  ['#ff4858','#ffa7b1','#ffe29a','#6675ff','#2d2c35'].forEach((color,i)=>{
    box(1402,430+48*i,30,30,15,color);text(color.toUpperCase(),1449,452+i*48,18);
  });
  line(1385,702,215,1);text('Export',1403,750,20);text('＋',1552,750,24);
  const frames=[['01   首页',home],['02   演出详情',detail,831,776,251,598],['03   选座购票',detail,831,1648,251,582]];
  frames.forEach(([label,img,...crop],i)=>{
    const x=272+i*368,y=152,w=316,h=751;
    text(label,x,y-17,20,i?'#d9dae4':'#64caff',600);
    c.save();
    c.shadowColor='#151522';c.shadowBlur=27;c.shadowOffsetY=8;
    box(x,y,w,h,23,'#f7f6fa');c.restore();
    if(img){
      c.save();c.beginPath();c.roundRect(x,y,w,h,23);c.clip();
      c.drawImage(img,...crop,x,y,w,h);c.restore();
    }
    if(!i){
      c.strokeStyle='#12abff';c.lineWidth=4;c.strokeRect(x-3,y-3,w+6,h+6);
      for(const X of [x-3,x+w+3])for(const Y of [y-3,y+h+3]){
        line(X-7,Y-7,14,14,'#fff');c.strokeRect(X-7,Y-7,14,14);
      }
      box(x+91,y+h+15,134,37,8,'#069def');text('402 × 954',x+111,y+h+41,21,'white');
    }
  });
}

export function createNotebook() {
  const root=new Group(),deck=new Group(),lid=new Group();
  root.add(deck,lid);
  deck.rotation.x=-pi/2;deck.position.set(0,-.017,.322);
  const assets=new Set();
  function mesh(parent,body,material,x=0,y=0,z=0){
    const geometry=body.geo(),m=new Mesh(geometry,material);
    parent.add(m);m.position.set(x,y,z);
    assets.add(geometry);assets.add(material);if(material.map)assets.add(material.map);
    return m;
  }
  const metal=aluminum(),black=new Basic({color:0x101016}),trim=new Basic({color:0x525360});
  mesh(deck,part(0,0,-.034,1,.655,.034,.042,.0065,12),metal);
  mesh(deck,part(0,.118,.0002,.851,.344,.0008,.012,.00025),black);
  const [keys,legends]=keyboard();
  mesh(deck,keys,legends,0,.118,.0011);
  mesh(deck,part(0,-.182,.0002,.407,.225,0,.014,0),trim);
  mesh(deck,part(0,-.182,.0005,.401,.219,0,.012,0),aluminum(.87));
  mesh(deck,part(0,.312,0,.758,.034,.02,.013,.006),black);
  mesh(deck,part(0,-.326,-.009,.162,.006,.009,.002,.001),trim);
  // Side speaker grilles and recessed ports.
  const [grille,g]=canvas(72,592);
  g.clearRect(0,0,72,592);g.fillStyle='#3c3c44';
  for(let j=0;j<79;j++)for(let i=0;i<9;i++){
    g.beginPath();g.arc(5+i*7.5+(j%2)*2.2,4+j*7.45,2.48,0,2*pi);g.fill();
  }
  const vent=new Basic({map:grille,transparent:true,depthWrite:false});
  for(const sign of [-1,1]){
    mesh(deck,part(.462*sign,.118,.0007,.042,.34,0,.002,0),vent);
    const ports=new Parts();
    for(const y of [.244,.183])ports.body(0,y,0,.011,.033,0,.005,0);
    ports.body(0,.11,0,.013,.013,0,.006,0);
    mesh(deck,ports,black,.5003*sign,0,-.017).rotation.y=sign*pi/2;
  }
  mesh(lid,part(0,.326,-.011,1,.65,.018,.042,.004,12),metal);
  mesh(lid,part(0,.326,.0069,.991,.641,.002,.039,.0007,12),black);
  const [map,c]=canvas(1600,1000);
  workbench(c,null,null);
  const panel=new Basic({map});
  mesh(lid,part(0,.337,.0093,.962,.600,0,.024,0,10),panel);
  mesh(lid,part(0,.633,.0096,.118,.019,0,.008,0),black);
  mesh(lid,part(0,.633,.0099,.008,.008,0,.004,0),new Basic({color:0x2c3347}));
  let active=true;
  const input=['fw-home.webp','details/fenwandao-ux/page-12.webp'].map(file=>{
    const img=new Image();img.src='/11/assets/portfolio/'+file;
    return img.decode().then(()=>img).catch(()=>null);
  });
  Promise.all(input).then(([home,detail])=>{
    if(!active)return;
    workbench(c,home,detail);map.needsUpdate=true;
  });
  function open(progress) {
    const t=Math.min(1,Math.max(0,progress));
    lid.rotation.x=pi/2-t*106*pi/180;
    panel.color.setScalar(.03+.97*Math.min(1,t*2.7));
  }
  open(1);
  return {root,open,dispose(){active=false;assets.forEach(x=>x.dispose());assets.clear();}};
}
