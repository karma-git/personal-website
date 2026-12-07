import type {SceneTools} from './scene-types.js';
import type {Object3D} from 'three';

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
