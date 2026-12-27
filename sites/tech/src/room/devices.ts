import {phoneBrowser} from './phone-browser.js';
import {mediaBase} from './media.js';
import type {Object3D, OrthographicCamera} from 'three';
import {trackRoomEvent} from './analytics.js';
import {requireElement} from './dom.js';
import * as T from './vendor/three.module.min.js';

type ClipKind = 'snow' | 'skate';
type DeviceKind = 'tv' | 'phone';

interface DeviceOptions {
  camera: OrthographicCamera;
  render(): void;
  canvas: HTMLCanvasElement;
  tvScreen: Object3D;
  phone: Object3D;
}

const clipBase=mediaBase+'clips/';
const trailerUrl=clipBase+'karma-k8s-teaser-b17dc8d2.mp4';
const clips={
  snow:{
    id:'mcYNyHXevnM',start:140,
    title:'Tetnuldi T2 · Snowboard POV', duration:'0:40',
    file:'tetnuldi-t2-0220-0300',
  },
  skate:{
    id:'sTfFjkGyIBc',start:23,
    title:'Limassol · Longboarding in Mesa Geitonia', duration:'0:30',
    file:'limassol-longboarding-0000-0030',
  },
};
const phoneClips: ClipKind[] = ['snow', 'skate'];

export function devices({camera,render,canvas,tvScreen,phone: phoneModel}: DeviceOptions){
  const el=(id: string)=>requireElement('#' + id);
  const screen=el('device-screen'),controls=el('device-controls'),phone=el('phone');
  const twitch=el('twitch'),broadcast=el('broadcast');
  const trailer=requireElement<HTMLVideoElement>('video',twitch);
  const trailerError=requireElement('.clip-error',twitch);
  const music=requireElement<HTMLAudioElement>('#music-audio');
  const player=el('player');
  const link=requireElement<HTMLAnchorElement>('#device-link');
  const russian=location.pathname.startsWith('/ru/');
  const browser=phoneBrowser(russian);
  const objects={tv:tvScreen,phone:phoneModel};
  const clipButtons = new Map<ClipKind, HTMLButtonElement>();
  let mode: DeviceKind | null = null;
  let selectedClip = phoneClips[0];
  let onTwitch=true,progress=0,frame=0,ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(russian){
    el('trailer-title').textContent='Трейлер канала';
    el('twitch-videos').textContent='Видео';
    el('twitch-clips').textContent='Клипы';
    el('twitch-link').textContent='На Twitch ↗';
    requireElement('span',broadcast).textContent='Открыть канал ↗';
  }
  trailerError.textContent=russian?'Трейлер недоступен. Канал можно открыть на Twitch.':'Trailer unavailable. You can open the channel on Twitch.';
  trailer.addEventListener('error',()=>{trailerError.hidden=false;});
  el('phone-library-title').textContent=russian?'Ролики':'Clips';
  requireElement('span',el('open-clips')).textContent=el('phone-library-title').textContent;
  for (const kind of phoneClips) {
    const clip=clips[kind];
    const row=document.createElement('li');
    const button=document.createElement('button');
    button.type='button';
    button.textContent=clip.title;
    const duration=document.createElement('small');
    duration.textContent=clip.duration;
    button.append(duration);
    button.addEventListener('click',()=>{
      if (!ready || mode!=='phone' || selectedClip===kind) return;
      selectedClip=kind;
      update();
      showClip(kind);
    });
    clipButtons.set(kind,button);
    row.append(button);
    el('phone-clips').append(row);
  }
  function update(){
    const current = mode;
    if (!current) return;
    const isTV = current === 'tv';
    twitch.hidden=!isTV || !onTwitch;
    broadcast.hidden=!isTV || onTwitch;
    el('prev').hidden=el('next').hidden=!isTV;
    link.hidden=isTV || phone.classList.contains('home');
    let description;
    if(isTV){
      description=onTwitch?'Twitch · karma_k8s':'YouTube Gaming';
    }else{
      const clip=clips[selectedClip];
      description=phone.classList.contains('home')?'iFruit':clip.title;
      link.textContent=russian?'Полное видео на YouTube ↗':'Full video on YouTube ↗';
      link.href='https://www.youtube.com/watch?v='+clip.id+'&t='+clip.start;
      link.target='_blank';link.rel='noopener noreferrer';
      for (const [id,button] of clipButtons) button.setAttribute('aria-pressed',String(id===selectedClip));
    }
    el('device-state').textContent=description;
  }
  function stopVideo(video: HTMLVideoElement){
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  function clearPlayer(){
    const video=player.querySelector('video');
    if(video)stopVideo(video);
    player.replaceChildren();
  }
  function showClip(kind: ClipKind){
    clearPlayer();
    const clip=clips[kind];
    const video=document.createElement('video');
    const error=document.createElement('p');
    error.className='clip-error';
    error.hidden=true;
    error.setAttribute('role','status');
    error.textContent=russian?'Клип недоступен. Полное видео можно открыть на YouTube.':'This clip is unavailable. You can open the full video on YouTube.';
    video.controls=true;
    video.playsInline=true;
    video.preload='none';
    video.poster=clipBase+clip.file+'.webp';
    video.setAttribute('aria-label',clip.title);
    video.addEventListener('playing',()=>trackRoomEvent({event:'clip_play',clip:kind}),{once:true});
    video.addEventListener('error',()=>{error.hidden=false;});
    video.src=clipBase+clip.file+'.mp4';
    player.append(video,error);
  }
  async function playTrailer(){
    trailerError.hidden=true;
    trailer.muted=!music.paused;
    trailer.src=trailerUrl;
    try {
      await trailer.play();
    } catch (error) {
      // Some browsers lose user activation during the camera transition.
      if(error instanceof DOMException && error.name==='NotAllowedError' && !twitch.hidden && !screen.hidden){
        trailer.muted=true;
        await trailer.play().catch(()=>{}); // Native controls still allow manual play.
      }
    }
  }
  function change(){
    if(!ready||mode!=='tv')return;
    onTwitch=!onTwitch;
    update();
    if(onTwitch)void playTrailer();
    else stopVideo(trailer);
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
  function open(kind: DeviceKind, clip?: ClipKind){
    if(mode)return;
    mode=kind;onTwitch=true;ready=false;selectedClip=clip ?? phoneClips[0];
    phone.classList.toggle('home',kind==='phone' && !clip);
    document.body.classList.add('inspecting');controls.hidden=false;update();
    el('exit-device').focus();
    animate(1,()=>{
      ready=true;
      if(kind === 'phone'){
        if(clip)showClip(selectedClip);
        phone.hidden=false;
      }else{
        screen.hidden=false;
        align();
        void playTrailer();
      }
    });
  }
  el('open-clips').onclick=()=>{
    phone.classList.remove('home');
    showClip(selectedClip);
    update();
    el('phone-back').focus();
  };
  el('phone-back').onclick=()=>{
    clearPlayer();
    phone.classList.add('home');
    update();
    el('open-clips').focus();
  };
  function close(){
    if(!mode)return;
    if(mode==='tv' && onTwitch)stopVideo(trailer);
    ready=false;screen.hidden=phone.hidden=true;browser.close();clearPlayer();
    animate(0,()=>{mode=null;controls.hidden=true;document.body.classList.remove('inspecting');canvas.focus({preventScroll:true});render();});
  }
  el('prev').onclick=el('next').onclick=change;el('exit-device').onclick=close;
  window.addEventListener('keydown',e=>{
    if(!mode)return;
    if(e.key==='Escape'){e.preventDefault();if(!browser.back())close();}
    if(mode==='tv' && e.target!==trailer && (e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();change();}
  });
  function pose(aspect: number,roomView: number,roomCenter: number){
    if(!mode)return;
    const obj=objects[mode];
    const focus=obj.getWorldPosition(new T.Vector3());
    const target=new T.Vector3(roomCenter,1.85,0).lerp(focus,progress);
    // Keep the entire TV above the remote, including on short landscape screens.
    const available=controls.offsetTop/Math.max(1,canvas.clientHeight);
    const extent=mode==='tv'
      ? Math.max(1.95,(aspect<1?2.8:3.05)/aspect,1.6/Math.max(.1,available))
      : Math.max(.92,1.15/aspect);
    const height=T.MathUtils.lerp(roomView,extent,progress);
    const shift=mode==='tv'?Math.max(0,.78-(available-.5)*extent)*progress:0;
    Object.assign(camera,{top:height/2-shift,bottom:-height/2-shift,left:-height*aspect/2,right:height*aspect/2});
    // End just in front of the device so intervening furniture stays behind the lens.
    const offset=mode==='phone'?new T.Vector3(.08,1.17,.54):new T.Vector3(0,0,4);
    camera.position.lerp(focus.clone().add(offset),progress);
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
