import type { CmsBlockDraft } from "../../Model/CmsBlock.ts";
import { sanitizeRevision, validReference } from "../../lib/sanitizeRevision.ts";

function ctaClass(className: string | undefined, index: number) {
    return className && /^cmsblock-cta-[a-z0-9][a-z0-9_-]{0,49}$/.test(className)
        ? className : `cmsblock-cta-${index + 1}`;
}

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
                    {source.links?.map(({ label, href, className }, i) => validReference(href, true)
                        ? <a key={i} href={href} className={ctaClass(className, i)}>{label}</a> : null)}
                </section>
                {image && validReference(image.src) && (
                    <figure className="cmsblock-media"><img src={image.src} alt={image.alt} /></figure>
                )}
            </section>
        </article>
    );
}
