# flowformhq/livewire-starter

Laravel Livewire starter kit for [FlowForm](https://github.com/Flowformhq/flowform), the open-source form backend and form engine. A Livewire component renders FlowForm's multi-step forms entirely server-side, with no JavaScript to write. It follows the same rendering contract (field type keys, submission calls) as the React and Vue kits.

## Installation

```bash
composer require flowformhq/livewire-starter
php artisan vendor:publish --tag=flowform-starter-config   # optional
```

> Not on Packagist yet. Until it is, copy the kit into your app and use a Composer `path` repository (a `vcs` repository doesn't work, because the kit lives in a subdirectory):
>
> ```bash
> npx degit Flowformhq/starter-kits/livewire packages/flowform-livewire
> composer config repositories.flowform-livewire path packages/flowform-livewire
> composer require flowformhq/livewire-starter:@dev
> ```

## Configuration

```ini
FLOWFORM_URL=https://forms.example.com
# Optional. Without a token the component uses the guest routes (unowned drafts only).
# With one, give it only the submissions:read and submissions:write abilities.
FLOWFORM_TOKEN=
```

The client runs on your server, so a token here never reaches the browser. The component locks the submission it created, so visitors can't point it at another submission.

## Usage

```blade
<livewire:flowform-form form-uuid="your-form-uuid" />
```

Requires Livewire 3 or 4 and Tailwind CSS. The views use Tailwind classes; publish them with `--tag=flowform-starter-views` to customise.

## Agent quickstart

```php
use FlowFormHQ\LivewireStarter\Http\FlowFormClient;

$client = app(FlowFormClient::class); // FLOWFORM_URL / FLOWFORM_TOKEN from config

// A. Endpoint mode: one POST to a form endpoint (contact forms, sign-ups).
$client->submitEndpoint('contact', ['email' => 'alice@example.com', 'message' => 'Hi']);

// B. Multi-step mode: schema-driven forms with steps and conditions.
$schema = $client->getFormSchema('form-uuid')['data'];
$uuid = $client->createSubmission($schema['uuid'])['data']['uuid'];
$client->storeValues($uuid, [
    ['field_code' => 'name', 'value' => 'Alice'],
    ['field_code' => 'email', 'value' => 'alice@example.com'],
]);
$states = $client->getConditions($uuid)['data']; // visible/required per field
$client->advanceStep($uuid);                     // repeat per step
$client->updateSubmission($uuid, ['status' => 'completed']);
```

## Architecture

- **`Http/FlowFormClient`**: Guzzle client for the FlowForm REST API. It is bound in the container from config.
- **`Livewire/FormRenderer`** (`flowform-form`): multi-step navigation, server-evaluated conditions, submission lifecycle.
- **Blade views**: field renderer for every engine field type: `text-input`, `email-input`, `number-input`, `textarea-input`, `select-input`, `checkbox-input`, `radio-input`, `date-input`, `file-input` (not uploaded through the API in this kit), `heading-display`, `paragraph-display`.

## Tests

```bash
composer install
vendor/bin/pest
```

The end-to-end test runs against a real instance when `FLOWFORM_E2E_URL` and `FLOWFORM_E2E_FORM_UUID` are set. `FLOWFORM_E2E_TOKEN` (`submissions:read`) is optional and only used to verify the stored values.

## Requirements

- PHP 8.2+
- Laravel 11, 12 or 13
- Livewire 3 or 4
- A running FlowForm server

## License

MIT
