<?php

namespace App\Http\Requests\Offline;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class BatchSyncRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        if (! Auth::check()) {
            return false;
        }

        $role = Auth::user()->role;
        $roleValue = $role instanceof UserRole ? $role->value : (string) $role;

        return in_array($roleValue, [
            'revenue_clerk_collector',
            'rcc',
            'market_supervisor',
            'supervisor',
            'head',
            'admin',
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
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.client_uuid' => ['required', 'string', 'max:64'],
            'items.*.action_type' => ['required', 'string', 'max:64'],
            'items.*.payload' => ['required', 'array'],
            'items.*.client_timestamp' => ['nullable', 'string'],
            'items.*.user_id' => ['nullable', 'integer'],
            'items.*.entity_key' => ['nullable', 'string', 'max:64'],
        ];
    }

    /**
     * Custom messages for validation errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'At least one offline item is required for synchronization.',
            'items.array' => 'The items payload must be an array of transactions.',
            'items.min' => 'The batch must contain at least 1 item.',
            'items.max' => 'A maximum of 100 items can be synchronized per batch.',
            'items.*.client_uuid.required' => 'Each queued item must have a unique client_uuid.',
            'items.*.action_type.required' => 'Each queued item must specify an action_type.',
            'items.*.payload.required' => 'Each queued item must contain a payload.',
        ];
    }
}
