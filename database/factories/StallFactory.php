<?php

namespace Database\Factories;

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Stall>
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
            'establishment_id' => Establishment::factory(),
            'svg_cell_id' => $this->faker->bothify('cell-##'),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
