import type { CmsBlockDraft, CmsBlockLink } from "./CmsBlock.ts";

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
    const expected = Object.hasOwn(values, "className") ? fields : fields.filter(field => field.key !== "className");
    return Object.keys(values).length === expected.length &&
        expected.every(({key}) => Object.hasOwn(values, key) && typeof values[key] === "string" && values[key].length <= 100_000);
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

export function emptyRow(fields: TextField[]): StructuredRow {
    return Object.fromEntries(fields.map(field => [field.key, ""]));
}

type Presentation = {
    templateId: CmsBlockDraft["templateId"];
    layoutId?: CmsBlockDraft["layoutId"] | undefined;
};

function linksFromCta(cta: StructuredContent["cta"] | undefined): CmsBlockLink[] {
    if (!cta || typeof cta === "string") return [];
    const rows = Array.isArray(cta) ? cta : [cta];
    return rows.map(({label, href, className}) => ({
        label: label ?? "",
        href: href ?? "",
        ...(className?.trim() ? {className} : {}),
    }));
}

function imageFromFields(image: StructuredContent["image"] | undefined) {
    if (typeof image !== "object" || Array.isArray(image)) return undefined;
    return {src: image.src ?? "", alt: image.alt ?? ""};
}

export function structuredDraft(content: StructuredContent, presentation: Presentation): CmsBlockDraft {
    const { cta, eyebrow, title } = content;
    const media = imageFromFields(content.image);
    return {
        source: {
            format: "html",
            eyebrow: typeof eyebrow === "string" ? eyebrow : "",
            title: typeof title === "string" ? title : "",
            content: typeof content.content === "string" ? content.content : "",
            links: linksFromCta(cta),
        },
        templateId: presentation.templateId,
        layoutId: presentation.layoutId ?? (media ? "image-left" : "image-above"),
        ...(media ? {image: media} : {}),
    };
}

export function structuredFields(draft: CmsBlockDraft, template: StructuredTemplate): StructuredContent {
    const {eyebrow, title, content, links = []} = draft.source;
    const collection = template.fields.some(field => field.key === "cta" && field.type === "collection");
    return {
        eyebrow: eyebrow ?? "",
        title: title ?? "",
        content,
        ...(template.initialContent.image ? {image: draft.image ?? {src: "", alt: ""}} : {}),
        cta: collection ? links : links[0] ?? {label: "", href: ""},
    };
}
