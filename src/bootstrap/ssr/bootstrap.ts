import type { ReactEdgeRuntimeConfig } from "../config/Config.ts";
import { readPreviewConfig, resolveBlockId, WIDGET_ID } from "../config/Config.ts";
import fs from "node:fs/promises";
import { parseRuntimeConfig } from "../config/ConfigSchemaRuntime.ts";
import { createCmsBlockApiClient, type CmsBlockPublication } from "../../services/cmsblock/CmsBlockApi.ts";

export async function loadRuntime(): Promise<ReactEdgeRuntimeConfig> {
    const path = `./widgets/${WIDGET_ID}/public/reactedge-runtime.json`;
    const parsed: unknown = JSON.parse(await fs.readFile(path, "utf8"));
    return parseRuntimeConfig(parsed);
}

export async function buildBootstrap(runtime: ReactEdgeRuntimeConfig, contract?: unknown): Promise<CmsBlockPublication> {
    const { integrations, context } = parseRuntimeConfig(runtime);
    const data = contract === undefined ? undefined : readPreviewConfig(contract).data;
    const blockId = resolveBlockId(data, context.blockId);
    const client = createCmsBlockApiClient(integrations.cmsblockApi.api, blockId);
    return { blockId, published: await client.published() };
}
