export type TextField = { key: string; label: string; type: "text" | "textarea" | "html" };
export type CollectionField = { key: string; label: string; type: "collection"; fields: TextField[] };
export type ObjectField = { key: string; label: string; type: "object"; fields: TextField[] };
export type StructuredField = TextField | CollectionField | ObjectField;
export type StructuredRow = Record<string, string>;
export type StructuredContent = Record<string, string | StructuredRow | StructuredRow[]>;
export type StructuredTemplate = {
    blockId: string;
    templateId: string;
    fields: StructuredField[];
    initialContent: StructuredContent;
};

function matchesRow(fields: TextField[], row: unknown): row is StructuredRow {
    if (!row || typeof row !== "object" || Array.isArray(row)) return false;
    const values = row as Record<string, unknown>;
    return Object.keys(values).length === fields.length &&
        fields.every(field => Object.hasOwn(values, field.key) && typeof values[field.key] === "string" && (values[field.key] as string).length <= 100_000);
}

export function matchesContent(fields: StructuredField[], content: unknown): content is StructuredContent {
    if (!content || typeof content !== "object" || Array.isArray(content)) return false;
    const values = content as Record<string, unknown>;
    return Object.keys(values).length === fields.length && fields.every(field => {
        if (!Object.hasOwn(values, field.key)) return false;
        const value = values[field.key];
        return field.type === "collection"
            ? Array.isArray(value) && value.length <= 100 && value.every(row => matchesRow(field.fields, row))
            : field.type === "object" ? matchesRow(field.fields, value)
                : typeof value === "string" && value.length <= 100_000;
    });
}

export function sameContent(left: StructuredContent, right: StructuredContent): boolean {
    return JSON.stringify(left) === JSON.stringify(right);
}

export function emptyRow(fields: TextField[]): StructuredRow {
    return Object.fromEntries(fields.map(field => [field.key, ""]));
}
