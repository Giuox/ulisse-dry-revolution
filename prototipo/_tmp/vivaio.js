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
})();
