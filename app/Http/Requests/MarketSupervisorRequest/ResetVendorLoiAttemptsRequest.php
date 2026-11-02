<?php

namespace App\Http\Requests\MarketSupervisorRequest;

use App\Models\Vendor;
use Illuminate\Foundation\Http\FormRequest;

class ResetVendorLoiAttemptsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $vendor = $this->resolveVendor();

        return $vendor !== null && $this->user()?->can('review', $vendor);
    }

    public function rules(): array
    {
        return [
            'notes' => ['nullable', 'string', 'max:1000'],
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
