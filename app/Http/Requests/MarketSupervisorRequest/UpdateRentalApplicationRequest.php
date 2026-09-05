<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class UpdateRentalApplicationRequest extends FormRequest
{
    /**
     * Only market supervisors can update rental applications.
     */
    public function authorize(): bool
    {
        return $this->user()->role === UserRole::SUPERVISOR;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'application_status' => 'required|in:draft,approved,pending,rejected,cancelled',
            'occupancy_start_date' => 'required_if:application_status,approved|date|after_or_equal:today',
            'rejection_reason' => 'required_if:application_status,rejected,cancelled|string|max:500',
            'notes' => 'nullable|string|max:1000',
        ];
    }

    /**
     * Custom error messages for validation.
     */
    public function messages(): array
    {
        return [
            'occupancy_start_date.required_if' => 'Occupancy start date is required when approving an application.',
            'occupancy_start_date.after_or_equal' => 'Occupancy start date must be today or a future date.',
            'rejection_reason.required_if' => 'A reason is required when rejecting or revoking an application.',
            'rejection_reason.max' => 'Rejection reason must not exceed 500 characters.',
            'notes.max' => 'Notes must not exceed 1000 characters.',
        ];
    }
}
