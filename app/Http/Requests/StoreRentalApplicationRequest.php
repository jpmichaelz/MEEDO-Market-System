<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class StoreRentalApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        Log::info('🔍 StoreRentalApplicationRequest authorize() called');
        Log::info('User authenticated: '.(Auth::check() ? 'Yes' : 'No'));

        return true;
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
            'sex' => 'required|in:male,female',
            'residence' => 'required|string|max:255',
            'civilStatus' => 'required|string|max:100',
            'occupation' => 'required|string|max:255',
            'annualGrossIncome' => 'required|numeric|min:0',
            'contact_number' => 'required|string|max:20',
            'selectedStall' => 'required',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        Log::error('🚨 VALIDATION FAILED', [
            'errors' => $validator->errors()->all(),
            'request_data' => $this->all(),
        ]);
        parent::failedValidation($validator);
    }
}
