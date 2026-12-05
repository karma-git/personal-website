import type {SceneTools} from './scene-types.js';
import type {Group, Object3D, OrthographicCamera, Vector3} from 'three';
import {requireElement} from './dom.js';
import * as T from './vendor/three.module.min.js';

export interface CatModel {
  name: string;
  perch: Group;
  head: Group;
  tailPivot: Group;
  body: Group;
}

interface CatViewerOptions {
  canvas: HTMLCanvasElement;
  camera: OrthographicCamera;
  render(): void;
  perches: Record<string, CatModel>;
  available(): boolean;
}

const cats = [
  {name:'Anissa (Nisya)', id:'nisya', x:-2.48, side:-1},
  {name:'Marcel (Mars)', id:'mars', x:2.48, side:1},
] as const;

export type CatId = (typeof cats)[number]['id'];

export function catPerches(
  desk: Object3D,
  {group, hitbox, target}: Pick<SceneTools, 'group' | 'hitbox' | 'target'>,
  open: (id: CatId) => void,
): Record<CatId, CatModel> {
  return Object.fromEntries(cats.map(cat => {
    const perch = group(desk, cat.x, .37, .04);
    hitbox(perch, 0, .15, 0, 1.08, .52, .84);

    const pet = group(perch, 0, .16, .008, cat.side * .25);
    const body = group(pet, 0, 0, 0);
    const head = group(pet, -.235, .108, .086, .04);
    const tailPivot = group(pet, .37, .08, -.05);

    target(perch, () => open(cat.id), cat.name + ' · Visit');
    return [cat.id, {name: cat.name, perch, head, tailPivot, body}];
  })) as Record<CatId, CatModel>;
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
      selected.body.scale.y=1+(reduced.matches?0:Math.sin(now*.003)*.042*progress);
      render();
      if(elapsed<1||(destination===1&&!reduced.matches)){
        frame=requestAnimationFrame(tick);
      }else if(destination===0){
        selected.head.position.y=.108;
        selected.head.rotation.x=0;
        selected.tailPivot.rotation.y=0;
        selected.body.scale.y=1;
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
