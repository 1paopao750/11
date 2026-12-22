// The face is one unit across. The polished edge, bail and folded fabric are
// separate surfaces so their highlights keep following the chapter camera.
import { aH as Group, g as Mesh, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader } from './Background-DpyJh-o1.js';

const tau = 2 * Math.PI;

function ink(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  paint(canvas.getContext('2d'));
  const map = new CanvasTexture(canvas);
  map.colorSpace = 'srgb';
  map.anisotropy = 4;
  return map;
}

function die() {
  return ink(768, 768, c => {
    const gold = c.createLinearGradient(125, 0, 630, 768);
    ['#bc7134','#ffce77','#fff1bb','#f1ad51','#cc792e','#ffd378']
      .forEach((color,i) => gold.addColorStop(i/5, color));
    c.fillStyle = gold;
    c.fillRect(0,0,768,768);
    c.translate(384,384);
    // Turned grooves and two close impressions on the edge of the die.
    for(let i=1;i<120;i++) {
      c.strokeStyle = 'rgba(112,59,12,.085)';
      c.beginPath(); c.arc(0,0,3.2*i,0,tau); c.stroke();
    }
    for(const [r,color,width] of [[366,'#ffdf8a',4],[357,'#bc7635',6],[274,'#ad6329',4],[267,'#ffefb8',5]]) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.beginPath(); c.arc(0,0,r,0,tau); c.stroke();
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    function embossed(draw) {
      for(const [y,color] of [[5,'#ffecaf'],[-3,'#d87d24'],[0,'#6b2c13']]) {
        c.save(); c.translate(0,y); c.fillStyle = color; draw(); c.restore();
      }
    }
    c.font = '900 57px Arial, sans-serif';
    embossed(() => {
      for(const [i,ch] of [...'MARATHON'].entries()) {
        c.save(); c.rotate((i-3.5)*.204);
        c.fillText(ch,0,-311);
        c.restore();
      }
      for(const sign of [-1,1]) {
        c.save();
        c.scale(sign,1);
        for(let j=0;j<15;j++){
          c.save();
          c.rotate(1.08+j*.130);
          c.translate(0,-311);
          c.rotate(.56);
          c.beginPath(); c.ellipse(0,0,17,7,0,0,tau); c.fill();
          c.restore();
        }
        c.restore();
      }
      // Distance names the sport, with no invented event or finishing time.
      c.font = 'italic 900 182px "Arial Black", Arial, sans-serif';
      c.fillText('42.195',-6,1,483);
      c.font = '900 74px Arial, sans-serif';
      c.fillText('KM',0,137);
      for(let j=-1;j<=1;j++) {
        const x = j*65;
        c.beginPath(); c.moveTo(x-28,-180); c.lineTo(x+4,-180);
        c.lineTo(x+34,-145); c.lineTo(x+4,-110);
        c.lineTo(x-28,-110); c.lineTo(x+2,-145); c.closePath(); c.fill();
      }
    });
  });
}

function fabric() {
  return ink(256,1024,c=>{
    const g=c.createLinearGradient(0,0,256,0);
    ['#922012','#f03a16','#bb1914','#dd2619','#871212'].forEach((s,i)=>g.addColorStop(i/4,s));
    c.fillStyle=g; c.fillRect(0,0,256,1024);
    c.fillStyle='#ffcb64';
    for(const x of [14,36,215,230]) c.fillRect(x,0,x===14||x===230?12:5,1024);
    c.fillStyle='rgba(255,194,96,.4)';
    for(let i=0;i<12;i++){
      const y=i*94;
      c.beginPath();
      c.moveTo(66,y);c.lineTo(128,y+35);c.lineTo(190,y);
      c.lineTo(190,y+17);c.lineTo(128,y+52);c.lineTo(66,y+17);c.fill();
    }
    c.fillStyle='rgba(255,243,189,.25)';
    for(let i=0;i<256;i+=4)c.fillRect(i,0,1,1024);
    c.fillStyle='rgba(60,4,4,.3)';
    for(let i=0;i<1024;i+=4)c.fillRect(0,i,256,1);
  });
}

