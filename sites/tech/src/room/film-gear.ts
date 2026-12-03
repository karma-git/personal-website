import type {SceneTools} from './scene-types.js';
import type {Object3D} from 'three';
export function filmGear(wall: Object3D, {group, box, cyl, label, paint}: Pick<SceneTools, 'group' | 'box' | 'cyl' | 'label' | 'paint'>) {
  const panel = '#e2ddcd';
  const charcoal = '#283139';
  const metal = '#77848b';
  box(wall, 0, 0, 0, 2.21, 1.85, .075, panel);
  label(wall, 0, 0, .04, 2.17, 1.81, (ctx, width, height) => {
    ctx.fillStyle = panel;
    ctx.fillRect(0, 0, width, height);
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 12; col++) {
        const x = 25 + col * 62 + (row % 2) * 21;
        const y = 24 + row * 67;
        ctx.fillStyle = '#77736a';
        ctx.beginPath();
        ctx.roundRect(x, y, 13, 30, 7);
        ctx.fill();
        ctx.fillStyle = '#57564f';
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, 9, 21, 5);
        ctx.fill();
      }
    }
  });

  // Long telescoping pole held by two clips.
  const pole = group(wall, -.08, -.65, .115);
  pole.rotation.z = .09;
  cyl(pole, -.23, 0, 0, .031, 1.22, charcoal).rotation.z = Math.PI / 2;
  cyl(pole, .48, 0, 0, .022, .26, metal).rotation.z = Math.PI / 2;
  cyl(pole, -.64, 0, 0, .044, .38, '#171b20').rotation.z = Math.PI / 2;
  for (const x of [-.54, .32]) box(pole, x, -.024, -.015, .048, .11, .13, metal);

  // X6 with a raised lens and a small display.
  const camera = group(wall, -.71, .35, .106);
  box(camera, 0, 0, 0, .25, .6, .13, charcoal);
  cyl(camera, 0, .177, .082, .093, .045, '#151c25').rotation.x = Math.PI / 2;
  cyl(camera, 0, .177, .11, .065, .018, '#405f7b').rotation.x = Math.PI / 2;
  label(camera, 0, -.076, .071, .164, .17, paint('#151d28', '#d2edff', ['X6']));
  box(camera, 0, -.31, -.015, .28, .054, .20, metal);

  // Mic Pro transmitter and receiver on a short rail.
  const mic = group(wall, -.56, -.27, .112);
  box(mic, 0, -.115, 0, .58, .049, .22, panel);
  box(mic, -.135, 0, 0, .16, .18, .10, charcoal);
  box(mic, .095, 0, 0, .25, .13, .11, charcoal);
  label(mic, -.135, 0, .055, .112, .081, paint('#203745', '#b6e4ff', ['MIC']));
  box(mic, .117, .011, .06, .12, .067, .009, '#547485');

  // Flow 2 Pro handle, jointed arm, and phone clamp.
  const gimbal = group(wall, .72, .07, .134);
  box(gimbal, -.08, -.225, 0, .16, .42, .15, '#c7ced2');
  box(gimbal, -.08, -.077, .081, .084, .101, .014, charcoal);
  cyl(gimbal, -.08, .025, 0, .093, .12, metal);
  box(gimbal, .035, .138, 0, .11, .29, .11, '#c7ced2').rotation.z = -.45;
  cyl(gimbal, .10, .267, .041, .082, .082, metal).rotation.x = Math.PI / 2;
  box(gimbal, .10, .285, .11, .29, .103, .11, '#d7e0e0');
  for (const x of [-.052, .253]) box(gimbal, x, .285, .15, .043, .115, .09, charcoal);

  // The camera from the side table sits on a pegboard shelf.
  const photo = group(wall, .105, -.205, .18);
  photo.scale.setScalar(.60);
  photo.rotation.y = -.12;
  box(wall, .105, -.349, .16, .55, .045, .28, panel);
  box(photo,0,0,0,.72,.38,.32,charcoal);box(photo,0,.153,0,.72,.08,.32,'#b4b1a3');
  box(photo,-.08,.24,-.02,.23,.12,.20,metal);
  const lens=cyl(photo,.04,-.01,.22,.15,.27,metal);lens.rotation.x=Math.PI/2;
  const glass=cyl(photo,.04,-.01,.36,.115,.018,'#263f48');glass.rotation.x=Math.PI/2;
  box(photo,-.05,-.015,-.165,.51,.29,.012,'#171d20');
  cyl(photo,.22,.21,.03,.045,.045,metal);
  const dial=cyl(photo,.273,-.022,-.175,.041,.018,metal);dial.rotation.x=Math.PI/2;
  for(const x of [.22,.30])box(photo,x,.066,-.174,.047,.021,.014,metal);
  for(let i=0;i<5;i++)box(photo,.28,-.091-i*.012,-.167,.081,.004,.012,charcoal);

  const slate = group(wall, .155, .47, .105);
  slate.rotation.z = -.065;
  box(slate, 0, 0, 0, .69, .43, .079, charcoal);
  label(slate, 0, -.042, .042, .61, .30, paint('#222a31', '#f4e3ba', ['CUT', 'SCENE   TAKE']));
  box(slate, 0, .235, .006, .71, .087, .083, '#1b2025');
  for (let i = 0; i < 6; i++) {
    box(slate, -.28 + i * .112, .235, .052, .038, .074, .008, '#f3e7d2').rotation.z = -.44;
  }
}
