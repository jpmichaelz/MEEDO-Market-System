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
            'section_id' => ['nullable', 'exists:sections,section_id', 'required_if:establishment,public_market'],
            'rental_rate' => ['required', 'numeric', 'min:0'],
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
            'rental_rate.required' => 'A rental rate must be specified.',
        ];
    }
}
