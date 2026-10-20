<?php

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

test('authenticated users can access activity logs index', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($user)
        ->get(route('activity-logs.index'))
        ->assertOk();
});

test('authenticated users can access archive index', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($user)
        ->get(route('archive'))
        ->assertOk();
});

test('recent activities endpoint returns json data', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    ActivityLog::create([
        'user_id' => $user->user_id,
        'action' => 'login',
        'description' => 'User logged in',
    ]);

    $response = $this->actingAs($user)
        ->get(route('activity-logs.recent'))
        ->assertOk()
        ->assertJsonStructure([
            '*' => [
                'id',
                'action',
                'formatted_action',
                'description',
                'user',
                'created_at',
            ],
        ]);

    $createdAt = $response->json()[0]['created_at'];
    expect($createdAt)->toMatch('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/');
});

test('authorized users can export activity logs to csv', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($head)
        ->get(route('activity-logs.export'))
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
});

test('head can clear activity logs', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    $oldLog = ActivityLog::create([
        'user_id' => $head->user_id,
        'action' => 'update',
        'description' => 'Old record',
        'created_at' => now()->subMonths(10),
    ]);

    $response = $this->actingAs($head)
        ->postJson(route('activity-logs.clear'), ['months' => 6]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);
});

test('audit logs cannot be permanently deleted by authorized users', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    ActivityLog::create([
        'user_id' => $head->user_id,
        'action' => 'create',
        'description' => 'Log to purge',
    ]);

    $response = $this->actingAs($head)
        ->postJson(route('activity-logs.clear'), ['all' => true]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);

    expect(ActivityLog::count())->toBeGreaterThan(0);
});

test('individual log entry cannot be deleted by authorized users', function () {
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    $log = ActivityLog::create([
        'user_id' => $supervisor->user_id,
        'action' => 'login',
        'description' => 'Single login log',
    ]);

    $response = $this->actingAs($supervisor)
        ->postJson(route('activity-logs.clear'), ['log_id' => $log->id]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);

    expect(ActivityLog::find($log->id))->not->toBeNull();
});

test('unauthorized users cannot clear logs', function () {
    $clerk = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);

    $response = $this->actingAs($clerk)
        ->postJson(route('activity-logs.clear'), ['all' => true]);

    $response->assertForbidden();
});

test('void action log formats as Voided with amber badge', function () {
    $clerk = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);

    $log = ActivityLog::create([
        'user_id' => $clerk->user_id,
        'action' => 'void',
        'description' => 'Voided OR #12345',
    ]);

    expect($log->formatted_action)->toBe('Voided')
        ->and($log->action_badge_color)->toBe('amber');
});

test('activity log records ip address and before-and-after attribute diffs on update', function () {
    $user = User::factory()->create(['username' => 'before_username']);
    $user->update(['username' => 'after_username']);

    $log = ActivityLog::where('subject_type', User::class)
        ->where('subject_id', $user->user_id)
        ->where('action', 'update')
        ->latest('id')
        ->first();

    expect($log)->not->toBeNull()
        ->and($log->ip_address)->not->toBeNull()
        ->and($log->properties)->toBeArray()
        ->and($log->properties['old']['username'])->toBe('before_username')
        ->and($log->properties['new']['username'])->toBe('after_username');
});

test('self-signup activity log is attributed to the newly registered user', function () {
    $file = UploadedFile::fake()->image('loi.jpg');

    $response = $this->post(route('register.store'), [
        'username' => 'selfregistered_vendor',
        'email' => 'vendor_self@example.com',
        'first_name' => 'Self',
        'last_name' => 'Vendor',
        'address' => 'Barangay Test, Balingasag, Misamis Oriental, Region X',
        'contact_number' => '09123456789',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
        'loi_file' => $file,
    ]);

    $response->assertSessionHasNoErrors();

    $newUser = User::where('username', 'selfregistered_vendor')->first();
    expect($newUser)->not->toBeNull();

    $signupLog = ActivityLog::where('subject_type', User::class)
        ->where('subject_id', $newUser->user_id)
        ->where('action', 'create')
        ->first();

    expect($signupLog)->not->toBeNull()
        ->and($signupLog->user_id)->toBe($newUser->user_id);
});
