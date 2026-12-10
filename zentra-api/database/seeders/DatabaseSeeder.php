<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * El catalogo de productos ya NO se siembra aqui: vive en database/zentra_home.sql.
     * (El seeder anterior borraba la tabla productos y cargaba 15 productos de ejemplo.)
     */
    public function run(): void
    {
        $this->call(AdminSeeder::class);
    }
}
