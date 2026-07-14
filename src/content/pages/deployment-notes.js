export const DEPLOYMENT_NOTES_PAGE = Object.freeze({
  routeId: 'deployment-notes',
  eyebrow: 'NOTES & TUTORIALS / 02',
  title: 'Deployment Notes',
  summary: 'A small release workflow for publishing carefully, checking the result, and keeping a way back.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/deployment-pipeline.svg',
    alt: 'A generic build, publish, verify, and rollback deployment pipeline',
    caption: 'A release is a sequence of checks, not a single upload button.',
  }),
  previousRoute: 'domain-basics',
  nextRoute: 'live-sharing-notes',
  sections: Object.freeze([
    Object.freeze({
      id: 'define-the-release-target',
      title: 'Define the release target',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Before building, write down the environment, public URL, expected output directory, and the person who can approve the release. A short release note prevents assumptions from becoming hidden configuration.' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/deployment-pipeline.svg', alt: 'Four connected deployment stages', caption: 'Make each stage observable before automation hides it.' }),
        Object.freeze({ type: 'callout', tone: 'note', title: 'Release boundary', text: 'This guide uses a static learning site. It does not add a server, account system, or production secret store.' }),
      ]),
    }),
    Object.freeze({
      id: 'prepare-the-build',
      title: 'Prepare the build',
      blocks: Object.freeze([
        Object.freeze({ type: 'heading', level: 3, text: 'Reproduce the same output locally' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Install declared dependencies', text: 'Use the project command and avoid silently changing the lockfile during a release.' }),
          Object.freeze({ title: 'Run automated checks', text: 'Stop on a failing test instead of publishing a hopeful build.' }),
          Object.freeze({ title: 'Create the production bundle', text: 'Inspect emitted HTML entries and asset paths.' }),
          Object.freeze({ title: 'Serve the output locally', text: 'Verify real static navigation before uploading.' }),
        ]) }),
        Object.freeze({ type: 'code', language: 'powershell', label: 'Local release checks', code: 'npm.cmd test\nnpm.cmd run test:e2e\nnpm.cmd run build' }),
      ]),
    }),
    Object.freeze({
      id: 'publish-safely',
      title: 'Publish safely',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Publish immutable build output, keep environment-specific values outside the bundle, and record the exact commit being released. The target should receive files, not an undocumented local workspace.' }),
        Object.freeze({ type: 'code', language: 'text', label: 'Release record', code: 'commit: 0123456\nentry-count: 8\nsmoke-check: passed\nrollback: previous-build' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/deployment-rollback.svg', alt: 'A release checklist paired with a rollback arrow', caption: 'Rollback is part of the release plan, not an admission of failure.' }),
      ]),
    }),
    Object.freeze({
      id: 'verify-and-roll-back',
      title: 'Verify and roll back',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Open every public entry', text: 'Check Home, Works, Canvas, and nested article paths through the deployed origin.' }),
          Object.freeze({ title: 'Review runtime errors', text: 'Treat console and page errors as release failures.' }),
          Object.freeze({ title: 'Compare key screenshots', text: 'Confirm deployed fonts, spacing, and assets match the approved build.' }),
          Object.freeze({ title: 'Restore the previous build', text: 'Prefer a known-good rollback over unreviewed live edits.' }),
        ]) }),
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'Vite static deployment guide', description: 'Reference deployment patterns for a generated static bundle.', href: 'https://vite.dev/guide/static-deploy.html', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
      ]),
    }),
  ]),
});
