// @vitest-environment node
//
// Runs against a real FlowForm instance. Skipped unless FLOWFORM_E2E_URL is set:
//   FLOWFORM_E2E_URL=http://localhost:8000 \
//   FLOWFORM_E2E_FORM_UUID=<multi-step form uuid> \
//   FLOWFORM_E2E_ENDPOINT_SLUG=<endpoint form slug> \
//   FLOWFORM_E2E_TOKEN=<token with submissions:read, used only to verify> \
//   npm test
import { describe, it, expect } from 'vitest'
import { FlowFormClient } from './flowform'

const env = process.env
const url = env.FLOWFORM_E2E_URL

describe.skipIf(!url)('FlowForm e2e', () => {
  const guest = new FlowFormClient(url ?? '')
  const verifier = new FlowFormClient(url ?? '', env.FLOWFORM_E2E_TOKEN)

  it.skipIf(!env.FLOWFORM_E2E_FORM_UUID)('completes a multi-step submission as a guest', async () => {
    const formUuid = env.FLOWFORM_E2E_FORM_UUID as string
    const schema = (await guest.getFormSchema(formUuid)).data
    const sub = (await guest.createSubmission(formUuid)).data

    const answers: Record<string, string> = {}
    for (const [index, step] of schema.steps.entries()) {
      const values = step.fields
        .filter((field) => field.field_type.name !== 'heading' && field.field_type.name !== 'paragraph')
        .map((field) => {
          const value = field.options[0]?.value
            ?? (field.field_type.name === 'email' ? 'e2e@example.com' : field.field_type.name === 'number' ? '42' : field.field_type.name === 'date' ? '2026-01-01' : `e2e ${field.code}`)
          answers[field.code] = value
          return { field_code: field.code, value }
        })
      if (values.length) await guest.storeValues(sub.uuid, values)
      if (index < schema.steps.length - 1) await guest.advanceStep(sub.uuid)
    }
    const done = (await guest.updateSubmission(sub.uuid, { status: 'completed' })).data
    expect(done.status).toBe('completed')

    if (env.FLOWFORM_E2E_TOKEN) {
      const stored = (await verifier.getSubmission(sub.uuid)).data
      expect(stored.status).toBe('completed')
      for (const [code, value] of Object.entries(answers)) {
        expect(stored.values[code]).toBe(value)
      }
    }
  })

  it.skipIf(!env.FLOWFORM_E2E_ENDPOINT_SLUG)('accepts an endpoint-mode submission', async () => {
    const res = await guest.submitEndpoint(env.FLOWFORM_E2E_ENDPOINT_SLUG as string, {
      email: 'e2e@example.com',
      message: 'starter kit e2e',
    })
    expect(res.success).toBe(true)
  })
})
