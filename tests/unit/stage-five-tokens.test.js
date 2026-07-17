import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => fs.readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('Stage 5 foundational tokens', () => {
  it('defines every approved shared token once', () => {
    const css = read('src/styles/tokens.css');
    const required = [
      '--site-navy',
      '--site-blue',
      '--site-yellow',
      '--site-red',
      '--site-paper',
      '--site-cream',
      '--site-ink',
      '--site-muted',
      '--site-line',
      '--site-font-display',
      '--site-font-body',
      '--site-font-mono',
      '--site-radius-pill',
      '--site-shadow-floating',
      '--site-focus-ring',
    ];
    required.forEach((name) => {
      expect(css.match(new RegExp(`${name.replaceAll('-', '\\-')}\\s*:`, 'g'))).toHaveLength(1);
    });
  });

  it('keeps the reference personal override empty', () => {
    expect(read('src/styles/tokens.personal.css')).not.toMatch(/--site-[a-z-]+\s*:/);
  });

  it('loads tokens before both the integrated site and standalone Canvas styles', () => {
    for (const path of ['src/site/main.js', 'src/main.js']) {
      const source = read(path);
      expect(source.indexOf("styles/tokens.css")).toBeGreaterThanOrEqual(0);
      expect(source.indexOf("styles/tokens.personal.css")).toBeGreaterThan(
        source.indexOf("styles/tokens.css"),
      );
    }
  });

  it('maps safe Home, Works, and Canvas foundations to the shared layer', () => {
    expect(read('src/home/home.css')).toContain('var(--site-font-body)');
    expect(read('src/home/home.css')).toContain('var(--site-navy)');
    expect(read('src/home/exit-transition.css')).toContain('var(--site-blue)');
    expect(read('src/works/works.css')).toContain('--works-ink: var(--site-navy)');
    expect(read('src/styles/canvas.css')).toContain('var(--site-font-body)');
    expect(read('src/styles/canvas.css')).toContain('var(--site-focus-ring)');
  });
});
