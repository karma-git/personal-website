import * as T from './vendor/three.module.min.js';
import type {Paint, SceneTools} from './scene-types.js';

const AEGEAN = '#0d5eaf';
const AEGEAN_LIGHT = '#1f7ad6';
const WHITEWASH = '#f3f7fc';
const COPPER = '#d57800';
const OLIVE = '#4e5b31';

function drawMeanderStrip(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fg: string, bg: string) {
  c.fillStyle = bg;
  c.fillRect(x, y, w, h);
  const unit = h / 5;
  c.fillStyle = fg;
  c.fillRect(x, y, w, unit * 0.48);
  c.fillRect(x, y + h - unit * 0.48, w, unit * 0.48);
  const period = unit * 6;
  const stroke = unit * 0.58;
  c.strokeStyle = fg;
  c.lineWidth = stroke;
  c.lineCap = 'square';
  c.lineJoin = 'miter';
  const top = y + unit * 1.15;
  const bot = y + h - unit * 1.15;
  const midY = (top + bot) / 2;
  for (let px = x; px < x + w + period; px += period) {
    c.beginPath();
    c.moveTo(px, bot);
    c.lineTo(px, top);
    c.lineTo(px + unit * 4.2, top);
    c.lineTo(px + unit * 4.2, midY + unit * 0.65);
    c.lineTo(px + unit * 1.7, midY + unit * 0.65);
    c.lineTo(px + unit * 1.7, midY - unit * 0.35);
    c.lineTo(px + unit * 2.9, midY - unit * 0.35);
    c.moveTo(px + unit * 4.2, bot);
    c.lineTo(px + period, bot);
    c.stroke();
  }
}

export const aegean: Paint = (c, w, h) => {
  // Bright sunlit Aegean / Cyprus Mediterranean sky
  const sky = c.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0, '#1469c4');
  sky.addColorStop(0.55, '#59b6ff');
  sky.addColorStop(0.92, '#c8ebff');
  sky.addColorStop(1, '#fff2d2');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // Mediterranean sun & soft halo
  const sx = w * 0.76, sy = h * 0.24;
  const halo = c.createRadialGradient(sx, sy, h * 0.04, sx, sy, h * 0.32);
  halo.addColorStop(0, 'rgba(255,250,224,0.95)');
  halo.addColorStop(0.38, 'rgba(255,235,176,0.45)');
  halo.addColorStop(1, 'rgba(255,235,176,0)');
  c.fillStyle = halo;
  c.fillRect(0, 0, w, h * 0.65);
  c.fillStyle = '#fff9df';
  c.beginPath();
  c.arc(sx, sy, h * 0.088, 0, Math.PI * 2);
  c.fill();

  // Soft sunlit coastal clouds
  c.fillStyle = 'rgba(255,255,255,0.68)';
  for (const [cx, cy, rx, ry] of [[0.18, 0.22, 0.11, 0.032], [0.25, 0.20, 0.08, 0.028], [0.52, 0.16, 0.09, 0.024]]) {
    c.beginPath();
    c.ellipse(w * cx, h * cy, w * rx, h * ry, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Distant blue mountain silhouette (Troodos / coastal islands)
  c.fillStyle = '#6da8db';
  c.beginPath();
  c.moveTo(0, h * 0.56);
  c.lineTo(w * 0.14, h * 0.44);
  c.lineTo(w * 0.31, h * 0.49);
  c.lineTo(w * 0.46, h * 0.56);
  c.closePath();
  c.fill();

  // Sparkling Mediterranean sea
  const sea = c.createLinearGradient(0, h * 0.54, 0, h);
  sea.addColorStop(0, '#0a5eb5');
  sea.addColorStop(0.42, '#1484cf');
  sea.addColorStop(1, '#26b0d6');
  c.fillStyle = sea;
  c.fillRect(0, h * 0.54, w, h * 0.46);

  // Shimmering sun path & wave glints on water
  for (let j = 0; j < 26; j++) {
    const t = j / 25;
    const wy = h * (0.56 + t * 0.41);
    const spread = w * (0.04 + t * 0.16);
    c.fillStyle = `rgba(255,248,214,${0.58 - t * 0.22})`;
    c.fillRect(sx - spread * 0.5 + Math.sin(j * 3.1) * 14, wy, spread * (0.55 + (j % 3) * 0.2), 2.5 + t * 2);
    c.fillStyle = 'rgba(210,245,255,0.28)';
    c.fillRect(((j * 97) % (w - 90)) + 15, wy + 5, 34 + (j % 4) * 16, 2);
  }

  // Left sunlit limestone cliff & whitewashed blue-domed coastal chapel
  c.fillStyle = '#c8b395';
  c.beginPath();
  c.moveTo(0, h * 0.58);
  c.lineTo(w * 0.29, h * 0.62);
  c.lineTo(w * 0.36, h * 0.78);
  c.lineTo(w * 0.24, h);
  c.lineTo(0, h);
  c.closePath();
  c.fill();
  c.fillStyle = '#a48d6f';
  c.beginPath();
  c.moveTo(w * 0.22, h * 0.66);
  c.lineTo(w * 0.36, h * 0.78);
  c.lineTo(w * 0.24, h);
  c.lineTo(w * 0.11, h);
  c.closePath();
  c.fill();

  // Whitewashed Cycladic/Cypriot houses & iconic blue dome
  c.fillStyle = '#f8fbff';
  c.fillRect(w * 0.04, h * 0.48, w * 0.12, h * 0.16);
  c.fillRect(w * 0.13, h * 0.52, w * 0.11, h * 0.13);
  c.fillStyle = '#dce8f5';
  c.fillRect(w * 0.16, h * 0.52, w * 0.08, h * 0.13);
  // Blue dome
  c.fillStyle = AEGEAN;
  c.beginPath();
  c.arc(w * 0.10, h * 0.48, w * 0.048, Math.PI, 0);
  c.fill();
  // Cross atop dome
  c.fillStyle = '#ffffff';
  c.fillRect(w * 0.098, h * 0.378, 4, h * 0.042);
  c.fillRect(w * 0.089, h * 0.391, w * 0.022, 4);
  // Arched blue chapel windows
  c.fillStyle = '#0e4c92';
  for (const [wx, wy] of [[0.075, 0.53], [0.115, 0.53], [0.185, 0.56]]) {
    c.beginPath();
    c.arc(w * wx, h * wy, 8, Math.PI, 0);
    c.lineTo(w * wx + 8, h * wy + 18);
    c.lineTo(w * wx - 8, h * wy + 18);
    c.closePath();
    c.fill();
  }
  // Mediterranean cypress trees
  for (const [tx, ty, th] of [[0.022, 0.59, 0.14], [0.245, 0.62, 0.12], [0.268, 0.64, 0.095]]) {
    c.fillStyle = '#2d5336';
    c.beginPath();
    c.ellipse(w * tx, h * (ty - th * 0.45), w * 0.011, h * th * 0.55, 0, 0, Math.PI * 2);
    c.fill();
  }

  // White sailboat gliding across the Aegean bay
  const bx = w * 0.58, by = h * 0.69;
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(bx, by - 58);
  c.lineTo(bx + 36, by - 8);
  c.lineTo(bx, by - 8);
  c.closePath();
  c.fill();
  c.fillStyle = '#e7f1fa';
  c.beginPath();
  c.moveTo(bx - 4, by - 46);
  c.lineTo(bx - 24, by - 8);
  c.lineTo(bx - 4, by - 8);
  c.closePath();
  c.fill();
  c.fillStyle = AEGEAN;
  c.beginPath();
  c.moveTo(bx - 28, by - 5);
  c.lineTo(bx + 34, by - 5);
  c.lineTo(bx + 24, by + 6);
  c.lineTo(bx - 20, by + 6);
  c.closePath();
  c.fill();

  // Seagulls
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2.4;
  for (const [gx, gy, gs] of [[0.43, 0.28, 12], [0.49, 0.24, 9], [0.64, 0.31, 10]]) {
    c.beginPath();
    c.moveTo(w * gx - gs, h * gy);
    c.quadraticCurveTo(w * gx - gs * 0.4, h * gy - gs * 0.6, w * gx, h * gy);
    c.quadraticCurveTo(w * gx + gs * 0.4, h * gy - gs * 0.6, w * gx + gs, h * gy);
    c.stroke();
  }
};

function drawGreekFlag(c: CanvasRenderingContext2D, w: number, h: number) {
  const stripe = h / 9;
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 === 0 ? AEGEAN : '#ffffff';
    c.fillRect(0, i * stripe, w, stripe + 1);
  }
  const canton = stripe * 5;
  c.fillStyle = AEGEAN;
  c.fillRect(0, 0, canton, canton);
  c.fillStyle = '#ffffff';
  c.fillRect(stripe * 2, 0, stripe, canton);
  c.fillRect(0, stripe * 2, canton, stripe);
  // Subtle fabric fold shading
  const fold = c.createLinearGradient(0, 0, w, 0);
  fold.addColorStop(0, 'rgba(0,0,0,0.08)');
  fold.addColorStop(0.25, 'rgba(255,255,255,0.08)');
  fold.addColorStop(0.55, 'rgba(0,0,0,0.09)');
  fold.addColorStop(0.82, 'rgba(255,255,255,0.06)');
  fold.addColorStop(1, 'rgba(0,0,0,0.12)');
  c.fillStyle = fold;
  c.fillRect(0, 0, w, h);
}

