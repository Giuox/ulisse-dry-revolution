// La seminiera Ulisse in 3D: 84 alveoli (7 × 12), ognuno con il suo pane di terra, le radici e il ciuffo.
// Nessun modello da scaricare: è costruita qui, così pesa pochi kB e si può animare pezzo per pezzo.
// Uso: const s = seminiera(canvas, { sfondo: null }); s.imposta({ giro, inclina, solleva, crescita, zoom });
import * as THREE from './three.module.min.js';

const COLONNE = 7, RIGHE = 12, PASSO = 0.1, ALTEZZA = 0.09;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const liscio = (t) => t * t * (3 - 2 * t);

// generatore ripetibile: la stessa seminiera a ogni visita
function semi(n) { return () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646; }

export function seminiera(canvas, opzioni = {}) {
  const o = { ombra: true, trascina: true, colori: ['#3f8f2a', '#5aa63a', '#2f7420', '#6cb44a'], ...opzioni };
  const caso = semi(84);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.esposizione ?? 1.05;
  renderer.shadowMap.enabled = o.ombra;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scena = new THREE.Scene();
  if (o.sfondo) scena.background = new THREE.Color(o.sfondo);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);

  scena.add(new THREE.HemisphereLight(o.cielo ?? '#f4f1e6', o.terra ?? '#3b3226', 1.1));
  const sole = new THREE.DirectionalLight('#fff6e2', o.luce ?? 2.6);
  sole.position.set(1.6, 2.6, 1.2);
  sole.castShadow = o.ombra;
  sole.shadow.mapSize.set(2048, 2048);
  Object.assign(sole.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 });
  sole.shadow.bias = -0.0004;
  sole.shadow.radius = 4;
  scena.add(sole);
  const controluce = new THREE.DirectionalLight(o.controluce ?? '#d8f0b8', 1.2);
  controluce.position.set(-1.8, 1.2, -2);
  scena.add(controluce);

  const tutto = new THREE.Group();
  scena.add(tutto);

  // ---------- vassoio: fondo e pareti degli alveoli, plastica nera opaca ----------
  const plastica = new THREE.MeshStandardMaterial({ color: '#16181a', roughness: 0.55, metalness: 0.05 });
  const larg = COLONNE * PASSO, prof = RIGHE * PASSO;
  const fondo = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.02, 0.008, prof + 0.02), plastica);
  fondo.position.y = 0.004;
  fondo.receiveShadow = fondo.castShadow = true;
  tutto.add(fondo);
  const pareteX = new THREE.BoxGeometry(0.006, ALTEZZA, prof + 0.02);
  const pareteZ = new THREE.BoxGeometry(larg + 0.02, ALTEZZA, 0.006);
  const pareti = new THREE.InstancedMesh(pareteX, plastica, COLONNE + 1);
  const pareti2 = new THREE.InstancedMesh(pareteZ, plastica, RIGHE + 1);
  const m = new THREE.Matrix4();
  for (let i = 0; i <= COLONNE; i++) pareti.setMatrixAt(i, m.makeTranslation(-larg / 2 + i * PASSO, ALTEZZA / 2, 0));
  for (let j = 0; j <= RIGHE; j++) pareti2.setMatrixAt(j, m.makeTranslation(0, ALTEZZA / 2, -prof / 2 + j * PASSO));
  for (const p of [pareti, pareti2]) { p.castShadow = p.receiveShadow = true; tutto.add(p); }
  // bordo rialzato: quattro listelli attorno agli alveoli
  for (const [w, d, x, z] of [[larg + 0.05, 0.025, 0, prof / 2 + 0.0125], [larg + 0.05, 0.025, 0, -prof / 2 - 0.0125], [0.025, prof, larg / 2 + 0.0125, 0], [0.025, prof, -larg / 2 - 0.0125, 0]]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), plastica);
    l.position.set(x, ALTEZZA, z);
    l.castShadow = l.receiveShadow = true;
    tutto.add(l);
  }

  // ---------- piantine: pane di terra, radici, ciuffo ----------
  const N = COLONNE * RIGHE;
  const centri = [];
  for (let j = 0; j < RIGHE; j++) for (let i = 0; i < COLONNE; i++) {
    centri.push({ x: -larg / 2 + PASSO / 2 + i * PASSO, z: -prof / 2 + PASSO / 2 + j * PASSO, i, j, r: caso() });
  }

  const terraMat = new THREE.MeshStandardMaterial({ color: '#6b4a30', roughness: 1 });
  const paneGeo = new THREE.CylinderGeometry(0.046, 0.032, ALTEZZA - 0.006, 4, 3);
  paneGeo.rotateY(Math.PI / 4);
  // superficie irregolare, come terra pressata
  const pos = paneGeo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const y = pos.getY(k);
    const s = 1 + (Math.sin(k * 12.9898) * 43758.5453 % 1) * 0.06;
    pos.setX(k, pos.getX(k) * s); pos.setZ(k, pos.getZ(k) * s);
    if (y > 0.03) pos.setY(k, y + (Math.sin(k * 78.233) * 0.004));
  }
  paneGeo.computeVertexNormals();
  paneGeo.translate(0, (ALTEZZA - 0.006) / 2 + 0.008, 0);
  const pani = new THREE.InstancedMesh(paneGeo, terraMat, N);
  pani.castShadow = pani.receiveShadow = true;
  tutto.add(pani);

  // radici: fili chiari sotto e attorno al pane, si vedono quando la piantina esce dall'alveolo
  const radiciPos = [];
  for (let k = 0; k < 18; k++) {
    let x = (caso() - 0.5) * 0.05, z = (caso() - 0.5) * 0.05, y = 0.012;
    for (let s = 0; s < 5; s++) {
      const nx = x + (caso() - 0.5) * 0.025, nz = z + (caso() - 0.5) * 0.025, ny = y - 0.012 - caso() * 0.014;
      radiciPos.push(x, y, z, nx, ny, nz);
      x = nx; y = ny; z = nz;
    }
  }
  const radiciGeo = new THREE.BufferGeometry();
  radiciGeo.setAttribute('position', new THREE.Float32BufferAttribute(radiciPos, 3));
  const radiciMat = new THREE.LineBasicMaterial({ color: '#d9c7a4', transparent: true, opacity: 0 });
  const radici = [];
  const gruppoRadici = new THREE.Group();
  tutto.add(gruppoRadici);
  for (const c of centri) {
    const l = new THREE.LineSegments(radiciGeo, radiciMat);
    l.rotation.y = c.r * Math.PI * 2;
    l.position.set(c.x, 0.008, c.z);
    gruppoRadici.add(l);
    radici.push(l);
  }

  // fili d'erba: una lama sottile, piegata dal vento nello shader
  const FILI = 16;
  const lamaGeo = new THREE.PlaneGeometry(0.008, 1, 1, 6);
  lamaGeo.translate(0, 0.5, 0);
  const lp = lamaGeo.attributes.position;
  for (let k = 0; k < lp.count; k++) { const y = lp.getY(k); lp.setX(k, lp.getX(k) * (1 - y * 0.92)); lp.setZ(k, y * y * 0.18); }
  lamaGeo.computeVertexNormals();
  const erbaMat = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide });
  const tempo = { value: 0 };
  erbaMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempo;
    sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      float fase = instanceMatrix[3].x * 9.0 + instanceMatrix[3].z * 7.0;
      float h = position.y * position.y;
      transformed.x += sin(uTempo * 1.6 + fase) * 0.06 * h;
      transformed.z += cos(uTempo * 1.1 + fase) * 0.04 * h;`);
  };
  const erba = new THREE.InstancedMesh(lamaGeo, erbaMat, N * FILI);
  erba.castShadow = true;
  const fili = [];
  const col = new THREE.Color();
  for (let c = 0; c < N; c++) for (let f = 0; f < FILI; f++) {
    const a = caso() * Math.PI * 2, d = Math.sqrt(caso()) * 0.022;
    fili.push({ c, dx: Math.cos(a) * d, dz: Math.sin(a) * d, ry: caso() * Math.PI * 2, piega: 0.1 + caso() * 0.35, h: 0.6 + caso() * 0.5 });
    col.set(o.colori[(caso() * o.colori.length) | 0]).offsetHSL(0, 0, (caso() - 0.5) * 0.08);
    erba.setColorAt(c * FILI + f, col);
  }
  tutto.add(erba);

  // ---------- pavimento che riceve l'ombra ----------
  if (o.ombra) {
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: o.opacitaOmbra ?? 0.22 }));
    pav.rotation.x = -Math.PI / 2;
    pav.receiveShadow = true;
    tutto.add(pav);
  }

  // ---------- stato e disegno ----------
  const stato = { giro: -0.5, inclina: 0.55, solleva: 0, crescita: 0.6, zoom: 1, alto: 0, x: 0 };
  let trascinato = 0, velocita = 0;
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3();

  function piantine() {
    const alzo = stato.solleva;
    for (let k = 0; k < N; k++) {
      const c = centri[k];
      // le piantine escono a onda, riga dopo riga
      const t = liscio(lim(alzo * 1.6 - (c.j / RIGHE) * 0.6));
      const y = t * (0.16 + c.r * 0.04);
      m.compose(v.set(c.x, y, c.z), q.identity(), sc.set(1, 1, 1));
      pani.setMatrixAt(k, m);
      radici[k].position.y = 0.008 + y;
      radici[k].visible = t > 0.02;
    }
    radiciMat.opacity = lim(alzo * 2);
    const altezza = 0.06 + liscio(stato.crescita) * 0.26;
    for (let n = 0; n < fili.length; n++) {
      const f = fili[n], c = centri[f.c];
      const t = liscio(lim(alzo * 1.6 - (c.j / RIGHE) * 0.6));
      const y = 0.1 + t * (0.16 + c.r * 0.04);
      e.set(0, f.ry, 0);
      q.setFromEuler(e);
      const piega = new THREE.Quaternion().setFromAxisAngle(v.set(1, 0, 0), f.piega * 0.6);
      q.multiply(piega);
      m.compose(v.set(c.x + f.dx, y - 0.012, c.z + f.dz), q, sc.set(1, altezza * f.h, 1));
      erba.setMatrixAt(n, m);
    }
    pani.instanceMatrix.needsUpdate = true;
    erba.instanceMatrix.needsUpdate = true;
  }

  function misura() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(misura).observe(canvas);

  let ultimoStato = '';
  function disegna(ora) {
    tempo.value = ora / 1000;
    velocita *= 0.92;
    trascinato += velocita;
    tutto.rotation.y = stato.giro + trascinato;
    tutto.position.set(stato.x, stato.alto, 0);
    const d = 2.6 / stato.zoom;
    camera.position.set(0, Math.sin(stato.inclina) * d, Math.cos(stato.inclina) * d);
    camera.lookAt(0, 0.08 + stato.alto * 0.2, 0);
    const chiave = stato.solleva.toFixed(3) + stato.crescita.toFixed(3);
    if (chiave !== ultimoStato) { piantine(); ultimoStato = chiave; }
    renderer.render(scena, camera);
  }

  let visibile = true, giro = 0;
  const ciclo = (t) => { disegna(t); giro = visibile ? requestAnimationFrame(ciclo) : 0; };
  new IntersectionObserver(([v]) => {
    visibile = v.isIntersecting;
    if (visibile && !giro) giro = requestAnimationFrame(ciclo);
  }).observe(canvas);

  if (o.trascina) {
    let x0 = null;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; canvas.setPointerCapture(ev.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', (ev) => { if (x0 === null) return; velocita = (ev.clientX - x0) * 0.004; x0 = ev.clientX; });
    const fine = () => { x0 = null; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', fine);
    canvas.addEventListener('pointercancel', fine);
    canvas.style.cursor = 'grab';
  }

  misura();
  piantine();
  giro = requestAnimationFrame(ciclo);
  return { imposta: (s) => Object.assign(stato, s), stato };
}
