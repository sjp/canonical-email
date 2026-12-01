/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";

// Vite >= 8.4 emits a unique `__VITE_PRELOAD__<hash>` marker per dynamic import
// (replaced later in its own generateBundle). vite-prerender-plugin evaluates the
// bundle before that happens and only defines the bare `__VITE_PRELOAD__` global,
// so prerendering throws a ReferenceError. Define each hashed marker as an empty
// preload list (nothing needs preloading while prerendering in Node).
// Remove once vite-prerender-plugin handles hashed markers itself.
function definePreloadMarkers(): Plugin {
  return {
    name: "define-preload-markers",
    apply: "build",
    generateBundle: {
      order: "pre",
      handler(_opts, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== "chunk") continue;
          for (const [marker] of chunk.code.matchAll(/__VITE_PRELOAD__[\da-f]{32}/g)) {
            (globalThis as Record<string, unknown>)[marker] = [];
          }
        }
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "/canonical-email/",
  plugins: [
    definePreloadMarkers(),
    preact({
      prerender: {
        enabled: true,
        renderTarget: "#app",
      },
    }),
  ],
  css: { preprocessorOptions: { scss: { quietDeps: true } } },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/vite-env.d.ts"],
    },
  },
});
