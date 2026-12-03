import type {Object3D, OrthographicCamera} from 'three';
import {trackRoomEvent} from './analytics.js';
import {onFirstYouTubePlay} from './youtube-playback.js';
import {requireElement} from './dom.js';
import * as T from './vendor/three.module.min.js';

type DeviceKind = 'tv' | 'snow' | 'skate';

interface DeviceOptions {
  camera: OrthographicCamera;
  render(): void;
  canvas: HTMLCanvasElement;
  tvScreen: Object3D;
  snowboard: Object3D;
  skateboard: Object3D;
}

const channels=[
  ['YouTube Gaming','https://www.youtube.com/@karma-gg-gaming/videos'],
  ['Twitch','https://www.twitch.tv/karma_k8s'],
];
const clips={
  snow:{id:'mcYNyHXevnM',start:140,label:'Snowboard'},
  skate:{id:'sTfFjkGyIBc',start:23,label:'Skateboard'},
};
export function devices({camera,render,canvas,tvScreen,snowboard,skateboard}: DeviceOptions){
  const el=(id: string)=>requireElement('#' + id);
  const screen=el('device-screen'),controls=el('device-controls'),broadcast=requireElement<HTMLAnchorElement>('#broadcast'),phone=el('phone');
  const objects={tv:tvScreen,snow:snowboard,skate:skateboard};
  let stopObservingPlayback: (() => void) | undefined;
  let mode: DeviceKind | null = null;
  let index=0,progress=0,frame=0,ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){
    const current = mode;
    if (!current) return;
    const isTV = current === 'tv';
    broadcast.hidden=!isTV;
    el('prev').hidden=el('next').hidden=!isTV;
    const link=requireElement<HTMLAnchorElement>('#device-link');link.hidden=isTV;
    let description;
    if(isTV){
      const [name,url]=channels[index];
      broadcast.href=url;broadcast.dataset.channel=String(index);
      requireElement('small', broadcast).textContent='HDMI 1  /  CH 0'+(index+1);
      requireElement('strong', broadcast).textContent=name;
      description=name;
    }else{
      const clip=clips[current];
      description=clip.label+' clip';
      link.textContent='YouTube ↗';
      link.href='https://www.youtube.com/watch?v='+clip.id+'&t='+clip.start;
      link.target='_blank';link.rel='noopener noreferrer';
    }
    el('device-state').textContent=description;
  }
  function change(step: number){
    if(!ready||mode!=='tv')return;
    const count=channels.length;
    index=(index+step+count)%count;update();
  }
  function animate(end: number,done: () => void){
    cancelAnimationFrame(frame);
    const start=performance.now(),from=progress;
    function tick(now: number){
      const t=Math.min(1,(now-start)/(reduced.matches?1:780));
      progress=from+(end-from)*t*t*(3-2*t);render();
      if(t<1)frame=requestAnimationFrame(tick);else done();
    }
    frame=requestAnimationFrame(tick);
  }
  function open(kind: DeviceKind){
    if(mode)return;
    mode=kind;index=0;ready=false;
    document.body.classList.add('inspecting');controls.hidden=false;update();
    el('exit-device').focus();
    animate(1,()=>{
      ready=true;
      if(kind !== 'tv'){
        const clip=clips[kind];
        const player=document.createElement('iframe');
        player.title=clip.label+' video on YouTube';player.allow='encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen=true;player.referrerPolicy='strict-origin-when-cross-origin';
        const params = new URLSearchParams({
          playsinline: '1',
          start: String(clip.start),
          enablejsapi: '1',
          origin: location.origin,
        });
        player.src = 'https://www.youtube-nocookie.com/embed/' + clip.id + '?' + params;
        el('player').replaceChildren(player);phone.hidden=false;
        stopObservingPlayback = onFirstYouTubePlay(player, () => trackRoomEvent({event: 'clip_play', clip: kind}));
      }else{screen.hidden=false;align();}
    });
  }
  function close(){
    if(!mode)return;
    stopObservingPlayback?.();
    stopObservingPlayback = undefined;
    ready=false;screen.hidden=phone.hidden=true;el('player').replaceChildren();
    animate(0,()=>{mode=null;controls.hidden=true;document.body.classList.remove('inspecting');canvas.focus({preventScroll:true});render();});
  }
  el('prev').onclick=()=>change(-1);el('next').onclick=()=>change(1);el('exit-device').onclick=close;
  window.addEventListener('keydown',e=>{
    if(!mode)return;
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1);}
  });
  function pose(aspect: number,roomView: number,roomCenter: number){
    if(!mode)return;
    const obj=objects[mode];
    const focus=obj.getWorldPosition(new T.Vector3());
    const target=new T.Vector3(roomCenter,1.85,0).lerp(focus,progress);
    const extent=mode==='tv'?Math.max(1.95,3.05/aspect):Math.max(4.3,3/aspect);
    const height=T.MathUtils.lerp(roomView,extent,progress);
    Object.assign(camera,{top:height/2,bottom:-height/2,left:-height*aspect/2,right:height*aspect/2});
    // End just in front of the device so intervening furniture stays behind the lens.
    camera.position.lerp(focus.clone().add(new T.Vector3(0,0,4)),progress);
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function align(){
    if(screen.hidden||!ready||!mode)return;
    const obj=tvScreen;
    const w=2.55,h=1.38;
    const center=obj.getWorldPosition(new T.Vector3()).project(camera);
    const px=canvas.clientWidth/(camera.right-camera.left);
    Object.assign(screen.style,{width:w*px+'px',height:h*px+'px',left:(1+center.x)*canvas.clientWidth/2-w*px/2+'px',top:(1-center.y)*canvas.clientHeight/2-h*px/2+'px'});
  }
  return {open,pose,align,get active(){return mode!==null;}};
}
