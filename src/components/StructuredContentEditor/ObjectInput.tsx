import type { ObjectField, StructuredRow } from "../../Model/StructuredContent.ts";
import { TextInput } from "./TextInput.tsx";

export function ObjectInput({ field, value, onChange }: {
    field: ObjectField; value: StructuredRow; onChange: (value: StructuredRow) => void;
}) {
    return (
        <fieldset className="structured-content__collection">
            <legend>{field.label}</legend>
            {field.fields.map(item => (
                <TextInput key={item.key} field={item} value={value[item.key] ?? ""}
                    onChange={next => onChange({ ...value, [item.key]: next })} />
            ))}
        </fieldset>
    );
}
