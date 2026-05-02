<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use Illuminate\Foundation\Http\FormRequest;
use App\Enums\UserRole;

class StoreStallRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->user() && auth()->user()->role === UserRole::SUPERVISOR;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'stall_number' => 'required|string|max:200|unique:stalls,stall_number',
            'status' => 'required|in:available,occupied,reserved,maintenance',
            'rental_rate' => 'required|numeric|min:0',
            'establishment' => 'required|exists:establishments,name',
            'svg_cell_id' => 'required|string|max:255',
            'section_id' => 'required_if:establishment,public_market|nullable|exists:sections,section_id',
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
            'establishment.exists' => 'The selected establishment is invalid.',
            'section_id.required_if' => 'Section is required when establishment is public market.',
        ];
    }
}
