<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VendorResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->vendor_id,
            'user_id' => $this->user_id,
            'name' => $this->first_name . ' ' . $this->last_name,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'email' => $this->email,
            'contact_number' => $this->contact_number,
            'address' => $this->address,
            'birthdate' => $this->birthdate?->format('Y-m-d'),
            'sex' => $this->sex,
            'residence' => $this->residence,
            'civil_status' => $this->civil_status,
            'occupation' => $this->occupation,
            'annual_gross_income' => $this->annual_gross_income ? (float) $this->annual_gross_income : null,
            'account_status' => $this->account_status,
            'approval_status' => $this->approval_status,
            'rejection_reason' => $this->rejection_reason,
            'supervisor' => $this->whenLoaded('supervisor', function () {
                return [
                    'id' => $this->supervisor->user_id,
                    'name' => $this->supervisor->username,
                ];
            }),
            'user' => $this->whenLoaded('user', function () {
                return [
                    'id' => $this->user->user_id,
                    'username' => $this->user->username,
                    'role' => $this->user->role,
                    'email_verified_at' => $this->user->email_verified_at,
                ];
            }),
            'letter_of_intent' => $this->whenLoaded('letterOfIntent', function () {
                return [
                    'id' => $this->letterOfIntent->loi_id,
                    'approval_status' => $this->letterOfIntent->approval_status,
                    'review_date' => $this->letterOfIntent->review_date?->format('Y-m-d'),
                    'file_name' => $this->letterOfIntent->file_name,
                    'file_size' => $this->letterOfIntent->file_size,
                ];
            }),
            'active_rental' => $this->when($this->approval_status === 'approved', function () {
                return $this->active_rental ? [
                    'id' => $this->active_rental->rental_id,
                    'stall_id' => $this->active_rental->stall_id,
                    'start_date' => $this->active_rental->start_date->format('Y-m-d'),
                    'end_date' => $this->active_rental->end_date->format('Y-m-d'),
                    'monthly_rent' => (float) $this->active_rental->monthly_rent,
                    'payment_status' => $this->active_rental->payment_status,
                ] : null;
            }),
            'is_active' => $this->is_active,
            'is_approved' => $this->is_approved,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
