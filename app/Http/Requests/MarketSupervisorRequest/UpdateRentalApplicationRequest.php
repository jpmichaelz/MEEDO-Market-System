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
            'application_status' => 'required|in:draft,approved,pending,rejected',
            'start_date' => 'nullable|date|after_or_equal:today',
            'end_date' => 'nullable|date|after:start_date',
            'rejection_reason' => 'required_if:application_status,rejected|string|max:500',
            'notes' => 'nullable|string|max:1000',
        ];
    }

    /**
     * Custom error messages for validation.
     */
    public function messages(): array
    {
        return [
            'start_date.required_if' => 'Start date is required when approving an application.',
            'start_date.after_or_equal' => 'Start date must be today or a future date.',
            'end_date.required_if' => 'End date is required when approving an application.',
            'end_date.after' => 'End date must be after the start date.',
            'rejection_reason.required_if' => 'Rejection reason is required when rejecting an application.',
            'rejection_reason.max' => 'Rejection reason must not exceed 500 characters.',
            'notes.max' => 'Notes must not exceed 1000 characters.',
        ];
    }
}
