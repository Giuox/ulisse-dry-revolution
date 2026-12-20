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
  });
})();
