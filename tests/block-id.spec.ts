import { expect, test } from "@playwright/test";

test("Allow hosts to configure a CMSBlock identifier so the existing API workflow addresses the selected block.", async ({ page }) => {
    const calls: string[] = [];
    await page.route("**/florist-banner.json", route => route.fulfill({ json: {
        data: { title: "Named block", source: { format: "text", content: "Initial content" } },
        settings: { colour: "#234" }, integration: { requires: ["cmsblockApi"] },
    } }));
    await page.route("**/reactedge-runtime.json", route => route.fulfill({ json: {
        integrations: { cmsblockApi: { api: new URL(route.request().url()).origin } },
        context: { storeCode: "test", sku: "demo", blockId: "florist-banner" },
    } }));
    await page.route("**/cmsblock/blocks/**", route => {
        calls.push(new URL(route.request().url()).pathname);
        return route.fulfill({ status: 404 });
    });
    await page.goto("/?reactedge_debug=eager");
    await expect(page.getByLabel("Source content")).toBeVisible();
    expect(calls).toEqual(["/cmsblock/blocks/florist-banner"]);
});
