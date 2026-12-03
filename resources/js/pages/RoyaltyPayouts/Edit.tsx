import RoyaltyPayoutEditForm, { type RoyaltyPayoutEditData, type RoyaltyPayoutEditTrack } from '@/components/royalty-payout-edit-form';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

type Props = {
    payout: RoyaltyPayoutEditData;
    tracks: RoyaltyPayoutEditTrack[];
};

export default function Edit({ payout, tracks }: Props) {
    return (
        <AppLayout>
            <Head title="Edit Royalty Payout" />

            <div className="min-h-screen space-y-6 bg-[#09090b] p-6 text-white">
                <div className="flex items-center gap-3">
                    <Link href="/royalty-payouts" className="rounded-lg border border-zinc-700 p-2 hover:bg-zinc-800">
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-3xl font-bold">Edit Royalty Payout</h1>
                        <p className="text-gray-400">Update payout record #{payout.id}.</p>
                    </div>
                </div>

                <RoyaltyPayoutEditForm payout={payout} tracks={tracks} />
            </div>
        </AppLayout>
    );
}
