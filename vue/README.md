# @flowformhq/vue-starter

Vue 3 starter kit for [FlowForm](https://github.com/Flowformhq/flowform), the open-source form backend and form engine. It contains a typed client, a composable, and components that render FlowForm's multi-step forms. It uses the same client and rendering contract as the React kit.

## Quick start

```bash
npx degit Flowformhq/starter-kits/vue my-flowform-app
cd my-flowform-app
npm install
cp .env.example .env    # set VITE_FLOWFORM_URL to your FlowForm instance
npm run dev             # http://localhost:5173
```

The app needs no API token. It uses the engine's guest submission routes (`/api/v1/public/submissions/*`), which only reach unowned drafts. Never put an API token in a `VITE_` variable: it ends up in the browser bundle.

## Use the components in your own app

```bash
npm install @flowformhq/vue-starter
```

```vue
<script setup lang="ts">
import { FlowFormClient, FlowFormForm } from '@flowformhq/vue-starter'

const client = new FlowFormClient('https://forms.example.com')
</script>

<template>
  <FlowFormForm :client="client" form-uuid="your-form-uuid" />
</template>
```

The components are styled with Tailwind CSS classes. With Tailwind v4, add `@source "../node_modules/@flowformhq/vue-starter/dist-lib";` to your CSS. Set `show-back` and listen for `@back` to show a "Back to forms" button after completion.

> The package is not on npm yet. Until it is, build it with `npm pack` in this directory and install the tarball.

## Agent quickstart

```typescript
import { FlowFormClient } from '@flowformhq/vue-starter'

const client = new FlowFormClient('https://forms.example.com') // no token in browser code

// A. Endpoint mode: one POST to a form endpoint (contact forms, sign-ups).
await client.submitEndpoint('contact', { email: 'alice@example.com', message: 'Hi' })

// B. Multi-step mode: schema-driven forms with steps and conditions.
const { data: schema } = await client.getFormSchema('form-uuid')
const { data: submission } = await client.createSubmission(schema.uuid)
await client.storeValues(submission.uuid, [
  { field_code: 'name', value: 'Alice' },
  { field_code: 'email', value: 'alice@example.com' },
])
const { data: fieldStates } = await client.getConditions(submission.uuid) // visible/required per field
await client.advanceStep(submission.uuid)                                 // repeat per step
await client.updateSubmission(submission.uuid, { status: 'completed' })
```

On a server you can pass a token as the second argument: `new FlowFormClient(url, token)`. The client then uses the authenticated `/api/v1/submissions/*` routes, which need a token with the `submissions:read` and `submissions:write` abilities.

## Configuration

| Variable | Description |
|---|---|
| `VITE_FLOWFORM_URL` | Your FlowForm server URL (e.g. `http://localhost:8000`) |

## Architecture

- **`lib/flowform.ts`**: zero-dependency TypeScript client (fetch-based). It is the same file as the React kit's.
- **`composables/useFlowForm.ts`**: schema fetch, submission lifecycle, and conditional field evaluation.
- **`components/FieldRenderer.vue`**: renders a field by `field_type.component` and applies the server-evaluated visible/required state.
- **`components/FormRenderer.vue`** (exported as `FlowFormForm`): multi-step form with progress bar, navigation and completion state. Router-free.
- **`components/RoutedForm.vue`**, **`components/FormList.vue`**: the demo app's routes.

Supported field types: `text-input`, `email-input`, `number-input`, `textarea-input`, `select-input`, `checkbox-input`, `radio-input`, `date-input`, `file-input`, `heading-display`, `paragraph-display`.

Conditions are evaluated server-side. The composable fetches field states after every step change and every saved value.

## Tests

```bash
npm test
```

Unit tests cover the client contract (guest and token routes, endpoint mode) and check that every engine field type renders. The end-to-end test runs against a real instance and is skipped unless `FLOWFORM_E2E_URL` is set (see `src/lib/flowform.e2e.test.ts`).

## License

MIT
