import { sanitizeRevision } from "../lib/sanitizeRevision.ts";
import type { CmsBlockRevision } from "../services/cmsblock/CmsBlockApi.ts";
import type { CmsBlockTemplateId } from "../Model/CmsBlock.ts";
import type { CmsBlockLayoutId } from "../Model/CmsBlockLayout.ts";

type Props = {
    revision: CmsBlockRevision;
    templateId: CmsBlockTemplateId;
    layoutId: CmsBlockLayoutId;
};

export function CmsBlockPublishedContent({ revision, templateId, layoutId }: Props) {
    const theme = revision.templateId ?? templateId;
    const layout = revision.layoutId ?? layoutId;
    return (
        <article
            className={`cmsblock-published cmsblock-theme--${theme} cmsblock-layout--${layout}`}
            data-cmsblock-published
        >
            <div dangerouslySetInnerHTML={{ __html: sanitizeRevision(revision.html) }} />
        </article>
    );
}
