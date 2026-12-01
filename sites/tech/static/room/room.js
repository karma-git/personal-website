import * as T from './vendor/three.module.min.js';
import {devices} from './devices.js';
import {notebooks} from './notebooks.js';
import {setupAudio} from './sound.js';

const canvas=document.querySelector('canvas'), status=document.querySelector('#status');
setupAudio(document.querySelector('#sound'),status);
try { buildRoom(); } catch(error) {
  console.error(error);
  status.textContent='3D unavailable on this device. Open Reading view to explore the site.';
}

function buildRoom() {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.28;
  const scene=new T.Scene(), camera=new T.OrthographicCamera();
  const colors=new Map();
  function material(value) {
    if(typeof value !== 'string') return value;
    if(!colors.has(value)) colors.set(value,new T.MeshStandardMaterial({color:value,roughness:.72}));
    return colors.get(value);
  }
  function mesh(parent,geometry,color,x,y,z) {
    const m=new T.Mesh(geometry,material(color));
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function box(p,x,y,z,w,h,d,c){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);}
  function group(p,x,y,z,rotation=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=rotation;return g;}
  function cyl(p,x,y,z,r,h,c){return mesh(p,new T.CylinderGeometry(r,r,h,18),c,x,y,z);}
  function label(p,x,y,z,w,h,draw) {
    const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(100,Math.round(768*h/w));
    const ctx=cv.getContext('2d');ctx.scale(cv.width/768,cv.height/(768*h/w));draw(ctx,768,768*h/w);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);p.add(m);return m;
  }
  function paint(bg,ink,lines) {return (c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textBaseline='middle';
    c.font='900 italic '+Math.min(h*.72/lines.length,w/(Math.max(...lines.map(s=>s.length))*.61))+'px sans-serif';
    lines.forEach((s,i)=>c.fillText(s,w*.06,h*(i+.55)/lines.length,w*.90));
  };}
  function check(c,w,h){const tile=w/18;for(let i=0;i<18;i++)for(let j=0;j<h/tile;j++){c.fillStyle=(i+j)%2?'#222225':'#ece4d3';c.fillRect(i*tile,j*tile,tile+1,tile+1);}}
  const ink='#222429',steel='#4d5356',cream='#d8cdad',red='#aa3b36',wood='#946647';
  box(scene,0,-.17,0,10.3,.34,7.3,ink);
  for(let i=0;i<18;i++)box(scene,0,-.02,-3.38+i*.395,10,.12,.385,['#82624e','#95705b','#896953','#977761'][i%4]);
  box(scene,0,2.4,-3.55,10.2,4.84,.16,'#80776d');
  box(scene,-5.05,2.4,0,.16,4.84,7.2,'#626565');
  box(scene,0,.17,-3.42,10,.24,.14,ink);box(scene,-4.94,.17,0,.14,.24,7,ink);
  const side=group(scene,-4.94,0,0,Math.PI/2);
  // A night window with individual lit apartments behind the mullions.
  box(side,-.45,3.04,.04,4.3,2.85,.13,ink);
  label(side,-.45,3.04,.12,4.13,2.69,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d2138');g.addColorStop(1,'#986f78');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#ffdcaa';c.beginPath();c.arc(w*.76,h*.23,18,0,7);c.fill();
    for(let i=0;i<14;i++){const y=h*(.38+.25*Math.sin(i*42));c.fillStyle='#2d3242';c.fillRect(i*57,y,55,h);for(let n=0;n<21;n++)if((i*3+n*5)%7<3){c.fillStyle='#cda67e';c.fillRect(i*57+7+n%3*14,y+12+Math.floor(n/3)*22,6,9);}}
  });
  box(side,-.45,3.04,.15,.07,2.7,.07,ink);box(side,-.45,3.0,.15,4.15,.06,.07,ink);
  box(side,-.45,1.62,.22,4.5,.12,.45,wood);
  const posters=group(scene,-2.36,3.06,-3.44);
  label(posters,-.65,0,0,1.53,2.13,paint('#bb473d','#f4e3bf',['NO','SLEEP','CLUB'])).rotation.z=.055;
  label(posters,.87,.13,.01,1.28,1.72,paint('#ded6b9','#27262b',['DIY','OR','DIE'])).rotation.z=-.047;
  label(posters,.83,-.93,.02,1.15,.28,check);
  const desk=group(scene,-3.62,0,.55,Math.PI/2),top=group(desk,0,1.55,0);
  for(const x of [-1.76,1.76]){
    box(desk,x,.14,0,.27,.15,1.34,ink);box(desk,x,.78,0,.20,1.21,.26,steel);
    box(top,x,-.38,0,.15,.73,.19,ink);
  }
  box(top,0,0,0,4.6,.15,1.62,wood);box(top,1.50,-.11,.75,.43,.12,.16,ink);
  const clickTargets=[];
  function target(object,action,title){object.userData={action,title};clickTargets.push(object);}
  const go=path=>()=>window.top.location.assign(path);
  function laptop(x,body,mac) {
    const g=group(top,x,.105,.15,mac?-.15:.12);
    box(g,0,0,0,1.13,.052,.77,body);
    for(let i=0;i<4;i++)for(let j=0;j<11;j++)box(g,-.44+j*.088,.033,-.18+i*.072,.070,.012,.046,mac?ink:'#477753');
    box(g,0,.031,.23,.34,.009,.16,mac?'#999ea1':'#383c40');
    const lid=group(g,0,.033,-.36);lid.rotation.x=-.14;box(lid,0,.365,0,1.13,.73,.047,body);
    label(lid,0,.368,.025,1.04,.62,mac?(c,w,h)=>{const a=c.createLinearGradient(0,h,w,0);a.addColorStop(0,'#1d293c');a.addColorStop(.4,'#a46b98');a.addColorStop(.65,'#efb388');a.addColorStop(1,'#425f82');c.fillStyle=a;c.fillRect(0,0,w,h);}:paint('#101c18','#94e8a4',['~ / workbench','$ kubectl get pods','cluster   ready','_']));
    target(g,go('/tech'),mac?'MacBook · Engineering notes':'Razer · Engineering notes');
  }
  laptop(-.77,ink,false);laptop(.61,'#b6b9bb',true);
  const pi=group(top,1.70,.13,.34);box(pi,0,0,0,.45,.065,.30,'#337753');box(pi,0,.046,0,.11,.05,.11,ink);
  for(let i=0;i<2;i++)box(pi,.17,.073,i*.13-.067,.12,.1,.10,'#c7c5b7');
  for(let i=0;i<12;i++)box(pi,-.17+i*.026,.054,-.11,.015,.045,.02,'#c3aa67');
  target(pi,go('/docs/intro'),'Raspberry Pi · Knowledge base');
  const nas=group(top,-1.85,.39,-.07);box(nas,0,0,0,.63,.64,.65,ink);
  for(let i=0;i<4;i++){box(nas,-.224+i*.148,0,.337,.118,.51,.025,steel);box(nas,-.224+i*.148,.175,.352,.043,.018,.012,'#8de597');}
  target(nas,go('/docs/intro'),'NAS · Knowledge base');
  const books=group(top,-1.80,.09,.55,-.08);
  const reader=notebooks({parent:books,box,group,target,camera,render});
  // Low media console and freestanding television.
  const media=group(scene,1.23,0,-2.64);
  for(const x of [-1.72,1.72])box(media,x,.24,0,.16,.42,.66,ink);
  box(media,0,.85,0,4.08,.16,.94,wood);box(media,0,.38,0,4.08,.12,.94,wood);
  for(const x of [-1.95,-.50,.62,1.95])box(media,x,.60,0,.10,.46,.91,wood);
  for(let i=0;i<8;i++)box(media,-1.76+i*.13,.60,.16,.09,.31,.48,[cream,ink,red][i%3]);
  const tv=group(media,-.30,1.99,0);box(tv,0,0,0,2.69,1.55,.14,ink);
  const screenOff=label(tv,0,.008,.075,2.55,1.38,paint('#161a20','#716d6c',['STANDBY']));
  const showChannels=()=>viewer.open('tv');
  for(const x of [-.85,.85])box(media,x,1.07,0,.13,.30,.23,ink);
  const ps=group(media,1.43,1.39,.06);box(ps,0,0,0,.19,.88,.40,ink);
  for(const sign of [-1,1])box(ps,sign*.107,.02,0,.055,.94,.46,'#dedeca').rotation.z=-sign*.05;
  box(ps,0,.32,.21,.08,.026,.008,'#60a9e3');
  const pad=group(media,.82,.99,.31);box(pad,0,0,0,.35,.08,.18,cream);for(const x of [-.13,.13])box(pad,x,-.008,.07,.095,.08,.16,cream).rotation.y=x;
  // Shaped decks with rounded tips, trucks, wheels and bindings.
  function board(x,y,length,width,angle,snow) {
    const g=group(scene,x,y,-3.37);g.rotation.z=angle;
    const s=new T.Shape(),r=width/2,a=length/2-r;
    s.moveTo(-r,-a);s.absarc(0,-a,r,Math.PI,2*Math.PI,false);s.lineTo(r,a);s.absarc(0,a,r,0,Math.PI,false);s.closePath();
    mesh(g,new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:2,steps:1}),snow?'#d7cdb7':'#b24133',0,0,0);
    label(g,0,0,.098,width*.90,length*.30,snow?check:paint('#242327','#f2dec1',['OFF','DUTY']));
    for(const k of [-1,1]){box(g,0,k*length*.28,.14,width*.57,.13,.11,ink);
      if(!snow)for(const j of [-1,1])box(g,j*width*.35,k*length*.28,.20,.10,.15,.14,cream);
      else box(g,0,k*length*.28,.23,width*.36,.24,.13,steel).rotation.z=k*.22;}
    return g;
  }
  board(3.12,2.95,2.0,.48,-.17,false);const snowboard=board(4.10,2.7,3.50,.56,-.14,true);
  // Camera on a small side table in the foreground.
  const table=group(scene,2.58,0,1.65,-.22);
  for(const x of [-.55,.55])for(const z of [-.36,.36])box(table,x,.42,z,.09,.84,.09,ink);
  box(table,0,.86,0,1.42,.12,.99,wood);
  const photo=group(table,0,1.15,0,-.10);
  box(photo,0,0,0,.72,.38,.32,ink);box(photo,0,.153,0,.72,.08,.32,'#b4b1a3');
  box(photo,-.08,.24,-.02,.23,.12,.20,steel);
  const lens=cyl(photo,.04,-.01,.22,.15,.27,steel);lens.rotation.x=Math.PI/2;
  const glass=cyl(photo,.04,-.01,.36,.115,.018,'#263f48');glass.rotation.x=Math.PI/2;
  const lcd=box(photo,-.05,-.015,-.165,.51,.29,.012,'#171d20');
  cyl(photo,.22,.21,.03,.045,.045,steel);
  const dial=cyl(photo,.273,-.022,-.175,.041,.018,steel);dial.rotation.x=Math.PI/2;
  for(const x of [.22,.30])box(photo,x,.066,-.174,.047,.021,.014,steel);
  for(let i=0;i<5;i++)box(photo,.28,-.091-i*.012,-.167,.081,.004,.012,ink);
  const viewer=devices({camera,render,canvas,tvScreen:screenOff,photo,lcd,snowboard});
  target(photo,()=>viewer.open('photo'),'Camera · Browse pictures');
  target(snowboard,()=>viewer.open('snow'),'Snowboard · Watch clip');
  const rug=label(scene,.1,.055,.80,3.8,2.35,check);rug.rotation.x=-Math.PI/2;rug.rotation.z=.06;
  // Drum stool with chrome legs in front of the laptops.
  const stool=group(scene,-1.76,0,.42);cyl(stool,0,.80,0,.46,.16,ink);
  cyl(stool,0,.43,0,.065,.64,steel);for(let i=0;i<3;i++){const leg=group(stool,0,0,0,i*Math.PI*2/3);box(leg,0,.15,.20,.07,.08,.48,steel);}
  scene.add(new T.HemisphereLight('#e5deed','#87624e',1.8));
  const sun=new T.DirectionalLight('#ffddac',3.3);sun.position.set(2,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.normalBias=.018;scene.add(sun);
  const rim=new T.PointLight('#eb7374',30,10);rim.position.set(3.8,3,-1.4);scene.add(rim);
  let angle=.69,pitch=.50,desiredHeight=1.55,pointer=null;
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/Math.max(1,h);
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const view=Math.max(10.9,14/aspect)/(1+.65*reader.progress);
    Object.assign(camera,{left:-view*aspect/2,right:view*aspect/2,top:view/2,bottom:-view/2,near:.1,far:90});camera.updateProjectionMatrix();
    camera.position.set(20*Math.sin(angle)*Math.cos(pitch),1.85+20*Math.sin(pitch),20*Math.cos(angle)*Math.cos(pitch));
    camera.lookAt(0,1.85,0);viewer.pose(aspect,view);reader.pose();renderer.render(scene,camera);viewer.align();
  }
  const ray=new T.Raycaster();
  function hit(e){const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
    let obj=ray.intersectObjects(clickTargets,true)[0]?.object;while(obj&&!obj.userData.action)obj=obj.parent;return obj?.userData;}
  canvas.onpointerdown=e=>{if(reader.active||viewer.active)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,moved:false};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(reader.active||viewer.active)return;if(!pointer){const item=hit(e);status.textContent=item?.title||'';canvas.style.cursor=item?'pointer':'grab';return;}
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.moved ||= Math.hypot(dx,dy)>5;
    angle=T.MathUtils.clamp(pointer.angle-dx*.006,.08,1.46);pitch=T.MathUtils.clamp(pointer.pitch+dy*.004,.24,.94);status.textContent='';render();};
  canvas.onpointerup=e=>{if(pointer&&!pointer.moved)hit(e)?.action();pointer=null;};
  canvas.onpointercancel=()=>{pointer=null;};
  canvas.onpointerleave=()=>{status.textContent='';};
  document.querySelector('#reset').onclick=()=>{angle=.69;pitch=.50;render();};
  let liftFrame=0;
  document.querySelector('#lift').onclick=e=>{desiredHeight=desiredHeight===1.55?2.12:1.55;e.target.textContent=desiredHeight>2?'Lower desk ↓':'Raise desk ↑';
    cancelAnimationFrame(liftFrame);function step(){top.position.y+=(desiredHeight-top.position.y)*.16;render();if(Math.abs(desiredHeight-top.position.y)>.005)liftFrame=requestAnimationFrame(step);}step();};
  target(tv,showChannels,'TV · Channel select');
  target(ps,showChannels,'PlayStation · Power on TV');
  target(pad,showChannels,'Controller · Channel select');
  new ResizeObserver(render).observe(canvas);render();
}
