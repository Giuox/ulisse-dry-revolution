// Vivai Torre Rosada · tema Hello Vivaio
// 1) menu del telefono; 2) entrate delle sezioni; 3) vantaggi: la foto cambia con la voce letta;
// 4) scheda prodotto: i metri quadri come bottoni al posto della tendina.
(() => {
  // ---------- Menu ----------
  const testa = document.querySelector('[data-vtr-testa]');
  const btn = document.querySelector('[data-vtr-menu-btn]');
  if (testa && btn) {
    btn.addEventListener('click', () => {
      const aperto = testa.classList.toggle('is-aperta');
      btn.setAttribute('aria-expanded', String(aperto));
      btn.setAttribute('aria-label', aperto ? 'Chiudi il menu' : 'Apri il menu');
    });
  }

  // ---------- Header trasparente sopra l'apertura: si riempie scorrendo ----------
  if (testa && testa.classList.contains('vtr-testa--sopra')) {
    const piena = () => testa.classList.toggle('is-piena', window.scrollY > 40);
    piena();
    window.addEventListener('scroll', piena, { passive: true });
  }

  // ---------- Entrate ----------
  const entra = document.querySelectorAll('.vtr-entra');
  if ('IntersectionObserver' in window) {
    entra.forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty('--i', i)));
    const oss = new IntersectionObserver((voci) => voci.forEach((v) => {
      if (v.isIntersecting) { v.target.classList.add('is-dentro'); oss.unobserve(v.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    entra.forEach((el) => oss.observe(el));
  } else {
    entra.forEach((el) => el.classList.add('is-dentro'));
  }

  // ---------- Vantaggi: voce letta = foto mostrata ----------
  document.querySelectorAll('.vtr-vant').forEach((sez) => {
    const voci = [...sez.querySelectorAll('.vtr-vant-voce')];
    const foto = [...sez.querySelectorAll('.vtr-vant-foto > .elementor-widget-image')];
    if (!voci.length) return;
    const attiva = (n) => {
      voci.forEach((v, i) => v.classList.toggle('is-attiva', i === n));
      foto.forEach((f, i) => f.classList.toggle('is-attiva', i === n));
    };
    attiva(0);
    if (!('IntersectionObserver' in window)) return;
    const oss = new IntersectionObserver((e) => e.forEach((v) => {
      if (v.isIntersecting) attiva(voci.indexOf(v.target));
    }), { rootMargin: '-45% 0px -45% 0px' });
    voci.forEach((v) => oss.observe(v));
  });

  // ---------- Metri quadri come bottoni ----------
  document.querySelectorAll('form.variations_form select').forEach((sel) => {
    const riga = document.createElement('div');
    riga.className = 'vtr-scelte';
    riga.setAttribute('role', 'group');
    const etichetta = sel.closest('tr')?.querySelector('label')?.textContent.trim();
    if (etichetta) riga.setAttribute('aria-label', etichetta);
    const bottoni = [];
    [...sel.options].forEach((o) => {
      if (!o.value) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vtr-scelta';
      b.textContent = o.textContent;
      b.dataset.valore = o.value;
      b.addEventListener('click', () => {
        sel.value = o.value;
        if (window.jQuery) window.jQuery(sel).trigger('change');
        else sel.dispatchEvent(new Event('change', { bubbles: true }));
        segna();
      });
      bottoni.push(b);
      riga.appendChild(b);
    });
    const segna = () => bottoni.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.valore === sel.value)));
    sel.addEventListener('change', segna);
    if (window.jQuery) window.jQuery(sel.closest('form')).on('reset_data woocommerce_update_variation_values', segna);
    sel.classList.add('vtr-nascosto');
    sel.after(riga);
    segna();

    // Metri quadri: calcolo da lunghezza × larghezza, sceglie la misura che copre il giardino
    const misure = bottoni.map((b) => ({ b, mq: parseFloat(b.textContent) })).filter((x) => /m²|m2/.test(x.b.textContent) && x.mq > 0).sort((a, c) => a.mq - c.mq);
    if (misure.length) {
      const calc = document.createElement('details');
      calc.className = 'vtr-calcola';
      calc.innerHTML = '<summary>Non sai i metri quadri? Calcolali</summary><div class="vtr-calcola-riga"><label>Lunghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal"></label><span aria-hidden="true">×</span><label>Larghezza (m)<input type="number" min="1" step="0.5" inputmode="decimal"></label></div><p class="vtr-calcola-esito" aria-live="polite"></p>';
      riga.after(calc);
      const [lu, la] = calc.querySelectorAll('input');
      const esito = calc.querySelector('.vtr-calcola-esito');
      const calcola = () => {
        const mq = (parseFloat(lu.value) || 0) * (parseFloat(la.value) || 0);
        if (!mq) { esito.textContent = ''; return; }
        const m = misure.find((x) => x.mq >= mq) || misure[misure.length - 1];
        esito.textContent = mq > misure[misure.length - 1].mq
          ? `${mq.toLocaleString('it-IT')} m²: scelto ${m.b.textContent}, aumenta la quantità per coprire il resto.`
          : `${mq.toLocaleString('it-IT')} m² → scelto ${m.b.textContent}`;
        m.b.click();
      };
      [lu, la].forEach((i) => i.addEventListener('input', calcola));
    }
  });

  // ---------- Box d'acquisto in home ----------
  document.querySelectorAll('[data-vtr-compra]').forEach((box) => {
    const varianti = JSON.parse(box.dataset.varianti || '[]');
    const prezzo = box.querySelector('[data-vtr-prezzo]');
    const dettaglio = box.querySelector('[data-vtr-dettaglio]');
    const scelto = box.querySelector('[data-vtr-scelto]');
    const bottoni = [...box.querySelectorAll('[data-vtr-var]')];
    const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
    let mostrato = 0;
    const conta = (a, b) => {
      const t0 = performance.now(), dur = 450;
      const passo = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        prezzo.textContent = euro.format(a + (b - a) * e);
        if (k < 1) requestAnimationFrame(passo);
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) prezzo.textContent = euro.format(b);
      else { requestAnimationFrame(passo); setTimeout(() => { prezzo.textContent = euro.format(b); }, dur + 60); }
    };
    const scegli = (id) => {
      const v = varianti.find((x) => x.id === id);
      if (!v) return;
      bottoni.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.vtrVar === id)));
      scelto.value = id;
      dettaglio.textContent = v.desc;
      conta(mostrato, v.prezzo);
      mostrato = v.prezzo;
      vai.hidden = true;
    };
    const vai = box.querySelector('[data-vtr-vai]');
    const iniziale = varianti.find((x) => x.id === +scelto.value);
    mostrato = iniziale ? iniziale.prezzo : 0;
    bottoni.forEach((b) => b.addEventListener('click', () => scegli(+b.dataset.vtrVar)));

    // Calcolo dai metri del giardino
    const lung = box.querySelector('[data-vtr-lung]'), larg = box.querySelector('[data-vtr-larg]'), esito = box.querySelector('[data-vtr-esito]');
    const calcola = () => {
      const mq = (parseFloat(lung.value) || 0) * (parseFloat(larg.value) || 0);
      if (!mq) { esito.textContent = ''; return; }
      const v = varianti.find((x) => x.mq >= mq);
      if (!v) { esito.textContent = `${mq.toLocaleString('it-IT')} m²: oltre i 100 m² ordina più confezioni dal carrello.`; scegli(varianti[varianti.length - 1].id); return; }
      esito.textContent = `${mq.toLocaleString('it-IT')} m² → scelto ${v.nome}`;
      scegli(v.id);
    };
    [lung, larg].forEach((i) => i && i.addEventListener('input', calcola));

    // Foto
    const grandi = [...box.querySelectorAll('[data-vtr-foto]')];
    box.querySelectorAll('[data-vtr-mini]').forEach((m, _, tutte) => m.addEventListener('click', () => {
      grandi.forEach((g) => g.classList.toggle('is-attiva', g.dataset.vtrFoto === m.dataset.vtrMini));
      tutte.forEach((t) => t.setAttribute('aria-pressed', String(t === m)));
    }));

    // Aggiungi al carrello senza cambiare pagina
    const form = box.querySelector('form');
    const btnAgg = box.querySelector('[data-vtr-aggiungi]');
    form.addEventListener('submit', async (ev) => {
      if (!window.fetch) return;
      ev.preventDefault();
      btnAgg.disabled = true; btnAgg.textContent = 'Aggiungo…';
      try {
        const corpo = new URLSearchParams({ product_id: scelto.value, quantity: '1' });
        const r = await fetch(box.dataset.ajax, { method: 'POST', body: corpo, credentials: 'same-origin' });
        const j = await r.json();
        if (!j || j.error) throw new Error('errore');
        Object.entries(j.fragments || {}).forEach(([sel, html]) => document.querySelectorAll(sel).forEach((el) => { el.outerHTML = html; }));
        if (window.jQuery) window.jQuery(document.body).trigger('added_to_cart', [j.fragments, j.cart_hash]);
        vai.hidden = false;
        btnAgg.textContent = 'Aggiungi ancora';
      } catch (e) {
        form.submit();
      } finally { btnAgg.disabled = false; }
    });
  });

  // ---------- Carosello categorie: trascina col mouse ----------
  document.querySelectorAll('.vtr-cat').forEach((c) => {
    let giu = false, x0 = 0, s0 = 0, mosso = false;
    c.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; giu = true; mosso = false; x0 = e.clientX; s0 = c.scrollLeft; });
    window.addEventListener('pointerup', () => { giu = false; c.classList.remove('is-trascina'); });
    c.addEventListener('pointermove', (e) => { if (!giu) return; const d = e.clientX - x0; if (Math.abs(d) > 4) { mosso = true; c.classList.add('is-trascina'); } c.scrollLeft = s0 - d; });
    c.addEventListener('click', (e) => { if (mosso) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  // ---------- Guida alla scelta del prato ----------
  document.querySelectorAll('[data-vtr-guida]').forEach((form) => {
    const prati = JSON.parse(form.dataset.prati || '{}');
    const esito = form.querySelector('[data-vtr-esito-guida]');
    const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
    const lung = form.querySelector('[data-vtr-g-lung]'), larg = form.querySelector('[data-vtr-g-larg]');
    const val = (k) => form.querySelector(`input[name="${k}"]:checked`)?.value;
    const scheda = (k, perche, mq) => {
      const p = prati[k];
      if (!p) return '';
      let misura = '';
      let link = p.url;
      if (mq && p.var.length) {
        const v = p.var.find((x) => x.mq >= mq) || p.var[p.var.length - 1];
        const d = (v.desc || '').replace(' · ' + v.nome, '');
        misura = `<p class="vtr-esito-misura">Per ${mq.toLocaleString('it-IT')} m²: <strong>${v.nome}</strong> · ${d ? d + ' · ' : ''}${euro.format(v.prezzo)}</p>`;
        if (p.attr) link += (link.includes('?') ? '&' : '?') + encodeURIComponent(p.attr) + '=' + encodeURIComponent(v.nome);
      } else if (p.var.length) {
        misura = `<p class="vtr-esito-misura">Da ${euro.format(p.var[0].prezzo)}</p>`;
      }
      return `<article class="vtr-esito-prato">${p.foto ? `<img src="${p.foto}" alt="" loading="lazy">` : ''}<div><h3>${p.nome}</h3><ul>${perche.map((x) => `<li>${x}</li>`).join('')}</ul>${misura}<a class="vtr-btn" href="${link}">Vai al prodotto</a></div></article>`;
    };
    const aggiorna = () => {
      const sole = val('sole'), gusto = val('gusto'), uso = val('uso'), suolo = val('suolo'), acqua = val('acqua');
      const mq = (parseFloat(lung.value) || 0) * (parseFloat(larg.value) || 0);
      form.querySelectorAll('.vtr-domanda').forEach((f) => f.classList.toggle('is-fatta', !!val(f.dataset.chiave) || (f.dataset.chiave === 'mq' && mq > 0)));
      if (!sole) { esito.innerHTML = '<p class="vtr-esito-vuoto">Inizia dal sole: è la cosa che conta di più.</p>'; return; }
      if (sole === 'ombra') {
        esito.innerHTML = '<div class="vtr-esito-no"><h3>Con meno di 3 ore di sole</h3><p>Né Ulisse né la Verbena crescono bene in ombra. Se una parte del giardino è più soleggiata, valuta solo quella.</p></div>';
        return;
      }
      const punti = { ulisse: 0, verbena: 0 };
      const perche = { ulisse: [], verbena: [] };
      if (sole === 'mezza') { punti.ulisse = -99; perche.verbena.push("Cresce anche a mezz'ombra"); }
      else { perche.ulisse.push('Pieno sole: è dove rende meglio'); perche.verbena.push('Ama il sole'); }
      if (gusto === 'verde') { punti.ulisse += 2; perche.ulisse.push('Prato verde, si taglia anche molto basso'); }
      if (gusto === 'fiori') { punti.verbena += 2; perche.verbena.push('Fa un tappeto fiorito'); }
      if (uso === 'tanto') { punti.ulisse += 1; perche.ulisse.push('Regge il calpestio, anche degli animali'); }
      if (uso === 'poco') perche.verbena.push('Si può camminare sopra');
      if (suolo === 'si') { punti.ulisse += 2; perche.ulisse.push('Non teme terreni calcarei e salini'); }
      perche.ulisse.push("Meno acqua del prato inglese");
      perche.verbena.push('Poca acqua dopo l\'attecchimento');
      const ordine = Object.keys(punti).filter((k) => prati[k] && punti[k] > -50).sort((a, b) => punti[b] - punti[a]);
      if (!ordine.length) { esito.innerHTML = '<p class="vtr-esito-vuoto">Nessun prato adatto tra quelli in negozio.</p>'; return; }
      let note = '';
      if (acqua === 'no' && mq > 20 && ordine.includes('ulisse')) note = '<p class="vtr-esito-nota">Sopra i 20 m² consigliamo un impianto di irrigazione: annaffiare a mano nelle prime settimane è faticoso.</p>';
      else if (acqua === 'no') note = '<p class="vtr-esito-nota">Nelle prime settimane dopo la posa annaffia con regolarità: poi il fabbisogno cala.</p>';
      const titolo = ordine.length > 1 && punti[ordine[0]] === punti[ordine[1]] ? 'Vanno bene entrambi' : 'Il prato per il tuo giardino';
      esito.innerHTML = `<h3 class="vtr-esito-titolo">${titolo}</h3>` + scheda(ordine[0], perche[ordine[0]], mq) + (ordine[1] ? `<p class="vtr-esito-alt">In alternativa</p>` + scheda(ordine[1], perche[ordine[1]], mq) : '') + note;
    };
    form.addEventListener('input', aggiorna);
    form.addEventListener('change', aggiorna);
  });
})();

