import ArtistEditForm, { type ArtistEditData } from '@/components/artist-edit-form';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Props = {
    artist: ArtistEditData | null;
    onClose: () => void;
};

export default function ArtistEditDialog({ artist, onClose }: Props) {
    return (
        <Dialog
            open={artist !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {artist && (
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-white/10 bg-[#09090b] p-6 text-white sm:max-w-xl">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-2xl">Edit Artist</DialogTitle>
                        <DialogDescription className="text-gray-400">Update the artist information.</DialogDescription>
                    </DialogHeader>
                    <ArtistEditForm artist={artist} onCancel={onClose} onSaved={onClose} />
                </DialogContent>
            )}
        </Dialog>
    );
}
