import type {BufferGeometry, Group, Material, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry} from 'three';

export type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

type Color = string | Material;

export interface SceneTools {
  group(parent: Object3D, x: number, y: number, z: number, rotation?: number): Group;
  box(parent: Object3D, x: number, y: number, z: number, w: number, h: number, d: number, color: Color): Mesh;
  cyl(parent: Object3D, x: number, y: number, z: number, radius: number, height: number, color: Color): Mesh;
  mesh(parent: Object3D, geometry: BufferGeometry, color: Color, x: number, y: number, z: number): Mesh;
  hitbox(parent: Object3D, x: number, y: number, z: number, w: number, h: number, d: number): Mesh;
  label(parent: Object3D, x: number, y: number, z: number, w: number, h: number, draw: Paint): Mesh<PlaneGeometry, MeshBasicMaterial>;
  paint(background: string, ink: string, lines: string[]): Paint;
  loadPanelImage(parent: Object3D, x: number, y: number, z: number, w: number, h: number, url: string, background: string): void;
  target(object: Object3D, action: () => void, title: string): void;
}
