import { dashboardNode } from './dashboard-controls.js';

export function createDashboardError(root, message = 'This dashboard is unavailable.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('dashboard-document');
  const main = dashboardNode(documentRef, 'main', 'dashboard-error');
  const back = dashboardNode(documentRef, 'a', 'dashboard-back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  main.append(
    back,
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', 'APP / UNAVAILABLE'),
    dashboardNode(documentRef, 'h1', '', 'Dashboard unavailable'),
    dashboardNode(documentRef, 'p', '', message),
  );
  root.replaceChildren(main);
  return {
    getSnapshot: () => ({ status: 'error' }),
    destroy() {
      root.replaceChildren();
      documentRef.body.classList.remove('dashboard-document');
    },
  };
}

export function createDashboardShell(root, page) {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('dashboard-document');
  const skip = dashboardNode(documentRef, 'a', 'dashboard-skip', 'Skip to dashboard');
  skip.href = '#dashboard-main';
  const masthead = dashboardNode(documentRef, 'header', 'dashboard-masthead');
  const back = dashboardNode(documentRef, 'a', 'dashboard-back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  masthead.append(back, dashboardNode(documentRef, 'span', 'dashboard-marker', 'APP / LOCAL'));
  const header = dashboardNode(documentRef, 'header', 'dashboard-hero');
  header.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', page.eyebrow),
    dashboardNode(documentRef, 'h1', 'dashboard-title', page.title),
    dashboardNode(documentRef, 'p', 'dashboard-summary', page.summary),
  );
  const cover = dashboardNode(documentRef, 'img', 'dashboard-cover');
  cover.src = page.cover.src;
  cover.alt = page.cover.alt;
  cover.addEventListener('error', () => {
    cover.replaceWith(dashboardNode(documentRef, 'span', 'dashboard-image-fallback', 'Image unavailable'));
  }, { once: true });
  header.append(cover);
  const main = dashboardNode(documentRef, 'main', 'dashboard-main');
  main.id = 'dashboard-main';
  main.tabIndex = -1;
  main.dataset.testid = 'dashboard-page';
  const live = dashboardNode(documentRef, 'p', 'dashboard-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  root.replaceChildren(skip, masthead, header, main, live);
  return {
    refs: { main, live },
    getSnapshot: () => ({ status: 'ready', routeId: page.routeId }),
    destroy() {
      root.replaceChildren();
      documentRef.body.classList.remove('dashboard-document');
    },
  };
}
