import type { TextField } from "../../Model/StructuredContent.ts";

type Props = { field: TextField; value: string; onChange: (value: string) => void; label?: string };

export function TextInput({ field, value, onChange, label }: Props) {
    return (
        <label className="structured-content__field">
            {label ?? field.label}
            {field.type !== "text"
                ? <textarea value={value} rows={3} maxLength={100_000} onChange={event => onChange(event.target.value)} />
                : <input value={value} maxLength={100_000} onChange={event => onChange(event.target.value)}
                    placeholder={field.key === "className" ? "Optional, e.g. cmsblock-cta-contact" : undefined} />}
        </label>
    );
}
