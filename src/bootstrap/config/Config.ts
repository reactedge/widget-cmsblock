import { DEFAULT_BLOCK_ID } from "./BlockId.ts";
import { parseConfig, type SchemaWidgetConfig } from "./ConfigSchema.ts";
import type { WidgetActivity } from "@reactedge/framework/activity";
import {
    parseRuntimeConfig,
    type SchemaRuntimeConfig,
} from "./ConfigSchemaRuntime.ts";

export type RuntimeConfig = Readonly<SchemaRuntimeConfig["context"] & { blockId: string }>;
export type CmsBlockApiIntegration = Readonly<SchemaRuntimeConfig["integrations"]["cmsblockApi"]>;
export type ReactEdgeRuntimeConfig = SchemaRuntimeConfig;

export type PreviewWidgetConfig = Readonly<SchemaWidgetConfig & { runtime?: never; integrations?: never }>;
export type ResolvedWidgetConfig = Readonly<SchemaWidgetConfig & {
    runtime: RuntimeConfig;
    integrations: SchemaRuntimeConfig["integrations"];
}>;
export type WidgetConfig = ResolvedWidgetConfig;

export const WIDGET_ID = "cmsblock";

export function readPreviewConfig(contract: unknown): PreviewWidgetConfig {
    return Object.freeze(parseConfig(contract));
}

export function readWidgetConfig(
    contract: unknown,
    runtime: unknown,
    activity?: WidgetActivity
): WidgetConfig {
    try {
        const parsedContract = parseConfig(contract);
        const parsedRuntime = parseRuntimeConfig(runtime);
        const resolved = resolveConfig(parsedContract, parsedRuntime);
        activity?.log("bootstrap", "Config resolved");
        return resolved;
    } catch (error) {
        activity?.log(
            "bootstrap",
            "Invalid widget contract or runtime configuration",
            undefined,
            "error"
        );
        throw error;
    }
}

export function resolveBlockId(data: SchemaWidgetConfig["data"] | undefined, runtimeId?: string): string {
    return data?.structured?.blockId ?? data?.blockId ?? runtimeId ?? DEFAULT_BLOCK_ID;
}

export function resolveConfig(
    widget: SchemaWidgetConfig,
    runtime: SchemaRuntimeConfig
): WidgetConfig {
    return Object.freeze({
        ...widget,
        runtime: { ...runtime.context, blockId: resolveBlockId(widget.data, runtime.context.blockId) },
        integrations: runtime.integrations,
    });
}
