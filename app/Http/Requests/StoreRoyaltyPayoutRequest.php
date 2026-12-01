<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoyaltyPayoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'track_id' => 'required|exists:music_tracks,id',
            'total_streams' => 'required|integer|min:10000|max:9007199254740991',
            'rate_per_stream' => 'required|numeric|min:0|max:999999.999999',
            'platform_commission' => 'required|numeric|min:0|max:999999999999.99',
        ];
    }

    public function messages(): array
    {
        return [
            'track_id.required' => 'Please select a music track.',
            'total_streams.min' => 'At least 10,000 streams are required.',
        ];
    }
}
