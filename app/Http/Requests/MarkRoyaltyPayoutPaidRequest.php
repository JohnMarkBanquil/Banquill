<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MarkRoyaltyPayoutPaidRequest extends FormRequest
{
    public const PAYMENT_METHODS = [
        'Bank transfer',
        'GCash',    
        'Maya',
        'PayPal',
        'Cash',
        'Other',
    ];

    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_ADMIN;
    }

    public function rules(): array
    {
        return [
            'payment_method' => ['required', 'string', Rule::in(self::PAYMENT_METHODS)],
        ];
    }
}
