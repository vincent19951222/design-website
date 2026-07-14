import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './works.css';
import { createWorksPage } from './works.js';

const root = document.querySelector('#app');
const app = createWorksPage(root, { mode: 'standalone' });
if (import.meta.env.DEV) window.__worksApp = app;
