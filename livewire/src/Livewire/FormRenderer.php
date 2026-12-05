<?php

namespace FlowFormHQ\LivewireStarter\Livewire;

use FlowFormHQ\LivewireStarter\Http\FlowFormClient;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Locked;
use Livewire\Component;

class FormRenderer extends Component
{
    #[Locked]
    public string $formUuid = '';

    public ?array $schema = null;

    // Locked: the server may hold an API token, so visitors must not be able to point the
    // component at another submission.
    #[Locked]
    public ?string $submissionUuid = null;

    public ?array $submission = null;

    public array $values = [];

    public array $fieldStates = [];

    public bool $loading = true;

    public bool $completed = false;

    public ?string $error = null;

    public function mount(string $formUuid): void
    {
        $this->formUuid = $formUuid;
        $this->init();
    }

    public function setValue(string $fieldCode, string $value): void
    {
        $this->values[$fieldCode] = $value;
    }

    public function nextStep(): void
    {
        $this->persistValues();

        $uuid = $this->submissionUuid;
        $this->client()->advanceStep($uuid);

        $detail = $this->client()->getSubmission($uuid);
        $this->submission = $detail;

        $this->refreshConditions($uuid);
    }

    public function prevStep(): void
    {
        $uuid = $this->submissionUuid;
        $this->client()->retreatStep($uuid);

        $detail = $this->client()->getSubmission($uuid);
        $this->submission = $detail;

        $this->refreshConditions($uuid);
    }

    public function submitForm(): void
    {
        $this->persistValues();

        $uuid = $this->submissionUuid;
        $this->client()->updateSubmission($uuid, ['status' => 'completed']);

        $this->completed = true;
    }

    #[Computed]
    public function currentStep(): ?array
    {
        if (! $this->schema || ! $this->submission) {
            return null;
        }

        $currentStep = $this->submission['data']['current_step'] ?? 1;

        return collect($this->schema['data']['steps'])
            ->first(fn (array $step) => $step['step_number'] === $currentStep);
    }

    #[Computed]
    public function progress(): int
    {
        return $this->submission['data']['progress_percentage'] ?? 0;
    }

    #[Computed]
    public function isLastStep(): bool
    {
        if (! $this->schema || ! $this->currentStep) {
            return false;
        }

        $steps = $this->schema['data']['steps'];

        return $this->currentStep['step_number'] === count($steps);
    }

    public function render()
    {
        return view('flowform-starter::pages.form-renderer');
    }

    private function init(): void
    {
        try {
            $this->schema = $this->client()->getFormSchema($this->formUuid);
            $sub = $this->client()->createSubmission($this->formUuid);

            $uuid = $this->submissionUuid = $sub['data']['uuid'];
            $detail = $this->client()->getSubmission($uuid);

            $this->submission = $detail;

            $seeded = [];
            foreach ($detail['data']['values'] ?? [] as $code => $value) {
                $seeded[$code] = $value ?? '';
            }
            $this->values = $seeded;

            $this->refreshConditions($uuid);
        } catch (\Throwable $e) {
            $this->error = $e->getMessage();
        } finally {
            $this->loading = false;
        }
    }

    private function persistValues(): void
    {
        $uuid = $this->submissionUuid;

        $payload = collect($this->values)
            ->map(fn (mixed $v) => (string) $v)
            ->filter(fn (string $v) => $v !== '')
            ->map(fn (string $v, string $code) => [
                'field_code' => $code,
                'value' => $v,
            ])
            ->values()
            ->all();

        $detail = $this->client()->storeValues($uuid, $payload);
        $this->submission = $detail;

        $this->refreshConditions($uuid);
    }

    private function refreshConditions(string $uuid): void
    {
        try {
            $res = $this->client()->getConditions($uuid);
            $map = [];
            foreach ($res['data'] ?? [] as $fs) {
                $map[$fs['field_code']] = $fs;
            }
            $this->fieldStates = $map;
        } catch (\Throwable) {
            // non-critical
        }
    }

    private function client(): FlowFormClient
    {
        return app(FlowFormClient::class);
    }
}
