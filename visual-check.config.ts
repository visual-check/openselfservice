import { defineConfig } from '@visual-check/cli';

export default defineConfig({
    storybooks: {
        o2s: { url: 'http://127.0.0.1:6006' },
    },
    // These stories call the SDK without an API url (next-runtime-env isn't set in Storybook), so their requests
    // miss the MSW handlers and the static server answers 404. They render the same error state every time.
    // Lines copied from update's output as printed.
    expectedPageErrors: [
        'failed load http://127.0.0.1:6006/carts/storybook-cart-1 · HTTP 404',
        'failed load http://127.0.0.1:6006/carts/storybook-cart-empty · HTTP 404',
        'failed load http://127.0.0.1:6006/checkout/storybook-cart-1/shipping-options · HTTP 404',
        'failed load http://127.0.0.1:6006/checkout/storybook-cart-1/summary · HTTP 404',
        'failed load http://127.0.0.1:6006/surveyjs?code=complaint-form · HTTP 404',
        'failed load http://127.0.0.1:6006/blocks/article-search/articles?query=power&limit=5&offset=0 · HTTP 404',
    ],
});
