import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STAGE_FOUR_ENTRIES } from './stage-four-entry-manifest.mjs';

function collectFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((item) => {
    const target = path.join(directory, item.name);
    return item.isDirectory() ? collectFiles(target) : [target];
  });
}

function approvedFilename(baseline) {
  return baseline.replace(/\.png$/, '-chromium-win32.png');
}

export function checkStageFourVisualMatrix(rootDir = process.cwd()) {
  const files = new Set(
    collectFiles(path.join(rootDir, 'tests', 'visual'))
      .map((file) => path.basename(file)),
  );
  const errors = [];
  for (const entry of STAGE_FOUR_ENTRIES) {
    for (const baseline of [entry.desktopBaseline, entry.mobileBaseline]) {
      if (!files.has(approvedFilename(baseline))) {
        errors.push(entry.id + ': missing ' + approvedFilename(baseline));
      }
    }
  }
  return errors;
}

export function renderVisualMatrix() {
  const lines = [
    '# Stage Four Core Visual Matrix',
    '',
    '> Generated from scripts/stage-four-entry-manifest.mjs. Do not edit manually.',
    '',
    '| Entry | Desktop 1440×900 | Mobile 390×844 |',
    '|---|---|---|',
  ];
  for (const entry of STAGE_FOUR_ENTRIES) {
    lines.push('| ' + entry.id + ' | ' + entry.desktopBaseline + ' | ' + entry.mobileBaseline + ' |');
  }
  return lines.join('\n') + '\n';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const errors = checkStageFourVisualMatrix();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    fs.writeFileSync('docs/learning/stage-four-visual-matrix.md', renderVisualMatrix(), 'utf8');
  }
  console.log('Stage Four core visual matrix passed (38 baselines).');
}
