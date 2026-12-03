import type {SceneTools} from './scene-types.js';
import type {Group, Mesh, Object3D, OrthographicCamera, Vector3} from 'three';
import {requireElement} from './dom.js';
import * as T from './vendor/three.module.min.js';

interface CatModel {
  name: string;
  perch: Group;
  head: Group;
  tailPivot: Group;
  body: Mesh;
}

interface CatViewerOptions {
  canvas: HTMLCanvasElement;
  camera: OrthographicCamera;
  render(): void;
  perches: Record<string, CatModel>;
  available(): boolean;
}

const cats = [
  {name:'Anissa (Nisya)', id:'nisya', fur:'#322723', markings:'#915638', cheek:'#875742', x:-2.48, side:-1},
  {name:'Marcel (Mars)', id:'mars', fur:'#65574d', markings:'#312924', cheek:'#a28d71', x:2.48, side:1},
] as const;

type CatId = (typeof cats)[number]['id'];

export function catPerches(desk: Object3D, {group, box, cyl, mesh, target}: Pick<SceneTools, 'group' | 'box' | 'cyl' | 'mesh' | 'target'>, open: (id: CatId) => void): Record<string, CatModel> {
  return Object.fromEntries(cats.map(cat => {
    const perch = group(desk, cat.x, .37, .04);
    box(perch, -cat.side*.18, -.41, 0, .22, .15, .16, '#28292b');
    cyl(perch, -cat.side*.10, -.23, 0, .041, .36, '#242529').rotation.z = -cat.side*.6;
    const ellipsoid = (parent: Object3D,x: number,y: number,z: number,width: number,height: number,depth: number,color: string) => {
      const part = mesh(parent,new T.SphereGeometry(1,16,12),color,x,y,z);
      part.scale.set(width,height,depth);
      return part;
    };
    ellipsoid(perch,0,.01,0,.57,.125,.43,'#767a85');
    ellipsoid(perch,0,.085,0,.49,.092,.35,'#9b9ba4');
    const rim = mesh(perch,new T.TorusGeometry(.45,.065,10,36),'#858895',0,.112,0);
    rim.rotation.x = Math.PI/2;
    rim.scale.y = .76;

    const pet = group(perch,0,.16,.008,cat.side*.25);
    const body = ellipsoid(pet,.10,.10,-.04,.34,.215,.25,cat.fur);
    ellipsoid(pet,.025,.137,.054,.22,.14,.19,cat.cheek);
    const head = group(pet,-.235,.108,.086,-.18);
    ellipsoid(head,0,0,0,.166,.14,.15,cat.fur);
    ellipsoid(head,-.03,-.034,.095,.123,.082,.084,cat.cheek);

    for (const sign of [-1,1]) {
      const ear = mesh(head,new T.ConeGeometry(.066,.145,3),cat.fur,sign*.096,.133,-.006);
      ear.rotation.z = -sign*.24;
      const eye = ellipsoid(head,sign*.064,.015,.136,.038,.009,.012,'#221b19');
      eye.rotation.z = -sign*.20;
      ellipsoid(pet,-.15+sign*.057,-.012,.195,.076,.044,.061,cat.cheek);
    }
    ellipsoid(head,0,-.045,.174,.022,.015,.016,'#8e5c52');
    for (const sign of [-1,1]) {
      for (let i=0;i<3;i++) {
        const whisker=box(head,sign*.134,-.047-i*.014,.151,.093,.003,.004,'#d7c6ad');
        whisker.rotation.z=sign*(.20-i*.15);
      }
    }
    if (cat.id==='mars') {
      for (const x of [-.061,-.023,.022,.06]) {
        const stripe=ellipsoid(head,x,.085,.119,.012,.044,.023,cat.markings);
        stripe.rotation.z=-x*6;
      }
    } else {
      ellipsoid(head,-.095,.032,.107,.056,.073,.043,cat.markings);
      ellipsoid(head,.07,-.06,.105,.04,.034,.033,'#372924');
    }

    for (const [x,y,z] of [[.11,.26,.008],[.21,.23,.09],[.30,.18,.12]]) {
      const marking = ellipsoid(pet,x,y,z,.101,.027,.063,cat.markings);
      marking.rotation.z = -.45;
    }
    const tailPivot = group(pet,.37,.08,-.05);
    const tailPath = new T.CatmullRomCurve3([
      new T.Vector3(.37,.08,-.05), new T.Vector3(.39,.038,.15),
      new T.Vector3(.21,.024,.263), new T.Vector3(-.06,.029,.251),
    ].map(point=>point.sub(tailPivot.position)));
    mesh(tailPivot,new T.TubeGeometry(tailPath,18,.054,10,false),cat.markings,0,0,0);
    target(perch,()=>open(cat.id),cat.name+' · Visit');
    return [cat.id,{name:cat.name,perch,head,tailPivot,body}];
  }));
}

