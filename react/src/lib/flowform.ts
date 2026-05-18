// ---------------------------------------------------------------------------
// FlowForm TypeScript SDK — zero-dependency client for the FlowForm API
// ---------------------------------------------------------------------------

// ---- Interfaces -----------------------------------------------------------

export interface FieldType {
  name: string;
  component: string;
}

export interface FieldOption {
  label: string;
  value: string;
  order: number;
}

export interface Condition {
  depends_on_field_code: string | null;
  operator: string;
  value: string | null;
  action: string; // "show" | "hide" | "require"
}

export interface Field {
  id: number;
  code: string;
  label: string;
  placeholder: string | null;
  description: string | null;
  is_required: boolean;
  is_repeatable: boolean;
  order: number;
  field_type: FieldType;
  options: FieldOption[];
  conditions: Condition[];
}

export interface Step {
  id: number;
  step_number: number;
  title: string;
  description: string | null;
  is_visible: boolean;
  meta: Record<string, unknown> | null;
  fields: Field[];
}

export interface Form {
  uuid: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  version: number;
  created_at: string;
}

export interface FormSchema extends Form {
  steps: Step[];
  entities: Entity[];
}

export interface Entity {
  id: number;
  name: string;
  label: string;
  is_repeatable: boolean;
}

export interface Submission {
  uuid: string;
  status: string;
  current_step: number;
  progress_percentage: number;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface SubmissionDetail extends Submission {
  values: Record<string, string | null>;
}

export interface FieldState {
  field_id: number;
  field_code: string;
  is_visible: boolean;
  is_required: boolean;
}

export interface FieldValue {
  field_code: string;
  value: string | null;
}

// ---- API response wrappers ------------------------------------------------

export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: Record<string, string | null>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface StepResponse {
  current_step: number;
}

// ---- Error class ----------------------------------------------------------

export class FlowFormError extends Error {
  public status: number;
  public body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "FlowFormError";
    this.status = status;
    this.body = body;
  }
}

// ---- Client ---------------------------------------------------------------

export class FlowFormClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl: string, token?: string) {
    // Strip trailing slash
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
  }

  setToken(token: string): void {
    this.token = token;
  }

  // -- helpers --------------------------------------------------------------

  private headers(auth: boolean): Record<string, string> {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (auth && this.token) {
      h["Authorization"] = `Bearer ${this.token}`;
    }
    return h;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    auth = false
  ): Promise<T> {
    const url = `${this.baseUrl}/api/v1${path}`;
    const init: RequestInit = {
      method,
      headers: this.headers(auth),
    };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }

    const res = await fetch(url, init);

    if (!res.ok) {
      let errBody: unknown;
      try {
        errBody = await res.json();
      } catch {
        errBody = await res.text();
      }
      throw new FlowFormError(
        `${method} ${path} failed with status ${res.status}`,
        res.status,
        errBody
      );
    }

    return res.json() as Promise<T>;
  }

  // -- Public endpoints (no auth) -------------------------------------------

  async getForms(page = 1): Promise<PaginatedResponse<Form>> {
    return this.request("GET", `/forms?page=${page}`);
  }

  async getForm(uuid: string): Promise<ApiResponse<Form>> {
    return this.request("GET", `/forms/${uuid}`);
  }

  async getFormBySlug(slug: string): Promise<ApiResponse<Form>> {
    return this.request("GET", `/forms/${slug}/by-slug`);
  }

  async getFormSchema(uuid: string): Promise<ApiResponse<FormSchema>> {
    return this.request("GET", `/forms/${uuid}/schema`);
  }

  // -- Authenticated endpoints ----------------------------------------------

  async createSubmission(
    formUuid: string
  ): Promise<ApiResponse<Submission>> {
    return this.request(
      "POST",
      "/submissions",
      { form_uuid: formUuid },
      true
    );
  }

  async getSubmission(
    uuid: string
  ): Promise<ApiResponse<SubmissionDetail>> {
    return this.request("GET", `/submissions/${uuid}`, undefined, true);
  }

  async updateSubmission(
    uuid: string,
    data: { status?: string; meta?: Record<string, unknown> | null }
  ): Promise<ApiResponse<Submission>> {
    return this.request("PATCH", `/submissions/${uuid}`, data, true);
  }

  async storeValues(
    uuid: string,
    values: FieldValue[]
  ): Promise<ApiResponse<SubmissionDetail>> {
    return this.request(
      "POST",
      `/submissions/${uuid}/values`,
      { values },
      true
    );
  }

  async advanceStep(uuid: string): Promise<StepResponse> {
    return this.request("POST", `/submissions/${uuid}/advance`, {}, true);
  }

  async retreatStep(uuid: string): Promise<StepResponse> {
    return this.request("POST", `/submissions/${uuid}/retreat`, {}, true);
  }

  async getConditions(
    uuid: string
  ): Promise<ApiResponse<FieldState[]>> {
    return this.request(
      "GET",
      `/submissions/${uuid}/conditions`,
      undefined,
      true
    );
  }
}
