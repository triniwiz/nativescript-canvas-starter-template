import { defineConfig, mergeConfig } from 'vite';
import { vueConfig } from '@nativescript/vite/vue';
import { protect, restore } from './postcss-masonkit.mjs';
import { dynamicImportsToEsm, websocketPluginAlias } from './canvas-workarounds.mjs';

export default defineConfig(({ mode }) => {
  const config = mergeConfig(vueConfig({ mode }), {
    plugins: [dynamicImportsToEsm()],
    resolve: { alias: websocketPluginAlias() },
    optimizeDeps: {
      // MasonKit must load as a single instance over the HMR server. If Vite
      // pre-bundles a subpath (e.g. `/vue`), that copy is routed to the vendor
      // bundle, where MasonKit is deliberately absent, and its exports come
      // back undefined ("installMasonKit is not a function").
      exclude: [
        '@triniwiz/nativescript-masonkit',
        '@triniwiz/nativescript-masonkit/vue',
        '@triniwiz/nativescript-masonkit/web',
        '@triniwiz/nativescript-masonkit/elements',
      ],
    },
  });
  // Lets Tailwind layout utilities (flex, grid, gap, max-w, ...) reach MasonKit
  // views instead of being stripped for core layouts. `protect` has to run before
  // @nativescript/tailwind, which vueConfig has already added here.
  const plugins = config.css?.postcss?.plugins ?? [];
  config.css = {
    ...config.css,
    postcss: { ...config.css?.postcss, plugins: [protect(), ...plugins, restore()] },
  };
  return config;
});
