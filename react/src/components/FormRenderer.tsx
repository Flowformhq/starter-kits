import { useMemo, type ReactNode } from "react";
import { FlowFormClient } from "../lib/flowform";
import { useFlowForm } from "../hooks/useFlowForm";
import FieldRenderer from "./FieldRenderer";

export interface BackLinkProps {
  to: string;
  className: string;
  children: ReactNode;
}

export interface FlowFormFormProps {
  client: FlowFormClient;
  formUuid: string;
  /** Where the "back" links point. Omit to hide them. */
  backTo?: string;
  /** Render the back links with your router (defaults to a plain <a>). */
  renderLink?: (props: BackLinkProps) => ReactNode;
}

const defaultLink = ({ to, className, children }: BackLinkProps) => (
  <a href={to} className={className}>
    {children}
  </a>
);

export default function FlowFormForm({
  client,
  formUuid,
  backTo,
  renderLink = defaultLink,
}: FlowFormFormProps) {
  const back = (className: string, children: ReactNode) =>
    backTo === undefined ? null : renderLink({ to: backTo, className, children });

  const {
    schema,
    currentStep,
    progress,
    fieldStates,
    values,
    loading,
    error,
    completed,
    setValue,
    nextStep,
    prevStep,
    submitForm,
  } = useFlowForm(client, formUuid);

  const isFirstStep = useMemo(
    () =>
      schema && currentStep
        ? currentStep.step_number === schema.steps[0]?.step_number
        : true,
    [schema, currentStep]
  );

  const isLastStep = useMemo(
    () =>
      schema && currentStep
        ? currentStep.step_number ===
          schema.steps[schema.steps.length - 1]?.step_number
        : false,
    [schema, currentStep]
  );

  // ---- completed state ----------------------------------------------------

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Form submitted!</h2>
          <p className="mt-2 text-gray-600">Thank you for your response.</p>
          {back("mt-6 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700", "Back to forms")}
        </div>
      </div>
    );
  }

  // ---- loading / error states ---------------------------------------------

  if (loading && !schema) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (error && !schema) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-8">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          {back("text-blue-600 hover:underline text-sm", "← Back to Forms")}
        </div>
      </div>
    );
  }

  if (!schema || !currentStep) return null;

  // ---- render form --------------------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* header */}
        {back("text-blue-600 hover:underline text-sm", "← Back to Forms")}

        <h1 className="text-2xl font-bold mt-4">{schema.name}</h1>
        {schema.description && (
          <p className="text-gray-600 mt-1">{schema.description}</p>
        )}

        {/* progress bar */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8 mt-6">
          <span>
            Step {currentStep.step_number} of {schema.steps.length}
          </span>
          <div className="flex-1 h-2 rounded-full bg-gray-200">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span>{Math.round(progress)}%</span>
        </div>

        {/* step card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isLastStep) submitForm();
            else nextStep();
          }}
          className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-semibold mb-1">
            {currentStep.title}
          </h2>
          {currentStep.description && (
            <p className="text-gray-500 text-sm mb-4">
              {currentStep.description}
            </p>
          )}

          {/* fields */}
          {currentStep.fields.map((field) => (
            <FieldRenderer
              key={field.id}
              field={field}
              value={values[field.code] ?? ""}
              fieldState={fieldStates[field.code]}
              onChange={(v) => setValue(field.code, v)}
            />
          ))}

          {/* error */}
          {error && (
            <div role="alert" className="text-red-600 text-sm mb-3">{error}</div>
          )}

          {/* navigation */}
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={prevStep}
              disabled={isFirstStep || loading}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {isLastStep ? (
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-green-600 px-6 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? "Saving..." : "Next"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
