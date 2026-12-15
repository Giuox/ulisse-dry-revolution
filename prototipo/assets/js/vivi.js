import './pagine.js';
import { montaSimulatore } from './simulatore-foto.js';

const viewer = document.querySelector('[data-viewer]');
const fallback = document.querySelector('[data-ar-fallback]');
if (viewer && fallback) {
  // Senza AR (desktop, browser non supportato): nascondo il pulsante e invito a usare telefono o foto.
  const controllaAR = () => {
    if (viewer.canActivateAR) return;
    viewer.querySelector('[slot="ar-button"]').hidden = true;
    fallback.hidden = false;
  };
  customElements.whenDefined('model-viewer').then(() => {
    if (viewer.loaded) controllaAR(); else viewer.addEventListener('load', controllaAR, { once: true });
  });
  // Se model-viewer non arriva (script bloccato), dopo 8 s il messaggio compare comunque.
  setTimeout(() => { if (!customElements.get('model-viewer')) fallback.hidden = false; }, 8000);
}
document.querySelectorAll('[data-simulatore]').forEach(montaSimulatore);
