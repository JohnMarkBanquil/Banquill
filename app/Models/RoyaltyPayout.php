<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoyaltyPayout extends Model
{
    protected $fillable = [
        'track_id',
        'total_streams',
        'rate_per_stream',
        'gross_earnings',
        'platform_commission',
        'net_payout',
        'payout_status',
        'payment_method',
        'payment_reference',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'rate_per_stream' => 'decimal:6',
            'gross_earnings' => 'decimal:2',
            'platform_commission' => 'decimal:2',
            'net_payout' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    public function musicTrack(): BelongsTo
    {
        return $this->belongsTo(MusicTrack::class, 'track_id');
    }
}
