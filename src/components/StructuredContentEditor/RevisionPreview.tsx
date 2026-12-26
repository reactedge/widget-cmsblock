import type { StructuredContent } from "../../Model/StructuredContent.ts";

export function RevisionPreview({ title, content }: { title: string; content: StructuredContent }) {
    return (
        <section className="cmsblock-editor__preview" aria-label={title}>
            <h3>{title}</h3>
            <pre>{JSON.stringify(content, null, 2)}</pre>
        </section>
    );
}
