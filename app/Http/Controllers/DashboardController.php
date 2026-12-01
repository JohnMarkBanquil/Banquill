<?php

namespace App\Http\Controllers;

use App\Models\Artist;
use App\Models\MusicTrack;
use App\Models\RoyaltyPayout;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{

    public function index()
    {
        $isAdmin = Auth::user()?->role === User::ROLE_ADMIN;

        $stats = [
            'totalArtists' => Artist::count(),
            'totalTracks' => MusicTrack::count(),
        ];
        $recentPayouts = [];
        $monthlyPayouts = [];

        if ($isAdmin) {
            $stats['totalStreams'] = RoyaltyPayout::sum('total_streams');
            $stats['totalPayouts'] = RoyaltyPayout::sum('net_payout');

            $recentPayouts = RoyaltyPayout::with('musicTrack.artist')
                ->select([
                    'id', 'track_id', 'total_streams', 'net_payout', 'payout_status',
                    'payment_method', 'payment_reference', 'paid_at',
                ])
                ->with([
                    'musicTrack:id,track_title,artist_id',
                    'musicTrack.artist:id,artist_name',
                ])
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($payout) {
                    return [
                        'id' => $payout->id,
                        'artist' => $payout->musicTrack?->artist?->artist_name ?? 'Unknown Artist',
                        'track' => $payout->musicTrack?->track_title ?? 'Unknown Track',
                        'streams' => $payout->total_streams,
                        'amount' => $payout->net_payout,
                        'status' => $payout->payout_status,
                        'payment_method' => $payout->payment_method,
                        'payment_reference' => $payout->payment_reference,
                        'paid_at' => $payout->paid_at?->toIso8601String(),
                    ];
                });

            $startDate = Carbon::now()->startOfMonth()->subMonths(6);

            $monthlyRecords = RoyaltyPayout::where('created_at', '>=', $startDate)
                ->get(['net_payout', 'created_at'])
                ->groupBy(fn ($payout) => $payout->created_at->format('Y-m'))
                ->map(fn ($payouts) => $payouts->sum('net_payout'));

            for ($i = 0; $i < 7; $i++) {
                $month = $startDate->copy()->addMonths($i);
                $key = $month->format('Y-m');

                $monthlyPayouts[] = [
                    'month' => $month->format('M'),
                    'total' => (float) ($monthlyRecords[$key] ?? 0),
                ];
            }
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentPayouts' => $recentPayouts,
            'monthlyPayouts' => $monthlyPayouts,
        ]);
    }
}
