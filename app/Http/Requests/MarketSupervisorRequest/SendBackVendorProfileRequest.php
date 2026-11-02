<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use App\Models\Vendor;
use Illuminate\Foundation\Http\FormRequest;

class SendBackVendorProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        $vendor = $this->resolveVendor();

        return $vendor !== null && $this->user()?->can('review', $vendor);
    }

    public function rules(): array
    {
        return [
            'notes' => ['required', 'string', 'min:5', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'notes.required' => 'Please provide specific instructions for the profile changes required.',
            'notes.min' => 'The revision note must be at least 5 characters.',
        ];
    }

    public function resolveVendor(): ?Vendor
    {
        $target = $this->route('vendor') ?? $this->route('id');

        if ($target instanceof Vendor) {
            return $target;
        }

        if (is_numeric($target) || is_string($target)) {
            return Vendor::where('vendor_id', $target)
                ->first()
                ?? Vendor::where('user_id', $target)
                    ->first();
        }

        return null;
    }
}
