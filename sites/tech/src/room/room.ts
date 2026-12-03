import {trackRoomEvent} from './analytics.js';
import {requireElement} from './dom.js';
import {catPerches,catViewer} from './cats.js';
import {afterHoursPoster,profileBoard} from './profile-board.js';
import {filmGear} from './film-gear.js';
import * as T from './vendor/three.module.min.js';
import {devices} from './devices.js';
import {blogTerminal} from './blog-terminal.js';
import {cvTerminal} from './cv-terminal.js';
import {musicPlayer} from './music-player.js';
import type {Paint} from './scene-types.js';

interface RoomPointer {
  id: number;
  x: number;
  y: number;
  angle: number;
  pitch: number;
  moved: boolean;
}

interface RoomTarget {
  action(): void;
  title: string;
}

const canvas=requireElement<HTMLCanvasElement>('canvas'), status=requireElement('#status');
requireElement('#reading-view').addEventListener('click', () => trackRoomEvent({event: 'reading_view_open'}));
const music=musicPlayer(canvas,requireElement<HTMLButtonElement>('#sound'));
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
  const colors = new Map<string, T.MeshStandardMaterial>();
  function material(value: string | T.Material): T.Material {
    if (typeof value !== 'string') return value;
    const cached = colors.get(value);
    if (cached) return cached;
    const color = new T.MeshStandardMaterial({color: value, roughness: .72});
    colors.set(value, color);
    return color;
  }
  function mesh(parent: T.Object3D,geometry: T.BufferGeometry,color: string | T.Material,x: number,y: number,z: number) {
    const m=new T.Mesh(geometry,material(color));
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function box(p: T.Object3D,x: number,y: number,z: number,w: number,h: number,d: number,c: string | T.Material){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);}
  function group(p: T.Object3D,x: number,y: number,z: number,rotation=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=rotation;return g;}
  function cyl(p: T.Object3D,x: number,y: number,z: number,r: number,h: number,c: string | T.Material){return mesh(p,new T.CylinderGeometry(r,r,h,18),c,x,y,z);}
  function label(p: T.Object3D,x: number,y: number,z: number,w: number,h: number,draw: Paint) {
    const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(100,Math.round(768*h/w));
    const ctx=cv.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.scale(cv.width/768,cv.height/(768*h/w));draw(ctx,768,768*h/w);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);p.add(m);return m;
  }
  function paint(bg: string,ink: string,lines: string[]): Paint {return (c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textBaseline='middle';
    c.font='900 italic '+Math.min(h*.72/lines.length,w/(Math.max(...lines.map(s=>s.length))*.61))+'px sans-serif';
    lines.forEach((s,i)=>c.fillText(s,w*.06,h*(i+.55)/lines.length,w*.90));
  };}
  function check(c: CanvasRenderingContext2D,w: number,h: number){const tile=w/18;for(let i=0;i<18;i++)for(let j=0;j<h/tile;j++){c.fillStyle=(i+j)%2?'#222225':'#ece4d3';c.fillRect(i*tile,j*tile,tile+1,tile+1);}}
  const ink='#222429',steel='#4d5356',cream='#d8cdad',red='#aa3b36',wood='#946647';
  const roomCenter = .94;
  const roomWidth = 12.18;
  box(scene,roomCenter,-.17,0,roomWidth,.34,7.3,ink);
  for(let i=0;i<18;i++)box(scene,roomCenter,-.02,-3.38+i*.395,roomWidth-.3,.12,.385,['#82624e','#95705b','#896953','#977761'][i%4]);
  box(scene,roomCenter,2.4,-3.55,roomWidth-.1,4.84,.16,'#80776d');
  box(scene,-5.05,2.4,0,.16,4.84,7.2,'#626565');
  box(scene,roomCenter,.17,-3.42,roomWidth-.3,.24,.14,ink);box(scene,-4.94,.17,0,.14,.24,7,ink);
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
  const desk=group(scene,-3.62,0,.55,Math.PI/2),top=group(desk,0,1.55,0);
  for(const x of [-1.76,1.76]){
    box(desk,x,.14,0,.27,.15,1.34,ink);box(desk,x,.78,0,.20,1.21,.26,steel);
    box(top,x,-.38,0,.15,.73,.19,ink);
  }
  box(top,0,0,0,4.6,.15,1.62,wood);
  const liftControl=group(top,1.49,-.09,.84);
  box(liftControl,0,0,0,.46,.17,.19,ink);
  label(liftControl,0,.004,.098,.42,.14,paint('#252633','#e4d7ff',['↕  HEIGHT']));

  const clickTargets: T.Object3D[]=[];
  function target(object: T.Object3D,action: () => void,title: string){object.userData={action,title};clickTargets.push(object);}
  const textureLoader=new T.TextureLoader();
  function loadPanelImage(parent: T.Object3D,x: number,y: number,z: number,width: number,height: number,url: string,background: string){
    const backing=label(parent,x,y,z,width,height,(ctx,w,h)=>{
      ctx.fillStyle=background;
      ctx.fillRect(0,0,w,h);
    });
    textureLoader.load(url,texture=>{
      const aspect=texture.image.naturalWidth/texture.image.naturalHeight;
      const imageWidth=Math.min(width,height*aspect);
      const imageHeight=imageWidth/aspect;
      texture.colorSpace=T.SRGBColorSpace;
      texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      const image=new T.Mesh(new T.PlaneGeometry(imageWidth,imageHeight),
        new T.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false}));
      image.position.copy(backing.position);
      image.position.z+=.001;
      parent.add(image);
      render();
    },undefined,()=>{});
  }
  const pinboard=group(scene,-2.36,3.10,-3.43);
  const pinboardControls=requireElement('#pinboard-controls');
  const leavePinboard=requireElement('#leave-pinboard');
  let pinboardActive=false, pinboardZoom=0, pinboardFrame=0;
  const firstProfileTarget=clickTargets.length;
  profileBoard(pinboard, {group,box,cyl,label,loadPanelImage,target,zoom:openPinboard,isZoomed:()=>pinboardZoom===1});
  const profileTargets=clickTargets.slice(firstProfileTarget);

  function animatePinboard(destination: number, done?: () => void) {
    cancelAnimationFrame(pinboardFrame);
    const start=performance.now(), initial=pinboardZoom;
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 560;
    function tick(now: number) {
      const elapsed=Math.min(1,(now-start)/duration);
      pinboardZoom=T.MathUtils.lerp(initial,destination,elapsed*elapsed*(3-2*elapsed));
      render();
      if(elapsed<1) pinboardFrame=requestAnimationFrame(tick);
      else done?.();
    }
    pinboardFrame=requestAnimationFrame(tick);
  }

  function openPinboard() {
    if(pinboardActive||viewer.active)return;
    pinboardActive=true;
    document.body.classList.add('zooming-pinboard');
    pinboardControls.hidden=false;
    leavePinboard.focus();
    animatePinboard(1);
  }

  function closePinboard() {
    animatePinboard(0,()=>{
      pinboardActive=false;
      document.body.classList.remove('zooming-pinboard');
      pinboardControls.hidden=true;
      canvas.focus({preventScroll:true});
      render();
    });
  }

  leavePinboard.addEventListener('click',closePinboard);
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&pinboardActive)closePinboard();
  });
  const cv=cvTerminal(canvas),blog=blogTerminal(canvas);
  const perches=catPerches(top,{group,box,cyl,mesh,target},id=>cats.open(id));
  const cats=catViewer({canvas,camera,render,perches,available:()=>!viewer.active&&!pinboardActive});
  function laptop(x: number,body: string,mac: boolean) {
    const g=group(top,x,.105,.15,mac?-.15:.12);
    box(g,0,0,0,1.13,.052,.77,body);
    for(let i=0;i<4;i++)for(let j=0;j<11;j++)box(g,-.44+j*.088,.033,-.18+i*.072,.070,.012,.046,mac?ink:'#477753');
    box(g,0,.031,.23,.34,.009,.16,mac?'#999ea1':'#383c40');
    const lid=group(g,0,.033,-.36);lid.rotation.x=-.14;box(lid,0,.365,0,1.13,.73,.047,body);
    const screen=label(lid,0,.368,.025,1.04,.62,mac
      ?paint('#181727','#d1c5ff',['~/cv  ❯','Work experience','Open résumé →'])
      :paint('#101925','#8ddcff',['KALI LINUX','$ ls ~/tech-blog','Read articles →']));
    target(g,()=>openLaptop(screen,mac?cv:blog),mac?'MacBook · Open CV':'Razer · Open Tech Blog');
    return screen;
  }
  const razerScreen=laptop(-.77,ink,false);
  const macbookScreen=laptop(.61,'#b6b9bb',true);
  function openLaptop(screen: T.Object3D,terminal: {open(x: number, y: number): void}){
    const rect=canvas.getBoundingClientRect();
    const point=screen.getWorldPosition(new T.Vector3()).project(camera);
    terminal.open(rect.left+(1+point.x)*rect.width/2,rect.top+(1-point.y)*rect.height/2);
  }
  const ipod=group(top,-.04,.082,.55,-.24);
  box(ipod,0,.026,0,.26,.061,.41,'#e4dbcb');
  box(ipod,0,.058,-.085,.211,.008,.163,'#222e42');
  const ipodDisplay=label(ipod,0,.064,-.085,.193,.145,paint('#a8d7f0','#233549',['♫']));
  ipodDisplay.rotation.x=-Math.PI/2;
  cyl(ipod,0,.057,.086,.084,.013,'#57758a');
  cyl(ipod,0,.066,.086,.038,.010,'#e4dbcb');
  target(ipod,()=>openLaptop(ipod,music),'iPod · Music player');
  const pi=group(top,1.70,.13,.34);box(pi,0,0,0,.45,.065,.30,'#337753');box(pi,0,.046,0,.11,.05,.11,ink);
  for(let i=0;i<2;i++)box(pi,.17,.073,i*.13-.067,.12,.1,.10,'#c7c5b7');
  for(let i=0;i<12;i++)box(pi,-.17+i*.026,.054,-.11,.015,.045,.02,'#c3aa67');
  const nas=group(top,-1.85,.39,-.07);box(nas,0,0,0,.63,.64,.65,ink);
  for(let i=0;i<4;i++){box(nas,-.224+i*.148,0,.337,.118,.51,.025,steel);box(nas,-.224+i*.148,.175,.352,.043,.018,.012,'#8de597');}
  const phone=group(nas,0,.33,.06,-.12);
  box(phone,0,0,0,.50,.032,.27,'#c4bcb4');
  box(phone,0,.019,0,.482,.008,.252,'#141921');
  label(phone,.012,.024,0,.415,.210,paint('#233854','#c6ecff',['▶'])).rotation.x=-Math.PI/2;
  // Low media console and freestanding television.
  const media=group(scene,1.23,0,-2.64);
  for(const x of [-1.72,1.72])box(media,x,.24,0,.16,.42,.66,ink);
  box(media,0,.85,0,4.08,.16,.94,wood);box(media,0,.38,0,4.08,.12,.94,wood);
  for(const x of [-1.95,-.50,.62,1.95])box(media,x,.60,0,.10,.46,.91,wood);
  for(let i=0;i<8;i++)box(media,-1.76+i*.13,.60,.16,.09,.31,.48,[cream,ink,red][i%3]);
  const tv=group(media,-.30,1.99,0);box(tv,0,0,0,2.69,1.55,.14,ink);
  afterHoursPoster(group(scene,.93,3.61,-3.43),{box,label});
  const screenOff=label(tv,0,.008,.075,2.55,1.38,paint('#161a20','#716d6c',['STANDBY']));
  const showChannels=()=>viewer.open('tv');
  for(const x of [-.85,.85])box(media,x,1.07,0,.13,.30,.23,ink);
  const ps=group(media,1.43,1.39,.06);box(ps,0,0,0,.19,.88,.40,ink);
  for(const sign of [-1,1])box(ps,sign*.107,.02,0,.055,.94,.46,'#dedeca').rotation.z=-sign*.05;
  box(ps,0,.32,.21,.08,.026,.008,'#60a9e3');
  const pad=group(media,.82,.99,.31);box(pad,0,0,0,.35,.08,.18,cream);for(const x of [-.13,.13])box(pad,x,-.008,.07,.095,.08,.16,cream).rotation.y=x;
  // Shaped decks with rounded tips, trucks, wheels and bindings.
  function board(x: number,y: number,length: number,width: number,angle: number,snow: boolean) {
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
  filmGear(group(scene,3.52,3.32,-3.40), {group,box,cyl,label,paint});
  const skateboard=board(5.02,2.95,2.0,.48,-.17,false);
  const snowboard=board(6.00,2.7,3.50,.56,-.14,true);
  // The couch faces the TV, with the low table between them.
  const sofa=group(scene,media.position.x+tv.position.x,0,2.38);
  const upholstery='#374f50', cushions='#567072';
  box(sofa,0,.26,0,3.04,.36,1.21,upholstery);
  box(sofa,0,.71,.48,2.98,.65,.25,upholstery).rotation.x=.095;
  for(const x of [-1.34,1.34]){
    box(sofa,x,.60,-.045,.34,.43,1.13,upholstery);
    box(sofa,x,.817,-.04,.36,.065,1.11,cushions);
    for(const z of [-.42,.42])box(sofa,x,.07,z,.12,.14,.12,ink);
  }
  for(const x of [-.79,0,.79]){
    box(sofa,x,.48,-.17,.77,.17,.77,cushions);
    box(sofa,x,.755,.30,.76,.53,.17,cushions).rotation.x=.13;
  }
  box(sofa,-.91,.735,.02,.37,.31,.14,'#bf865d').rotation.z=-.20;
  box(sofa,.89,.728,.046,.33,.31,.14,'#d7c6a9').rotation.z=.15;

  const table=group(scene,sofa.position.x,0,.50);
  for(const x of [-.76,.76])for(const z of [-.33,.33])box(table,x,.23,z,.09,.46,.09,ink);
  box(table,0,.49,0,1.86,.11,.93,wood);
  box(table,0,.50,0,1.88,.038,.95,'#b2825d');
  const viewer=devices({camera,render,canvas,tvScreen:screenOff,phone});
  const showPhone=()=>viewer.open('phone');
  target(phone,showPhone,'Phone · Clips');
  target(snowboard,showPhone,'Snowboard · Watch clip');
  const showLongboarding=()=>viewer.open('phone','skate');
  target(skateboard,showLongboarding,'Skateboard · Watch clip');
  const rug=label(scene,sofa.position.x,.055,.65,3.9,2.68,check);rug.rotation.x=-Math.PI/2;rug.rotation.z=.06;
  // Drum stool with chrome legs in front of the laptops.
  const stool=group(scene,-1.76,0,.42);cyl(stool,0,.80,0,.46,.16,ink);
  cyl(stool,0,.43,0,.065,.64,steel);for(let i=0;i<3;i++){const leg=group(stool,0,0,0,i*Math.PI*2/3);box(leg,0,.15,.20,.07,.08,.48,steel);}
  scene.add(new T.HemisphereLight('#e5deed','#87624e',1.8));
  const sun=new T.DirectionalLight('#ffddac',3.3);sun.position.set(2,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.normalBias=.018;scene.add(sun);
  const rim=new T.PointLight('#eb7374',30,10);rim.position.set(3.8,3,-1.4);scene.add(rim);
  const sittingHeight=1.55,standingHeight=2.12;
  let angle=.69,pitch=.50,desiredHeight=sittingHeight;
  let pointer: RoomPointer | null = null;
  let liftFrame=0;
  function toggleDesk(){
    desiredHeight=desiredHeight===sittingHeight?standingHeight:sittingHeight;
    liftControl.userData.title=desiredHeight===standingHeight?'Desk controls · Lower desk':'Desk controls · Raise desk';
    status.textContent=liftControl.userData.title;
    cancelAnimationFrame(liftFrame);
    function step(){
      const remaining=desiredHeight-top.position.y;
      if(Math.abs(remaining)<.005||matchMedia('(prefers-reduced-motion: reduce)').matches){
        top.position.y=desiredHeight;
      }else{
        top.position.y+=remaining*.16;
        liftFrame=requestAnimationFrame(step);
      }
      render();
    }
    step();
  }
  target(liftControl,toggleDesk,'Desk controls · Raise desk');
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/Math.max(1,h);
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const roomView=Math.max(11.6,15.5/aspect);
    const view=T.MathUtils.lerp(roomView,Math.max(3.35,3.40/aspect),pinboardZoom);
    Object.assign(camera,{left:-view*aspect/2,right:view*aspect/2,top:view/2,bottom:-view/2,near:T.MathUtils.lerp(.1,4.85,pinboardZoom),far:90});camera.updateProjectionMatrix();
    camera.position.set(roomCenter+20*Math.sin(angle)*Math.cos(pitch),1.85+20*Math.sin(pitch),20*Math.cos(angle)*Math.cos(pitch));
    const focus=new T.Vector3(roomCenter,1.85,0).lerp(pinboard.position,pinboardZoom);
    camera.position.lerp(new T.Vector3(pinboard.position.x,pinboard.position.y,pinboard.position.z+6),pinboardZoom);
    camera.lookAt(focus);viewer.pose(aspect,view,roomCenter);cats.pose(aspect,view,focus);renderer.render(scene,camera);viewer.align();
  }
  const ray=new T.Raycaster();
  // Chrome sends trackpad pinches as Ctrl+wheel events on the room canvas.
  canvas.addEventListener('wheel',event=>{
    if(event.ctrlKey)event.preventDefault();
  },{passive:false});
  function hit(e: PointerEvent): RoomTarget | undefined{const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
    const perch = cats.perch;
    const targets = perch ? [perch] : pinboardActive ? profileTargets : clickTargets;
    let obj: T.Object3D | null | undefined = ray.intersectObjects(targets, true)[0]?.object;
    while (obj && !obj.userData.action) obj = obj.parent;
    return obj?.userData as RoomTarget | undefined;}
  canvas.onpointerdown=e=>{if(viewer.active||(pinboardActive&&pinboardZoom!==1))return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,moved:false};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(viewer.active||cats.active)return;if(!pointer){const item=hit(e);status.textContent=item?.title||'';canvas.style.cursor=item?'pointer':'grab';return;}
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.moved ||= Math.hypot(dx,dy)>5;
    if(pinboardActive||cats.active)return;
    angle=T.MathUtils.clamp(pointer.angle-dx*.006,.08,1.46);pitch=T.MathUtils.clamp(pointer.pitch+dy*.004,.24,.94);status.textContent='';render();};
  canvas.onpointerup=e=>{if(pointer&&!pointer.moved){const item=hit(e);if(cats.active){if(item)cats.stroke();}else item?.action();}pointer=null;};
  canvas.onpointercancel=()=>{pointer=null;};
  canvas.onpointerleave=()=>{status.textContent='';};
  const map=requireElement<HTMLDetailsElement>('#room-map');
  const mapToggle=requireElement('summary', map);
  const actions={
    ipod:()=>openLaptop(ipod,music),
    macbook:()=>openLaptop(macbookScreen,cv),
    razer:()=>openLaptop(razerScreen,blog),
    pinboard:openPinboard,
    nisya:()=>cats.open('nisya'),
    mars:()=>cats.open('mars'),
    tv:showChannels,
    phone:showPhone,
    snow:showPhone,
    skate:showLongboarding,
    desk:toggleDesk,
    reset:()=>{angle=.69;pitch=.50;render();},
  };
  for(const [name,action] of Object.entries(actions)){
    requireElement('#map-'+name).addEventListener('click',()=>{
      map.open=false;
      canvas.focus({preventScroll:true});
      if(!viewer.active&&!pinboardActive&&!cats.active)action();
    });
  }
  document.addEventListener('pointerdown',event=>{
    if(map.open&&event.target instanceof Node && !map.contains(event.target))map.open=false;
  });
  map.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&map.open){
      event.stopPropagation();
      map.open=false;
      mapToggle.focus();
    }
  });
  canvas.addEventListener('keydown',e=>{
    if(viewer.active||pinboardActive||cats.active||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='d')toggleDesk();
    if(key==='c')actions.macbook();
    if(key==='b')actions.razer();
    if(key==='m')actions.ipod();
  });
  target(tv,showChannels,'TV · Channel select');
  target(ps,showChannels,'PlayStation · Power on TV');
  target(pad,showChannels,'Controller · Channel select');
  new ResizeObserver(render).observe(canvas);render();
}
