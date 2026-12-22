// Native opening scene. The original compositor, section positions and Theatre
// playhead still advance the portal into section 1. No separate scroll driver.
import {r as React} from './components-BdJai906.js';
import {a as sections,b as loading,e as viewHeight} from './(_locale).editions.winter2026-CdSmWtXg.js';
import {u as useSheet,S as Sheet,E as Effects} from './Effects-Co92NzQw.js';
import {aH as Group,g as Mesh,S as Shader,d as useFrame,u as useThree} from './Background-DpyJh-o1.js';
import {smooth,quad} from './studio.js';
import {createBadge} from './badgeFace.js';

// An animated caustic field. The acrylic and the background sample the same
// light, with a view-dependent displacement inside the card.
const field=`
uniform float ratio,tick,compact,approach,entrance;
uniform vec2 cursor;
float dustHash(vec2 p){
  vec3 t=fract(p.xyx*vec3(.1031,.1030,.0973));
  t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
}
vec3 lightField(vec2 uv){
  float t=tick*.22;
  vec2 p=uv+cursor*vec2(.009,.017);
  float cx=mix(.7,.50,compact);
  float cy=mix(.50,.65,compact);
  vec2 rel=(p-vec2(cx,cy))*vec2(ratio,1.);
  vec3 col=vec3(.0019,.0031,.013);
  col+=vec3(.003,.028,.16)*exp(-1.6*length(rel-vec2(-.28,-.11)));
  col+=vec3(.022,.077,.59)*exp(-3.95*dot(rel,rel));
  col+=vec3(.02,.05,.24)*exp(-5.*length(rel-vec2(.44,.18)));
  float a=rel.x*.95+.35*rel.y;
  float f=rel.y-.61*rel.x+.114*sin(3.4*a+.7*sin(t))+.105*cos(1.7*a+t*.32);
  float e=f-.10+.06*cos(3.5*a+t);
  float intensity=.32+.68*exp(-1.2*abs(a));
  // Soft, long bands of scattered light with very thin diffracted highlights.
  col+=intensity*vec3(.014,.072,.54)*exp(-7.*abs(f));
  col+=intensity*vec3(.03,.24,.67)*exp(-13.*abs(e));
  float l=f+.065*sin(a*4.1+t*.6);
  float crest=exp(-abs(l)*110.)+.6*exp(-abs(l+.013)*178.);
  col+=intensity*vec3(.054,.35,.71)*(crest+.61*exp(-29.*abs(l)));
  float h=f+.105+.085*sin(a*3.1+t*.4);
  col+=vec3(.097,.042,.47)*exp(-37.*abs(h))*(.38+.6*smoothstep(-.61,.27,a));
  col+=vec3(.047,.058,.42)*exp(-abs(h+.057)*17.);
  float arc=length((rel+vec2(.18,-.17))*vec2(.90,1.))-.588;
  col+=vec3(.015,.07,.18)*exp(-46.*abs(arc))*smoothstep(.0,.5,rel.x);
  col*=1.-.52*smoothstep(.47,1.13,length((p-vec2(.53,.50))*vec2(1.75,1.)));
  col*=mix(.18,1.,smoothstep(-.03,.52,p.y)*compact+1.-compact);
  col+=vec3(.035,.21,.55)*exp(-4.8*length(rel))*entrance;
  return col;
}`;
const backdrop=field+`
varying vec2 screen;
float flecks(vec2 p,float density,float offset){
  vec2 grid=p*density;
  vec2 cell=floor(grid);
  float rnd=dustHash(cell+offset);
  vec2 xy=fract(grid)-vec2(.15+.70*fract(rnd*14.63),.17+.65*fract(rnd*43.24));
  float d=length(xy);
  float radius=.018+.028*fract(36.9*rnd);
  float sharp=max(length(fwidth(p))*density*.47,.008);
  float core=1.-smoothstep(radius-sharp,radius+sharp,d);
  return step(.853,rnd)*(.24+.76*pow(.5+.5*cos(tick*.82+rnd*82.),2.))*(.79*core+.18*exp(-20.*d));
}
void main(){
  vec2 uv=screen;
  vec3 col=lightField(uv);
  vec2 pt=(uv-.5)*vec2(ratio,1.)/(1.+approach*.55);
  vec2 drift=vec2(.007*sin(tick*.21),-.004*tick);
  float dots=flecks(pt+drift+cursor*.012,18.,1.)+.58*flecks(pt+drift*.7+cursor*.006,31.,2.);
  col+=vec3(.23,.36,.71)*dots;
  vec2 local=(uv-vec2(mix(.68,.50,compact),mix(.47,.65,compact)))*vec2(ratio,1.);
  float halo=abs(length(local)-mix(.95,.04,entrance));
  col+=vec3(.26,.64,1.)*(exp(-13.*halo)*.44+exp(-80.*halo)*.60)*entrance*(1.-entrance)*2.;
  col+=(dustHash(gl_FragCoord.xy)-.5)*(.0025+.023*col.b);
  gl_FragColor=vec4(max(col,0.),1.);
}`;

