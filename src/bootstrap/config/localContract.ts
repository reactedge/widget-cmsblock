/** Local development uses the same contract selection for the editor and SSR. */
export function localContract(selected: string | null) {
    if (selected === "demo") {
        return {
            data: { title: "CMS Block", source: { format: "text", content: "Add your content here." } },
            settings: { colour: "#1f2937" },
            integration: { requires: ["cmsblockApi"] },
        };
    }
    return selected === "florist-region" || selected === "region" ? "florist-region.json" : "florist-banner.json";
}
