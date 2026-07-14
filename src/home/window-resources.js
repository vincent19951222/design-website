const RESOURCE_DEFINITIONS = Object.freeze({
  'learning-notes': Object.freeze({
    type: 'template',
    title: 'Learning Notes',
    preferredSize: Object.freeze({ width: 560, height: 400 }),
  }),
  'project-library': Object.freeze({
    type: 'folder',
    title: 'Project Library',
    preferredSize: Object.freeze({ width: 620, height: 430 }),
  }),
  'canvas-lab': Object.freeze({
    type: 'iframe',
    title: 'Canvas Lab',
    resourceUrl: '/infinite-canvas.html',
    preferredSize: Object.freeze({ width: 700, height: 520 }),
  }),
  'reading-list': Object.freeze({
    type: 'template',
    title: 'Reading List',
    preferredSize: Object.freeze({ width: 560, height: 400 }),
  }),
  'practice-archive': Object.freeze({
    type: 'folder',
    title: 'Practice Archive',
    preferredSize: Object.freeze({ width: 560, height: 390 }),
  }),
});

export function getWindowResource(id, baseUrl) {
  const definition = RESOURCE_DEFINITIONS[id];
  if (!definition) return null;

  const resource = {
    ...definition,
    id,
    preferredSize: { ...definition.preferredSize },
  };

  if (definition.type === 'iframe') {
    try {
      resource.resourceUrl = new URL(definition.resourceUrl, baseUrl).href;
    } catch {
      return null;
    }
    resource.externalUrl = resource.resourceUrl;
    resource.dedupeKey = `iframe:${resource.resourceUrl}`;
  } else {
    resource.dedupeKey = `${definition.type}:${id}`;
    resource.templateId = id;
  }

  return resource;
}

function renderLearningNotes() {
  return `
    <article class="window-sheet">
      <p class="window-sheet__meta">Learning log · today</p>
      <h2>Learning Notes</h2>
      <p>Small observations, kept useful.</p>
      <ul>
        <li>Separate interaction state from visual presentation.</li>
        <li>Test coordinate rules with pure functions first.</li>
        <li>Prefer one clear event result over hidden side effects.</li>
      </ul>
      <p class="window-sheet__next"><strong>Next:</strong> verify one behavior at a time.</p>
    </article>
  `;
}

function renderReadingList() {
  return `
    <section class="window-reading-list" aria-label="Reading list">
      <h2>Reading List</h2>
      <ul>
        <li><span>Pointer events and capture</span><small>reading</small></li>
        <li><span>Accessible desktop interactions</span><small>queued</small></li>
        <li><span>Testing responsive geometry</span><small>reviewed</small></li>
      </ul>
    </section>
  `;
}

function renderProjectLibrary() {
  return `
    <section class="window-folder" aria-label="Project Library items">
      <button type="button" data-win="learning-notes"><span>NOTE</span>Learning Notes</button>
      <button type="button" data-win="reading-list"><span>LIST</span>Reading List</button>
      <button type="button" data-win="practice-archive"><span>DIR</span>Practice Archive</button>
      <button type="button" data-href="https://example.com/learning-reference"><span>LINK</span>Learning Reference</button>
      <button type="button" data-goto="works"><span>GO</span>Works Portfolio</button>
    </section>
  `;
}

function renderPracticeArchive() {
  return `
    <section class="window-folder" aria-label="Practice Archive items">
      <div class="window-folder__static"><span>01</span>Coordinate exercises</div>
      <div class="window-folder__static"><span>02</span>Interaction notes</div>
      <div class="window-folder__static"><span>03</span>Visual comparisons</div>
    </section>
  `;
}

function renderCanvas(resource) {
  return `
    <div class="desktop-window__iframe-shell">
      <p class="desktop-window__iframe-status" data-iframe-status role="status">
        Loading Canvas Lab…
      </p>
      <iframe
        class="desktop-window__iframe"
        title="Canvas Lab"
        src="${resource.resourceUrl}"
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
      ></iframe>
    </div>
  `;
}

export function renderWindowResourceContent(resource) {
  if (!resource) return '';
  if (resource.id === 'learning-notes') return renderLearningNotes();
  if (resource.id === 'reading-list') return renderReadingList();
  if (resource.id === 'project-library') return renderProjectLibrary();
  if (resource.id === 'practice-archive') return renderPracticeArchive();
  if (resource.id === 'canvas-lab') return renderCanvas(resource);
  return '';
}
