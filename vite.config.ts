import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
  define: {
    __APP_BASE__: JSON.stringify(base),
  },
  plugins: [
    tailwindcss(),
    withPwa(
      {
        compilerOptions: {
          runes: ({ filename }) =>
            filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
        },
        adapter: adapter({
          pages: 'build',
          assets: 'build',
          precompress: false,
          strict: true,
        }),
        paths: { base, relative: false },
        prerender: {
          handleHttpError: ({ path, message }) => {
            if (path.endsWith('manifest.webmanifest')) return;
            throw new Error(message);
          },
        },
      },
      {
        kit: { trailingSlash: 'always' },
        generateSW: {
          navigateFallback: null,
          clientsClaim: true,
          skipWaiting: false,
          globIgnores: ['prerendered/pages/404.html'],
          ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^group$/],
        },
        registerType: 'prompt',
        injectRegister: false,
        devOptions: { enabled: false },
        manifest: {
          name: 'Luo Lab 工作台',
          short_name: 'Luo Lab',
          description: '小工具、交互实验和未完成想法的工作台。',
          lang: 'zh-CN',
          start_url: `${base}/`,
          scope: `${base}/`,
          display: 'standalone',
          theme_color: '#f7f7fa',
          background_color: '#f7f7fa',
          icons: [
            {
              src: `${base}/pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}/pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}/favicon.svg`,
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'maskable',
            },
          ],
        },
      },
    ),
  ],
});