export function catViewer({canvas,camera,render,perches,available}: CatViewerOptions) {
  const controls=requireElement('#cat-controls');
  const name=requireElement('h2', controls);
  const pet=requireElement('#pet-cat', controls);
  const status=requireElement('#cat-status', controls);
  const heart=requireElement('.cat-heart', controls);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const focus=new T.Vector3(), viewpoint=new T.Vector3();
  let context: AudioContext | undefined;
  let purrSource: AudioBufferSourceNode | null = null;
  let selected: CatModel | null = null;
  let progress=0,frame=0,lastPet=-Infinity,closing=false;

  function purr() {
    try {
      context ??= new AudioContext();
      context.resume().catch(()=>{});
      purrSource?.stop();
      const duration=2.2;
      const sound=context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate);
      const samples=sound.getChannelData(0);
      let body=0;
      for(let i=0;i<samples.length;i++){
        const t=i/context.sampleRate;
        body=.985*body+.015*(2*Math.random()-1);
        const pulse=.44+.56*Math.sin(2*Math.PI*24*t)**2;
        const breath=.70+.30*Math.sin(2*Math.PI*1.3*t)**2;
        const fade=Math.min(t/.18,(duration-t)/.35,1);
        samples[i]=.74*fade*breath*pulse*(body+.12*Math.sin(2*Math.PI*46*t));
      }
      const source=context.createBufferSource();
      source.buffer=sound;
      source.connect(context.destination);
      purrSource=source;
      source.onended=()=>{
        source.disconnect();
        if(purrSource===source)purrSource=null;
      };
      source.start();
    } catch {
      // The visual response works even when audio is unavailable.
    }
  }

  function stroke() {
    if(!selected||closing)return;
    lastPet=performance.now();
    if(!reduced.matches){
      heart.getAnimations().forEach(effect=>effect.cancel());
      heart.animate([
        {opacity:0,translate:'0 10px',scale:.7},
        {opacity:1,translate:'0 0',scale:1,offset:.25},
        {opacity:0,translate:'0 -52px',scale:1.2},
      ],{duration:990,easing:'ease-out'});
    }
    status.textContent='Purring ♡';
    purr();
  }

  function animate(destination: number) {
    cancelAnimationFrame(frame);
    const start=performance.now(), initial=progress;
    function tick(now: number) {
      if (!selected) return;
      const elapsed=Math.min(1,(now-start)/(reduced.matches?1:520));
      progress=T.MathUtils.lerp(initial,destination,elapsed*elapsed*(3-2*elapsed));
      const reaction=Math.max(0,1-(now-lastPet)/900);
      const lift=reduced.matches?0:Math.sin(reaction*Math.PI)*.085;
      selected.head.position.y=.108+lift;
      selected.head.rotation.x=-lift*3;
      selected.tailPivot.rotation.y=!reduced.matches&&reaction>0?Math.sin((now-lastPet)*.018)*reaction*.30:0;
      selected.body.scale.y=.215+(reduced.matches?0:Math.sin(now*.003)*.009*progress);
      render();
      if(elapsed<1||(destination===1&&!reduced.matches)){
        frame=requestAnimationFrame(tick);
      }else if(destination===0){
        selected.head.position.y=.108;
        selected.head.rotation.x=0;
        selected.tailPivot.rotation.y=0;
        selected.body.scale.y=.215;
        selected=null;
        closing=false;
        document.body.classList.remove('visiting-cat');
        canvas.focus({preventScroll:true});
        render();
      }
    }
    frame=requestAnimationFrame(tick);
  }

  function close() {
    if(!selected||closing)return;
    closing=true;
    lastPet=-Infinity;
    purrSource?.stop();
    purrSource=null;
    context?.suspend().catch(()=>{});
    heart.getAnimations().forEach(effect=>effect.cancel());
    controls.hidden=true;
    animate(0);
  }

  pet.addEventListener('click',stroke);
  requireElement('#leave-cat', controls).addEventListener('click',close);
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&selected)close();
  });
  return {
    open(id: CatId) {
      if(selected||!available())return;
      selected=perches[id];
      name.textContent=selected.name;
      status.textContent='Purring softly';
      controls.hidden=false;
      document.body.classList.add('visiting-cat');
      pet.focus();
      animate(1);
      purr();
    },
    stroke,
    get active(){return !!selected;},
    get perch(){return selected?.perch;},
    pose(aspect: number,roomView: number,roomFocus: Vector3) {
      if(!selected)return;
      selected.perch.getWorldPosition(focus);
      focus.y+=.21;
      viewpoint.copy(focus).add(new T.Vector3(2.9,1.0,1.1));
      const height=T.MathUtils.lerp(roomView,Math.max(1.50,1.65/aspect),progress);
      Object.assign(camera,{top:height/2,bottom:-height/2,left:-height*aspect/2,right:height*aspect/2,
        near:T.MathUtils.lerp(.1,2.4,progress)});
      camera.position.lerp(viewpoint,progress);
      camera.lookAt(roomFocus.lerp(focus,progress));
      camera.updateProjectionMatrix();
    },
  };
}
