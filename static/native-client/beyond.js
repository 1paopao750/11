// Three physical prints, a curved 35 mm contact strip and a brass medal.
// Timing comes from the section's Theatre sheet, breathing from the renderer.
import { k as Basic, j as Box } from './Background-DpyJh-o1.js';
import { studio, group, flat, quad, geometry, photo, fillPhoto, smooth } from './studio.js';
import { createMedal } from './medal.js';

const sunset = `
float hash(vec2 p){return fract(sin(dot(p,vec2(45.871,87.243)))*438.8989);}
float noise2(vec2 p){
  vec2 i = floor(p);vec2 f = fract(p);f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float ridge(float x){
  return .60*noise2(vec2(x,2.))+.24*noise2(vec2(x*3.1,3.))+
    .11*noise2(vec2(x*8.,11.))+.05*noise2(vec2(x*30.,2.));
}
void main(){
  float wide=smoothstep(.9,1.4,ratio);
  vec2 p=vec2((v.x-.5)*ratio,v.y);
  p.x+=pointer*.24;
  vec2 s=p-vec2(-.266*ratio*wide,.58+.078*(1.-wide)-.1*read);
  float sky=smoothstep(.4,1.1,v.y);
  float mist=noise2(vec2(4.*p.x+.016*time,36.*p.y))*.74+noise2(vec2(8.*p.x,69.*p.y))*.26;
  vec3 col=mix(vec3(.93,.28,.061), vec3(.051,.014,.066),sky);
  col*=.69+.24*mist;
  col+=vec3(.54,.25,.083)*exp(-length(s)*4.8);
  float beam=length(s);
  col+=vec3(.94,.75,.43)*(1.-smoothstep(.052,.055,beam));
  col+=vec3(.8,.4,.14)*exp(-beam*12.);
  float r1=.43+.19*ridge(p.x*4.4+.28*travel)+.044*cos(6.*p.x+2.8);
  float r2=.28+.24*ridge(3.*p.x-1.2+.4*travel)+.08*sin(5.*p.x);
  float r3=.14+.25*ridge(3.8*p.x+1.7+.5*travel)+.08*cos(4.*p.x);
  col=mix(col,vec3(.42,.102,.043)*(.75+.33*mist),1.-smoothstep(r1-.01,r1+.012,p.y));
  col=mix(col,vec3(.175,.039,.028),1.-smoothstep(r2-.006,r2+.008,p.y));
  col=mix(col,vec3(.043,.012,.015),1.-smoothstep(r3-.005,r3+.005,p.y));
  col+=vec3(.21,.042,.014)*exp(-3.5*length(p-vec2(.29*ratio,.37)));
  col*=.24+.76*smoothstep(.08,.64,v.y+.20*v.x);
  col*=1.-.65*smoothstep(.27,.76,length(v-.5));
  col*=1.-.54*read;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(col*(.94+.12*grain),1.);
}`;

