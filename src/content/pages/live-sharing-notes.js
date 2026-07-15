export const LIVE_SHARING_NOTES_PAGE = Object.freeze({
  routeId: 'live-sharing-notes',
  eyebrow: 'NOTES & TUTORIALS / 03',
  title: 'Live Sharing Notes',
  summary: 'A repeatable way to prepare a live session, involve the room, and turn the recording into useful learning.',
  cover: Object.freeze({ src: '/assets/learning-placeholders/live-session-timeline.svg', alt: 'A generic live session timeline from welcome through review', caption: 'A clear run of show protects space for real conversation.' }),
  previousRoute: 'deployment-notes',
  nextRoute: 'creator-workflow-notes',
  sections: Object.freeze([
    Object.freeze({ id: 'frame-the-session', title: 'Frame the session', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'Start with one useful promise: what should a participant understand, try, or decide by the end? A narrow promise makes examples easier to choose and gives the audience a reason to stay involved.' }),
      Object.freeze({ type: 'quote', text: 'A live session becomes memorable when the room can see where it is going and where it can participate.', cite: 'Learning Portfolio facilitation note' }),
      Object.freeze({ type: 'callout', tone: 'note', title: 'One-session boundary', text: 'This article plans a small learning session. It does not add streaming infrastructure, registration, analytics, or chat services.' }),
    ]) }),
    Object.freeze({ id: 'build-a-run-of-show', title: 'Build a run of show', blocks: Object.freeze([
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Welcome and orient', text: 'Name the topic, promise, timing, and participation options in the first minute.' }),
        Object.freeze({ title: 'Show one complete example', text: 'Give the room a shared reference before explaining individual decisions.' }),
        Object.freeze({ title: 'Practice in small beats', text: 'Alternate explanation, demonstration, and a short audience action.' }),
        Object.freeze({ title: 'Close with a next step', text: 'End with one concrete action and where the recording or notes will live.' }),
      ]) }),
      Object.freeze({ type: 'image', src: '/assets/learning-placeholders/live-session-timeline.svg', alt: 'Four-part session timeline', caption: 'Use time boxes as orientation, not as a reason to rush people.' }),
    ]) }),
    Object.freeze({ id: 'keep-the-room-involved', title: 'Keep the room involved', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'Invite participation in more than one form. A spoken answer, a short chat response, a reaction, and a private note each lower a different barrier. Explain which channel you are watching so contributions do not disappear.' }),
      Object.freeze({ type: 'gallery', items: Object.freeze([
        Object.freeze({ src: '/assets/learning-placeholders/live-session-room.svg', alt: 'A participation map with host, chat, questions, and notes', caption: 'Participation map' }),
        Object.freeze({ src: '/assets/learning-placeholders/live-session-timeline.svg', alt: 'A session timeline with repeated participation beats', caption: 'Participation rhythm' }),
      ]) }),
      Object.freeze({ type: 'callout', tone: 'tip', title: 'Leave recovery space', text: 'A short pause after a question helps thoughtful participants and gives the facilitator time to notice the room.' }),
    ]) }),
    Object.freeze({ id: 'review-the-recording', title: 'Review the recording', blocks: Object.freeze([
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Mark useful moments', text: 'Record timestamps for the clearest explanation, strongest question, and confusing transition.' }),
        Object.freeze({ title: 'Separate delivery from content', text: 'Decide whether a problem came from the idea, example, pacing, or interface.' }),
        Object.freeze({ title: 'Publish concise follow-up notes', text: 'Share the promise, key links, and next action without reproducing the entire session.' }),
      ]) }),
      Object.freeze({ type: 'link-list', items: Object.freeze([
        Object.freeze({ title: 'MDN: Web accessibility', description: 'A starting point for inclusive digital presentation choices.', href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility', kind: 'external' }),
        Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
      ]) }),
    ]) }),
  ]),
});
