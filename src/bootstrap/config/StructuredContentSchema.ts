import { BlockIdSchema } from "./BlockId.ts";
import { z } from "zod";
import { matchesContent } from "../../Model/StructuredContent.ts";

const key = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/)
    .refine(value => !["constructor", "prototype", "__proto__"].includes(value));
const label = z.string().trim().min(1).max(150);
const textField = z.strictObject({ key, label, type: z.enum(["text", "textarea", "html"]) });
const collectionField = z.strictObject({
    key, label, type: z.literal("collection"), fields: z.array(textField).min(1).max(20),
});
const objectField = z.strictObject({ key, label, type: z.literal("object"), fields: z.array(textField).min(1).max(20) });
const field = z.union([textField, collectionField, objectField]);
const row = z.record(key, z.string().max(100_000));

export const StructuredContentSchema = z.strictObject({
    blockId: BlockIdSchema,
    templateId: key,
    fields: z.array(field).min(1).max(50),
    initialContent: z.record(key, z.union([z.string().max(100_000), row, z.array(row).max(100)])),
}).superRefine((template, ctx) => {
    const unique = (fields: { key: string }[]) => new Set(fields.map(item => item.key)).size === fields.length;
    if (!unique(template.fields) || template.fields.some(item => (item.type === "collection" || item.type === "object") && !unique(item.fields))) {
        ctx.addIssue({ code: "custom", path: ["fields"], message: "Field keys must be unique within their group." });
    }
    if (!matchesContent(template.fields, template.initialContent)) {
        ctx.addIssue({ code: "custom", path: ["initialContent"], message: "Content must match the declared fields." });
    }
});
