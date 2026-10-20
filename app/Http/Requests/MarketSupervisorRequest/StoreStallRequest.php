<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use App\Enums\UserRole;
use App\Models\Establishment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $establishmentName = $this->input('establishment');
        $establishment = $establishmentName ? Establishment::where('name', $establishmentName)->first() : null;
        $establishmentId = $establishment?->id;
        $sectionId = $this->input('section_id');

        return [
            'stall_number' => [
                'required',
                'string',
                'max:200',
                Rule::unique('stalls', 'stall_number')
                    ->where(function ($query) use ($establishmentId, $sectionId) {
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
            'title' => 'nullable|string|max:150',
            'status' => 'required|in:available,occupied,reserved,maintenance',
            'rental_rate' => 'required|numeric|min:0.01',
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
            'rental_rate.min' => 'Monthly rental rate must be at least ₱0.01.',
            'establishment.exists' => 'The selected establishment is invalid.',
            'section_id.required_if' => 'Section is required when establishment is public market.',
        ];
    }
}
