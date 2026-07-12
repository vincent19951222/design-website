import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './home.css';
import { renderHomeShell } from './home.js';

const root = document.querySelector('#app');
renderHomeShell(root);
