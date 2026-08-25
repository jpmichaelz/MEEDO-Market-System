<?php

namespace App\Http\Requests\MarketSupervisor;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateMaintenanceTicketStatusRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        $role = $user->role;

        return $role === UserRole::SUPERVISOR ||
            $role === UserRole::HEAD ||
            $role === 'market_supervisor' ||
            $role === 'head';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', 'in:pending,in_progress,resolved,cancelled'],
            'priority' => ['sometimes', 'required', 'string', 'in:low,medium,high,urgent'],
            'assigned_staff_id' => ['nullable', 'integer', 'exists:staff,staff_id'],
            'resolution_notes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
