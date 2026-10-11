<?php

namespace Database\Seeders;

use App\Services\Cache\ReferenceDataCacheService;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * Order is structured by role and foreign key constraints:
     * 1. Reference Data: Establishments & Sections
     * 2. Role Seeders:
     *    - HeadSeeder (Head Admin & Staff)
     *    - MarketSupervisorSeeder (Market Supervisors & Staff)
     *    - RccSeeder (Revenue Clerk Collectors & Staff)
     * 3. Infrastructure: StallSeeder (Sections, Establishments)
     *
     * Note: Vendor accounts and their applications/rentals are not seeded.
     * Vendors register themselves through the registration portal.
     */
    public function run(): void
    {
        $this->command->info('🌱 Starting database seeding...');

        $this->call([
            // Reference & Structure
            EstablishmentSeeder::class,
            SectionSeeder::class,
        ]);

        // Invalidate reference data cache so new IDs take effect immediately
        app(ReferenceDataCacheService::class)->clear();

        $this->call([

            HeadSeeder::class,
            MarketSupervisorSeeder::class,
            RccSeeder::class,

            // Stalls & Physical Space
            StallSeeder::class,

            // Delinquent Vendor for 3-Month Overdue & Kick Policy testing
            DelinquentVendorSeeder::class,
        ]);

        $this->command->info('✅ Database seeding completed successfully!');
        $this->command->info('📋 Demo Login Credentials:');
        $this->command->info('   - Head Admin: head_admin / password123');
        $this->command->info('   - Market Supervisor: maria_santos / password123');
        $this->command->info('   - Revenue Clerk Collector: john_doe / password123');
        $this->command->info('   - Delinquent Vendor (3-mo overdue): overdue_vendor / password123');
    }
}