const el=React.createElement;
function opening() {
  const root=new Group(),parent=new Group();
  const uniforms={ratio:{value:1},tick:{value:0},compact:{value:0},approach:{value:0},entrance:{value:0},cursor:{value:[0,0]}};
  const sky=new Mesh(quad(2,2),new Shader({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 screen;void main(){screen=uv;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:backdrop
  }));
  sky.frustumCulled=false;sky.renderOrder=-30;
  root.add(sky,parent);
  const badge=createBadge(parent,field,uniforms);
  let targetX=0,targetY=0,dx=0,dy=0,seen=false,spawn=null;
  function center(){targetX=targetY=0;}
  function track(event){
    if(event.pointerType==='touch'||!matchMedia('(hover:hover)').matches)return;
    targetX=2*event.clientX/innerWidth-1;
    targetY=1-2*event.clientY/innerHeight;
  }
  window.addEventListener('pointermove',track,{passive:true});
  document.documentElement.addEventListener('pointerleave',center);
  window.addEventListener('blur',center);

  function update(camera,time,delta,size){
    const {activeSection,sectionMap}=sections.getState();
    const hero=sectionMap.get(0);
    if(!camera||!hero||!parent.visible)return;
    if(!seen){
      seen=true;
      spawn=loading.getState().isLoaded || window.scrollY>8 ? time-3:time;
      if(!loading.getState().isLoaded)loading.getState().setIsLoaded(true);
    }
    if(activeSection!==0){spawn=time-3;return;}
    // Separate the brief initial swing from the strictly reversible push-in.
    const travel=Math.max(0,hero.progress*(1+hero.height/viewHeight())-1);
    if(travel>.012)spawn=time-3;
    const age=time-spawn;
    const appear=smooth(0,1.33,age);
    const start=1-appear;
    const tiltDecay=Math.sin(6.6*age)*Math.exp(-2.4*age);
    const approach=smooth(.015,.71,travel);
    const transit=smooth(.48,1.44,travel);
    const aspect=size.width/size.height;
    const compact=(aspect<=.91||size.width<=820&&aspect<1.16)?1:0;
    const gain=1-Math.exp(-Math.min(delta,.1)*6.1);
    dx+=(targetX-dx)*gain;dy+=(targetY-dy)*gain;
    const u=uniforms;
    u.tick.value=time;u.ratio.value=aspect;u.compact.value=compact;
    u.cursor.value[0]=dx;u.cursor.value[1]=dy;
    u.approach.value=approach;u.entrance.value=start;
    // The same camera moves up to the pass. Dock its center to the aperture
    // before the compositor starts sampling the following chapter.
    const verticalSpan=2.2;
    const radius=verticalSpan/(2*Math.tan(Math.PI*camera.fov/360));
    camera.position.z=radius*(1+.24*start-.176*approach-.611*transit);
    
    const landscape=1-compact;
    const width=compact?Math.min(.279,.57*aspect):Math.min(.423,.32*aspect);
    const anchor=landscape*Math.min(.192,335/size.width);
    const sway=(1-.87*approach);
    const swing=.019*Math.sin(1.16*time)+.008*Math.sin(time*.74+1);
    const heading=-.132+swing+.064*dx;
    const rotZ=heading*sway+start*.49-tiltDecay*.195+.10*transit;
    const rotX=(.075+.016*Math.sin(time*.96)-.158*dy)*sway-.21*start;
    const rotY=(-.18+.055*Math.cos(time*.87)+dx*.246)*sway-.71*start-.09*transit;
    parent.scale.setScalar(verticalSpan*width);
    parent.rotation.set(rotX,rotY,rotZ,'ZXY');
    // Let the portal open from the foil pin, away from the portrait. Its local
    // offset is rotated with the card; the projected pin arrives at screen center.
    const centerY=compact? .136:-.051;
    parent.position.set(verticalSpan*(anchor*aspect*(1-approach)+(.013*dx+.007*Math.sin(time*1.06))*sway+.057*start),
      verticalSpan*(centerY*(1-approach)+(.008*dy+.008*Math.sin(time*1.36))*sway+.26*start),0);
    const dock=smooth(.34,.74,travel);
    if(dock>0){
      const pin=badge.pin;
      parent.position.x-=dock*verticalSpan*width*(pin.x*Math.cos(rotZ)-pin.y*Math.sin(rotZ));
      parent.position.y-=dock*verticalSpan*width*(pin.y*Math.cos(rotZ)+pin.x*Math.sin(rotZ));
    }
    badge.update(time,rotX,rotZ);
  }
  return {root,update,dispose(){
    window.removeEventListener('pointermove',track);
    document.documentElement.removeEventListener('pointerleave',center);
    window.removeEventListener('blur',center);
    badge.dispose();sky.geometry.dispose();sky.material.dispose();
  }};
}

function LivePass(){
  const host=React.useRef(null),model=React.useRef(null),camera=React.useRef(null);
  const {size}=useThree();
  React.useLayoutEffect(()=>{
    camera.current.aspect=size.width/size.height;
    camera.current.updateProjectionMatrix();
  },[size.width,size.height]);
  React.useLayoutEffect(()=>{
    const stage=opening(),group=host.current;
    group.add(stage.root);model.current=stage;
    return ()=>{group.remove(stage.root);model.current=null;stage.dispose();};
  },[]);
  useFrame(({clock},delta)=>model.current?.update(camera.current,clock.elapsedTime,delta,size));
  return el('group',{ref:host},el('perspectiveCamera',{ref:camera,fov:32,aspect:size.width/size.height,position:[0,0,3.84],near:.01,far:60}));
}
export function HeroScene({sectionIndex}){
  const sheet=useSheet({name:'DesignerPass',stateUrl:'/11/native-client/badge.theatre.json',sectionIndex});
  return sheet?el(Sheet,{sheet},el(Effects,{theatreKey:'effects',bloomIntensity:1.15}),el(LivePass)):null;
}
