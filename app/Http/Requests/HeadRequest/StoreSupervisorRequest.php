<?php

namespace App\Http\Requests\HeadRequest;

use Illuminate\Foundation\Http\FormRequest;
use App\Enums\UserRole;

class StoreSupervisorRequest extends FormRequest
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
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            //
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users,username',
            'email' => 'required|email|unique:staff,email',
            'contact_number' => 'required|string|max:255',
            'password' => 'required|string|confirmed',
            'role'           => 'required|in:market_supervisor,revenue_clerk_collector',
        ];
    }
}
