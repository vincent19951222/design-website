function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function isAllowedSiteMessage(event, iframe, origin) {
  return event.origin === origin
    && event.source === iframe.contentWindow
    && isPlainObject(event.data)
    && event.data.type === 'site:navigate'
    && event.data.route === 'works';
}

export function createSiteIframeBridge({
  windowRef = window,
  iframe,
  onNavigate = () => {},
} = {}) {
  let destroyed = false;
  const onMessage = (event) => {
    if (!isAllowedSiteMessage(event, iframe, windowRef.location.origin)) return;
    onNavigate('works');
  };
  windowRef.addEventListener('message', onMessage);
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      windowRef.removeEventListener('message', onMessage);
    },
  };
}
