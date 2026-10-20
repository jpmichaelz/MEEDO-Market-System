<?php

namespace App\Http\Requests\Stall;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class BulkAssignStallsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $role = $this->user()?->role;
        $roleValue = $role instanceof UserRole ? $role->value : $role;

        return in_array($roleValue, ['market_supervisor', 'head']);
    }

    /**
     * Coerce section_id to integer or null before validation.
     */
    protected function prepareForValidation(): void
    {
        $sectionId = $this->input('section_id');

        \Log::info('BulkAssignStalls prepareForValidation', [
            'raw_section_id' => $sectionId,
            'type' => gettype($sectionId),
            'establishment' => $this->input('establishment'),
        ]);

        $this->merge([
            'section_id' => ($sectionId !== null && $sectionId !== '') ? (int) $sectionId : null,
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'establishment' => ['required', 'string', 'exists:establishments,name'],
            'cells' => ['required', 'array', 'min:1'],
            'cells.*.svg_cell_id' => ['required', 'string', 'max:255'],
            'cells.*.stall_number' => ['required', 'string', 'max:200'],
            'section_id' => ['nullable', 'integer', 'required_if:establishment,public_market', 'exists:sections,section_id'],
            'rental_rate' => ['required', 'numeric', 'min:0.01'],
            'status' => ['sometimes', 'string', 'in:available,maintenance'],
        ];
    }

    /**
     * Get custom error messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'cells.required' => 'At least one stall shape must be selected for assignment.',
            'cells.min' => 'At least one stall shape must be selected for assignment.',
            'section_id.required_if' => 'A section is required when assigning stalls in the Public Market.',
            'section_id.exists' => 'The selected section does not exist.',
            'rental_rate.required' => 'A rental rate must be specified.',
            'rental_rate.min' => 'Monthly rental rate must be at least ₱0.01.',
        ];
    }
}
