import { emptyRow, type CollectionField, type StructuredRow } from "../../Model/StructuredContent.ts";
import { TextInput } from "./TextInput.tsx";

type Props = { field: CollectionField; rows: StructuredRow[]; onChange: (rows: StructuredRow[]) => void };

export function CollectionInput({ field, rows, onChange }: Props) {
    return (
        <fieldset className="structured-content__collection">
            <legend>{field.label}</legend>
            {rows.map((row, index) => (
                <fieldset key={index} className="structured-content__row">
                    <legend>{field.label} {index + 1}</legend>
                    {field.fields.map(column => (
                        <TextInput key={column.key} field={column} value={row[column.key] ?? ""}
                            label={`${column.label} ${index + 1}`}
                            onChange={value => onChange(rows.map((item, i) =>
                                i === index ? { ...item, [column.key]: value } : item))} />
                    ))}
                    <button type="button" onClick={() => onChange(rows.filter((_, i) => i !== index))}>
                        Remove {field.label} {index + 1}
                    </button>
                </fieldset>
            ))}
            <button type="button" disabled={rows.length >= 100} onClick={() => onChange([...rows, emptyRow(field.fields)])}>
                Add {field.label}
            </button>
        </fieldset>
    );
}
