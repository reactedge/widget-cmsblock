import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { mergeConfig, type Plugin } from "vite";
import { localContract } from "./src/bootstrap/config/localContract.ts";
import base from "./vite.config.ts";

const publishedPreview: Plugin = {
  name: "cmsblock-published-preview",
  configureServer(server) {
    const load = async (file: string) => JSON.parse(await readFile(resolve(server.config.publicDir, file), "utf8"));
    server.middlewares.use("/ssr", async (req, res, next) => {
      try {
        const url = new URL(req.url ?? "/", "http://localhost");
        const selected = localContract(url.searchParams.get("contract"));
        const contract = await load(selected);
        const runtime = await load("reactedge-runtime.json");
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

export default mergeConfig(base, { plugins: [publishedPreview] });
