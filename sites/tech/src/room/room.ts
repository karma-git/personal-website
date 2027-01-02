import {andrew} from './andrew.js';
import {portrait} from './portrait.js';
import {picker,decorate} from "./styles.js";
import {requireElement} from './dom.js';
import {catPerches,catViewer} from './cats.js';
import {afterHoursPoster} from './after-hours.js';
import {filmGear} from './film-gear.js';
import * as T from './vendor/three.module.min.js';
import {GLTFLoader, type GLTF} from './vendor/GLTFLoader.js';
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
  centerX: number;
  moved: boolean;
}

interface RoomTarget {
  action(): void;
  title: string;
}

performance.mark('room:module');

function createStudioEnvironment(renderer: T.WebGLRenderer): T.Texture {
  const envScene = new T.Scene();
  envScene.background = new T.Color('#1c1a22');
  const addPanel = (color: string, intensity: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const c = new T.Color(color).multiplyScalar(intensity);
    const panel = new T.Mesh(new T.BoxGeometry(sx, sy, sz), new T.MeshBasicMaterial({color: c}));
    panel.position.set(x, y, z);
    envScene.add(panel);
  };
  // Warm golden ceiling softbox, cool indigo night window, warm amber desk lamp, walnut floor bounce, coral rim
  addPanel('#ffe3ba', 2.1, 1.5, 9.5, 2.5, 10, .4, 10);
  addPanel('#6b8ee6', 2.4, -9.5, 3.5, .5, .4, 6, 8);
  addPanel('#ffb668', 2.8, -4.5, 3.2, -2.5, 3.5, 3.5, .4);
  addPanel('#78533c', 1.1, 0, -6.5, 0, 14, .4, 14);
  addPanel('#f08278', 1.7, 7.5, 3.5, -3.5, .4, 5, 6);

  const pmrem = new T.PMREMGenerator(renderer);
  const target = pmrem.fromScene(envScene, .04);
  pmrem.dispose();
  return target.texture;
}

