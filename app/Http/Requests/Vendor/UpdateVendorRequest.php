<?php

namespace App\Http\Requests\Vendor;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateVendorRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->vendor);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'first_name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z\s\-\.]+$/', // Letters, spaces, hyphens, dots
            ],
            'last_name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z\s\-\.]+$/', // Letters, spaces, hyphens, dots
            ],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('vendors', 'email')->ignore($this->vendor->vendor_id, 'vendor_id'),
            ],
            'contact_number' => [
                'required',
                'string',
                'regex:/^[0-9\+\-\(\)\s]+$/', // Phone number format
                'min:10',
                'max:20',
            ],
            'address' => [
                'nullable',
                'string',
                'max:500',
            ],
            'birthdate' => [
                'nullable',
                'date',
                'before:today',
                'after:1900-01-01',
            ],
            'sex' => [
                'nullable',
                'string',
                Rule::in(['male', 'female']),
            ],
            'residence' => [
                'nullable',
                'string',
                'max:255',
            ],
            'civil_status' => [
                'nullable',
                'string',
                'max:50',
            ],
            'occupation' => [
                'nullable',
                'string',
                'max:255',
            ],
            'annual_gross_income' => [
                'nullable',
                'numeric',
                'decimal:0,2',
                'min:0',
                'max:999999999.99',
            ],
            'account_status' => [
                'sometimes',
                'string',
                Rule::in(['active', 'inactive', 'suspended']),
            ],
            'approval_status' => [
                'sometimes',
                'string',
                Rule::in(['pending', 'approved', 'rejected']),
            ],
            'rejection_reason' => [
                'required_if:approval_status,rejected',
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    /**
     * Get custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'first_name.regex' => 'First name can only contain letters, spaces, hyphens, and dots.',
            'last_name.regex' => 'Last name can only contain letters, spaces, hyphens, and dots.',
            'email.unique' => 'This email address is already in use.',
            'contact_number.regex' => 'Invalid phone number format.',
            'contact_number.min' => 'Contact number must be at least 10 characters.',
            'birthdate.before' => 'Birth date must be before today.',
            'birthdate.after' => 'Birth date must be after January 1, 1900.',
            'annual_gross_income.decimal' => 'Annual income must have at most 2 decimal places.',
            'annual_gross_income.max' => 'Annual income cannot exceed 999,999,999.99.',
            'rejection_reason.required_if' => 'Rejection reason is required when rejecting a vendor.',
        ];
    }

    /**
     * Get custom attributes for validation errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'first_name' => 'first name',
            'last_name' => 'last name',
            'contact_number' => 'contact number',
            'annual_gross_income' => 'annual gross income',
            'rejection_reason' => 'rejection reason',
        ];
    }
}
