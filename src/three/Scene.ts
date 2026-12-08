/**
 * NeuroScene: the persistent three.js view. MNI coordinates are used directly (z up).
 * Performance: all drawn tract fibers are ONE batched mesh whose per-fiber state (cut point, dim, highlight,
 * visibility) lives in a small float texture; nuclei are one InstancedMesh; frames render on demand.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Model } from '../model/world';
import type { Fiber, Zone, Element, SystemId } from '../model/anatomy';
import type { Lesion, EvalResult } from '../model/engine';
import { buildNeuraxisMesh, frameAt, toWorld, VERTEBRAE, cordDims, SEG_RANGE, SEGMENTS } from '../model/neuraxis';
import { areaOf, AREA_INFO, territoryOf, D as DL } from '../model/cortex';
import { LM, mir } from '../model/fibers';
import { SYSTEM_COLOR, MESH_COLOR } from './palette';
import { ARTERIES } from './arteries';
import type { V3 } from '../model/vec';

export type CortexMode = 'anatomy' | 'areas' | 'lobes' | 'territories';
export type LayerName = 'cortex' | 'subcortical' | 'thalamicNuclei' | 'cerebellum' | 'ventricles' | 'brainstem' | 'nuclei' | 'pathways' | 'vertebrae' | 'arteries' | 'eyes' | 'labels' | 'roots';
export interface PickInfo { kind: 'cortex' | 'mesh' | 'zone' | 'fiber' | 'neuraxis' | 'artery'; name: string; detail?: string; point: V3; elementId?: string; side?: 'L' | 'R' | 'M'; arteryId?: string }

const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const MOBILE = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

const BATCH_VERT = /* glsl */`
  uniform sampler2D stateTex;
  attribute float along; attribute float fid; attribute float flen; attribute vec3 fcolor;
  varying float vAlong; varying vec3 vN; varying vec3 vV; varying vec3 vColor; varying vec4 vState; varying float vLen;
  #include <clipping_planes_pars_vertex>
  void main(){
    vec4 st = texelFetch(stateTex, ivec2(int(fid + 0.5), 0), 0);
    vState = st; vAlong = along; vColor = fcolor; vLen = flen;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
    if (st.a < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    #include <clipping_planes_vertex>
  }`;
const BATCH_FRAG = /* glsl */`
  uniform float time; uniform float flow;
  varying float vAlong; varying vec3 vN; varying vec3 vV; varying vec3 vColor; varying vec4 vState; varying float vLen;
  #include <clipping_planes_pars_fragment>
  void main(){
    #include <clipping_planes_fragment>
    float cut = vState.r, dim = vState.g, hi = vState.b;
    vec3 n = normalize(vN); vec3 v = normalize(vV);
    float lam = 0.45 + 0.55 * max(dot(n, normalize(vec3(0.3, 0.6, 0.8))), 0.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
    vec3 c = vColor * lam + rim * 0.35 * vColor;
    float p = fract(vAlong * vLen / 14.0 - time * flow);
    float pulse = smoothstep(0.0, 0.08, p) * smoothstep(0.30, 0.08, p);
    float alive = step(vAlong, cut);
    c += pulse * alive * flow * 0.9 * mix(vec3(1.0), vColor, 0.3);
    if (vAlong > cut) c = mix(vec3(0.13, 0.13, 0.17), c, 0.15);
    c *= mix(1.0, 1.6, hi);
    gl_FragColor = vec4(c, mix(1.0, 0.07, dim));
  }`;

