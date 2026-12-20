import type { PreviewProps } from "../../../api/types/ssr.js";
import { isCmsBlockBootstrap } from "../../services/cmsblock/CmsBlockApi.ts";
import { WIDGET_ID } from "../config/Config.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract, runtime, bootstrap }: PreviewProps) {
    return (
        <div className={`reactedge-${WIDGET_ID}`}>
            {isCmsBlockBootstrap(bootstrap) && (
                <WidgetView contract={contract} runtime={runtime} bootstrapData={bootstrap} />
            )}
        </div>
    );
}
