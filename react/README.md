# FlowForm Starter Kit — React + TypeScript

A minimal React application that demonstrates how to integrate with a [FlowForm](https://github.com/flowformhq/flowform) backend. Built with Vite, TypeScript, Tailwind CSS, and React Router.

## What it demonstrates

- **Form listing** — fetches all active forms from the API and displays them as clickable cards.
- **Multi-step form rendering** — loads the full form schema, creates a submission, and walks the user through each step.
- **Field rendering** — supports text, email, number, textarea, select, checkbox, radio, date, and display-only (heading / paragraph) field types.
- **Condition evaluation** — after every step change the app asks the server which fields should be visible or required, then hides/shows them automatically.
- **Progress tracking** — a progress bar reflects the server-calculated completion percentage.
- **Submission lifecycle** — values are persisted on every step advance and the submission is marked `completed` on the final step.
- **Anonymous submissions** — public forms work without a Bearer token.

## Quick start

```bash
# 1. Clone the starter-kits repo
git clone https://github.com/flowformhq/starter-kits.git
cd starter-kits/react

# 2. Install dependencies
npm install

# 3. Configure your backend URL
cp .env.example .env
# Edit .env — set VITE_FLOWFORM_URL to your FlowForm instance.
# VITE_FLOWFORM_TOKEN is optional (only needed for private forms).

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Agent quickstart

Copy-paste this block to fetch a schema, submit values, and complete a form programmatically — no UI required.

```typescript
import { FlowFormClient } from './src/lib/flowform';

const client = new FlowFormClient('https://your-flowform-instance.com');
// No token needed for public forms. Pass a token as the second argument
// if your instance requires authentication:
// const client = new FlowFormClient('https://...', 'your-token');

// 1. Fetch the form schema (steps, fields, conditions)
const { data: schema } = await client.getFormSchema('form-uuid');

// 2. Create a draft submission (anonymous — no auth required for public forms)
const { data: submission } = await client.createSubmission(schema.uuid);

// 3. Store field values for the current step
await client.storeValues(submission.uuid, [
  { field_code: 'name',  value: 'Alice' },
  { field_code: 'email', value: 'alice@example.com' },
]);

// 4. Evaluate conditions (get visible/required state for each field)
const { data: fieldStates } = await client.getConditions(submission.uuid);

// 5. Advance to the next step (repeat steps 3–5 for each step)
await client.advanceStep(submission.uuid);

// 6. Mark the submission complete
await client.updateSubmission(submission.uuid, { status: 'completed' });
```

## Environment variables

| Variable | Required | Description | Default |
|---|---|---|---|
| `VITE_FLOWFORM_URL` | Yes | Base URL of your FlowForm backend (no trailing slash) | `http://localhost:8000` |
| `VITE_FLOWFORM_TOKEN` | No | Bearer token — only needed for private forms | — |

## Running tests

```bash
npm test
```

Tests use Vitest with jsdom. They mock `fetch` and assert the full anonymous submission round-trip against the FlowForm API contract.

## Project structure

```
src/
  lib/flowform.ts           # Zero-dependency TypeScript SDK client
  lib/flowform.test.ts      # Vitest tests for the SDK client
  hooks/useFlowForm.ts      # React hook that orchestrates a full form session
  components/
    FormList.tsx             # Lists available forms
    FormRenderer.tsx         # Multi-step form UI with progress bar
    FieldRenderer.tsx        # Renders individual fields by type
  App.tsx                    # Router setup
  main.tsx                   # Entry point
```

## SDK client

The SDK (`src/lib/flowform.ts`) is a standalone TypeScript module with zero dependencies. It wraps the FlowForm REST API using the native `fetch` API and can be used outside of React.

### Endpoints

| Method | Auth required | Description |
|---|---|---|
| `getForms(page?)` | No | Paginated list of active forms |
| `getForm(uuid)` | No | Single form by UUID |
| `getFormBySlug(slug)` | No | Single form by slug |
| `getFormSchema(uuid)` | No | Full schema — steps, fields, options, conditions |
| `createSubmission(formUuid)` | No | Create a draft submission (public forms) |
| `getSubmission(uuid)` | No | Submission with current field values |
| `updateSubmission(uuid, data)` | No | Update status (`completed`, `abandoned`) or meta |
| `storeValues(uuid, values)` | No | Upsert field values |
| `advanceStep(uuid)` | No | Move to the next step |
| `retreatStep(uuid)` | No | Move to the previous step |
| `getConditions(uuid)` | No | Evaluate field visibility and required state |

## Connecting to the FlowForm backend

1. Start the FlowForm Laravel backend (`php artisan serve`).
2. Run the migrations and seeders so you have at least one active form with steps and fields.
3. Set `VITE_FLOWFORM_URL` in your `.env` file — no token needed for public forms.
4. Start this dev server with `npm run dev`.

## Tech stack

- [Vite](https://vite.dev/) — build tool
- [React 19](https://react.dev/) — UI library
- [TypeScript](https://www.typescriptlang.org/) — type safety
- [Tailwind CSS v4](https://tailwindcss.com/) — utility-first styling
- [React Router v7](https://reactrouter.com/) — client-side routing
- [Vitest](https://vitest.dev/) — unit and integration tests

## License

MIT
