/**
 * NeuroScene: the persistent three.js view. MNI coordinates are used directly (z up).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Model } from '../model/world';
import type { Fiber, Zone, Element, SystemId } from '../model/anatomy';
import type { Lesion, EvalResult } from '../model/engine';
import { buildNeuraxisMesh, frameAt, toWorld, VERTEBRAE, CORD_TOP, cordDims, SEG_RANGE, SEGMENTS, foramenS } from '../model/neuraxis';
import { areaOf, AREA_INFO, territoryOf, D as DL } from '../model/cortex';
import { LM, mir } from '../model/fibers';
import { SYSTEM_COLOR, MESH_COLOR } from './palette';
import type { V3 } from '../model/vec';

export type CortexMode = 'anatomy' | 'areas' | 'lobes' | 'territories';
export type LayerName = 'cortex' | 'subcortical' | 'thalamicNuclei' | 'cerebellum' | 'ventricles' | 'brainstem' | 'nuclei' | 'pathways' | 'vertebrae' | 'arteries' | 'eyes' | 'labels' | 'roots';

export interface PickInfo { kind: 'cortex' | 'mesh' | 'zone' | 'fiber' | 'neuraxis' | 'artery'; name: string; detail?: string; point: V3; elementId?: string; side?: 'L' | 'R' | 'M' }

const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);

const FIBER_VERT = /* glsl */`
  attribute float along;
  varying float vAlong; varying vec3 vN; varying vec3 vV;
  #include <clipping_planes_pars_vertex>
  void main(){
    vAlong = along;
    vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
    vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`;
