import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import viteConfig from '../vite.config.js';
import { PORTFOLIO_ROUTES } from '../src/portfolio/route-registry.js';
import { WORKS_DIMENSIONS, resolveWorksItem } from '../src/works/works-data.js';
import { STAGE_FOUR_ENTRIES } from './stage-four-entry-manifest.mjs';

function tags(html, name) {
  return html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) ?? [];
}

function attribute(tag, name) {
  return tag.match(new RegExp('\\b' + name + '=["\\\']([^"\\\']+)["\\\']', 'i'))?.[1] ?? '';
}

function metaContent(html, key, value) {
  const tag = tags(html, 'meta').find((item) => attribute(item, key) === value);
  return tag ? attribute(tag, 'content') : '';
}

export function inspectHtmlMetadata(html, entry) {
  const errors = [];
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() ?? '';
  const description = metaContent(html, 'name', 'description');
  const ogTitle = metaContent(html, 'property', 'og:title');
  const ogDescription = metaContent(html, 'property', 'og:description');
  const ogImage = metaContent(html, 'property', 'og:image');
  const favicon = tags(html, 'link').find((tag) => attribute(tag, 'rel').split(/\s+/).includes('icon'));
  if (title !== entry.title) errors.push(entry.id + ': title mismatch');
  if (description !== entry.description) errors.push(entry.id + ': description mismatch');
  if (ogTitle !== entry.title) errors.push(entry.id + ': og:title mismatch');
  if (ogDescription !== entry.description) errors.push(entry.id + ': og:description mismatch');
  if (ogImage !== entry.ogImage) errors.push(entry.id + ': og:image mismatch');
  if (!favicon || attribute(favicon, 'href') !== entry.favicon) errors.push(entry.id + ': favicon mismatch');
  return errors;
}

export function checkStageFourEntries({
  rootDir = process.cwd(),
  checkDist = false,
} = {}) {
  const errors = [];
  const registry = new Map(PORTFOLIO_ROUTES.map((route) => [route.id, route]));
  const inputs = viteConfig.build.rollupOptions.input;
  if (STAGE_FOUR_ENTRIES.length !== 19) errors.push('manifest must contain 19 entries');
  if (Object.keys(inputs).length !== 19) errors.push('Vite must contain 19 inputs');
  for (const entry of STAGE_FOUR_ENTRIES) {
    const sourcePath = path.join(rootDir, entry.sourceHtml);
    if (!fs.existsSync(sourcePath)) {
      errors.push(entry.id + ': source HTML missing');
      continue;
    }
    const input = inputs[entry.inputName];
    const relativeInput = input ? path.relative(rootDir, input).replaceAll('\\', '/') : '';
    if (relativeInput !== entry.sourceHtml) errors.push(entry.id + ': Vite input mismatch');
    errors.push(...inspectHtmlMetadata(fs.readFileSync(sourcePath, 'utf8'), entry));
    if (checkDist && !fs.existsSync(path.join(rootDir, entry.distHtml))) {
      errors.push(entry.id + ': dist HTML missing');
    }
    if (entry.routeId) {
      const route = registry.get(entry.routeId);
      if (!route) errors.push(entry.id + ': registry route missing');
      else {
        if (route.localRoute !== entry.localRoute) errors.push(entry.id + ': localRoute mismatch');
        if (route.implementationStatus !== 'implemented') errors.push(entry.id + ': route not implemented');
        if (route.visualStatus !== 'matched') errors.push(entry.id + ': route not matched');
      }
    }
  }
  const manifestedRoutes = new Set(STAGE_FOUR_ENTRIES.map((entry) => entry.routeId).filter(Boolean));
  for (const route of PORTFOLIO_ROUTES) {
    if (!manifestedRoutes.has(route.id)) errors.push(route.id + ': route absent from manifest');
  }
  for (const item of WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)) {
    if (item.kind !== 'internal') continue;
    const resolved = resolveWorksItem(item, PORTFOLIO_ROUTES);
    if (!resolved.interactive || !resolved.href) errors.push(item.id + ': internal Works item is not active');
  }
  return errors;
}

export function renderEntryAudit() {
  const lines = [
    '# Stage Four Entry Audit',
    '',
    '> Generated from scripts/stage-four-entry-manifest.mjs. Do not edit manually.',
    '',
    '| ID | Route | Source | Dist | SEO |',
    '|---|---|---|---|---|',
  ];
  for (const entry of STAGE_FOUR_ENTRIES) {
    lines.push('| ' + entry.id + ' | ' + entry.localRoute + ' | ' + entry.sourceHtml + ' | ' + entry.distHtml + ' | complete |');
  }
  return lines.join('\n') + '\n';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const checkDist = process.argv.includes('--dist');
  const errors = checkStageFourEntries({ checkDist });
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    fs.writeFileSync('docs/learning/stage-four-entry-audit.md', renderEntryAudit(), 'utf8');
  }
  console.log('Stage Four entry audit passed (19 entries).');
}
