import type { CmsBlockDraft } from "../../Model/CmsBlock.ts";
import { sanitizeRevision, validReference } from "../../lib/sanitizeRevision.ts";

/** Contract-only preview. Hosted pages always use the approved API revision. */
export function StructuredPreview({ draft }: { draft: CmsBlockDraft }) {
    const { source, image, layoutId, templateId } = draft;
    return (
        <article className={`cmsblock-published cmsblock-theme--${templateId} cmsblock-layout--${layoutId}`}>
            <section className="cmsblock-content">
                <section className="cmsblock-copy">
                    {source.eyebrow && <p className="cmsblock-eyebrow">{source.eyebrow}</p>}
                    {source.title && <h2>{source.title}</h2>}
                    <section dangerouslySetInnerHTML={{ __html: sanitizeRevision(source.content) }} />
                    {source.links?.map(({ label, href }, i) => validReference(href, true)
                        ? <a key={i} href={href}>{label}</a> : null)}
                </section>
                {image && validReference(image.src) && (
                    <figure className="cmsblock-media"><img src={image.src} alt={image.alt} /></figure>
                )}
            </section>
        </article>
    );
}
