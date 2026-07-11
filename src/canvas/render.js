import { connectionPath } from './geometry.js';
import { CARD_TEMPLATE_TYPES } from './templates.js';

export const TEMPLATE_LABELS = {
  basic: '文字卡',
  quote: '引用卡',
  image: '图片卡',
  sticky: '便利贴',
  dark: '深色卡',
  link: '链接卡',
};

const TEMPLATE_MARKS = {
  basic: 'Aa',
  quote: '“”',
  image: '▧',
  sticky: '✦',
  dark: '◐',
  link: '↗',
};

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function editable(tag, field, value, className = '') {
  return `<${tag} class="${className} editable" contenteditable="false" data-field="${field}" spellcheck="false">${escapeHtml(value)}</${tag}>`;
}

function isSelected(selection, type, id) {
  if (selection === id) return true;
  return selection?.id === id && (!selection.type || selection.type === type);
}

function safeImageSource(value) {
  const source = String(value ?? '').trim();
  return /^(data:image\/|https?:\/\/)/i.test(source) ? source : '';
}

function cardImageContent(card) {
  const content = card.content ?? {};
  const imageSource = safeImageSource(content.imageDataUrl);
  return imageSource
    ? `<img src="${escapeHtml(imageSource)}" alt="${escapeHtml(content.alt)}">`
    : '<span class="image-placeholder"><b>＋</b> 放入一张图片</span>';
}

export function cardContent(card) {
  const content = card.content ?? {};

  switch (card.type) {
    case 'quote':
      return `
        <span class="quote-mark" aria-hidden="true">“</span>
        ${editable('blockquote', 'quote', content.quote, 'card-quote')}
        ${editable('p', 'author', content.author, 'card-author')}
      `;
    case 'image': {
      return `
        <div class="image-zone" data-image-zone>${cardImageContent(card)}</div>
        ${editable('h3', 'title', content.title, 'card-title')}
      `;
    }
    case 'sticky':
      return `
        <span class="sticky-pin" aria-hidden="true"></span>
        ${editable('p', 'body', content.body, 'sticky-copy')}
      `;
    case 'dark':
      return `
        ${editable('p', 'eyebrow', content.eyebrow, 'card-eyebrow')}
        ${editable('h3', 'title', content.title, 'card-title')}
        <span class="dark-rule" aria-hidden="true"></span>
        ${editable('p', 'body', content.body, 'card-copy')}
      `;
    case 'link':
      return `
        <span class="link-glyph" aria-hidden="true">↗</span>
        ${editable('h3', 'title', content.title, 'card-title')}
        ${editable('p', 'description', content.description, 'card-copy')}
        <input class="link-url" data-field="url" value="${escapeHtml(content.url)}" aria-label="链接地址">
      `;
    case 'basic':
    default:
      return `
        <span class="card-kicker">FIELD NOTE / 01</span>
        ${editable('h3', 'title', content.title, 'card-title')}
        ${editable('p', 'body', content.body, 'card-copy')}
      `;
  }
}

