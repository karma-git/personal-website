import type {SceneTools} from './scene-types.js';
import type {Object3D} from 'three';

export function filmGear(wall: Object3D, {group, label, paint}: Pick<SceneTools, 'group' | 'label' | 'paint'>) {
  // Crisp OLED & clapperboard typography layered onto the sculpted Blender SKÅDIS gear.
  label(wall, -.71, .265, .174, .164, .17, paint('#121a24', '#cdeaff', ['X6', '8K 360']));
  label(wall, -.695, -.275, .166, .112, .078, paint('#1a303e', '#b6e4ff', ['MIC']));

  const slate = group(wall, .155, .47, .105);
  slate.rotation.z = -.065;
  label(slate, 0, -.035, .038, .61, .29, (ctx, width, height) => {
    ctx.fillStyle = '#1b2229';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#6d7578';
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, width - 28, height - 28);
    ctx.beginPath();
    ctx.moveTo(14, height * .52);
    ctx.lineTo(width - 14, height * .52);
    ctx.moveTo(width * .52, height * .52);
    ctx.lineTo(width * .52, height - 14);
    ctx.stroke();

    ctx.fillStyle = '#f5e6c4';
    ctx.font = '800 72px ui-monospace, Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('AFTER HOURS', 38, height * .29, width - 76);
    ctx.font = '700 54px ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#d7cbb0';
    ctx.fillText('SCENE 01', 38, height * .76);
    ctx.fillText('TAKE 04', width * .56, height * .76);
  });
}