// ---------- La piantina che diventa prato ([vtr_crescita]) ----------
// 168 fotogrammi in 28 file da 6 (3 colonne × 2 righe), più un'anteprima con un fotogramma ogni 4.
(() => {
  const sez = document.querySelector('[data-vtr-crescita]');
  if (!sez) return;
  const base = sez.dataset.base;
  const pianta = sez.querySelector('[data-vtr-pianta]');
  const canvas = pianta.querySelector('canvas');
  const giardino = sez.querySelector('[data-vtr-giardino]');
  const passi = [...sez.querySelectorAll('[data-vtr-passo]')];
  const barra = sez.querySelector('[data-vtr-barra]');
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number.isFinite(x) ? x : 0));
  const tratto = (p, a, b) => lim((p - a) / (b - a));
  const uscita = (t) => 1 - Math.pow(1 - t, 3);
  const tessera = (i) => { const k = i % 6; return { gruppo: Math.floor(i / 6), x: k % 3, y: Math.floor(k / 3) }; };
  const tesseraAnteprima = (i) => { const k = Math.floor(i / 4); return { x: k % 7, y: Math.floor(k / 7) }; };

  const piccolo = innerWidth <= 860 || navigator.connection?.saveData;
  const T = piccolo ? 576 : 864;
  canvas.width = canvas.height = T;
  const ctx = canvas.getContext('2d');
  const file = new Map(), immagini = new Map(), inCorso = new Set(), falliti = new Set();
  let anteprima = null, chiestaAnteprima = false, attuale = 0, gruppo = 0, verso = 1, disegnato = null, attivo = false;
  let voluti = [], coda = [];
  const scarica = async (nome) => { const r = await fetch(base + nome); if (!r.ok) throw new Error(nome); return r.blob(); };
  async function decodifica(b) {
    if (window.createImageBitmap) { try { return await createImageBitmap(b); } catch (e) { /* Safari */ } }
    const img = new Image(); img.src = URL.createObjectURL(b);
    try { await img.decode(); return img; } finally { URL.revokeObjectURL(img.src); }
  }
  function dipingi() {
    if (!attivo) return;
    const t = tessera(attuale), hd = immagini.get(t.gruppo);
    let chiave, sorgente, lato, sx, sy;
    if (hd) { chiave = attuale; sorgente = hd; lato = T; sx = t.x * T; sy = t.y * T; }
    else if (anteprima) { const a = tesseraAnteprima(attuale); chiave = 'a' + a.x + '.' + a.y; sorgente = anteprima; lato = 288; sx = a.x * 288; sy = a.y * 288; }
    else return;
    if (chiave === disegnato) return;
    ctx.clearRect(0, 0, T, T);
    ctx.drawImage(sorgente, sx, sy, lato, lato, 0, 0, T, T);
    disegnato = chiave;
  }
  async function prepara(i) {
    inCorso.add(i);
    try {
      if (!file.has(i)) file.set(i, await scarica((piccolo ? 's' : 'l') + String(i).padStart(2, '0') + '.webp'));
      if (voluti.includes(i) && !immagini.has(i)) {
        const im = await decodifica(file.get(i));
        if (voluti.includes(i)) { immagini.set(i, im); if (i === gruppo) dipingi(); } else im.close?.();
      }
    } catch (e) { falliti.add(i); } finally { inCorso.delete(i); pompa(); }
  }
  function pompa() {
    if (!attivo) return;
    for (const i of coda) {
      if (inCorso.size >= 3) break;
      if (inCorso.has(i) || falliti.has(i) || immagini.has(i)) continue;
      if (voluti.includes(i) || !file.has(i)) prepara(i);
    }
  }
  function piano() {
    coda = [0, 1, -1, 2, 3, 4, 5, 6, 7, 8].map((d) => gruppo + d * verso).filter((i) => i >= 0 && i < 28);
    voluti = coda.slice(0, piccolo ? 3 : 4);
    for (const [i, im] of immagini) if (!voluti.includes(i)) { im.close?.(); immagini.delete(i); }
    pompa();
  }
  function accendi(on) {
    if (attivo === on) return;
    attivo = on;
    if (!on) { voluti = []; for (const im of immagini.values()) im.close?.(); immagini.clear(); disegnato = null; return; }
    if (!chiestaAnteprima) {
      chiestaAnteprima = true;
      scarica('anteprima.webp').then(decodifica).then((im) => { anteprima = im; dipingi(); }).catch(() => { chiestaAnteprima = false; });
    }
    piano(); dipingi();
  }
  function fotogramma(i) {
    attuale = i;
    const g = tessera(i).gruppo;
    if (g !== gruppo) { verso = Math.sign(g - gruppo); gruppo = g; if (attivo) piano(); }
    dipingi();
  }

  // Movimento ridotto: la piantina cresce lo stesso con lo scorrimento, ma senza zoom né spostamenti,
  // solo dissolvenze (sono zoom e movimenti a dare fastidio a chi riduce le animazioni).
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  sez.classList.add('is-viva');

  const testa = () => {
    const t = document.querySelector('[data-vtr-testa]');
    const r = t ? t.getBoundingClientRect() : null;
    return r && getComputedStyle(t).position !== 'static' ? Math.max(0, r.bottom) : 0;
  };
  function mostra(el, o, dy) {
    el.style.opacity = o.toFixed(3);
    el.style.transform = dy ? 'translateY(' + dy.toFixed(1) + 'px)' : '';
    el.style.visibility = o > 0.02 ? 'visible' : 'hidden';
  }
  function finestra(p, a, b, f = 0.05) {
    const dentro = a <= 0 ? 1 : tratto(p, a, a + f);
    const fuori = b >= 1 ? 1 : 1 - tratto(p, b - f, b);
    return { o: Math.min(dentro, fuori), dy: (1 - dentro) * 32 - (1 - fuori) * 32 };
  }
  const tempi = [[0, 0.22], [0.22, 0.46], [0.46, 0.72], [0.86, 1]];
  let ultimo = -1, chiesto = false;
  function disegna() {
    chiesto = false;
    const r = sez.getBoundingClientRect();
    const corsa = r.height - innerHeight;
    const p = corsa > 0 ? lim(-r.top / corsa) : 0;
    if (Math.abs(p - ultimo) < 0.0005) return;
    ultimo = p;
    const g = tratto(p, 0, 0.74);
    fotogramma(Math.round(g * 167));
    const z = tratto(p, 0.72, 0.88);
    pianta.style.transform = 'translate(-50%, -50%) scale(' + (fermo ? 1 : (0.9 + 0.12 * g) * (1 + 2.4 * z * z)).toFixed(4) + ')';
    pianta.style.opacity = (1 - tratto(p, 0.78, 0.88)).toFixed(3);
    const v = tratto(p, 0.74, 0.9);
    giardino.style.opacity = v.toFixed(3);
    giardino.style.transform = fermo ? '' : 'scale(' + (1 + 0.5 * (1 - uscita(v))).toFixed(4) + ')';
    passi.forEach((c, i) => { const f = finestra(p, tempi[i][0], tempi[i][1]); mostra(c, f.o, fermo ? 0 : f.dy); });
    barra.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  const chiedi = () => { if (!chiesto) { chiesto = true; requestAnimationFrame(disegna); } };
  const aggiornaTesta = () => sez.style.setProperty('--vtr-sopra', testa() + 'px');
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', () => { ultimo = -1; aggiornaTesta(); chiedi(); });
  aggiornaTesta(); chiedi();
  // I fotogrammi si scaricano solo quando la scena è vicina, e a pagina caricata.
  const caricata = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  new IntersectionObserver((voci) => voci.forEach((v) => {
    caricata.then(() => { accendi(v.isIntersecting); aggiornaTesta(); ultimo = -1; chiedi(); });
  }), { rootMargin: '60% 0px' }).observe(sez);
})();
