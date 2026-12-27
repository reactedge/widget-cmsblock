import {expect, type Route} from "@playwright/test";
import type {CmsBlockRecord} from "../src/services/cmsblock/CmsBlockApi.ts";

function generateHtml(record: CmsBlockRecord) {
    const media = record.image
        ? '<img class="cmsblock-media" src="' + record.image.src + '" alt="' + record.image.alt + '">'
        : "";
    return '<div class="cmsblock-content">' + media +
        '<p class="cmsblock-copy">Draft: ' + record.source.content + '</p></div>';
}

function manualHtml({ source }: CmsBlockRecord) {
    const links = source.links?.map(({ href, label, className }, index) =>
        `<a href="${href}" class="${className ?? "cmsblock-cta-" + (index + 1)}">${label}</a>`);
    return source.content + (links?.join(" ") ?? "");
}

export class BlockService {
    readonly id: string;
    constructor(id = "demo") { this.id = id; }
    record: CmsBlockRecord | null = null;
    fail = "";
    calls: string[] = [];

    async respond(route: Route) {
        const request = route.request();
        const path = new URL(request.url()).pathname.split("/cmsblock/blocks/" + this.id)[1];
        const action = path ? request.method() + " " + path : request.method();
        this.calls.push(action);
        if (this.fail === action) {
            return route.fulfill({status: 503, json: {error: "Unavailable: " + action}});
        }
        if (action === "GET" && !this.record) return route.fulfill({status: 404});
        if (action === "PUT") {
            this.record = {
                id: this.id, revision: 0, published: null,
                ...this.record, ...request.postDataJSON(), pending: null,
            };
        } else if (action !== "GET") {
            this.revise(action, route);
        }
        await route.fulfill({json: this.record});
    }

    private revise(action: string, route: Route) {
        const record = this.record;
        if (!record) throw new Error("Expected a saved source");
        if (action === "POST /generate" || action === "POST /manual") {
            record.pending = {
                status: "inreview", revision: ++record.revision,
                html: action === "POST /manual" ? manualHtml(record) : generateHtml(record),
                css: "", layoutId: record.layoutId,
            };
            return;
        }
        if (!record.pending) throw new Error("Expected a pending revision");
        if (action === "PUT /pending") {
            const update = route.request().postDataJSON();
            expect(update.revision).toBe(record.pending.revision);
            record.pending.html = update.html;
            return;
        }
        if (action === "POST /approve") {
            record.published = {...record.pending, status: "approved"};
        } else {
            expect(action).toBe("POST /reject");
        }
        record.pending = null;
    }
}
