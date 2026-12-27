import { readFile } from "node:fs/promises";
import { localContract } from "./src/bootstrap/config/localContract.ts";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import pkg from "./package.json" with { type: "json" };
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import { manifestPlugin } from "../../packages/widget-build/shared-resources/widget-preset/manifestPlugin.ts";
import { createWidgetBuildDefaults } from "../../packages/widget-build/shared-resources/widget-preset/createReactEdgeConfig.ts";
import { reactEdgeVisualizer } from "../../packages/widget-build/shared-resources/widget-preset/reactEdgeVisualizer.ts";

const isAnalyze = process.env.ANALYZE === "true";
const widgetName = pkg.name.replace(/^widget-/, "");
const widgetDir = dirname(fileURLToPath(import.meta.url));

const publishedPreview: Plugin = {
  name: "cmsblock-published-preview",
  configureServer(server) {
    const load = async (file: string) => JSON.parse(await readFile(resolve(widgetDir, "public", file), "utf8"));
    server.middlewares.use("/ssr", async (req, res, next) => {
      try {
        const url = new URL(req.url ?? "/", "http://localhost");
        const selected = localContract(url.searchParams.get("contract"));
        const contract = typeof selected === "string" ? await load(selected) : selected;
        const runtime = await load("reactedge-runtime.json");
        if (typeof selected !== "string") runtime.context.blockId = "demo";
        const { buildBootstrap, renderHtml } = await server.ssrLoadModule("/src/bootstrap/ssr/render.tsx");
        const bootstrap = await buildBootstrap(runtime, contract);
        const html = renderHtml(contract, runtime, bootstrap);
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/src/styles/widget.css?direct">' + html);
      } catch (error) {
        next(error);
      }
    });
  },
};

export default defineConfig({
  resolve: {
    alias: {
      "@reactedge": resolve(
          widgetDir,
          "../../packages/widget-build/shared-resources"
      ),
    },
  },

  plugins: [
    react(),
    publishedPreview,
    reactEdgeVisualizer(isAnalyze),
    manifestPlugin({
      widgetName,
      version: pkg.version,
    }),
  ],

  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },

  build: createWidgetBuildDefaults({
    widgetName,
    version: pkg.version,
    entry: resolve(widgetDir, "api/runtime-widget.tsx"),
    outDir: resolve(
        widgetDir,
        `../../workspace/release/source/${widgetName}`
    ),
    emitCss: true,
    sourcemap: false
  }),
});