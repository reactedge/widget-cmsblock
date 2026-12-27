import { BlockIdSchema } from "./BlockId.ts";
import { z } from "zod";
import { StructuredContentSchema } from "./StructuredContentSchema.ts";

const WidgetSourceSchema = z.object({
    format: z.enum(["text", "html"]),
    content: z.string().max(100_000),
}).strict().default({ format: "text", content: "" });

const WidgetDataSchema = z.object({
    blockId: BlockIdSchema.optional(),
    title: z.string().min(1),
    source: WidgetSourceSchema,
    templateId: z.enum(["editorial", "feature", "promotion"]).default("editorial"),
    layoutId: z.enum(["image-above", "image-left", "image-right"]).optional(),
    structured: StructuredContentSchema.optional(),
    image: z.object({
        src: z.string().url().max(2000),
        alt: z.string().max(500),
    }).strict().optional(),
}).strict();

const WidgetSettingsSchema = z.object({
    colour: z.string(),
}).passthrough();

export const WidgetConfigSchema = z.object({
    data: WidgetDataSchema,
    settings: WidgetSettingsSchema,
    integration: z.object({
        requires: z.array(z.literal("cmsblockApi")).length(1),
    }),
});

export type SchemaWidgetConfig =
    z.infer<typeof WidgetConfigSchema>;

export function parseConfig(
    input: unknown
): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
