import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    runtime?: unknown;
    bootstrap?: { record: unknown } | undefined;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
