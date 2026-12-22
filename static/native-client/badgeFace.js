// The clear stock, printed surface, die-cut edge and raised pin move as one object.
// Badge units: width 1, thickness .064. Only the portrait is photographic.
import {g as Mesh, S as Shader, aW as CanvasTexture} from './Background-DpyJh-o1.js';
import {geometry,quad,photo} from './studio.js';
import {createStrap} from './badgeStrap.js';

const TAU = 2*Math.PI;
function printTexture(width,height,paint) {
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d'));
  const texture=new CanvasTexture(canvas);
  texture.colorSpace='srgb';
  texture.anisotropy=4;
  return texture;
}

// Panel art stays sharp at the close-up. Clear regions reveal the refracted field.
function laminate(c, portrait){
  c.scale(1.5,1.5);
  const ink='#0a1530';
  function label(text,x,y,px,weight=600,spacing=0,italic=false){
    c.font=(italic?'italic ':'')+weight+' '+px+'px Arial, sans-serif';
    c.letterSpacing=spacing+'px';
    c.fillText(text,x,y);
    c.letterSpacing='0px';
  }
  c.fillStyle=ink;
  label('GWP',61,112,61,900,-4,true);
  c.save();c.translate(213,78);
  for(let i=0;i<6;i++){c.fillRect(-2,-17,4,34);c.rotate(TAU/12);}
  c.restore();c.strokeStyle=ink;
  // Contactless symbol on the opposite end of the slot.
  c.lineCap='round';c.lineWidth=7;
  for(let i=0;i<4;i++){
    c.beginPath();c.arc(868,90,16+i*16,-.61,.61);c.stroke();
  }
  c.save();
  c.beginPath();c.roundRect(57,157,886,772,26);c.clip();
  if(portrait) {
    const h=portrait.width*772/886;
    c.drawImage(portrait,0,0,portrait.width,h,57,157,886,772);
  } else {
    c.fillStyle='#192d72';c.fillRect(57,157,886,772);
    c.fillStyle='#dbe4ff';label('GWP',166,638,248,900,-17,true);
  }
  c.restore();
  c.fillStyle=ink;
  label('GUO WENPENG',54,1063,103,900,-5);
  label('EXPERIENCE DESIGNER',62,1127,37,600,2.55);
  c.fillRect(60,1167,880,2);
  // Decorative print code only; no personal data encoded.
  let x=61;
  for(let i=1;x<625;i++){
    const unit=3+Math.floor(3.1*Math.pow(Math.sin(i*12.31),2))*3;
    c.fillRect(x,1206,unit,89);
    x+=unit+3+(i%4===1?7:0);
  }
  c.textAlign='right';
  label('PORTFOLIO',934,1238,31,600,2);
  label('NO.  0028',934,1296,44,800,-.5);
}

// Multiple bevel rings keep the bright narrow glints on the actual edge even
// as the view changes. A matching smaller ring lines the clip opening.
function edgeGeometry(slot=false){
  const pos=[],uv=[],index=[], segments=24, count=4*(segments+1);
  const contours=slot?[[.006,-.032],[0,-.024],[0,.022],[.003,.03],[.006,.032]]:
    [[-.018,-.032],[-.009,-.031],[-.003,-.027],[0,-.018],[0,.017],[-.002,.024],[-.006,.028],[-.012,.031],[-.019,.032]];
  contours.forEach(([off,z],j)=>{
    const w=(slot?.105:.5)+off,h=(slot?.0235:.68)+off,r=(slot?.021:.066)+off;
    for(let i=0;i<count;i++){
      const side=Math.floor(i/(segments+1)),a=(side+(i%(segments+1))/segments)*TAU/4;
      const x=(side===0||side===3?1:-1)*(w-r)+Math.cos(a)*r;
      const y=(side<=1?1:-1)*(h-r)+Math.sin(a)*r+(slot?.595:0);
      pos.push(x,y,z);uv.push(i/count,j/(contours.length-1));
      if(j===0)continue;
      const k=(j-1)*count+i,l=(j-1)*count+(i+1)%count;
      index.push(k,l,l+count, k,l+count,k+count);
    }
  });
  return geometry(pos,uv,index);
}

