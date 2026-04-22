<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\Stall;

class ValidateStallAvailabilityRequest extends FormRequest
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
            'stall_id' => [
                'required',
                'integer',
                'exists:stalls,stall_id',
                function ($attribute, $value, $fail) {
                    $stall = Stall::find($value);
                    
                    if (!$stall) {
                        $fail('The selected stall does not exist.');
                        return;
                    }

                    if ($stall->status !== 'available') {
                        $fail('This stall is not available for renting. Current status: ' . $stall->status);
                    }
                },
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
            'stall_id.required' => 'Please select a stall.',
            'stall_id.exists' => 'The selected stall does not exist.',
            'stall_id.integer' => 'Invalid stall selection.',
        ];
    }
}
