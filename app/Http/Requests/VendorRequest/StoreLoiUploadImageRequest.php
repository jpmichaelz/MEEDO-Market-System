<?php

namespace App\Http\Requests\VendorRequest;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreLoiUploadImageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->vendor !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'file' => 'required|file|image|mimes:jpg,jpeg,png|mimetypes:image/jpeg,image/png|max:5120', // Max 5MB
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Please select a file to upload.',
            'file.file' => 'The uploaded content must be a file.',
            'file.image' => 'The file must be a valid image.',
            'file.mimes' => 'The file must be a JPG, JPEG, or PNG image.',
            'file.mimetypes' => 'The uploaded file format is not allowed.',
            'file.max' => 'The file size must not exceed 5MB.',
        ];
    }

}
