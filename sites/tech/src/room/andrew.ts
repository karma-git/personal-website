import * as T from './vendor/three.module.min.js';
import type {SceneTools} from './scene-types.js';

type Point=[number,number,number];
type Finish=string|T.Material;
const V=(a:Point)=>new T.Vector3(...a);

// All dimensions in the room GLB's units. Origin directly above the chair spindle.
export function andrew(i:number,a:T.Group,{mesh,group,box,cyl}:SceneTools){
  const robe=i===1, club=i===2, palm=i===3,samurai=i===4;
  const skin='#d5906b', ear='#b76850',hair='#733b20',beard='#8a4625';
  const cloth=['#35394a','#101d22','#161b2b','#00a89d','#181921'][i];
  const trim=['#747588','#00995a','#ea3057','#fde49e','#bd3322'][i];
  const pants=palm?'#335f98':'#202535';
  const gold=new T.MeshStandardMaterial({color:'#e4ae61',metalness:.65,roughness:.27});
  const lit=new T.MeshBasicMaterial({color:'#61ffef',toneMapped:false});
  const sphere=new T.SphereGeometry(1,24,18);
  function oval(p:T.Object3D,pos:Point,size:Point,c:Finish){
    const m=mesh(p,sphere,c,...pos);m.scale.set(...size);return m;
  }
  function link(p:T.Object3D,x:Point,y:Point,r:number,end:number,c:Finish){
    const v=V(y).sub(V(x)),mid=V(x).lerp(V(y),.5);
    const m=mesh(p,new T.CylinderGeometry(end,r,v.length(),20),c,mid.x,mid.y,mid.z);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
  }
  function line(p:T.Object3D,pts:Point[],r:number,c:Finish){
    const path=new T.CatmullRomCurve3(pts.map(V));
    return mesh(p,new T.TubeGeometry(path,24,r,7),c,0,0,0);
  }
  // Loft elliptical sections for jaw, skull, clothes and lapels.
  function loft(p:T.Object3D,rings:[number,number,number,number][],c:Finish){
    const xyz:number[]=[],index:number[]=[],n=48;
    rings.forEach(([y,w,d,z],j)=>{
      for(let k=0;k<n;k++){
        const t=k*2*Math.PI/n;
        xyz.push(w*Math.sin(t),y,z+d*Math.cos(t));
        const u=(j-1)*n+k,v=(j-1)*n+(k+1)%n;
        if(j)index.push(u,v,u+n,v,v+n,u+n);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals();
    return mesh(p,g,c,0,0,0);
  }
  // Seat at .882. Knees remain below the underside of the desk at 1.475.
  oval(a,[0,1.055,0],[.295,.173,.365],pants);
  for(const s of [-1,1]){
    const knee:Point=[-.69,1.012,s*.285],ankle:Point=[-.78,.226,s*.31];
    link(a,[0,1.07,s*.17],knee,.178,.142,pants);
    oval(a,knee,[.153,.144,.143],pants);
    link(a,knee,ankle,.14,.098,pants);
    oval(a,[-.872,.17,s*.31],[.248,.124,.134],'#171c29');
    oval(a,[-.872,.088,s*.31],[.255,.047,.137],'#d2c8b7');
    for(let k=0;k<3;k++)link(a,[-.89-.05*k,.284-.005*k,s*.31-.07],[-.89-.05*k,.284-.005*k,s*.31+.07],.011,.011,trim);
  }
  const b=group(a,-.045,0,0,-.75);
  loft(b,[[1.02,.31,.267,0],[1.18,.343,.276,0],[1.53,.32,.231,.03],[1.895,.393,.249,.072],[2.043,.39,.204,.085],[2.12,.21,.157,.088],[2.13,.01,.01,.093]],cloth);
  cyl(b,0,2.18,.092,.146,.34,skin);
  if(!i)oval(b,[0,2,-.087],[.361,.201,.217],cloth);
  if(robe){
    loft(b,[[.54,.48,.118,-.62],[.95,.463,.143,-.54],[1.5,.4,.13,-.275],[2,.38,.14,-.07],[2.09,.22,.077,-.04]],cloth);
    line(b,[[-.33,2.014,.097],[0,2.137,-.104],[.33,2.014,.097]],.09,'#00603c');
  }
  for(const s of [-1,1]){
    line(b,[[s*.21,2.094,.177],[s*.17,2.021,.259],[s*.044,1.814,.322]],palm?.042:.032,trim);
    if(!i)line(b,[[s*.166,2.048,.25],[s*.123,1.89,.322],[s*.137,1.72,.304]],.009,'#b6b7b9');
    if(club){
      line(b,[[s*.25,1.973,.281],[s*.22,1.748,.31],[s*.04,1.543,.265]],.018,lit);
      oval(b,[s*.255,2.068,.068],[.1,.145,.181],'#252d42');
    }
    if(robe)line(b,[[s*.04,1.818,.32],[s*.041,1.43,.267],[s*.073,1.07,.272]],.027,trim);
  }
  if(club||samurai){
    const sword=group(b,0,1.693,-.346);sword.rotation.z=-.736;
    cyl(sword,0,-.226,0,.063,1.78,'#101524');
    cyl(sword,0,-1.11,0,.066,.094,gold);
    cyl(sword,0,.639,0,.071,.105,gold);
    cyl(sword,0,.716,0,.151,.041,'#202234');
    cyl(sword,0,.742,0,.143,.014,gold);
    cyl(sword,0,1.05,0,.059,.61,'#24172c');
    for(let j=0;j<9;j++){
      const wrap=cyl(sword,0,.79+j*.062,0,.063,.029,'#c72548');
      wrap.rotation.z=j%2?.28:-.28;
    }
    cyl(sword,0,1.364,0,.067,.053,gold);
    for(const y of [-.26,.33])cyl(sword,0,y,0,.073,.08,trim);
    line(b,[[-.28,1.24,.15],[0,1.652,.303],[.293,2.022,.216],[.315,2.098,0],[.31,2.023,-.34]],.046,'#272437');
  }
  const lacquer=new T.MeshStandardMaterial({color:'#1b242e',metalness:.48,roughness:.29});
  if(samurai){
    for(let k=0;k<8;k++){
      const y=1.122+k*.113,w=.36+.044*Math.max(0,k-4)/3;
      loft(b,[[y-.067,w,.305,.028],[y+.049,w-.015,.29,.037],[y+.058,w-.029,.28,.036]],lacquer);
      for(const s of [-1,1]){
        for(const z of [-1,1]){
          const x=s*w*.42;
          link(b,[x-.029,y-.051,z*.276+.034],[x+.029,y+.054,z*.276+.034],.012,.012,trim);
          link(b,[x+.029,y-.051,z*.276+.034],[x-.029,y+.054,z*.276+.034],.012,.012,trim);
        }
        oval(b,[s*w*.76,y,.229],[.014,.014,.014],gold);
      }
    }
    for(const s of [-1,1]){
      const pad=group(b,s*.403,2.079,.072);
      pad.rotation.z=s*.48;
      for(let j=0;j<5;j++){
        const y=-j*.071;
        box(pad,0,y,0,.194,.074,.526,lacquer);
        box(pad,s*.098,y-.03,0,.014,.013,.534,j%2?gold:trim);
        for(let k=-2;k<=2;k++){
          oval(pad,[s*.104,y+.009,k*.105],[.011,.013,.013],gold);
          link(pad,[s*.107,y-.048,k*.105-.027],[s*.107,y+.028,k*.105+.024],.009,.009,trim);
        }
      }
    }
  }
  function leaf(p:T.Group,x:number,y:number,z:number,r:number){
    const sprig=group(p,x,y,z);sprig.rotation.z=r;
    link(sprig,[0,-.084,0],[0,.095,0],.006,.003,'#fff0bd');
    for(let k=0;k<3;k++)for(const s of [-1,1])
      oval(sprig,[s*.028,k*.046-.036,0],[.017,.047,.01],k%2?'#ffdb85':'#e2ffd5').rotation.z=-s*.69;
  }
  if(palm){
    for(let j=0;j<4;j++)for(const s of [-1,1]){
      const x=s*(.127+.045*(j%2));
      leaf(b,x,1.235+j*.202,[.251,.226,.261,.287][j],s*(j%2?.4:-.45));
    }
    for(let j=0;j<5;j++)oval(b,[0,1.2+j*.144,[.276,.274,.267,.29,.315][j]],[.015,.015,.013],trim);
  }
  // Elbows stay outside the desk edge. Wrists rest on the mat, fingers over the keys.
  for(const s of [-1,1]){
    const shoulder:Point=[-.106+s*.263,1.949,.05+s*.254];
    const elbow:Point=[-.428+s*.094,1.765,s*.455];
    const wrist:Point=[-1.026,1.751,.128+s*.205];
    const cuff=V(shoulder).lerp(V(elbow),.704).toArray() as Point;
    oval(a,shoulder,[.174,.178,.175],cloth);
    link(a,shoulder,cuff,.174,.15,cloth);
    link(a,cuff,elbow,palm?.11:.149,palm?.102:.134,palm?skin:cloth);
    oval(a,elbow,[.138,.129,.135],palm?skin:cloth);
    link(a,elbow,wrist,palm?.104:.13,.078,palm?skin:cloth);
    if(!palm)link(a,V(elbow).lerp(V(wrist),.82).toArray() as Point,wrist,.092,.083,trim);
    if(palm)leaf(a,shoulder[0]-.06,1.931,shoulder[2]+.16,-.6);
    oval(a,[-1.11,1.743,wrist[2]],[.152,.061,.099],skin);
    for(let k=-2;k<=1;k++){
      const z=wrist[2]+s*(k+.5)*.043;
      line(a,[[-1.165,1.747,z],[-1.256,1.745,z],[-1.34+.018*Math.abs(k),1.713,z]],.02,skin);
    }
    oval(a,[-1.15,1.723,wrist[2]-s*.096],[.086,.034,.033],skin).rotation.y=-s*.36;
  }
  const h=group(a,-.118,2.534,.081,.099);
  h.rotation.x=-.075;
  loft(h,[[-.329,.082,.08,.115],[-.258,.219,.209,.04],[-.119,.292,.283,.007],[.013,.32,.323,0],[.212,.315,.295,-.02],[.343,.261,.25,-.029],[.405,.11,.11,-.023],[.41,.001,.001,0]],skin);
  loft(h,[[-.401,.01,.01,.123],[-.384,.129,.109,.126],[-.33,.218,.204,.086],[-.237,.271,.265,.056],[-.153,.298,.289,.016],[-.116,.295,.286,.002]],beard);
  const iris='#476567';
  for(const s of [-1,1]){
    oval(h,[s*.309,-.002,-.009],[.06,.099,.063],skin);
    oval(h,[s*.339,0,.031],[.023,.053,.025],ear);
    const eye=group(h,s*.126,.041,.285,s*.345);
    oval(eye,[0,0,0],[.077,.036,.023],'#f6dfc7');
    oval(eye,[-s*.003,.001,.018],[.032,.034,.012],iris);
    oval(eye,[-s*.003,.002,.029],[.017,.022,.005],'#17131b');
    oval(eye,[-.009,.013,.034],[.006,.006,.003],'#fff');
    line(eye,[[-.079,0,0],[0,.033,.016],[.077,.003,0]],.007,'#6f351d');
    line(eye,[[-s*.081,.066,.008],[s*.025,.098,.002],[s*.095,.079,-.031]],.018,'#67381f');
    oval(h,[s*.045,-.091,.329],[.031,.021,.032],skin);
    oval(h,[s*.046,-.104,.348],[.014,.006,.012],'#6b3428');
    oval(h,[s*.077,-.159,.303],[.095,.035,.038],hair).rotation.z=-s*.233;
    for(let j=0;j<10;j++){
      const x=.021+j*.023;
      const z=.056+.265*Math.sqrt(1-(x/.271)**2);
      line(h,[[x*s,-.202,z-.013],[x*s,-.261,z-.004],[x*s*.85,-.326,z-.037]],.012,j%2?'#9c5027':beard);
    }
    if(club){
      const path:Point[]=[[.126,-.001,.3],[.121,-.053,.292],[.201,-.112,.222],[.269,-.073,.161],[.31,.074,.11],[.31,.165,.08]];
      for(let k=1;k<path.length;k++){
        const at=(j:number,d:number):Point=>[path[j][0]*s,path[j][1],path[j][2]+d];
        link(h,at(k-1,0),at(k,0),.004,.004,'#291d29');
        link(h,at(k-1,.006),at(k,.006),.002,.002,gold);
      }
      oval(h,[s*.125,-.023,.301],[.005,.009,.005],lit);
    }
  }
  oval(h,[0,-.014,.317],[.042,.118,.043],skin).rotation.x=-.25;
  oval(h,[0,-.079,.356],[.053,.042,.049],skin);
  oval(h,[0,-.209,.314],[.113,.023,.02],'#c17b60');
  line(h,[[-.115,-.193,.302],[-.05,-.2,.33],[.042,-.201,.33],[.116,-.186,.304]],.007,'#552721');
  if(samurai){
    // Separate brow band and flared lacquered cheek plates leave the eyes open.
    loft(h,[[.146,.333,.321,-.012],[.253,.334,.321,-.021],[.262,.316,.311,-.02]],'#282832');
    oval(h,[0,.198,.308],[.059,.055,.012],gold);
    oval(h,[0,.198,.318],[.036,.033,.009],trim);
    for(const s of [-1,1]){
      line(h,[[s*.063,.196,.306],[s*.18,.196,.259],[s*.328,.196,.007]],.008,gold);
      line(h,[[s*.263,-.12,.194],[s*.329,.032,.069],[s*.31,.198,-.14]],.021,trim);
      const cheek=oval(h,[s*.182,-.159,.251],[.174,.125,.071],lacquer);
      cheek.rotation.y=s*.52;cheek.rotation.z=s*.36;
      line(h,[[s*.061,-.091,.351],[s*.203,-.051,.292],[s*.304,-.076,.164]],.009,gold);
      for(let k=0;k<3;k++)link(h,[s*(.112+k*.043),-.206,.383-k*.02],[s*(.084+k*.052),-.278,.374-k*.02],.009,.009,gold);
      line(h,[[s*.058,-.134,.41],[s*.163,-.178,.36],[s*.26,-.138,.283]],.014,trim);
    }
    loft(h,[[-.419,.08,.102,.127],[-.377,.204,.212,.126],[-.274,.294,.307,.077],[-.152,.307,.332,.054],[-.084,.18,.173,.181]],lacquer);
    oval(h,[0,-.093,.372],[.085,.087,.07],lacquer);
    for(let j=-2;j<3;j++)box(h,j*.031,-.23,.389-.003*Math.abs(j),.014,.069,.012,'#9b351c');
    for(let j=0;j<3;j++)line(h,[[-.179,-.286-j*.032,.313],[0,-.295-j*.032,.384-j*.012],[.179,-.286-j*.032,.313]],.009,j===1?gold:'#12131b');
    for(let j=0;j<2;j++)line(h,[[.16,.22,-.285],[.41,.138,-.337],[.53+j*.17,-.017,-.25],[.72,-.216-j*.097,-.33]],.026,j?trim:'#131b24');
  }
  const pomade=new T.MeshStandardMaterial({color:'#6e361e',roughness:.225});
  if(club)oval(h,[0,.191,-.07],[.321,.176,.297],"#693924");
  oval(h,[0,.265,-.056],[club?.296:.336,.204,.335],palm?pomade:hair);
  if(!club)oval(h,[0,.104,-.158],[.316,.28,.223],palm?pomade:hair);
  if(palm||club){
    for(let j=-6;j<=6;j++){
      const f=j/6,x=f*(club?.219:.245),q=f*f;
      line(h,[[x,.266-.045*q,.222-.092*q],[x+.051,.419-.062*q,club?.292:.219],[x+.034,(club?.563:.465)-q*.065,.028],[x*.86,.395,-.235],[x*.66,.23,-.324]],.049,palm?pomade:(j%3?hair:'#884721'));
    }
  }else{
    for(let j=0;j<38;j++){
      const t=j*2.4,r=Math.sqrt(j/38);
      const x=.304*r*Math.sin(t),z=.315*r*Math.cos(t)-.02,y=.461-.194*r*r;
      oval(h,[x,y,z],[.091,.092,.098],j%3?hair:'#8f4a24').rotation.z=t;
      line(h,[[x-.05,y+.04,z+.052],[x,y+.065,z+.082],[x+.046,y+.009,z+.089],[x+.006,y-.031,z+.093]],.023,j%2?'#9e552d':'#7f3e20');
    }
  }
}
