export const TERMINAL_LINES = Object.freeze([
  {
    type: 'cmd',
    prompt: '~',
    prefix: '$',
    text: 'open learning-os',
    showCursor: false,
    delayBefore: 400,
    delayAfter: 600,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'checking local modules...',
    showCursor: false,
    delayBefore: 150,
    delayAfter: 300,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'interface ........ ready',
    showCursor: false,
    delayBefore: 150,
    delayAfter: 300,
  },
  {
    type: 'output',
    prompt: '',
    prefix: '',
    text: 'interaction ...... ready',
    showCursor: false,
    delayBefore: 150,
    delayAfter: 300,
  },
  {
    type: 'blank',
    prompt: '',
    prefix: '',
    text: '',
    showCursor: false,
    delayBefore: 200,
    delayAfter: 0,
  },
  {
    type: 'gold',
    prompt: '',
    prefix: '✓',
    text: 'learning environment online',
    showCursor: true,
    delayBefore: 150,
    delayAfter: 400,
  },
]);

export function appendTerminalLine(container, line) {
  const row = container.ownerDocument.createElement('div');
  row.className = `terminal-line terminal-line--${line.type}`;
  if (line.type === 'blank') row.setAttribute('aria-hidden', 'true');

  if (line.prompt) {
    const prompt = container.ownerDocument.createElement('span');
    prompt.className = 'terminal-line__prompt';
    prompt.textContent = line.prompt;
    row.append(prompt);
  }

  if (line.prefix) {
    const prefix = container.ownerDocument.createElement('span');
    prefix.className = 'terminal-line__prefix';
    prefix.textContent = line.prefix;
    row.append(prefix);
  }

  const text = container.ownerDocument.createElement('span');
  text.className = 'terminal-line__text';
  text.textContent = line.text;
  row.append(text);

  if (line.showCursor) {
    const cursor = container.ownerDocument.createElement('span');
    cursor.className = 'terminal-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    row.append(cursor);
  }

  container.append(row);
  return row;
}

export function createTerminalSequence({ lines, onReveal, onComplete, completionDelay = 600 }) {
  let timer = null;
  let index = 0;
  let started = false;
  let completed = false;

  const complete = () => {
    if (completed) return;
    completed = true;
    timer = null;
    onComplete();
  };

  const revealNext = () => {
    if (completed) return;
    if (index >= lines.length) {
      timer = setTimeout(complete, completionDelay);
      return;
    }

    const line = lines[index];
    timer = setTimeout(() => {
      onReveal(line, index);
      index += 1;
      timer = setTimeout(revealNext, line.delayAfter);
    }, line.delayBefore);
  };

  return {
    start() {
      if (started || completed) return;
      started = true;
      revealNext();
    },
    finish() {
      if (completed) return;
      if (timer !== null) clearTimeout(timer);
      while (index < lines.length) {
        onReveal(lines[index], index);
        index += 1;
      }
      complete();
    },
    cancel() {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      completed = true;
    },
  };
}
