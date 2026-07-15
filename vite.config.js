import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        works: fileURLToPath(new URL('./works.html', import.meta.url)),
        infiniteCanvas: fileURLToPath(new URL('./infinite-canvas.html', import.meta.url)),
        domainBasics: fileURLToPath(new URL('./tutorials/domain-basics/index.html', import.meta.url)),
        deploymentNotes: fileURLToPath(new URL('./tutorials/deployment-notes/index.html', import.meta.url)),
        liveSharingNotes: fileURLToPath(new URL('./tutorials/live-sharing-notes/index.html', import.meta.url)),
        creatorWorkflowNotes: fileURLToPath(new URL('./tutorials/creator-workflow-notes/index.html', import.meta.url)),
        architectureToAi: fileURLToPath(new URL('./tutorials/architecture-to-ai/index.html', import.meta.url)),
        learningSystem: fileURLToPath(new URL('./dashboards/learning-system/index.html', import.meta.url)),
        localToolBuilder: fileURLToPath(new URL('./tools/local-tool-builder/index.html', import.meta.url)),
        personalLearningDashboard: fileURLToPath(new URL('./dashboards/personal-learning/index.html', import.meta.url)),
        knowledgeLibraryNetwork: fileURLToPath(new URL('./knowledge-library-network.html', import.meta.url)),
        learningDesignSystem: fileURLToPath(new URL('./design-system/index.html', import.meta.url)),
        componentsPreview: fileURLToPath(new URL('./design-system/components-preview.html', import.meta.url)),
        readmeCards: fileURLToPath(new URL('./design-system/readme-cards.html', import.meta.url)),
        designSkillStory: fileURLToPath(new URL('./design-system/design-skill-story.html', import.meta.url)),
        interfaceArchiveV1: fileURLToPath(new URL('./interface-archive-v1.html', import.meta.url)),
        interfaceArchiveV2: fileURLToPath(new URL('./interface-archive-v2.html', import.meta.url)),
        heroTypePlayground: fileURLToPath(new URL('./hero-type-playground.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
