export interface FieldType {
  name: string
  component: string
}

export interface FieldOption {
  label: string
  value: string
  order: number
}

export interface Condition {
  depends_on_field_code: string
  operator: string
  value: string | null
  action: string
}

export interface Field {
  id: number
  code: string
  label: string
  placeholder: string | null
  description: string | null
  is_required: boolean
  is_repeatable: boolean
  order: number
  field_type: FieldType
  options: FieldOption[]
  conditions: Condition[]
}

export interface Step {
  id: number
  step_number: number
  title: string
  description: string | null
  is_visible: boolean
  meta: Record<string, unknown> | null
  fields: Field[]
}

export interface Entity {
  id: number
  name: string
  label: string
  is_repeatable: boolean
}

export interface Form {
  uuid: string
  name: string
  slug: string
  description: string | null
  is_active: boolean
  version: string | null
  created_at: string
}

export interface FormSchema extends Form {
  steps: Step[]
  entities: Entity[]
}

export interface Submission {
  uuid: string
  status: string
  current_step: number
  progress_percentage: number
  meta: Record<string, unknown> | null
  created_at: string
}

export interface SubmissionDetail extends Submission {
  values: Record<string, string | null>
}

export interface FieldState {
  field_id: number
  field_code: string
  is_visible: boolean
  is_required: boolean
}

export interface FieldValue {
  field_code: string
  value: string | null
}

export interface ApiResponse<T> {
  data: T
}

export interface PaginatedResponse<T> {
  data: T[]
  links: Record<string, string | null>
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export class FlowFormError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`FlowForm API error: ${status}`)
    this.name = 'FlowFormError'
  }
}

export class FlowFormClient {
  private baseUrl: string
  private token?: string

  constructor(baseUrl: string, token?: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.token = token
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!res.ok) {
      let errorBody: unknown
      try {
        errorBody = await res.json()
      } catch {
        errorBody = await res.text()
      }
      throw new FlowFormError(res.status, errorBody)
    }

    return res.json()
  }

  getForms(page = 1): Promise<PaginatedResponse<Form>> {
    return this.request('GET', `/forms?page=${page}`)
  }

  getForm(uuid: string): Promise<ApiResponse<Form>> {
    return this.request('GET', `/forms/${uuid}`)
  }

  getFormBySlug(slug: string): Promise<ApiResponse<Form>> {
    return this.request('GET', `/forms/${slug}/by-slug`)
  }

  getFormSchema(uuid: string): Promise<ApiResponse<FormSchema>> {
    return this.request('GET', `/forms/${uuid}/schema`)
  }

  createSubmission(formUuid: string): Promise<ApiResponse<Submission>> {
    return this.request('POST', '/submissions', { form_uuid: formUuid })
  }

  getSubmission(uuid: string): Promise<ApiResponse<SubmissionDetail>> {
    return this.request('GET', `/submissions/${uuid}`)
  }

  updateSubmission(
    uuid: string,
    data: { status?: string; meta?: Record<string, unknown> },
  ): Promise<ApiResponse<Submission>> {
    return this.request('PATCH', `/submissions/${uuid}`, data)
  }

  storeValues(
    uuid: string,
    values: FieldValue[],
  ): Promise<ApiResponse<SubmissionDetail>> {
    return this.request('POST', `/submissions/${uuid}/values`, { values })
  }

  advanceStep(uuid: string): Promise<{ current_step: number }> {
    return this.request('POST', `/submissions/${uuid}/advance`)
  }

  retreatStep(uuid: string): Promise<{ current_step: number }> {
    return this.request('POST', `/submissions/${uuid}/retreat`)
  }

  getConditions(uuid: string): Promise<ApiResponse<FieldState[]>> {
    return this.request('GET', `/submissions/${uuid}/conditions`)
  }
}
