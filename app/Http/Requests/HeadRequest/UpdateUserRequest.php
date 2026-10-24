<?php

namespace App\Http\Requests\HeadRequest;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->user()->role === UserRole::HEAD;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('contact_number') && is_string($this->contact_number)) {
            $this->merge([
                'contact_number' => preg_replace('/[^\d]/', '', $this->contact_number),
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
        $user = $this->route('user');
        $emailRule = $user && $user->vendor
            ? 'required|email|unique:vendors,email,'.$user->vendor->vendor_id.',vendor_id'
            : 'required|email|unique:staff,email,'.$user?->staff?->staff_id.',staff_id';

        return [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => $emailRule,
            'contact_number' => ['required', 'string', 'regex:/^09\d{9}$/'],
            'role' => 'required|in:market_supervisor,revenue_clerk_collector,vendor',
            'password' => ['nullable', 'string', 'confirmed', Password::default()], // Optional for update
        ];
    }

    /**
     * Get custom error messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'contact_number.regex' => 'The contact number must be 11 digits starting with 09 (e.g. 09123456789).',
        ];
    }
}
