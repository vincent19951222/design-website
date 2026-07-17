import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/noto-sans-sc';
import './styles/tokens.css';
import './styles/tokens.personal.css';
import './styles/canvas.css';
import { createCanvasApp } from './canvas/app.js';

const root = document.querySelector('#app');
createCanvasApp(root);
