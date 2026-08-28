<?php

use App\Models\Establishment;
use App\Models\MaintenanceTicket;
use App\Models\Section;
use App\Models\Staff;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    Storage::fake('public');
    Notification::fake();

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Wet Market Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-001',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 2000,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::create([
        'user_id' => $this->vendorUser->user_id,
        'email' => 'vendor@test.com',
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 2000,
        'total_amount' => 2000,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $this->supervisorUser = User::factory()->create([
        'role' => 'market_supervisor',
    ]);

    $this->staff = Staff::create([
        'user_id' => $this->supervisorUser->user_id,
        'first_name' => 'Eddie',
        'last_name' => 'Plumber',
        'position' => 'Senior Technician',
        'employment_status' => 'active',
    ]);
});

test('vendor can view maintenance tickets page', function () {
    $this->actingAs($this->vendorUser)
        ->get('/vendor/maintenance-tickets')
        ->assertStatus(200)
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Maintenance/Index')
            ->has('tickets')
            ->has('rentedStalls', 1)
        );
});

test('vendor can submit a maintenance ticket with photo', function () {
    $photo = UploadedFile::fake()->image('broken-pipe.jpg', 600, 400);

    $response = $this->actingAs($this->vendorUser)
        ->post('/vendor/maintenance-tickets', [
            'stall_id' => $this->stall->stall_id,
            'issue_type' => 'plumbing',
            'title' => 'Severe water leakage in Stall 1',
            'description' => 'The drainage pipe beneath the sink has cracked and is spilling onto the public aisle.',
            'priority' => 'high',
            'photo' => $photo,
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $this->assertDatabaseHas('stall_maintenance_tickets', [
        'stall_id' => $this->stall->stall_id,
        'vendor_id' => $this->vendor->vendor_id,
        'issue_type' => 'plumbing',
        'title' => 'Severe water leakage in Stall 1',
        'priority' => 'high',
        'status' => 'pending',
    ]);

    $ticket = MaintenanceTicket::first();
    expect($ticket)->not->toBeNull();
    expect($ticket->ticket_number)->toStartWith('TKT-');
    expect($ticket->photo_path)->toStartWith('maintenance/');
    Storage::disk('public')->assertExists($ticket->photo_path);
});

test('vendor can submit simplified maintenance ticket without explicit title or priority', function () {
    $photo = UploadedFile::fake()->image('fuse-box.jpg', 600, 400);

    $response = $this->actingAs($this->vendorUser)
        ->post('/vendor/maintenance-tickets', [
            'stall_id' => $this->stall->stall_id,
            'issue_type' => 'electrical',
            'description' => 'Power outlet is sparking and throwing small sparks whenever plugged in.',
            'photo' => $photo,
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $ticket = MaintenanceTicket::latest('ticket_id')->first();
    expect($ticket)->not->toBeNull();
    expect($ticket->title)->toBe('Power outlet is sparking and throwing small sparks whenever...');
    expect($ticket->priority)->toBe('medium');
    expect($ticket->status)->toBe('pending');
    expect($ticket->photo_path)->toStartWith('maintenance/');
    Storage::disk('public')->assertExists($ticket->photo_path);
});

test('vendor cannot submit a maintenance ticket for a stall they do not rent', function () {
    $otherStall = Stall::create([
        'stall_number' => 'STALL-999',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 2000,
    ]);

    $this->actingAs($this->vendorUser)
        ->post('/vendor/maintenance-tickets', [
            'stall_id' => $otherStall->stall_id,
            'issue_type' => 'electrical',
            'title' => 'Sparking outlet',
            'description' => 'Outlet sparks when turned on',
            'priority' => 'medium',
        ])
        ->assertForbidden();
});

test('market supervisor can view all maintenance tickets with filters', function () {
    MaintenanceTicket::create([
        'stall_id' => $this->stall->stall_id,
        'vendor_id' => $this->vendor->vendor_id,
        'issue_type' => 'roof_leak',
        'title' => 'Roof leaking during rain',
        'description' => 'Water coming from ceiling seam',
        'priority' => 'urgent',
        'status' => 'pending',
    ]);

    $this->actingAs($this->supervisorUser)
        ->get('/market-supervisor/maintenance-tickets?status=pending')
        ->assertStatus(200)
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Maintenance/Index')
            ->has('tickets.data', 1)
            ->where('counts.pending', 1)
            ->has('staffList')
        );
});

test('market supervisor can assign staff and resolve ticket with notes', function () {
    $ticket = MaintenanceTicket::create([
        'stall_id' => $this->stall->stall_id,
        'vendor_id' => $this->vendor->vendor_id,
        'issue_type' => 'electrical',
        'title' => 'Breaker tripped',
        'description' => 'Main breaker tripped',
        'priority' => 'high',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisorUser)
        ->patch("/market-supervisor/maintenance-tickets/{$ticket->ticket_id}", [
            'status' => 'resolved',
            'priority' => 'high',
            'assigned_staff_id' => $this->staff->staff_id,
            'resolution_notes' => 'Replaced faulty circuit breaker and tested voltage. All working properly.',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $ticket->refresh();
    expect($ticket->status)->toBe('resolved');
    expect($ticket->assigned_staff_id)->toBe($this->staff->staff_id);
    expect($ticket->resolution_notes)->toContain('Replaced faulty circuit breaker');
    expect($ticket->resolved_at)->not->toBeNull();
});

test('unauthorized users cannot access supervisor maintenance routes', function () {
    $this->actingAs($this->vendorUser)
        ->get('/market-supervisor/maintenance-tickets')
        ->assertForbidden();
});
