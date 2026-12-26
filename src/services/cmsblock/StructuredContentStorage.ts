import { matchesContent, type StructuredContent, type StructuredTemplate } from "../../Model/StructuredContent.ts";

export type StructuredRevision = { revision: number; content: StructuredContent };
export type StructuredRecord = { draft: StructuredContent; published: StructuredRevision };
type StorageAccess = Pick<Storage, "getItem" | "setItem">;

export function storageKey(template: StructuredTemplate): string {
    return `reactedge:cmsblock:structured:v1:${template.templateId}:${template.blockId}`;
}

export function loadStructuredRecord(storage: StorageAccess, template: StructuredTemplate): StructuredRecord {
    const saved = storage.getItem(storageKey(template));
    if (saved === null) return { draft: template.initialContent, published: { revision: 0, content: template.initialContent } };
    const record = JSON.parse(saved) as StructuredRecord | null;
    if (!record || !matchesContent(template.fields, record.draft) || !record.published ||
        !Number.isSafeInteger(record.published.revision) || record.published.revision < 0 ||
        !matchesContent(template.fields, record.published.content)) {
        throw new Error("Stored content does not match the template.");
    }
    return record;
}

export function saveStructuredRecord(storage: StorageAccess, template: StructuredTemplate, record: StructuredRecord): void {
    storage.setItem(storageKey(template), JSON.stringify(record));
}
