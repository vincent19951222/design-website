import { HERO_VARIANTS, resolveHeroVariant } from './history-data.js';

const keysForward = new Set(['ArrowRight', 'ArrowDown']);
const keysBackward = new Set(['ArrowLeft', 'ArrowUp']);

export function nextHeroVariantId(currentId, key) {
  const current = resolveHeroVariant(currentId);
  const index = HERO_VARIANTS.findIndex(({ id }) => id === current.id);
  if (key === 'Home') return HERO_VARIANTS[0].id;
  if (key === 'End') return HERO_VARIANTS.at(-1).id;
  if (keysForward.has(key)) return HERO_VARIANTS[(index + 1) % HERO_VARIANTS.length].id;
  if (keysBackward.has(key)) return HERO_VARIANTS[(index - 1 + HERO_VARIANTS.length) % HERO_VARIANTS.length].id;
  return current.id;
}

function createVariantButton(variant) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = variant.label;
  button.dataset.heroVariantControl = variant.id;
  button.setAttribute('aria-pressed', 'false');
  return button;
}

export function renderHeroPlayground(main) {
  main.innerHTML = `
    <section class="hero-lab-intro" aria-labelledby="hero-lab-title">
      <p class="history-kicker">HERO TYPE PLAYGROUND</p>
      <h1 id="hero-lab-title">One idea, four typographic voices.</h1>
      <p>Switch the composition, hierarchy, and tone while the page around it stays stable.</p>
    </section>
    <section class="hero-lab" aria-label="Hero typography experiment">
      <div class="hero-lab-controls" role="group" aria-label="Hero variants"></div>
      <div class="hero-lab-stage" data-hero-stage>
        <p data-hero-eyebrow></p><h2 data-hero-title></h2><p data-hero-note></p><span class="hero-lab-mark" aria-hidden="true">↗</span>
      </div>
      <div class="hero-lab-anatomy"><span>ANATOMY</span><p data-hero-anatomy></p></div>
      <p class="hero-lab-hint">Use arrow keys, Home, or End while a variant control is focused.</p>
    </section>`;

  const controls = main.querySelector('.hero-lab-controls');
  const stage = main.querySelector('[data-hero-stage]');
  const eyebrow = main.querySelector('[data-hero-eyebrow]');
  const title = main.querySelector('[data-hero-title]');
  const note = main.querySelector('[data-hero-note]');
  const anatomy = main.querySelector('[data-hero-anatomy]');
  const buttons = HERO_VARIANTS.map(createVariantButton);
  controls.append(...buttons);

  let activeId = 'editorial';
  const apply = (variantId, focus = false) => {
    const variant = resolveHeroVariant(variantId);
    activeId = variant.id;
    stage.dataset.heroVariant = variant.id;
    eyebrow.textContent = variant.eyebrow;
    title.textContent = variant.title;
    note.textContent = variant.note;
    anatomy.textContent = variant.anatomy;
    buttons.forEach((button) => {
      const active = button.dataset.heroVariantControl === variant.id;
      button.setAttribute('aria-pressed', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus();
    });
  };

  const onClick = (event) => {
    const button = event.target.closest('[data-hero-variant-control]');
    if (button) apply(button.dataset.heroVariantControl);
  };
  const onKeydown = (event) => {
    const button = event.target.closest('[data-hero-variant-control]');
    if (!button) return;
    const nextId = nextHeroVariantId(activeId, event.key);
    if (nextId === activeId && !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    apply(nextId, true);
  };

  controls.addEventListener('click', onClick);
  controls.addEventListener('keydown', onKeydown);
  apply(activeId);

  return () => {
    controls.removeEventListener('click', onClick);
    controls.removeEventListener('keydown', onKeydown);
  };
}
