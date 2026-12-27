import type { ReactEdgeRuntimeConfig } from "../config/Config.ts";
import { WIDGET_ID } from "../config/Config.ts";
import fs from "node:fs/promises";
import { parseRuntimeConfig } from "../config/ConfigSchemaRuntime.ts";
import { CMS_BLOCK_IDS } from "../../Model/CmsBlock.ts";
import { createCmsBlockApiClient, type CmsBlockPublications } from "../../services/cmsblock/CmsBlockApi.ts";

export async function loadRuntime(): Promise<ReactEdgeRuntimeConfig> {
    const path = `./widgets/${WIDGET_ID}/public/reactedge-runtime.json`;
    const parsed: unknown = JSON.parse(await fs.readFile(path, "utf8"));
    return parseRuntimeConfig(parsed);
}

// The SSR worker supplies runtime only. Collect public revisions, never private drafts.
export async function buildBootstrap(runtime: ReactEdgeRuntimeConfig): Promise<CmsBlockPublications> {
    const { cmsblockApi } = parseRuntimeConfig(runtime).integrations;
    const entries = await Promise.all(CMS_BLOCK_IDS.map(async id => {
        const revision = await createCmsBlockApiClient(cmsblockApi.api, id).published();
        return [id, revision] as const;
    }));
    return { publishedById: Object.fromEntries(entries) };
}
