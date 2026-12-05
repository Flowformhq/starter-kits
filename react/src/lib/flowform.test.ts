import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FlowFormClient, FlowFormError } from './flowform'

const BASE = 'http://localhost:8000'

const SCHEMA = {
  data: {
    uuid: 'form-uuid',
    name: 'Survey',
    slug: 'survey',
    description: null,
    is_active: true,
    version: 1,
    created_at: '2026-01-01T00:00:00.000000Z',
    steps: [
      {
        id: 1,
        step_number: 1,
        title: 'Step 1',
        description: null,
        is_visible: true,
        meta: null,
        fields: [
          {
            id: 1,
            code: 'name',
            label: 'Name',
            placeholder: null,
            description: null,
            is_required: true,
            is_repeatable: false,
            order: 1,
            field_type: { name: 'text', component: 'text-input' },
            options: [],
            conditions: [],
          },
          {
            id: 2,
            code: 'email',
            label: 'Email',
            placeholder: null,
            description: null,
            is_required: true,
            is_repeatable: false,
            order: 2,
            field_type: { name: 'email', component: 'email-input' },
            options: [],
            conditions: [],
          },
        ],
      },
    ],
    entities: [],
  },
}

const SUBMISSION = {
  data: {
    uuid: 'sub-uuid',
    status: 'draft',
    current_step: 1,
    progress_percentage: 0,
    meta: null,
    created_at: '2026-01-01T00:00:00.000000Z',
  },
}

const SUBMISSION_DETAIL = {
  data: { ...SUBMISSION.data, values: {} },
}

function mockFetch(responses: Record<string, unknown>) {
  return vi.fn((url: string) => {
    const path = url.replace(BASE, '')
    const body = responses[path] ?? { error: `unmocked: ${path}` }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(body),
    })
  })
}

describe('FlowFormClient', () => {
  let client: FlowFormClient

  beforeEach(() => {
    client = new FlowFormClient(BASE)
  })

  it('fetches form schema', async () => {
    global.fetch = mockFetch({ '/api/v1/forms/form-uuid/schema': SCHEMA }) as typeof fetch

    const res = await client.getFormSchema('form-uuid')
    expect(res.data.name).toBe('Survey')
    expect(res.data.steps[0].fields).toHaveLength(2)
  })

  it('creates a submission anonymously', async () => {
    global.fetch = mockFetch({ '/api/v1/public/submissions': SUBMISSION }) as typeof fetch

    const res = await client.createSubmission('form-uuid')
    expect(res.data.uuid).toBe('sub-uuid')
    expect(res.data.status).toBe('draft')
  })

  it('stores field values', async () => {
    const withValues = {
      data: { ...SUBMISSION_DETAIL.data, values: { name: 'Alice', email: 'alice@example.com' } },
    }
    global.fetch = mockFetch({ '/api/v1/public/submissions/sub-uuid/values': withValues }) as typeof fetch

    const res = await client.storeValues('sub-uuid', [
      { field_code: 'name', value: 'Alice' },
      { field_code: 'email', value: 'alice@example.com' },
    ])
    expect(res.data.values['name']).toBe('Alice')
    expect(res.data.values['email']).toBe('alice@example.com')
  })

  it('advances the step', async () => {
    global.fetch = mockFetch({ '/api/v1/public/submissions/sub-uuid/advance': { current_step: 2 } }) as typeof fetch

    const res = await client.advanceStep('sub-uuid')
    expect(res.current_step).toBe(2)
  })

  it('completes the submission', async () => {
    const completed = { data: { ...SUBMISSION.data, status: 'completed', progress_percentage: 100 } }
    global.fetch = mockFetch({ '/api/v1/public/submissions/sub-uuid': completed }) as typeof fetch

    const res = await client.updateSubmission('sub-uuid', { status: 'completed' })
    expect(res.data.status).toBe('completed')
  })

  it('runs a full anonymous submission round-trip', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(SCHEMA) })          // getFormSchema
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(SUBMISSION) })       // createSubmission
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(SUBMISSION_DETAIL) })// getSubmission
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(SUBMISSION_DETAIL) })// storeValues
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ data: { ...SUBMISSION.data, status: 'completed' } }) }) // updateSubmission

    global.fetch = fetchMock as typeof fetch

    const schema = await client.getFormSchema('form-uuid')
    expect(schema.data.steps[0].fields).toHaveLength(2)

    const sub = await client.createSubmission('form-uuid')
    expect(sub.data.status).toBe('draft')

    await client.getSubmission(sub.data.uuid)

    await client.storeValues(sub.data.uuid, [
      { field_code: 'name', value: 'Alice' },
      { field_code: 'email', value: 'alice@example.com' },
    ])

    const finished = await client.updateSubmission(sub.data.uuid, { status: 'completed' })
    expect(finished.data.status).toBe('completed')

    // assert no auth header was sent on any call
    const calls = fetchMock.mock.calls as [string, RequestInit][]
    for (const [, init] of calls) {
      const authHeader = (init?.headers as Record<string, string>)?.Authorization
      expect(authHeader).toBeUndefined()
    }
  })

  it('uses the authenticated routes and a Bearer header when given a token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(SUBMISSION) })
    global.fetch = fetchMock as typeof fetch

    await new FlowFormClient(BASE, 'secret-token').createSubmission('form-uuid')

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(`${BASE}/api/v1/submissions`)
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret-token')
  })

  it('posts endpoint-mode submissions to /f/{slug}', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, message: 'Submission received', id: 'abc' }),
    })
    global.fetch = fetchMock as typeof fetch

    const res = await client.submitEndpoint('contact', { email: 'a@example.com', message: 'Hi' })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(`${BASE}/api/v1/f/contact`)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({ email: 'a@example.com', message: 'Hi' })
    expect(res.success).toBe(true)
  })

  it('throws FlowFormError on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: () => Promise.resolve({ message: 'Validation error' }),
    }) as typeof fetch

    await expect(client.createSubmission('bad-uuid')).rejects.toThrow(FlowFormError)
  })
})
