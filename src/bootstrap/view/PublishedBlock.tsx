import { isCmsBlockBootstrap, type CmsBlockRevision } from "../../services/cmsblock/CmsBlockApi.ts";
import { CmsBlockPublishedContent } from "../../components/CmsBlockPublishedContent.tsx";

export type Publications = { publishedById: Record<string, CmsBlockRevision | null> };

function selectRevision(bootstrap: unknown, id: string) {
    if (isCmsBlockBootstrap(bootstrap)) {
        const record = bootstrap.record;
        if (!record?.published || record.id !== id) return null;
        return { templateId: record.templateId, layoutId: record.layoutId, ...record.published };
    }
    return (bootstrap as Publications | undefined)?.publishedById?.[id];
}

export function PublishedBlock({ bootstrap, id }: { bootstrap: unknown; id: string }) {
    const published = selectRevision(bootstrap, id);
    if (published?.status !== "approved") return null;
    return (
        <CmsBlockPublishedContent
            revision={published}
            templateId={published.templateId ?? "editorial"}
            layoutId={published.layoutId ?? "image-above"}
        />
    );
}
