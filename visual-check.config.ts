import { defineConfig } from '@visual-check/cli';

export default defineConfig({
    storybooks: {
        o2s: { url: 'http://127.0.0.1:6006' },
    },
    // These stories call the SDK without an API url (next-runtime-env isn't set in Storybook), so their requests
    // miss the MSW handlers and the static server answers 404. They render the same error state every time.
    expectedPageErrors: [
        /^http:\/\/127\.0\.0\.1:6006\/(carts|checkout)\/storybook-cart-/,
        'http://127.0.0.1:6006/surveyjs?code=complaint-form',
        'http://127.0.0.1:6006/blocks/article-search/articles?',
    ],
});
