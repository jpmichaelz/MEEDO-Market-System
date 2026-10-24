<?php

namespace App\Http\Resources;

use App\Models\StallRental;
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
        $vendorUserId = null;
        $vendorData = null;

        $stallRental = null;
        $rentalApplication = null;

        if (($this->status === 'occupied' || $this->status === 'reserved') && $this->relationLoaded('rentalApplications')) {
            $rentalApplication = $this->rentalApplications->first(function ($app) {
                return $app->application_status === 'approved';
            });

            if ($rentalApplication && $rentalApplication->vendor) {
                $vendorUserId = $rentalApplication->vendor->user_id;
                $stallRental = StallRental::where('vendor_id', $rentalApplication->vendor->vendor_id)
                    ->whereIn('rental_status', ['active', 'pending'])
                    ->first();

                $vendorData = [
                    'id' => $rentalApplication->vendor->vendor_id,
                    'user_id' => $rentalApplication->vendor->user_id,
                    'name' => $rentalApplication->vendor->first_name.' '.$rentalApplication->vendor->last_name,
                    'first_name' => $rentalApplication->vendor->first_name,
                    'last_name' => $rentalApplication->vendor->last_name,
                    'business_name' => $rentalApplication->vendor->business_name ?? 'N/A',
                    'contact' => $rentalApplication->vendor->contact_number ?? 'N/A',
                    'email' => $rentalApplication->vendor->email ?? 'N/A',
                    'address' => $rentalApplication->vendor->address ?? 'N/A',
                    'account_status' => $rentalApplication->vendor->account_status ?? 'active',
                    'approval_status' => $rentalApplication->vendor->approval_status ?? 'pending',
                    'qr_code' => $rentalApplication->vendor->qr_code,
                    'rental_start_date' => $stallRental?->start_date?->format('Y-m-d'),
                    'rental_end_date' => $stallRental?->end_date?->format('Y-m-d'),
                    'monthly_rent' => $stallRental?->monthly_rent ?? 0,
                ];
            }
        }

        $securityDepositDueAt = $stallRental?->security_deposit_due_at;
        $depositExpiryDays = null;
        $isDepositExpired = false;
        if ($securityDepositDueAt) {
            $depositExpiryDays = max(0, (int) now()->diffInDays($securityDepositDueAt, false));
            $isDepositExpired = $securityDepositDueAt < now();
        }
        $applicationId = $rentalApplication?->application_id ?? $stallRental?->application_id;
        $applicationRef = $applicationId ? '#APP-'.str_pad((string) $applicationId, 4, '0', STR_PAD_LEFT) : null;

        return [
            'id' => $this->stall_id,
            'stall_number' => $this->stall_number,
            'title' => $this->title,
            'status' => $this->status,
            'rental_rate' => (float) $this->rental_rate,
            'svg_cell_id' => $this->svg_cell_id,
            'section_id' => $this->section_id,
            'rental_id' => $stallRental?->rental_id,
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
            'vendor' => $vendorData,
            'vendor_user_id' => $vendorUserId,
            'security_deposit_due_at' => $securityDepositDueAt?->toIso8601String(),
            'deposit_expiry_days' => $depositExpiryDays,
            'is_deposit_expired' => $isDepositExpired,
            'application_id' => $applicationId,
            'application_ref' => $applicationRef,
            'intended_start_date' => $stallRental?->intended_start_date?->format('Y-m-d') ?? $stallRental?->start_date?->format('Y-m-d'),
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
