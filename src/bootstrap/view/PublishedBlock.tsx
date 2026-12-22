import { isCmsBlockBootstrap } from "../../services/cmsblock/CmsBlockApi.ts";
import { CmsBlockPublishedContent } from "../../components/CmsBlockPublishedContent.tsx";

export function PublishedBlock({ bootstrap }: { bootstrap: unknown }) {
    if (!isCmsBlockBootstrap(bootstrap)) return null;
    const { record } = bootstrap;
    const published = record?.published;
    if (!record || !published) return null;

    return (
        <CmsBlockPublishedContent
            revision={published}
            templateId={record.templateId}
            layoutId={published.layoutId ?? record.layoutId ?? "image-above"}
        />
    );
}
