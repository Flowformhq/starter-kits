<?php

namespace FlowFormHQ\LivewireStarter\Http;

use GuzzleHttp\Client;

class FlowFormClient
{
    private Client $http;

    // No token: guest routes (/api/v1/public/submissions/*, unowned drafts only).
    // Token: /api/v1/submissions/*, needs submissions:read + submissions:write. It stays server-side.
    /** @param  array<string, mixed>  $guzzleOptions */
    public function __construct(
        private string $baseUrl,
        private ?string $token = null,
        array $guzzleOptions = [],
    ) {
        $this->baseUrl = rtrim($baseUrl, '/');

        $headers = [
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ];

        if ($this->token) {
            $headers['Authorization'] = 'Bearer '.$this->token;
        }

        $this->http = new Client($guzzleOptions + [
            'base_uri' => $this->baseUrl.'/api/v1/',
            'headers' => $headers,
            'timeout' => 10,
        ]);
    }

    public function getForms(int $page = 1): array
    {
        return $this->request('GET', 'forms', ['query' => ['page' => $page]]);
    }

    public function getFormSchema(string $uuid): array
    {
        return $this->request('GET', 'forms/'.rawurlencode($uuid).'/schema');
    }

    // Endpoint mode: one POST to a form endpoint, no submission lifecycle.
    /** @param  array<string, mixed>  $data */
    public function submitEndpoint(string $slug, array $data): array
    {
        return $this->request('POST', 'f/'.rawurlencode($slug), ['json' => $data]);
    }

    public function createSubmission(string $formUuid): array
    {
        return $this->request('POST', $this->submissions(), ['json' => ['form_uuid' => $formUuid]]);
    }

    public function getSubmission(string $uuid): array
    {
        return $this->request('GET', $this->submissions($uuid));
    }

    public function updateSubmission(string $uuid, array $data): array
    {
        return $this->request('PATCH', $this->submissions($uuid), ['json' => $data]);
    }

    public function storeValues(string $uuid, array $values): array
    {
        return $this->request('POST', $this->submissions($uuid, 'values'), ['json' => ['values' => $values]]);
    }

    public function advanceStep(string $uuid): array
    {
        return $this->request('POST', $this->submissions($uuid, 'advance'));
    }

    public function retreatStep(string $uuid): array
    {
        return $this->request('POST', $this->submissions($uuid, 'retreat'));
    }

    public function getConditions(string $uuid): array
    {
        return $this->request('GET', $this->submissions($uuid, 'conditions'));
    }

    private function submissions(?string $uuid = null, ?string $action = null): string
    {
        $path = $this->token ? 'submissions' : 'public/submissions';

        if ($uuid !== null) {
            $path .= '/'.rawurlencode($uuid);
        }

        return $action === null ? $path : $path.'/'.$action;
    }

    private function request(string $method, string $uri, array $options = []): array
    {
        $response = $this->http->request($method, $uri, $options);

        return json_decode($response->getBody()->getContents(), true) ?? [];
    }
}
