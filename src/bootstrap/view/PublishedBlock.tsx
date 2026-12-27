import { isCmsBlockBootstrap, type CmsBlockPublication } from "../../services/cmsblock/CmsBlockApi.ts";
import { CmsBlockPublishedContent } from "../../components/CmsBlockPublishedContent.tsx";

function selectRevision(bootstrap: unknown, id: string) {
    if (isCmsBlockBootstrap(bootstrap)) {
        const record = bootstrap.record;
        if (!record?.published || record.id !== id) return null;
        return { templateId: record.templateId, layoutId: record.layoutId, ...record.published };
    }
    const publication = bootstrap as CmsBlockPublication | undefined;
    return publication?.blockId === id ? publication.published : null;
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
