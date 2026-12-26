import type { StructuredContent, StructuredField, StructuredRow } from "../../Model/StructuredContent.ts";
import { TextInput } from "./TextInput.tsx";
import { ObjectInput } from "./ObjectInput.tsx";
import { CollectionInput } from "./CollectionInput.tsx";

type Props = { fields: StructuredField[]; content: StructuredContent; onChange: (value: StructuredContent) => void };

export function Fields({ fields, content, onChange }: Props) {
    return (
        <section className="cmsblock-editor__fields" aria-label="Editable content">
            {fields.map(field => field.type === "collection"
                ? <CollectionInput key={field.key} field={field} rows={content[field.key] as StructuredRow[]}
                    onChange={rows => onChange({ ...content, [field.key]: rows })} />
                : field.type === "object"
                    ? <ObjectInput key={field.key} field={field} value={content[field.key] as StructuredRow}
                        onChange={value => onChange({ ...content, [field.key]: value })} />
                    : <TextInput key={field.key} field={field} value={content[field.key] as string}
                    onChange={value => onChange({ ...content, [field.key]: value })} />)}
        </section>
    );
}
