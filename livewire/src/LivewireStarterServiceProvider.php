<?php

namespace FlowFormHQ\LivewireStarter;

use FlowFormHQ\LivewireStarter\Http\FlowFormClient;
use FlowFormHQ\LivewireStarter\Livewire\FormRenderer;
use Illuminate\Support\ServiceProvider;
use Livewire\Livewire;

class LivewireStarterServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'flowform-starter');

        Livewire::component('flowform-form', FormRenderer::class);

        $this->publishes([
            __DIR__.'/../config/flowform-starter.php' => config_path('flowform-starter.php'),
        ], 'flowform-starter-config');

        $this->publishes([
            __DIR__.'/../resources/views' => resource_path('views/vendor/flowform-starter'),
        ], 'flowform-starter-views');
    }

    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/flowform-starter.php', 'flowform-starter');

        $this->app->bind(FlowFormClient::class, fn ($app) => new FlowFormClient(
            (string) $app['config']->get('flowform-starter.url'),
            $app['config']->get('flowform-starter.token') ?: null,
        ));
    }
}
