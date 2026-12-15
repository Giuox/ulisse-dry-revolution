// Genera il modello AR provvisorio: tappeto di prato Ulisse 2×2 m (metri, Y in alto, origine al centro).
import { Document, NodeIO } from '@gltf-transform/core';
import { statSync } from 'node:fs';

const LATO = 2, FILI = 12500, OUT = 'prototipo/assets/3d/prato-ulisse.glb';
let seed = 84;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)); // sRGB → lineare
const BASE = hex('#1f5c1a'), PUNTA = hex('#4caf2e'), TERRA = hex('#2e4a1f');

const pos = [], nor = [], col = [];
const tri = (a, b, c, ca, cb, cc) => {
  const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
  let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
  if (n[1] < 0) n = n.map((v) => -v); // normali verso l'alto: luce più uniforme sui fili
  for (const [p, c2] of [[a, ca], [b, cb], [c, cc]]) { pos.push(...p); nor.push(...n); col.push(...c2); }
};

// Terra
const h = LATO / 2;
tri([-h, 0, -h], [h, 0, h], [h, 0, -h], TERRA, TERRA, TERRA);
tri([-h, 0, -h], [-h, 0, h], [h, 0, h], TERRA, TERRA, TERRA);

// Fili: triangoli affusolati, alti 4–7 cm, base 2–3 mm, inclinazione e rotazione casuali
for (let i = 0; i < FILI; i++) {
  const x = (rnd() - 0.5) * LATO * 0.98, z = (rnd() - 0.5) * LATO * 0.98;
  const alt = 0.05 + rnd() * 0.04, larg = 0.007 + rnd() * 0.004;
  const rot = rnd() * Math.PI * 2, incl = (rnd() - 0.5) * 0.9;
  const dx = Math.cos(rot) * larg / 2, dz = Math.sin(rot) * larg / 2;
  const tx = x + Math.sin(rot + Math.PI / 2) * incl * alt, tz = z + Math.cos(rot + Math.PI / 2) * incl * alt;
  const varia = 0.85 + rnd() * 0.3;
  const punta = PUNTA.map((v) => Math.min(1, v * varia));
  tri([x - dx, 0.001, z - dz], [x + dx, 0.001, z + dz], [tx, alt, tz], BASE, BASE, punta);
}

const doc = new Document();
const buf = doc.createBuffer();
const acc = (arr, type) => doc.createAccessor().setArray(new Float32Array(arr)).setType(type).setBuffer(buf);
const mat = doc.createMaterial('prato').setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.8).setMetallicFactor(0).setDoubleSided(true);
const prim = doc.createPrimitive().setAttribute('POSITION', acc(pos, 'VEC3')).setAttribute('NORMAL', acc(nor, 'VEC3')).setAttribute('COLOR_0', acc(col, 'VEC3')).setMaterial(mat);
const mesh = doc.createMesh('prato-ulisse').addPrimitive(prim);
const node = doc.createNode('prato-ulisse').setMesh(mesh);
doc.createScene('scena').addChild(node);
await new NodeIO().write(OUT, doc);
console.log(`${OUT}: ${(statSync(OUT).size / 1024 / 1024).toFixed(2)} MB, ${FILI} fili`);
