// Errori dei moduli collegati al campo: aria-invalid + aria-describedby, così il lettore di schermo
// legge il messaggio quando il focus arriva sul campo.
let seq = 0;

export function segnalaErrore(input, msg) {
  const box = input.closest('.field, .check') || input.parentElement;
  box.classList.add('has-error');
  if (!input.id) input.id = `campo-${++seq}`;
  const id = `${input.id}-errore`;
  let span = document.getElementById(id);
  if (!span) {
    span = document.createElement('span');
    span.className = 'error'; span.id = id;
    box.appendChild(span);
  }
  span.textContent = msg;
  input.setAttribute('aria-invalid', 'true');
  const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
  if (!ids.includes(id)) input.setAttribute('aria-describedby', [...ids, id].join(' '));
}

export function pulisciErrori(form) {
  form.querySelectorAll('[aria-invalid="true"]').forEach((i) => {
    i.removeAttribute('aria-invalid');
    const ids = (i.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && !x.endsWith('-errore'));
    if (ids.length) i.setAttribute('aria-describedby', ids.join(' ')); else i.removeAttribute('aria-describedby');
  });
  form.querySelectorAll('.has-error').forEach((b) => b.classList.remove('has-error'));
  form.querySelectorAll('.error[id$="-errore"]').forEach((s) => s.remove());
}
