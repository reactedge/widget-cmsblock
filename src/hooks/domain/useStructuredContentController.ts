import { useEffect, useState } from "react";
import { matchesContent, sameContent, type StructuredContent, type StructuredTemplate } from "../../Model/StructuredContent.ts";
import { loadStructuredRecord, saveStructuredRecord, type StructuredRecord } from "../../services/cmsblock/StructuredContentStorage.ts";

export function useStructuredContentController(template: StructuredTemplate) {
    const [record, setRecord] = useState<StructuredRecord | null>(null);
    const [draft, setDraft] = useState<StructuredContent>(template.initialContent);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            try {
                const loaded = loadStructuredRecord(window.localStorage, template);
                setRecord(loaded);
                setDraft(loaded.draft);
                setError("");
            } catch {
                setRecord(null);
                setError("Could not load browser-local content.");
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [template]);

    const dirty = record !== null && !sameContent(draft, record.draft);
    function persist(next: StructuredRecord, feedback: string) {
        try {
            if (!matchesContent(template.fields, next.draft) || !matchesContent(template.fields, next.published.content)) {
                throw new Error("Content does not match the template.");
            }
            saveStructuredRecord(window.localStorage, template, next);
            setRecord(next);
            setError("");
            setMessage(feedback);
        } catch {
            setError("Could not save browser-local content.");
            setMessage("");
        }
    }

    return {
        record, draft, error, message, dirty,
        canPublish: record !== null && !dirty && !sameContent(record.draft, record.published.content),
        edit: (content: StructuredContent) => { setDraft(content); setMessage(""); },
        discard: () => { if (record) setDraft(record.draft); setMessage(""); },
        save: () => { if (record && dirty) persist({ ...record, draft }, "Draft saved locally."); },
        publish: () => {
            if (record && !dirty && !sameContent(record.draft, record.published.content)) {
                persist({ ...record, published: { revision: record.published.revision + 1, content: record.draft } },
                    "Revision published locally.");
            }
        },
    };
}
