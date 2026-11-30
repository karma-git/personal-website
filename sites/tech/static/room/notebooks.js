import * as T from './vendor/three.module.min.js';
import {roles} from './employment.js';

const companies = [...new Set(roles.map(job => job.company))];
const width = .55, height = .65;
const accents = ['#715821','#9b4140','#365e58','#87492e'];

function paper(text, color, side = "right") {
  const isCover = side === 'cover';
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.round(canvas.width * height / width);
  const c = canvas.getContext('2d');
  c.fillStyle = isCover ? color : '#efe4c9';
  c.fillRect(0,0,canvas.width,canvas.height);
  c.fillStyle = isCover ? '#f0d9b2' : color;
  c.fillRect(56,58,98,9);
  let y = 110;
  for (const [value,size,font,ink] of text) {
    c.font = font+' '+size+'px '+(font==='italic'?'Georgia':'Arial');
    c.fillStyle = ink || (isCover?'#fff1d2':'#292725');
    c.textBaseline = 'top';
    let line = '';
    for (const word of value.split(' ')) {
      const next = line ? line+' '+word : word;
      if (line && c.measureText(next).width > 648) {c.fillText(line,56,y); y+=size*1.14;line=word;}
      else line=next;
    }
    c.fillText(line,56,y);y+=size*1.14+22;
  }
  if (!isCover) {
    const near = side === 'left' ? canvas.width : 0;
    const gutter = c.createLinearGradient(near,0,near + (near ? -68 : 68),0);
    gutter.addColorStop(0,'rgba(76,49,28,.32)');
    gutter.addColorStop(1,'rgba(76,49,28,0)');
    c.fillStyle=gutter;c.fillRect(0,0,canvas.width,canvas.height);
    c.fillStyle='#82745a';c.font='italic 29px Georgia';
    c.fillText(side==='left'?'i':'ii',near?56:canvas.width-72,canvas.height-48);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:texture,toneMapped:false});
}

export function notebooks({parent,box,group,target,camera,render}) {
  const controls=document.querySelector('#book-controls'), opener=document.querySelector('#open-book');
  const summary=document.querySelector('#book-summary');
  let closeUp=false, active=null, amount=0, frame=0, returning=false, queued=null;
  const volumes=companies.map((company,i)=>{
    const entries=roles.filter(job=>job.company===company);
    const accent=accents[i], level=companies.length-i-1;
    const model=group(parent,-.23+.035*i,.12*level,-.02*i,-.04*i);
    model.rotation.order='YXZ';model.rotation.x=-Math.PI/2;
    const right=group(model,0,0,0),left=group(model,0,0,.018);
    function leaf(hinge,sign,material) {
      box(hinge,sign*width/2,0,-.024,width+.025,height+.025,.031,accent);
      box(hinge,sign*width/2,0,0,width,height,.024,'#d3c4a4');
      const surface=new T.Mesh(new T.PlaneGeometry(width,height),material);
      surface.position.set(sign*width/2,0,.013);hinge.add(surface);
    }
    const job=entries[0], oldest=entries[entries.length-1];
    leaf(left,-1,paper([['WORK NOTEBOOK',40,'bold'],[company,104,'bold'],[oldest.dates.split(' – ')[0]+' – '+job.dates.split(' – ')[1],56,'italic'],[entries.length>1?'Moscow, Russia / Belarus':job.location,48,'normal']],accent,'left'));
    const details=entries.flatMap(r=>[[r.role,entries.length>1?55:68,'bold'],[r.dates,44,'italic'],[r.details,entries.length>1?46:58,'normal']]);
    leaf(right,1,paper(details,accent));
    const cover=new T.Mesh(new T.PlaneGeometry(width,height),paper([['WORK / CV',58,'bold'],[company,104,'bold']],accent,'cover'));
    cover.position.set(-width/2,0,-.041);cover.rotation.y=Math.PI;left.add(cover);
    left.rotation.y=Math.PI;
    const volume={model,left,company,index:i};
    target(model,()=>open(volume),company+' · Read work notebook');
    return volume;
  });
  const startPos=new T.Vector3(),startRot=new T.Quaternion();
  function open(volume){
    if(active) return;
    closeUp=false;document.querySelector('#book-zoom').textContent='Zoom in';
    active=volume;parent.updateWorldMatrix(true,true);
    volume.model.getWorldPosition(startPos);volume.model.getWorldQuaternion(startRot);
    document.body.classList.add('reading-book');
    controls.hidden=false;document.querySelector('#book-close').focus();
    summary.textContent=roles.filter(r=>r.company===volume.company).map(r=>[r.company,r.role,r.dates,r.location,r.details].join('. ')).join(' ');
    animate(1);
  }
  function animate(end){
    cancelAnimationFrame(frame);
    const initial=amount, start=performance.now();
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:780;
    function tick(now){
      const t=Math.min(1,(now-start)/duration);
      amount=initial+(end-initial)*(t*t*(3-2*t));render();
      if(t<1){frame=requestAnimationFrame(tick);return;}
      if(end===0){active=null;returning=false;
        if(queued!==null){const next=queued;queued=null;open(volumes[next]);}
        else {controls.hidden=true;document.body.classList.remove('reading-book');opener.focus();}
        render();
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function close(next=null){if(!active||returning)return;returning=true;queued=next;animate(0);}
  function step(direction){if(active)close((active.index+direction+volumes.length)%volumes.length);}
  document.querySelector('#book-zoom').onclick=e=>{
    closeUp=!closeUp;e.currentTarget.textContent=closeUp?'Full spread':'Zoom in';render();
  };
  opener.onclick=()=>open(volumes[0]);
  document.querySelector('#book-prev').onclick=()=>step(-1);
  document.querySelector('#book-next').onclick=()=>step(1);
  document.querySelector('#book-close').onclick=()=>close();
  window.addEventListener('keydown',e=>{if(!active)return;
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
  });
  return {get active(){return !!active;},get progress(){return amount;},
    pose(){
      if(!active)return;
      camera.updateMatrixWorld();
      const {model,left}=active;
      const pageCount=closeUp?1:2;
      const scale=Math.min((camera.right-camera.left)*.90/(pageCount*width),(camera.top-camera.bottom)*.82/height);
      const destination=new T.Vector3(closeUp?-width*scale/2:0,0,-3).applyMatrix4(camera.matrixWorld);
      const position=startPos.clone().lerp(destination,amount);
      position.y+=Math.sin(Math.PI*amount)*.9;
      model.position.copy(parent.worldToLocal(position));
      const orientation=startRot.clone().slerp(camera.quaternion,amount);
      model.quaternion.copy(parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));
      model.scale.setScalar(1+(scale-1)*amount);
      left.rotation.y=Math.PI*(1-amount)+.075*amount;
    }
  };
}
