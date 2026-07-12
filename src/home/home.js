export const HOME_STATES = Object.freeze({
  INTRO_TYPING: 'introTyping',
  INTRO_READY: 'introReady',
  LAUNCHING: 'launching',
});

export const HOME_EVENTS = Object.freeze({
  SKIP_INTRO: 'SKIP_INTRO',
  INTRO_COMPLETE: 'INTRO_COMPLETE',
  LAUNCH: 'LAUNCH',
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
  return state;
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
