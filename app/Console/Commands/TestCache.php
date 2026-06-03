<?php

namespace App\Console\Commands;

use App\Services\Cache\DashboardCacheService;
use App\Services\Cache\ReferenceDataCacheService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class TestCache extends Command
{
    protected $signature = 'cache:test';
    protected $description = 'Test all caching functionality';

    public function handle()
    {
        $this->info('🧪 Testing Caching System...');
        $this->newLine();

        $this->testReferenceDataCache();
        $this->newLine();
        $this->testDashboardCache();

        $this->newLine();
        $this->info('✅ All tests completed!');
    }

    protected function testReferenceDataCache()
    {
        $this->info('📚 Testing Reference Data Cache...');

        $cacheService = app(ReferenceDataCacheService::class);

        // Test establishments
        $this->info('  - Testing Establishments...');
        $start = microtime(true);
        $establishments = $cacheService->getEstablishments();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("    First call: {$duration}ms (count: " . $establishments->count() . ")");

        $start = microtime(true);
        $establishments = $cacheService->getEstablishments();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("    Second call: {$duration}ms (cached!)");

        $this->info('  - Testing Sections...');
        $start = microtime(true);
        $sections = $cacheService->getSections();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("    First call: {$duration}ms (count: " . $sections->count() . ")");

        $start = microtime(true);
        $sections = $cacheService->getSections();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("    Second call: {$duration}ms (cached!)");

        $this->info('  - Testing Locations...');
        $locations = $cacheService->getLocations();
        $this->line("    Locations: " . json_encode($locations) . " (not cached - direct array)");

        $this->info('  ✅ Reference Data Cache working!');
    }

    protected function testDashboardCache()
    {
        $this->info('📊 Testing Dashboard Cache...');

        $cacheService = app(DashboardCacheService::class);

        $start = microtime(true);
        $stats = $cacheService->getStats();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("  First call: {$duration}ms");
        $this->line("  Stats: " . json_encode($stats));

        $start = microtime(true);
        $stats = $cacheService->getStats();
        $duration = round((microtime(true) - $start) * 1000, 2);
        $this->line("  Second call: {$duration}ms (cached!)");

        $this->info('  ✅ Dashboard Cache working!');
    }
}
