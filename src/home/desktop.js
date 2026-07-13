import { createDesktopIconController } from './desktop-icons.js';
import { createDesktopStarField } from './desktop-stars.js';
import { createDesktopStickerController } from './desktop-stickers.js';
import { createWindowManager } from './window-manager.js';

export const DESKTOP_ICONS = Object.freeze([
  {
    id: 'learning-notes',
    label: 'Learning Notes',
    kind: 'file',
    icon: 'NT',
    position: { right: 24, top: 34, mobileRight: 100, mobileTop: 26 },
    windowTemplateId: 'learning-notes',
  },
  {
    id: 'project-library',
    label: 'Project Library',
    kind: 'folder',
    icon: 'PL',
    position: { right: 24, top: 146, mobileRight: 14, mobileTop: 26 },
    windowTemplateId: 'project-library',
  },
  {
    id: 'canvas-lab',
    label: 'Canvas Lab',
    kind: 'app',
    icon: '∞',
    position: { right: 24, top: 258, mobileRight: 100, mobileTop: 124 },
    resourceUrl: '/infinite-canvas.html',
  },
  {
    id: 'reading-list',
    label: 'Reading List',
    kind: 'file',
    icon: 'RL',
    position: { right: 24, top: 370, mobileRight: 14, mobileTop: 124 },
    windowTemplateId: 'reading-list',
  },
]);

export const DESKTOP_STARS = Object.freeze(
  [
    [7, 12, 2, 0.55],
    [16, 29, 3, 0.72],
    [29, 9, 2, 0.48],
    [38, 42, 2, 0.62],
    [48, 18, 3, 0.8],
    [57, 34, 2, 0.5],
    [68, 11, 2, 0.68],
    [78, 27, 3, 0.75],
    [89, 8, 2, 0.5],
    [10, 61, 3, 0.7],
    [22, 79, 2, 0.52],
    [34, 57, 2, 0.66],
    [45, 86, 3, 0.78],
    [59, 69, 2, 0.48],
    [71, 91, 2, 0.64],
    [82, 58, 3, 0.7],
    [91, 77, 2, 0.55],
    [53, 51, 2, 0.6],
  ].map(([x, y, size, opacity]) => Object.freeze({ x, y, size, opacity })),
);

export function formatDesktopClock(date, locale) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function createDesktop(root, options = {}) {
  const now = options.now ?? (() => new Date());
  const setTimer = options.setTimer ?? window.setTimeout.bind(window);
  const clearTimer = options.clearTimer ?? window.clearTimeout.bind(window);
  const locale = options.locale;
  let clockTimer = null;

  root.innerHTML = `
    <section class="desktop-shell" aria-label="Learning OS desktop">
      <header class="desktop-menubar" role="banner" aria-label="Learning OS menu bar">
        <strong class="desktop-menubar__product"><span aria-hidden="true">●</span> Learning OS</strong>
        <span class="desktop-menubar__workspace">Study Workspace / local</span>
        <time class="desktop-menubar__clock" data-testid="desktop-clock"></time>
      </header>
      <div
        class="desktop-surface"
        data-testid="desktop-surface"
        tabindex="-1"
        aria-label="Learning OS desktop workspace"
      >
        <div class="desktop-stars" aria-hidden="true">
          ${DESKTOP_STARS.map(
            (star) => `
              <i
                data-desktop-star
                style="--star-x:${star.x}%;--star-y:${star.y}%;--star-size:${star.size}px;--star-opacity:${star.opacity}"
              ></i>
            `,
          ).join('')}
        </div>
        <div
          class="desktop-sticker desktop-sticker--note"
          data-desktop-sticker="note"
          role="img"
          aria-label="Build, test, learn sticker"
          tabindex="0"
        >
          <span>BUILD</span><span>TEST</span><span>LEARN</span>
        </div>
        <div
          class="desktop-sticker desktop-sticker--grid"
          data-desktop-sticker="grid"
          role="img"
          aria-label="Practice number 03 sticker"
          tabindex="0"
        >
          <span>03</span>
        </div>
        <div class="desktop-icons" aria-label="Desktop items">
          ${DESKTOP_ICONS.map(
            (item) => `
              <button
                class="desktop-icon desktop-icon--${item.kind}"
                type="button"
                aria-pressed="false"
                data-desktop-icon="${item.id}"
                style="--icon-right:${item.position.right}px;--icon-top:${item.position.top}px;--icon-mobile-right:${item.position.mobileRight}px;--icon-mobile-top:${item.position.mobileTop}px"
              >
                <span class="desktop-icon__tile" aria-hidden="true">${item.icon}</span>
                <span class="desktop-icon__label">${item.label}</span>
              </button>
            `,
          ).join('')}
        </div>
        <div class="desktop-window-layer" data-window-layer></div>
      </div>
    </section>
  `;

  const clock = root.querySelector('[data-testid="desktop-clock"]');
  const updateClock = () => {
    const value = now();
    clock.textContent = formatDesktopClock(value, locale);
    const delay = 60000 - (value.getSeconds() * 1000 + value.getMilliseconds());
    clockTimer = setTimer(updateClock, delay);
  };
  updateClock();

  const shell = root.querySelector('.desktop-shell');
  const surface = root.querySelector('[data-testid="desktop-surface"]');
  const icons = [...root.querySelectorAll('[data-desktop-icon]')];
  const stars = [...root.querySelectorAll('[data-desktop-star]')];
  const stickers = [...root.querySelectorAll('[data-desktop-sticker]')];
  const starField = createDesktopStarField({
    surface,
    stars,
    starData: DESKTOP_STARS,
    reducedMotion: options.reducedMotion,
    ...options.starFieldOptions,
  });
  const iconController = createDesktopIconController({
    surface,
    icons,
    items: DESKTOP_ICONS,
  });
  const windowManager = createWindowManager({
    surface,
    layer: root.querySelector('[data-window-layer]'),
  });
  const stickerController = createDesktopStickerController({
    surface,
    stickers,
    ...options.stickerControllerOptions,
  });

  return {
    surface,
    icons,
    setInteractive(active) {
      root.inert = !active;
      shell.classList.toggle('is-suspended', !active);
      starField.setActive(active);
      return active;
    },
    focusSurface() {
      surface.focus({ preventScroll: true });
      return root.ownerDocument.activeElement === surface;
    },
    seekStars: (timeMs) => starField.seek(timeMs),
    setStarPointerForTest: (pointer) => starField.setPointerForTest(pointer),
    getStarSnapshot: () => starField.getSnapshot(),
    destroy() {
      if (clockTimer !== null) clearTimer(clockTimer);
      stickerController.destroy();
      starField.destroy();
      windowManager.destroy();
      iconController.destroy();
    },
  };
}
