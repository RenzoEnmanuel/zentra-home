<?php

namespace App\Providers;

use App\Contracts\GeneradorCodigoPedido;
use App\Services\GeneradorCodigoRastreo;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Cuando alguien pida la abstracción, se entrega la implementación concreta
        $this->app->bind(GeneradorCodigoPedido::class, GeneradorCodigoRastreo::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
