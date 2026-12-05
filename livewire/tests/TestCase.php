<?php

namespace FlowFormHQ\LivewireStarter\Tests;

use FlowFormHQ\LivewireStarter\LivewireStarterServiceProvider;
use Livewire\LivewireServiceProvider;
use Orchestra\Testbench\TestCase as Orchestra;

abstract class TestCase extends Orchestra
{
    protected function getPackageProviders($app): array
    {
        return [LivewireServiceProvider::class, LivewireStarterServiceProvider::class];
    }

    protected function defineEnvironment($app): void
    {
        $app['config']->set('app.key', 'base64:'.base64_encode(str_repeat('k', 32)));
        $app['config']->set('flowform-starter.url', 'http://flowform.test');
    }
}
