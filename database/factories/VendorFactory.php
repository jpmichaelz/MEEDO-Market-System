<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Vendor>
 */
class VendorFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->vendor(),
            'email' => fake()->unique()->safeEmail(),
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'address' => fake()->streetAddress() . ', Balingasag, Misamis Oriental',
            'birthdate' => fake()->date('Y-m-d', '-18 years'),
            'sex' => fake()->randomElement(['male', 'female']),
            'residence' => 'Balingasag, Misamis Oriental',
            'civil_status' => fake()->randomElement(['single', 'married', 'widowed', 'separated']),
            'occupation' => fake()->randomElement(['Business Owner', 'Merchant', 'Fish Vendor', 'Farmer', 'Retailer']),
            'annual_gross_income' => fake()->numberBetween(50000, 500000),
            'contact_number' => '09' . fake()->numerify('#########'),
            'account_status' => 'active',
            'approval_status' => 'pending',
            'rejection_reason' => null,
        ];
    }

    /**
     * Indicate that the vendor is approved.
     */
    public function approved(): static
    {
        return $this->state(fn (array $attributes) => [
            'approval_status' => 'approved',
        ]);
    }

    /**
     * Indicate that the vendor is rejected.
     */
    public function rejected(string $reason = null): static
    {
        return $this->state(fn (array $attributes) => [
            'approval_status' => 'rejected',
            'rejection_reason' => $reason ?? fake()->sentence(),
        ]);
    }

    /**
     * Create a vendor with specific user data.
     */
    public function withUserData(array $userData): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => User::factory()->vendor()->state($userData),
        ]);
    }
}
