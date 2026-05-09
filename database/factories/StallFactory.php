<?php

namespace Database\Factories;

use App\Models\Establishment;
use App\Models\Section;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Stall>
 */
class StallFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'section_id' => Section::factory(),
            'stall_number' => $this->faker->unique()->bothify('???-###'),
            'rental_rate' => $this->faker->randomFloat(2, 500, 5000),
            'status' => $this->faker->randomElement(['available', 'occupied', 'maintenance', 'reserved']),
            'establishment' => $this->faker->randomElement(['public_market', 'public_gymnasium', 'bus_terminal', 'lambago_cafe', 'lambago_cafe_barangay_6', 'lambago_cafe_barangay_3']),
            'establishment_id' => Establishment::factory(),
            'svg_cell_id' => $this->faker->bothify('cell-##'),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
