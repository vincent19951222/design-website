import '@fontsource-variable/caveat';
import '../styles/tokens.css';
import '../styles/tokens.personal.css';
import '../works/works.css';
import { mountHome } from '../home/main.js';
import { createWorksPage } from '../works/works.js';
import { createHashWorksBridge } from './hash-works-bridge.js';

const root = document.querySelector('#app');
const bridge = createHashWorksBridge({
  root,
  mountHome,
  mountWorks: createWorksPage,
  dev: import.meta.env.DEV,
});
bridge.start();
if (import.meta.env.DEV) window.__siteBridge = bridge;
