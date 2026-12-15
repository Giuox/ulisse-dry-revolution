import { calcolaOmografia, applicaOmografia } from './omografia.js';

const LATO_MAX = 1400;   // lato lungo della foto elaborata
const RIPETIZIONI = 3;   // quante volte la texture si ripete lungo ogni lato della zona

/** Texture di prato disegnata in codice (fili sottili, verde intenso), ripetibile. */
function creaTexture(px = 384) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d');
  g.fillStyle = '#2f6b22';
  g.fillRect(0, 0, px, px);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const verdi = ['#3f8f2c', '#4caf2e', '#2d7a22', '#5cbf3a', '#367f27', '#6acb45'];
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * px, y = rnd() * px, len = 8 + rnd() * 16, ang = -Math.PI / 2 + (rnd() - 0.5) * 0.9;
    g.strokeStyle = verdi[Math.floor(rnd() * verdi.length)];
    g.lineWidth = 0.8 + rnd() * 1.1;
    for (const ox of [-px, 0, px]) for (const oy of [-px, 0, px]) { // ripetibile ai bordi
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.lineTo(x + ox + Math.cos(ang) * len, y + oy + Math.sin(ang) * len);
      g.stroke();
    }
  }
  return g.getImageData(0, 0, px, px);
}

/** Monta il simulatore su [data-simulatore]. */
export function montaSimulatore(root) {
  const input = root.querySelector('[data-foto-input]');
  const stage = root.querySelector('[data-stage]');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const msg = root.querySelector('[data-sim-msg]');
  const btnSalva = root.querySelector('[data-salva]');
  const btnCondividi = root.querySelector('[data-condividi]');
  const passi = root.querySelectorAll('[data-passo]');
  const tex = creaTexture();
  let foto = null;   // ImageData originale
  let quad = [];     // 4 punti in coordinate canvas: basso-sx, basso-dx, alto-dx, alto-sx
  let maniglie = [];
  let attesa = false;

  const passo = (n) => passi.forEach((p) => p.classList.toggle('is-attivo', Number(p.dataset.passo) <= n));

  function render() {
    attesa = false;
    if (!foto) return;
    const out = new ImageData(new Uint8ClampedArray(foto.data), foto.width, foto.height);
    let hInv;
    try {
      hInv = calcolaOmografia(quad, [[0, 1], [1, 1], [1, 0], [0, 0]]);
      msg.textContent = '';
    } catch {
      msg.textContent = 'Sposta gli angoli: la zona non è valida.';
      ctx.putImageData(out, 0, 0);
      return;
    }
    const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(foto.width - 1, Math.ceil(Math.max(...xs)));
    const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(foto.height - 1, Math.ceil(Math.max(...ys)));
    const d = out.data, t = tex.data, tw = tex.width;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const [u, v] = applicaOmografia(hInv, [x, y]);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const tx = Math.floor(((u * RIPETIZIONI) % 1) * tw), ty = Math.floor(((v * RIPETIZIONI) % 1) * tw);
        const ti = (ty * tw + tx) * 4, i = (y * foto.width + x) * 4;
        const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const k = 0.6 + 0.8 * lum;
        d[i] = Math.min(255, t[ti] * k); d[i + 1] = Math.min(255, t[ti + 1] * k); d[i + 2] = Math.min(255, t[ti + 2] * k);
      }
    }
    ctx.putImageData(out, 0, 0);
  }
  const richiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(render); } };

  function posizionaManiglie() {
    const r = canvas.getBoundingClientRect(), sx = r.width / canvas.width, sy = r.height / canvas.height;
    maniglie.forEach((m, i) => { m.style.left = `${quad[i][0] * sx}px`; m.style.top = `${quad[i][1] * sy}px`; });
  }

  function creaManiglie() {
    maniglie.forEach((m) => m.remove());
    const nomi = ['in basso a sinistra', 'in basso a destra', 'in alto a destra', 'in alto a sinistra'];
    maniglie = quad.map((_, i) => {
      const m = document.createElement('button');
      m.type = 'button'; m.className = 'maniglia';
      m.setAttribute('aria-label', `Angolo ${nomi[i]}: trascina o usa le frecce`);
      let drag = false;
      m.addEventListener('pointerdown', (e) => { drag = true; m.setPointerCapture(e.pointerId); });
      m.addEventListener('pointerup', () => { drag = false; });
      m.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const r = canvas.getBoundingClientRect();
        quad[i] = [
          Math.max(0, Math.min(canvas.width, ((e.clientX - r.left) / r.width) * canvas.width)),
          Math.max(0, Math.min(canvas.height, ((e.clientY - r.top) / r.height) * canvas.height))
        ];
        posizionaManiglie(); richiedi();
      });
      m.addEventListener('keydown', (e) => {
        const passoPx = e.shiftKey ? 40 : 10;
        const mv = { ArrowLeft: [-passoPx, 0], ArrowRight: [passoPx, 0], ArrowUp: [0, -passoPx], ArrowDown: [0, passoPx] }[e.key];
        if (!mv) return;
        e.preventDefault();
        quad[i] = [quad[i][0] + mv[0], quad[i][1] + mv[1]];
        posizionaManiglie(); richiedi();
      });
      stage.appendChild(m);
      return m;
    });
    posizionaManiglie();
  }

  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, LATO_MAX / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * k); canvas.height = Math.round(img.height * k);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      foto = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const W = canvas.width, H = canvas.height;
      quad = [[W * 0.12, H * 0.92], [W * 0.88, H * 0.92], [W * 0.7, H * 0.58], [W * 0.3, H * 0.58]];
      root.classList.add('ha-foto');
      creaManiglie(); render(); passo(3);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => { msg.textContent = 'Non riesco ad aprire questa immagine. Prova con una foto JPG o PNG.'; };
    img.src = URL.createObjectURL(file);
    passo(2);
  });

  window.addEventListener('resize', () => foto && posizionaManiglie());

  btnSalva.addEventListener('click', () => {
    canvas.toBlob((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'mio-prato-ulisse.jpg';
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/jpeg', 0.9);
  });

  btnCondividi.hidden = true;
  if (navigator.canShare) {
    const prova = new File([new Blob()], 'p.jpg', { type: 'image/jpeg' });
    if (navigator.canShare({ files: [prova] })) btnCondividi.hidden = false;
  }
  btnCondividi.addEventListener('click', () => {
    canvas.toBlob(async (b) => {
      const file = new File([b], 'mio-prato-ulisse.jpg', { type: 'image/jpeg' });
      try { await navigator.share({ files: [file], title: 'Il mio prato Ulisse' }); } catch { /* annullato */ }
    }, 'image/jpeg', 0.9);
  });
}
