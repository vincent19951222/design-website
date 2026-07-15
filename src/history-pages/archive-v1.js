const practices = [
  ['01', 'Observe', 'Collect the constraint before choosing the form.'],
  ['02', 'Build', 'Make one honest version that can be used and tested.'],
  ['03', 'Reflect', 'Name what changed so the next version starts wiser.'],
];

export function renderArchiveV1(main) {
  main.innerHTML = `
    <section class="archive-v1-hero" aria-labelledby="archive-v1-title">
      <div class="archive-v1-hero__copy">
        <p class="history-kicker" data-history-version="01">INTERFACE ARCHIVE / VERSION 01</p>
        <h1 id="archive-v1-title">A practice before the system.</h1>
        <p class="archive-v1-hero__lead">An early direction built from field notes, small experiments, and the patience to revise.</p>
      </div>
      <p class="archive-v1-note" aria-label="Margin note">keep the question visible</p>
    </section>
    <section class="archive-v1-practices" aria-labelledby="archive-v1-practices-title">
      <header><p class="history-kicker">WORKING RHYTHM</p><h2 id="archive-v1-practices-title">Three moves, repeated.</h2></header>
      <div class="archive-v1-practices__grid">
        ${practices.map(([number, title, text]) => `<article data-history-practice><span>${number}</span><h3>${title}</h3><p>${text}</p></article>`).join('')}
      </div>
    </section>
    <section class="archive-v1-index" aria-labelledby="archive-v1-index-title">
      <p class="history-kicker">SELECTED EXPERIMENTS</p>
      <h2 id="archive-v1-index-title">A loose index of useful attempts.</h2>
      <ol>
        <li><span>Field map</span><small>Questions arranged before answers</small></li>
        <li><span>Reading trail</span><small>Sources connected to decisions</small></li>
        <li><span>Reflection sheet</span><small>What worked, what moved, what remains</small></li>
      </ol>
    </section>
    <footer class="history-closing"><p>Version 01 favored intuition, paper, and visible process.</p></footer>`;
  return () => {};
}
