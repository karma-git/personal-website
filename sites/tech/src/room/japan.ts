import * as T from './vendor/three.module.min.js';
import {hokusai} from './media.js';
import type {Paint,SceneTools} from './scene-types.js';

export const fuji:Paint=(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#83adc3');sky.addColorStop(.68,'#ffe6c4');sky.addColorStop(1,'#ffa06a');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#dd4731';c.beginPath();c.arc(.747*w,.29*h,h*.169,0,7);c.fill();
  const shape=(color:string,points:number[][])=>{
    c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x*w,y*h);c.closePath();c.fill();
  };
  shape('#355179',[[0,.77],[.22,.56],[.4,.205],[.49,.208],[.665,.54],[1,.78],[1,1],[0,1]]);
  shape('#607899',[[0,.8],[.4,.205],[.454,.205],[.35,.565],[.424,.42],[.327,.73]]);
  shape('#fffcdf',[[.23,.54],[.4,.205],[.433,.22],[.452,.204],[.49,.208],[.65,.523],[.51,.373],[.536,.49],[.46,.334],[.434,.425],[.439,.322],[.34,.546],[.362,.418]]);
  for(let j=0;j<4;j++){
    const points=[[0,1]];
    for(let k=0;k<=60;k++)points.push([k/60,.675+.071*j+.043*Math.sin(.165*k+j)+.016*Math.cos(k*11)]);
    shape(['#829695','#516976','#354b59','#1e3239'][j],[...points,[1,1]]);
  }
  for(let k=0;k<6;k++){
    const x=89+24*k,y=116-6*k+13*Math.sin(k);
    c.strokeStyle='#1c2936';c.lineWidth=2;c.beginPath();c.moveTo(x-9,y-4);c.lineTo(x,y);c.lineTo(x+7,y-7);c.stroke();
  }
};

export function japan(root:T.Group,wall:T.Group,sky:T.Group,{mesh,box,cyl,group,label}:Pick<SceneTools,'box'|'mesh'|'group'|'cyl'|'label'>,render:()=>void){
  const cedar='#54281a',ink='#1c2730',red='#bc301e';
  for(const x of [-2.05,-1.69,1.67,2.05])box(sky,x,0,.065,.057,2.76,.067,cedar);
  for(const y of [-1.34,-1.08,1.16,1.34])box(sky,0,y,.07,4.2,.047,.062,cedar);
  for(const x of [-4.78,-.46,2.352,4.62,6.81])box(root,x,2.4,-3.412,.104,4.82,.095,cedar);
  for(const y of [.23,4.62])box(root,1,y,-3.399,11.8,.118,.15,cedar);
  box(wall,0,.033,0,4.06,2.797,.108,ink);
  box(wall,0,.033,.062,3.966,2.699,.025,'#e6c591');
  // Katsushika Hokusai, Under the Wave off Kanagawa, ca. 1830–32.
  // The Metropolitan Museum of Art, JP1847, Public Domain (Open Access).
  // https://www.metmuseum.org/art/collection/search/45434
  // Keep the landscape in the frame when the media host disallows WebGL reads.
  const art=label(wall,0,.033,.087,3.84,2.581,fuji);
  new T.TextureLoader().setCrossOrigin('anonymous').load(hokusai,print=>{
    print.colorSpace=T.SRGBColorSpace;
    print.anisotropy=4;
    art.material.map?.dispose();
    art.material.map=print;
    art.material.toneMapped=false;
    art.material.needsUpdate=true;
    requestAnimationFrame(render);
  });
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    const x=-3.44+2.94*j,z=-2.606+1.732*k;
    box(root,x,.051,z,2.934,.018,1.726,ink);
    box(root,x,.062,z,2.895,.011,1.633,(j+k)%2?'#b8aa72':'#c6b886');
  }
  const lamp=group(root,5.97,0,.08);
  const paper=new T.MeshBasicMaterial({color:'#ffdf9a',toneMapped:false});
  cyl(lamp,0,.133,0,.42,.15,cedar);
  cyl(lamp,0,1.122,0,.352,1.79,paper);
  for(let j=0;j<16;j++)cyl(lamp,0,.22+j*.12,0,.356,j%15?.012:.072,cedar);
  for(let j=0;j<6;j++)cyl(lamp,.35*Math.sin(j*Math.PI/3),1.12,.35*Math.cos(j*Math.PI/3),.015,1.84,cedar);
  const light=new T.PointLight('#ff9e38',7,4);light.position.y=1.2;lamp.add(light);
  const tree=group(root,4.12,0,-1.28);
  cyl(tree,0,.265,0,.448,.398,ink);cyl(tree,0,.465,0,.48,.082,red);
  const twig=(points:number[][],r:number)=>mesh(tree,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z))),16,r,8),cedar,0,0,0);
  twig([[0,.44,0],[-.16,1.04,0],[.22,1.63,0],[.1,2.29,0]],.081);
  for(const [x,y,z] of [[-.67,1.59,.13],[.78,1.854,-.1],[.054,2.388,0]]){
    twig([[.07,1.42,0],[.61*x,y-.26,z],[x,y,z]],.042);
    for(let j=0;j<23;j++){
      const leaf=mesh(tree,new T.IcosahedronGeometry(.221,0),['#be291a','#e54b20','#911322','#de6b27'][j%4],x+.5*Math.sin(j*4.22),y+.167*Math.cos(j*2.83),z+.34*Math.cos(j*4.22));
      leaf.scale.set(1.04,.46,.91);leaf.rotation.z=.31*Math.sin(j);
    }
  }
  label(root,.93,3.61,-3.32,2.76,1.07,(c,w,h)=>{
    c.fillStyle='#f6e5bb';c.fillRect(0,0,w,h);c.fillStyle='#b72916';c.beginPath();c.arc(w*.69,h*.5,h*.312,0,7);c.fill();
    c.strokeStyle='#1e2732';c.lineCap='round';
    for(let j=0;j<8;j++){
      c.lineWidth=16-j;c.beginPath();c.arc(w*.38,h*.51,92+j*3,-1+j*.12,4.61);c.stroke();
    }
  });
}
