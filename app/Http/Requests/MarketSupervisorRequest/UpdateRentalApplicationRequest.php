<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRentalApplicationRequest extends FormRequest
{
    /**
     * Only market supervisors can update rental applications.
     */
    public function authorize(): bool
    {
        return $this->user()->role === 'market_supervisor';
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'application_status' => 'required|in:draft,approved,pending,rejected',
            'start_date' => 'required_if:application_status,approved|date|after_or_equal:today',
            'end_date' => 'required_if:application_status,approved|date|after:start_date',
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
        ];
    }
}