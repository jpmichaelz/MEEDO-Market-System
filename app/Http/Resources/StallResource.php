<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StallResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->stall_id,
            'stall_number' => $this->stall_number,
            'status' => $this->status,
            'rental_rate' => (float) $this->rental_rate,
            'svg_cell_id' => $this->svg_cell_id,
            'section_id' => $this->section_id,
            'establishment' => $this->whenLoaded('establishment', function () {
                return $this->establishment->name;
            }),
            'section' => $this->whenLoaded('section', function () {
                return [
                    'id' => $this->section->section_id,
                    'name' => $this->section->section_name,
                    'description' => $this->section->description,
                ];
            }),
            'vendor' => $this->when($this->status === 'occupied' || $this->status === 'reserved', function () {
                $rentalApplication = $this->whenLoaded('rentalApplications', function () {
                    return $this->rentalApplications->first();
                });

                if ($rentalApplication && $rentalApplication->vendor) {
                    return [
                        'id' => $rentalApplication->vendor->vendor_id,
                        'user_id' => $rentalApplication->vendor->user_id,
                        'name' => $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name,
                        'first_name' => $rentalApplication->vendor->first_name,
                        'last_name' => $rentalApplication->vendor->last_name,
                        'contact_number' => $rentalApplication->vendor->contact_number,
                        'email' => $rentalApplication->vendor->email,
                    ];
                }

                return null;
            }),
            'current_rental' => $this->when($this->status === 'occupied', function () {
                return $this->current_rental ? [
                    'id' => $this->current_rental->rental_id,
                    'start_date' => $this->current_rental->start_date->format('Y-m-d'),
                    'end_date' => $this->current_rental->end_date->format('Y-m-d'),
                    'monthly_rent' => (float) $this->current_rental->monthly_rent,
                    'payment_status' => $this->current_rental->payment_status,
                ] : null;
            }),
            'occupancy_status' => $this->occupancy_status,
            'is_occupied' => $this->is_occupied,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