// mode 0 is the rim, 1 is the printed face, and 2 is the woven ribbon.
function finish(mode, map=null) {
  return new Shader({
    side:2, defines:{SURFACE:mode}, uniforms:{printMap:{value:map}},
    vertexShader:`
      varying vec3 N, eye;
      varying vec2 st;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        eye=-p.xyz;
        N=normalMatrix*normal;
        st=uv;
      }`,
    fragmentShader:`
      varying vec3 N,eye;
      varying vec2 st;
      uniform sampler2D printMap;
      void main(){
        vec3 v=normalize(eye), n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 r=reflect(-v,n);
        float key=max(0.,dot(n,normalize(vec3(-.55,.82,.63))));
        float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
        float x=r.x+r.y*.36;
        vec3 color;
        #if SURFACE==2
          float shine=pow(max(0.,dot(r,normalize(vec3(-.32,.58,.72)))),11.);
          color=texture2D(printMap,st).rgb*(.38+.85*key+.48*shine);
          color+=vec3(.32,.07,.025)*(shine+fres);
        #elif SURFACE==1
          float band=exp(-7.*abs(st.x+.54*st.y-.72+.58*x));
          vec3 printColor=texture2D(printMap,st).rgb;
          color=printColor*(.76+.44*key+.45*band)+vec3(.12,.078,.024)*band;
        #else
          float bands=exp(-8.*abs(x+.28))+exp(-12.*abs(r.y-.52));
          color=vec3(.94,.40,.085)*(.23+.82*key+.16*r.y);
          color+=vec3(1.,.75,.34)*(1.42*bands+.46*fres);
        #endif
        gl_FragColor=vec4(color,1.);
      }`
  });
}

// Parameterized grids keep the beveled rim smooth without a high vertex count.
function grid(cols,rows,point) {
  const pos=[],uv=[],faces=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
    const u=i/cols, v=j/rows;
    const [x,y,z,s=u,t=v]=point(u,v,j);
    pos.push(x,y,z); uv.push(s,t);
    const a=j*(cols+1)+i;
    if(i<cols && j<rows) faces.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);
  }
  const g=new Geometry();
  g.setAttribute('position',new Attribute(new Float32Array(pos),3));
  g.setAttribute('uv',new Attribute(new Float32Array(uv),2));
  g.setIndex(faces); g.computeVertexNormals();
  return g;
}

function facePlate() {
  const pos=[0,0,.033], uv=[.5,.5], faces=[];
  for(let i=0;i<96;i++){
    const a=tau*i/96, x=Math.cos(a), y=Math.sin(a);
    pos.push(.421*x,.421*y,.033);
    uv.push(.5*x+.5,.5*y+.5);
    faces.push(0,i+1,(i+1)%96+1);
  }
  const g=new Geometry();
  g.setAttribute('position',new Attribute(new Float32Array(pos),3));
  g.setAttribute('uv',new Attribute(new Float32Array(uv),2));
  g.setIndex(faces); g.computeVertexNormals();
  return g;
}

export function createMedal(){
  const root=new Group(), face=die(), cloth=fabric();
  const gold=finish(0), print=finish(1,face), weave=finish(2,cloth);
  const resources=[gold,print,weave,face,cloth];
  function add(geo,mat){
    resources.push(geo);
    const m=new Mesh(geo,mat);
    root.add(m);
    return m;
  }

  const profile=[[.001,-.042],[.458,-.042],[.484,-.04],[.5,-.028],[.5,.026],
    [.489,.049],[.477,.055],[.466,.054],[.451,.037],[.445,.037],
    [.439,.048],[.428,.048],[.42,.036],[.415,.029]];
  add(grid(128,profile.length-1,(u,v,j)=>{
    const [r,z]=profile[j], a=tau*u;
    return [r*Math.cos(a),r*Math.sin(a),z];
  }),gold);
  add(facePlate(),print);

  // Rounded rectangular bail. Its lower bar nests in the upper edge of the rim.
  const loop=[];
  for(let q=0;q<4;q++)for(let j=0;j<=8;j++){
    const a=(q+j/8)*tau/4;
    loop.push([(q===0||q===3 ? .128 : -.128)+.046*Math.cos(a),
      .538+(q<2 ? .035 : -.035)+.046*Math.sin(a),a]);
  }
  add(grid(12,loop.length,(u,v,j)=>{
    const [x,y,a]=loop[j%loop.length], r=.019*Math.cos(u*tau);
    return [x+r*Math.cos(a),y+r*Math.sin(a),.019*Math.sin(u*tau)];
  }),gold);

  // Fold passes behind the crossbar, through the loop and up its front side.
  add(grid(10,72,(u,v)=>{
    const side=u-.5;
    if(v<.18){
      const a=tau*(v/.18-.5)*.5;
      return [.24*side,.62-.04*Math.cos(a),.04*Math.sin(a),u,v*.62];
    }
    const t=(v-.18)/.82, angle=.42*Math.sin(t*5.5);
    return [.24*side*Math.cos(angle)+.32*t*t,
      .62+1.04*t-.092*side*t,
      .04+.24*side*Math.sin(angle)-.28*t*t+.082*Math.sin(5*t),u,.1116+.8884*t];
  }),weave);
  add(grid(8,36,(u,t)=>{
    const a=(u-.5)*.24;
    return [a-.16*t*t,.62+.84*t+.27*a*t,-.04-.34*t+.18*a*t];
  }),weave);

  return {root,dispose(){for(const resource of resources)resource.dispose();}};
}
