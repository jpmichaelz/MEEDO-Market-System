<?php

namespace App\Http\Requests\HeadRequest;

use App\Enums\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->user()->role === UserRole::HEAD;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->route('user');

        return [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:staff,email,'.$user->staff?->staff_id.',staff_id',
            'contact_number' => 'required|string|max:255',
            'role' => 'required|in:market_supervisor,revenue_clerk_collector',
            'password' => ['nullable', 'string', 'confirmed', Password::min(8)->mixedCase()->numbers()], // Optional for update
        ];
    }
}
