<?php

use FlowFormHQ\LivewireStarter\Http\FlowFormClient;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;

uses(FlowFormHQ\LivewireStarter\Tests\TestCase::class)->in('Feature');

/**
 * Binds a client whose HTTP calls are answered from $responses (in order) and recorded in $history.
 *
 * @param  list<array<string, mixed>>  $responses
 * @param  array<int, array<string, mixed>>  $history
 */
function fakeFlowForm(array $responses, array &$history, ?string $token = null): FlowFormClient
{
    $stack = HandlerStack::create(new MockHandler(array_map(
        fn (array $body) => new Response(200, ['Content-Type' => 'application/json'], json_encode($body)),
        $responses,
    )));
    $stack->push(Middleware::history($history));

    $client = new FlowFormClient('http://flowform.test', $token, ['handler' => $stack]);
    app()->instance(FlowFormClient::class, $client);

    return $client;
}

function schemaFixture(): array
{
    $field = fn (int $id, string $code, string $type, string $component, array $options = []) => [
        'id' => $id, 'code' => $code, 'label' => "Label {$code}", 'placeholder' => null, 'description' => null,
        'is_required' => false, 'is_repeatable' => false, 'order' => $id,
        'field_type' => ['name' => $type, 'component' => $component], 'options' => $options, 'conditions' => [],
    ];

    return ['data' => [
        'uuid' => 'form-uuid', 'name' => 'Onboarding', 'slug' => 'onboarding', 'description' => null,
        'is_active' => true, 'version' => 1, 'created_at' => '2026-01-01T00:00:00Z', 'entities' => [],
        'steps' => [
            ['id' => 1, 'step_number' => 1, 'title' => 'About you', 'description' => null, 'is_visible' => true, 'meta' => null,
                'fields' => [$field(1, 'name', 'text', 'text-input'), $field(2, 'email', 'email', 'email-input')]],
            ['id' => 2, 'step_number' => 2, 'title' => 'Plan', 'description' => null, 'is_visible' => true, 'meta' => null,
                'fields' => [$field(3, 'plan', 'select', 'select-input', [['label' => 'Pro', 'value' => 'pro', 'order' => 1]])]],
        ],
    ]];
}

function submissionFixture(int $step = 1, string $status = 'draft'): array
{
    return ['data' => [
        'uuid' => 'sub-uuid', 'status' => $status, 'current_step' => $step, 'progress_percentage' => 0,
        'meta' => null, 'created_at' => '2026-01-01T00:00:00Z', 'values' => [],
    ]];
}