export function renderShell(root) {
  root.innerHTML = `
    <main class="canvas-app">
      <input type="file" accept="image/*" data-image-input hidden>
      <header class="canvas-toolbar">
        <a class="brand" href="#" aria-label="E Canvas Lab 首页">
          <span class="brand-mark">E</span>
          <span>E Canvas Lab</span>
        </a>
        <span class="toolbar-rule" aria-hidden="true"></span>
        <button class="toolbar-button toolbar-button--primary" data-action="add-card" type="button">
          <span aria-hidden="true">＋</span> 新建卡片
        </button>
        <button class="toolbar-button" data-action="connect" type="button">
          <span aria-hidden="true">⌁</span> 连线模式
        </button>
        <button class="toolbar-button" data-action="undo" type="button">
          <span aria-hidden="true">↶</span> 撤销
        </button>
        <div class="save-status" role="status"><span></span> 已保存</div>
      </header>

      <aside class="layers-panel" aria-label="图层面板">
        <div class="panel-heading">
          <div><span>WORKSPACE</span><h2>Layers</h2></div>
          <span class="layer-count" data-layer-count>00</span>
        </div>
        <div class="layer-list" data-testid="layer-list"></div>
        <div class="minimap-block">
          <div class="minimap-label"><span>Overview</span><span>01 / 01</span></div>
          <div class="minimap" data-testid="minimap">
            <div class="minimap-paper" data-minimap-cards></div>
            <div class="minimap-viewport" data-minimap-viewport></div>
          </div>
        </div>
        <p class="panel-hint"><kbd>Space</kbd> 拖动画布 · <kbd>⌘</kbd> 多选</p>
      </aside>

      <section class="canvas-viewport" data-testid="canvas-viewport" aria-label="无限画布">
        <div class="dot-grid" aria-hidden="true"></div>
        <div class="canvas-world">
          <svg class="canvas-connections" data-connections-svg viewBox="0 0 2400 1600" aria-label="卡片连线"></svg>
          <div class="cards-layer"></div>
        </div>

        <div class="template-picker" hidden>
          <div class="template-picker-heading">
            <div><span>ADD TO CANVAS</span><strong>选择卡片</strong></div>
            <span class="template-index">06 TYPES</span>
          </div>
          <div class="template-grid">
            ${CARD_TEMPLATE_TYPES.map(
              (type) => `
                <button class="template-option template-option--${type}" data-template-type="${type}" type="button">
                  <span class="template-mark">${TEMPLATE_MARKS[type]}</span>
                  <span>${TEMPLATE_LABELS[type]}</span>
                </button>
              `,
            ).join('')}
          </div>
        </div>

        <nav class="zoom-dock" aria-label="画布缩放">
          <button type="button" data-action="zoom-out" aria-label="缩小">−</button>
          <span data-zoom-label>85%</span>
          <button type="button" data-action="zoom-in" aria-label="放大">＋</button>
          <span class="zoom-divider" aria-hidden="true"></span>
          <button type="button" data-action="zoom-fit" aria-label="适应视图">⌗</button>
          <button class="zoom-save" type="button" data-action="save" aria-label="保存">保存</button>
        </nav>

        <div class="canvas-toast" role="status" aria-live="polite" hidden></div>
      </section>
    </main>
  `;

  const app = root.querySelector('.canvas-app');
  return {
    app,
    addCardButton: app.querySelector('[data-action="add-card"]'),
    connectButton: app.querySelector('[data-action="connect"]'),
    undoButton: app.querySelector('[data-action="undo"]'),
    saveStatus: app.querySelector('.save-status'),
    layerList: app.querySelector('[data-testid="layer-list"]'),
    layerCount: app.querySelector('[data-layer-count]'),
    minimap: app.querySelector('[data-testid="minimap"]'),
    minimapCards: app.querySelector('[data-minimap-cards]'),
    minimapViewport: app.querySelector('[data-minimap-viewport]'),
    viewport: app.querySelector('[data-testid="canvas-viewport"]'),
    grid: app.querySelector('.dot-grid'),
    world: app.querySelector('.canvas-world'),
    connectionsSvg: app.querySelector('[data-connections-svg]'),
    cardsLayer: app.querySelector('.cards-layer'),
    templatePicker: app.querySelector('.template-picker'),
    zoomLabel: app.querySelector('[data-zoom-label]'),
    toast: app.querySelector('.canvas-toast'),
    imageInput: app.querySelector('[data-image-input]'),
  };
}

export function renderCards(elements, workspace, selection) {
  elements.cardsLayer.innerHTML = workspace.cards
    .map((card) => {
      const selected = isSelected(selection, 'card', card.id);
      const rotation = card.type === 'sticky' ? Number(card.appearance?.rotation) || 0 : 0;
      return `
        <article
          class="canvas-card canvas-card--${escapeHtml(card.type)}${selected ? ' is-selected' : ''}"
          data-card-id="${escapeHtml(card.id)}"
          style="left:${card.x}px;top:${card.y}px;width:${card.width}px;height:${card.height}px;z-index:${card.zIndex};--card-rotation:${rotation}deg"
          ${card.hidden ? 'hidden' : ''}
        >
          <div class="card-toolbar">
            <button class="card-grip" type="button" data-card-action="focus" aria-label="选择 ${escapeHtml(card.layerName)}">⠿</button>
            <span>${escapeHtml(card.layerName)}</span>
            <button class="card-delete" type="button" data-card-action="delete" aria-label="删除 ${escapeHtml(card.layerName)}">×</button>
          </div>
          <div class="card-body">${cardContent(card)}</div>
          <button class="resize-handle" type="button" data-card-action="resize" data-resize-handle aria-label="调整卡片大小"></button>
        </article>
      `;
    })
    .join('');
}

