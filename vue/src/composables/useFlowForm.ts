import { ref, computed, watch } from 'vue'
import type {
  FlowFormClient,
  FormSchema,
  SubmissionDetail,
  Step,
  FieldState,
} from '../lib/flowform'

export function useFlowForm(client: FlowFormClient, formUuid: string) {
  const schema = ref<FormSchema | null>(null)
  const submission = ref<SubmissionDetail | null>(null)
  const fieldStates = ref<Record<string, FieldState>>({})
  const values = ref<Record<string, string>>({})
  const loading = ref(true)
  const error = ref<string | null>(null)
  const completed = ref(false)

  const currentStep = computed<Step | null>(() => {
    if (!schema.value || !submission.value) return null
    return (
      schema.value.steps.find(
        (s) => s.step_number === submission.value!.current_step,
      ) ?? null
    )
  })

  const progress = computed(() => submission.value?.progress_percentage ?? 0)

  function setValue(fieldCode: string, value: string) {
    values.value[fieldCode] = value
  }

  async function refreshConditions(uuid?: string) {
    const id = uuid ?? submission.value?.uuid
    if (!id) return

    try {
      const res = await client.getConditions(id)
      const map: Record<string, FieldState> = {}
      for (const fs of res.data) {
        map[fs.field_code] = fs
      }
      fieldStates.value = map
    } catch {
      // non-critical
    }
  }

  async function persistValues() {
    if (!submission.value) return

    const payload = Object.entries(values.value)
      .filter(([, v]) => v !== '')
      .map(([field_code, value]) => ({ field_code, value }))

    const res = await client.storeValues(submission.value.uuid, payload)
    submission.value = res.data
    await refreshConditions()
  }

  async function nextStep() {
    if (!submission.value) return

    await persistValues()
    await client.advanceStep(submission.value.uuid)
    const res = await client.getSubmission(submission.value.uuid)
    submission.value = res.data
    await refreshConditions()
  }

  async function prevStep() {
    if (!submission.value) return

    await client.retreatStep(submission.value.uuid)
    const res = await client.getSubmission(submission.value.uuid)
    submission.value = res.data
    await refreshConditions()
  }

  async function submitForm() {
    if (!submission.value) return

    await persistValues()
    await client.updateSubmission(submission.value.uuid, {
      status: 'completed',
    })
    completed.value = true
  }

  async function init() {
    loading.value = true
    error.value = null

    try {
      const [schemaRes, subRes] = await Promise.all([
        client.getFormSchema(formUuid),
        client.createSubmission(formUuid),
      ])

      schema.value = schemaRes.data

      const detailRes = await client.getSubmission(subRes.data.uuid)
      submission.value = detailRes.data

      const seeded: Record<string, string> = {}
      for (const [k, v] of Object.entries(detailRes.data.values)) {
        seeded[k] = v ?? ''
      }
      values.value = seeded

      await refreshConditions(subRes.data.uuid)
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Failed to load form'
    } finally {
      loading.value = false
    }
  }

  watch(() => formUuid, init, { immediate: true })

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
  }
}
