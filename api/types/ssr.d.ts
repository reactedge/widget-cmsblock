import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    runtime: unknown;
    bootstrap: { record: unknown } | { publishedById: Record<string, { html: string; css: string; revision: number; status: "approved" } | null> };
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
