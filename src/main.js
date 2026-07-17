import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/noto-sans-sc';
import './styles/tokens.css';
import './styles/tokens.personal.css';
import './styles/canvas.css';
import { createCanvasApp } from './canvas/app.js';
import { createCanvasEmbedBridge } from './canvas/embed-bridge.js';

const root = document.querySelector('#app');
const canvas = createCanvasApp(root);
const embedBridge = createCanvasEmbedBridge();
window.addEventListener('pagehide', () => embedBridge.destroy(), { once: true });
if (import.meta.env.DEV) {
  window.__canvasApp = canvas;
  window.__canvasEmbedBridge = embedBridge;
}
