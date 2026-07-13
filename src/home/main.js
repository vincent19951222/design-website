import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './home.css';
import './window.css';
import './desktop-interactions.css';
import './exit-transition.css';
import { createHomeApp } from './home.js';

const root = document.querySelector('#app');
const app = createHomeApp(root);
if (import.meta.env.DEV) window.__homeApp = app;
