<?php

namespace App\Services;

use App\Models\RoyaltyPayout;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RoyaltyPayoutService
{
    private const MAX_TOTAL_STREAMS = 9007199254740991;
    private const MAX_RATE_PER_STREAM = 999999.999999;
    private const MAX_PAYOUT_AMOUNT = 999999999999.99;

    public function create(array $data): RoyaltyPayout
    {
        return DB::transaction(function () use ($data) {
            return $this->savePayout(
                new RoyaltyPayout,
                array_merge($data, ['payout_status' => 'Pending'])
            );
        });
    }

    public function update(
        RoyaltyPayout $payout,
        array $data
    ): RoyaltyPayout {
        return DB::transaction(function () use ($payout, $data) {
            return $this->savePayout($payout, $data);
        });
    }

    public function delete(RoyaltyPayout $payout): void
    {
        DB::transaction(fn () => $payout->delete());
    }

    public function markPaid(
        RoyaltyPayout $payout,
        string $paymentMethod
    ): RoyaltyPayout {
        return DB::transaction(function () use ($payout, $paymentMethod): RoyaltyPayout {
            $payout = RoyaltyPayout::query()
                ->lockForUpdate()
                ->findOrFail($payout->id);

            if ($payout->payout_status !== 'Pending') {
                throw ValidationException::withMessages([
                    'payout_status' => 'Only pending payouts can be marked as paid.',
                ]);
            }

            $payout->update([
                'payout_status' => 'Paid',
                'payment_method' => $paymentMethod,
                'payment_reference' => $this->generatePaymentReference(),
                'paid_at' => now(),
            ]);

            return $payout;
        });
    }

    private function generatePaymentReference(): string
    {
        return 'PAY-'.now()->format('Ymd').'-'.Str::upper(Str::random(8));
    }

    private function savePayout(
        RoyaltyPayout $payout,
        array $data
    ): RoyaltyPayout {
        if ($data['total_streams'] > self::MAX_TOTAL_STREAMS) {
            throw ValidationException::withMessages([
                'total_streams' => 'Total streams exceed the maximum supported value.',
            ]);
        }

        if ($data['rate_per_stream'] > self::MAX_RATE_PER_STREAM) {
            throw ValidationException::withMessages([
                'rate_per_stream' => 'Rate per stream exceeds the maximum supported value.',
            ]);
        }

        if ($data['total_streams'] < 10000) {
            throw ValidationException::withMessages([
                'total_streams' => 'A payout requires at least 10,000 streams.',
            ]);
        }

        $gross = round(
            $data['total_streams'] * $data['rate_per_stream'],
            2
        );

        if (! is_finite($gross) || $gross > self::MAX_PAYOUT_AMOUNT) {
            throw ValidationException::withMessages([
                'total_streams' => 'Calculated gross earnings exceed the maximum supported payout.',
            ]);
        }

        $commission = $data['platform_commission'];

        if ($commission > self::MAX_PAYOUT_AMOUNT) {
            throw ValidationException::withMessages([
                'platform_commission' => 'Commission exceeds the maximum supported value.',
            ]);
        }

        if ($commission > $gross) {
            throw ValidationException::withMessages([
                'platform_commission' => 'Commission cannot exceed gross earnings.',
            ]);
        }

        $payout->fill([
            'track_id' => $data['track_id'],
            'total_streams' => $data['total_streams'],
            'rate_per_stream' => $data['rate_per_stream'],
            'gross_earnings' => $gross,
            'platform_commission' => $commission,
            'net_payout' => round($gross - $commission, 2),
            'payout_status' => $data['payout_status'] ?? $payout->payout_status ?? 'Pending',
        ]);

        $payout->save();

        return $payout;
    }
}
