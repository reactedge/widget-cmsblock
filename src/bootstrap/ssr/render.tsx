import type { Publications } from "../view/PublishedBlock.tsx";
import { renderToString } from "react-dom/server";
import type { ReactEdgeRuntimeConfig } from "../config/Config.ts";
import type { CmsBlockBootstrap } from "../../services/cmsblock/CmsBlockApi.ts";
import { WidgetComponent } from "./WidgetComponent.tsx";

/** Signature required by the platform SSR worker: renderHtml(config, runtime, bootstrap). */
export const renderHtml = (
    contract: unknown,
    runtime?: ReactEdgeRuntimeConfig,
    bootstrap?: CmsBlockBootstrap | Publications
): string => renderToString(
    <WidgetComponent contract={contract} runtime={runtime} bootstrap={bootstrap} />
);

export { buildBootstrap, loadRuntime } from "./bootstrap.ts";
