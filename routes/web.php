
<?php

use App\Http\Controllers\ArtistController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MusicTrackController;
use App\Http\Controllers\RoyaltyPayoutController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->middleware(['verified'])
        ->name('dashboard');

    Route::middleware('admin')->group(function () {
        Route::get('/artists/create', [ArtistController::class, 'create'])
            ->name('artists.create');
        Route::post('/artists', [ArtistController::class, 'store'])
            ->name('artists.store');
    });

    Route::resource('artists', ArtistController::class)->except(['create', 'store']);
    Route::resource('music-tracks', MusicTrackController::class);
});

Route::middleware(['auth', 'admin'])->group(function () {
    Route::post(
        '/royalty-payouts/{royalty_payout}/mark-paid',
        [RoyaltyPayoutController::class, 'markPaid']
    )->name('royalty-payouts.mark-paid');

    Route::resource('royalty-payouts', RoyaltyPayoutController::class);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
