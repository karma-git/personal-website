import * as T from './vendor/three.module.min.js';

export function portrait(camera:T.OrthographicCamera,anchor:T.Group,render:()=>void){
  const ru=location.pathname.startsWith('/ru/');
  const names=ru?['Комната','Лицо','Образ','Со спины']:['Room','Face','Outfit','Back'];
  const controls=document.createElement('div');
  controls.className='portrait-controls';
  controls.hidden=true;
  const main=document.querySelector('main')!;
  main.append(controls);
  const canvas=main.querySelector('canvas')!;
  canvas.setAttribute('aria-keyshortcuts','A D C B M');
  canvas.ariaLabel=ru?'Комната Андрея. A — портрет, D — стол, C — резюме, B — блог, M — плеер.':canvas.ariaLabel+' Press A for portrait.';
  const url=new URL(location.href);
  let mode=0;
  const buttons=names.map((name,k)=>{
    const b=document.createElement('button');
    b.textContent=k?name:'← '+name;
    b.onclick=()=>show(k);controls.append(b);return b;
  });
  const soft=new T.PointLight('#ffdfc8',3,4);
  soft.position.set(.56,3.55,1.66);anchor.add(soft);soft.visible=false;
  function show(k:number){
    mode=k;
    soft.visible=!!k;
    controls.hidden=!k;
    document.body.classList.toggle('portrait',!!k);
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
    const link=new URL(location.href);
    if(k)link.searchParams.set('view',['','face','outfit','back'][k]);
    else link.searchParams.delete('view');
    history.replaceState(history.state,'',link);
    render();
    (k?buttons[k]:canvas).focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{if(mode&&e.key==='Escape'){e.preventDefault();show(0)}});
  return {
    get active(){return mode!==0},
    start(){const k=['','face','outfit','back'].indexOf(url.searchParams.get('view')||'');if(k>0)show(k)},
    visit(){show(1)},
    close(){show(0)},
    pose(aspect:number){
      if(!mode)return;
      const [x,y,z,az,pitch,height,width]=[
        [],[-.118,2.573,.081,.17,.062,1.43,1.08],
        [-.294,1.64,.025,.113,.352,3.82,2.56],
        [.012,1.88,.02,2.25,.25,3.63,2.58]
      ][mode];
      const focus=anchor.position.clone().add(new T.Vector3(x,y,z));
      const d=Math.max(height,width/aspect);
      Object.assign(camera,{left:-d*aspect/2,right:d*aspect/2,bottom:-d/2,top:d/2,near:mode===2?.1:13.12,far:mode===1?16.1:90});
      camera.updateProjectionMatrix();
      camera.position.copy(focus).add(new T.Vector3(Math.sin(az),pitch,Math.cos(az)).multiplyScalar(15));
      camera.lookAt(focus);
    }
  };
}
