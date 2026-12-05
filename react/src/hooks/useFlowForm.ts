import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlowFormClient,
  type FieldState,
  type FieldValue,
  type FormSchema,
  type Step,
  type SubmissionDetail,
} from "../lib/flowform";

export interface UseFlowFormReturn {
  schema: FormSchema | null;
  submission: SubmissionDetail | null;
  currentStep: Step | null;
  progress: number;
  fieldStates: Record<string, FieldState>;
  values: Record<string, string>;
  loading: boolean;
  error: string | null;
  completed: boolean;
  setValue: (fieldCode: string, value: string) => void;
  nextStep: () => Promise<void>;
  prevStep: () => Promise<void>;
  submitForm: () => Promise<void>;
}

export function useFlowForm(
  client: FlowFormClient,
  formUuid: string
): UseFlowFormReturn {
  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldStates, setFieldStates] = useState<Record<string, FieldState>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const subUuidRef = useRef<string | null>(null);
  const valuesRef = useRef<Record<string, string>>({});

  const setValuesSynced = useCallback(
    (updater: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => {
      setValues((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        valuesRef.current = next;
        return next;
      });
    },
    []
  );

  const refreshConditions = useCallback(
    async (uuid?: string) => {
      const id = uuid ?? subUuidRef.current;
      if (!id) return;
      try {
        const res = await client.getConditions(id);
        const map: Record<string, FieldState> = {};
        for (const s of res.data) {
          map[s.field_code] = s;
        }
        setFieldStates(map);
      } catch {
        // non-critical
      }
    },
    [client]
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        setLoading(true);
        setError(null);

        const [schemaRes, subRes] = await Promise.all([
          client.getFormSchema(formUuid),
          client.createSubmission(formUuid),
        ]);

        if (cancelled) return;
        setSchema(schemaRes.data);

        const detailRes = await client.getSubmission(subRes.data.uuid);
        if (cancelled) return;

        setSubmission(detailRes.data);
        subUuidRef.current = detailRes.data.uuid;

        const seeded: Record<string, string> = {};
        for (const [k, v] of Object.entries(detailRes.data.values ?? {})) {
          seeded[k] = v ?? "";
        }
        setValuesSynced(seeded);

        await refreshConditions(detailRes.data.uuid);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [client, formUuid, refreshConditions, setValuesSynced]);

  const setValue = useCallback(
    (fieldCode: string, value: string) => {
      setValuesSynced((prev) => ({ ...prev, [fieldCode]: value }));
    },
    [setValuesSynced]
  );

  const persistValues = useCallback(async () => {
    const uuid = subUuidRef.current;
    if (!uuid) return;

    const payload: FieldValue[] = Object.entries(valuesRef.current)
      .filter(([, v]) => v !== "")
      .map(([field_code, value]) => ({ field_code, value }));

    if (payload.length === 0) return;

    const res = await client.storeValues(uuid, payload);
    setSubmission(res.data);
    await refreshConditions(uuid);
  }, [client, refreshConditions]);

  const nextStep = useCallback(async () => {
    const uuid = subUuidRef.current;
    if (!uuid) return;
    try {
      setLoading(true);
      setError(null);
      await persistValues();
      await client.advanceStep(uuid);
      const detail = await client.getSubmission(uuid);
      setSubmission(detail.data);
      await refreshConditions(uuid);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [client, persistValues, refreshConditions]);

  const prevStep = useCallback(async () => {
    const uuid = subUuidRef.current;
    if (!uuid) return;
    try {
      setLoading(true);
      setError(null);
      await client.retreatStep(uuid);
      const detail = await client.getSubmission(uuid);
      setSubmission(detail.data);
      await refreshConditions(uuid);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [client, refreshConditions]);

  const submitForm = useCallback(async () => {
    const uuid = subUuidRef.current;
    if (!uuid) return;
    try {
      setLoading(true);
      setError(null);
      await persistValues();
      await client.updateSubmission(uuid, { status: "completed" });
      setCompleted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [client, persistValues]);

  const currentStep: Step | null =
    schema && submission
      ? schema.steps.find(
          (s) => s.step_number === submission.current_step
        ) ?? null
      : null;

  const progress = submission?.progress_percentage ?? 0;

  return {
    schema,
    submission,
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
  };
}
