<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * 
     * Order is important due to foreign key constraints:
     * 1. Establishments (no dependencies)
     * 2. Sections (no dependencies)
     * 3. Users (no dependencies)
     * 4. Staff (depends on users)
     * 5. Stalls (depends on sections, establishments)
     * 6. Vendors (depends on users, staff)
     * 7. Rental data (depends on vendors, stalls, staff)
     */
    public function run(): void
    {
        $this->command->info('🌱 Starting database seeding...');
        
        $this->call([
            EstablishmentSeeder::class,
            SectionSeeder::class,
            UserSeeder::class,
            StallSeeder::class,
            VendorSeeder::class,
            RentalSeeder::class,
        ]);
        
        $this->command->info('✅ Database seeding completed successfully!');
        $this->command->info('📋 Login credentials:');
        $this->command->info('   Head Admin: head_admin / password123');
    }
}
