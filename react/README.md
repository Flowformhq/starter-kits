# FlowForm Starter Kit — React + TypeScript

A minimal React application that demonstrates how to integrate with a [FlowForm](https://github.com/flowformhq) backend. Built with Vite, TypeScript, Tailwind CSS, and React Router.

## What it demonstrates

- **Form listing** — fetches all active forms from the API and displays them as clickable cards.
- **Multi-step form rendering** — loads the full form schema, creates a submission, and walks the user through each step.
- **Field rendering** — supports text, email, number, textarea, select, checkbox, radio, date, and display-only (heading / paragraph) field types.
- **Condition evaluation** — after every step change the app asks the server which fields should be visible or required, then hides/shows them automatically.
- **Progress tracking** — a progress bar reflects the server-calculated completion percentage.
- **Submission lifecycle** — values are persisted on every step advance and the submission is marked `completed` on the final step.

## Quick start

```bash
# 1. Clone this repo
git clone https://github.com/flowformhq/starter-kit-react.git
cd starter-kit-react

# 2. Install dependencies
npm install

# 3. Configure your backend URL and API token
cp .env.example .env
# Edit .env and set VITE_FLOWFORM_URL and VITE_FLOWFORM_TOKEN

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `VITE_FLOWFORM_URL` | Base URL of your FlowForm backend | `http://localhost:8000` |
| `VITE_FLOWFORM_TOKEN` | Bearer token for authenticated API calls (submissions) | — |

You can generate a token from the FlowForm backend using Laravel Sanctum.

## Project structure

```
src/
  lib/flowform.ts           # Zero-dependency TypeScript SDK client
  hooks/useFlowForm.ts      # React hook that orchestrates a full form session
  components/
    FormList.tsx             # Lists available forms
    FormRenderer.tsx         # Multi-step form UI with progress bar
    FieldRenderer.tsx        # Renders individual fields by type
  App.tsx                    # Router setup
  main.tsx                   # Entry point
```

## SDK client

The SDK (`src/lib/flowform.ts`) is a standalone TypeScript module with zero dependencies. It wraps the FlowForm REST API using the native `fetch` API.

### Public endpoints (no auth required)

| Method | Description |
|---|---|
| `getForms(page?)` | Paginated list of active forms |
| `getForm(uuid)` | Single form by UUID |
| `getFormBySlug(slug)` | Single form by slug |
| `getFormSchema(uuid)` | Full schema with steps, fields, options, and conditions |

### Authenticated endpoints (Bearer token)

| Method | Description |
|---|---|
| `createSubmission(formUuid)` | Create a new draft submission |
| `getSubmission(uuid)` | Get submission with current values |
| `updateSubmission(uuid, data)` | Update status or meta |
| `storeValues(uuid, values)` | Upsert field values |
| `advanceStep(uuid)` | Move to the next step |
| `retreatStep(uuid)` | Move to the previous step |
| `getConditions(uuid)` | Evaluate field visibility/required conditions |

## Connecting to the FlowForm backend

1. Start the FlowForm Laravel backend (`php artisan serve`).
2. Run the migrations and seeders so you have at least one form with steps and fields.
3. Create a Sanctum token for API access.
4. Set `VITE_FLOWFORM_URL` and `VITE_FLOWFORM_TOKEN` in your `.env` file.
5. Start this dev server with `npm run dev`.

## Tech stack

- [Vite](https://vite.dev/) — build tool
- [React 19](https://react.dev/) — UI library
- [TypeScript](https://www.typescriptlang.org/) — type safety
- [Tailwind CSS v4](https://tailwindcss.com/) — utility-first styling
- [React Router v7](https://reactrouter.com/) — client-side routing

## License

MIT
