import type { ReactEdgeRuntimeConfig } from "../config/Config.ts";
import { readWidgetConfig, WIDGET_ID } from "../config/Config.ts";
import fs from "node:fs/promises";
import { parseRuntimeConfig } from "../config/ConfigSchemaRuntime.ts";
import { createCmsBlockApiClient } from "../../services/cmsblock/CmsBlockApi.ts";

export async function loadRuntime(): Promise<ReactEdgeRuntimeConfig> {
    const path = `./widgets/${WIDGET_ID}/public/reactedge-runtime.json`;
    const parsed: unknown = JSON.parse(await fs.readFile(path, "utf8"));
    return parseRuntimeConfig(parsed);
}

// Platform workers pass runtime only. Fetch public revisions, never private drafts.
// A caller with a contract can request just the selected publication.
export async function buildBootstrap(runtime: ReactEdgeRuntimeConfig, contract?: unknown) {
    const { integrations, context } = parseRuntimeConfig(runtime);
    const selected = contract === undefined ? undefined : readWidgetConfig(contract, runtime).runtime;
    const ids = selected ? [selected.blockId ?? "demo"]
        : [context.blockId ?? "demo", "florist-banner", "florist-region"];
    const entries = await Promise.all([...new Set(ids)].map(async id => {
        const revision = await createCmsBlockApiClient(integrations.cmsblockApi.api, id).published();
        return [id, revision] as const;
    }));
    return { publishedById: Object.fromEntries(entries) };
}
