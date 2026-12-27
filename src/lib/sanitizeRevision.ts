import sanitizeHtml from "sanitize-html";

export function validReference(value: unknown, allowFragment = false): value is string {
    if (typeof value !== "string" || value.length > 2000) return false;
    // eslint-disable-next-line no-control-regex -- URL parsers can silently drop control characters.
    if (/[\\\u0000-\u0020\u007f]/.test(value)) return false;
    if (allowFragment && value.startsWith("#")) return true;
    if (value.startsWith("/")) return !value.startsWith("//");
    return /^https:\/\/[^/]/i.test(value) && URL.canParse(value);
}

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
                if (!validReference(attribs.href, true) && !/^mailto:/i.test(attribs.href ?? "")) delete attribs.href;
                return { tagName, attribs };
            },
        },
        exclusiveFilter: frame => frame.tag === "img" && !validReference(frame.attribs.src),
    });
}
