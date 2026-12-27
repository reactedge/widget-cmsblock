import { isCmsBlockBootstrap, type CmsBlockPublications } from "../../services/cmsblock/CmsBlockApi.ts";
import { CmsBlockPublishedContent } from "../../components/CmsBlockPublishedContent.tsx";
import { readPreviewConfig } from "../config/Config.ts";
import type { CmsBlockId } from "../../Model/CmsBlock.ts";

type Props = {
    contract: unknown;
    runtime?: unknown;
    bootstrapData?: { record: unknown } | CmsBlockPublications;
};

function selectPublished(bootstrap: Props["bootstrapData"], id: CmsBlockId) {
    if (!bootstrap) return null;
    if ("publishedById" in bootstrap) return bootstrap.publishedById[id];
    if (!isCmsBlockBootstrap(bootstrap) || bootstrap.record?.id !== id) return null;
    const {published, templateId, layoutId} = bootstrap.record;
    return published && {templateId, layoutId, ...published};
}

/** Server rendered view: no editor state, API client, or editor controls. */
export const WidgetView = ({ contract, bootstrapData }: Props) => {
    const { data } = readPreviewConfig(contract);
    const published = selectPublished(bootstrapData, data.blockId);
    if (published?.status !== "approved") return null;

    return (
        <CmsBlockPublishedContent
            revision={published}
            templateId={data.templateId}
            layoutId={data.layoutId ?? "image-above"}
        />
    );
};
