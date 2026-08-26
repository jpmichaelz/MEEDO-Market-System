<?php

namespace Tests\Feature\MarketSupervisor;

use App\Models\Stall;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class WalkInImportTest extends TestCase
{
    use RefreshDatabase;

    public function test_walk_in_import_creates_pending_vendor_with_simple_username_and_default_password()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'TEST-01',
            'status' => 'available',
        ]);

        // Mock session preview data as set by import step
        session([
            'walkin_import_preview' => [
                [
                    'email' => 'juan.delacruz@example.com',
                    'first_name' => 'Juan',
                    'last_name' => 'Dela Cruz',
                    'contact_number' => '09123456789',
                    'address' => '123 Market St',
                    'stall_id' => $stall->stall_id,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        // Verify user account created with juandelacruz username & password12345
        $user = User::where('username', 'juandelacruz')->first();
        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('password12345', $user->password));
        $this->assertTrue($user->must_change_password);

        // Verify vendor created with pending approval status and walk_in_digital record_source
        $vendor = $user->vendor;
        $this->assertNotNull($vendor);
        $this->assertEquals('pending', $vendor->approval_status);
        $this->assertEquals('walk_in_digital', $vendor->record_source);
        $this->assertNotNull($vendor->loi_required_by);

        // Verify stall is reserved (not occupied yet)
        $this->assertEquals('reserved', $stall->fresh()->status);
    }
}