function drawCyprusFlag(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);

  // Subtle stitched fabric hem so the white field reads crisply against whitewash
  c.strokeStyle = 'rgba(13,94,175,0.16)';
  c.lineWidth = 6;
  c.strokeRect(4, 4, w - 8, h - 8);

  // Accurate silhouette of the island of Cyprus in copper-orange (#D57800)
  const pts: [number, number][] = [
    [0.21, 0.43], // Akamas peninsula tip (NW)
    [0.25, 0.39], // Polis bay
    [0.31, 0.41],
    [0.37, 0.34], // Morphou bay
    [0.41, 0.29], // Kormakitis cape
    [0.52, 0.31], // Kyrenia coast
    [0.64, 0.30],
    [0.73, 0.24], // Karpas peninsula north
    [0.83, 0.16], // Cape Apostolos Andreas (NE tip)
    [0.84, 0.19],
    [0.75, 0.29], // Karpas south
    [0.67, 0.37], // Famagusta bay
    [0.68, 0.46],
    [0.74, 0.51], // Cape Greco (SE)
    [0.71, 0.55],
    [0.62, 0.52], // Larnaca bay
    [0.57, 0.59],
    [0.49, 0.62], // Limassol bay
    [0.45, 0.66], // Akrotiri peninsula (S)
    [0.41, 0.64],
    [0.38, 0.59], // Episkopi
    [0.28, 0.56], // Paphos
    [0.23, 0.51],
  ];
  c.fillStyle = COPPER;
  c.beginPath();
  pts.forEach(([px, py], idx) => (idx ? c.lineTo(px * w, py * h) : c.moveTo(px * w, py * h)));
  c.closePath();
  c.fill();

  // Two crossed olive branches beneath Cyprus
  const drawBranch = (dir: number) => {
    c.save();
    c.translate(w * 0.5, h * 0.77);
    c.scale(dir, 1);
    c.strokeStyle = OLIVE;
    c.fillStyle = OLIVE;
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-w * 0.045, h * 0.075);
    c.quadraticCurveTo(w * 0.08, h * 0.02, w * 0.21, -h * 0.085);
    c.stroke();
    const leaves: [number, number, number][] = [
      [0.03, 0.02, -0.9], [0.06, 0.045, 0.4],
      [0.085, -0.015, -0.85], [0.115, 0.015, 0.35],
      [0.135, -0.045, -0.8], [0.165, -0.02, 0.25],
      [0.185, -0.075, -0.75], [0.215, -0.095, -0.35],
    ];
    for (const [lx, ly, rot] of leaves) {
      c.save();
      c.translate(w * lx, h * ly);
      c.rotate(rot);
      c.beginPath();
      c.ellipse(0, 0, w * 0.021, h * 0.014, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  };
  drawBranch(1);
  drawBranch(-1);

  // Subtle fabric fold shading
  const fold = c.createLinearGradient(0, 0, w, 0);
  fold.addColorStop(0, 'rgba(0,0,0,0.06)');
  fold.addColorStop(0.28, 'rgba(255,255,255,0.06)');
  fold.addColorStop(0.58, 'rgba(0,0,0,0.08)');
  fold.addColorStop(0.84, 'rgba(255,255,255,0.05)');
  fold.addColorStop(1, 'rgba(0,0,0,0.10)');
  c.fillStyle = fold;
  c.fillRect(0, 0, w, h);
}

