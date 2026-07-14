export const DOMAIN_BASICS_PAGE = Object.freeze({
  routeId: 'domain-basics',
  eyebrow: 'NOTES & TUTORIALS / 01',
  title: 'Domain Basics',
  summary: 'A calm, testable way to connect a name, a host, and the records between them.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/domain-map.svg',
    alt: 'A generic diagram connecting a domain name, DNS records, and a web host',
    caption: 'A domain setup is a chain of small, verifiable relationships.',
  }),
  previousRoute: null,
  nextRoute: 'deployment-notes',
  sections: Object.freeze([
    Object.freeze({
      id: 'map-the-moving-parts',
      title: 'Map the moving parts',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'A domain is the readable label people use to reach a service. DNS is the directory that connects that label to a host. Treating those pieces separately makes setup and troubleshooting much easier.' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/domain-map.svg', alt: 'Domain, DNS, and host shown as three connected learning blocks', caption: 'Write down the owner and purpose of each part before changing records.' }),
        Object.freeze({ type: 'quote', text: 'A useful setup is not the one with the most records. It is the one another person can inspect and explain.', cite: 'Learning Portfolio field note' }),
      ]),
    }),
    Object.freeze({
      id: 'choose-a-naming-path',
      title: 'Choose a naming path',
      blocks: Object.freeze([
        Object.freeze({ type: 'heading', level: 3, text: 'Keep the first version legible' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Name the destination', text: 'Record the hosting service and the exact value it expects.' }),
          Object.freeze({ title: 'Choose the public name', text: 'Decide whether the root domain, www, or a subdomain is the primary entry.' }),
          Object.freeze({ title: 'Add only required records', text: 'Avoid carrying old records into a new setup without understanding them.' }),
          Object.freeze({ title: 'Write the rollback', text: 'Save the previous values and note how to restore them.' }),
        ]) }),
        Object.freeze({ type: 'callout', tone: 'tip', title: 'Before a planned change', text: 'Lower the TTL early enough for the previous value to expire, then restore a normal TTL after verification.' }),
      ]),
    }),
    Object.freeze({
      id: 'connect-the-records',
      title: 'Connect the records',
      blocks: Object.freeze([
        Object.freeze({ type: 'code', language: 'dns', label: 'Example records', code: '@   300   IN   A       192.0.2.24\nwww 300   IN   CNAME   example-host.invalid.' }),
        Object.freeze({ type: 'paragraph', text: 'The example values are reserved for documentation. Replace them with the values supplied by the host, then inspect the authoritative result instead of relying only on a dashboard success message.' }),
        Object.freeze({ type: 'gallery', items: Object.freeze([
          Object.freeze({ src: '/assets/learning-placeholders/domain-map.svg', alt: 'A simple domain relationship map', caption: 'Relationship view' }),
          Object.freeze({ src: '/assets/learning-placeholders/domain-checklist.svg', alt: 'A generic verification checklist', caption: 'Verification view' }),
        ]) }),
      ]),
    }),
    Object.freeze({
      id: 'verify-before-launch',
      title: 'Verify before launch',
      blocks: Object.freeze([
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'MDN: How the web works', description: 'A durable overview of requests, DNS, and browsers.', href: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Review the rest of the learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
        Object.freeze({ type: 'demo', title: 'Draw the setup before changing it', description: 'Use the local Infinite Canvas to map the domain, records, host, and rollback path.', href: '/infinite-canvas.html' }),
      ]),
    }),
  ]),
});
