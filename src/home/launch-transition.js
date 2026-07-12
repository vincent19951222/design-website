export const LAUNCH_STEP_COUNT = 12;

export function createLaunchProgress({ onStep, onComplete, intervalMs = 80 }) {
  let timer = null;
  let step = 0;
  let started = false;
  let cancelled = false;
  let completed = false;

  const tick = () => {
    if (cancelled || completed) return;
    step += 1;
    onStep(step);
    if (step >= LAUNCH_STEP_COUNT) {
      completed = true;
      timer = null;
      onComplete();
      return;
    }
    timer = setTimeout(tick, intervalMs);
  };

  return {
    start() {
      if (started || cancelled || completed) return;
      started = true;
      timer = setTimeout(tick, intervalMs);
    },
    cancel() {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
      timer = null;
    },
  };
}
