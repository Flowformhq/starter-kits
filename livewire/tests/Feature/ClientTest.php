<?php

test('without a token the client uses the guest submission routes', function () {
    $history = [];
    $client = fakeFlowForm([submissionFixture(), submissionFixture()], $history);

    $client->createSubmission('form-uuid');
    $client->storeValues('sub-uuid', [['field_code' => 'name', 'value' => 'Ada']]);

    expect((string) $history[0]['request']->getUri())->toBe('http://flowform.test/api/v1/public/submissions')
        ->and((string) $history[1]['request']->getUri())->toBe('http://flowform.test/api/v1/public/submissions/sub-uuid/values')
        ->and($history[0]['request']->hasHeader('Authorization'))->toBeFalse();
});

test('with a token the client uses the authenticated routes', function () {
    $history = [];
    $client = fakeFlowForm([submissionFixture()], $history, 'secret-token');

    $client->createSubmission('form-uuid');

    expect((string) $history[0]['request']->getUri())->toBe('http://flowform.test/api/v1/submissions')
        ->and($history[0]['request']->getHeaderLine('Authorization'))->toBe('Bearer secret-token');
});

test('endpoint mode posts to /f/{slug}', function () {
    $history = [];
    $client = fakeFlowForm([['success' => true, 'id' => 'abc']], $history);

    $res = $client->submitEndpoint('contact', ['email' => 'a@example.com']);

    expect($res['success'])->toBeTrue()
        ->and((string) $history[0]['request']->getUri())->toBe('http://flowform.test/api/v1/f/contact')
        ->and(json_decode((string) $history[0]['request']->getBody(), true))->toBe(['email' => 'a@example.com']);
});
