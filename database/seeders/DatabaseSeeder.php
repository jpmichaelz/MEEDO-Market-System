<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create basic user (existing)
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        // 2. Create market infrastructure (sections and stalls)
        $this->call([
            HeadRoleSeeder::class,
            MarketDataSeeder::class,
            PaymentDataSeeder::class,
        ]);
    }
}
