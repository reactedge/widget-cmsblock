import { parseConfig, type SchemaWidgetConfig } from "./ConfigSchema.ts";
import type { WidgetActivity } from "@reactedge/framework/activity";
import {
    parseRuntimeConfig,
    type SchemaRuntimeConfig,
} from "./ConfigSchemaRuntime.ts";

export type RuntimeConfig = Readonly<SchemaRuntimeConfig["context"]>;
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

export function resolveConfig(
    widget: SchemaWidgetConfig,
    runtime: SchemaRuntimeConfig
): WidgetConfig {
    return Object.freeze({
        ...widget,
        runtime: runtime.context,
        integrations: runtime.integrations,
    });
}

/** Structured content is an opt-in, contract-only local experiment. */
export function isStructuredContract(contract: unknown): boolean {
    return typeof contract === "object" && contract !== null && "data" in contract &&
        typeof contract.data === "object" && contract.data !== null && "structured" in contract.data;
}
