<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Stall;
use App\Models\StallRental;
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
        return Auth::check() && Auth::user()->role === UserRole::VENDOR;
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
            'selectedStall' => 'required|string|max:255',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $stallId = $this->selectedStall;

            // Database Existence Validation: verify stall exists in DB by stall_id, stall_number, or svg_cell_id
            $stallExists = Stall::where('stall_id', $stallId)
                ->orWhere('stall_number', $stallId)
                ->orWhere('svg_cell_id', $stallId)
                ->orWhere('stall_number', 'GYM-'.$stallId)
                ->exists();

            if (! $stallExists) {
                $validator->errors()->add(
                    'selectedStall',
                    'The selected stall does not exist in our database.'
                );

                return;
            }

            $user = Auth::user();
            if (! $user) {
                return;
            }

            $vendor = Vendor::where('user_id', $user->user_id)->first();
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
            }
        });
    }
}
