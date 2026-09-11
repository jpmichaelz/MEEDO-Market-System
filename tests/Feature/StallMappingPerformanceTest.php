<?php

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\StallService;
use Illuminate\Support\Facades\DB;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

it('loads stall mapping page for market supervisors', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    foreach (range(1, 5) as $i) {
        Stall::factory()->create([
            'section_id' => $section->section_id,
            'establishment_id' => $establishment->id,
            'status' => 'available',
            'svg_cell_id' => "cell-{$i}",
        ]);
    }

    get(route('market-supervisor.stall-mapping'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Mapping/StallMaps')
            ->has('stalls')
            ->has('establishments')
            ->has('sections')
        );
});

it('fetches stall mapping data without per-stall n+1 queries', function () {
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    $stalls = collect();

    foreach (range(1, 8) as $i) {
        $stalls->push(Stall::factory()->create([
            'section_id' => $section->section_id,
            'establishment_id' => $establishment->id,
            'status' => 'available',
            'svg_cell_id' => "map-{$i}",
        ]));
    }

    foreach ($stalls->take(4) as $index => $stall) {
        $vendor = Vendor::factory()->approved()->create();

        $stall->update(['status' => 'occupied']);

        RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'approved',
            'submitted_at' => now()->subDays($index + 1),
        ]);

        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'start_date' => now()->subMonth(),
            'end_date' => now()->addMonths(11),
            'rental_status' => 'active',
            'monthly_rent' => 1500,
            'total_amount' => 18000,
            'occupancy_start_date' => now()->subMonth(),
        ]);
    }

    DB::flushQueryLog();
    DB::enableQueryLog();

    $mapped = app(StallService::class)->getStallsForMapping();

    $queryCount = count(DB::getQueryLog());
    DB::disableQueryLog();

    expect($mapped)->toHaveCount(8)
        ->and($mapped->where('status', 'occupied')->count())->toBe(4)
        ->and($mapped->firstWhere('status', 'occupied')['vendor'])->not->toBeNull()
        ->and($queryCount)->toBeLessThan(12);
});

it('bulk updates stalls without per-stall n+1 queries', function () {
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_market']);

    $cellIds = [];
    foreach (range(1, 10) as $i) {
        $cellId = "bulk-cell-{$i}";
        $cellIds[] = $cellId;
        Stall::factory()->create([
            'section_id' => $section->section_id,
            'establishment_id' => $establishment->id,
            'status' => 'available',
            'svg_cell_id' => $cellId,
            'rental_rate' => 1000.00,
        ]);
    }

    DB::flushQueryLog();
    DB::enableQueryLog();

    $result = app(StallService::class)->bulkUpdateStalls($cellIds, [
        'rental_rate' => 1500.00,
    ]);

    $queryCount = count(DB::getQueryLog());
    DB::disableQueryLog();

    // 4 pre-fetch select queries (stalls, applications, establishments, sections)
    // + 1 update + 1 activity_log per stall updated (2 * 10 = 20) = 24 total queries
    // Notice: 0 queries for stall finding, 0 queries for stall loading, 0 queries for active rentals
    expect($result['updated_count'])->toBe(10)
        ->and($result['skipped_count'])->toBe(0)
        ->and(count($result['updated']))->toBe(10)
        ->and($result['updated'][0]['rental_rate'])->toBe('1500.00')
        ->and($queryCount)->toBe(24);
});

