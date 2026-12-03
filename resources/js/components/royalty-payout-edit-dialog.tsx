import RoyaltyPayoutEditForm, { type RoyaltyPayoutEditData, type RoyaltyPayoutEditTrack } from '@/components/royalty-payout-edit-form';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Props = {
    payout: RoyaltyPayoutEditData | null;
    tracks: RoyaltyPayoutEditTrack[];
    onClose: () => void;
};

export default function RoyaltyPayoutEditDialog({ payout, tracks, onClose }: Props) {
    return (
        <Dialog
            open={payout !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {payout && (
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-zinc-800 bg-[#09090b] p-6 text-white sm:max-w-5xl">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-2xl">Edit Royalty Payout</DialogTitle>
                        <DialogDescription className="text-gray-400">Update payout record #{payout.id}.</DialogDescription>
                    </DialogHeader>
                    <RoyaltyPayoutEditForm payout={payout} tracks={tracks} onCancel={onClose} onSaved={onClose} />
                </DialogContent>
            )}
        </Dialog>
    );
}