function makeCanvasTexture(width: number, height: number, draw: Paint) {
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildWavingFlag(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  draw: Paint,
  phase: number,
  brass: T.Material,
  cyl: SceneTools['cyl'],
  mesh: SceneTools['mesh'],
) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);

  // Brass hanging crossbar with finials
  const rodY = h / 2 + 0.045;
  const rod = cyl(g, 0, rodY, 0.015, 0.022, w + 0.18, brass);
  rod.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    mesh(g, new T.SphereGeometry(0.042, 14, 12), brass, s * (w / 2 + 0.1), rodY, 0.015);
    cyl(g, s * (w * 0.36), rodY, -0.025, 0.014, 0.09, brass).rotation.x = Math.PI / 2;
  }

  // Gently rippled 3D cloth plane
  const geo = new T.PlaneGeometry(w, h, 24, 12);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const vx = pos.getX(k);
    const vy = pos.getY(k);
    const drop = (h / 2 - vy) / h; // 0 at rod -> 1 at bottom hem
    const wave = Math.sin(vx * 5.2 + phase) * 0.036 * (0.22 + 0.78 * drop) + Math.cos(vy * 3.8 + phase) * 0.01 * drop;
    pos.setZ(k, wave + 0.022);
  }
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    map: makeCanvasTexture(768, 512, draw),
    roughness: 0.76,
    metalness: 0.02,
    side: T.DoubleSide,
  });
  const cloth = new T.Mesh(geo, mat);
  cloth.castShadow = true;
  cloth.receiveShadow = true;
  g.add(cloth);
  return cloth;
}