class FiberBatch {
  mesh: THREE.Mesh;
  ids: string[] = [];
  index = new Map<string, number>();
  state: Float32Array;
  tex: THREE.DataTexture;
  vertFid: Float32Array;
  constructor(fibers: Fiber[], clip: THREE.Plane, radiusOf: (f: Fiber) => number) {
    const pos: number[] = [], nrm: number[] = [], along: number[] = [], fid: number[] = [], flen: number[] = [], col: number[] = [], idx: number[] = [];
    let vbase = 0;
    const radial = MOBILE ? 4 : 6;
    fibers.forEach((f, k) => {
      this.ids.push(f.id); this.index.set(f.id, k);
      const step = Math.max(1, Math.floor(f.pts.length / 220));
      const pts = f.pts.filter((_, i) => i % step === 0 || i === f.pts.length - 1).map(v3);
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      let len = 0; for (let i = 1; i < f.pts.length; i++) len += Math.hypot(f.pts[i][0] - f.pts[i - 1][0], f.pts[i][1] - f.pts[i - 1][1], f.pts[i][2] - f.pts[i - 1][2]);
      const seg = Math.min(420, Math.max(12, Math.floor(len / (MOBILE ? 2.2 : 1.5))));
      const g = new THREE.TubeGeometry(curve, seg, radiusOf(f), radial, false);
      const P = g.getAttribute('position'), N = g.getAttribute('normal'), U = g.getAttribute('uv');
      const c = new THREE.Color(SYSTEM_COLOR[f.system]);
      for (let i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i)); nrm.push(N.getX(i), N.getY(i), N.getZ(i));
        along.push(U.getX(i)); fid.push(k); flen.push(len); col.push(c.r, c.g, c.b);
      }
      const I = g.getIndex()!;
      for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + vbase);
      vbase += P.count;
      g.dispose();
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('along', new THREE.Float32BufferAttribute(along, 1));
    this.vertFid = new Float32Array(fid);
    geo.setAttribute('fid', new THREE.BufferAttribute(this.vertFid, 1));
    geo.setAttribute('flen', new THREE.Float32BufferAttribute(flen, 1));
    geo.setAttribute('fcolor', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(vbase > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const n = Math.max(1, fibers.length);
    this.state = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { this.state[4 * i] = 2; this.state[4 * i + 3] = 1; }
    this.tex = new THREE.DataTexture(this.state, n, 1, THREE.RGBAFormat, THREE.FloatType);
    this.tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({ vertexShader: BATCH_VERT, fragmentShader: BATCH_FRAG, transparent: true, clipping: true, clippingPlanes: [clip],
      uniforms: { stateTex: { value: this.tex }, time: { value: 0 }, flow: { value: 1 } } });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.renderOrder = 30;
    this.mesh.frustumCulled = false;
    this.mesh.userData = { kind: 'batch' };
  }
  set(id: string, k: 0 | 1 | 2 | 3, v: number) { const i = this.index.get(id); if (i !== undefined) this.state[4 * i + k] = v; }
  fill(k: 0 | 1 | 2 | 3, v: number) { for (let i = 0; i < this.ids.length; i++) this.state[4 * i + k] = v; }
  get(id: string, k: 0 | 1 | 2 | 3) { const i = this.index.get(id); return i === undefined ? 0 : this.state[4 * i + k]; }
  commit() { this.tex.needsUpdate = true; }
  idAtVertex(vi: number) { return this.ids[Math.round(this.vertFid[vi])]; }
  get uniforms() { return (this.mesh.material as THREE.ShaderMaterial).uniforms; }
}

const CORTEX_LABELS: [number, string][] = [
  [DL.precentral, 'Precentral gyrus (M1)'], [DL.postcentral, 'Postcentral gyrus (S1)'], [DL.sfg, 'Superior frontal gyrus'], [DL.mfg, 'Middle frontal gyrus'],
  [DL.ifgOper, 'Inferior frontal gyrus (opercular)'], [DL.stgLat, 'Superior temporal gyrus'], [DL.mtg, 'Middle temporal gyrus'], [DL.itg, 'Inferior temporal gyrus'],
  [DL.supramarginal, 'Supramarginal gyrus'], [DL.angular, 'Angular gyrus'], [DL.spl, 'Superior parietal lobule'], [DL.occMid, 'Lateral occipital cortex'],
  [DL.poleOcc, 'Occipital pole'], [DL.cuneus, 'Cuneus'], [DL.lingual, 'Lingual gyrus'], [DL.fusiform, 'Fusiform gyrus'], [DL.parahip, 'Parahippocampal gyrus'],
  [DL.precuneus, 'Precuneus'], [DL.paracentral, 'Paracentral lobule'], [DL.cingMidAnt, 'Cingulate gyrus'], [DL.rectus, 'Gyrus rectus'], [DL.poleTemp, 'Temporal pole'], [DL.orbital, 'Orbital gyri'],
];

export class NeuroScene {
  renderer: THREE.WebGLRenderer;
  labelRenderer: CSS2DRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  clock = new THREE.Clock();
  groups: Record<LayerName, THREE.Group> = {} as Record<LayerName, THREE.Group>;
  cortexMeshes: THREE.Mesh[] = [];
  cortexBase: Record<'L' | 'R', Float32Array> = {} as Record<'L' | 'R', Float32Array>;
  cortexArea: Record<'L' | 'R', string[]> = {} as Record<'L' | 'R', string[]>;
  cortexTerr: Record<'L' | 'R', string[]> = {} as Record<'L' | 'R', string[]>;
  meshByName = new Map<string, THREE.Mesh>();
  batch!: FiberBatch;
  rootBatch!: FiberBatch;
  zones!: THREE.InstancedMesh;
  zoneIds: string[] = [];
  zoneMatrix: THREE.Matrix4[] = [];
  arteryMeshes = new Map<string, THREE.Mesh>();
  lesionGroup = new THREE.Group();
  hiGroup = new THREE.Group();
  markerGroup = new THREE.Group();
  sliceMesh: THREE.Mesh | null = null;
  clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10000);
  clipEnabled = false;
  flow = 1;
  cortexMode: CortexMode = 'anatomy';
  lesionCortex: Record<'L' | 'R', Uint8Array | null> = { L: null, R: null };
  cutMap = new Map<string, number>();
  hoverCb?: (p: PickInfo | null, ev: PointerEvent) => void;
  pickCb?: (p: PickInfo | null, ev: PointerEvent) => void;
  raycaster = new THREE.Raycaster();
  explode = 0;
  surfaceLabels: { obj: CSS2DObject; n: THREE.Vector3 }[] = [];
  deepLabels: CSS2DObject[] = [];
  arteryLabels: CSS2DObject[] = [];
  private needsRender = true;
  private ro: ResizeObserver;
  private raf = 0;
  private tween: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; t: number } | null = null;

  constructor(public container: HTMLElement, public model: Model) {
    this.renderer = new THREE.WebGLRenderer({ antialias: !MOBILE, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MOBILE ? 1.5 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.localClippingEnabled = true;
    container.appendChild(this.renderer.domElement);
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.domElement.className = 'label-layer';
    container.appendChild(this.labelRenderer.domElement);

    this.camera = new THREE.PerspectiveCamera(40, 1, 1, 5000);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(-330, -120, 120);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, -25, 5);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 1600;
    this.controls.addEventListener('change', () => this.dirty());

    this.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2030, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-200, -150, 300); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fc4ff, 0.9); rim.position.set(250, 200, -100); this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe2d0, 0.5); fill.position.set(200, -300, 0); this.scene.add(fill);

    for (const n of ['cortex', 'subcortical', 'thalamicNuclei', 'cerebellum', 'ventricles', 'brainstem', 'nuclei', 'pathways', 'vertebrae', 'arteries', 'eyes', 'labels', 'roots'] as LayerName[]) {
      const g = new THREE.Group(); g.name = n; this.groups[n] = g; this.scene.add(g);
    }
    this.scene.add(this.lesionGroup, this.hiGroup, this.markerGroup);

    this.buildMeshes();
    this.buildNeuraxis();
    this.buildZones();
    this.buildFibers();
    this.buildVertebrae();
    this.buildEyes();
    this.buildArteries();
    this.buildLabels();
    this.setLayer('vertebrae', false); this.setLayer('arteries', false); this.setLayer('thalamicNuclei', false); this.setLayer('roots', false);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this.bindPointer();
    const loop = () => { this.raf = requestAnimationFrame(loop); this.tick(); };
    loop();
  }

  dirty() { this.needsRender = true; }

  private buildMeshes() {
    for (const m of this.model.meshes) {
      if (m.group === 'reference') continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(m.positions, 3));
      g.setIndex(new THREE.BufferAttribute(m.indices, 1));
      g.computeVertexNormals();
      if (m.group === 'cortex') {
        const side = m.side as 'L' | 'R';
        const n = m.positions.length / 3;
        const base = new Float32Array(n * 3);
        const sulc = m.attrs.sulc, lab = m.attrs.label;
        const areas: string[] = new Array(n), terr: string[] = new Array(n);
        for (let i = 0; i < n; i++) {
          const t = Math.min(1, Math.max(0, (sulc[i] / 255 - 0.25) / 0.6));
          base[3 * i] = 0.93 - 0.36 * t; base[3 * i + 1] = 0.80 - 0.36 * t; base[3 * i + 2] = 0.74 - 0.32 * t;
          const x = m.positions[3 * i], y = m.positions[3 * i + 1], z = m.positions[3 * i + 2];
          areas[i] = areaOf(lab[i], x, y, z); terr[i] = territoryOf(lab[i], x, y, z);
        }
        this.cortexBase[side] = base; this.cortexArea[side] = areas; this.cortexTerr[side] = terr;
        g.setAttribute('color', new THREE.BufferAttribute(base.slice(), 3));
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.FrontSide, clippingPlanes: [this.clipPlane] });
        const mesh = new THREE.Mesh(g, mat);
        mesh.userData = { kind: 'cortex', side, name: m.name };
        mesh.renderOrder = 10;
        this.cortexMeshes.push(mesh);
        this.groups.cortex.add(mesh);
        continue;
      }
      const base = m.name.replace(/_(L|R)$/, '');
      const isVent = base === 'lateral_ventricle';
      const mat = new THREE.MeshStandardMaterial({ color: MESH_COLOR[base] ?? '#cccccc', roughness: 0.5, metalness: 0.05, transparent: isVent, opacity: isVent ? 0.35 : 1, depthWrite: !isVent, clippingPlanes: [this.clipPlane] });
      const mesh = new THREE.Mesh(g, mat);
      mesh.userData = { kind: 'mesh', name: m.name, side: m.side };
      this.meshByName.set(m.name, mesh);
      const grp: LayerName = isVent ? 'ventricles' : m.group === 'cerebellum' ? 'cerebellum' : m.group === 'nuclei' && base.startsWith('thal_') ? 'thalamicNuclei' : 'subcortical';
      this.groups[grp].add(mesh);
    }
  }

  private buildNeuraxis() {
    const { positions, indices } = buildNeuraxisMesh(-6, 497, MOBILE ? 1.4 : 0.8);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setIndex(new THREE.BufferAttribute(indices, 1));
    g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: '#e9d2c4', roughness: 0.45, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: [this.clipPlane] });
    const mesh = new THREE.Mesh(g, mat);
    mesh.userData = { kind: 'neuraxis', name: 'Brainstem & spinal cord' };
    mesh.renderOrder = 20;
    this.groups.brainstem.add(mesh);
    const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(toWorld(495, 0, 0)), v3(toWorld(560, 0, -1)), v3(toWorld(640, 0, -2))]), 20, 0.45, 6), mat);
    this.groups.brainstem.add(fil);
  }

  private buildZones() {
    const zs = this.model.elements.filter((e): e is Zone => e.kind === 'zone' && e.render?.type === 'ellipsoid');
    const geo = new THREE.SphereGeometry(1, 14, 10);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.4, transparent: true, opacity: 0.85, clippingPlanes: [this.clipPlane] });
    this.zones = new THREE.InstancedMesh(geo, mat, zs.length);
    zs.forEach((el, i) => {
      const r = el.render as Extract<Zone['render'], { type: 'ellipsoid' }>;
      const m = new THREE.Matrix4();
      if (r.axisS !== undefined) { const f = frameAt(r.axisS); m.makeBasis(v3(f.x).multiplyScalar(r.radii[0]), v3(f.a).multiplyScalar(r.radii[1]), v3(f.t).multiplyScalar(r.radii[2])); }
      else m.makeScale(r.radii[0], r.radii[1], r.radii[2]);
      m.setPosition(v3(r.center));
      this.zones.setMatrixAt(i, m); this.zoneMatrix.push(m.clone());
      this.zones.setColorAt(i, new THREE.Color(el.color ?? '#ffffff'));
      this.zoneIds.push(el.id);
    });
    this.zones.userData = { kind: 'zones' };
    this.groups.nuclei.add(this.zones);
  }
  private setZone(i: number, visible: boolean) { this.zones.setMatrixAt(i, visible ? this.zoneMatrix[i] : new THREE.Matrix4().makeScale(0, 0, 0)); }
  private commitZones() { this.zones.instanceMatrix.needsUpdate = true; if (this.zones.instanceColor) this.zones.instanceColor.needsUpdate = true; this.zones.computeBoundingSphere(); this.dirty(); }

  private buildFibers() {
    const fibers = this.model.elements.filter((e): e is Fiber => e.kind === 'fiber' && !!e.draw);
    const radius = (f: Fiber) => f.system === 'visual' ? 0.28 : f.system === 'root' ? 0.35 : ['cst', 'dcml', 'stt', 'tc'].includes(f.system) ? 0.34 : 0.42;
    this.batch = new FiberBatch(fibers.filter(f => f.system !== 'root'), this.clipPlane, radius);
    this.rootBatch = new FiberBatch(fibers.filter(f => f.system === 'root'), this.clipPlane, radius);
    this.groups.pathways.add(this.batch.mesh);
    this.groups.roots.add(this.rootBatch.mesh);
  }

  private fiberMesh(el: Fiber, radius = 0.5): THREE.Mesh {
    const b = new FiberBatch([el], this.clipPlane, () => radius);
    b.mesh.userData = { kind: 'fiber', elementId: el.id, name: el.name, single: b };
    return b.mesh;
  }

  private buildVertebrae() {
    const mat = new THREE.MeshStandardMaterial({ color: '#f1e6d0', roughness: 0.8, transparent: true, opacity: 0.16, depthWrite: false });
    for (const v of VERTEBRAE) {
      if (v.id === 'Coccyx') continue;
      const mid = (v.s0 + v.s1) / 2, h = (v.s1 - v.s0) * (v.id === 'Sacrum' ? 0.95 : 0.78);
      const f = frameAt(mid);
      const { H } = cordDims(Math.min(mid, 495));
      const r = v.region === 'C' ? 8 : v.region === 'T' ? 13 : v.region === 'L' ? 18 : 22;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), mat);
      body.position.copy(v3(toWorld(mid, 0, (mid < 495 ? H : 4) + 7 + r)));
      body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(f.t));
      body.userData = { kind: 'mesh', name: `${v.id} vertebral body` };
      this.groups.vertebrae.add(body);
      const lab = this.label(v.id, 'vlabel'); lab.position.copy(v3(toWorld(mid, 0, (mid < 495 ? H : 4) + 9 + 2 * r)));
      this.groups.vertebrae.add(lab);
    }
    for (const sg of SEGMENTS) {
      if (!/^(C1|C5|T1|T6|T12|L1|L5|S1|S5)$/.test(sg)) continue;
      const a = SEG_RANGE[sg][0];
      const lab = this.label(`${sg} segment`, 'slabel'); lab.position.copy(v3(toWorld(a + 3, -cordDims(a).W - 12, 0)));
      this.groups.vertebrae.add(lab);
    }
  }

  private buildEyes() {
    for (const S of ['L', 'R'] as const) {
      const c = mir(LM.globe, S);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(12, 28, 18), new THREE.MeshStandardMaterial({ color: '#f4f4f8', roughness: 0.25, transparent: true, opacity: 0.55 }));
      globe.position.copy(v3(c));
      globe.userData = { kind: 'mesh', name: `${S === 'L' ? 'Left' : 'Right'} eye` };
      const iris = new THREE.Mesh(new THREE.CircleGeometry(4.5, 24), new THREE.MeshStandardMaterial({ color: '#4b7bb5', side: THREE.DoubleSide }));
      iris.position.copy(v3([c[0], c[1] + 11.8, c[2]])); iris.rotation.x = Math.PI / 2;
      this.groups.eyes.add(globe, iris);
    }
  }

  private buildArteries() {
    for (const a of ARTERIES) {
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a.pts.map(v3)), Math.max(12, a.pts.length * 10), a.r, 8),
        new THREE.MeshStandardMaterial({ color: a.color ?? '#e23b3b', roughness: 0.35, emissive: new THREE.Color(a.color ?? '#e23b3b').multiplyScalar(0.18), transparent: true, opacity: 1 }));
      m.userData = { kind: 'artery', name: a.name, arteryId: a.id };
      this.arteryMeshes.set(a.id, m);
      this.groups.arteries.add(m);
      const short = ARTERY_SHORT[a.id.replace(/-(L|R)$/, '')];
      if (short && a.side !== 'R') {
        const o = this.label(short, 'alabel'); o.position.copy(v3(a.pts[Math.min(a.pts.length - 1, Math.round(a.pts.length * 0.55))]));
        this.groups.arteries.add(o); this.arteryLabels.push(o);
      }
    }
  }

  private buildLabels() {
    for (const S of ['L', 'R'] as const) {
      const h = this.model.cortex[S], N = h.nrm!;
      for (const [lab, name] of CORTEX_LABELS) {
        let cx = 0, cy = 0, cz = 0, n = 0;
        for (let i = 0; i < h.n; i++) if (h.label[i] === lab) { cx += h.pos[3 * i]; cy += h.pos[3 * i + 1]; cz += h.pos[3 * i + 2]; n++; }
        if (!n) continue;
        cx /= n; cy /= n; cz /= n;
        let best = -1, bd = Infinity;
        for (let i = 0; i < h.n; i++) if (h.label[i] === lab) { const d = (h.pos[3 * i] - cx) ** 2 + (h.pos[3 * i + 1] - cy) ** 2 + (h.pos[3 * i + 2] - cz) ** 2; if (d < bd) { bd = d; best = i; } }
        const nn = new THREE.Vector3(N[3 * best], N[3 * best + 1], N[3 * best + 2]);
        const o = this.label(name, 'glabel');
        o.position.set(h.pos[3 * best], h.pos[3 * best + 1], h.pos[3 * best + 2]).addScaledVector(nn, 2);
        this.groups.labels.add(o); this.surfaceLabels.push({ obj: o, n: nn });
      }
    }
    const deep: [string, V3][] = [
      ['Thalamus', [-12, -19, 7]], ['Caudate', [-13, 11, 12]], ['Putamen', [-25, 3, 1]], ['Globus pallidus', [-18, -2, -1]], ['Hippocampus', [-26, -22, -12]], ['Amygdala', [-23, -3, -19]],
      ['Internal capsule', [-20, -8, 8]], ['Red nucleus', [-4.5, -20, -10]], ['Substantia nigra', [-9, -18, -15]], ['Lateral geniculate', [-23, -25, -5]], ['Lateral ventricle', [-16, -30, 18]],
      ['Midbrain', toWorld(8, -10, 14)], ['Pons', toWorld(32, 0, 26)], ['Medulla', toWorld(60, 0, 15)], ['Cerebellum', [-36, -66, -38]], ['Vermis', [0, -70, -30]],
      ['Optic chiasm', [0, 4, -16]], ['Optic nerve', [-14, 27, -29]], ['Optic tract', [-15, -12, -11]], ['CN III', [-6, -10, -14]], ['CN V', toWorld(31, -16, 11)],
      ['CN VII / VIII', toWorld(48, -14, 7)], ['CN IX / X', toWorld(57, -12, 7)], ['CN XII', toWorld(59, -6, 17)], ['Cervical cord', toWorld(130, -10, 0)], ['Conus', toWorld(485, -6, 0)], ['Cauda equina', toWorld(570, -12, 0)],
    ];
    for (const [t, p] of deep) { const o = this.label(t, 'dlabel'); o.position.copy(v3(p)); this.groups.labels.add(o); this.deepLabels.push(o); }
  }

  label(text: string, cls = 'tlabel'): CSS2DObject {
    const d = document.createElement('div'); d.className = cls; d.textContent = text;
    return new CSS2DObject(d);
  }

  setLayer(name: LayerName, on: boolean) { this.groups[name].visible = on; this.dirty(); }
  layerOn(name: LayerName) { return this.groups[name].visible; }

  setOpacity(name: 'cortex' | 'brainstem' | 'subcortical' | 'cerebellum', v: number) {
    this.groups[name].traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.opacity = v; mat.transparent = v < 0.999; mat.depthWrite = v > 0.6; mat.needsUpdate = true;
      if (name === 'cortex') m.visible = v > 0.01;
    });
    this.dirty();
  }
  cortexOpacity() { return (this.cortexMeshes[0].material as THREE.MeshStandardMaterial).opacity; }

  setExplode(v: number) { this.explode = v; for (const m of this.cortexMeshes) m.position.x = (m.userData.side === 'L' ? -1 : 1) * v; this.dirty(); }
  setCortexMode(mode: CortexMode) { this.cortexMode = mode; this.recolorCortex(); }

  recolorCortex() {
    const tmp = new THREE.Color();
    const TERR: Record<string, string> = { ACA: '#3fa7ff', 'MCA-sup': '#ffb03a', 'MCA-inf': '#f06d4f', PCA: '#9b6bff', none: '#c9c3bd' };
    const LOBE = (a: string) => ['M1', 'broca', 'FEF', 'SMA', 'DLPFC', 'orbitofrontal', 'cingulateAnt'].includes(a) ? '#ff9e80' : ['S1', 'angular', 'supramarginal', 'SPL', 'precuneus'].includes(a) ? '#7fd1ff' : ['wernicke', 'A1', 'MTG', 'ITG', 'temporalPole', 'parahippocampal', 'fusiform'].includes(a) ? '#9de08c' : ['V1', 'lingual', 'occipitalLateral', 'MT'].includes(a) ? '#c9a2ff' : a === 'insula' ? '#ffd76e' : '#d6cbc4';
    for (const mesh of this.cortexMeshes) {
      const side = mesh.userData.side as 'L' | 'R';
      const base = this.cortexBase[side];
      const col = mesh.geometry.getAttribute('color') as THREE.BufferAttribute;
      const arr = col.array as Float32Array;
      const areas = this.cortexArea[side], terr = this.cortexTerr[side];
      const les = this.lesionCortex[side];
      for (let i = 0; i < base.length / 3; i++) {
        let r = base[3 * i], g = base[3 * i + 1], b = base[3 * i + 2];
        if (this.cortexMode !== 'anatomy') {
          const hex = this.cortexMode === 'areas' ? AREA_INFO[areas[i] as keyof typeof AREA_INFO]?.color ?? '#999999' : this.cortexMode === 'lobes' ? LOBE(areas[i]) : TERR[terr[i]] ?? '#cccccc';
          tmp.set(hex); tmp.convertSRGBToLinear();
          const shade = 0.55 + 0.45 * (base[3 * i] / 0.93);
          const k = this.cortexMode === 'areas' && areas[i] === 'other' ? 0.15 : 0.75;
          r = r * (1 - k) + tmp.r * shade * k * 1.4; g = g * (1 - k) + tmp.g * shade * k * 1.4; b = b * (1 - k) + tmp.b * shade * k * 1.4;
        }
        if (les && les[i]) { r = 0.85; g = 0.08; b = 0.12; }
        arr[3 * i] = r; arr[3 * i + 1] = g; arr[3 * i + 2] = b;
      }
      col.needsUpdate = true;
    }
    this.dirty();
  }

  focus(pred: ((el: Element) => boolean) | null) {
    for (const id of this.batch.ids) this.batch.set(id, 1, !pred || pred(this.model.engine.byId(id)!) ? 0 : 1);
    this.batch.commit(); this.dirty();
  }

  isolate(pred: ((el: Element) => boolean) | null) {
    for (const id of this.batch.ids) { this.batch.set(id, 3, !pred || pred(this.model.engine.byId(id)!) ? 1 : 0); this.batch.set(id, 1, 0); }
    this.batch.commit();
    this.zoneIds.forEach((id, i) => this.setZone(i, !pred || pred(this.model.engine.byId(id)!)));
    this.commitZones();
  }

  setVisibleSystems(sys: Set<SystemId> | null) {
    for (const id of this.batch.ids) this.batch.set(id, 3, !sys || sys.has(this.model.engine.byId(id)!.system) ? 1 : 0);
    this.batch.commit(); this.dirty();
  }

  glass(on: boolean) {
    this.setOpacity('cortex', on ? 0.1 : 1);
    this.setOpacity('cerebellum', on ? 0.18 : 1);
    this.setOpacity('subcortical', on ? 0.35 : 1);
    this.setOpacity('brainstem', on ? 0.22 : 0.32);
  }

  setMarkers(ms: { pos: V3; text: string; active?: boolean }[]) {
    this.markerGroup.clear();
    for (const m of ms) {
      const d = document.createElement('div'); d.className = 'marker' + (m.active ? ' on' : ''); d.textContent = m.text;
      const o = new CSS2DObject(d); o.position.copy(v3(m.pos)); this.markerGroup.add(o);
    }
    this.dirty();
  }

  setFlow(on: boolean) { this.flow = on ? 1 : 0; this.batch.uniforms.flow.value = this.flow; this.rootBatch.uniforms.flow.value = this.flow; this.dirty(); }

  setClip(axis: 'x' | 'y' | 'z' | null, value = 0, flip = false) {
    if (!axis) { this.clipPlane.set(new THREE.Vector3(0, -1, 0), 10000); this.clipEnabled = false; this.dirty(); return; }
    const n = new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0).multiplyScalar(flip ? 1 : -1);
    this.clipPlane.set(n, flip ? -value : value);
    this.clipEnabled = true; this.dirty();
  }

  /** MRI slice as a textured plane inside the 3D brain. extent = [u0,u1,v0,v1] in mm of the slice's in-plane axes. */
  setSlicePlane(axis: 'x' | 'y' | 'z' | null, mm = 0, canvas?: HTMLCanvasElement, extent?: [number, number, number, number]) {
    if (this.sliceMesh) { this.scene.remove(this.sliceMesh); (this.sliceMesh.material as THREE.MeshBasicMaterial).map?.dispose(); this.sliceMesh.geometry.dispose(); this.sliceMesh = null; }
    if (!axis || !canvas || !extent) { this.dirty(); return; }
    const [u0, u1, v0, v1] = extent;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, v1 - v0), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, toneMapped: false }));
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
    if (axis === 'z') m.position.set(cu, cv, mm);
    else if (axis === 'y') { m.position.set(cu, mm, cv); m.rotation.x = Math.PI / 2; }
    else { m.position.set(mm, cu, cv); m.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'ZXY'); }
    m.renderOrder = 5;
    this.sliceMesh = m; this.scene.add(m); this.dirty();
  }

  highlightArtery(id: string | null) {
    for (const [aid, m] of this.arteryMeshes) {
      const mat = m.material as THREE.MeshStandardMaterial;
      const on = !id || aid === id;
      mat.opacity = on ? 1 : 0.15; mat.depthWrite = on;
      mat.emissive.set(aid === id ? '#ff3030' : '#000000');
      // the selected vessel shows through the brain (MCA hides in the Sylvian fissure)
      mat.depthTest = aid !== id; m.renderOrder = aid === id ? 10 : 0; mat.needsUpdate = true;
    }
    this.dirty();
  }

  showLesion(lesion: Lesion | null, res: EvalResult | null) {
    this.lesionGroup.clear();
    this.batch.fill(0, 2); this.rootBatch.fill(0, 2); this.cutMap.clear();
    for (const m of this.hiGroup.children) (m.userData.single as FiberBatch | undefined)?.fill(0, 2);
    this.zoneIds.forEach((id, i) => this.zones.setColorAt(i, new THREE.Color((this.model.engine.byId(id) as Zone).color ?? '#fff')));
    for (const [, m] of this.meshByName) { const mat = m.material as THREE.MeshStandardMaterial; mat.color.set(MESH_COLOR[m.userData.name.replace(/_(L|R)$/, '')] ?? '#cccccc'); mat.emissive.set('#000000'); if (m.userData.prevOpacity != null) { mat.opacity = m.userData.prevOpacity; mat.depthWrite = mat.opacity > 0.95; m.userData.prevOpacity = null; } }
    this.lesionCortex = { L: null, R: null };
    const commitAll = () => { this.batch.commit(); this.rootBatch.commit(); this.commitZones(); for (const m of this.hiGroup.children) (m.userData.single as FiberBatch | undefined)?.commit(); };
    if (!lesion || !res) { commitAll(); this.recolorCortex(); return; }
    for (const h of res.hits) {
      if (h.el.kind === 'fiber') {
        const cf = arcFraction(h.el.pts, h.atIdx ?? 0);
        this.cutMap.set(h.el.id, cf);
        this.batch.set(h.el.id, 0, cf); this.rootBatch.set(h.el.id, 0, cf);
        for (const hm of this.hiGroup.children) if (hm.userData.elementId === h.el.id) (hm.userData.single as FiberBatch).set(h.el.id, 0, cf);
      } else {
        const zi = this.zoneIds.indexOf(h.el.id);
        if (zi >= 0) this.zones.setColorAt(zi, new THREE.Color('#ff2a3a'));
        if (h.el.render?.type === 'mesh') { const mm = this.meshByName.get(h.el.render.mesh); if (mm) { const mat = mm.material as THREE.MeshStandardMaterial; mat.color.set('#ff3344'); mat.emissive.set('#5a0008'); if (mm.userData.prevOpacity == null) { mm.userData.prevOpacity = mat.opacity; mat.transparent = true; mat.opacity = Math.min(mat.opacity, 0.5); mat.depthWrite = false; } } }
      }
    }
    commitAll();
    for (const part of lesion.parts) if (part.shape === 'sphere') {
      const s = new THREE.Mesh(new THREE.SphereGeometry(part.radius!, 28, 20), new THREE.MeshStandardMaterial({ color: '#ff2d3d', emissive: '#7a0010', transparent: true, opacity: 0.42, roughness: 0.3, depthWrite: false }));
      s.position.copy(v3(part.center!)); s.renderOrder = 50;
      this.lesionGroup.add(s);
    }
    if (lesion.parts.some(p => p.shape === 'territory' || p.shape === 'sphere' || (p.shape === 'world' && !p.cerebellumOnly))) {
      for (const S of ['L', 'R'] as const) {
        const h = this.model.cortex[S];
        const mask = new Uint8Array(h.n); let any = false;
        const terrParts = lesion.parts.filter(p => p.shape === 'territory');
        for (let i = 0; i < h.n; i++) {
          const x = h.pos[3 * i], y = h.pos[3 * i + 1], z = h.pos[3 * i + 2];
          let hit = false;
          for (const part of lesion.parts) {
            if (part.shape === 'sphere') { const c = part.center!; if ((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 <= part.radius! ** 2) hit = true; }
            else if (part.shape === 'world' && !part.cerebellumOnly && part.test!([x, y, z])) hit = true;
          }
          if (!hit) for (const tp of terrParts) if ((!tp.side || tp.side === S) && tp.territories!.includes(this.cortexTerr[S][i] as never)) hit = true;
          if (hit) { mask[i] = 1; any = true; }
        }
        this.lesionCortex[S] = any ? mask : null;
      }
    }
    this.recolorCortex();
    const locals = lesion.parts.filter(p => p.shape === 'local' || p.shape === 'territory' || p.shape === 'world');
    if (locals.length) {
      const pts: number[] = [];
      for (const part of locals) {
        if (part.shape === 'local') {
          const s0 = Math.max(part.s0 ?? -6, -6), s1 = Math.min(part.s1 ?? 650, 650);
          const ds = s1 - s0 > 60 ? 2 : 0.8, dxy = 0.8;
          for (let s = s0; s <= s1; s += ds) for (let x = -18; x <= 18; x += dxy) for (let y = -10; y <= 30; y += dxy) {
            const w = toWorld(s, x, y); if (this.model.engine.testPoint(w, { parts: [part] })) pts.push(...w);
          }
        } else if (part.shape === 'territory') {
          const deep = part.territories!.filter(t => ['LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'].includes(t));
          if (!deep.length) continue;
          for (let x = -34; x <= 34; x += 1.8) for (let y = -40; y <= 26; y += 1.8) for (let z = -16; z <= 30; z += 1.8)
            if (this.model.engine.testPoint([x, y, z], { parts: [{ ...part, territories: deep }] })) pts.push(x, y, z);
        } else if (part.shape === 'world' && part.cerebellumOnly) {
          for (let x = -60; x <= 60; x += 2.4) for (let y = -95; y <= -25; y += 2.4) for (let z = -62; z <= 6; z += 2.4)
            if (this.model.engine.testPoint([x, y, z], { parts: [part] })) pts.push(x, y, z);
        }
      }
      if (pts.length) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const cloud = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ff3646', size: 1.3, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false }));
        cloud.renderOrder = 60; this.lesionGroup.add(cloud);
      }
    }
    this.dirty();
  }

  highlight(ids: string[]) {
    this.batch.fill(2, 0);
    for (const m of [...this.hiGroup.children]) { this.hiGroup.remove(m); (m as THREE.Mesh).geometry.dispose(); }
    for (const id of ids) {
      if (this.batch.index.has(id)) { this.batch.set(id, 2, 1); continue; }
      const el = this.model.engine.byId(id);
      if (el && el.kind === 'fiber') {
        const tmp = this.fiberMesh(el, 0.4);
        const b = tmp.userData.single as FiberBatch;
        b.set(id, 2, 0.4); b.set(id, 0, this.cutMap.get(id) ?? 2); b.commit();
        b.uniforms.flow.value = this.flow;
        this.hiGroup.add(tmp);
      }
    }
    this.batch.commit(); this.dirty();
  }

  flyTo(target: V3, dir: V3 = [-1, -0.35, 0.35], dist = 260) {
    const t = v3(target), d = v3(dir).normalize().multiplyScalar(dist);
    this.tween = { from: this.camera.position.clone(), to: t.clone().add(d), tFrom: this.controls.target.clone(), tTo: t, t: 0 };
  }

  view(name: 'left' | 'right' | 'top' | 'bottom' | 'front' | 'back' | 'medial' | 'brainstem' | 'cord' | 'visual' | 'full') {
    switch (name) {
      case 'left': return this.flyTo([0, -20, 10], [-1, 0, 0.05], 330);
      case 'right': return this.flyTo([0, -20, 10], [1, 0, 0.05], 330);
      case 'top': return this.flyTo([0, -20, 10], [0, -0.01, 1], 340);
      case 'bottom': return this.flyTo([0, -20, -10], [0, 0.02, -1], 340);
      case 'front': return this.flyTo([0, -20, 10], [0, 1, 0.08], 340);
      case 'back': return this.flyTo([0, -20, 10], [0, -1, 0.15], 340);
      case 'medial': return this.flyTo([0, -20, 10], [1, -0.05, 0.1], 300);
      case 'brainstem': return this.flyTo(toWorld(35, 0, 8), [-0.8, 0.9, 0.25], 120);
      case 'cord': return this.flyTo(toWorld(260, 0, 0), [-1, 0.6, 0], 620);
      case 'visual': return this.flyTo([0, -20, -15], [-0.1, 0.25, -1], 300);
      case 'full': return this.flyTo(toWorld(200, 0, 0), [-1, 0.25, 0.1], 1050);
    }
  }

  private bindPointer() {
    const el = this.renderer.domElement;
    let downAt: [number, number] | null = null;
    let lastHover = 0;
    el.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    el.addEventListener('pointermove', e => {
      if (!this.hoverCb || downAt || e.pointerType === 'touch') return;
      const now = performance.now(); if (now - lastHover < 60) return; lastHover = now;
      this.hoverCb(this.pick(e), e);
    });
    el.addEventListener('pointerup', e => {
      if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) { const info = this.pick(e); this.pickCb?.(info, e); if (e.pointerType === 'touch') this.hoverCb?.(info, e); }
      downAt = null;
    });
    el.addEventListener('pointerleave', e => this.hoverCb?.(null, e));
  }

  pick(e: { clientX: number; clientY: number }): PickInfo | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const objs: THREE.Object3D[] = [];
    for (const n of ['cortex', 'subcortical', 'thalamicNuclei', 'cerebellum', 'nuclei', 'pathways', 'brainstem', 'arteries', 'eyes', 'roots', 'vertebrae'] as LayerName[])
      if (this.groups[n].visible) this.groups[n].traverse(o => { if ((o as THREE.Mesh).isMesh && o.visible) objs.push(o); });
    objs.push(...this.hiGroup.children);
    const hits = this.raycaster.intersectObjects(objs, false).filter(h => !this.clipEnabled || this.clipPlane.distanceToPoint(h.point) > -0.01);
    for (const h of hits) {
      const ud = h.object.userData;
      const mat = (h.object as THREE.Mesh).material as THREE.Material & { opacity?: number };
      if ((ud.kind === 'cortex' || ud.kind === 'mesh' || ud.kind === 'artery') && (mat.opacity ?? 1) < 0.2) continue;
      const p: V3 = [h.point.x, h.point.y, h.point.z];
      if (ud.kind === 'batch') {
        const b = h.object === this.batch.mesh ? this.batch : this.rootBatch;
        const id = b.idAtVertex(h.face!.a);
        if (b.get(id, 3) < 0.5 || b.get(id, 1) > 0.5) continue;
        const el = this.model.engine.byId(id)!;
        return { kind: 'fiber', name: el.name, point: p, elementId: id, detail: this.stationNear(id, p) };
      }
      if (ud.kind === 'zones') {
        const id = this.zoneIds[h.instanceId!]; const el = this.model.engine.byId(id) as Zone;
        return { kind: 'zone', name: el.name, detail: el.info, point: p, elementId: id };
      }
      if (ud.kind === 'cortex') {
        const side = ud.side as 'L' | 'R'; const vi = h.face!.a;
        const area = this.cortexArea[side][vi] as keyof typeof AREA_INFO;
        const lab = this.model.labels[this.model.cortex[side].label[vi]] ?? '';
        return { kind: 'cortex', name: `${area !== 'other' ? AREA_INFO[area].name : prettyGyrus(lab)} — ${side === 'L' ? 'left' : 'right'}`, detail: `${prettyGyrus(lab)}. ${AREA_INFO[area]?.fn ?? ''} Blood supply: ${terrName(this.cortexTerr[side][vi])}.`, point: p, side };
      }
      if (ud.kind === 'fiber') return { kind: 'fiber', name: ud.name, point: p, elementId: ud.elementId, detail: this.stationNear(ud.elementId, p) };
      if (ud.kind === 'mesh') {
        const zone = this.model.elements.find(e => e.kind === 'zone' && e.render?.type === 'mesh' && e.render.mesh === ud.name) as Zone | undefined;
        return { kind: 'mesh', name: zone?.name ?? prettyMesh(ud.name), detail: zone?.info, point: p, elementId: zone?.id, side: ud.side };
      }
      if (ud.kind === 'neuraxis') return { kind: 'neuraxis', name: 'Brainstem / spinal cord surface', point: p };
      if (ud.kind === 'artery') return { kind: 'artery', name: ud.name, point: p, arteryId: ud.arteryId };
    }
    return null;
  }

  stationNear(id: string, p: V3): string | undefined {
    const el = this.model.engine.byId(id);
    if (!el || el.kind !== 'fiber') return;
    let bi = 0, bd = Infinity;
    el.pts.forEach((q, i) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < bd) { bd = d; bi = i; } });
    let name = el.stations?.[0]?.[1];
    for (const [i, n] of el.stations ?? []) if (i <= bi) name = n;
    return name ? `Here: ${name}` : undefined;
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%'; this.renderer.domElement.style.height = '100%';
    this.labelRenderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.dirty();
  }

  private lastFrame = 0;
  private tick() {
    const now = performance.now();
    const animating = this.flow > 0 && this.groups.pathways.visible;
    if (this.tween) {
      this.tween.t = Math.min(1, this.tween.t + 0.04);
      const k = 1 - Math.pow(1 - this.tween.t, 3);
      this.camera.position.lerpVectors(this.tween.from, this.tween.to, k);
      this.controls.target.lerpVectors(this.tween.tFrom, this.tween.tTo, k);
      if (this.tween.t >= 1) this.tween = null;
      this.needsRender = true;
    }
    this.controls.update();
    const minDt = MOBILE ? 33 : 16;
    if (!this.needsRender && !(animating && now - this.lastFrame > minDt)) return;
    this.lastFrame = now;
    const t = this.clock.getElapsedTime();
    this.batch.uniforms.time.value = t; this.rootBatch.uniforms.time.value = t;
    for (const m of this.hiGroup.children) (m.userData.single as FiberBatch).uniforms.time.value = t;
    if (this.groups.labels.visible || this.groups.arteries.visible) {
      const opaque = this.cortexOpacity() > 0.5;
      const cam = this.camera.position;
      const tmp = new THREE.Vector3();
      const cand: CSS2DObject[] = [];
      for (const l of this.arteryLabels) { l.visible = false; if (this.groups.arteries.visible) cand.push(l); }
      for (const l of this.deepLabels) { l.visible = false; if (!opaque) cand.push(l); }
      for (const l of this.surfaceLabels) {
        l.obj.visible = false;
        const sg = Math.sign(l.obj.position.x);
        // medial-surface labels are hidden behind the other hemisphere when the camera is on that side
        const behindOther = opaque && l.n.x * sg < -0.3 && cam.x * sg < 0;
        if (!opaque || (!behindOther && tmp.copy(cam).sub(l.obj.position).normalize().dot(l.n) > 0.2)) cand.push(l.obj);
      }
      // screen-space declutter: first come first served (deep structures, then gyri), no overlaps
      const W = this.renderer.domElement.clientWidth, H = this.renderer.domElement.clientHeight;
      const boxes: number[][] = [];
      for (const o of cand) {
        if (this.clipEnabled && this.clipPlane.distanceToPoint(o.position) < -1) continue; // cut away by the slice
        tmp.copy(o.position).project(this.camera);
        if (tmp.z > 1 || Math.abs(tmp.x) > 1 || Math.abs(tmp.y) > 1) continue;
        const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H;
        const w = (o.element.textContent!.length * 6.1 + 12) / 2, h = 9;
        if (boxes.some(b => Math.abs(b[0] - x) < b[2] + w && Math.abs(b[1] - y) < h * 2)) continue;
        boxes.push([x, y, w]); o.visible = true;
      }
    }
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
    this.needsRender = false;
  }

  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.renderer.dispose(); this.container.innerHTML = ''; }
}

