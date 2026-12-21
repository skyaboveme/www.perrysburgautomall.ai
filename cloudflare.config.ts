import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "www-perrysburgautomall-ai",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-21",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DB: bindings.d1({
        id: "e48edc5b-c98b-4d1f-8c57-7d5738a27047",
        name: "perrysburgautomall-db",
      }),
      MEDIA_BUCKET: bindings.r2({ name: "perrysburgautomall-media" }),
    },
  }),
});
