<?php

namespace FlowFormHQ\LivewireStarter\Http;

use GuzzleHttp\Client;

class FlowFormClient
{
    private Client $http;

    public function __construct(
        private string $baseUrl,
        private ?string $token = null,
    ) {
        $this->baseUrl = rtrim($baseUrl, '/');

        $headers = [
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ];

        if ($this->token) {
            $headers['Authorization'] = 'Bearer ' . $this->token;
        }

        $this->http = new Client([
            'base_uri' => $this->baseUrl . '/api/v1',
            'headers' => $headers,
            'timeout' => 10,
        ]);
    }

    public function getForms(int $page = 1): array
    {
        return $this->request('GET', '/forms', ['query' => ['page' => $page]]);
    }

    public function getFormSchema(string $uuid): array
    {
        return $this->request('GET', "/forms/{$uuid}/schema");
    }

    public function createSubmission(string $formUuid): array
    {
        return $this->request('POST', '/submissions', ['json' => ['form_uuid' => $formUuid]]);
    }

    public function getSubmission(string $uuid): array
    {
        return $this->request('GET', "/submissions/{$uuid}");
    }

    public function updateSubmission(string $uuid, array $data): array
    {
        return $this->request('PATCH', "/submissions/{$uuid}", ['json' => $data]);
    }

    public function storeValues(string $uuid, array $values): array
    {
        return $this->request('POST', "/submissions/{$uuid}/values", ['json' => ['values' => $values]]);
    }

    public function advanceStep(string $uuid): array
    {
        return $this->request('POST', "/submissions/{$uuid}/advance");
    }

    public function retreatStep(string $uuid): array
    {
        return $this->request('POST', "/submissions/{$uuid}/retreat");
    }

    public function getConditions(string $uuid): array
    {
        return $this->request('GET', "/submissions/{$uuid}/conditions");
    }

    private function request(string $method, string $uri, array $options = []): array
    {
        $response = $this->http->request($method, $uri, $options);

        return json_decode($response->getBody()->getContents(), true);
    }
}
