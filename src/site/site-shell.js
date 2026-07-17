const ROUTE_IDS = Object.freeze(['home', 'works', 'system']);

export function renderSiteShell(root) {
  root.innerHTML = `
    <div class="site-shell" data-site-shell>
      <div class="site-pages">
        <section class="site-page site-page--home" data-site-page="home" aria-hidden="true" hidden></section>
        <section class="site-page site-page--works" data-site-page="works" aria-hidden="true" hidden></section>
        <section class="site-page site-page--system" data-site-page="system" aria-hidden="true" hidden></section>
      </div>
      <div data-site-navigation-host></div>
      <p class="site-announcer" data-site-announcer aria-live="polite"></p>
    </div>
  `;
  return {
    shell: root.querySelector('[data-site-shell]'),
    navigationHost: root.querySelector('[data-site-navigation-host]'),
    announcer: root.querySelector('[data-site-announcer]'),
    slots: Object.fromEntries(ROUTE_IDS.map((id) => [
      id,
      root.querySelector(`[data-site-page="${id}"]`),
    ])),
  };
}

export function createSiteShell({
  slots,
  factories,
  onMountError = () => {},
} = {}) {
  let currentRoute = null;
  let destroyed = false;
  const records = Object.fromEntries(ROUTE_IDS.map((id) => [id, {
    mounted: false,
    active: false,
    controller: null,
    error: null,
  }]));

  const setSlotActive = (id, active) => {
    const element = slots[id];
    const record = records[id];
    element.hidden = !active;
    element.inert = !active;
    element.setAttribute('aria-hidden', String(!active));
    record.active = active;
    record.controller?.setActive?.(active);
  };

  const mount = (id) => {
    const record = records[id];
    if (record.mounted) return record;
    record.mounted = true;
    try {
      record.controller = factories[id](slots[id]) ?? null;
    } catch (error) {
      record.error = error;
      onMountError(id, error, slots[id]);
    }
    return record;
  };

  return {
    activate(routeId) {
      if (destroyed || !ROUTE_IDS.includes(routeId) || routeId === currentRoute) return false;
      mount(routeId);
      for (const id of ROUTE_IDS) setSlotActive(id, id === routeId);
      currentRoute = routeId;
      return true;
    },
    getController(routeId) {
      return records[routeId]?.controller ?? null;
    },
    getSnapshot() {
      return {
        currentRoute,
        slots: Object.fromEntries(ROUTE_IDS.map((id) => [id, {
          mounted: records[id].mounted,
          active: records[id].active,
          failed: records[id].error !== null,
        }])),
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      ROUTE_IDS.forEach((id) => records[id].controller?.destroy?.());
    },
  };
}
