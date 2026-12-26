import type { StructuredTemplate } from "../Model/StructuredContent.ts";
import { useStructuredContentController } from "../hooks/domain/useStructuredContentController.ts";
import { Fields } from "./StructuredContentEditor/Fields.tsx";
import { RevisionPreview } from "./StructuredContentEditor/RevisionPreview.tsx";

export function StructuredContentEditor({ template, title, colour }: { template: StructuredTemplate; title: string; colour: string }) {
    const { record, draft, error, message, dirty, canPublish, edit, discard, save, publish } =
        useStructuredContentController(template);
    return (
        <section className="cmsblock-editor structured-content" aria-label={title}>
            <h2 style={{ color: colour }}>{title}</h2>
            <p>Local experiment: changes are stored in this browser only. No live website is updated.</p>
            {error && <p role="alert" className="cmsblock-editor__error">{error}</p>}
            {message && <p role="status" className="cmsblock-editor__message">{message}</p>}
            {record && <>
                <Fields fields={template.fields} content={draft} onChange={edit} />
                <section className="cmsblock-editor__actions" aria-label="Revision actions">
                    <button type="button" disabled={!dirty} onClick={save}>Save draft</button>
                    <button type="button" disabled={!dirty} onClick={discard}>Discard changes</button>
                    <button type="button" disabled={!canPublish} onClick={publish}>Publish saved draft</button>
                </section>
                <RevisionPreview title="Saved draft" content={record.draft} />
                <RevisionPreview title={`Published revision ${record.published.revision}`} content={record.published.content} />
            </>}
        </section>
    );
}