export function cyprus(
  root: T.Group,
  wall: T.Group,
  sky: T.Group,
  {mesh, box, cyl, group, label, hitbox, target}: Pick<SceneTools, 'box' | 'mesh' | 'group' | 'cyl' | 'label' | 'hitbox' | 'target'>,
  render: () => void,
): (active: boolean) => void {
  const ru = location.pathname.startsWith('/ru/');
  const brass = new T.MeshStandardMaterial({color: '#d8ab54', metalness: 0.78, roughness: 0.28});
  const steel = new T.MeshStandardMaterial({color: '#2e3642', metalness: 0.58, roughness: 0.44});
  const chrome = new T.MeshStandardMaterial({color: '#dde6f0', metalness: 0.85, roughness: 0.22});
  const wood = new T.MeshStandardMaterial({color: '#a86f3e', roughness: 0.65});

  // 1. Whitewashed Cycladic plaster walls & Aegean blue architectural trim
  // Back wall whitewash behind wall props (z = -3.455 sits cleanly behind pegboard/boards/wall art)
  box(root, 0.94, 2.42, -3.455, 11.82, 4.62, 0.02, WHITEWASH);
  // Left wall whitewash panels framing the window cutout (z in [-1.70, 2.60], y in [1.62, 4.47])
  box(root, -4.95, 0.82, 0.0, 0.02, 1.62, 6.96, WHITEWASH);
  box(root, -4.95, 4.64, 0.0, 0.02, 0.36, 6.96, WHITEWASH);
  box(root, -4.95, 3.04, -2.59, 0.02, 2.86, 1.78, WHITEWASH);
  box(root, -4.95, 3.04, 3.04, 0.02, 2.86, 0.88, WHITEWASH);

  // Aegean cobalt-blue cornice, baseboard & dado rails
  box(root, 0.94, 4.74, -3.41, 11.86, 0.14, 0.12, AEGEAN);
  box(root, 0.94, 0.22, -3.40, 11.84, 0.16, 0.14, AEGEAN);
  box(root, -4.92, 4.74, 0.0, 0.12, 0.14, 7.04, AEGEAN);
  box(root, -4.92, 0.22, 0.0, 0.14, 0.16, 7.04, AEGEAN);
  // Corner & architectural Cycladic pilasters
  for (const x of [-4.86, 6.82]) box(root, x, 2.42, -3.41, 0.14, 4.66, 0.12, AEGEAN);
  // Greek key (meander) upper frieze along back wall
  label(root, 0.94, 4.52, -3.438, 11.54, 0.28, (c, w, h) => drawMeanderStrip(c, 0, 0, w, h, AEGEAN, WHITEWASH));

  // Aegean-blue wooden window frame, mullions & classic Mediterranean louvered shutters
  for (const x of [-2.07, 0, 2.07]) box(sky, x, 0, 0.05, 0.085, 2.78, 0.09, AEGEAN);
  for (const y of [-1.35, 1.35]) box(sky, 0, y, 0.055, 4.24, 0.095, 0.10, AEGEAN);
  box(sky, 0, 0.05, 0.045, 4.14, 0.05, 0.06, AEGEAN_LIGHT);
  // Hinged blue wooden shutters flanking the window
  for (const s of [-1, 1]) {
    const shutter = group(sky, s * 2.28, 0, 0.075);
    shutter.rotation.y = -s * 0.26;
    box(shutter, 0, 0, 0, 0.44, 2.74, 0.045, AEGEAN);
    for (let k = -8; k <= 8; k++) {
      box(shutter, 0, k * 0.142, 0.02, 0.34, 0.065, 0.025, AEGEAN_LIGHT).rotation.x = 0.25;
    }
  }

  // 2. Sunlit Mediterranean limestone terrace floor & blue-and-white Greek meander rug
  for (let j = 0; j < 4; j++) {
    for (let k = 0; k < 4; k++) {
      const tx = -3.44 + 2.94 * j;
      const tz = -2.606 + 1.732 * k;
      box(root, tx, 0.051, tz, 2.936, 0.016, 1.728, '#a6bfd8');
      box(root, tx, 0.060, tz, 2.885, 0.008, 1.675, (j + k) % 2 ? '#dce7f2' : '#e8eff7');
    }
  }
  const rugTex = makeCanvasTexture(768, 530, (c, w, h) => {
    c.fillStyle = '#f5f8fc';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = AEGEAN;
    c.lineWidth = 22;
    c.strokeRect(20, 20, w - 40, h - 40);
    // Top & bottom meander bands
    drawMeanderStrip(c, 34, 34, w - 68, 52, AEGEAN, '#f5f8fc');
    drawMeanderStrip(c, 34, h - 86, w - 68, 52, AEGEAN, '#f5f8fc');
    // Subtle Aegean geometric diamond medallions in center
    c.strokeStyle = '#6da7dd';
    c.lineWidth = 4;
    c.strokeRect(52, 102, w - 104, h - 204);
    for (const cx of [w * 0.25, w * 0.5, w * 0.75]) {
      c.save();
      c.translate(cx, h * 0.5);
      c.rotate(Math.PI / 4);
      c.strokeStyle = AEGEAN;
      c.lineWidth = 5;
      c.strokeRect(-42, -42, 84, 84);
      c.fillStyle = 'rgba(13,94,175,0.12)';
      c.fillRect(-26, -26, 52, 52);
      c.restore();
    }
  });
  const rug = new T.Mesh(
    new T.PlaneGeometry(3.94, 2.72),
    new T.MeshStandardMaterial({map: rugTex, roughness: 0.88}),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.rotation.z = 0.06;
  rug.position.set(0.93, 0.071, 0.65);
  rug.receiveShadow = true;
  root.add(rug);

  // 3. Hero Feature Wall: Flags of Greece & Cyprus side-by-side!
  box(wall, 0, 0.04, -0.02, 4.10, 2.20, 0.06, AEGEAN);
  box(wall, 0, 0.04, 0.02, 3.94, 2.04, 0.04, '#e5f0fb');
  // Greek key trim along top & bottom of flag display frame
  label(wall, 0, 1.00, 0.046, 3.90, 0.14, (c, w, h) => drawMeanderStrip(c, 0, 0, w, h, AEGEAN, WHITEWASH));
  label(wall, 0, -0.92, 0.046, 3.90, 0.14, (c, w, h) => drawMeanderStrip(c, 0, 0, w, h, AEGEAN, WHITEWASH));

  buildWavingFlag(wall, -0.95, 0.08, 0.10, 1.66, 1.10, drawGreekFlag, 0.4, brass, cyl, mesh);
  buildWavingFlag(wall, 0.95, 0.08, 0.10, 1.66, 1.10, drawCyprusFlag, 2.1, brass, cyl, mesh);

  // Crisp labels beneath each flag
  const flagPlaque = (title: string): Paint => (c, w, h) => {
    c.fillStyle = AEGEAN;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d8ab54';
    c.lineWidth = 10;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#ffffff';
    c.font = '800 58px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(title, w / 2, h / 2 + 2);
  };
  label(wall, -0.95, -0.66, 0.055, 0.98, 0.20, flagPlaque('GREECE · ΕΛΛΑΔΑ'));
  label(wall, 0.95, -0.66, 0.055, 0.98, 0.20, flagPlaque('CYPRUS · ΚΥΠΡΟΣ'));

  // 4. Above-TV Greek-Cypriot wall plaque (replaces After Hours poster cleanly)
  label(root, 0.93, 3.61, -3.32, 2.76, 1.07, (c, w, h) => {
    c.fillStyle = WHITEWASH;
    c.fillRect(0, 0, w, h);
    drawMeanderStrip(c, 0, 0, w, 46, AEGEAN, WHITEWASH);
    drawMeanderStrip(c, 0, h - 46, w, 46, AEGEAN, WHITEWASH);
    c.fillStyle = AEGEAN;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 72px Georgia, serif';
    c.fillText('ΑΦΤΕΡ ΧΑΟΥΕΡΣ', w / 2, h * 0.45, w * 0.90);
    c.fillStyle = '#2466a8';
    c.font = '700 28px monospace';
    c.fillText('ΚΥΠΡΟΣ  ·  FOUKOU  ·  FRAPPÉ  ·  KEO', w / 2, h * 0.72);
  });

  // 5. Potted Mediterranean Olive / Lemon Tree tucked neatly clear of console & foukou
  const oliveTree = group(root, 4.18, 0.05, -2.02);
  oliveTree.scale.setScalar(0.80);
  const terra = new T.MeshStandardMaterial({color: '#c26942', roughness: 0.78});
  cyl(oliveTree, 0, 0.26, 0, 0.36, 0.50, terra);
  cyl(oliveTree, 0, 0.51, 0, 0.40, 0.08, terra);
  cyl(oliveTree, 0, 0.30, 0, 0.368, 0.075, AEGEAN);
  cyl(oliveTree, 0, 0.47, 0, 0.33, 0.05, '#4b3626');
  const branch = (pts: number[][], r: number) =>
    mesh(oliveTree, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))), 16, r, 8), '#6b4c33', 0, 0, 0);
  branch([[0, 0.48, 0], [-0.10, 1.05, 0.04], [0.12, 1.58, -0.04], [0.06, 2.15, 0]], 0.072);
  const oliveCanopy: [number, number, number][] = [[-0.52, 1.56, 0.14], [0.56, 1.78, -0.10], [0.02, 2.22, 0.02]];
  const leafGeo = new T.IcosahedronGeometry(0.19, 0);
  const lemonGeo = new T.SphereGeometry(0.055, 10, 8);
  for (const [cx, cy, cz] of oliveCanopy) {
    branch([[0.04, 1.38, 0], [cx * 0.55, cy - 0.24, cz], [cx, cy, cz]], 0.038);
    for (let j = 0; j < 18; j++) {
      const leaf = mesh(
        oliveTree,
        leafGeo,
        ['#587a4a', '#709360', '#44633a', '#86a674'][j % 4],
        cx + 0.42 * Math.sin(j * 4.1),
        cy + 0.17 * Math.cos(j * 2.7),
        cz + 0.34 * Math.cos(j * 4.1),
      );
      leaf.scale.set(1.05, 0.52, 0.88);
    }
    // Bright Mediterranean lemons tucked in the foliage
    for (let k = 0; k < 2; k++) {
      const lemon = mesh(
        oliveTree,
        lemonGeo,
        '#f7d633',
        cx + (k ? 0.22 : -0.20),
        cy - 0.08 + k * 0.12,
        cz + 0.22,
      );
      lemon.scale.set(1.25, 0.92, 0.92);
    }
  }

  // 6. Cypriot Coffee Table spread: Iced Frappé, KEO beer can, ashtray with lit cigarette & cigarette pack
  // 6a. Iconic Cypriot Iced Frappé (left-center of coffee table)
  const frappe = group(root, 0.64, 0.53, 0.54);
  const glassMat = new T.MeshStandardMaterial({color: '#e8f4ff', transparent: true, opacity: 0.38, roughness: 0.12, metalness: 0.1});
  cyl(frappe, 0, 0.145, 0, 0.068, 0.28, glassMat);
  cyl(frappe, 0, 0.105, 0, 0.061, 0.17, '#3d2213'); // Iced coffee body
  cyl(frappe, 0, 0.225, 0, 0.062, 0.072, '#d8b084'); // Thick golden frappé foam!
  // Bent drinking straw
  const strawCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.015, 0.04, 0),
    new T.Vector3(0.025, 0.32, 0),
    new T.Vector3(0.09, 0.37, 0.02),
  ]);
  mesh(frappe, new T.TubeGeometry(strawCurve, 16, 0.009, 8), AEGEAN_LIGHT, 0, 0, 0);

  // 6b. Cold can of KEO Cyprus Beer (right side of coffee table)
  const keo = group(root, 1.24, 0.53, 0.44, -0.55);
  const keoTex = makeCanvasTexture(512, 256, (c, w, h) => {
    // Classic KEO gold-cream & deep Cypriot green wrap
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#e6b83a');
    bg.addColorStop(0.24, '#f6e1a4');
    bg.addColorStop(0.76, '#f6e1a4');
    bg.addColorStop(1, '#d6a228');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    // Deep forest-green & red horizontal KEO bands
    c.fillStyle = '#0f5c36';
    c.fillRect(0, 14, w, 24);
    c.fillRect(0, h - 38, w, 24);
    c.fillStyle = '#c4242b';
    c.fillRect(0, 40, w, 7);
    c.fillRect(0, h - 47, w, 7);
    // Bold KEO emblem repeated on front & back so it's readable from any camera angle
    for (const cx of [w * 0.25, w * 0.75]) {
      c.fillStyle = '#0f5c36';
      c.beginPath();
      c.ellipse(cx, h * 0.50, 92, 58, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#d49e22';
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = '#fff9e6';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '900 58px Georgia, serif';
      c.fillText('KEO', cx, h * 0.46);
      c.fillStyle = '#f2cc5a';
      c.font = '700 17px sans-serif';
      c.fillText('CYPRUS BEER', cx, h * 0.65);
    }
  });
  const keoBodyMat = new T.MeshStandardMaterial({map: keoTex, metalness: 0.42, roughness: 0.28});
  const aluMat = new T.MeshStandardMaterial({color: '#d8e0e8', metalness: 0.85, roughness: 0.22});
  mesh(keo, new T.CylinderGeometry(0.052, 0.052, 0.175, 24, 1, true), keoBodyMat, 0, 0.10, 0);
  mesh(keo, new T.CylinderGeometry(0.046, 0.052, 0.015, 24), aluMat, 0, 0.195, 0); // Tapered shoulder
  mesh(keo, new T.CylinderGeometry(0.052, 0.046, 0.012, 24), aluMat, 0, 0.006, 0); // Tapered base
  cyl(keo, 0, 0.203, 0, 0.044, 0.004, '#b8c3cf'); // Recessed aluminum lid
  box(keo, 0.012, 0.207, 0, 0.024, 0.003, 0.014, aluMat); // Pull tab
  cyl(keo, -0.014, 0.206, 0, 0.011, 0.003, '#2b323b'); // Opened sip hole

  // 6c. Aegean ceramic ashtray with resting lit cigarette (front-center of coffee table)
  const ashtray = group(root, 0.92, 0.53, 0.66);
  const ashOuterMat = new T.MeshStandardMaterial({color: WHITEWASH, roughness: 0.25, metalness: 0.05});
  const ashBlueMat = new T.MeshStandardMaterial({color: AEGEAN, roughness: 0.3});
  cyl(ashtray, 0, 0.022, 0, 0.092, 0.044, ashOuterMat);
  cyl(ashtray, 0, 0.022, 0, 0.094, 0.012, ashBlueMat); // Aegean blue accent stripe
  cyl(ashtray, 0, 0.036, 0, 0.072, 0.022, '#2b2d30'); // Dark recessed bowl
  cyl(ashtray, 0, 0.046, 0, 0.058, 0.006, '#7a7b7e'); // Fine grey ash bed
  // Four rim notches
  for (let n = 0; n < 4; n++) {
    const a = (n * Math.PI) / 2;
    const notch = box(ashtray, Math.cos(a) * 0.082, 0.043, Math.sin(a) * 0.082, 0.024, 0.010, 0.018, '#3a3d42');
    notch.rotation.y = -a;
  }
  // Stubbed-out cigarette butt inside the bowl
  const butt = group(ashtray, -0.022, 0.052, 0.014, 0.8);
  butt.rotation.z = 0.22;
  cyl(butt, -0.012, 0, 0, 0.0065, 0.024, '#d6924a').rotation.z = Math.PI / 2;
  cyl(butt, 0.008, 0, 0, 0.0063, 0.016, '#e8e4dc').rotation.z = Math.PI / 2;
  // Lit cigarette resting on the rim notch
  const cig = group(ashtray, 0.035, 0.051, -0.012, 0.35);
  cig.rotation.z = 0.09;
  cyl(cig, 0.042, 0, 0, 0.0068, 0.030, '#d6924a').rotation.z = Math.PI / 2; // Tan filter
  cyl(cig, -0.006, 0, 0, 0.0065, 0.068, '#f4f2ec').rotation.z = Math.PI / 2; // White paper
  cyl(cig, -0.044, 0, 0, 0.0063, 0.010, '#4c4a48').rotation.z = Math.PI / 2; // Ash tip
  const cigEmberMat = new T.MeshBasicMaterial({color: '#ff5214', toneMapped: false});
  mesh(cig, new T.SphereGeometry(0.0068, 8, 8), cigEmberMat, -0.050, 0, 0); // Glowing tip

  // Subtle curling cigarette smoke wisps (animated in step() below)
  const cigWisps: {mesh: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>; phase: number}[] = [];
  const wispGeo = new T.SphereGeometry(0.022, 8, 6);
  for (let k = 0; k < 5; k++) {
    const mat = new T.MeshBasicMaterial({color: '#dce6f2', transparent: true, opacity: 0.24, depthWrite: false});
    const m = new T.Mesh(wispGeo, mat);
    ashtray.add(m);
    cigWisps.push({mesh: m, phase: k / 5});
  }

  // 6d. Classic flip-top cigarette pack lying beside the ashtray (back-center of coffee table)
  const cigPack = group(root, 0.96, 0.53, 0.37, -0.34);
  const packTopTex = makeCanvasTexture(256, 384, (c, w, h) => {
    c.fillStyle = '#f4f2ec';
    c.fillRect(0, 0, w, h);
    // Classic red chevron top
    c.fillStyle = '#c82026';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w, 0);
    c.lineTo(w, h * 0.44);
    c.lineTo(w * 0.5, h * 0.28);
    c.lineTo(0, h * 0.44);
    c.closePath();
    c.fill();
    // Gold crest bar
    c.fillStyle = '#d4a336';
    c.fillRect(w * 0.38, h * 0.38, w * 0.24, 18);
    // Bold wordmark & subtle bottom label
    c.fillStyle = '#1b1d22';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 44px Georgia, serif';
    c.fillText('CYPRUS', w / 2, h * 0.58);
    c.fillStyle = '#4a4d55';
    c.font = '700 20px sans-serif';
    c.fillText('FILTER', w / 2, h * 0.70);
    c.strokeStyle = '#1b1d22';
    c.lineWidth = 6;
    c.strokeRect(24, h * 0.78, w - 48, h * 0.16);
  });
  const packWhite = new T.MeshStandardMaterial({color: '#f2f0ea', roughness: 0.52});
  const packRed = new T.MeshStandardMaterial({color: '#c82026', roughness: 0.48});
  const packTopMat = new T.MeshStandardMaterial({map: packTopTex, roughness: 0.46});
  const packMesh = new T.Mesh(
    new T.BoxGeometry(0.088, 0.032, 0.132),
    [packWhite, packWhite, packTopMat, packWhite, packWhite, packRed],
  );
  packMesh.position.set(0, 0.016, 0);
  packMesh.castShadow = true;
  packMesh.receiveShadow = true;
  cigPack.add(packMesh);
  // Two cigarettes peeking slightly out of the top foil end
  for (const cx of [-0.016, 0.004]) {
    cyl(cigPack, cx, 0.017, -0.076, 0.0064, 0.032, '#d6924a').rotation.x = Math.PI / 2;
  }

  // 7. THE STAR: Cypriot Foukou (мангал) with sizzling Souvlaki skewers, embers & rising smoke!
  const foukou = group(root, 5.02, 0.05, 0.68, -0.32);
  foukou.scale.setScalar(1.16);

  // Four angled wrought-iron legs & lower charcoal tray shelf
  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-0.27, 0.27]) {
      const leg = box(foukou, sx, 0.44, sz, 0.055, 0.88, 0.055, steel);
      leg.rotation.z = -sx * 0.06;
      leg.rotation.x = sz * 0.08;
    }
  }
  // Cross-braces & lower slatted shelf
  box(foukou, 0, 0.28, 0, 1.50, 0.035, 0.54, '#363d48');
  for (let k = -4; k <= 4; k++) {
    box(foukou, k * 0.15, 0.305, 0, 0.11, 0.018, 0.48, wood);
  }
  // Rustic charcoal sack resting on the lower shelf
  const sack = mesh(foukou, new T.BoxGeometry(0.44, 0.18, 0.32), '#b89468', -0.40, 0.40, 0);
  sack.rotation.y = 0.14;
  // Blue-and-white ceramic olive oil / water jug on lower shelf
  cyl(foukou, 0.42, 0.43, 0.02, 0.095, 0.22, WHITEWASH);
  cyl(foukou, 0.42, 0.43, 0.02, 0.099, 0.055, AEGEAN);
  cyl(foukou, 0.42, 0.57, 0.02, 0.036, 0.08, AEGEAN);

  // Rectangular metal Foukou firebox trough
  const troughY = 0.90;
  box(foukou, 0, troughY - 0.10, 0, 1.62, 0.04, 0.62, steel); // Bottom plate
  box(foukou, 0, troughY + 0.01, -0.30, 1.66, 0.25, 0.035, steel); // Back wall
  box(foukou, 0, troughY + 0.01, 0.30, 1.66, 0.25, 0.035, steel); // Front wall
  box(foukou, -0.82, troughY + 0.01, 0, 0.035, 0.25, 0.62, steel); // Left wall
  box(foukou, 0.82, troughY + 0.01, 0, 0.035, 0.25, 0.62, steel); // Right wall
  // Rolled steel upper rim & Aegean-blue accent plate on front of trough
  box(foukou, 0, troughY + 0.14, -0.30, 1.70, 0.028, 0.058, '#465060');
  box(foukou, 0, troughY + 0.14, 0.30, 1.70, 0.028, 0.058, '#465060');
  // Air vent slots glowing warm amber on the front wall
  const ventGlowMat = new T.MeshBasicMaterial({color: '#ff6d1f', toneMapped: false});
  for (let k = -3; k <= 3; k++) {
    box(foukou, k * 0.20, troughY - 0.03, 0.32, 0.11, 0.032, 0.01, ventGlowMat);
  }
  // Side carry handles
  for (const s of [-1, 1]) {
    cyl(foukou, s * 0.89, troughY + 0.04, 0, 0.016, 0.36, chrome).rotation.x = Math.PI / 2;
  }

  // Iconic Cypriot Foukou rotisserie motor box + gears on the left end!
  const motor = group(foukou, -0.92, troughY + 0.08, 0);
  box(motor, 0, 0, 0, 0.16, 0.20, 0.44, AEGEAN);
  box(motor, -0.085, 0, 0, 0.02, 0.12, 0.18, '#e6edf6');
  for (let k = -2; k <= 2; k++) {
    const gear = cyl(motor, 0.09, 0.095, k * 0.095, 0.038, 0.022, brass);
    gear.rotation.z = Math.PI / 2;
  }

  // Wooden side prep tray on the right end with pita bread, lemons & tongs
  const prep = group(foukou, 1.07, troughY + 0.07, 0);
  box(prep, 0, 0, 0, 0.46, 0.035, 0.56, wood);
  // Stack of golden Cypriot pita breads
  for (let p = 0; p < 3; p++) {
    const pita = mesh(prep, new T.CylinderGeometry(0.145, 0.15, 0.022, 16), p % 2 ? '#e8c488' : '#deb473', -0.03, 0.03 + p * 0.024, -0.08);
    pita.scale.set(1.15, 1, 0.88);
  }
  // Bright yellow lemon halves
  for (const [lx, lz] of [[0.10, 0.14], [0.02, 0.19]]) {
    const lem = mesh(prep, new T.SphereGeometry(0.052, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), '#f7d838', lx, 0.02, lz);
    lem.rotation.x = Math.PI;
    cyl(prep, lx, 0.022, lz, 0.048, 0.008, '#fff29c');
  }
  // Metal BBQ tongs
  box(prep, -0.14, 0.03, 0.14, 0.015, 0.012, 0.28, chrome).rotation.y = 0.22;
  box(prep, -0.11, 0.03, 0.14, 0.015, 0.012, 0.28, chrome).rotation.y = 0.08;

  // Bed of dark charcoal lumps + glowing hot embers (shared geometry & pooled ember materials)
  const emberMats = ['#ff4208', '#ff6b12', '#ff9924', '#ff540c'].map(
    color => new T.MeshBasicMaterial({color, toneMapped: false}),
  );
  const coalColors = ['#181617', '#241e1d', '#2d2320'];
  const coalGeo = new T.DodecahedronGeometry(0.055, 0);
  for (let k = 0; k < 36; k++) {
    const cx = -0.71 + ((k * 37) % 100) / 100 * 1.42;
    const cz = -0.22 + ((k * 61) % 100) / 100 * 0.44;
    const isEmber = k % 3 !== 0;
    const s = 0.78 + (k % 4) * 0.2;
    const mat: string | T.Material = isEmber ? emberMats[k % emberMats.length] : coalColors[k % coalColors.length];
    const lump = mesh(foukou, coalGeo, mat, cx, troughY - 0.045 + (k % 3) * 0.016, cz);
    lump.scale.set(1.25 * s, 0.72 * s, 1.05 * s);
    lump.rotation.set(k * 0.7, k * 1.1, k * 0.5);
  }

  // Warm flickering ember PointLight
  const fireLight = new T.PointLight('#ff6e20', 4.8, 4.6, 1.6);
  fireLight.position.set(0, troughY + 0.34, 0.02);
  foukou.add(fireLight);

  // Six rotating stainless-steel skewers loaded with sizzling souvlaki meat & veggies!
  const skewers: T.Group[] = [];
  const meatTones = ['#8e431c', '#a85626', '#723215', '#b9642c', '#632911'];
  const meatGeo = new T.DodecahedronGeometry(0.044, 1);
  for (let s = 0; s < 6; s++) {
    const sx = -0.60 + s * 0.24;
    const skewer = group(foukou, sx, troughY + 0.195, 0);
    // Steel rod running front-to-back across the trough
    cyl(skewer, 0, 0, 0.05, 0.008, 0.88, chrome).rotation.x = Math.PI / 2;
    // Wooden handle projecting out the front
    cyl(skewer, 0, 0, 0.45, 0.022, 0.16, wood).rotation.x = Math.PI / 2;
    cyl(skewer, 0, 0, 0.365, 0.024, 0.02, brass).rotation.x = Math.PI / 2;

    // 7 juicy chunks per skewer (marinated pork/chicken souvlaki + peppers + red onion)
    for (let m = 0; m < 7; m++) {
      const mz = -0.22 + m * 0.074;
      const isVeg = m === 2 || m === 5;
      if (isVeg) {
        const vegCol = (s + m) % 3 === 0 ? '#3a8f2c' : (s + m) % 3 === 1 ? '#cf2d1c' : '#8f395b';
        const veg = box(skewer, 0, 0, mz, 0.068, 0.064, 0.024, vegCol);
        veg.rotation.z = (s + m) * 0.6;
      } else {
        const chunk = mesh(
          skewer,
          meatGeo,
          meatTones[(s * 3 + m) % meatTones.length],
          0,
          0,
          mz,
        );
        chunk.scale.set(1.12, 0.96, 1.08);
        chunk.rotation.set(m * 0.8, s * 0.9, (s + m) * 0.5);
      }
    }
    skewer.rotation.z = s * 0.95;
    skewers.push(skewer);
  }

  // Rising translucent smoke puffs & tiny glowing sparks
  interface SmokePuff {
    mesh: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>;
    baseX: number;
    baseZ: number;
    phase: number;
    speed: number;
  }
  const puffs: SmokePuff[] = [];
  const puffGeo = new T.SphereGeometry(0.135, 10, 8);
  for (let k = 0; k < 12; k++) {
    const mat = new T.MeshBasicMaterial({
      color: '#c9d9eb',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const m = new T.Mesh(puffGeo, mat);
    foukou.add(m);
    puffs.push({
      mesh: m,
      baseX: -0.52 + ((k * 31) % 100) / 100 * 1.04,
      baseZ: -0.14 + ((k * 53) % 100) / 100 * 0.28,
      phase: k / 12,
      speed: 0.20 + (k % 3) * 0.045,
    });
  }

  interface Spark {
    mesh: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>;
    baseX: number;
    baseZ: number;
    phase: number;
  }
  const sparks: Spark[] = [];
  const sparkGeo = new T.SphereGeometry(0.014, 6, 6);
  for (let k = 0; k < 5; k++) {
    const mat = new T.MeshBasicMaterial({color: '#ffae34', toneMapped: false, transparent: true, opacity: 0.9});
    const m = new T.Mesh(sparkGeo, mat);
    foukou.add(m);
    sparks.push({
      mesh: m,
      baseX: -0.45 + k * 0.22,
      baseZ: (k % 2 ? 0.09 : -0.09),
      phase: k * 0.2,
    });
  }

  // Interactive foukou click target: stoke the coals & flip souvlaki!
  let stokeUntil = 0;
  const foukouHit = hitbox(foukou, 0.06, 0.86, 0, 2.18, 1.48, 0.92);
  const statusEl = document.querySelector('#status');
  target(
    foukouHit,
    () => {
      stokeUntil = performance.now() + 2400;
      if (statusEl) {
        statusEl.textContent = ru ? 'Фуку · Сувлаки шипят на углях!' : 'Foukou · Souvlaki sizzling!';
      }
      step(performance.now());
      render();
    },
    ru ? 'Мангал (фуку) · Покрутить сувлаки' : 'Foukou · Stoke coals & flip souvlaki',
  );

  // Animation state (respects prefers-reduced-motion and pauses when theme is inactive or tab hidden)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false;
  let raf = 0;
  let lastNow = performance.now();
  let simTime = 0;

  function step(now: number) {
    const dt = Math.min(0.08, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    const stoked = now < stokeUntil ? Math.min(1, (stokeUntil - now) / 900) : 0;
    const speedBoost = 1 + stoked * 2.2;
    simTime += dt * speedBoost;

    // Rotate souvlaki skewers smoothly
    skewers.forEach((sk, idx) => {
      sk.rotation.z = idx * 0.95 + simTime * (0.95 + (idx % 2) * 0.12);
    });

    // Flicker glowing charcoal embers & fire light
    const flicker = 0.88 + 0.12 * Math.sin(simTime * 7.5) + 0.08 * Math.sin(simTime * 13.3);
    fireLight.intensity = (4.6 + stoked * 3.8) * flicker;
    emberMats.forEach((em, idx) => {
      const pulse = 0.5 + 0.5 * Math.sin(simTime * 4.2 + idx * 1.3);
      em.color.setHSL(0.045 + pulse * 0.035 + stoked * 0.02, 0.96, 0.44 + pulse * 0.15 + stoked * 0.14);
    });

    // Rising curling smoke puffs
    for (const p of puffs) {
      const t = (p.phase + simTime * p.speed) % 1;
      const sway = Math.sin(t * 5.2 + p.phase * 12) * (0.06 + t * 0.18);
      p.mesh.position.set(
        p.baseX + sway,
        troughY + 0.30 + t * 1.38,
        p.baseZ + Math.cos(t * 4.1 + p.phase * 9) * 0.07 * t,
      );
      const scale = 0.62 + t * 1.75;
      p.mesh.scale.set(scale * 1.15, scale * 0.85, scale);
      const fade = Math.sin(t * Math.PI);
      p.mesh.material.opacity = fade * (0.36 + stoked * 0.16);
    }

    // Tiny rising ember sparks
    for (const sp of sparks) {
      const t = (sp.phase + simTime * 0.65) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(t * 9 + sp.phase * 15) * 0.10,
        troughY + 0.12 + t * 0.92,
        sp.baseZ + Math.cos(t * 7 + sp.phase * 10) * 0.08,
      );
      sp.mesh.material.opacity = Math.max(0, 1 - t) * (0.65 + stoked * 0.35);
      sp.mesh.scale.setScalar(0.6 + (1 - t) * (0.5 + stoked * 0.6));
    }

    // Gentle curling smoke wisps rising from the lit cigarette in the ashtray
    for (const wisp of cigWisps) {
      const t = (wisp.phase + simTime * 0.34) % 1;
      wisp.mesh.position.set(
        -0.012 + Math.sin(t * 6.5 + wisp.phase * 10) * (0.012 + t * 0.038),
        0.072 + t * 0.34,
        0.006 + Math.cos(t * 5.0 + wisp.phase * 8) * 0.018 * t,
      );
      const s = 0.45 + t * 1.45;
      wisp.mesh.scale.set(s, s * 0.85, s);
      wisp.mesh.material.opacity = Math.sin(t * Math.PI) * 0.24;
    }
  }

  // Place smoke/embers nicely even for static reduced-motion frames
  step(performance.now());

  let timer = 0;
  function scheduleNext(delay: number) {
    if (!active || document.hidden || reduced.matches) return;
    timer = window.setTimeout(() => {
      timer = 0;
      if (!active || document.hidden || reduced.matches) return;
      raf = requestAnimationFrame(loop);
    }, delay);
  }
  function loop(now: number) {
    raf = 0;
    if (!active || document.hidden || reduced.matches) return;
    const t0 = performance.now();
    step(now);
    render();
    const cost = performance.now() - t0;
    // Smooth ~18fps on hardware GPUs; back off automatically on slow/software renderers.
    scheduleNext(Math.max(55, Math.min(800, cost * 3)));
  }

  function syncLoop() {
    if (active && !document.hidden && !reduced.matches) {
      if (!raf && !timer) {
        lastNow = performance.now();
        scheduleNext(60);
      }
    } else {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
  }

  document.addEventListener('visibilitychange', syncLoop);
  reduced.addEventListener('change', syncLoop);

  return (isActive: boolean) => {
    active = isActive;
    syncLoop();
  };
}