const FIBER_FRAG = /* glsl */`
  uniform vec3 color; uniform float time; uniform float cut; uniform float dim; uniform float lenMM; uniform float flow; uniform float hi;
  varying float vAlong; varying vec3 vN; varying vec3 vV;
  #include <clipping_planes_pars_fragment>
  void main(){
    #include <clipping_planes_fragment>
    vec3 n = normalize(vN); vec3 v = normalize(vV);
    float lam = 0.45 + 0.55*max(dot(n, normalize(vec3(0.3,0.6,0.8))),0.0);
    float rim = pow(1.0-max(dot(n,v),0.0), 2.0);
    vec3 c = color * lam + rim*0.35*color;
    float d = vAlong*lenMM/14.0 - time*flow;
    float p = fract(d);
    float pulse = smoothstep(0.0,0.08,p)*smoothstep(0.30,0.08,p);
    float alive = step(vAlong, cut);
    c += pulse * alive * (flow > 0.0 ? 0.9 : 0.0) * mix(vec3(1.0), color, 0.3);
    if (vAlong > cut) { c = mix(vec3(0.16,0.16,0.2), c, 0.18); }
    c *= mix(1.0, 1.6, hi);
    float a = mix(1.0, 0.07, dim);
    gl_FragColor = vec4(c, a);
  }`;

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
  fiberMeshes = new Map<string, THREE.Mesh>();
  zoneMeshes = new Map<string, THREE.Mesh>();
  lesionGroup = new THREE.Group();
  hiGroup = new THREE.Group();
  clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
  clipEnabled = false;
  flow = 1;
  cortexMode: CortexMode = 'anatomy';
  lesionCortex: Record<'L' | 'R', Uint8Array | null> = { L: null, R: null };
  hoverCb?: (p: PickInfo | null, ev: PointerEvent) => void;
  pickCb?: (p: PickInfo | null, ev: PointerEvent) => void;
  raycaster = new THREE.Raycaster();
  private ro: ResizeObserver;
  private raf = 0;
  private tween: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; t: number } | null = null;
  explode = 0;
  cutMap = new Map<string, number>();

  constructor(public container: HTMLElement, public model: Model) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.localClippingEnabled = true;
    container.appendChild(this.renderer.domElement);
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.domElement.className = 'label-layer';
    container.appendChild(this.labelRenderer.domElement);

    this.camera = new THREE.PerspectiveCamera(32, 1, 1, 5000);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(-330, -120, 120);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, -25, 5);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 1600;

    this.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2030, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-200, -150, 300); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fc4ff, 0.9); rim.position.set(250, 200, -100); this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe2d0, 0.5); fill.position.set(200, -300, 0); this.scene.add(fill);

    for (const n of ['cortex', 'subcortical', 'thalamicNuclei', 'cerebellum', 'ventricles', 'brainstem', 'nuclei', 'pathways', 'vertebrae', 'arteries', 'eyes', 'labels', 'roots'] as LayerName[]) {
      const g = new THREE.Group(); g.name = n; this.groups[n] = g; this.scene.add(g);
    }
    this.scene.add(this.lesionGroup, this.hiGroup);

    this.buildMeshes();
    this.buildNeuraxis();
    this.buildZones();
    this.buildFibers();
    this.buildVertebrae();
    this.buildEyes();
    this.buildArteries();
    this.buildLabels();
    this.setLayer('vertebrae', false); this.setLayer('arteries', false); this.setLayer('thalamicNuclei', false); this.setLayer('roots', false); this.setLayer('labels', false);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this.bindPointer();
    const loop = () => { this.raf = requestAnimationFrame(loop); this.tick(); };
    loop();
  }

  // ------------------------------------------------------------------ build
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
          const s = sulc[i] / 255; // 0 gyral crown .. 1 deep sulcus
          const t = Math.min(1, Math.max(0, (s - 0.25) / 0.6));
          base[3 * i] = 0.93 - 0.36 * t; base[3 * i + 1] = 0.80 - 0.36 * t; base[3 * i + 2] = 0.74 - 0.32 * t;
          const x = m.positions[3 * i], y = m.positions[3 * i + 1], z = m.positions[3 * i + 2];
          areas[i] = areaOf(lab[i], x, y, z);
          terr[i] = territoryOf(lab[i], x, y, z);
        }
        this.cortexBase[side] = base; this.cortexArea[side] = areas; this.cortexTerr[side] = terr;
        g.setAttribute('color', new THREE.BufferAttribute(base.slice(), 3));
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.0, side: THREE.FrontSide, clippingPlanes: [this.clipPlane] });
        const mesh = new THREE.Mesh(g, mat);
        mesh.userData = { kind: 'cortex', side, name: m.name };
        mesh.renderOrder = 10;
        this.cortexMeshes.push(mesh);
        this.groups.cortex.add(mesh);
        continue;
      }
      const base = m.name.replace(/_(L|R)$/, '');
      const color = MESH_COLOR[base] ?? '#cccccc';
      const isVent = base === 'lateral_ventricle';
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05, transparent: isVent, opacity: isVent ? 0.35 : 1, depthWrite: !isVent, clippingPlanes: [this.clipPlane] });
      const mesh = new THREE.Mesh(g, mat);
      mesh.userData = { kind: 'mesh', name: m.name, side: m.side };
      this.meshByName.set(m.name, mesh);
      const grp: LayerName = isVent ? 'ventricles' : m.group === 'cerebellum' ? 'cerebellum' : m.group === 'nuclei' && base.startsWith('thal_') ? 'thalamicNuclei' : 'subcortical';
      this.groups[grp].add(mesh);
    }
  }

  private buildNeuraxis() {
    const { positions, indices } = buildNeuraxisMesh(-6, 497, 0.8);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setIndex(new THREE.BufferAttribute(indices, 1));
    g.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({ color: '#e9d2c4', roughness: 0.45, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.3, clippingPlanes: [this.clipPlane] });
    const mesh = new THREE.Mesh(g, mat);
    mesh.userData = { kind: 'neuraxis', name: 'Brainstem & spinal cord' };
    mesh.renderOrder = 20;
    this.groups.brainstem.add(mesh);
    // filum terminale
    const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(toWorld(495, 0, 0)), v3(toWorld(560, 0, -1)), v3(toWorld(640, 0, -2))]), 20, 0.45, 6), mat);
    this.groups.brainstem.add(fil);
  }

  private buildZones() {
    const sphere = new THREE.SphereGeometry(1, 18, 12);
    for (const el of this.model.elements) {
      if (el.kind !== 'zone' || !el.render || el.render.type !== 'ellipsoid') continue;
      const r = el.render;
      const isCord = el.id.startsWith('ah-') || el.id.startsWith('dh-') || el.id.startsWith('iml-') || el.id.startsWith('spn-');
      const mat = new THREE.MeshStandardMaterial({ color: el.color ?? '#ffffff', roughness: 0.4, emissive: new THREE.Color(el.color ?? '#ffffff').multiplyScalar(0.25), transparent: true, opacity: isCord ? 0.55 : 0.9, clippingPlanes: [this.clipPlane] });
      const mesh = new THREE.Mesh(sphere, mat);
      // orient along the local frame if defined
      if (r.axisS !== undefined) {
        const f = frameAt(r.axisS);
        const basis = new THREE.Matrix4().makeBasis(v3(f.x).multiplyScalar(r.radii[0]), v3(f.a).multiplyScalar(r.radii[1]), v3(f.t).multiplyScalar(r.radii[2]));
        basis.setPosition(v3(r.center));
        mesh.matrixAutoUpdate = false; mesh.matrix.copy(basis);
      } else { mesh.position.copy(v3(r.center)); mesh.scale.set(r.radii[0], r.radii[1], r.radii[2]); }
      mesh.userData = { kind: 'zone', elementId: el.id, name: el.name, info: el.info };
      this.zoneMeshes.set(el.id, mesh);
      (isCord ? this.groups.nuclei : this.groups.nuclei).add(mesh);
    }
  }

  private buildFibers() {
    for (const el of this.model.elements) {
      if (el.kind !== 'fiber' || !el.draw) continue;
      const mesh = this.fiberMesh(el);
      this.fiberMeshes.set(el.id, mesh);
      (el.system === 'root' ? this.groups.roots : this.groups.pathways).add(mesh);
    }
  }

  fiberMesh(el: Fiber, radiusOverride?: number): THREE.Mesh {
    const step = Math.max(1, Math.floor(el.pts.length / 260));
    const pts = el.pts.filter((_, i) => i % step === 0 || i === el.pts.length - 1).map(v3);
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    let len = 0; for (let i = 1; i < el.pts.length; i++) len += Math.hypot(el.pts[i][0] - el.pts[i - 1][0], el.pts[i][1] - el.pts[i - 1][1], el.pts[i][2] - el.pts[i - 1][2]);
    const radius = radiusOverride ?? (el.system === 'visual' ? 0.28 : el.system === 'root' ? 0.35 : ['cst', 'dcml', 'stt', 'tc'].includes(el.system) ? 0.32 : 0.42);
    const seg = Math.min(600, Math.max(16, Math.floor(len / 1.2)));
    const g = new THREE.TubeGeometry(curve, seg, radius, 6, false);
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    const along = new Float32Array(uv.count);
    for (let i = 0; i < uv.count; i++) along[i] = uv.getX(i);
    g.setAttribute('along', new THREE.BufferAttribute(along, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: FIBER_VERT, fragmentShader: FIBER_FRAG, transparent: true, clipping: true, clippingPlanes: [this.clipPlane],
      uniforms: { color: { value: new THREE.Color(SYSTEM_COLOR[el.system]) }, time: { value: 0 }, cut: { value: 2 }, dim: { value: 0 }, lenMM: { value: len }, flow: { value: 1 }, hi: { value: 0 } },
    });
    const mesh = new THREE.Mesh(g, mat);
    mesh.userData = { kind: 'fiber', elementId: el.id, name: el.name, system: el.system };
    mesh.renderOrder = 30;
    return mesh;
  }

  private buildVertebrae() {
    const mat = new THREE.MeshStandardMaterial({ color: '#f1e6d0', roughness: 0.8, transparent: true, opacity: 0.16, depthWrite: false });
    for (const v of VERTEBRAE) {
      if (v.id === 'Coccyx') continue;
      const mid = (v.s0 + v.s1) / 2, h = (v.s1 - v.s0) * (v.id === 'Sacrum' ? 0.95 : 0.78);
      const f = frameAt(mid);
      const { H } = cordDims(Math.min(mid, 495));
      const r = v.region === 'C' ? 8 : v.region === 'T' ? 13 : v.region === 'L' ? 18 : 22;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat);
      const c = toWorld(mid, 0, (mid < 495 ? H : 4) + 7 + r);
      body.position.copy(v3(c));
      body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(f.t));
      body.userData = { kind: 'mesh', name: `${v.id} vertebral body` };
      this.groups.vertebrae.add(body);
      const lab = this.label(`${v.id}`, 'vlabel'); lab.position.copy(v3(toWorld(mid, 0, (mid < 495 ? H : 4) + 9 + 2 * r)));
      this.groups.vertebrae.add(lab);
    }
    // cord segment ticks
    for (const sg of SEGMENTS) {
      const [a] = SEG_RANGE[sg];
      if (!/^(C1|C5|T1|T6|T12|L1|L5|S1|S5)$/.test(sg)) continue;
      const lab = this.label(sg, 'slabel'); lab.position.copy(v3(toWorld(a + 3, -cordDims(a).W - 10, 0)));
      this.groups.vertebrae.add(lab);
    }
  }

  private buildEyes() {
    for (const S of ['L', 'R'] as const) {
      const c = mir(LM.globe, S);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(12, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#f4f4f8', roughness: 0.25, transparent: true, opacity: 0.55, clearcoat: 1 }));
      globe.position.copy(v3(c));
      globe.userData = { kind: 'mesh', name: `${S === 'L' ? 'Left' : 'Right'} eye (retina → optic nerve)` };
      const iris = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshStandardMaterial({ color: '#4b7bb5', side: THREE.DoubleSide }));
      iris.position.copy(v3([c[0], c[1] + 11.8, c[2]])); iris.rotation.x = Math.PI / 2;
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: '#05070a', side: THREE.DoubleSide }));
      pupil.position.copy(v3([c[0], c[1] + 12, c[2]])); pupil.rotation.x = Math.PI / 2;
      this.groups.eyes.add(globe, iris, pupil);
    }
  }

  private buildArteries() {
    const A = (name: string, pts: V3[], r: number, color = '#e23b3b') => {
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3)), Math.max(12, pts.length * 10), r, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.35, emissive: new THREE.Color(color).multiplyScalar(0.15) }));
      m.userData = { kind: 'artery', name };
      this.groups.arteries.add(m);
    };
    for (const S of ['L', 'R'] as const) {
      const sg = S === 'R' ? 1 : -1, m = (p: V3) => mir(p, S), w = S === 'L' ? 'Left' : 'Right';
      const term = m([14, 2, -12]);
      A(`${w} internal carotid artery`, [toWorld(120, sg * 26, 40), toWorld(90, sg * 25, 36), m([24, -10, -52]), m([20, -6, -42]), m([16, -1, -31]), m([14.5, 4, -27]), m([14, 14, -26]), m([12, 9, -17]), term], 2.2);
      A(`${w} middle cerebral artery (M1→ superior/inferior divisions)`, [term, m([30, 4, -10]), m([38, 6, -5]), m([42, -2, 2])], 1.5);
      A(`${w} MCA superior division`, [m([42, -2, 2]), m([45, 6, 18]), m([46, -6, 34]), m([44, -20, 50])], 1.0);
      A(`${w} MCA inferior division`, [m([42, -2, 2]), m([52, -24, 4]), m([55, -45, 12]), m([50, -62, 22])], 1.0);
      A(`${w} anterior cerebral artery`, [term, m([5, 16, -6]), m([3, 26, 2]), m([3, 34, 16]), m([4, 22, 34]), m([5, -6, 44]), m([5, -36, 42]), m([5, -54, 34])], 1.1);
      A(`${w} lenticulostriate arteries`, [m([30, 4, -10]), m([24, 2, 2]), m([22, 0, 12])], 0.35, '#ff7070');
      A(`${w} anterior choroidal artery`, [m([13.5, 0, -14]), m([18, -10, -12]), m([22, -22, -6]), m([24, -30, 0])], 0.45, '#ff8c5a');
      A(`${w} posterior cerebral artery`, [toWorld(18, 0, 27), toWorld(17, sg * 6, 26), m([18, -20, -14]), m([26, -42, -10]), m([20, -64, -4]), m([10, -82, 2])], 1.1);
      A(`${w} vertebral artery`, [toWorld(76, sg * 8, 13), toWorld(66, sg * 6, 15), toWorld(56, sg * 3.5, 18), toWorld(49, sg * 1, 23)], 1.5);
      A(`${w} PICA`, [toWorld(62, sg * 7, 14), toWorld(60, sg * 12, 6), toWorld(60, sg * 11, -3), m([14, -55, -46]), m([22, -66, -44])], 0.7);
      A(`${w} AICA`, [toWorld(46, sg * 1, 26), toWorld(46, sg * 11, 16), m([20, -36, -46]), m([28, -50, -42])], 0.7);
      A(`${w} superior cerebellar artery`, [toWorld(20, sg * 1, 27.5), toWorld(20, sg * 13, 10), toWorld(18, sg * 11, -6), m([16, -58, -24])], 0.8);
    }
    A('Basilar artery', [toWorld(49, 0, 23.5), toWorld(40, 0, 27.5), toWorld(30, 0, 28.5), toWorld(18, 0, 27.5)], 1.8);
    const asa: V3[] = [];
    for (let s = 70; s <= 495; s += 10) asa.push(toWorld(s, 0, cordDims(s).H + 0.8));
    A('Anterior spinal artery', asa, 0.5);
    A('Artery of Adamkiewicz (great anterior radiculomedullary, often left T9–L1)', [toWorld(foramenS('T10'), -22, 8), toWorld(foramenS('T10') - 10, -10, 4), toWorld(370, -1, cordDims(370).H + 0.8)], 0.55);
  }

  private buildLabels() {
    const add = (txt: string, p: V3) => { const l = this.label(txt, 'alabel'); l.position.copy(v3(p)); this.groups.labels.add(l); };
    add('Frontal', [-45, 40, 30]); add('Parietal', [-40, -55, 55]); add('Temporal', [-62, -20, -12]); add('Occipital', [-25, -98, 10]);
    add('Midbrain', toWorld(8, -18, 10)); add('Pons', toWorld(32, -20, 18)); add('Medulla', toWorld(58, -14, 10)); add('Cerebellum', [-40, -70, -40]);
    add('Cervical cord', toWorld(120, -14, 0)); add('Thoracic cord', toWorld(290, -14, 0)); add('Conus', toWorld(482, -12, 0)); add('Cauda equina', toWorld(560, -16, 0));
    add('Thalamus', [-26, -20, 18]); add('Chiasm', [0, 6, -22]);
  }

  label(text: string, cls = 'tlabel'): CSS2DObject {
    const d = document.createElement('div'); d.className = cls; d.textContent = text;
    return new CSS2DObject(d);
  }

  // ------------------------------------------------------------------ state
  setLayer(name: LayerName, on: boolean) { this.groups[name].visible = on; }
  layerOn(name: LayerName) { return this.groups[name].visible; }

  setOpacity(name: 'cortex' | 'brainstem' | 'subcortical' | 'cerebellum', v: number) {
    const meshes: THREE.Mesh[] = [];
    this.groups[name].traverse(o => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
    for (const m of meshes) {
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.opacity = v; mat.transparent = v < 0.999; mat.depthWrite = v > 0.6; mat.needsUpdate = true;
      if (name === 'cortex') m.visible = v > 0.01;
    }
  }

  setExplode(v: number) {
    this.explode = v;
    for (const m of this.cortexMeshes) m.position.x = (m.userData.side === 'L' ? -1 : 1) * v;
  }

  setCortexMode(mode: CortexMode) { this.cortexMode = mode; this.recolorCortex(); }

  recolorCortex() {
    for (const mesh of this.cortexMeshes) {
      const side = mesh.userData.side as 'L' | 'R';
      const base = this.cortexBase[side];
      const col = mesh.geometry.getAttribute('color') as THREE.BufferAttribute;
      const arr = col.array as Float32Array;
      const areas = this.cortexArea[side], terr = this.cortexTerr[side];
      const les = this.lesionCortex[side];
      const tmp = new THREE.Color();
      const TERR: Record<string, string> = { ACA: '#3fa7ff', 'MCA-sup': '#ffb03a', 'MCA-inf': '#f06d4f', PCA: '#9b6bff', none: '#c9c3bd' };
      const LOBE = (a: string) => ['M1', 'broca', 'FEF', 'SMA', 'DLPFC', 'orbitofrontal', 'cingulateAnt'].includes(a) ? '#ff9e80' : ['S1', 'angular', 'supramarginal', 'SPL', 'precuneus'].includes(a) ? '#7fd1ff' : ['wernicke', 'A1', 'MTG', 'ITG', 'temporalPole', 'parahippocampal', 'fusiform'].includes(a) ? '#9de08c' : ['V1', 'lingual', 'occipitalLateral', 'MT'].includes(a) ? '#c9a2ff' : a === 'insula' ? '#ffd76e' : '#d6cbc4';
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
  }

  /** focus a set of systems / element ids; others dimmed. null = show all normally */
  focus(pred: ((el: Element) => boolean) | null) {
    for (const [id, mesh] of this.fiberMeshes) {
      const el = this.model.engine.byId(id)!;
      const on = !pred || pred(el);
      const u = (mesh.material as THREE.ShaderMaterial).uniforms;
      u.dim.value = on ? 0 : 1;
      mesh.visible = on || !pred ? true : true;
    }
    for (const [id, mesh] of this.zoneMeshes) {
      const el = this.model.engine.byId(id)!;
      const on = !pred || pred(el);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = on ? 0.95 : 0.08;
    }
  }

  /** show ONLY the elements matching pred (fibers + nuclei); null restores everything */
  isolate(pred: ((el: Element) => boolean) | null) {
    for (const [id, mesh] of this.fiberMeshes) {
      const el = this.model.engine.byId(id)!;
      mesh.visible = !pred || pred(el);
      (mesh.material as THREE.ShaderMaterial).uniforms.dim.value = 0;
    }
    for (const [id, mesh] of this.zoneMeshes) {
      const el = this.model.engine.byId(id)!;
      mesh.visible = !pred || pred(el);
      (mesh.material as THREE.MeshStandardMaterial).opacity = 0.9;
    }
  }

  /** "glass brain": translucent cortex & cerebellum so tracts are visible */
  glass(on: boolean) {
    this.setOpacity('cortex', on ? 0.1 : 1);
    this.setOpacity('cerebellum', on ? 0.18 : 1);
    this.setOpacity('subcortical', on ? 0.35 : 1);
    this.setOpacity('brainstem', on ? 0.22 : 0.32);
  }

  markerGroup = new THREE.Group();
  /** numbered station markers */
  setMarkers(ms: { pos: V3; text: string; active?: boolean }[]) {
    if (!this.markerGroup.parent) this.scene.add(this.markerGroup);
    this.markerGroup.clear();
    for (const m of ms) {
      const d = document.createElement('div');
      d.className = 'marker' + (m.active ? ' on' : '');
      d.textContent = m.text;
      const o = new CSS2DObject(d); o.position.copy(v3(m.pos));
      this.markerGroup.add(o);
    }
  }

  /** systems filter: hide pathways whose system is not listed (null = all) */
  setVisibleSystems(sys: Set<SystemId> | null) {
    for (const [, mesh] of this.fiberMeshes) mesh.visible = !sys || sys.has(mesh.userData.system);
  }

  setFlow(on: boolean) { this.flow = on ? 1 : 0; for (const [, m] of this.fiberMeshes) (m.material as THREE.ShaderMaterial).uniforms.flow.value = this.flow; }

  setClip(axis: 'x' | 'y' | 'z' | null, value = 0, flip = false) {
    if (!axis) { this.clipPlane.set(new THREE.Vector3(0, -1, 0), 10000); this.clipEnabled = false; return; }
    const n = new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0).multiplyScalar(flip ? 1 : -1);
    this.clipPlane.set(n, flip ? -value : value);
    this.clipEnabled = true;
  }

  // ------------------------------------------------------------------ lesions
  showLesion(lesion: Lesion | null, res: EvalResult | null) {
    this.lesionGroup.clear();
    for (const [, m] of this.fiberMeshes) (m.material as THREE.ShaderMaterial).uniforms.cut.value = 2;
    this.cutMap.clear();
    for (const m of this.hiGroup.children) ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.cut.value = 2;
    for (const [id, m] of this.zoneMeshes) { const el = this.model.engine.byId(id) as Zone; (m.material as THREE.MeshStandardMaterial).color.set(el.color ?? '#fff'); (m.material as THREE.MeshStandardMaterial).emissive.set(new THREE.Color(el.color ?? '#fff').multiplyScalar(0.25)); }
    for (const [, m] of this.meshByName) { const base = MESH_COLOR[m.userData.name.replace(/_(L|R)$/, '')] ?? '#cccccc'; const mat = m.material as THREE.MeshStandardMaterial; mat.color.set(base); mat.emissive.set('#000000'); }
    this.lesionCortex = { L: null, R: null };
    if (!lesion || !res) { this.recolorCortex(); return; }
    // interrupted fibers
    for (const h of res.hits) {
      if (h.el.kind === 'fiber') {
        const m = this.fiberMeshes.get(h.el.id);
        const cf = arcFraction(h.el.pts, h.atIdx ?? 0);
        this.cutMap.set(h.el.id, cf);
        if (m) (m.material as THREE.ShaderMaterial).uniforms.cut.value = cf;
        for (const hm of this.hiGroup.children) if (hm.userData.elementId === h.el.id) ((hm as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.cut.value = cf;
      } else {
        const zm = this.zoneMeshes.get(h.el.id);
        if (zm) { (zm.material as THREE.MeshStandardMaterial).color.set('#ff2a3a'); (zm.material as THREE.MeshStandardMaterial).emissive.set('#a0000c'); }
        if (h.el.render?.type === 'mesh') { const mm = this.meshByName.get(h.el.render.mesh); if (mm) { const mat = mm.material as THREE.MeshStandardMaterial; mat.color.set('#ff3344'); mat.emissive.set('#5a0008'); } }
      }
    }
    // lesion geometry
    for (const part of lesion.parts) {
      if (part.shape === 'sphere') {
        const s = new THREE.Mesh(new THREE.SphereGeometry(part.radius!, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#ff2d3d', emissive: '#7a0010', transparent: true, opacity: 0.42, roughness: 0.3, depthWrite: false }));
        s.position.copy(v3(part.center!)); s.renderOrder = 50;
        const wire = new THREE.Mesh(new THREE.SphereGeometry(part.radius! * 1.01, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff8a95', wireframe: true, transparent: true, opacity: 0.25 }));
        wire.position.copy(s.position);
        this.lesionGroup.add(s, wire);
      }
    }
    // cortex vertices inside the lesion
    const hasCortexPart = lesion.parts.some(p => p.shape === 'territory' || p.shape === 'sphere' || p.shape === 'world');
    if (hasCortexPart) {
      for (const S of ['L', 'R'] as const) {
        const h = this.model.cortex[S];
        const mask = new Uint8Array(h.n);
        let any = false;
        const terrParts = lesion.parts.filter(p => p.shape === 'territory');
        for (let i = 0; i < h.n; i++) {
          const p: V3 = [h.pos[3 * i], h.pos[3 * i + 1], h.pos[3 * i + 2]];
          let hit = false;
          for (const part of lesion.parts) {
            if (part.shape === 'sphere') { const c = part.center!; if ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2 <= part.radius! ** 2) hit = true; }
            else if (part.shape === 'world' && !part.cerebellumOnly) { if (part.test!(p)) hit = true; }
          }
          if (!hit) for (const tp of terrParts) if ((!tp.side || tp.side === S) && tp.territories!.includes(this.cortexTerr[S][i] as never)) hit = true;
          if (hit) { mask[i] = 1; any = true; }
        }
        this.lesionCortex[S] = any ? mask : null;
      }
    }
    this.recolorCortex();
    // volumetric lesion inside brainstem / cord / deep structures: point cloud
    const locals = lesion.parts.filter(p => p.shape === 'local' || p.shape === 'territory' || (p.shape === 'world'));
    if (locals.length) {
      const pts: number[] = [];
      for (const part of locals) {
        if (part.shape === 'local') {
          const s0 = Math.max(part.s0 ?? -6, -6), s1 = Math.min(part.s1 ?? 650, 650);
          const ds = s1 - s0 > 60 ? 2 : 0.7, dxy = s0 > CORD_TOP ? 0.6 : 0.7;
          for (let s = s0; s <= s1; s += ds) for (let x = -18; x <= 18; x += dxy) for (let y = -10; y <= 30; y += dxy) {
            const w = toWorld(s, x, y);
            if (this.model.engine.testPoint(w, { parts: [part] })) pts.push(...w);
          }
        } else if (part.shape === 'territory') {
          // deep (perforator) territories: sample the basal ganglia / thalamus / capsule box
          const deep = part.territories!.filter(t => ['LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'].includes(t));
          if (!deep.length) continue;
          for (let x = -34; x <= 34; x += 1.6) for (let y = -40; y <= 26; y += 1.6) for (let z = -16; z <= 30; z += 1.6) {
            if (this.model.engine.testPoint([x, y, z], { parts: [{ ...part, territories: deep }] })) pts.push(x, y, z);
          }
        } else if (part.shape === 'world' && part.cerebellumOnly) {
          for (let x = -60; x <= 60; x += 2.2) for (let y = -95; y <= -25; y += 2.2) for (let z = -62; z <= 6; z += 2.2) {
            if (this.model.engine.testPoint([x, y, z], { parts: [part] })) pts.push(x, y, z);
          }
        }
      }
      if (pts.length) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const cloud = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ff3646', size: 1.3, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false }));
        cloud.renderOrder = 60;
        this.lesionGroup.add(cloud);
      }
    }
  }

  /** emphasize elements (e.g. structures responsible for a finding) */
  highlight(ids: string[]) {
    for (const [, m] of this.fiberMeshes) (m.material as THREE.ShaderMaterial).uniforms.hi.value = 0;
    this.hiGroup.clear();
    for (const id of ids) {
      const m = this.fiberMeshes.get(id);
      if (m) (m.material as THREE.ShaderMaterial).uniforms.hi.value = 1;
      const el = this.model.engine.byId(id);
      if (el && el.kind === 'fiber' && !m) {
        const tmp = this.fiberMesh(el, 0.5);
        (tmp.material as THREE.ShaderMaterial).uniforms.hi.value = 0.4;
        (tmp.material as THREE.ShaderMaterial).uniforms.cut.value = this.cutMap.get(id) ?? 2;
        this.hiGroup.add(tmp);
      }
    }
  }

  // ------------------------------------------------------------------ camera
  flyTo(target: V3, dir: V3 = [-1, -0.35, 0.35], dist = 260) {
    const t = v3(target);
    const d = v3(dir).normalize().multiplyScalar(dist);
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

  // ------------------------------------------------------------------ interaction
  private bindPointer() {
    const el = this.renderer.domElement;
    let downAt: [number, number] | null = null;
    el.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    el.addEventListener('pointermove', e => { if (this.hoverCb && !downAt) this.hoverCb(this.pick(e), e); });
    el.addEventListener('pointerup', e => {
      if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 5 && this.pickCb) this.pickCb(this.pick(e), e);
      downAt = null;
    });
    el.addEventListener('pointerleave', e => this.hoverCb?.(null, e));
  }

  pick(e: { clientX: number; clientY: number }): PickInfo | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    this.raycaster.params.Points = { threshold: 1 };
    const objs: THREE.Object3D[] = [];
    for (const n of ['cortex', 'subcortical', 'thalamicNuclei', 'cerebellum', 'nuclei', 'pathways', 'brainstem', 'arteries', 'eyes', 'roots', 'vertebrae'] as LayerName[]) if (this.groups[n].visible) this.groups[n].traverse(o => { if ((o as THREE.Mesh).isMesh && o.visible) objs.push(o); });
    const hits = this.raycaster.intersectObjects(objs, false).filter(h => {
      if (!this.clipEnabled) return true;
      return this.clipPlane.distanceToPoint(h.point) > -0.01;
    });
    for (const h of hits) {
      const ud = h.object.userData;
      const mat = (h.object as THREE.Mesh).material as THREE.Material & { opacity?: number; uniforms?: { dim: { value: number } } };
      if (ud.kind === 'cortex' && (mat.opacity ?? 1) < 0.15) continue;
      if (ud.kind === 'fiber' && mat.uniforms?.dim.value === 1) continue;
      const p: V3 = [h.point.x, h.point.y, h.point.z];
      if (ud.kind === 'cortex') {
        const side = ud.side as 'L' | 'R';
        const face = h.face!;
        const vi = face.a;
        const area = this.cortexArea[side][vi] as keyof typeof AREA_INFO;
        const lab = this.model.labels[this.model.cortex[side].label[vi]] ?? '';
        return { kind: 'cortex', name: `${AREA_INFO[area]?.name ?? 'Cortex'} — ${side === 'L' ? 'left' : 'right'}`, detail: `${AREA_INFO[area]?.fn ?? ''}  [Destrieux: ${lab}; territory: ${this.cortexTerr[side][vi]}]`, point: p, side };
      }
      if (ud.kind === 'zone') return { kind: 'zone', name: ud.name, detail: ud.info, point: p, elementId: ud.elementId };
      if (ud.kind === 'fiber') return { kind: 'fiber', name: ud.name, point: p, elementId: ud.elementId, detail: this.stationNear(ud.elementId, p) };
      if (ud.kind === 'mesh') {
        const zone = this.model.elements.find(e => e.kind === 'zone' && e.render?.type === 'mesh' && e.render.mesh === ud.name) as Zone | undefined;
        return { kind: 'mesh', name: zone?.name ?? prettyMesh(ud.name), detail: zone?.info, point: p, elementId: zone?.id, side: ud.side };
      }
      if (ud.kind === 'neuraxis') return { kind: 'neuraxis', name: 'Brainstem / spinal cord surface', point: p };
      if (ud.kind === 'artery') return { kind: 'artery', name: ud.name, point: p };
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
    return name ? `at: ${name}` : undefined;
  }

  // ------------------------------------------------------------------ loop
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%'; this.renderer.domElement.style.height = '100%';
    this.labelRenderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  private tick() {
    const t = this.clock.getElapsedTime();
    for (const [, m] of this.fiberMeshes) (m.material as THREE.ShaderMaterial).uniforms.time.value = t;
    for (const m of this.hiGroup.children) ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.time.value = t;
    if (this.tween) {
      this.tween.t = Math.min(1, this.tween.t + 0.035);
      const k = 1 - Math.pow(1 - this.tween.t, 3);
      this.camera.position.lerpVectors(this.tween.from, this.tween.to, k);
      this.controls.target.lerpVectors(this.tween.tFrom, this.tween.tTo, k);
      if (this.tween.t >= 1) this.tween = null;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.renderer.dispose(); this.container.innerHTML = ''; }
}

/** arc-length fraction of sample index i along a polyline (tubes are arc-length parameterized) */
export function arcFraction(pts: V3[], i: number): number {
  let tot = 0, at = 0;
  for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]); tot += d; if (k <= i) at += d; }
  return tot ? at / tot : 0;
}

export function prettyMesh(n: string): string {
  const side = n.endsWith('_L') ? ' — left' : n.endsWith('_R') ? ' — right' : '';
  const base = n.replace(/_(L|R)$/, '').replace(/^thal_/, 'Thalamus: ').replace(/_/g, ' ');
  return base.charAt(0).toUpperCase() + base.slice(1) + side;
}
export { DL };
