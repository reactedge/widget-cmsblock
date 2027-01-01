import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    runtime?: unknown;
    bootstrap?: { record: unknown } | { blockId: string; published: unknown } | undefined;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;

export declare function WebsiteJsonLd(props: { contract: unknown; siteUrl: string }): ReactElement;
