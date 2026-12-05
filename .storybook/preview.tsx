import { Controls, Description, Markdown, Primary, Stories, Title, useOf } from '@storybook/addon-docs/blocks';
import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview } from '@storybook/nextjs-vite';
import { createNavigation } from '@storybook/nextjs-vite/navigation.mock';
import { createRouter } from '@storybook/nextjs-vite/router.mock';
import { waitForRequests, watchRequests } from '@visual-check/storybook';
import { mswLoader } from 'msw-storybook-addon/csf3';
import { NextIntlClientProvider } from 'next-intl';
import React from 'react';

import { Utils } from '@o2s/utils.frontend';

import { GlobalProvider } from '@o2s/ui/providers/GlobalProvider';

import { AppSpinner } from '@o2s/ui/components/Feedback/AppSpinner';

import { Toaster } from '@o2s/ui/elements/toaster';
import { TooltipProvider } from '@o2s/ui/elements/tooltip';

import messages from '../apps/frontend/src/i18n/messages/en.json';
import '../apps/frontend/src/styles/global.css';

import { globalProviderConfig, globalProviderCurrentTheme, globalProviderLabels, globalProviderThemes } from './data';
import { cartAndCheckoutHandlers } from './mocks/handlers/cart-handlers';
import { visualCheck } from './visual-check';

watchRequests();

// Recharts animates its bars and lines from a script, which visual-check's end state can't finish: wait until
// the story's DOM stops changing.
const waitForQuietDom = (quietMs = 300, maxMs = 5000) =>
    new Promise<void>((resolve) => {
        let timer: ReturnType<typeof setTimeout>;
        const observer = new MutationObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(done, quietMs);
        });
        const done = () => {
            observer.disconnect();
            clearTimeout(limit);
            resolve();
        };
        const limit = setTimeout(done, maxMs);
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
        timer = setTimeout(done, quietMs);
    });

createRouter({});
createNavigation({});

const ReadmeDocsPage = () => {
    const { story } = useOf('story', ['story']);
    const { preparedMeta } = useOf('meta', ['meta']);
    const readme = story.parameters?.readme ?? preparedMeta.parameters?.readme;

    if (typeof readme === 'string') {
        return (
            <>
                <Title />
                <Markdown>{readme}</Markdown>
            </>
        );
    }

    return (
        <>
            <Title />
            <Description />
            <Primary />
            <Controls />
            <Stories />
        </>
    );
};

const preview: Preview = {
    loaders: [mswLoader()],
    parameters: {
        ...visualCheck({
            // picsum.photos answers each request with a random photo, and Unsplash's CDN sends CI other bytes.
            masks: { picsum: { host: 'picsum.photos' }, unsplash: { host: 'images.unsplash.com' } },
            wait: async () => {
                await waitForRequests();
                await waitForQuietDom();
            },
        }),
        msw: {
            handlers: cartAndCheckoutHandlers,
        },
        docs: {
            page: ReadmeDocsPage,
        },
        nextjs: {
            appDirectory: true,
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
        a11y: {
            test: 'todo',
        },
    },
    decorators: [
        (Story) => {
            // Set cartId for cart/checkout blocks - MSW handlers return mock data
            if (globalThis.window !== undefined) {
                Utils.CartStorage.setCartId('storybook-cart-1');
            }
            return <Story />;
        },
        withThemeByClassName({
            themes: {
                default: 'theme-default',
                dark: 'theme-dark',
            },
            defaultTheme: 'default',
        }),
        (Story) => {
            return (
                <NextIntlClientProvider locale="en" messages={messages}>
                    <GlobalProvider
                        config={globalProviderConfig}
                        labels={globalProviderLabels}
                        themes={globalProviderThemes}
                        currentTheme={globalProviderCurrentTheme}
                        locale="en"
                    >
                        <TooltipProvider>
                            <Story />

                            <Toaster />
                            <AppSpinner />
                        </TooltipProvider>
                    </GlobalProvider>
                </NextIntlClientProvider>
            );
        },
    ],
};

export default preview;
