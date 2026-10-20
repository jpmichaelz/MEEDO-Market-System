<?php

namespace App\Http\Requests\Stall;

use App\Models\Stall;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BulkUpdateStallsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('bulkUpdate', Stall::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'stall_ids' => [
                'required',
                'array',
                'min:1',
                'max:100', // Limit bulk operations to prevent performance issues
            ],
            'stall_ids.*' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z0-9\-_]+$/', // SVG cell ID format
            ],
            'updates' => [
                'required',
                'array',
            ],
            'updates.rental_rate' => [
                'sometimes',
                'nullable',
                'numeric',
                'decimal:0,2',
                'min:0.01',
                'max:999999.99',
            ],
            'updates.status' => [
                'sometimes',
                'nullable',
                'string',
                Rule::in(['available', 'maintenance']),
            ],
            'updates.establishment' => [
                'sometimes',
                'nullable',
                'string',
                Rule::in(['public_market', 'public_gymnasium', 'bus_terminal', 'lambago_cafe_barangay_6', 'lambago_cafe_barangay_3', 'memory_square']),
            ],
            'updates.section_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:sections,section_id',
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
            'stall_ids.required' => 'At least one stall must be selected.',
            'stall_ids.max' => 'Cannot update more than 100 stalls at once.',
            'stall_ids.*.regex' => 'Invalid stall ID format.',
            'updates.rental_rate.min' => 'Monthly rental rate must be at least ₱0.01.',
            'updates.rental_rate.decimal' => 'Rental rate must have at most 2 decimal places.',
            'updates.rental_rate.max' => 'Rental rate cannot exceed 999,999.99.',
            'updates.status.in' => 'Invalid status selected for bulk update.',
            'updates.establishment.in' => 'Invalid establishment type selected.',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            // Additional validation logic can be added here
            if ($this->has('updates.rental_rate') && $this->input('updates.rental_rate') === null) {
                // Allow null rental rate (don't update it)
                unset($validator->getData()['updates']['rental_rate']);
            }
        });
    }
}
