import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import {
  PORTFOLIO_INVENTORY_META,
  PORTFOLIO_ROUTES,
} from '../src/portfolio/route-registry.js';
import { validatePortfolioRoutes } from '../src/portfolio/registry-validation.js';

const INVENTORY_URL = new URL('../docs/learning/internal-route-inventory.md', import.meta.url);
const INVENTORY_DIRECTORY_URL = new URL('../docs/learning/', import.meta.url);

function cell(value) {
  if (Array.isArray(value)) return value.join('<br>') || '—';
  return String(value ?? '—').replaceAll('|', '\\|').replaceAll('\n', '<br>');
}

export function renderRouteInventory(meta, routes) {
  const sorted = [...routes].sort((a, b) =>
    a.pageType.localeCompare(b.pageType) || a.sourceRoute.localeCompare(b.sourceRoute));
  const pageTypeCounts = sorted.reduce((counts, route) => ({
    ...counts,
    [route.pageType]: (counts[route.pageType] ?? 0) + 1,
  }), {});
  const lines = [
    '# Internal Portfolio Route Inventory',
    '',
    '> Generated from `src/portfolio/route-registry.js`. Do not edit manually.',
    '',
    `- Captured: ${meta.capturedAt}`,
    `- Source: ${meta.sourceUrl}`,
    `- Status: ${meta.sourceStatus}`,
    `- Notes: ${meta.notes}`,
    '',
    '## Page Type Summary',
    '',
    `- Routes: ${sorted.length}`,
    ...Object.entries(pageTypeCounts).map(([pageType, count]) => `- ${pageType}: ${count}`),
    '',
    '## Routes',
    '',
    '| id | sourceRoute | sourceEntry | pageType | localRoute | dataModule | viewportBehavior | primaryInteractions | requiredAssets | referenceScreenshots | implementationStatus | visualStatus |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...sorted.map((route) => `| ${[
      route.id,
      route.sourceRoute,
      route.sourceEntry,
      route.pageType,
      route.localRoute,
      route.dataModule,
      route.viewportBehavior,
      route.primaryInteractions,
      route.requiredAssets,
      route.referenceScreenshots,
      route.implementationStatus,
      route.visualStatus,
    ].map(cell).join(' | ')} |`),
    '',
  ];
  return lines.join('\n');
}

async function main() {
  const errors = validatePortfolioRoutes(PORTFOLIO_ROUTES);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  const output = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
  if (process.argv.includes('--check')) {
    const current = await readFile(INVENTORY_URL, 'utf8');
    const normalized = current.replaceAll('\r\n', '\n');
    if (normalized !== output) throw new Error('Portfolio route inventory is out of date');
    return;
  }
  await mkdir(INVENTORY_DIRECTORY_URL, { recursive: true });
  await writeFile(INVENTORY_URL, output, 'utf8');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main();
}
