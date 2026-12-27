import { expect, test } from "@playwright/test";
import { isContractRequest } from "./contracts.ts";

test("Allow hosts to configure a CMSBlock identifier so the existing API workflow addresses the selected block.", async ({ page }) => {
    const calls: string[] = [];
    const id = "9New_block-21";
    await page.route(isContractRequest, route => route.fulfill({ json: {
        data: { blockId: id, title: "Named block", source: { format: "text", content: "Initial content" } },
        settings: { colour: "#234" }, integration: { requires: ["cmsblockApi"] },
    } }));
    await page.route("**/reactedge-runtime.json", route => route.fulfill({ json: {
        integrations: { cmsblockApi: { api: new URL(route.request().url()).origin } },
        context: { storeCode: "test", sku: "ABC", blockId: "runtime_7" },
    } }));
    await page.route("**/cmsblock/blocks/**", route => {
        calls.push(new URL(route.request().url()).pathname);
        return route.fulfill({ status: 404 });
    });
    await page.goto("/");
    await expect(page.getByLabel("Source content")).toBeVisible();
    expect(calls).toEqual([`/cmsblock/blocks/${id}`]);
});
