import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './home.css';
import './window.css';
import './desktop-interactions.css';
import './exit-transition.css';
import { createHomeApp } from './home.js';

export function mountHome(root, options) {
  return createHomeApp(root, options);
}
