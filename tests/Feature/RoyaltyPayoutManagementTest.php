<?php

namespace Tests\Feature;

use App\Models\Artist;
use App\Models\RoyaltyPayout;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RoyaltyPayoutManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_payout_status_is_automatically_set_to_pending(): void
    {
        $this->actingAs(User::factory()->create());
        $artist = Artist::query()->create([
            'artist_code' => 'ART000001',
            'artist_name' => 'Test Artist',
            'bank_account' => '123456',
        ]);
        $track = $artist->musicTracks()->create([
            'track_isrc' => 'USABC1234567',
            'track_title' => 'Test Track',
        ]);

        $this->post('/royalty-payouts', [
            'track_id' => $track->id,
            'total_streams' => 10000,
            'rate_per_stream' => 0.01,
            'platform_commission' => 10,
            'payout_status' => 'Paid',
        ])->assertRedirect('/royalty-payouts');

        $this->assertDatabaseHas('royalty_payouts', [
            'track_id' => $track->id,
            'payout_status' => 'Pending',
        ]);
    }

    public function test_admin_can_open_the_royalty_payout_list(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]))
            ->get('/royalty-payouts')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('RoyaltyPayouts/Index')
                ->has('payouts')
                ->has('tracks')
            );
    }

    public function test_admin_can_record_payment_details_for_a_pending_payout(): void
    {
        $artist = Artist::query()->create([
            'artist_code' => 'ART000001',
            'artist_name' => 'Payment Test Artist',
            'bank_account' => '12345678901',
        ]);
        $track = $artist->musicTracks()->create([
            'track_isrc' => 'USABC1234567',
            'track_title' => 'Payment Test Track',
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

        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]))
            ->from('/dashboard')
            ->post("/royalty-payouts/{$payout->id}/mark-paid", [
                'payment_method' => 'Bank transfer',
                'payment_reference' => 'CLIENT-REFERENCE',
            ])
            ->assertRedirect('/dashboard');

        $paidPayout = $payout->fresh();
        $this->assertSame('Paid', $paidPayout->payout_status);
        $this->assertSame('Bank transfer', $paidPayout->payment_method);
        $this->assertMatchesRegularExpression(
            '/^PAY-\d{8}-[A-Z0-9]{8}$/',
            $paidPayout->payment_reference
        );
        $this->assertNotSame('CLIENT-REFERENCE', $paidPayout->payment_reference);
        $this->assertNotNull($paidPayout->paid_at);
    }

    public function test_admin_cannot_record_a_payment_with_an_unsupported_method(): void
    {
        $artist = Artist::query()->create([
            'artist_code' => 'ART000002',
            'artist_name' => 'Unsupported Method Artist',
            'bank_account' => '12345678901',
        ]);
        $track = $artist->musicTracks()->create([
            'track_isrc' => 'USABC1234568',
            'track_title' => 'Unsupported Method Track',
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

        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]))
            ->from('/dashboard')
            ->post("/royalty-payouts/{$payout->id}/mark-paid", [
                'payment_method' => 'Crypto wallet',
            ])
            ->assertRedirect('/dashboard')
            ->assertSessionHasErrors('payment_method');

        $this->assertDatabaseHas('royalty_payouts', [
            'id' => $payout->id,
            'payout_status' => 'Pending',
            'payment_reference' => null,
        ]);
    }

    public function test_payout_rejects_streams_beyond_the_supported_range(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $artist = Artist::query()->create([
            'artist_code' => 'ART000001',
            'artist_name' => 'Test Artist',
            'bank_account' => '123456',
        ]);
        $track = $artist->musicTracks()->create([
            'track_isrc' => 'USABC1234567',
            'track_title' => 'Test Track',
        ]);

        $this->from('/royalty-payouts/create')->post('/royalty-payouts', [
            'track_id' => $track->id,
            'total_streams' => '8888888888888889000000000000000000000000000',
            'rate_per_stream' => 0.008888888888888888,
            'platform_commission' => 0,
        ])->assertRedirect('/royalty-payouts/create')
            ->assertSessionHasErrors('total_streams');

        $this->from('/royalty-payouts/create')->post('/royalty-payouts', [
            'track_id' => $track->id,
            'total_streams' => 100000000000000,
            'rate_per_stream' => 0.01,
            'platform_commission' => 0,
        ])->assertRedirect('/royalty-payouts/create')
            ->assertSessionHasErrors('total_streams');

        $this->assertDatabaseCount('royalty_payouts', 0);
    }
}
