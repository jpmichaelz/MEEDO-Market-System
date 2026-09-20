<?php

namespace Database\Factories;

use App\Models\Establishment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Establishment>
 */
class EstablishmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->randomElement(['public_market', 'public_gymnasium', 'bus_terminal', 'lambago_cafe_barangay_6', 'lambago_cafe_barangay_3', 'memory_square']),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
