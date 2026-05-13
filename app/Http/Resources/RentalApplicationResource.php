<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RentalApplicationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->application_id,
            'vendor' => $this->whenLoaded('vendor', function () {
                return [
                    'id' => $this->vendor->vendor_id,
                    'user_id' => $this->vendor->user_id,
                    'name' => $this->vendor->first_name . ' ' . $this->vendor->last_name,
                    'first_name' => $this->vendor->first_name,
                    'last_name' => $this->vendor->last_name,
                    'contact_number' => $this->vendor->contact_number,
                    'email' => $this->vendor->email,
                ];
            }),
            'stall' => $this->whenLoaded('stall', function () {
                return [
                    'id' => $this->stall->stall_id,
                    'stall_number' => $this->stall->stall_number,
                    'rental_rate' => (float) $this->stall->rental_rate,
                    'establishment' => $this->stall->establishment?->name,
                    'section' => $this->stall->section?->section_name,
                ];
            }),
            'application_status' => $this->application_status,
            'submitted_at' => $this->submitted_at->format('Y-m-d H:i:s'),
            'reviewed_at' => $this->reviewed_at?->format('Y-m-d H:i:s'),
            'reviewed_by' => $this->whenLoaded('reviewedBy', function () {
                return [
                    'id' => $this->reviewedBy->staff_id,
                    'name' => $this->reviewedBy->first_name . ' ' . $this->reviewedBy->last_name,
                ];
            }),
            'rejection_reason' => $this->rejection_reason,
            'notes' => $this->notes,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
