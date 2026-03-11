<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRentalApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            //
            'name' => 'required|string',
            'address' => 'required|string',
            'birthdate' => 'required|date',
            'sex' => 'required|string|in:male,female',
            'residence' => 'required|string',
            'civilStatus' => 'required|string',
            'occupation' => 'required|string',
            'annualGrossIncome' => 'required',
            'contact_number' => 'required|string',
            'selectedStall' => 'required|string',
        ];
    }
}
