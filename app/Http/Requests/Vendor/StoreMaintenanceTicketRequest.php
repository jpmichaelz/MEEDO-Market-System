<?php

namespace App\Http\Requests\Vendor;

use App\Enums\UserRole;
use App\Models\StallRental;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class StoreMaintenanceTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ($user->role !== UserRole::VENDOR && $user->role !== 'vendor')) {
            return false;
        }

        $vendor = $user->vendor;
        if (! $vendor) {
            return false;
        }

        // Verify that the stall belongs to the vendor's active or assigned rentals
        $stallId = $this->input('stall_id');
        if (! $stallId) {
            return true; // will fail validation rules
        }

        return StallRental::where('vendor_id', $vendor->vendor_id)
            ->where('stall_id', $stallId)
            ->whereIn('rental_status', ['active', 'pending', 'overdue'])
            ->exists();
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $issueType = $this->input('issue_type', 'other');
        $categoryLabels = [
            'electrical' => 'Electrical Issue',
            'plumbing' => 'Plumbing / Water Leak',
            'roof_leak' => 'Roof / Ceiling Leak',
            'structural' => 'Structural Damage',
            'pest_control' => 'Pest Control',
            'cleanliness' => 'Cleanliness Issue',
            'other' => 'General Maintenance',
        ];
        $categoryName = $categoryLabels[$issueType] ?? 'Maintenance Issue';

        $title = $this->input('title');
        if (empty($title)) {
            $desc = trim(preg_replace('/\s+/', ' ', (string) $this->input('description', '')));
            if (! empty($desc)) {
                $firstSentence = explode('.', $desc)[0];
                $title = Str::limit($firstSentence, 60, '...');
            } else {
                $title = $categoryName;
            }
        }

        $this->merge([
            'title' => $title,
            'priority' => $this->input('priority') ?: 'medium',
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
            'stall_id' => ['required', 'integer', 'exists:stalls,stall_id'],
            'issue_type' => ['required', 'string', 'in:electrical,plumbing,roof_leak,structural,pest_control,cleanliness,other'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'priority' => ['required', 'string', 'in:low,medium,high,urgent'],
            'photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ];
    }

    /**
     * Custom validation error messages.
     */
    public function messages(): array
    {
        return [
            'stall_id.required' => 'Please select a stall to report an issue for.',
            'stall_id.exists' => 'The selected stall does not exist.',
            'issue_type.required' => 'Please select an issue category.',
            'issue_type.in' => 'Invalid issue category selected.',
            'title.required' => 'Please provide a short summary of the issue.',
            'description.required' => 'Please describe the issue.',
            'photo.image' => 'The uploaded file must be an image.',
            'photo.mimes' => 'The image must be a file of type: jpeg, png, jpg, webp.',
            'photo.max' => 'The image size cannot exceed 5MB.',
        ];
    }
}
