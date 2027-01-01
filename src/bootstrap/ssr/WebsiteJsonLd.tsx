import { z } from "zod";
import { StructuredContentSchema } from "../config/StructuredContentSchema.ts";

const contractSchema = z.object({
    data: z.object({ structured: StructuredContentSchema }),
});
const websiteSchema = z.strictObject({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(2000).optional(),
    inLanguage: z.string().trim().min(1).max(64).optional(),
});

/** Contract-only SSR. Never accept arbitrary script markup or a published HTML revision. */
export function WebsiteJsonLd({ contract, siteUrl }: { contract: unknown; siteUrl: string }) {
    const { data: { structured } } = contractSchema.parse(contract);
    if (structured.templateId !== "website" || structured.fields.some(field => field.type === "html")) {
        throw new Error("Expected a plain-text website template.");
    }
    const content = websiteSchema.parse(structured.initialContent);
    const url = new URL(siteUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) {
        throw new Error("Expected an HTTP(S) site origin.");
    }
    const homepage = url.origin + "/";
    const website = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": homepage + "#website",
        url: homepage,
        ...content,
    };
    const json = JSON.stringify(website).replace(/</g, "\\u003c");
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
