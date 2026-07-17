import { createLaunchProgress } from './launch-transition.js';
import { createDesktop } from './desktop.js';
import { createExitTransition } from './exit-transition.js';
import { createHomeLoop } from './home-loop.js';
import { appendTerminalLine, createTerminalSequence, TERMINAL_LINES } from './terminal.js';
import { createZoomTransition } from './zoom-transition.js';

export const HOME_STATES = Object.freeze({
  INTRO_TYPING: 'introTyping',
  INTRO_READY: 'introReady',
  LAUNCHING: 'launching',
  ZOOMING_IN: 'zoomingIn',
  DESKTOP: 'desktop',
  EXITING: 'exiting',
  GOODBYE: 'goodbye',
  LOOP_TYPING: 'loopTyping',
  LOOP_READY: 'loopReady',
  LOOPING_BACK: 'loopingBack',
});

export const HOME_EVENTS = Object.freeze({
  SKIP_INTRO: 'SKIP_INTRO',
  INTRO_COMPLETE: 'INTRO_COMPLETE',
  LAUNCH: 'LAUNCH',
  LAUNCH_COMPLETE: 'LAUNCH_COMPLETE',
  ZOOM_COMPLETE: 'ZOOM_COMPLETE',
  EXIT_START: 'EXIT_START',
  EXIT_REWIND: 'EXIT_REWIND',
  EXIT_COMPLETE: 'EXIT_COMPLETE',
  LOOP_REQUEST: 'LOOP_REQUEST',
  LOOP_TERMINAL_COMPLETE: 'LOOP_TERMINAL_COMPLETE',
  LOOP_CONFIRM: 'LOOP_CONFIRM',
  LOOP_COMPLETE: 'LOOP_COMPLETE',
});

export const VISITED_KEY = 'learning-rebuild.home.visited.v1';

export function transitionHomeState(state, event) {
  if (
    state === HOME_STATES.INTRO_TYPING &&
    (event === HOME_EVENTS.SKIP_INTRO || event === HOME_EVENTS.INTRO_COMPLETE)
  ) {
    return HOME_STATES.INTRO_READY;
  }
  if (state === HOME_STATES.INTRO_READY && event === HOME_EVENTS.LAUNCH) {
    return HOME_STATES.LAUNCHING;
  }
  if (state === HOME_STATES.LAUNCHING && event === HOME_EVENTS.LAUNCH_COMPLETE) {
    return HOME_STATES.ZOOMING_IN;
  }
  if (state === HOME_STATES.ZOOMING_IN && event === HOME_EVENTS.ZOOM_COMPLETE) {
    return HOME_STATES.DESKTOP;
  }
  if (state === HOME_STATES.DESKTOP && event === HOME_EVENTS.EXIT_START) {
    return HOME_STATES.EXITING;
  }
  if (state === HOME_STATES.EXITING && event === HOME_EVENTS.EXIT_REWIND) {
    return HOME_STATES.DESKTOP;
  }
  if (state === HOME_STATES.EXITING && event === HOME_EVENTS.EXIT_COMPLETE) {
    return HOME_STATES.GOODBYE;
  }
  if (state === HOME_STATES.GOODBYE && event === HOME_EVENTS.EXIT_REWIND) {
    return HOME_STATES.EXITING;
  }
  if (state === HOME_STATES.GOODBYE && event === HOME_EVENTS.LOOP_REQUEST) {
    return HOME_STATES.LOOP_TYPING;
  }
  if (
    state === HOME_STATES.LOOP_TYPING &&
    event === HOME_EVENTS.LOOP_TERMINAL_COMPLETE
  ) {
    return HOME_STATES.LOOP_READY;
  }
  if (state === HOME_STATES.LOOP_READY && event === HOME_EVENTS.LOOP_CONFIRM) {
    return HOME_STATES.LOOPING_BACK;
  }
  if (state === HOME_STATES.LOOPING_BACK && event === HOME_EVENTS.LOOP_COMPLETE) {
    return HOME_STATES.DESKTOP;
  }
  return state;
}

export function transitionHomeStateWithEffect(
  state,
  event,
  onStateChange = () => {},
) {
  const next = transitionHomeState(state, event);
  if (next !== state) onStateChange(next, state);
  return next;
}

