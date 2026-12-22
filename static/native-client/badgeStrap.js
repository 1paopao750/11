// Badge-local dimensions. The lower spring clip loops through the acrylic slot.
// The swivel carries a single folded length of 13.4% badge-width webbing.
import {
  aH as Group, g as Mesh, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader
} from './Background-DpyJh-o1.js';

const TAU = 2 * Math.PI;
const BAR = .856, WIDTH = .134, BEND = .022;

// Batch a collection of swept profiles into a single indexed mesh. The closed
// seams share vertices for uninterrupted highlights along the polished edges.
function batch() {
  const pos=[], uv=[], indices=[];
  function sweep(cols, rows, point, closed=true) {
    const start=pos.length/3;
    const stride=cols+(closed ? 0 : 1);
    for(let j=0;j<=rows;j++) for(let i=0;i<stride;i++) {
      const [x,y,z,u=1,v=0]=point(i/cols,j/rows,j);
      pos.push(x,y,z); uv.push(u,v);
      if(j<rows && i<cols) {
        const a=start+j*stride+i, b=a+1-(i+1===stride?stride:0);
        indices.push(a,b,a+stride,b,b+stride,a+stride);
      }
    }
  }
  function finish(){
    const geo=new Geometry();
    geo.setAttribute('position',new Attribute(new Float32Array(pos),3));
    geo.setAttribute('uv',new Attribute(new Float32Array(uv),2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  return {sweep, finish};
}

function hardware() {
  const metal=batch();
  // Center lines of the two bent loops, one in the depth plane through
  // the slot, the other facing forward around the doubled fabric.
  function loop(hw, base, top, radius, build) {
    const arc=[];
    for(let corner=0;corner<4;corner++) for(let i=0;i<=8;i++){
      const a=(corner+i/8)*TAU/4, ex=Math.cos(a), ey=Math.sin(a);
      arc.push([(corner===0||corner===3?1:-1)*(hw-radius)+radius*ex,
        (corner<2?top-radius:base+radius)+radius*ey,ex,ey]);
    }
    metal.sweep(24,arc.length,(u,v,j)=>build(TAU*u,...arc[j%arc.length]));
  }
  loop(.055,.606,.701,.018,(a,z,y,ex,ey)=>{
    const d=.010*Math.cos(a);
    const w=.040-.008*(y-.606)/.095;
    return [w*Math.sin(a), y+d*ey, z+d*ex];
  });
  loop(.094,.758,BAR,.027,(a,x,y,ex,ey)=>{
    const d=.0118*Math.cos(a);
    return [x+d*ex,y+d*ey,.013*Math.sin(a)];
  });
  // Turned swivel shank with a recessed groove between its two collars.
  const spindle=[
    [.0001,.691],[.029,.691],[.038,.698],[.041,.706],[.041,.712],
    [.039,.715],[.026,.716],[.024,.718,.26],[.024,.724,.36],
    [.030,.725],[.031,.727],[.031,.732],[.028,.735],
    [.022,.736,.38],[.022,.743,.42],[.034,.744],
    [.037,.747],[.037,.753],[.031,.759],[.0001,.759]
  ];
  metal.sweep(40,spindle.length-1,(u,v,j)=>{
    const [r,y,tint]=spindle[j];
    return [r*Math.cos(TAU*u),y,r*Math.sin(TAU*u),tint];
  });
  // Flush pivot pin with an inset ring above the rounded spring tongue.
  const pin=[[.021,.062],[.021,.067],[.018,.07],[.016,.07],
    [.015,.069,.12],[.013,.069,.12],[.012,.071],[.009,.073],[.0001,.074]];
  metal.sweep(32,pin.length-1,(u,v,j)=>{
    const [r,z,tint]=pin[j];
    return [r*Math.cos(TAU*u),.668+r*Math.sin(TAU*u),z,tint];
  });
  return metal.finish();
}

function webbingMap() {
  const canvas=document.createElement('canvas');
  canvas.width=256; canvas.height=1536;
  const c=canvas.getContext('2d');
  c.translate(0,1536); c.rotate(-Math.PI/2);
  const ground=c.createLinearGradient(0,0,0,256);
  for(const [stop,col] of [[0,'#092487'],[.035,'#436eff'],[.09,'#1c45fd'],
    [.46,'#274efb'],[.90,'#173de9'],[.97,'#4a78ff'],[1,'#0c288f']])
    ground.addColorStop(stop,col);
  c.fillStyle=ground;
  c.fillRect(0,0,1536,256);
  c.fillStyle='#f5faff';
  c.textAlign='center'; c.textBaseline='middle';
  c.font='italic 900 164px "Arial Black", Arial, sans-serif';
  c.fillText('GWP',294,140,385);
  c.font='bold 114px "Helvetica Neue", Arial, sans-serif';
  c.fillText('PORTFOLIO',1008,136,679);
  for(const x of [559,1446]){
    c.save();c.translate(x,128);
    for(let i=0;i<6;i++){
      c.fillRect(-9,-65,18,130);
      c.rotate(TAU/12);
    }
    c.restore();
  }
  // Twill with alternating bright and dark picks. Mip filtering resolves
  // these into a soft sheen when the ribbon is seen at a distance.
  c.lineWidth=1.3;
  for(let i=-256;i<1536;i+=4) {
    c.strokeStyle='rgba(3,11,71,.21)';
    c.beginPath(); c.moveTo(i,0); c.lineTo(i+256,256); c.stroke();
    c.strokeStyle='rgba(209,237,255,.16)';
    c.beginPath(); c.moveTo(i+2,0); c.lineTo(i+258,256);c.stroke();
  }
  for(let y=0;y<256;y+=4) {
    c.fillStyle='rgba(1,6,46,.145)'; c.fillRect(0,y,1536,1);
  }
  for(const y of [13,243]){
    c.lineCap='round'; c.setLineDash([9,7]);
    c.strokeStyle='rgba(4,13,92,.7)'; c.lineWidth=5;
    c.beginPath();c.moveTo(0,y+2);c.lineTo(1536,y+2);c.stroke();
    c.strokeStyle='#d9e8ff'; c.lineWidth=3;
    c.beginPath();c.moveTo(0,y);c.lineTo(1536,y);c.stroke();
  }
  const map=new CanvasTexture(canvas);
  map.colorSpace='srgb'; map.wrapT=1000; // RepeatWrapping
  map.anisotropy=4;
  return map;
}

function fabric() {
  const cloth=batch();
  const arm=1.91;
  // Front and rear lengths travel around the same crossbar. Texture distance
  // stays continuous through the return so the wordmarks turn with the weave.
  const roll=Math.PI*BEND;
  const pitch=WIDTH*6;
  const st=(u,length)=>[u,(length-.006)/pitch];
  cloth.sweep(16,20,(u,v)=>{
    const a=(v-1)*Math.PI;
    return [WIDTH*(u-.5),BAR+BEND*Math.sin(a),BEND*Math.cos(a),...st(u,(v-1)*roll)];
  },false);
  for(const side of [-1,1]){
    const path=t=>side*(side<0 ? .62 : .51)*(1-Math.exp(-1.15*t))*(1-Math.exp(-9*t));
    const length=[0], rows=112;
    for(let j=1;j<=rows;j++){
      const t=j*arm/rows;
      length[j]=length[j-1]+Math.hypot(arm/rows,path(t)-path(t-arm/rows));
    }
    cloth.sweep(16,rows,(u,v,j)=>{
      const t=arm*v, w=u-.5;
      const slope=(path(t+.0001)-path(t-.0001))/.0002;
      const twist=(1-Math.exp(-7*t))*(side<0?-.47:.64)*Math.sin(4.8*t+.27);
      const span=WIDTH*w*Math.cos(twist)/Math.hypot(1,slope);
      const pleat=(1-Math.exp(-20*t))*(.0024*Math.cos(w*5.4)+.0012*Math.sin(11*w+6*t));
      const depth=-side*BEND-.15*t*t-side*.036*Math.sin(6*t);
      // Flip both UV axes on the reverse side so the lettering is not mirrored.
      return [path(t)+span,BAR+t-slope*span,depth+WIDTH*w*Math.sin(twist)+pleat,
        ...st(side<0 ? u : 1-u,side<0 ? length[j] : -roll-length[j])];
    },false);
  }
  return cloth.finish();
}

// Analytic studio reflections keep the metal readable without loading an HDRI.
function surface(map) {
  return new Shader({
    side:2,defines:{CLOTH:map?1:0},
    uniforms:{weave:{value:map},bend:{value:[0,0]}},
    vertexShader:`
      varying vec3 N,eye;
      varying vec2 st;
      uniform vec2 bend;
      void main(){
        vec3 p=position,n=normal;
        #if CLOTH
          float h=max(0.,p.y-.856);
          float relax=1.-exp(-5.*h);
          p.xz+=bend*h*relax;
          n.y-=dot(n.xz,bend)*(relax+5.*h*(1.-relax));
        #endif
        vec4 q=modelViewMatrix*vec4(p,1.);
        N=normalMatrix*n; eye=-q.xyz; st=uv;
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader:`
      varying vec3 N,eye;
      varying vec2 st;
      uniform sampler2D weave;
      void main(){
        vec3 n=normalize(N), v=normalize(eye);
        if(dot(n,v)<0.)n=-n;
        vec3 r=reflect(-v,n);
        float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
        vec3 col;
        #if CLOTH
          float diffuse=dot(n,normalize(vec3(-.42,.52,.78)));
          float silk=pow(max(0.,dot(r,normalize(vec3(-.5,.35,.78)))),9.);
          float hem=smoothstep(.00,.038,min(st.x,1.-st.x));
          col=texture2D(weave,st).rgb*(.48+.56*diffuse+.22*silk)*(.57+.43*hem);
          col+=vec3(.1,.16,.32)*(.45*silk+.48*fres);
        #else
          float x=r.x-.27*r.y, y=r.y+.15*r.x;
          float softbox=1.-smoothstep(.055,.21,abs(x+.55));
          float rim=1.-smoothstep(.015,.09,abs(x-.64));
          float sky=smoothstep(-.04,.18,y)*(1.-smoothstep(.5,.91,y));
          float floorLight=1.-smoothstep(.02,.29,abs(y+.57));
          float key=exp(-7.*abs(x+.08));
          col=vec3(.046,.065,.12)+vec3(.51,.61,.78)*sky;
          col+=vec3(.43,.48,.55)*floorLight+vec3(.98,1.,1.12)*(softbox+rim+.58*key);
          col+=vec3(.52,.67,.97)*fres;
          col*=st.x;
        #endif
        gl_FragColor=vec4(col,1.);
      }`
  });
}

export function createStrap(parent) {
  const root=new Group();
  root.name='Woven GWP lanyard and swivel';
  const map=webbingMap(), chrome=new Mesh(hardware(),surface(null));
  const ribbon=new Mesh(fabric(),surface(map));
  root.add(chrome,ribbon);
  parent.add(root);
  const bend=ribbon.material.uniforms.bend.value;
  return {
    update(time,leanX=0,leanZ=0) {
      // Leave the joint seated as the fabric straightens above the swinging card.
      bend[0]=.80*leanZ+.031*Math.sin(time*.86+.5);
      bend[1]=-.78*leanX+.018*Math.sin(time*.67);
    },
    dispose(){
      parent.remove(root);
      for(const m of [chrome,ribbon]){ m.geometry.dispose();m.material.dispose(); }
      map.dispose();
    }
  };
}