const commonVertex=`
varying vec2 st;
varying vec3 N,V;
varying vec4 clipPosition;
void main(){
  st=uv;N=normalMatrix*normal;
  vec4 pos=modelViewMatrix*vec4(position,1.);
  V=-pos.xyz;
  clipPosition=projectionMatrix*pos;
  gl_Position=clipPosition;
}`;
const commonFragment=`
varying vec2 st;
varying vec3 N,V;
varying vec4 clipPosition;
float boxDistance(vec2 v,vec2 size,float r){
  vec2 d=abs(v)-size+vec2(r);
  return min(max(d.x,d.y),0.)+length(max(d,vec2(0.)))-r;
}
float strip(float a,float w){return 1.-smoothstep(0.,w,abs(a));}
`;
const edgeFrag=commonFragment+`
void main(){
  vec3 n=normalize(N),v=normalize(V);
  vec3 ref=reflect(-v,n);
  float wave=ref.x+.43*ref.y+.45*ref.z;
  float band=.5+.5*cos(3.2*wave+st.x*18.);
  float glint=strip(wave+.21,.27)+strip(wave-.8,.19)+strip(ref.z-.41,.17);
  vec3 hue=mix(vec3(.095,.21,.70),vec3(.45,.89,1.),band);
  hue=mix(hue,vec3(.75,.55,1.),strip(ref.x+.17,.58)*.74);
  float ridge=strip(st.y-.85,.14)+.6*strip(st.y-.07,.085);
  vec3 col=hue*(.24+.60*band+.40*ridge)+vec3(.88,.95,1.)*glint*(.40+.49*band);
  gl_FragColor=vec4(col,1.);
}`;
const sheetFrag=commonFragment+`
uniform sampler2D layer;
`;
function plate(field){
  return sheetFrag+field+`
void main(){
  vec2 p=(st-.5)*vec2(1.,1.36);
  float d=boxDistance(p,vec2(.481,.661),.047);
  float cut=boxDistance(p-vec2(0.,.595),vec2(.111,.0295),.027);
  if(d>.0005 || cut<-.0003)discard;
  vec2 screen=clipPosition.xy/clipPosition.w*.5+.5;
  float rim=exp(54.*d);
  vec3 n=normalize(N),v=normalize(V);
  vec3 r=reflect(-v,n);
  // Re-sample the same light field, displaced through the beveled acrylic.
  vec2 shift=(r.xy*.072+vec2(p.x*.21,p.y*.12))*(.25+1.9*rim);
  vec3 glass=lightField(screen+shift);
  vec3 glacier=mix(vec3(.40,.58,.97),vec3(.87,.94,1.),.5+.39*p.y-.32*p.x);
  vec3 col=mix(glass,glacier,.57-.37*rim);
  col+=vec3(.23,.30,.35)*strip(d+.017,.003);
  float shine=r.x-.54*r.y+p.x-.52*p.y+.54;
  col+=vec3(.3,.38,.54)*strip(shine,.44)*.87;
  col+=vec3(.27,.22,.43)*strip(shine-1.01,.26);
  float lip=strip(d+.006,.004)+strip(cut-.002,.0025);
  col+=vec3(.62,.77,.98)*lip;
  col*=1.-.30*exp(-abs(cut)*59.);
  // Cast shadows from the spring clip and the die-cut sticker.
  col*=1.-.38*exp(-length((p-vec2(.008,.632))*vec2(25.,14.)));
  vec4 print=texture2D(layer,st);
  col=mix(col,print.rgb,print.a);
  float shade=1.-smoothstep(.015,.168,length(p-vec2(.366,-.224)));
  col*=1.-.55*shade;
  float spec=.19*strip(shine-.15,.15)+.30*strip(shine+1.1,.095)+.075*strip(shine+.075,.29);
  col+=vec3(.8,.93,1.)*spec*(1.-.63*print.a);
  gl_FragColor=vec4(col,1.);
}`;
}

// A small lime foil rosette in relief overlaps the photo corner.
function pinArt(c){
  c.translate(256,256);
  c.fillStyle='#07101d'; c.strokeStyle='#07101d';c.lineCap='round';
  for(const sign of [-1,1]){
    c.beginPath();c.ellipse(58*sign,-49,18,44,0,0,TAU);c.fill();
  }
  c.lineWidth=24;c.beginPath();c.arc(0,-12,116,.32,Math.PI-.32);c.stroke();
}
function foil(){
  const pos=[0,0,.022],uv=[.5,.5],idx=[],count=384;
  for (const [j,[size,z]] of [[1,.010],[.99,.015],[.925,.021],[.86,.022]].entries()){
    for (let i=0; i<count; i++){
      const a=TAU*i/count,rad=.122*size*(.925-.075*Math.cos(14*a));
      const x=Math.cos(a)*rad,y=Math.sin(a)*rad;
      pos.push(x,y,z);uv.push(.5+x/.244,.5+y/.244);
      const k=1+j*count+i,l=1+j*count+(i+1)%count;
      if(j)idx.push(k-count,l-count,l,k-count,l,k);
      if(j===3)idx.push(0,k,l);
    }
  }
  return geometry(pos,uv,idx);
}

export function createBadge(parent, field, lightUniforms){
  const strap=createStrap(parent);
  const resources=[];
  function add(geo,frag,uniforms={}){
    const mat=new Shader({side:2,vertexShader:commonVertex,fragmentShader:frag,uniforms});
    const node=new Mesh(geo,mat);
    resources.push(mat,geo);parent.add(node);return node;
  }
  add(edgeGeometry(),edgeFrag);add(edgeGeometry(true),edgeFrag);
  const layer={value:null};
  const front=add(quad(1,1.36),plate(field),{...lightUniforms,layer});
  front.position.z=.032;
  const face=printTexture(512,512,pinArt);
  resources.push(face);
  const sticker=add(foil(),commonFragment+`
    uniform sampler2D mark;
    void main(){
      vec3 normalV=normalize(N), v=normalize(V);
      vec3 ref=reflect(-v,normalV);
      vec3 col=mix(vec3(.64,.91,.036),vec3(.92,1.,.14),st.y);
      col*=.48+.52*max(0.,dot(normalV,normalize(vec3(-.26,.39,.89))));
      col=mix(col,vec3(.004,.009,.017),texture2D(mark,st).a);
      col+=vec3(.42,.43,.29)*strip(ref.x+.5*ref.y+.66,.18);
      gl_FragColor=vec4(col,1.);
    }`,{mark:{value:face}});
  sticker.position.set(.345,-.206,.031);sticker.rotation.z=-.2;
  let live=true;
  const ready=photo('designer-portrait.webp').catch(()=>null).then(image=>{
    if(!live)return;
    layer.value=printTexture(1500,2040,c=>laminate(c,image));
    resources.push(layer.value);
    parent.visible=true;
  });
  parent.visible=false;
  return {ready,pin:sticker.position,update:strap.update,dispose(){
    live=false;strap.dispose();resources.forEach(r=>r.dispose());
  }};
}
