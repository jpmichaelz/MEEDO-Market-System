<?php

namespace App\Http\Requests\Stall;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class UpdateStallRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Debug logging
        Log::info('UpdateStallRequest authorize check', [
            'user_id' => $this->user()?->user_id,
            'user_role' => $this->user()?->role?->value,
            'stall_id' => $this->stall?->stall_id,
            'stall_status' => $this->stall?->status,
            'is_authenticated' => ! is_null($this->user()),
        ]);

        return $this->user()->can('update', $this->stall);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'stall_number' => [
                'required',
                'string',
                'max:200',
                'regex:/^[A-Z0-9\-_]+$/', // Only uppercase letters, numbers, hyphens, and underscores
                Rule::unique('stalls', 'stall_number')
                    ->ignore($this->stall?->stall_id, 'stall_id')
                    ->where(function ($query) {
                        $establishmentId = $this->stall?->establishment_id;
                        $sectionId = $this->has('section_id') ? $this->input('section_id') : $this->stall?->section_id;
                        if ($establishmentId !== null) {
                            $query->where('establishment_id', $establishmentId);
                        }
                        if ($sectionId !== null && $sectionId !== '') {
                            $query->where('section_id', $sectionId);
                        } else {
                            $query->whereNull('section_id');
                        }
                    }),
            ],
            'title' => [
                'nullable',
                'string',
                'max:150',
            ],
            'status' => [
                'required',
                'string',
                Rule::in(['available', 'occupied', 'maintenance', 'reserved']),
            ],
            'rental_rate' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0.01',
                'max:999999.99',
            ],
            'establishment' => [
                'required',
                'string',
                Rule::in(['public_market', 'public_gymnasium', 'bus_terminal', 'lambago_cafe_barangay_6', 'lambago_cafe_barangay_3', 'memory_square']),
            ],
            'section_id' => [
                'nullable',
                'integer',
                'exists:sections,section_id',
                'required_if:establishment,public_market',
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
            'stall_number.regex' => 'Stall number must only contain uppercase letters, numbers, hyphens, and underscores.',
            'stall_number.unique' => 'This stall number is already in use.',
            'rental_rate.min' => 'Monthly rental rate must be at least ₱0.01.',
            'rental_rate.decimal' => 'Rental rate must have at most 2 decimal places.',
            'rental_rate.max' => 'Rental rate cannot exceed 999,999.99.',
            'establishment.in' => 'Invalid establishment type selected.',
            'section_id.required_if' => 'Section is required when establishment is public market.',
            'section_id.exists' => 'Selected section does not exist.',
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
            'stall_number' => 'stall number',
            'rental_rate' => 'rental rate',
            'establishment' => 'establishment type',
            'section_id' => 'section',
        ];
    }
}
