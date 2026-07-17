import { appendTerminalLine, createTerminalSequence } from './terminal.js';

export const LOOP_WHEEL_THRESHOLD = 96;
export const LOOP_TOUCH_THRESHOLD = 48;
export const LOOP_INPUT_WINDOW_MS = 600;

export const LOOP_TERMINAL_LINES = Object.freeze([
  {
    type: 'cmd',
    prompt: '~',
    prefix: '$',
    text: 'learning-os restart --fresh',
    showCursor: false,
    delayBefore: 160,
    delayAfter: 220,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'closing previous workspace — done',
    showCursor: false,
    delayBefore: 90,
    delayAfter: 160,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'clearing transient desktop state — done',
    showCursor: false,
    delayBefore: 90,
    delayAfter: 160,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'mounting a new learning session — done',
    showCursor: false,
    delayBefore: 90,
    delayAfter: 160,
  },
  {
    type: 'gold',
    prompt: '',
    prefix: '✓',
    text: 'ready — press Enter to return',
    showCursor: true,
    delayBefore: 90,
    delayAfter: 0,
  },
]);

export function createLoopIntentTracker({
  wheelThreshold = LOOP_WHEEL_THRESHOLD,
  touchThreshold = LOOP_TOUCH_THRESHOLD,
  inputWindowMs = LOOP_INPUT_WINDOW_MS,
} = {}) {
  let locked = false;
  let wheelDistance = 0;
  let touchStartY = null;
  let lastInputAt = null;

  const expired = (time) => lastInputAt !== null && time - lastInputAt > inputWindowMs;
  const trigger = () => {
    if (locked) return false;
    locked = true;
    return true;
  };

  return {
    addWheel(deltaY, time) {
      if (locked) return false;
      if (expired(time)) wheelDistance = 0;
      lastInputAt = time;
      if (deltaY <= 0) {
        wheelDistance = 0;
        return false;
      }
      wheelDistance = Math.min(wheelThreshold, wheelDistance + deltaY);
      return wheelDistance >= wheelThreshold ? trigger() : false;
    },
    startTouch(clientY, time) {
      if (locked) return false;
      touchStartY = clientY;
      lastInputAt = time;
      return true;
    },
    moveTouch(clientY, time) {
      if (locked || touchStartY === null) return false;
      if (expired(time)) {
        touchStartY = clientY;
        lastInputAt = time;
        return false;
      }
      lastInputAt = time;
      const distance = touchStartY - clientY;
      if (distance < 0) {
        touchStartY = clientY;
        return false;
      }
      return distance >= touchThreshold ? trigger() : false;
    },
    lock() {
      locked = true;
    },
    reset() {
      locked = false;
      wheelDistance = 0;
      touchStartY = null;
      lastInputAt = null;
    },
    getSnapshot() {
      return { locked, wheelDistance, touchStartY, lastInputAt };
    },
  };
}

