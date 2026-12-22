// Local coordinate system for the two personal chapters. The portfolio keeps
// a single compositor and Theatre playhead. No scroll or input listeners here.
import {
  aH as Group, g as Mesh, k as Basic, aB as Geometry, ap as Attribute,
  aW as CanvasTexture, S as Shader, V as Vector3
} from './Background-DpyJh-o1.js';
export const smooth = (a,b,v) => {
  const f = Math.max(0, Math.min(1, (v-a)/(b-a)));
  return f*f*(3-2*f);
};
export function geometry(pos,uv,indices) {
  const geo = new Geometry();
  geo.setAttribute('position',new Attribute(new Float32Array(pos),3));
  geo.setAttribute('uv',new Attribute(new Float32Array(uv),2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
export function quad(w,h) {
  const a=w/2,b=h/2;
  return geometry([-a,-b,0,a,-b,0,a,b,0,-a,b,0],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]);
}
export function group(parent) {
  const g=new Group(); parent.add(g);return g;
}
export const flat=color=>new Basic({color,side:2});
export function photo(path) {
  const img = new Image();
  img.src='/11/assets/portfolio/'+path;
  return img.decode().then(()=>img);
}
// "cover" in the print window. The source file stays unchanged.
export function fillPhoto(c,img,x,y,w,h,focus=.5) {
  const scale=Math.max(w/img.width,h/img.height), W=w/scale,H=h/scale;
  c.drawImage(img,(img.width-W)*.5,(img.height-H)*focus,W,H,x,y,w,h);
}
export function studio(fragmentShader) {
  const root = new Group(),rig=group(root), forward = new Vector3(),resources = new Set();
  let ended=false;
  function mesh(parent,g,m,x=0,y=0,z=0) {
    const o=new Mesh(g,m);o.position.set(x,y,z);parent.add(o);
    resources.add(g);resources.add(m);
    return o;
  }
  function print(w,h,paint) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    paint(canvas.getContext('2d'));
    const map=new CanvasTexture(canvas);
    map.colorSpace='srgb';map.anisotropy=4;
    resources.add(map);return map;
  }
  const uniforms={ratio:{value:1},time:{value:0},read:{value:0},pointer:{value:0},travel:{value:0}};
  const backdrop=new Shader({
    depthTest:false,depthWrite:false, uniforms,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,.99999,1.);}',
    fragmentShader:'varying vec2 v; uniform float ratio,time,read,pointer,travel;\n'+fragmentShader
  });
  const bg=mesh(root,quad(2,2),backdrop);
  bg.frustumCulled=false;bg.renderOrder=-10;
  function layout(t,time,size,camera) {
    const ratio=size.width/size.height, spread=smooth(.89,1.42,ratio);
    const read=smooth(1.05,1.95,t), show=smooth(.15,1.0,t);
    const compact=(1-smooth(485,735,size.height))*(1-spread);
    const pointer=Math.max(-.09,Math.min(.09,camera.position.x-.058+.054*smooth(0,4.4,t)));
    const u=uniforms;
    u.ratio.value=ratio;u.time.value=time;u.read.value=read;u.pointer.value=pointer;u.travel.value=show;
    // One rig unit is a fraction of the projected viewport, not a pixel.
    const distance=camera.position.z;
    const height=2*Math.tan(camera.fov*Math.PI/360)*distance;
    forward.set(0,0,-distance).applyQuaternion(camera.quaternion).add(camera.position);
    rig.position.copy(forward);
    rig.position.x+=height*ratio*(.007+.165*spread)-pointer*.32;
    rig.position.y+=height*(.157-.123*spread+.03*compact+.045*read);
    // Reserve the outer edge of the frame as the composition moves right on tablets.
    const fit=Math.min(.91,ratio*(.875-.325*spread),.56+.35*spread,.68-.34*compact+.24*spread);
    rig.scale.setScalar(height*fit*(.84+.16*show+.066*read));
    rig.rotation.y=-pointer*1.1;
    return {read,show,spread,ratio,compact};
  }
  return {root,rig,mesh,print,layout,get disposed(){return ended},
    dispose(){ended=true;resources.forEach(r=>r.dispose());resources.clear();}};
}
