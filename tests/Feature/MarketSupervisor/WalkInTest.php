<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Testing\File;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Facades\Excel;

test('market supervisor can export market state in xlsx format', function () {
    Excel::fake();
    $now = Carbon::parse('2026-05-15 10:00:00');
    Carbon::setTestNow($now);

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.walk-in.export', ['format' => 'xlsx']));

    $response->assertStatus(200);
    $expectedName = 'market_state_'.$now->format('Y-m-d_H-i-s').'.xlsx';
    Excel::assertDownloaded($expectedName);

    Carbon::setTestNow();
});

test('market supervisor can import walk-in vendors', function () {
    Excel::fake();

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $file = File::create('walk_in.xlsx');

    $response = $this->actingAs($supervisor)

        ->post(route('market-supervisor.walk-in.import'), [
            'file' => $file,
        ]);

    $response->assertStatus(302);
    Excel::assertImported($file->getFilename());
});

test('market supervisor can export market state in csv format', function () {
    Excel::fake();
    $now = Carbon::parse('2026-05-15 10:00:00');
    Carbon::setTestNow($now);

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.walk-in.export', ['format' => 'csv']));

    $response->assertStatus(200);
    $expectedName = 'market_state_'.$now->format('Y-m-d_H-i-s').'.csv';
    Excel::assertDownloaded($expectedName);

    Carbon::setTestNow();
});
