<?php

namespace FlowFormHQ\LivewireStarter;

use Illuminate\Support\ServiceProvider;

class LivewireStarterServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->loadViewsFrom(
            __DIR__ . '/../resources/views',
            'flowform-starter',
        );

        $this->publishes([
            __DIR__ . '/../config/flowform-starter.php' => config_path('flowform-starter.php'),
        ], 'flowform-starter-config');

        $this->publishes([
            __DIR__ . '/../resources/views' => resource_path('views/vendor/flowform-starter'),
        ], 'flowform-starter-views');
    }

    public function register(): void
    {
        $this->mergeConfigFrom(
            __DIR__ . '/../config/flowform-starter.php',
            'flowform-starter',
        );
    }
}
