<?php

namespace Tests\Feature;

use App\Models\Artist;
use App\Models\MusicTrack;
use App\Models\RoyaltyPayout;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_access_catalog_pages_but_not_royalty_payouts(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_USER]));

        $this->get('/dashboard')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->where('recentPayouts', [])
                ->where('monthlyPayouts', [])
                ->missing('stats.totalStreams')
                ->missing('stats.totalPayouts')
        );
        $this->get('/artists')->assertOk()->assertInertia(
            fn (Assert $page) => $page->component('Artists/Index')
        );
        $this->get('/music-tracks')->assertOk()->assertInertia(
            fn (Assert $page) => $page->component('MusicTracks/Index')
        );
        $this->get('/artists/create')->assertForbidden();
        $this->post('/artists', [
            'artist_name' => 'Unauthorized Artist',
            'bank_account' => '12345678901',
        ])->assertForbidden();
        $this->get('/royalty-payouts')->assertForbidden();
        $this->get('/settings/profile')->assertForbidden();
    }

    public function test_users_cannot_view_or_record_royalty_payouts(): void
    {
        $artist = Artist::query()->create([
            'artist_code' => 'ART000001',
            'artist_name' => 'Restricted Artist',
            'bank_account' => '12345678901',
        ]);
        $track = $artist->musicTracks()->create([
            'track_isrc' => 'USABC1234567',
            'track_title' => 'Restricted Track',
        ]);
        $payout = RoyaltyPayout::query()->create([
            'track_id' => $track->id,
            'total_streams' => 10000,
            'rate_per_stream' => 0.01,
            'gross_earnings' => 100,
            'platform_commission' => 0,
            'net_payout' => 100,
            'payout_status' => 'Pending',
        ]);

        $this->actingAs(User::factory()->create(['role' => User::ROLE_USER]));
        $this->get('/royalty-payouts')->assertForbidden();
        $this->post("/royalty-payouts/{$payout->id}/mark-paid", [
            'payment_method' => 'GCash',
            'payment_reference' => 'TXN-123',
        ])->assertForbidden();
    }

    public function test_users_can_update_artists_and_manage_tracks(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_USER]));

        $artist = Artist::query()->create([
            'artist_code' => 'ART000001',
            'artist_name' => 'Existing Artist',
            'bank_account' => '12345678901',
        ]);
        $this->get("/artists/{$artist->id}")->assertOk();
        $this->get("/artists/{$artist->id}/edit")->assertOk();
        $this->put("/artists/{$artist->id}", [
            'artist_name' => 'Updated User Artist',
            'bank_account' => '10987654321',
        ])->assertRedirect('/artists');

        $this->get('/music-tracks/create')->assertOk();
        $this->post('/music-tracks', [
            'track_title' => 'User Managed Track',
            'track_isrc' => 'USABC1234567',
            'artist_id' => $artist->id,
        ])->assertRedirect('/music-tracks');

        $track = MusicTrack::query()->where('track_title', 'User Managed Track')->firstOrFail();
        $this->get("/music-tracks/{$track->id}")->assertOk();
        $this->get("/music-tracks/{$track->id}/edit")->assertOk();
        $this->put("/music-tracks/{$track->id}", [
            'track_title' => 'Updated User Track',
            'track_isrc' => 'USABC1234568',
            'artist_id' => $artist->id,
        ])->assertRedirect('/music-tracks');

        $this->delete("/music-tracks/{$track->id}")->assertRedirect('/music-tracks');
        $this->delete("/artists/{$artist->id}")->assertRedirect('/artists');

        $this->assertDatabaseMissing('music_tracks', ['id' => $track->id]);
        $this->assertDatabaseMissing('artists', ['id' => $artist->id]);
    }

    public function test_admins_can_register_artists(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->get('/artists/create')->assertOk();
        $this->post('/artists', [
            'artist_name' => 'Admin Registered Artist',
            'bank_account' => '12345678901',
        ])->assertRedirect('/artists');

        $this->assertDatabaseHas('artists', [
            'artist_name' => 'Admin Registered Artist',
        ]);
    }

    public function test_users_can_log_in_without_selecting_a_role(): void
    {
        $user = User::factory()->create(['role' => User::ROLE_USER]);

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs($user);
    }

    public function test_admins_can_log_in_with_a_username(): void
    {
        $admin = User::factory()->create([
            'username' => 'admin',
            'role' => User::ROLE_ADMIN,
        ]);

        $this->post('/login', [
            'email' => 'admin',
            'password' => 'password',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs($admin);
    }
}
