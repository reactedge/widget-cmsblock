import sanitizeHtml from "sanitize-html";

// This boundary also covers unsaved review edits and previously published revisions.
export function sanitizeRevision(html: string): string {
    return sanitizeHtml(html, {
        allowedTags: [
            "article", "section", "div", "p", "span", "br", "strong", "em", "b", "i", "u", "s",
            "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "a", "img",
            "figure", "figcaption", "code", "pre", "hr",
        ],
        allowedAttributes: {
            "*": ["class"],
            a: ["href", "title"],
            img: ["src", "alt", "loading"],
            section: ["data-cmsblock"],
        },
        allowedClasses: { "*": ["cmsblock-*"] },
        allowedSchemes: ["https", "mailto"],
        allowProtocolRelative: false,
        transformTags: {
            a(tagName, attribs) {
                if (!/^(?:https:\/\/|mailto:|#|\/(?![/\\]))/i.test(attribs.href ?? "")) delete attribs.href;
                return { tagName, attribs };
            },
        },
        exclusiveFilter: frame => frame.tag === "img" && !/^https:\/\//i.test(frame.attribs.src ?? ""),
    });
}
