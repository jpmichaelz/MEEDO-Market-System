<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Stall;
use App\Models\Establishment;

class TestStallsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $publicGymnasium = Establishment::where('name', 'public_gymnasium')->first();
        $publicMarket = Establishment::where('name', 'public_market')->first();
        
        // Create test stalls for public gymnasium
        for ($i = 1; $i <= 5; $i++) {
            Stall::create([
                'stall_number' => 'GYM-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'status' => 'available',
                'rental_rate' => 1500.00,
                'establishment' => 'public_gymnasium',
                'establishment_id' => $publicGymnasium->id,
                'section_id' => 4, // Gymnasium section
            ]);
        }
        
        // Create test stalls for public market
        for ($i = 1; $i <= 3; $i++) {
            Stall::create([
                'stall_number' => 'MK-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'status' => $i <= 2 ? 'occupied' : 'available',
                'rental_rate' => 1200.00,
                'establishment' => 'public_market',
                'establishment_id' => $publicMarket->id,
                'section_id' => $i, // Different sections
            ]);
        }
        
        $this->command->info('Created test stalls with proper establishment relationships.');
    }
}
