<?php

return [
    // Base URL of your FlowForm instance (no trailing slash).
    'url' => env('FLOWFORM_URL', 'http://localhost:8000'),

    // Optional. Without a token the component uses the guest routes, which only reach unowned drafts.
    // With one it uses the authenticated routes; give it only submissions:read and submissions:write.
    'token' => env('FLOWFORM_TOKEN'),
];