export function createHomeLoop({
  sticky,
  goodbyeContent,
  terminal,
  terminalLines,
  backButton,
  returnButton,
  overlay,
  liveRegion,
  reducedMotion = false,
  windowRef = window,
  onRequest = () => {},
  onGoodbyeCovered = () => {},
  onTerminalComplete = () => {},
  onConfirm = () => {},
  onReturnCovered = () => {},
  onComplete = () => {},
}) {
  const tracker = createLoopIntentTracker();
  const timers = new Set();
  let siteActive = true;
  let goodbyeActive = false;
  let requested = false;
  let ready = false;
  let confirming = false;
  let destroyed = false;
  let sequence = null;
  let terminalStarted = false;
  let frameId = null;

  const setTimer = (callback, delay) => {
    const id = windowRef.setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return id;
  };

  const startTerminal = () => {
    if (destroyed || terminalStarted) return;
    terminalStarted = true;
    onGoodbyeCovered();
    goodbyeContent.hidden = true;
    terminal.hidden = false;
    terminalLines.replaceChildren();
    sequence = createTerminalSequence({
      lines: reducedMotion
        ? LOOP_TERMINAL_LINES.map((line) => ({ ...line, delayBefore: 10, delayAfter: 10 }))
        : LOOP_TERMINAL_LINES,
      onReveal: (line) => appendTerminalLine(terminalLines, line),
      onComplete() {
        if (destroyed || ready) return;
        ready = true;
        returnButton.hidden = false;
        returnButton.focus({ preventScroll: true });
        onTerminalComplete();
      },
      completionDelay: reducedMotion ? 10 : 240,
    });
    sequence.start();
  };

  const request = () => {
    if (destroyed || !siteActive || !goodbyeActive || requested) return false;
    requested = true;
    tracker.lock();
    backButton.disabled = true;
    sticky.classList.add('is-loop-requested');
    onRequest();
    setTimer(startTerminal, reducedMotion ? 80 : 240);
    return true;
  };

  const confirm = () => {
    if (destroyed || !siteActive || !ready || confirming) return false;
    confirming = true;
    onConfirm();
    overlay.classList.add('is-covering');
    setTimer(() => {
      onReturnCovered();
      frameId = windowRef.requestAnimationFrame(() => {
        frameId = null;
        overlay.classList.remove('is-covering');
        setTimer(onComplete, reducedMotion ? 80 : 180);
      });
    }, reducedMotion ? 80 : 220);
    return true;
  };

  const onBackClick = () => request();
  const onReturnClick = () => confirm();
  const onWheel = (event) => {
    if (!siteActive || !goodbyeActive || requested) return;
    if (tracker.addWheel(event.deltaY, event.timeStamp)) request();
  };
  const onPointerDown = (event) => {
    if (!siteActive || !goodbyeActive || requested || event.pointerType !== 'touch') return;
    if (event.target.closest?.('button, a, input, textarea, select, iframe')) return;
    tracker.startTouch(event.clientY, event.timeStamp);
  };
  const onPointerMove = (event) => {
    if (!siteActive || !goodbyeActive || requested || event.pointerType !== 'touch') return;
    if (tracker.moveTouch(event.clientY, event.timeStamp)) request();
  };

  backButton.addEventListener('click', onBackClick);
  returnButton.addEventListener('click', onReturnClick);
  windowRef.addEventListener('wheel', onWheel, { passive: true });
  sticky.addEventListener('pointerdown', onPointerDown);
  sticky.addEventListener('pointermove', onPointerMove);

  const reset = () => {
    timers.forEach((id) => windowRef.clearTimeout(id));
    timers.clear();
    if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
    frameId = null;
    sequence?.cancel();
    sequence = null;
    tracker.reset();
    goodbyeActive = false;
    requested = false;
    ready = false;
    confirming = false;
    terminalStarted = false;
    sticky.classList.remove('is-loop-requested');
    overlay.classList.remove('is-covering');
    goodbyeContent.hidden = false;
    terminal.hidden = true;
    returnButton.hidden = true;
    backButton.disabled = true;
    terminalLines.replaceChildren();
    goodbyeContent.setAttribute('aria-hidden', 'true');
    liveRegion.textContent = '';
    return true;
  };

  return {
    setActive(nextActive) {
      if (destroyed) return false;
      siteActive = Boolean(nextActive);
      return true;
    },
    setGoodbyeActive(active) {
      goodbyeActive = Boolean(active) && !requested;
      backButton.disabled = !goodbyeActive;
      goodbyeContent.setAttribute('aria-hidden', goodbyeActive ? 'false' : 'true');
      if (goodbyeActive) liveRegion.textContent = 'Session complete. You can restart.';
      return goodbyeActive;
    },
    request,
    finishTyping() {
      if (!requested || ready) return false;
      if (!terminalStarted) startTerminal();
      sequence.finish();
      return true;
    },
    confirm,
    getSnapshot() {
      return {
        siteActive,
        goodbyeActive,
        requested,
        ready,
        confirming,
        intent: tracker.getSnapshot(),
      };
    },
    reset,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      reset();
      backButton.removeEventListener('click', onBackClick);
      returnButton.removeEventListener('click', onReturnClick);
      windowRef.removeEventListener('wheel', onWheel);
      sticky.removeEventListener('pointerdown', onPointerDown);
      sticky.removeEventListener('pointermove', onPointerMove);
    },
  };
}
