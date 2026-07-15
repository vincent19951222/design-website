import * as learningDesignSystem from './learning-design-system.js';
import * as componentsPreview from './components-preview.js';
import * as readmeCards from './readme-cards.js';
import * as designSkillStory from './design-skill-story.js';
const PAGES = new Map([['learning-design-system', learningDesignSystem], ['components-preview', componentsPreview], ['readme-cards', readmeCards], ['design-skill-story', designSkillStory]]);
export function getShowcasePage(routeId) { return PAGES.get(routeId) ?? null; }
