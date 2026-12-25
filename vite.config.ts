import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    // Phones that no longer get updates. WebGL 2 needs iOS 15; before that the site shows its table.
    target: ['chrome87', 'safari14', 'ios14', 'firefox91', 'edge88'],
    modulePreload: false,
    // The Content-Security-Policy allows only files from this site, not data: URLs.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  plugins: [
    {
      name: 'fetch-fonts-early',
      // Without this the browser finds the fonts of the first screen only after the styles.
      transformIndexHtml: {
        order: 'post',
        handler: (_, { bundle }) =>
          Object.keys(bundle ?? {})
            .filter((file) => /(khagola-wordmark|sanskrit-latin-400-normal|mukta-latin-400-normal)-.*\.woff2$/.test(file))
            .map((file) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: `/${file}` }, injectTo: 'head' as const })),
      },
    },
    {
      name: 'no-csp-in-dev',
      apply: 'serve',
      // The dev server needs inline styles and a socket. `vite preview` serves the real build.
      transformIndexHtml: (html) => html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''),
    },
  ],
});
