# flowformhq/livewire-starter

Laravel Livewire starter kit for [FlowForm](https://github.com/flowformhq/flowform) — the headless form and workflow engine.

## Installation

```bash
composer require flowformhq/livewire-starter
php artisan vendor:publish --tag=flowform-starter-config
```

## Configuration

Add to your `.env`:

```
FLOWFORM_URL=http://localhost:8000
FLOWFORM_TOKEN=your-sanctum-api-token
```

## Usage

In any Blade view, render a form by its UUID:

```blade
<livewire:flowform-starter::form-renderer formUuid="your-form-uuid" />
```

Or add a route:

```php
// routes/web.php
Route::get('/forms/{uuid}', function ($uuid) {
    return view('forms.show', ['uuid' => $uuid]);
});
```

```blade
{{-- resources/views/forms/show.blade.php --}}
<x-app-layout>
    <livewire:flowform-starter::form-renderer :formUuid="$uuid" />
</x-app-layout>
```

## Architecture

- **`Http/FlowFormClient`** — Guzzle-based API client consuming the FlowForm REST API
- **`Livewire/FormRenderer`** — Full-featured Livewire 3 component: multi-step navigation, conditional field evaluation, submission lifecycle
- **Blade views** — Tailwind-styled field renderer supporting all FlowForm field types

### Supported field types

`text-input`, `email-input`, `number-input`, `textarea-input`, `select-input`, `checkbox-input`, `radio-input`, `date-input`, `file-input`, `heading-display`, `paragraph-display`

### Conditional logic

Conditions are evaluated server-side by the FlowForm engine. The Livewire component fetches field visibility/required states after every step change and value persist. Hidden fields are not rendered.

## Requirements

- PHP 8.2+
- Laravel 11+ / 12+ / 13+
- Livewire 3+
- A running FlowForm server

## License

MIT
