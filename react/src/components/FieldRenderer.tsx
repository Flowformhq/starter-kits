import type { Field, FieldState } from "../lib/flowform";

interface FieldRendererProps {
  field: Field;
  value: string;
  fieldState?: FieldState;
  onChange: (value: string) => void;
}

export default function FieldRenderer({
  field,
  value,
  fieldState,
  onChange,
}: FieldRendererProps) {
  // If a condition says this field should be hidden, render nothing.
  if (fieldState && !fieldState.is_visible) return null;

  const isRequired = fieldState ? fieldState.is_required : field.is_required;
  const component = field.field_type.component;

  // Display-only components
  if (component === "heading-display") {
    return <h3 className="text-lg font-semibold mt-4 mb-1">{field.label}</h3>;
  }
  if (component === "paragraph-display") {
    return (
      <p className="text-gray-600 mb-3">{field.description ?? field.label}</p>
    );
  }

  const labelEl = (
    <label htmlFor={field.code} className="block text-sm font-medium text-gray-700 mb-1">
      {field.label}
      {isRequired && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );

  const description = field.description ? (
    <p id={`${field.code}-desc`} className="text-xs text-gray-500 mt-1">{field.description}</p>
  ) : null;

  const baseInput =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none";

  switch (component) {
    case "textarea-input":
      return (
        <div className="mb-4">
          {labelEl}
          <textarea
            id={field.code}
            className={baseInput}
            rows={4}
            placeholder={field.placeholder ?? ""}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {description}
        </div>
      );

    case "select-input":
      return (
        <div className="mb-4">
          {labelEl}
          <select
            id={field.code}
            className={baseInput}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">
              {field.placeholder ?? "Select an option"}
            </option>
            {field.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {description}
        </div>
      );

    case "checkbox-input":
      return (
        <div className="mb-4">
          <label htmlFor={field.code} className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              id={field.code}
              type="checkbox"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={value === "1" || value === "true"}
              aria-required={isRequired}
              onChange={(e) => onChange(e.target.checked ? "1" : "0")}
            />
            {field.label}
            {isRequired && <span className="text-red-500">*</span>}
          </label>
          {description}
        </div>
      );

    case "radio-input":
      return (
        <div className="mb-4">
          <div id={`${field.code}-label`} className="block text-sm font-medium text-gray-700 mb-1">
            {field.label}
            {isRequired && <span className="text-red-500 ml-0.5">*</span>}
          </div>
          <div role="radiogroup" aria-labelledby={`${field.code}-label`} className="space-y-1">
            {field.options.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name={field.code}
                  value={opt.value}
                  checked={value === opt.value}
                  aria-required={isRequired}
                  onChange={() => onChange(opt.value)}
                  className="border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
          {description}
        </div>
      );

    case "date-input":
      return (
        <div className="mb-4">
          {labelEl}
          <input
            id={field.code}
            type="date"
            className={baseInput}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {description}
        </div>
      );

    case "email-input":
      return (
        <div className="mb-4">
          {labelEl}
          <input
            id={field.code}
            type="email"
            className={baseInput}
            placeholder={field.placeholder ?? ""}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {description}
        </div>
      );

    case "number-input":
      return (
        <div className="mb-4">
          {labelEl}
          <input
            id={field.code}
            type="number"
            className={baseInput}
            placeholder={field.placeholder ?? ""}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {description}
        </div>
      );

    case "file-input":
      return (
        <div className="mb-4">
          {labelEl}
          <input
            id={field.code}
            type="file"
            className="block w-full text-sm text-gray-500 file:mr-4 file:rounded file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-400 mt-1">
            File uploads are not sent via the API in this demo.
          </p>
          {description}
        </div>
      );

    default:
      return (
        <div className="mb-4">
          {labelEl}
          <input
            id={field.code}
            type="text"
            className={baseInput}
            placeholder={field.placeholder ?? ""}
            value={value}
            required={isRequired}
            aria-required={isRequired}
            aria-describedby={field.description ? `${field.code}-desc` : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {description}
        </div>
      );
  }
}