function createSoftAoTexture(): T.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(10, 8, 12, 0.56)');
    grad.addColorStop(.58, 'rgba(10, 8, 12, 0.24)');
    grad.addColorStop(1, 'rgba(10, 8, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export async function buildRoom(canvas: HTMLCanvasElement, model: Promise<ArrayBuffer>) {
  const status=requireElement('#status');
  const music=musicPlayer(canvas,requireElement<HTMLButtonElement>('#sound'));
  performance.mark('room:renderer-start');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.debug.onShaderError = () => { throw Error('Room shader compilation failed'); };
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.22;

  const scene=new T.Scene(), camera=new T.OrthographicCamera();
  scene.environment = createStudioEnvironment(renderer);
  performance.mark('room:environment');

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

  const hitMaterial = new T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false});
  function hitbox(p: T.Object3D,x: number,y: number,z: number,w: number,h: number,d: number) {
    const m = new T.Mesh(new T.BoxGeometry(w,h,d), hitMaterial);
    m.position.set(x,y,z);
    p.add(m);
    return m;
  }

  const aoTex = createSoftAoTexture();
  function aoDecal(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number, opacity: number, wall = false, rotZ = 0) {
    const decal = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({map: aoTex, transparent: true, opacity, depthWrite: false}),
    );
    decal.position.set(x, y, z);
    if (!wall) {
      decal.rotation.x = -Math.PI / 2;
      decal.rotation.z = rotZ;
    } else {
      decal.rotation.z = rotZ;
    }
    parent.add(decal);
  }

  function label(p: T.Object3D,x: number,y: number,z: number,w: number,h: number,draw: Paint) {
    const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(100,Math.round(768*h/w));
    const ctx=cv.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.scale(cv.width/768,cv.height/(768*h/w));draw(ctx,768,768*h/w);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);p.add(m);return m;
  }
  function paint(bg: string,ink: string,lines: string[]): Paint {return (c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textBaseline='middle';
    c.font='900 italic '+Math.min(h*.72/lines.length,w/(Math.max(...lines.map(s=>s.length))*.61))+'px sans-serif';
    lines.forEach((s,i)=>c.fillText(s,w*.06,h*(i+.55)/lines.length,w*.90));
  };}
  function check(c: CanvasRenderingContext2D,w: number,h: number){const tile=w/18;for(let i=0;i<18;i++)for(let j=0;j<h/tile;j++){c.fillStyle=(i+j)%2?'#222225':'#ece4d3';c.fillRect(i*tile,j*tile,tile+1,tile+1);}}

  const roomCenter = .94;
  const roomShellAnchor = group(scene, 0, 0, 0);

  // Soft floor & wall contact ambient-occlusion decals to ground furniture like a path-traced bake.
  aoDecal(scene, .93, .042, 2.38, 3.45, 1.65, .62);
  aoDecal(scene, .93, .072, .50, 2.15, 1.20, .48);
  aoDecal(scene, 1.23, .042, -2.20, 4.45, 1.28, .58);
  aoDecal(scene, -1.38, .042, -2.82, .88, .88, .45);
  aoDecal(scene, -3.62, .042, 2.60, 1.62, .65, .52);
  aoDecal(scene, -3.62, .042, -1.50, 1.62, .65, .52);
  aoDecal(scene, -2.36, 3.08, -3.465, 3.26, 2.62, .50, true);
  aoDecal(scene, .93, 3.59, -3.465, 3.04, 1.32, .46, true);
  aoDecal(scene, 3.52, 3.30, -3.465, 2.55, 2.16, .48, true);
  aoDecal(scene, 5.02, 2.93, -3.465, .86, 2.28, .44, true, -.17);
  aoDecal(scene, 6.00, 2.68, -3.465, .94, 3.78, .44, true, -.14);

  const desk=group(scene,-3.62,0,.55,Math.PI/2);
  const deskBaseAnchor=group(desk,0,0,0);
  const top=group(desk,0,1.55,0);
  const deskTopAnchor=group(top,0,0,0);

  // Warm golden architect desk lamp light attached directly inside `top` so it lifts with the desk!
  const deskLampLight=new T.PointLight('#ffb562',4.0,4.4,1.75);
  deskLampLight.position.set(1.54,.84,-.24);
  top.add(deskLampLight);

  const liftControl=group(top,1.77,-.09,1.12);
  hitbox(liftControl,0,0,0,.50,.20,.22);
  label(liftControl,0,.004,.093,.38,.125,paint('#1b1d28','#e8ddff',['↕  HEIGHT']));

  const clickTargets: T.Object3D[]=[];
  function target(object: T.Object3D,action: () => void,title: string){object.userData={action,title};clickTargets.push(object);}

  const cv=cvTerminal(canvas),blog=blogTerminal(canvas);
  const perches=catPerches(top,{group,hitbox,target},id=>cats.open(id));
  const cats=catViewer({canvas,camera,render,perches,available:()=>!viewer.active});

  function laptop(x: number, mac: boolean) {
    const g=group(top,x,.49,-.22,mac?-.15:.12);
    hitbox(g,0,.22,-.04,1.16,.66,.84);
    const lid=group(g,0,.033,-.36);
    lid.rotation.x=-.14;
    const screen=label(lid,0,.365,.023,1.03,.63,(ctx,w,h)=>{
      // Rich terminal UI window inside the sculpted laptop bezel
      const bg = ctx.createLinearGradient(0,0,0,h);
      bg.addColorStop(0, mac ? '#1d1930' : '#0f1b28');
      bg.addColorStop(1, mac ? '#12101f' : '#09121b');
      ctx.fillStyle = bg;
      ctx.fillRect(0,0,w,h);
      // Window top chrome bar
      ctx.fillStyle = mac ? '#2a2442' : '#15273a';
      ctx.fillRect(0,0,w,54);
      const dots = ['#ff5f56','#ffbd2e','#27c93f'];
      dots.forEach((col,i)=>{
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(28+i*24,27,8,0,Math.PI*2);ctx.fill();
      });
      ctx.fillStyle = mac ? '#b9aedb' : '#7ec8eb';
      ctx.font = '600 24px ui-monospace, Menlo, monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(mac ? 'andrew@macbook — ~/cv' : 'kali@blade — ~/tech-blog', 116, 28);

      ctx.font = '700 46px ui-monospace, Menlo, monospace';
      ctx.fillStyle = mac ? '#a7e6cb' : '#4df596';
      ctx.fillText(mac ? '~/cv  ❯  experience' : '$ ls ~/tech-blog', 42, h * .34);

      ctx.font = '800 58px Arial, sans-serif';
      ctx.fillStyle = mac ? '#efeaff' : '#dcf4ff';
      ctx.fillText(mac ? 'Work experience' : 'Tech Blog & SRE', 42, h * .58);

      ctx.font = '700 38px ui-monospace, Menlo, monospace';
      ctx.fillStyle = mac ? '#d2baff' : '#80d8ff';
      ctx.fillText(mac ? 'Open résumé →' : 'Read articles →', 42, h * .81);
    });
    target(g,()=>openLaptop(screen,mac?cv:blog),mac?'MacBook · Open CV':'Razer · Open Tech Blog');
    return {group: g, screen};
  }
  const razer=laptop(-.89,false);
  const macbook=laptop(.65,true);
  const razerScreen=razer.screen;
  const macbookScreen=macbook.screen;

  function openLaptop(screen: T.Object3D,terminal: {open(x: number, y: number): void}){
    const rect=canvas.getBoundingClientRect();
    const point=screen.getWorldPosition(new T.Vector3()).project(camera);
    terminal.open(rect.left+(1+point.x)*rect.width/2,rect.top+(1-point.y)*rect.height/2);
  }

  const ipod=group(top,-.30,.084,.73,-.24);
  hitbox(ipod,0,.04,0,.34,.12,.46);
  const ipodDisplay=label(ipod,0,.061,-.085,.192,.144,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#c6e6f7');g.addColorStop(1,'#96c5e0');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#2a475e';ctx.fillRect(0,0,w,h*.22);
    ctx.fillStyle='#e8f6ff';ctx.font='700 72px ui-monospace, monospace';ctx.textBaseline='middle';
    ctx.fillText('iPod       ▶',36,h*.12);
    ctx.fillStyle='#1b3144';ctx.font='800 130px sans-serif';
    ctx.fillText('♫ Mix',88,h*.58);
    ctx.fillStyle='#3b6280';ctx.fillRect(54,h*.82,w-108,22);
    ctx.fillStyle='#1b354a';ctx.fillRect(54,h*.82,(w-108)*.58,22);
  });
  ipodDisplay.rotation.x=-Math.PI/2;
  target(ipod,()=>openLaptop(ipod,music),'iPod · Music player');

  const phone=group(top,-1.60,.101,.72,-.12);
  hitbox(phone,0,.02,0,.54,.08,.31);
  const phoneScreen=label(phone,.010,.022,0,.435,.222,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#f99373');g.addColorStop(1,'#513269');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffffff24';ctx.beginPath();ctx.arc(w/2,h/2,88,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#e3f4ff';ctx.font='900 120px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('iFruit',w/2,h/2);
  });
  phoneScreen.rotation.x=-Math.PI/2;

  // Low media console and freestanding OLED television.
  const media=group(scene,1.23,0,-2.20);
  const mediaConsoleAnchor=group(media,0,0,0);
  const tv=group(media,-.30,1.99,0);
  hitbox(tv,0,0,0,2.72,1.58,.18);
  afterHoursPoster(group(scene,.93,3.61,-3.43),{label});

  const screenOff=label(tv,0,.008,.049,2.55,1.38,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(w*.5,h*.55,30,w*.5,h*.5,w*.65);
    g.addColorStop(0,'#1e2330');g.addColorStop(1,'#0e1117');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#8c8684';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='800 italic 108px Georgia, serif';
    ctx.fillText('STANDBY',w/2,h*.46);
    ctx.fillStyle='#5f6775';ctx.font='600 32px ui-monospace, monospace';
    ctx.fillText('CH 01 / 02  ·  CLICK TO POWER ON',w/2,h*.64);
  });
  const showChannels=()=>viewer.open('tv');

  const ps=group(media,1.43,1.39,.06);
  hitbox(ps,0,0,0,.32,.96,.48);
  const pad=group(media,.82,.99,.31);
  hitbox(pad,0,.02,0,.38,.12,.26);

  const pegboard=group(scene,3.52,3.32,-3.40);
  filmGear(pegboard, {group,label,paint});

  function boardTarget(x: number, y: number, length: number, width: number, angle: number, snow: boolean) {
    const g=group(scene,x,y,-3.37);
    g.rotation.z=angle;
    hitbox(g,0,0,.10,width+.08,length+.08,.28);
    label(g,0,0,.074,width*.86,length*.28,snow?check:paint('#201f24','#f4e2c6',['OFF','DUTY']));
    return g;
  }
  const skateboard=boardTarget(5.02,2.95,2.0,.48,-.17,false);
  const snowboard=boardTarget(6.00,2.70,3.50,.56,-.14,true);

  const sofa=group(scene,media.position.x+tv.position.x,0,2.38);
  const table=group(scene,sofa.position.x,0,.50);
  // The GLB provides the chair. Use a single poseable avatar for every outfit.
  const chair=group(scene,-2.14,0,1.15,-Math.PI/2);
  aoDecal(scene,-2.14,.042,1.15,1.36,1.36,.44);
  const seatParts:T.Mesh[]=[];
  const actor=group(scene,-2.14,0,1.15);
  // A retractable footrest follows the lifted seat, keeping both feet supported.
  const rest=group(actor,0,0,0);
  box(rest,-.84,.016,0,.415,.05,.916,'#323440');
  box(rest,-.423,.016,0,.715,.05,.102,'#6e717e');
  cyl(rest,0,.016,0,.092,.1,'#515463');
  const person=portrait(camera,actor,render);
  target(hitbox(actor,-.07,2.03,0,.73,1.97,.78),person.visit,'Andrew Horbach · Close-up');
  const outfits=new Map<number,T.Group>();

  const viewer=devices({camera,render,canvas,tvScreen:screenOff,phone});
  const showPhone=()=>viewer.open('phone');
  target(phone,showPhone,'iFruit');
  const showSnowboarding=()=>viewer.open('phone','snow');
  target(snowboard,showSnowboarding,'Snowboard · Watch clip');
  const showLongboarding=()=>viewer.open('phone','skate');
  target(skateboard,showLongboarding,'Skateboard · Watch clip');

  // Atmospheric multi-source studio + practical room lighting
  scene.add(new T.HemisphereLight('#dee3f4','#7d5843',1.15));
  const sun=new T.DirectionalLight('#ffe1b5',2.65);
  sun.position.set(3.2,8.6,5.4);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:7.2,bottom:-6.6,near:1,far:24});
  sun.shadow.bias=-.0004;
  sun.shadow.normalBias=.015;
  scene.add(sun);

  const windowMoon=new T.PointLight('#7da5ff',4.5,6.8,1.75);
  windowMoon.position.set(-4.35,3.05,.45);
  scene.add(windowMoon);

  const rim=new T.PointLight('#eb7874',13,9.8,1.75);
  rim.position.set(3.8,3.1,-1.35);
  scene.add(rim);

  // Load high-detail Blender 3D models & PBR WebP textures from local static GLB bundle
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const gltfBindings: Record<string, T.Object3D> = {
    room_shell: roomShellAnchor,
    desk_base: deskBaseAnchor,
    desk_top: deskTopAnchor,
    lift_control: liftControl,
    macbook: macbook.group,
    razer: razer.group,
    ipod,
    phone,
    aeron: chair,
    nisya_perch: perches.nisya.perch,
    nisya_body: perches.nisya.body,
    nisya_head: perches.nisya.head,
    nisya_tail: perches.nisya.tailPivot,
    mars_perch: perches.mars.perch,
    mars_body: perches.mars.body,
    mars_head: perches.mars.head,
    mars_tail: perches.mars.tailPivot,
    media_console: mediaConsoleAnchor,
    tv,
    ps5: ps,
    dualsense: pad,
    sofa,
    coffee_table: table,
    pegboard_gear: pegboard,
    skateboard,
    snowboard,
  };

  let ready = false;
  let activeStyle = 0;
  const layers=new Map<number,[T.Group,T.Group,((active:boolean)=>void)|void]>();
  function syncLayerAnimations() {
    layers.forEach(([, , animate], k) => animate?.(ready && k === activeStyle));
  }

  function bind(gltf: GLTF) {
    gltf.scene.traverse(node => {
      if (node instanceof T.Mesh) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        let isGlass = false;
        for (const mat of mats) {
          if (mat instanceof T.MeshStandardMaterial) {
            if (mat.transparent && mat.opacity < .5) isGlass = true;
            for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.emissiveMap]) {
              if (tex) tex.anisotropy = maxAniso;
            }
          }
        }
        node.castShadow = !isGlass;
        node.receiveShadow = true;
      }
    });
    for (const [assetName, anchor] of Object.entries(gltfBindings)) {
      const model = gltf.scene.getObjectByName(assetName);
      if (!model) throw Error(`Missing room model: ${assetName}`);
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
      anchor.add(model);
    }
    // Extend only the piston of the merged chair mesh. Keep its wheels on the floor.
    chair.traverse(node=>{
      if(!(node instanceof T.Mesh))return;
      const position=node.geometry.getAttribute('position');
      const raised=position.clone();
      for(let j=0;j<position.count;j++){
        const y=position.getY(j);
        raised.setY(j,y+(standingHeight-sittingHeight)*T.MathUtils.smoothstep(y,.46,.66));
      }
      node.geometry.morphAttributes.position=[raised];
      node.geometry.morphTargetsRelative=false;
      node.updateMorphTargets();
      seatParts.push(node);
    });
    requireElement<HTMLButtonElement>('#map-portrait').disabled=false;
    const originals=new Map<T.MeshStandardMaterial,T.Color>();
    scene.traverse(node=>{
      if(node instanceof T.Mesh && node.material instanceof T.MeshStandardMaterial)
        originals.set(node.material,node.material.color.clone());
    });
    picker((i,id,userChoice)=>{
      activeStyle=i;
      music.setTheme(id,userChoice);
      for(const [m,color] of originals){
        m.color.copy(color);
        if(!i)continue;
        if(/wall_|plank|sofa|woven|walnut|roman_blind/.test(m.name)){
          const wall=m.name.includes('wall');
          m.color.set((wall?['','#173138','#23204b','#fb809b','#ead8ad','#eef5fc']:['','#185249','#463c81','#ffbab3','#d2b776','#d5e3f2'])[i]);
          if(m.name.includes('sofa'))m.color.set(['','#006448','#992368','#17bdbe','#4a585c','#0d4ec9'][i]);
        }
      }
      if(!outfits.has(i)){
        const outfit=group(actor,0,0,0);
        andrew(i,outfit,{group,mesh,box,cyl,label,paint,target,hitbox});
        outfits.set(i,outfit);
      }
      outfits.forEach((g,k)=>g.visible=i===k);
      if(i&&!layers.has(i)){
        const layer=group(scene,0,0,0),station=group(top,0,0,0);
        const animate=decorate(i,layer,station,{mesh,group,box,cyl,label,paint,target,hitbox},render);
        layers.set(i,[layer,station,animate]);
      }
      layers.forEach(([a,b],k)=>{
        a.visible=b.visible=k===i;
      });
      syncLayerAnimations();
      sun.color.set(['#ffe1b5','#a0e9fa','#b788ff','#ffd0a5','#ffdfae','#fff3dc'][i]);
      sun.intensity=[2.65,1.25,1.15,2.52,2.4,2.65][i];
      windowMoon.color.set(['#7da5ff','#00ffad','#00ddff','#ff6972','#ffbe87','#48b6ff'][i]);
      windowMoon.intensity=[4.5,18,18,18,18,14][i];
      rim.color.set(['#eb7874','#00ff96','#ff0078','#ff4396','#ff7143','#4ea8ff'][i]);
      rim.intensity=[13,32,32,32,32,20][i];
      deskLampLight.color.set(['#ffb562','#58ff00','#ff0088','#ffaa66','#ff8731','#ffd28a'][i]);
      mobileStartX=i?.94:-1.6;
      mobileCenterX=mobileStartX;
      mobileViewWidth=i?14.7:8.4;
      render();
    });
    person.start();
  }

  const sittingHeight=1.55,standingHeight=2.12;
  let angle=.69,pitch=.50,desiredHeight=sittingHeight;
  let mobileViewWidth = 8.4;
  let mobileStartX = -1.6;
  let mobileCenterX = mobileStartX;
  function mobileFraming() {
    return canvas.clientWidth <= 760 && canvas.clientWidth < canvas.clientHeight;
  }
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

  let bound = false;
  function render(){
    if (!bound) return;
    const lift=top.position.y-sittingHeight;
    actor.position.y=lift;
    rest.visible=lift>.09;
    for(const part of seatParts)part.morphTargetInfluences![0]=lift/(standingHeight-sittingHeight);
    const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/Math.max(1,h);
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const mobile=mobileFraming();
    const centerX=mobile ? mobileCenterX : roomCenter;
    const view=mobile ? mobileViewWidth/aspect : Math.max(12.1,15.5/aspect);
    Object.assign(camera,{left:-view*aspect/2,right:view*aspect/2,top:view/2,bottom:-view/2,near:.1,far:90});camera.updateProjectionMatrix();
    camera.position.set(centerX+20*Math.sin(angle)*Math.cos(pitch),1.85+20*Math.sin(pitch),20*Math.cos(angle)*Math.cos(pitch));
    const focus=new T.Vector3(centerX,1.85,0);
    camera.lookAt(focus);viewer.pose(aspect,view,centerX);cats.pose(aspect,view,focus);person.pose(aspect);renderer.render(scene,camera);viewer.align();
  }

  const ray=new T.Raycaster();
  // Chrome sends trackpad pinches as Ctrl+wheel events on the room canvas.
  canvas.addEventListener('wheel',event=>{
    if(event.ctrlKey)event.preventDefault();
  },{passive:false});
  function isVisible(node: T.Object3D | null): boolean {
    let cur: T.Object3D | null = node;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }
  function hit(e: PointerEvent): RoomTarget | undefined{const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
    const perch = cats.perch;
    const targets = perch ? [perch] : clickTargets;
    let obj: T.Object3D | null | undefined = ray.intersectObjects(targets, true).find(entry => isVisible(entry.object))?.object;
    while (obj && !obj.userData.action) obj = obj.parent;
    return obj?.userData as RoomTarget | undefined;}
  canvas.onpointerdown=e=>{if(viewer.active||person.active)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,centerX:mobileCenterX,moved:false};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(viewer.active||cats.active||person.active)return;if(!pointer){const item=hit(e);status.textContent=item?.title||'';canvas.style.cursor=item?'pointer':'grab';return;}
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.moved ||= Math.hypot(dx,dy)>5;
    if(cats.active)return;
    if(mobileFraming()){
      const unitsPerPixel=mobileViewWidth/(canvas.clientWidth*Math.cos(angle));
      mobileCenterX=T.MathUtils.clamp(pointer.centerX-dx*unitsPerPixel,-4,5.5);
    }else{
      angle=T.MathUtils.clamp(pointer.angle-dx*.006,.08,1.46);
    }
    pitch=T.MathUtils.clamp(pointer.pitch+dy*.004,.24,.94);status.textContent='';render();};
  canvas.onpointerup=e=>{if(pointer&&!pointer.moved){const item=hit(e);if(cats.active){if(item)cats.stroke();}else item?.action();}pointer=null;};
  canvas.onpointercancel=()=>{pointer=null;};
  canvas.onpointerleave=()=>{status.textContent='';};
  const map=requireElement<HTMLDetailsElement>('#room-map');
  const mapToggle=requireElement('summary', map);
  const actions={
    ipod:()=>openLaptop(ipod,music),
    macbook:()=>openLaptop(macbookScreen,cv),
    razer:()=>openLaptop(razerScreen,blog),
    nisya:()=>cats.open('nisya'),
    mars:()=>cats.open('mars'),
    tv:showChannels,
    phone:showPhone,
    snow:showSnowboarding,
    skate:showLongboarding,
    desk:toggleDesk,
    portrait:person.visit,
    reset:()=>{mobileCenterX=mobileStartX;angle=.69;pitch=.50;render();},
  };
  for(const [name,action] of Object.entries(actions)){
    requireElement('#map-'+name).addEventListener('click',()=>{
      map.open=false;
      canvas.focus({preventScroll:true});
      if(person.active)person.close();
      if(!viewer.active&&!cats.active)action();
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
    if(viewer.active||person.active||cats.active||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='a'||key==='ф')person.visit();
    if(key==='d')toggleDesk();
    if(key==='c')actions.macbook();
    if(key==='b')actions.razer();
    if(key==='m')actions.ipod();
  });
  target(tv,showChannels,'TV · Channel select');
  target(ps,showChannels,'PlayStation · Power on TV');
  target(pad,showChannels,'Controller · Channel select');
  // Skip the partial scene and the initial ResizeObserver callback's duplicate draw.
  const manager = new T.LoadingManager();
  let missingTexture = false;
  manager.onError = () => { missingTexture = true; };
  const data = await model;
  performance.mark('room:parse');
  const gltf = await new GLTFLoader(manager).parseAsync(data, './models/');
  if (missingTexture) throw Error('Room texture unavailable');
  performance.mark('room:parsed');
  bind(gltf);
  bound = true;
  performance.mark('room:bound');
  render();
  performance.mark('room:rendered');
  new ResizeObserver(() => {
    const ratio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(canvas.clientWidth * ratio) ||
        canvas.height !== Math.floor(canvas.clientHeight * ratio)) render();
  }).observe(canvas);

  // render() submits work. Keep the loader until the GPU has actually finished it.
  const gl = renderer.getContext();
  if ('fenceSync' in gl) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) throw Error('Could not queue first room frame');
    gl.flush();
    try {
      let state;
      do {
        await new Promise(requestAnimationFrame);
        state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === null || gl.isContextLost()) throw Error('WebGL fence failed');
      } while (state !== gl.SIGNALED);
    } finally {
      gl.deleteSync(sync);
    }
  } else {
    gl.finish();
    await new Promise(requestAnimationFrame);
  }
  if (gl.isContextLost()) throw Error('WebGL context lost');
  ready = true;
  syncLayerAnimations();
}
