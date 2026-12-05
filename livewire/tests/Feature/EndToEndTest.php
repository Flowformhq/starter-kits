<?php

use FlowFormHQ\LivewireStarter\Http\FlowFormClient;

// Runs against a real FlowForm instance when FLOWFORM_E2E_URL and FLOWFORM_E2E_FORM_UUID are set.
// FLOWFORM_E2E_TOKEN (submissions:read) is only used to verify what was stored.
test('a guest completes a multi-step submission on a real instance', function () {
    $url = getenv('FLOWFORM_E2E_URL');
    $guest = new FlowFormClient($url);
    $schema = $guest->getFormSchema(getenv('FLOWFORM_E2E_FORM_UUID'))['data'];
    $uuid = $guest->createSubmission($schema['uuid'])['data']['uuid'];

    $answers = [];
    foreach ($schema['steps'] as $i => $step) {
        $values = [];
        foreach ($step['fields'] as $field) {
            if (in_array($field['field_type']['name'], ['heading', 'paragraph'], true)) {
                continue;
            }
            $value = $field['options'][0]['value'] ?? match ($field['field_type']['name']) {
                'email' => 'e2e@example.com', 'number' => '42', 'date' => '2026-01-01', default => "e2e {$field['code']}",
            };
            $answers[$field['code']] = $value;
            $values[] = ['field_code' => $field['code'], 'value' => $value];
        }
        $guest->storeValues($uuid, $values);
        if ($i < count($schema['steps']) - 1) {
            $guest->advanceStep($uuid);
        }
    }

    expect($guest->updateSubmission($uuid, ['status' => 'completed'])['data']['status'])->toBe('completed');

    if ($token = getenv('FLOWFORM_E2E_TOKEN')) {
        $stored = (new FlowFormClient($url, $token))->getSubmission($uuid)['data'];
        expect($stored['values'])->toMatchArray($answers);
    }
})->skip(! getenv('FLOWFORM_E2E_URL') || ! getenv('FLOWFORM_E2E_FORM_UUID'), 'set FLOWFORM_E2E_URL and FLOWFORM_E2E_FORM_UUID');
