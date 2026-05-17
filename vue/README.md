# @flowformhq/vue-starter

Vue 3 starter kit for [FlowForm](https://github.com/flowformhq/flowform) — the headless form and workflow engine.

## Quick Start

```bash
# Clone or copy this directory
cd starter-kits/vue

# Install dependencies
npm install

# Configure your FlowForm server
cp .env.example .env
# Edit .env with your FlowForm URL and API token

# Start dev server
npm run dev
```

## Configuration

| Variable | Description |
|---|---|
| `VITE_FLOWFORM_URL` | Your FlowForm server URL (e.g. `http://localhost:8000`) |
| `VITE_FLOWFORM_TOKEN` | Sanctum API token for authenticated endpoints |

## Architecture

This starter kit mirrors the official React starter kit's rendering contract:

- **`lib/flowform.ts`** — Zero-dependency TypeScript SDK (fetch-based)
- **`composables/useFlowForm.ts`** — Vue composable that orchestrates schema fetch, submission lifecycle, and conditional field evaluation
- **`components/FieldRenderer.vue`** — Renders fields by `field_type.component`, respects server-evaluated visibility/required states
- **`components/FormRenderer.vue`** — Multi-step form with progress bar, navigation, and completion state
- **`components/FormList.vue`** — Lists active forms with links to start them

### Supported field types

`text-input`, `email-input`, `number-input`, `textarea-input`, `select-input`, `checkbox-input`, `radio-input`, `date-input`, `file-input`, `heading-display`, `paragraph-display`

### Conditional logic

Conditions are evaluated server-side. The composable fetches field states after every step change and value persist. Hidden fields are not rendered; required states override schema defaults.

## Tech Stack

- Vue 3 (Composition API)
- Vue Router 4
- Tailwind CSS 4
- TypeScript
- Vite

## License

MIT
