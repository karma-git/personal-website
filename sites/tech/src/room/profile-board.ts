import {mediaBase} from './media.js';
import type {SceneTools} from './scene-types.js';
import type {Object3D} from 'three';
import {requireElement} from './dom.js';

interface ProfileBoardTools extends Pick<SceneTools, 'group' | 'hitbox' | 'label' | 'loadPanelImage' | 'target'> {
  zoom(): void;
  isZoomed(): boolean;
}
const portrait = mediaBase + 'room/ah-ghibli.png';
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

export function profileBoard(wall: Object3D, {group, hitbox, label, loadPanelImage, target, zoom, isZoomed}: ProfileBoardTools) {
  // Walnut shadow-box frame, bumped corkboard, 3D pushpins, and draped yarn come from pinboard_frame in GLB.
  const surface = hitbox(wall, 0, 0, .062, 2.86, 2.24, .04);
  target(surface, zoom, 'Pinboard · Zoom in');

  const photo = group(wall, 0, 0, .115);
  photo.rotation.z = .045;
  hitbox(photo, 0, 0, .016, 1.08, 1.60, .03);
  loadPanelImage(photo, 0, .09, .019, .93, 1.29, portrait, '#584c46');
  label(photo, 0, -.655, .020, 1.01, .19, (ctx, width, height) => {
    ctx.fillStyle = '#f7eedc';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#382c29';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 68px Georgia';
    ctx.fillText('Andrew Horbach', width / 2, height / 2, width * .94);
  });
  target(photo, zoom, 'Pinboard · Zoom in');

  for (const profile of profiles) {
    const card = group(wall, profile.x, profile.y, .112);
    card.rotation.z = profile.tilt;
    hitbox(card, 0, 0, .012, .64, .35, .025);
    const caption = profile.name.replace('YouTube · ', 'YT ');
    loadPanelImage(card, 0, .036, .015, .174, .174, iconUrl(profile), profile.color);
    label(card, 0, -.106, .016, .56, .075, (ctx, width, height) => {
      ctx.fillStyle = profile.color;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#211c20';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 88px Arial, sans-serif';
      ctx.fillText(caption, width / 2, height / 2, width * .94);
    });
    const openProfile = () => window.open(profile.url, '_blank', 'noopener,noreferrer');
    target(card, () => isZoomed() ? openProfile() : zoom(), profile.name + ' ↗');
    const link = document.createElement('a');
    link.href = profile.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = profile.name;
    requireElement('#pinboard-links').append(link);
  }
}

export function afterHoursPoster(wall: Object3D, {label}: Pick<SceneTools, 'label'>) {
  label(wall, 0, 0, .036, 2.64, .97, (ctx, width, height) => {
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
