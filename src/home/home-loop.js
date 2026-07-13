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
