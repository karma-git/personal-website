import {japan,fuji} from './japan.js';
import {cyprus,aegean} from './cyprus.js';
import * as T from './vendor/three.module.min.js';
import type {SceneTools,Paint} from './scene-types.js';

import {styles as ids, preferences, saveStyle} from './preferences.js';

const accents=['#ffad82','#83ff72','#49faff','#ff92bf','#ffc674','#4fb3ff'];
export function picker(change:(index:number,id:string,userChoice:boolean)=>void){
  const ru=location.pathname.startsWith('/ru/');
  const names=ru?['Оригинал','Слизерин','Неон','Майами','Япония','Кипр']:['Original','Slytherin','Neon','Miami','Japan','Cyprus'];
  const label=ru?'Стиль комнаты':'Room style';
  const main=document.querySelector('main')!;
  const bar=document.createElement('div');
  bar.className='styles';
  const trigger=document.createElement('button');
  trigger.setAttribute('aria-haspopup','menu');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','style-menu');
  const menu=document.createElement('div');
  menu.id='style-menu';
  menu.role='menu';
  menu.ariaLabel=label;
  menu.hidden=true;
  const shield=document.createElement('div');
  shield.className='style-shield';
  shield.hidden=true;
  bar.append(trigger,menu);
  main.append(shield,bar);
  let current=0;

  function close(focus=true){
    menu.hidden=shield.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(focus)trigger.focus({preventScroll:true});
  }
  function open(){
    document.querySelector<HTMLDetailsElement>('#room-map')!.open=false;
    menu.hidden=shield.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    buttons[current].focus();
  }
  trigger.onclick=()=>menu.hidden?open():close();
  shield.onpointerdown=e=>e.preventDefault();
  shield.onclick=()=>close();
  document.addEventListener('focusin',e=>{
    if(!menu.hidden && !bar.contains(e.target as Node))close(false);
  });
  const buttons=ids.map((id,i)=>{
    const b=document.createElement('button');
    b.textContent=names[i];
    b.role='menuitemradio';
    b.tabIndex=-1;
    b.style.setProperty('--tone',accents[i]);
    b.onclick=e=>{
      close();
      if(e.isTrusted)saveStyle(id);
      select(i,e.isTrusted);
    };
    menu.append(b);
    return b;
  });
  bar.onkeydown=e=>{
    if(e.key==='Tab'){close(false);return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    if(menu.hidden){open();return}
    const i=buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
    buttons[e.key==='Home'?0:e.key==='End'?ids.length-1:(i+step+ids.length)%ids.length].focus();
  };
  function select(i:number,userChoice=false){
    current=i;
    trigger.textContent=names[i];
    trigger.ariaLabel=label+' · '+names[i];
    trigger.style.setProperty('--tone',accents[i]);
    buttons.forEach((b,j)=>b.setAttribute('aria-checked',String(i===j)));
    main.style.background=i?'radial-gradient(ellipse at 50% 56%, '+['','#146050','#48206b','#b84d78','#795328','#1662b8'][i]+', '+['','#051418','#090b24','#301d46','#211820','#081b3a'][i]+' 82%)':'';
    main.style.setProperty('--accent',accents[i]);
    change(i,ids[i],userChoice);
  }
  const url=new URL(location.href);
  const linked=url.searchParams.get('style');
  if(linked && ids.includes(linked))saveStyle(linked);
  if(url.searchParams.has('style')){
    url.searchParams.delete('style');
    history.replaceState(history.state,'',url);
  }
  select(ids.indexOf(preferences.style ?? 'original'));
}

export function decorate(i:number,root:T.Group,station:T.Group,{mesh,group,box,cyl,label,paint,hitbox,target}:SceneTools,render:()=>void):((active:boolean)=>void)|void{
  const magic=i===1,club=i===2,beach=i===3;
  const accent=accents[i],dark='#101527';
  const neon=(color:string)=>new T.MeshBasicMaterial({color,toneMapped:false});
  const glow=neon(accent);
  const metal=new T.MeshStandardMaterial({color:'#dbe9ff',metalness:.73,roughness:.27});
  const ball=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string|T.Material)=>{
    const m=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);m.scale.set(w,h,d);return m;
  };
  function tube(p:T.Object3D,points:number[][],r:number,c:string|T.Material){
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
    return mesh(p,new T.TubeGeometry(curve,36,r,8),c,0,0,0);
  }
  const wall=group(root,-2.62,3,-3.38);
  const sky=group(root,-4.76,3.04,.45,Math.PI/2);
  const scenic:Paint=i===4?fuji:i===5?aegean:(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    const colors=magic?['#44efc8','#057365','#001828']:club?['#100834','#7120a6','#f34990']:['#7e42bb','#ff6088','#ffce74'];
    colors.forEach((v,k)=>g.addColorStop(k/2,v));c.fillStyle=g;c.fillRect(0,0,w,h);
    if(magic){
      for(let j=0;j<20;j++){
        c.fillStyle='#82fff121';c.beginPath();c.moveTo(j*43,0);c.lineTo(j*43+34,0);c.lineTo(j*43-220,h);c.fill();
      }
      for(let j=1;j<70;j++){
        c.strokeStyle='#afffde70';c.beginPath();c.arc(j*179%w,j*97%h,j%8+1,0,7);c.stroke();
      }
    }else{
      c.fillStyle=club?'#ff509c':'#fff097';c.beginPath();c.arc(.59*w,.47*h,h*.31,0,7);c.fill();
      if(beach){
        for(let j=0;j<13;j++){c.fillStyle=j<6?'#fe8282':'#912578';c.fillRect(0,h*(.46+j*.045),w,j+2)}
      }else for(let j=0;j<23;j++){
        const y=h*(.24+(j*17%11)*.052);
        c.fillStyle=j%2?'#130e33':'#281445';c.fillRect(j*34,y,36,h);
        for(let k=0;k<21;k++){c.fillStyle=k%3?'#00ffeb':'#ff538a';c.fillRect(j*34+4+(k*j%3)*9,y+k*15+6,6,6)}
      }
    }
  };
  label(sky,0,0,0,4.14,2.7,scenic);
  if(i!==4&&i!==5)for(const x of [-2.08,0,2.08])box(sky,x,0,.03,.065,2.76,.08,dark);
  if(i!==5){
    for(const y of [-1.34,1.34])box(sky,0,y,.04,4.2,.045,.06,glow);
    for(const x of [-4.84,6.83])box(root,x,.07,0,.04,.04,7,glow);
    box(root,.96,.08,3.47,11.76,.042,.04,glow);
    box(root,.96,4.71,-3.44,11.8,.044,.045,glow);
    box(station,0,.04,.64,4.15,.048,.045,glow);
  }
  // Replace only the standby art. The existing screen remains the camera anchor.
  label(root,.93,2,-2.14,2.55,1.38,(c,w,h)=>{
    scenic(c,w,h);c.fillStyle=i===5?'#0a2852bd':'#090c22c9';c.fillRect(0,h*.36,w,h*.4);
    c.fillStyle='#fff';c.font='italic 900 78px sans-serif';c.textAlign='center';
    c.fillText(['','DEEP LAKE','NIGHT FM','OCEAN 86','FUJI FM','CYPRUS FM'][i],w/2,h*.61);
    c.font='bold 27px monospace';c.fillText('▶   TV   /   01 + 02',w/2,h*.71);
  });
  if(i===4){japan(root,wall,sky,{mesh,group,box,cyl,label},render);return}
  if(i===5){return cyprus(root,wall,sky,{mesh,group,box,cyl,label,hitbox,target},render)}
  label(root,.93,3.61,-3.32,2.76,1.07,paint(dark,accent,[['','S E R P E N S','KARMA // 77','PALM CLUB'][i]]));
  if(magic){
    // Stagger the masonry seams and leave the interactive wall gear exposed.
    for(let row=0;row<12;row++)for(let j=0;j<13;j++){
      const x=-4.53+j*.96+(row%2)*.48;
      if(x>6.49)continue;
      box(root,x,.22+row*.395,-3.47,.943,.382,.035,['#31434c','#26353f','#273b46','#364850'][(j*7+row*3+j*row)%4]);
    }
    for(const x of [-1.12,0,1.12]){
      const a=group(wall,x,-.36,0);
      box(a,0,-.18,0,1.04,2.65,.085,'#072228');
      tube(a,[[-.51,-1.55,.1],[-.51,.64,.1],[0,1.49,.1],[.51,.64,.1],[.51,-1.55,.1]],.075,metal);
      tube(a,[[-.41,-1.4,.11],[-.41,.56,.11],[0,1.32,.11],[.41,.56,.11],[.41,-1.4,.11]],.021,glow);
      const s=group(a,0,.13,.18);
      tube(s,[[.17,.48,0],[-.2,.39,0],[-.23,.08,0],[.22,-.28,0],[.13,-.58,0],[-.21,-.78,0]],.081,metal);
      ball(s,.17,.48,0,.14,.1,.1,metal);ball(s,.2,.51,.092,.03,.03,.03,glow);
    }
    const lid=group(group(station,-.89,.49,-.22,.12),0,.033,-.36);
    lid.rotation.x=-.14;
    label(lid,0,.365,.027,1.03,.63,paint('#021408','#7aff17',['> LINUX','karma@blade']));
    const green=new T.PointLight('#54ff00',5,2.5);green.position.set(-.89,1.12,-.03);station.add(green);
  }else if(club){
    box(wall,0,.1,0,4.18,1.72,.13,dark);
    for(const y of [-.73,.93])box(wall,0,y,.09,4.18,.046,.09,glow);
    label(wall,0,.1,.14,4.12,1.52,(c,w,h)=>{
      c.fillStyle='#190d2b';c.fillRect(0,0,w,h);
      c.font='italic 900 108px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
      c.shadowColor='#ff007e';c.shadowBlur=29;
      for(let j=0;j<5;j++){c.fillStyle=j===4?'#fff5fb':'#ff1685';c.fillText('After Hource',w/2,h*.48+8-j*2,w*.94)}
      c.font='bold 23px monospace';c.fillStyle=accent;c.fillText('K A R M A    /    B A R    +    F M',w/2,h*.83);
    });
    // Extrude the exact glyphs as horizontal runs with a single instanced draw.
    const mask=document.createElement('canvas');
    mask.width=768;mask.height=284;
    const ctx=mask.getContext('2d')!;
    ctx.font='italic 900 108px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('After Hource',384,284*.48,768*.94);
    const data=ctx.getImageData(0,0,768,284).data;
    const runs:T.Matrix4[]=[];
    for(let y=0;y<284;y++){
      let start=-1;
      for(let x=0;x<=768;x++){
        if(x<768&&data[4*(y*768+x)+3]>120){
          if(start<0)start=x;
        }else if(start>=0){
          const u=4.12/768;
          runs.push(new T.Matrix4().makeScale((x-start)*u,u*1.04,.062)
            .setPosition(((x+start)/2-384)*u,.1+(141.5-y)*u,.172));
          start=-1;
        }
      }
    }
    const letters=new T.InstancedMesh(new T.BoxGeometry(),neon('#fff4fc'),runs.length);
    runs.forEach((m,k)=>letters.setMatrixAt(k,m));
    wall.add(letters);
    const halo=new T.PointLight('#ff006c',3,3);
    halo.position.set(0,.1,.56);wall.add(halo);
    const pink=neon('#ff217b');
    for(let j=0;j<3;j++){
      tube(wall,[[-2,-1-j*.16,0],[1.62,-1-j*.16,0],[1.95,-1.2-j*.16,0],[2,-2.82,0]],.053,j===1?pink:metal);
    }
    const bar=group(root,5.25,0,-1.92);
    box(bar,0,.58,0,2.96,1.12,.88,dark);
    box(bar,0,1.18,0,3.12,.16,1.04,metal);
    for(let j=-13;j<=13;j++)box(bar,j*.105,.58,.45,.04,1,.04,'#485170');
    for(const y of [.15,1.06])box(bar,0,y,.49,2.97,.057,.06,pink);
    for(let j=-4;j<=4;j++){
      const c=j%2?glow:pink;
      cyl(bar,j*.31,1.45,-.21,.081,.38,c);cyl(bar,j*.31,1.69,-.21,.04,.14,c);
      cyl(bar,j*.31,1.45,-.21,.084,.14,dark);
    }
  }else{
    for(let j=0;j<8;j++)box(sky,0,1.31-j*.155,.09,4.18,.045,.12,'#ffc794').rotation.x=.32;
    label(wall,0,.07,0,3.93,2.38,(c,w,h)=>{
      c.fillStyle='#382443';c.fillRect(0,0,w,h);c.font='bold 53px Georgia';c.textAlign='center';
      ['ABCDEFGH','IJKLMNOPQ','RSTUVWXYZ'].forEach((line,k)=>{
        c.fillStyle='#ffdead';[...line].forEach((l,j)=>c.fillText(l,(j+.5)*w/line.length,128+k*137));
      });
    });
    for(let k=0;k<3;k++){
      const y=1.1-k*.7;
      tube(wall,[[-1.95,y,.04],[0,y-.16,.04],[1.95,y,.04]],.018,dark);
      for(let j=-4;j<=4;j++)ball(wall,j*.445,y-.21+j*j*.008,.06,.062,.088,.062,neon(['#ffff60','#43ffca','#ff5277'][(j+6+k)%3]));
    }
    for(const [x,z,size] of [[6.12,.24,.92],[-1.97,-1.9,.7]]){
      const palm=group(root,x,0,z);palm.scale.setScalar(size);
      cyl(palm,0,.34,0,.4,.64,'#ef7292');
      tube(palm,[[0,.5,0],[.18,1.9,0],[0,3.18,0]],.104,'#713848');
      for(let j=0;j<11;j++){
        const leaf=group(palm,0,3.17,0,j*2.4);
        leaf.rotation.order='YXZ';leaf.rotation.x=j%2?.42:-.25;
        for(let k=0;k<7;k++){
          const t=k/6;
          ball(leaf,0,.34*Math.sin(t*3.5),.14+t*1.1,.205-.125*t,.048,.24,j%2?'#007967':'#21ba89').rotation.x=t*1.94-.88;
        }
      }
    }
  }
}
