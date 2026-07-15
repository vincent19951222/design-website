const rails = [
  ['OBSERVE', 'Frame the situation', 'Questions, limits, references'],
  ['BUILD', 'Test the smallest form', 'Working version, direct feedback'],
  ['REFLECT', 'Keep the useful signal', 'Evidence, revision, next move'],
];

export function renderArchiveV2(main) {
  main.innerHTML = `
    <section class="archive-v2-hero" aria-labelledby="archive-v2-title">
      <div class="archive-v2-hero__meta"><p data-history-version="02">SYSTEM ARCHIVE / 02</p><span>STATUS: OPEN</span></div>
      <h1 id="archive-v2-title">A clearer system for <em>unfinished work.</em></h1>
      <p class="archive-v2-hero__lead">The second direction traded loose notes for a visible operating rhythm without hiding the human decisions inside it.</p>
    </section>
    <section class="archive-v2-rails" aria-label="Learning system rhythm">
      ${rails.map(([label, title, detail], index) => `<article data-system-rail><span>0${index + 1} / ${label}</span><h2>${title}</h2><p>${detail}</p></article>`).join('')}
    </section>
    <section class="archive-v2-index" aria-labelledby="archive-v2-index-title">
      <header><p>ACTIVE STUDIES</p><h2 id="archive-v2-index-title">Work stays visible while it changes.</h2></header>
      <div class="archive-v2-index__rows">
        <article><span>01</span><h3>Reference map</h3><p>Sources connected to live questions.</p><strong>OBSERVING</strong></article>
        <article><span>02</span><h3>Prototype log</h3><p>Small versions with explicit tests.</p><strong>BUILDING</strong></article>
        <article><span>03</span><h3>Method notes</h3><p>Lessons retained after the result.</p><strong>REFLECTING</strong></article>
      </div>
    </section>
    <footer class="history-closing"><p>Version 02 made the operating system visible, but kept the work personal and revisable.</p></footer>`;
  return () => {};
}
