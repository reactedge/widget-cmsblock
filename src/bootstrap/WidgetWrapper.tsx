import { useActivityContext } from "../activity/Context/useActivityContext.ts";
import { isStructuredContract, readPreviewConfig, readWidgetConfig } from "./config/Config.ts";
import { useEffect, useMemo, useState } from "react";
import { SystemStateProvider } from "../state/System/SystemStateProvider.tsx";
import { SpinnerOverlay } from "../components/global/SpinnerOverlay.tsx";
import { StructuredContentEditor } from "../components/StructuredContentEditor.tsx";
import { WidgetCmsblock } from "../components/WidgetCmsblock.tsx";
import {
    isCmsBlockBootstrap,
    type CmsBlockBootstrap,
} from "../services/cmsblock/CmsBlockApi.ts";

type Props = {
    contract: unknown;
    runtime: unknown;
    bootstrap?: unknown;
};

export default function WidgetWrapper(props: Props) {
    const preview = useMemo(() => isStructuredContract(props.contract)
        ? readPreviewConfig(props.contract) : null, [props.contract]);
    if (preview) {
        const { data, settings } = preview;
        if (!data.structured) throw new Error("Missing structured content template.");
        return <StructuredContentEditor key={`${data.structured.templateId}:${data.structured.blockId}`}
            template={data.structured} title={data.title} colour={settings.colour} />;
    }
    return <LegacyWidgetWrapper {...props} />;
}

function LegacyWidgetWrapper({ contract, runtime, bootstrap }: Props) {
    const activity = useActivityContext();
    const [bootReady, setBootReady] = useState(false);
    const config = readWidgetConfig(contract, runtime, activity);
    const initialData: CmsBlockBootstrap | undefined = isCmsBlockBootstrap(bootstrap) &&
        (bootstrap.record === null || bootstrap.record.id === (config.runtime.blockId ?? "demo"))
        ? bootstrap
        : undefined;

    useEffect(() => {
        const frame = requestAnimationFrame(() => setBootReady(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <SystemStateProvider config={config.integrations} runtime={config.runtime} activity={activity}>
            {!bootReady
                ? <SpinnerOverlay />
                : <WidgetCmsblock config={config} bootstrap={initialData} />}
        </SystemStateProvider>
    );
}