export function renderConnections(elements, workspace, selection) {
  const cards = new Map(workspace.cards.map((card) => [card.id, card]));
  elements.connectionsSvg.innerHTML = workspace.connections
    .map((connection) => {
      const source = cards.get(connection.from);
      const target = cards.get(connection.to);
      if (!source || !target || source.hidden || target.hidden) return '';
      const selected = isSelected(selection, 'connection', connection.id);
      const path = connectionPath(source, target);
      return `<path class="connection-hit" data-connection-hit-id="${escapeHtml(connection.id)}" d="${path}"></path><path class="canvas-connection connection connection--${escapeHtml(connection.color)}${selected ? ' is-selected' : ''}" data-connection-id="${escapeHtml(connection.id)}" d="${path}"></path>`;
    })
    .join('');
}

export function updateCardConnections(elements, workspace, cardId) {
  const cards = new Map(workspace.cards.map((card) => [card.id, card]));
  for (const connection of workspace.connections) {
    if (connection.from !== cardId && connection.to !== cardId) continue;

    const source = cards.get(connection.from);
    const target = cards.get(connection.to);
    if (!source || !target || source.hidden || target.hidden) continue;
    const path = connectionPath(source, target);
    for (const element of elements.connectionsSvg.querySelectorAll(
      `[data-connection-id="${CSS.escape(connection.id)}"], [data-connection-hit-id="${CSS.escape(connection.id)}"]`,
    )) {
      element.setAttribute('d', path);
    }
  }
}

export function updateCardImage(elements, card) {
  const imageZone = elements.cardsLayer.querySelector(
    `[data-card-id="${CSS.escape(card.id)}"] [data-image-zone]`,
  );
  if (imageZone) imageZone.innerHTML = cardImageContent(card);
}

export function renderLayers(elements, workspace, selection) {
  const ordered = [...workspace.cards].sort((a, b) => b.zIndex - a.zIndex);
  elements.layerCount.textContent = String(ordered.length).padStart(2, '0');
  elements.layerList.innerHTML = ordered
    .map((card, index) => {
      const selected = isSelected(selection, 'card', card.id);
      return `
        <div class="layer-row${selected ? ' is-selected' : ''}${card.hidden ? ' is-hidden' : ''}" data-layer-id="${escapeHtml(card.id)}">
          <button class="layer-focus layer-swatch--${escapeHtml(card.type)}" type="button" data-layer-action="focus" aria-label="聚焦 ${escapeHtml(card.layerName)}">${String(index + 1).padStart(2, '0')}</button>
          <button class="layer-name" type="button" data-layer-action="name">${escapeHtml(card.layerName)}</button>
          <button class="layer-icon" type="button" data-layer-action="visibility" aria-label="${card.hidden ? '显示' : '隐藏'} ${escapeHtml(card.layerName)}">${card.hidden ? '○' : '◉'}</button>
          <button class="layer-icon layer-remove" type="button" data-layer-action="delete" aria-label="删除 ${escapeHtml(card.layerName)}">×</button>
        </div>
      `;
    })
    .join('');

  elements.minimapCards.innerHTML = workspace.cards
    .filter((card) => !card.hidden)
    .map(
      (card) => `<span class="minimap-card minimap-card--${escapeHtml(card.type)}" style="left:${card.x / 12}px;top:${card.y / 12}px;width:${Math.max(10, card.width / 12)}px;height:${Math.max(7, card.height / 12)}px"></span>`,
    )
    .join('');
}

export function applyViewport(elements, viewport) {
  const { panX, panY, zoom } = viewport;
  elements.world.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  elements.grid.style.backgroundPosition = `${panX}px ${panY}px`;
  elements.grid.style.backgroundSize = `${24 * zoom}px ${24 * zoom}px`;
  elements.zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  elements.minimapViewport.style.transform = `translate(${Math.max(4, 18 - panX / 40)}px, ${Math.max(4, 13 - panY / 40)}px)`;
}

export function renderWorkspace(elements, workspace, selection) {
  renderCards(elements, workspace, selection);
  renderConnections(elements, workspace, selection);
  renderLayers(elements, workspace, selection);
  applyViewport(elements, workspace.viewport);
}