export function arcFraction(pts: V3[], i: number): number {
  let tot = 0, at = 0;
  for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]); tot += d; if (k <= i) at += d; }
  return tot ? at / tot : 0;
}
const ARTERY_SHORT: Record<string, string> = { ica: 'ICA', mca1: 'MCA (M1)', mcas: 'MCA sup.', mcai: 'MCA inf.', aca: 'ACA', pcom: 'PComm', pca: 'PCA', va: 'Vertebral', pica: 'PICA', aica: 'AICA', sca: 'SCA', basilar: 'Basilar', acha: 'AChA', asa: 'Anterior spinal', adamkiewicz: 'Adamkiewicz' };

export function prettyMesh(n: string): string {
  const side = n.endsWith('_L') ? ' — left' : n.endsWith('_R') ? ' — right' : '';
  const base = n.replace(/_(L|R)$/, '').replace(/^thal_/, 'Thalamus: ').replace(/_/g, ' ');
  return base.charAt(0).toUpperCase() + base.slice(1) + side;
}
export function prettyGyrus(d: string): string {
  return d.replace(/^G_and_S_/, 'Gyrus & sulcus: ').replace(/^G_/, 'Gyrus: ').replace(/^S_/, 'Sulcus: ').replace(/^Lat_Fis/, 'Lateral fissure').replace(/_/g, ' ').replace(/-/g, ' ');
}
export function terrName(t: string): string {
  return ({ ACA: 'anterior cerebral artery', 'MCA-sup': 'MCA superior division', 'MCA-inf': 'MCA inferior division', PCA: 'posterior cerebral artery', none: 'dual / watershed supply' } as Record<string, string>)[t] ?? t;
}
export { DL };