export function readVisited(storage) {
  try {
    return storage?.getItem(VISITED_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeVisited(storage) {
  try {
    storage?.setItem(VISITED_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

export function renderHomeShell(root) {
  root.innerHTML = `
    <main class="home-experience" data-testid="home-experience" data-home-state="introTyping">
      <section class="home-hero" data-home-hero>
        <p class="home-eyebrow">LOCAL LEARNING ENVIRONMENT / 03</p>
        <section class="macbook-stage" aria-label="Learning OS startup">
          <div class="macbook" data-testid="macbook">
            <div class="macbook__lid">
              <div class="macbook__screen" data-macbook-screen>
                <span class="macbook__notch" aria-hidden="true"></span>
                <section class="terminal" data-testid="terminal" aria-label="Startup terminal">
                  <div class="terminal__chrome" aria-hidden="true">
                    <span></span><span></span><span></span>
                    <strong>learning-os — zsh</strong>
                  </div>
                  <div class="terminal__body">
                    <div data-terminal-lines role="log" aria-live="polite"></div>
                    <button class="launch-cta" type="button" data-action="launch" hidden>
                      Press Enter to launch
                    </button>
                    <div class="launch-progress" data-launch-progress hidden>
                      <div class="launch-progress__label">
                        <span>launching learning-os</span>
                        <output data-progress-output>0 / 12</output>
                      </div>
                      <div
                        class="launch-progress__track"
                        role="progressbar"
                        aria-label="Launching learning OS"
                        aria-valuemin="0"
                        aria-valuemax="12"
                        aria-valuenow="0"
                        data-progress-track
                      >
                        ${Array.from(
                          { length: 12 },
                          (_, index) => `<span data-progress-step="${index + 1}"></span>`,
                        ).join('')}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
            <div class="macbook__hinge" aria-hidden="true"></div>
            <div class="macbook__base" aria-hidden="true"></div>
            <div class="macbook__shadow" aria-hidden="true"></div>
          </div>
        </section>
      </section>
      <div class="zoom-overlay" data-zoom-overlay aria-hidden="true"></div>
      <div class="desktop-host" data-desktop-host hidden></div>
      <button
        class="exit-cue"
        type="button"
        data-exit-cue
        aria-label="Start closing the learning session"
        hidden
      >
        <span>Scroll to close session</span>
        <span aria-hidden="true">↓</span>
      </button>
      <section class="exit-scene" data-exit-scene hidden aria-label="Close learning session">
        <div class="exit-sticky" data-exit-sticky>
          <div class="exit-macbook" data-exit-macbook aria-label="Learning OS session complete">
            <div class="exit-macbook__lid">
              <div class="exit-macbook__screen" data-exit-screen>
                <div class="exit-screen-blue" aria-hidden="true"></div>
                <section
                  class="goodbye-content"
                  data-goodbye-content
                  aria-labelledby="goodbye-title"
                  aria-hidden="true"
                >
                  <p>LEARNING OS / SESSION</p>
                  <h1 id="goodbye-title">SESSION COMPLETE</h1>
                  <p>Pause, reset, and begin another learning loop.</p>
                </section>
                <section class="loop-terminal" data-loop-terminal hidden aria-label="Restart terminal">
                  <div class="loop-terminal__chrome" aria-hidden="true">
                    <span></span><span></span><span></span><strong>learning-os — restart</strong>
                  </div>
                  <div class="loop-terminal__body">
                    <div data-loop-terminal-lines role="log" aria-live="polite"></div>
                    <button type="button" data-loop-return hidden>Press Enter to return</button>
                  </div>
                </section>
              </div>
            </div>
            <div class="exit-macbook__hinge" aria-hidden="true"></div>
            <div class="exit-macbook__base" aria-hidden="true"></div>
          </div>
          <div class="exit-actions" data-exit-actions>
            <button type="button" data-back-to-start disabled>Back to Start</button>
            <p>Continue scrolling to restart</p>
          </div>
        </div>
      </section>
      <div class="loop-overlay" data-loop-overlay aria-hidden="true"></div>
      <p class="sr-only" data-loop-live-region aria-live="polite"></p>
    </main>
  `;

  return {
    app: root.querySelector('[data-testid="home-experience"]'),
    hero: root.querySelector('[data-home-hero]'),
    macbook: root.querySelector('[data-testid="macbook"]'),
    screen: root.querySelector('[data-macbook-screen]'),
    terminal: root.querySelector('[data-testid="terminal"]'),
    overlay: root.querySelector('[data-zoom-overlay]'),
    desktopHost: root.querySelector('[data-desktop-host]'),
    terminalLines: root.querySelector('[data-terminal-lines]'),
    launchButton: root.querySelector('[data-action="launch"]'),
    progress: root.querySelector('[data-launch-progress]'),
    progressTrack: root.querySelector('[data-progress-track]'),
    progressOutput: root.querySelector('[data-progress-output]'),
    progressSteps: [...root.querySelectorAll('[data-progress-step]')],
    exitCue: root.querySelector('[data-exit-cue]'),
    exitScene: root.querySelector('[data-exit-scene]'),
    exitSticky: root.querySelector('[data-exit-sticky]'),
    exitMacbook: root.querySelector('[data-exit-macbook]'),
    exitScreen: root.querySelector('[data-exit-screen]'),
    goodbyeContent: root.querySelector('[data-goodbye-content]'),
    exitActions: root.querySelector('[data-exit-actions]'),
    backButton: root.querySelector('[data-back-to-start]'),
    loopTerminal: root.querySelector('[data-loop-terminal]'),
    loopTerminalLines: root.querySelector('[data-loop-terminal-lines]'),
    loopReturn: root.querySelector('[data-loop-return]'),
    loopOverlay: root.querySelector('[data-loop-overlay]'),
    liveRegion: root.querySelector('[data-loop-live-region]'),
  };
}

export function createHomeApp(root, options = {}) {
  const elements = renderHomeShell(root);
  let storage = options.storage;
  if (storage === undefined) {
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
  }
  const reducedMotion =
    options.reducedMotion ?? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const onStateChange = options.onStateChange ?? (() => {});
  let state = HOME_STATES.INTRO_TYPING;
  let siteActive = true;
  let destroyed = false;
  let autoLaunchTimer = null;
  let launchProgress = null;
  let zoomTransition = null;
  let exitTransition = null;
  let homeLoop = null;
  let desktop = null;

  const setState = (next) => {
    const previous = state;
    state = next;
    elements.app.dataset.homeState = state;
    onStateChange(state, previous);
  };

  const applyHomeEvent = (event) => {
    const next = transitionHomeState(state, event);
    if (next === state) return false;
    setState(next);
    return true;
  };

  const mountDesktop = () => {
    elements.desktopHost.replaceChildren();
    desktop = createDesktop(elements.desktopHost, {
      ...options.desktopOptions,
      reducedMotion: options.desktopOptions?.reducedMotion ?? reducedMotion,
    });
    return desktop;
  };

  const onExitStart = () => {
    if (!applyHomeEvent(HOME_EVENTS.EXIT_START)) return false;
    elements.exitCue.hidden = true;
    desktop?.setInteractive(false);
    return true;
  };

  const onExitRewind = (phase) => {
    elements.goodbyeContent.setAttribute('aria-hidden', 'true');
    homeLoop?.setGoodbyeActive(false);
    if (phase === 'exiting') {
      return applyHomeEvent(HOME_EVENTS.EXIT_REWIND);
    }
    if (!applyHomeEvent(HOME_EVENTS.EXIT_REWIND)) return false;
    elements.exitCue.hidden = false;
    desktop?.setInteractive(siteActive);
    return true;
  };

  const onExitComplete = () => {
    if (!applyHomeEvent(HOME_EVENTS.EXIT_COMPLETE)) return false;
    elements.goodbyeContent.setAttribute('aria-hidden', 'false');
    elements.liveRegion.textContent =
      'Session complete. You can begin another learning loop.';
    homeLoop?.setGoodbyeActive(true);
    return true;
  };

  const enterReady = (event) => {
    const next = transitionHomeState(state, event);
    if (next === state) return false;
    setState(next);
    elements.launchButton.hidden = false;
    writeVisited(storage);
    return true;
  };

  const terminalSequence = createTerminalSequence({
    lines: TERMINAL_LINES,
    onReveal: (line) => appendTerminalLine(elements.terminalLines, line),
    onComplete: () => enterReady(HOME_EVENTS.INTRO_COMPLETE),
  });

  const finishIntro = () => {
    if (state !== HOME_STATES.INTRO_TYPING) return false;
    terminalSequence.finish();
    return true;
  };

  const clearAutoLaunch = () => {
    if (autoLaunchTimer === null) return;
    window.clearTimeout(autoLaunchTimer);
    autoLaunchTimer = null;
  };

  const requestLaunch = () => {
    clearAutoLaunch();
    const next = transitionHomeState(state, HOME_EVENTS.LAUNCH);
    if (next === state) return false;
    setState(next);
    elements.launchButton.disabled = true;
    elements.launchButton.hidden = true;
    elements.terminalLines.querySelector('.terminal-cursor')?.remove();
    appendTerminalLine(elements.terminalLines, {
      type: 'output',
      prompt: '',
      prefix: '→',
      text: 'launching secure session...',
      showCursor: false,
    });
    elements.progress.hidden = false;
    launchProgress = createLaunchProgress({
      onStep(step) {
        elements.progressTrack.setAttribute('aria-valuenow', String(step));
        elements.progressOutput.value = `${step} / 12`;
        elements.progressSteps.forEach((cell, index) => {
          cell.classList.toggle('is-filled', index < step);
        });
      },
      onComplete() {
        elements.app.dataset.launchComplete = 'true';
        elements.app.dispatchEvent(
          new CustomEvent('home:launch-complete', { bubbles: true }),
        );
      },
      intervalMs: reducedMotion ? 10 : 80,
    });
    launchProgress.start();
    return true;
  };

  const onMacBookClick = () => {
    if (siteActive) finishIntro();
  };
  const onLaunchClick = (event) => {
    event.stopPropagation();
    if (siteActive) requestLaunch();
  };
  const onExitCueClick = () => {
    if (!siteActive || state !== HOME_STATES.DESKTOP) return;
    const rect = elements.exitScene.getBoundingClientRect();
    const distance = Math.max(0, rect.height - window.innerHeight);
    window.scrollTo({
      top: window.scrollY + rect.top + distance,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };
  const onKeyDown = (event) => {
    if (!siteActive) return;
    if (state === HOME_STATES.INTRO_TYPING) {
      if (event.key !== 'Enter') finishIntro();
      return;
    }
    if (state === HOME_STATES.INTRO_READY && event.key === 'Enter') {
      event.preventDefault();
      requestLaunch();
    }
    if (state === HOME_STATES.LOOP_READY && event.key === 'Enter') {
      event.preventDefault();
      homeLoop.confirm();
    }
  };

  const onLaunchComplete = () => {
    if (elements.app.dataset.launchComplete !== 'true') return false;
    const next = transitionHomeState(state, HOME_EVENTS.LAUNCH_COMPLETE);
    if (next === state) return false;
    setState(next);
    mountDesktop();
    zoomTransition = createZoomTransition({
      root: elements.app,
      wrapper: elements.macbook,
      screen: elements.screen,
      reducedMotion,
      onCovered() {
        elements.hero.hidden = true;
        elements.desktopHost.hidden = false;
      },
      onComplete() {
        elements.app.dispatchEvent(
          new CustomEvent('home:zoom-complete', { bubbles: true }),
        );
      },
    });
    return zoomTransition.start();
  };

  const onZoomComplete = () => {
    const next = transitionHomeState(state, HOME_EVENTS.ZOOM_COMPLETE);
    if (next === state) return false;
    setState(next);
    zoomTransition?.destroy();
    desktop?.setInteractive(siteActive);
    elements.exitCue.hidden = false;
    exitTransition = createExitTransition({
      root: elements.app,
      scene: elements.exitScene,
      screen: elements.exitScreen,
      desktopHost: elements.desktopHost,
      reducedMotion,
      onStart: onExitStart,
      onRewind: onExitRewind,
      onComplete: onExitComplete,
    });
    exitTransition.activate();
    exitTransition.setActive(siteActive);
    return true;
  };

  homeLoop = createHomeLoop({
    sticky: elements.exitSticky,
    goodbyeContent: elements.goodbyeContent,
    terminal: elements.loopTerminal,
    terminalLines: elements.loopTerminalLines,
    backButton: elements.backButton,
    returnButton: elements.loopReturn,
    overlay: elements.loopOverlay,
    liveRegion: elements.liveRegion,
    reducedMotion,
    onRequest() {
      if (!applyHomeEvent(HOME_EVENTS.LOOP_REQUEST)) return;
      exitTransition?.setLocked(true);
    },
    onTerminalComplete() {
      applyHomeEvent(HOME_EVENTS.LOOP_TERMINAL_COMPLETE);
    },
    onConfirm() {
      applyHomeEvent(HOME_EVENTS.LOOP_CONFIRM);
    },
    onReturnCovered() {
      desktop?.destroy();
      desktop = null;
      elements.desktopHost.replaceChildren();
      exitTransition?.reset();
      exitTransition?.setLocked(true);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      mountDesktop();
      desktop.setInteractive(false);
    },
    onComplete() {
      if (!applyHomeEvent(HOME_EVENTS.LOOP_COMPLETE)) return;
      homeLoop.reset();
      exitTransition?.setLocked(false);
      desktop?.setInteractive(siteActive);
      if (siteActive) desktop?.focusSurface();
      elements.exitCue.hidden = false;
    },
  });

  elements.macbook.addEventListener('click', onMacBookClick);
  elements.launchButton.addEventListener('click', onLaunchClick);
  elements.exitCue.addEventListener('click', onExitCueClick);
  elements.app.addEventListener('home:launch-complete', onLaunchComplete);
  elements.app.addEventListener('home:zoom-complete', onZoomComplete);
  root.ownerDocument.addEventListener('keydown', onKeyDown);
  onStateChange(state, null);
  if (readVisited(storage)) {
    terminalSequence.finish();
    autoLaunchTimer = window.setTimeout(requestLaunch, 700);
  } else if (reducedMotion) {
    terminalSequence.finish();
  } else {
    terminalSequence.start();
  }

  return {
    getState: () => state,
    setActive(nextActive) {
      if (destroyed) return false;
      const normalized = Boolean(nextActive);
      if (normalized === siteActive) return false;
      siteActive = normalized;
      exitTransition?.setActive(siteActive);
      homeLoop?.setActive(siteActive);
      if (siteActive) exitTransition?.remeasure();
      desktop?.setInteractive(siteActive && state === HOME_STATES.DESKTOP);
      return true;
    },
    finishIntro,
    startLaunch: requestLaunch,
    seekZoom: (progress) => zoomTransition?.seek(progress) ?? false,
    finishZoom: () => zoomTransition?.finish() ?? false,
    seekExit: (progress) => exitTransition?.seek(progress) ?? false,
    finishExit: () => exitTransition?.finish() ?? false,
    finishLoopTyping: () => homeLoop?.finishTyping() ?? false,
    confirmLoop: () => homeLoop?.confirm() ?? false,
    getExitSnapshot: () =>
      exitTransition?.getSnapshot() ?? {
        active: false,
        progress: 0,
        phase: 'desktop',
        framePending: false,
        geometry: null,
      },
    getLoopSnapshot: () =>
      homeLoop?.getSnapshot() ?? {
        goodbyeActive: false,
        requested: false,
        ready: false,
        confirming: false,
        intent: null,
      },
    seekDesktopStars: (timeMs) => desktop?.seekStars(timeMs) ?? false,
    setDesktopStarPointerForTest: (pointer) => desktop?.setStarPointerForTest(pointer) ?? false,
    getDesktopStarSnapshot: () => desktop?.getStarSnapshot() ?? {
      active: false,
      running: false,
      pointer: { x: 0, y: 0, active: false, pointerType: 'mouse' },
      transientCount: 0,
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearAutoLaunch();
      launchProgress?.cancel();
      zoomTransition?.destroy();
      homeLoop?.destroy();
      exitTransition?.destroy();
      desktop?.destroy();
      terminalSequence.cancel();
      elements.macbook.removeEventListener('click', onMacBookClick);
      elements.launchButton.removeEventListener('click', onLaunchClick);
      elements.exitCue.removeEventListener('click', onExitCueClick);
      elements.app.removeEventListener('home:launch-complete', onLaunchComplete);
      elements.app.removeEventListener('home:zoom-complete', onZoomComplete);
      root.ownerDocument.removeEventListener('keydown', onKeyDown);
    },
  };
}
