<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateArtistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'artist_name' => ['required', 'string', 'max:255'],
            'bank_account' => [
                'required',
                'string',
                'size:11',
                'regex:/^[0-9]{11}$/',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'artist_name.required' => 'Artist name is required.',
            'bank_account.required' => 'Bank account is required.',
            'bank_account.size' => 'Bank account must contain exactly 11 digits.',
            'bank_account.regex' => 'Bank account must contain exactly 11 digits.',
        ];
    }
}
