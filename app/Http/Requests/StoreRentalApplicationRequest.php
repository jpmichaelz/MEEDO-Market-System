<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class StoreRentalApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var User|null $user */
        $user = $this->user() ?? Auth::user();

        if (! $user) {
            return false;
        }

        return $user->role === UserRole::VENDOR || $user->role === 'vendor';
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('selectedStall')) {
            $this->merge([
                'selectedStall' => (string) $this->selectedStall,
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'birthdate' => 'required|date',
            'sex' => 'required|string|max:50',
            'residence' => 'required|string|max:255',
            'civilStatus' => 'required|string|max:100',
            'occupation' => 'required|string|max:255',
            'annualGrossIncome' => 'required|numeric|min:0',
            'contact_number' => 'required|string|max:20',
            'selectedStall' => 'required_without:selectedStalls|nullable|string|max:255',
            'selectedStalls' => 'nullable|array|min:1|max:3',
            'selectedStalls.*' => 'string|max:255',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $stallInputs = $this->has('selectedStalls') && is_array($this->selectedStalls) && count($this->selectedStalls) > 0
                ? array_values(array_unique(array_filter($this->selectedStalls)))
                : (array) ($this->selectedStall ?? []);

            if (empty($stallInputs)) {
                $validator->errors()->add('selectedStall', 'Please select at least one stall from the map.');

                return;
            }

            foreach ($stallInputs as $stallId) {
                // Database Existence Validation: verify stall exists in DB by stall_id, stall_number, or svg_cell_id
                $stallExists = Stall::where('stall_id', $stallId)
                    ->orWhere('stall_number', $stallId)
                    ->orWhere('svg_cell_id', $stallId)
                    ->orWhere('stall_number', 'GYM-'.$stallId)
                    ->exists();

                if (! $stallExists) {
                    $validator->errors()->add(
                        'selectedStall',
                        "The selected stall {$stallId} does not exist in our database."
                    );

                    return;
                }
            }

            /** @var User|null $user */
            $user = $this->user() ?? Auth::user();
            if (! $user) {
                return;
            }

            $vendor = ($user instanceof User ? $user->vendor : null)
                ?? Vendor::where('user_id', $user->getAuthIdentifier())->first();
            if (! $vendor) {
                return;
            }

            $hasBlacklistTermination = StallRental::where('vendor_id', $vendor->vendor_id)
                ->where('rental_status', 'terminated')
                ->whereIn('termination_reason', ['non_payment', 'violation'])
                ->where(function ($query) {
                    $query->whereNotNull('occupancy_start_date')
                        ->orWhere('record_source', '!=', 'online_application');
                })
                ->exists();

            if ($hasBlacklistTermination) {
                $validator->errors()->add(
                    'selectedStall',
                    'You are ineligible to apply for new stall rentals due to a previous contract termination for non-payment or violation.'
                );

                return;
            }

            // Unpaid approved stall gate: vendor cannot apply for another stall if they have an approved stall waiting for security deposit
            $unpaidApprovedRental = StallRental::where('vendor_id', $vendor->vendor_id)
                ->where('rental_status', 'pending')
                ->with('stall')
                ->first();

            if ($unpaidApprovedRental) {
                $stallNum = $unpaidApprovedRental->stall?->stall_number ?? 'assigned stall';
                $validator->errors()->add(
                    'selectedStall',
                    "You have an approved stall reservation (Stall #{$stallNum}) awaiting security deposit payment. Please settle your security deposit at the Market Revenue Collector office first before applying for another stall."
                );

                return;
            }

            // Application cap: vendor cannot have more than allowed simultaneous pending/under-review applications
            $pendingCount = RentalApplication::where('vendor_id', $vendor->vendor_id)
                ->awaitingReview()
                ->count();

            $maxApplications = (int) config('meedo.max_simultaneous_applications', 3);
            if ($pendingCount + count($stallInputs) > $maxApplications) {
                $remaining = max(0, $maxApplications - $pendingCount);
                $validator->errors()->add(
                    'selectedStall',
                    $remaining === 0
                        ? "You have reached the maximum limit of {$maxApplications} pending applications awaiting review. Please wait for the Market Supervisor to review your existing submissions."
                        : "You can only submit up to {$maxApplications} pending applications. You currently have {$pendingCount} pending, so you can only apply for {$remaining} more stall(s)."
                );

                return;
            }
        });
    }
}
