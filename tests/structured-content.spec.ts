import { isContractRequest, loadContract, structuredTemplate } from "./contracts.ts";
import { expect, test, type Page } from "@playwright/test";
import { BlockService } from "./BlockService.ts";

let banner: BlockService;
let region: BlockService;

test.beforeEach(async ({ page }) => {
    banner = new BlockService(structuredTemplate("banner").blockId);
    region = new BlockService(structuredTemplate("region").blockId);
    await page.route("**/reactedge-runtime.json", route => route.fulfill({ json: {
        integrations: { cmsblockApi: { api: new URL(route.request().url()).origin } },
        context: { storeCode: "test", sku: "ABC" },
    } }));
    for (const service of [banner, region]) {
        await page.route("**/cmsblock/blocks/" + service.id + "**", route => service.respond(route));
    }
});

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const title = (page: Page) => page.getByLabel("Title", { exact: true });
const content = (page: Page) => page.getByRole("textbox", { name: "Content (HTML)", exact: true });
const live = (page: Page) => page.locator("[data-cmsblock-published]");

async function openEditor(page: Page, name: "banner" | "region") {
    const contract = loadContract(name);
    await page.unroute(isContractRequest);
    await page.route(isContractRequest, route => route.fulfill({ json: contract }));
    await page.goto("/");
}

async function save(page: Page) {
    await button(page, "Save source").click();
    await expect(button(page, "Prepare manual draft")).toBeEnabled();
}

async function prepare(page: Page) {
    await save(page);
    await button(page, "Prepare manual draft").click();
    await expect(page.getByLabel("Draft HTML")).toBeVisible();
}

test("Show a single structured content editor with the fields defined by the selected contract.", async ({ page }) => {
    await openEditor(page, "banner");
    await expect(page.locator("cmsblock-widget")).toHaveCount(1);
    await expect(page.getByLabel("Image path")).toHaveValue("/5409710.webp");
    await expect(title(page)).toHaveValue("Your local Bristol florist");
    await expect(page.getByLabel("Link destination")).toHaveValue("/contact");
    expect(banner.calls).toEqual(["GET"]);
    expect(region.calls).toEqual([]);
    await openEditor(page, "region");
    await expect(page.locator("cmsblock-widget")).toHaveCount(1);
    await expect(title(page)).toHaveValue("Flowers within 24 hours");
    await expect(content(page)).toHaveValue(/BS8/);
    await expect(page.getByLabel("Link text 1")).toHaveValue("Check your postcode");
    await expect(page.getByLabel("Image path")).toHaveCount(0);
    expect(region.calls).toEqual(["GET"]);
});

test("Allow content editors to edit, add and remove entries from a structured content collection.", async ({ page }) => {
    await openEditor(page, "region");
    await button(page, "Add CTA link").click();
    await page.getByLabel("Link text 2").fill("New link");
    await page.getByLabel("Link destination 2").fill("/delivery");
    await button(page, "Remove CTA link 1").click();
    await save(page);
    expect(region.record?.source.links).toEqual([{ label: "New link", href: "/delivery" }]);
    await page.reload();
    await expect(page.getByLabel("Link text 1")).toHaveValue("New link");
    await expect(page.getByLabel("Link destination 1")).toHaveValue("/delivery");
});

test("Allow editors to assign a separate CSS class to each call-to-action link and retain it through publication.", async ({ page }) => {
    await openEditor(page, "region");
    await page.getByLabel("CSS class 1").fill("cmsblock-cta-local");
    await button(page, "Add CTA link").click();
    await page.getByLabel("Link text 2").fill("Order now");
    await page.getByLabel("Link destination 2").fill("/order");
    await page.getByLabel("CSS class 2").fill("cmsblock-cta-order");
    await prepare(page);
    const preview = page.locator('[aria-label="CMSBlock draft"]');
    await expect(preview.getByRole("link", { name: "Order now" })).toHaveClass("cmsblock-cta-order");
    await button(page, "Approve and publish").click();
    await expect(live(page)).toBeVisible();
    await page.reload();
    await expect(live(page).getByRole("link", { name: "Check your postcode" })).toHaveClass("cmsblock-cta-local");
    await expect(live(page).getByRole("link", { name: "Order now" })).toHaveClass("cmsblock-cta-order");
    await button(page, "Edit").click();
    await expect(page.getByLabel("CSS class 2")).toHaveValue("cmsblock-cta-order");
    await openEditor(page, "banner");
    await expect(page.getByLabel("CSS class")).toHaveValue("cmsblock-cta-contact");
});

test("Review and publish a saved block manually without invoking AI.", async ({ page }) => {
    await openEditor(page, "banner");
    await title(page).fill("Updated heading");
    await page.getByLabel("Eyebrow").fill("Today");
    await page.getByLabel("Image path").fill("/new.webp");
    await page.getByLabel("Image alternative text").fill("Bouquet");
    await button(page, "Use Image right layout").click();
    await content(page).fill("<p>Order <strong>today</strong></p>");
    await prepare(page);
    expect(banner.record).toMatchObject({
        source: { title: "Updated heading", eyebrow: "Today", links: [{ label: "Talk to a florist", href: "/contact" }] },
        image: { src: "/new.webp", alt: "Bouquet" }, layoutId: "image-right",
    });
    await expect(page.locator('[aria-label="CMSBlock draft"] strong')).toHaveText("today");
    await button(page, "Approve and publish").click();
    await expect(live(page).locator("strong")).toHaveText("today");
    await expect(live(page).locator("pre")).toHaveCount(0);
    expect(banner.calls.filter(call => call !== "GET")).toEqual(["PUT", "POST /manual", "POST /approve"]);
});

test("Keep published HTML independent of unsaved changes and saved drafts across blocks and reloads.", async ({ page }) => {
    await openEditor(page, "banner");
    await content(page).fill("<p>Published banner</p>");
    await prepare(page);
    await button(page, "Approve and publish").click();
    await button(page, "Edit").click();
    await content(page).fill("<p>Next banner</p>");
    await save(page);
    await openEditor(page, "region");
    await content(page).fill("<p>Region only</p>");
    await prepare(page);
    await button(page, "Approve and publish").click();
    await expect(live(page)).toContainText("Region only");
    await openEditor(page, "banner");
    await expect(live(page)).toContainText("Published banner");
    await button(page, "Edit").click();
    await expect(content(page)).toHaveValue("<p>Next banner</p>");
    await content(page).fill("Unsaved");
    await button(page, "Reset changes").click();
    await expect(content(page)).toHaveValue("<p>Next banner</p>");
    await openEditor(page, "region");
    await expect(live(page)).toContainText("Region only");
});

test("Remove unsafe markup from the review preview and published HTML.", async ({ page }) => {
    await openEditor(page, "region");
    await prepare(page);
    await page.getByLabel("Draft HTML").fill('<p onclick="bad()">Safe</p><script>bad()</script><a href="jav&#97;script:x">x</a>');
    const preview = page.locator('[aria-label="CMSBlock draft"]');
    await expect(preview.locator("p")).toHaveText("Safe");
    await expect(preview.locator("script, [onclick], a[href]")).toHaveCount(0);
    await button(page, "Save HTML").click();
    await button(page, "Approve and publish").click();
    await expect(live(page).locator("p")).toHaveText("Safe");
    await expect(live(page).locator("script, [onclick], a[href]")).toHaveCount(0);
});
