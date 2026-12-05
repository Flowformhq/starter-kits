<?php

use FlowFormHQ\LivewireStarter\Livewire\FormRenderer;
use Livewire\Features\SupportLockedProperties\CannotUpdateLockedPropertyException;
use Livewire\Livewire;

function mountResponses(): array
{
    return [schemaFixture(), submissionFixture(), submissionFixture(), ['data' => []]];
}

test('it renders the first step from the schema', function () {
    $history = [];
    fakeFlowForm(mountResponses(), $history);

    Livewire::test('flowform-form', ['formUuid' => 'form-uuid'])
        ->assertSee('Onboarding')
        ->assertSee('Label name')
        ->assertSee('Label email')
        ->assertDontSee('Label plan')
        ->assertSet('submissionUuid', 'sub-uuid');
});

test('next, then submit, saves values and completes the submission', function () {
    $history = [];
    fakeFlowForm([
        ...mountResponses(),
        submissionFixture(), ['data' => []],          // nextStep: storeValues, conditions
        ['current_step' => 2], submissionFixture(2), ['data' => []], // advance, getSubmission, conditions
        submissionFixture(2), ['data' => []],         // submitForm: storeValues, conditions
        submissionFixture(2, 'completed'),            // updateSubmission
    ], $history);

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->set('values.name', 'Ada')
        ->set('values.email', 'ada@example.com')
        ->call('nextStep')
        ->assertSee('Label plan')
        ->set('values.plan', 'pro')
        ->call('submitForm')
        ->assertSet('completed', true)
        ->assertSee('Form submitted!');

    $requests = array_map(fn ($h) => $h['request']->getMethod().' '.$h['request']->getUri()->getPath(), $history);
    expect($requests)->toContain('POST /api/v1/public/submissions/sub-uuid/advance')
        ->toContain('PATCH /api/v1/public/submissions/sub-uuid');

    $firstSave = json_decode((string) $history[4]['request']->getBody(), true);
    expect($firstSave['values'])->toBe([
        ['field_code' => 'name', 'value' => 'Ada'],
        ['field_code' => 'email', 'value' => 'ada@example.com'],
    ]);
});

test('visitors cannot point the component at another submission', function () {
    $history = [];
    fakeFlowForm(mountResponses(), $history);

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->set('submissionUuid', 'someone-elses-submission');
})->throws(CannotUpdateLockedPropertyException::class);

test('an API error is shown instead of the form', function () {
    $history = [];
    fakeFlowForm([], $history);

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->assertSet('loading', false)
        ->assertNotSet('error', null);
});
