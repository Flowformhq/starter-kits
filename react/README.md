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
npx degit Flowformhq/starter-kits/react my-flowform-app
cd my-flowform-app
npm install
cp .env.example .env    # set VITE_FLOWFORM_URL to your FlowForm instance
npm run dev             # http://localhost:5173
```

The app needs no API token. It uses the engine's guest submission routes (`/api/v1/public/submissions/*`), which only reach unowned drafts. Never put an API token in a `VITE_` variable: it ends up in the browser bundle.

## Use the components in your own app

```bash
npm install @flowformhq/starter-kit-react
```

```tsx
import { FlowFormClient, FlowFormForm } from "@flowformhq/starter-kit-react";

const client = new FlowFormClient("https://forms.example.com");

export function Signup() {
  return <FlowFormForm client={client} formUuid="your-form-uuid" />;
}
```

The components are styled with Tailwind CSS classes. With Tailwind v4, add `@source "../node_modules/@flowformhq/starter-kit-react/dist-lib";` to your CSS so the classes are generated. Pass `backTo` and `renderLink` to show "back" links through your router.

> The package is not on npm yet. Until it is, build it with `npm pack` in this directory and install the tarball.

## Agent quickstart

```typescript
import { FlowFormClient } from "@flowformhq/starter-kit-react";

const client = new FlowFormClient("https://forms.example.com"); // no token in browser code

// A. Endpoint mode: one POST to a form endpoint (contact forms, sign-ups).
await client.submitEndpoint("contact", { email: "alice@example.com", message: "Hi" });

// B. Multi-step mode: schema-driven forms with steps and conditions.
const { data: schema } = await client.getFormSchema("form-uuid");
const { data: submission } = await client.createSubmission(schema.uuid);
await client.storeValues(submission.uuid, [
  { field_code: "name", value: "Alice" },
  { field_code: "email", value: "alice@example.com" },
]);
const { data: fieldStates } = await client.getConditions(submission.uuid); // visible/required per field
await client.advanceStep(submission.uuid);                                 // repeat per step
await client.updateSubmission(submission.uuid, { status: "completed" });
```

On a server you can pass a token as the second argument: `new FlowFormClient(url, token)`. The client then uses the authenticated `/api/v1/submissions/*` routes, which need a token with the `submissions:read` and `submissions:write` abilities.

## Environment variables

| Variable | Required | Description | Default |
|---|---|---|---|
| `VITE_FLOWFORM_URL` | Yes | Base URL of your FlowForm backend (no trailing slash) | `http://localhost:8000` |

## Running tests

```bash
npm test
```

Unit tests mock `fetch` and check the API contract (guest and token routes, endpoint mode) and that every engine field type renders.

The end-to-end test runs against a real instance and is skipped unless `FLOWFORM_E2E_URL` is set:

```bash
FLOWFORM_E2E_URL=http://localhost:8000 \
FLOWFORM_E2E_FORM_UUID=<multi-step form uuid> \
FLOWFORM_E2E_ENDPOINT_SLUG=<endpoint form slug> \
FLOWFORM_E2E_TOKEN=<token with submissions:read, only used to verify the stored values> \
npm test
```

## Project structure

```
src/
  lib/flowform.ts           # Zero-dependency TypeScript SDK client
  lib/flowform.test.ts      # Vitest tests for the SDK client
  lib/flowform.e2e.test.ts  # Optional end-to-end test against a real instance
  index.ts                  # Package entry point
  hooks/useFlowForm.ts      # React hook that orchestrates a full form session
  components/
    FormList.tsx             # Lists available forms
    FormRenderer.tsx         # FlowFormForm: multi-step form UI with progress bar (router-free)
    RoutedForm.tsx           # Wires FlowFormForm to React Router for the demo app
    FieldRenderer.tsx        # Renders individual fields by type
  App.tsx                    # Router setup
  main.tsx                   # Entry point
```

## SDK client

The SDK (`src/lib/flowform.ts`) is a standalone TypeScript module with zero dependencies. It wraps the FlowForm REST API using the native `fetch` API and can be used outside of React.

### Methods

| Method | Without a token | With a token |
|---|---|---|
| `getForms(page?)`, `getForm(uuid)`, `getFormBySlug(slug)`, `getFormSchema(uuid)` | Public | Public |
| `submitEndpoint(slug, data)` | `POST /api/v1/f/{slug}` | Same |
| `createSubmission`, `getSubmission`, `updateSubmission`, `storeValues`, `advanceStep`, `retreatStep`, `getConditions` | Guest routes `/api/v1/public/submissions/*` (drafts only) | `/api/v1/submissions/*` (`submissions:read` / `submissions:write`) |

## Connecting to the FlowForm backend

1. Start the FlowForm Laravel backend (`php artisan serve`).
2. Run the migrations and seeders so you have at least one active form with steps and fields.
3. Set `VITE_FLOWFORM_URL` in your `.env` file.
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