// Punched sprocket holes, real film frames and a travelling highlight.
function stripTexture(s,images) {
  return s.print(3072,256,c=>{
    c.fillStyle='#2e1711';c.fillRect(0,0,3072,256);
    for (let i=0;i<12;i++) {
      const x=256*i;
      c.fillStyle='#130f0f';c.fillRect(x+7,30,242,194);
      fillPhoto(c,images[i%images.length],x+9,32,238,190,i%images.length===0?.13:.45);
      c.fillStyle='rgba(87,38,10,.38)';c.fillRect(x+9,32,238,190);
      c.fillStyle='#ffb957';c.font='10px monospace';
      c.fillText('GWP  35  /  '+String(i+1).padStart(2,'0'),x+12,241);
      c.fillText('▶',x+222,241);
    }
    const g=c.createLinearGradient(0,0,3072,0);
    for(let k=0;k<=24;k++)g.addColorStop(k/24,k%4===2?'rgba(255,202,127,.28)':'rgba(12,4,0,.33)');
    c.fillStyle=g;c.fillRect(0,0,3072,256);
    c.globalCompositeOperation='destination-out';
    c.fillStyle='#000';
    for(let i=0;i<96;i++)for(const y of [7,242]){
      c.beginPath();c.roundRect(i*32+7,y,17,9,2);c.fill();
    }
  });
}
function filmCurve() {
  const pos=[],uv=[],idx=[];
  for(let i=0;i<=180;i++) {
    const t=i/180,angle=t*7.0-.7;
    const tilt=.98*Math.sin(t*9.1-1.2);
    for(const d of [-1,1]){
      pos.push((t-.5)*1.66+.06*Math.sin(angle*1.7),
        -.264*Math.cos(angle-.9)+.062+.088*(1.-smooth(.22,.48,t))+d*.073*Math.cos(tilt),
        -.23+.19*Math.sin(angle+.45)+d*.073*Math.sin(tilt));
      uv.push(t,(1+d)/2);
    }
    const j=i*2;
    if(i)idx.push(j-2,j,j+1,j-2,j+1,j-1);
  }
  return geometry(pos,uv,idx);
}
function paperFace(c,image,caption,serial,focus) {
  c.fillStyle='#fff7e8';c.fillRect(0,0,800,990);
  c.fillStyle='#b29a80';c.fillRect(38,37,724,774);
  fillPhoto(c,image,40,40,720,768,focus);
  // A low gloss on the emulsion and a small handwritten note on the margin.
  const sheen=c.createLinearGradient(58,0,738,745);
  sheen.addColorStop(0,'rgba(255,251,248,.10)');sheen.addColorStop(.48,'rgba(251,235,202,0)');
  sheen.addColorStop(1,'rgba(102,48,11,.055)');c.fillStyle=sheen;c.fillRect(0,0,800,990);
  c.save();c.translate(55,927);c.rotate(-.04);c.fillStyle='#2e251e';
  c.font='italic 65px "Bradley Hand", "Segoe Print", Georgia, serif';c.fillText(caption,0,0,505);
  c.restore();
  c.strokeStyle='#a54f30';c.fillStyle='#a54f30';c.lineWidth=3;
  c.save();c.translate(676,895);c.rotate(.13);
  for(const r of [57,48]) {c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
  c.textAlign='center';c.font='bold 40px Georgia,serif';c.fillText('0'+serial,0,12);
  for(let i=-1;i<=1;i++){
    c.beginPath();c.moveTo(-113,i*12);
    c.bezierCurveTo(-84,-13+i*12,-66,i*12+11,-38,i*12);c.stroke();
  }
  c.restore();
}
export function buildStage(){
  const s=studio(sunset),{mesh,rig}=s;
  const medal=createMedal();rig.add(medal.root);
  const film=mesh(rig,filmCurve(),new Basic({side:2,alphaTest:.5}));
  film.visible=false;
  // Feathered contact shadow behind the nearest print, in its local plane.
  const shade=s.print(512,612,c=>{
    c.shadowColor='#281606';c.shadowBlur=25;c.fillStyle='#281606';
    c.fillRect(42,45,428,522);
  });
  const cards=[['ride-day.webp','On the road',.405,.125],['gallery-07.webp','Long run',.313,.53],['gallery-08.webp','Up high',.335,.38]];
  const prints=cards.map(([path,title,w,focus],i)=>{
    const frame=group(rig),h=w*990/800;
    mesh(frame,new Box(w,h,.005),flat(0xddc9ad));
    const mat=flat(0xffefdc);
    mesh(frame,quad(w,h),mat,0,0,.00265);
    if(i===0)mesh(frame,quad(w*1.18,h*1.17),new Basic({
      map:shade,transparent:true,depthWrite:false,opacity:.32
    }),.006,-.015,-.026);
    frame.visible=false;
    const image=photo(path).then(img=>{
      if(!s.disposed){
        mat.map=s.print(800,990,c=>paperFace(c,img,title,i+1,focus));
        mat.color.set(0xffffff);mat.needsUpdate=true;
        frame.visible=true;
      }
      return img;
    });
    return {image,frame};
  });
  Promise.all(prints.map(p=>p.image)).then(images=>{
    if(s.disposed)return;
    film.material.map=stripTexture(s,images);
    film.material.needsUpdate=true;film.visible=true;
  }).catch(err=>{if(!s.disposed)console.warn('Unable to load travel print',err)});
  const [ride,run,hike]=prints.map(p=>p.frame);
  const glow=s.print(48,48,c=>{
    const g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'#fff7e0');g.addColorStop(.15,'#ffd17d');g.addColorStop(.38,'#ffb35560');
    g.addColorStop(1,'#efa92800');c.fillStyle=g;c.fillRect(0,0,48,48);
  });
  const dust=new Basic({map:glow,transparent:true,depthWrite:false,opacity:.7});
  const dot=quad(.016,.016);
  const motes=Array.from({length:29},(_,i)=>{
    const m=mesh(rig,dot,dust,Math.sin(i*93.23)*.87,0,Math.cos(i*14.3)*.49);
    m.scale.setScalar(.5+(i%5)*.27);return m;
  });
  function update(t,time,size,camera){
    const {read,show,spread}=s.layout(t,time,size,camera);
    const r=1-smooth(.27,.99,t), l=1-smooth(.13,.84,t), h=1-smooth(.05,.73,t);
    const w=Math.sin(time*.68), b=Math.sin(time*.77+1.4);
    const release=smooth(1.08,1.90,t), split=release*(.45+.32*spread);
    // Fan out as the viewer approaches the contact area. At rest the prints
    // float independently; reversing the document brings each one back.
    hike.position.set(-.287-h*.24-split,.076+.016*b+.19*h-.06*read,-.076-.98*h);
    hike.rotation.set(-.047-.24*h,.23+.18*h,.206+.026*w+.32*h+.13*read);
    run.position.set(.263+.27*l+split,.154+.013*w+.20*l+.08*read,-.048-1.1*l);
    run.rotation.set(-.015+.18*l,-.16-.6*l,-.268+.034*b-.38*l-.23*read);
    ride.position.set(-.018+.048*r+.23*split,-.069+.013*Math.sin(time*.86+.2)-.17*r+.62*release,.122-.85*r+.1*release);
    ride.rotation.set(.055+.026*b-.31*r,-.125-.34*r+.20*release,.075+.018*w+.335*r-.24*read);
    const m=medal.root;
    m.scale.setScalar(.20);
    m.position.set(.328+.12*r+split,-.223-.20*r+.014*b-.14*release,.135-.52*r);
    m.rotation.set(.066+.03*w,-.24+.095*b+.37*l,-.162+.04*w-.29*read);
    film.scale.x=1.-.133*spread;
    film.position.set(.021-.13*read,.018+.013*b+.09*(1-show),-.175-.2*read);
    film.rotation.set(.15+.03*b,.012+.085*w,-.06+.12*(1-show)-.15*read);
    for(const [i,p] of motes.entries())p.position.y=.48*Math.cos(i*8.45)+.051*Math.sin(i+time*.24);
  }
  return {root:s.root,update,dispose(){medal.dispose();s.dispose();}};
}
