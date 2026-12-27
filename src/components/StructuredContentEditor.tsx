import { structuredFields, type StructuredTemplate } from "../Model/StructuredContent.ts";
import { useCmsBlockControllerContext } from "../state/CmsBlock/CmsBlockControllerContext.tsx";
import { Fields } from "./StructuredContentEditor/Fields.tsx";

export function StructuredContentEditor({ template }: { template: StructuredTemplate }) {
    const {draft, updateFields} = useCmsBlockControllerContext();
    return (
        <Fields fields={template.fields} content={structuredFields(draft, template)} onChange={updateFields} />
    );
}
