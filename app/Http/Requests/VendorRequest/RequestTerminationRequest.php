<?php

namespace App\Http\Requests\VendorRequest;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class RequestTerminationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === UserRole::VENDOR;
    }

    public function rules(): array
    {
        return [
            'termination_reason' => ['required', 'string', 'in:voluntary,bankruptcy,business_closure,relocation,personal_reasons,other,non_payment,violation'],
            'other_reason_details' => ['nullable', 'required_if:termination_reason,other', 'string', 'max:255'],
            'termination_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'termination_reason.required' => 'Please select a reason for requesting contract termination.',
            'termination_reason.in' => 'The selected termination reason is invalid.',
            'other_reason_details.required_if' => 'Please specify your reason for termination.',
            'other_reason_details.max' => 'The specified reason must not exceed 255 characters.',
        ];
    }
}
