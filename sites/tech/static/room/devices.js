import * as T from './vendor/three.module.min.js';

const channels=[
  ['YouTube Gaming','https://www.youtube.com/@karma-gg-gaming/videos'],
  ['Twitch','https://www.twitch.tv/karma_k8s'],
];
const clip='mcYNyHXevnM';
export function devices({camera,render,canvas,tvScreen,photo,lcd,snowboard}){
  const el=id=>document.getElementById(id);
  const screen=el('device-screen'),controls=el('device-controls'),broadcast=el('broadcast'),phone=el('phone');
  const buttons={tv:el('channels'),photo:el('photos'),snow:el('snow')};
  const angle=photo.rotation.y;
  let mode=null,index=0,progress=0,frame=0,ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){
    const isTV=mode==='tv', isPhoto=mode==='photo';
    broadcast.hidden=!isTV;el('lcd').hidden=!isPhoto;
    el('prev').hidden=el('next').hidden=mode==='snow';
    const link=el('device-link');link.hidden=isTV;
    let description;
    if(isTV){
      const [name,url]=channels[index];
      broadcast.href=url;broadcast.dataset.channel=index;
      broadcast.querySelector('small').textContent='HDMI 1  /  CH 0'+(index+1);
      broadcast.querySelector('strong').textContent=name;
      description=name;
    }else if(isPhoto){
      const img=el('lcd').querySelector('img');
      img.src='/img/webtoon/april-11/'+(index+1)+'.webp';
      description='April 11 · Frame '+(index+1)+' of 12';
      img.alt=description;el('lcd').querySelector('span').textContent=(index+1)+' / 12';
      link.textContent='Full journal ↗';link.href='/travel/april-11';link.target='_top';
    }else{
      description='Snowboard clip';
      link.textContent='YouTube ↗';link.href='https://www.youtube.com/watch?v='+clip;link.target='_blank';link.rel='noopener noreferrer';
    }
    el('device-state').textContent=description;
  }
  function change(step){
    if(!ready||mode==='snow')return;
    const count=mode==='tv'?channels.length:12;
    index=(index+step+count)%count;update();
  }
  function animate(end,done){
    cancelAnimationFrame(frame);
    const start=performance.now(),from=progress;
    function tick(now){
      const t=Math.min(1,(now-start)/(reduced.matches?1:780));
      progress=from+(end-from)*t*t*(3-2*t);render();
      if(t<1)frame=requestAnimationFrame(tick);else done();
    }
    frame=requestAnimationFrame(tick);
  }
  function open(kind){
    if(mode)return;
    mode=kind;index=0;ready=false;
    document.body.classList.add('inspecting');controls.hidden=false;update();
    el('exit-device').focus();
    animate(1,()=>{
      ready=true;
      if(mode==='snow'){
        const player=document.createElement('iframe');
        player.title='Snowboard video on YouTube';player.allow='encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen=true;player.referrerPolicy='strict-origin-when-cross-origin';
        player.src='https://www.youtube-nocookie.com/embed/'+clip+'?playsinline=1';
        el('player').replaceChildren(player);phone.hidden=false;
      }else{screen.hidden=false;align();}
    });
  }
  function close(){
    if(!mode)return;
    const prev=mode;ready=false;screen.hidden=phone.hidden=true;el('player').replaceChildren();
    animate(0,()=>{mode=null;controls.hidden=true;document.body.classList.remove('inspecting');buttons[prev].focus();render();});
  }
  for(const [kind,button] of Object.entries(buttons))button.onclick=()=>open(kind);
  el('prev').onclick=()=>change(-1);el('next').onclick=()=>change(1);el('exit-device').onclick=close;
  window.addEventListener('keydown',e=>{
    if(!mode)return;
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1);}
  });
  function pose(aspect,roomView){
    if(!mode)return;
    // Rotate the camera body to present its rear LCD to the visitor.
    photo.rotation.y=angle+(mode==='photo'?(Math.PI+.22-angle)*progress:0);
    const obj=mode==='photo'?lcd:mode==='tv'?tvScreen:snowboard;
    const focus=obj.getWorldPosition(new T.Vector3());
    const target=new T.Vector3(0,1.85,0).lerp(focus,progress);
    const extent=mode==='tv'?Math.max(1.95,3.05/aspect):mode==='photo'?Math.max(.54,.89/aspect):Math.max(4.3,3/aspect);
    const height=T.MathUtils.lerp(roomView,extent,progress);
    Object.assign(camera,{top:height/2,bottom:-height/2,left:-height*aspect/2,right:height*aspect/2});
    // End just in front of the device so intervening furniture stays behind the lens.
    camera.position.lerp(focus.clone().add(new T.Vector3(0,0,mode==='photo'?.75:4)),progress);
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function align(){
    if(screen.hidden||!ready||!mode)return;
    const obj=mode==='photo'?lcd:tvScreen;
    const w=mode==='photo'?.50:2.55,h=mode==='photo'?.28:1.38;
    const center=obj.getWorldPosition(new T.Vector3()).project(camera);
    const px=canvas.clientWidth/(camera.right-camera.left);
    Object.assign(screen.style,{width:w*px+'px',height:h*px+'px',left:(1+center.x)*canvas.clientWidth/2-w*px/2+'px',top:(1-center.y)*canvas.clientHeight/2-h*px/2+'px'});
  }
  return {open,pose,align,get active(){return mode!==null;}};
}
