<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ForcePasswordChangeTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_with_must_change_password_is_redirected_to_change_password_page()
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'password' => Hash::make('password12345'),
            'must_change_password' => true,
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $user->user_id,
            'approval_status' => 'pending',
        ]);

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertRedirect(route('password.change'));
    }

    public function test_user_can_change_password_and_clears_must_change_password_flag()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $user = User::factory()->create([
            'role' => 'vendor',
            'password' => Hash::make('password12345'),
            'must_change_password' => true,
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $user->user_id,
            'approval_status' => 'pending',
        ]);

        $response = $this->actingAs($user)->post(route('password.change.update'), [
            'current_password' => 'password12345',
            'password' => 'NewSecurePassword123!',
            'password_confirmation' => 'NewSecurePassword123!',
        ]);

        $response->assertRedirect(route('vendor.pending-approval'));

        $this->assertFalse($user->fresh()->must_change_password);
        $this->assertTrue(Hash::check('NewSecurePassword123!', $user->fresh()->password));
    }
}
