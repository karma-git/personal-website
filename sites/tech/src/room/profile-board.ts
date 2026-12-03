import type {SceneTools} from './scene-types.js';
import type {Object3D} from 'three';
import {requireElement} from './dom.js';

interface ProfileBoardTools extends Pick<SceneTools, 'group' | 'box' | 'cyl' | 'label' | 'loadPanelImage' | 'target'> {
  zoom(): void;
  isZoomed(): boolean;
}
const portrait = 'https://s3.ht26.andrewhorbach.com/public/personal-website/room/ah-ghibli.png';
const profiles = [
  {name:'LinkedIn', icon:'linkedin', url:'https://www.linkedin.com/in/a-horbach/', color:'#b7d8f6', x:-1.03, y:.77, tilt:.12},
  {name:'GitHub', icon:'github', url:'https://github.com/karma-git', color:'#d9d3e6', x:-.97, y:.25, tilt:-.08},
  {name:'Instagram', icon:'instagram', url:'https://www.instagram.com/a__horbach/', color:'#fac0c7', x:-1.06, y:-.26, tilt:.12},
  {name:'Telegram', icon:'telegram', url:'https://t.me/a_horbach', color:'#afdaec', x:-.95, y:-.79, tilt:-.12},
  {name:'DevOps notes', icon:'telegram', url:'https://t.me/devopsi', color:'#adcdd8', x:1.04, y:.78, tilt:-.11},
  {name:'YouTube · Personal', icon:'youtube', url:'https://www.youtube.com/@andrewhorbach', color:'#ffb5a7', x:.95, y:.26, tilt:.10},
  {name:'YouTube · Gaming', icon:'youtube', url:'https://www.youtube.com/@karma-gg-gaming/videos', color:'#f8c3a9', x:1.06, y:-.26, tilt:-.10},
  {name:'Twitch', icon:'twitch', url:'https://www.twitch.tv/karma_k8s', color:'#dbc7fb', x:.99, y:-.79, tilt:.10},
];

function iconUrl(profile: (typeof profiles)[number]) {
  return new URL('./social/' + profile.icon + '.svg', import.meta.url).href;
}

export function profileBoard(wall: Object3D, {group, box, cyl, label, loadPanelImage, target, zoom, isZoomed}: ProfileBoardTools) {
  box(wall, 0, 0, 0, 2.92, 2.30, .13, '#684735');
  const surface = label(wall, 0, 0, .068, 2.82, 2.20, (ctx, width, height) => {
    ctx.fillStyle = '#bf905c';
    ctx.fillRect(0, 0, width, height);
    const grains = ['#9a7247', '#ad7e50', '#d2a775', '#dcb687'];
    let seed = 41;
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 9800; i++) {
      ctx.fillStyle = grains[i % grains.length];
      ctx.fillRect(random() * width, random() * height, 1 + random() * 5, 1 + random() * 4);
    }
  });
  target(surface, zoom, 'Pinboard · Zoom in');

  const photo = group(wall, 0, 0, .115);
  photo.rotation.z = .045;
  box(photo, 0, 0, 0, 1.07, 1.59, .036, '#f7eedc');
  loadPanelImage(photo, 0, .09, .021, .93, 1.29, portrait, '#584c46');
  label(photo, 0, -.655, .022, 1.01, .19, (ctx, width, height) => {
    ctx.fillStyle = '#f7eedc';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#382c29';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 68px Georgia';
    ctx.fillText('Andrew Horbach', width / 2, height / 2, width * .94);
  });
  target(photo, zoom, 'Pinboard · Zoom in');

  function pin(parent: Object3D, x: number, y: number, z: number, color: string) {
    const head = cyl(parent, x, y, z, .026, .026, color);
    head.rotation.x = Math.PI / 2;
  }
  pin(photo, .028, .758, .032, '#ac3937');

  for (const profile of profiles) {
    const card = group(wall, profile.x, profile.y, .112);
    card.rotation.z = profile.tilt;
    box(card, 0, 0, 0, .63, .34, .027, profile.color);
    const caption = profile.name.replace('YouTube · ', 'YT ');
    loadPanelImage(card, 0, .036, .018, .174, .174, iconUrl(profile), profile.color);
    label(card, 0, -.106, .019, .56, .075, (ctx, width, height) => {
      ctx.fillStyle = profile.color;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#211c20';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 88px Arial, sans-serif';
      ctx.fillText(caption, width / 2, height / 2, width * .94);
    });
    pin(card, .05, .137, .023, '#ad3a34');
    const openProfile = () => window.open(profile.url, '_blank', 'noopener,noreferrer');
    target(card, () => isZoomed() ? openProfile() : zoom(), profile.name + ' ↗');
    const link = document.createElement('a');
    link.href = profile.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = profile.name;
    requireElement('#pinboard-links').append(link);

    const startX = Math.sign(profile.x) * .49;
    const startY = profile.y * .72;
    const endX = profile.x + .05 - profile.tilt * .137;
    const endY = profile.y + .137;
    const dx = endX - startX;
    const dy = endY - startY;
    box(wall, (startX + endX) / 2, (startY + endY) / 2, .095, Math.hypot(dx, dy), .013, .013, '#aa3732')
      .rotation.z = Math.atan2(dy, dx);
  }
}

export function afterHoursPoster(wall: Object3D, {box, label}: Pick<SceneTools, 'box' | 'label'>) {
  box(wall, 0, 0, 0, 2.73, 1.05, .078, '#172319');
  label(wall, 0, 0, .041, 2.64, .97, (ctx, width, height) => {
    const field = ctx.createLinearGradient(0, 0, width, height);
    field.addColorStop(0, '#14261d');
    field.addColorStop(1, '#091314');
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#497b55';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, width - 28, height - 28);
    ctx.strokeStyle = '#50bd8c';
    ctx.beginPath();
    ctx.moveTo(44, height * .78);
    ctx.lineTo(width * .29, height * .78);
    ctx.lineTo(width * .34, height * .70);
    ctx.lineTo(width - 48, height * .70);
    ctx.stroke();
    ctx.fillStyle = '#c9ff88';
    ctx.shadowColor = '#66ff71';
    ctx.shadowBlur = 21;
    ctx.font = 'italic 900 106px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AfterHours', width / 2, height * .46, width * .88);
  });
}
