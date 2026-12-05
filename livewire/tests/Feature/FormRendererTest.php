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

test('an API error on Next keeps the form and shows the message', function () {
    $history = [];
    $stack = GuzzleHttp\HandlerStack::create(new GuzzleHttp\Handler\MockHandler([
        ...array_map(fn ($b) => new GuzzleHttp\Psr7\Response(200, [], json_encode($b)), mountResponses()),
        new GuzzleHttp\Psr7\Response(422, [], json_encode(['message' => 'The email field is required.'])),
    ]));
    app()->instance(FlowFormHQ\LivewireStarter\Http\FlowFormClient::class, new FlowFormHQ\LivewireStarter\Http\FlowFormClient('http://flowform.test', null, ['handler' => $stack]));

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->set('values.name', 'Ada')
        ->call('nextStep')
        ->assertSet('actionError', 'The email field is required.')
        ->assertSet('error', null)
        ->assertSee('Label name')
        ->assertSee('The email field is required.');
});

test('non-scalar values sent by a tampered request are ignored', function () {
    $history = [];
    fakeFlowForm([...mountResponses(), submissionFixture(), ['data' => []], ['current_step' => 2], submissionFixture(2), ['data' => []]], $history);

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->set('values.name', ['not', 'a', 'string'])
        ->set('values.email', 'ada@example.com')
        ->call('nextStep')
        ->assertSet('actionError', null);

    expect(json_decode((string) $history[4]['request']->getBody(), true)['values'])
        ->toBe([['field_code' => 'email', 'value' => 'ada@example.com']]);
});

test('a tampered nested or whole-array value is ignored too', function (string $property, mixed $value) {
    $history = [];
    fakeFlowForm(mountResponses(), $history);

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->set($property, $value)
        ->assertSet('values.name', '')
        ->assertSee('Label name');
})->with([
    'nested path' => ['values.name.0', 'x'],
    'whole array' => ['values', ['name' => ['x']]],
]);

test('a server error does not show the API message to visitors', function () {
    $stack = GuzzleHttp\HandlerStack::create(new GuzzleHttp\Handler\MockHandler([
        ...array_map(fn ($b) => new GuzzleHttp\Psr7\Response(200, [], json_encode($b)), mountResponses()),
        new GuzzleHttp\Psr7\Response(500, [], json_encode(['message' => 'SQLSTATE[HY000]: secret internals'])),
    ]));
    app()->instance(FlowFormHQ\LivewireStarter\Http\FlowFormClient::class, new FlowFormHQ\LivewireStarter\Http\FlowFormClient('http://flowform.test', null, ['handler' => $stack]));

    Livewire::test(FormRenderer::class, ['formUuid' => 'form-uuid'])
        ->call('nextStep')
        ->assertSet('actionError', 'Something went wrong. Please try again.')
        ->assertDontSee('secret internals');
});
