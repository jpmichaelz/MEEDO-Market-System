<?php

use App\Enums\UserRole;
use App\Exports\WalkInSampleSheetExport;
use App\Exports\WalkInTemplateExport;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Facades\Excel;

test('market supervisor can download walk-in template in xlsx format', function () {
    Excel::fake();
    $now = Carbon::parse('2026-09-05 08:00:00');
    Carbon::setTestNow($now);

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.walk-in.template', ['format' => 'xlsx']));

    $response->assertSuccessful();
    $expectedName = 'walk_in_vendor_template_'.$now->format('Y-m-d').'.xlsx';
    Excel::assertDownloaded($expectedName, function (WalkInTemplateExport $export) {
        $sheets = $export->sheets();
        expect($sheets)->toHaveCount(2);
        expect($sheets[0])->toBeInstanceOf(WalkInSampleSheetExport::class);

        return true;
    });

    Carbon::setTestNow();
});

test('market supervisor can download walk-in template in csv format', function () {
    Excel::fake();
    $now = Carbon::parse('2026-09-05 08:00:00');
    Carbon::setTestNow($now);

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.walk-in.template', ['format' => 'csv']));

    $response->assertSuccessful();
    $expectedName = 'walk_in_vendor_template_'.$now->format('Y-m-d').'.csv';
    Excel::assertDownloaded($expectedName, function (WalkInSampleSheetExport $export) {
        expect($export->headings())->toContain('first_name', 'last_name', 'email', 'stall_number');

        return true;
    });

    Carbon::setTestNow();
});

test('guest cannot download walk-in template and is redirected to login', function () {
    $response = $this->get(route('market-supervisor.walk-in.template'));
    $response->assertRedirect(route('login'));
});

test('walk-in template export contains sample collection and available stalls', function () {
    $section = Section::factory()->create(['section_name' => 'Dry Goods']);
    Stall::factory()->create([
        'stall_number' => 'DG-01',
        'section_id' => $section->section_id,
        'status' => 'available',
        'rental_rate' => 150.00,
    ]);

    $sampleSheet = new WalkInSampleSheetExport;
    $collection = $sampleSheet->collection();

    expect($collection)->not->toBeEmpty();
    expect($collection[0])->toHaveKeys([
        'first_name',
        'middle_name',
        'last_name',
        'email',
        'contact_number',
        'address',
        'birthdate',
        'sex',
        'residence',
        'civil_status',
        'occupation',
        'annual_gross_income',
        'stall_number',
        'rental_start_date',
        'rental_end_date',
        'paper_loi_verified',
        'security_deposit_paid',
        'security_deposit_or_number',
    ]);
    expect($sampleSheet->headings())->toEqual([
        'first_name',
        'middle_name',
        'last_name',
        'email',
        'contact_number',
        'address',
        'birthdate',
        'sex',
        'residence',
        'civil_status',
        'occupation',
        'annual_gross_income',
        'stall_number',
        'rental_start_date',
        'rental_end_date',
        'paper_loi_verified',
        'security_deposit_paid',
        'security_deposit_or_number',
    ]);
});
