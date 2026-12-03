import MusicTrackEditForm, { type MusicTrackEditArtist, type MusicTrackEditData } from '@/components/music-track-edit-form';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Props = {
    track: MusicTrackEditData | null;
    artists: MusicTrackEditArtist[];
    onClose: () => void;
};

export default function MusicTrackEditDialog({ track, artists, onClose }: Props) {
    return (
        <Dialog
            open={track !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {track && (
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-white/10 bg-[#09090b] p-6 text-white sm:max-w-2xl">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-2xl">Edit Music Track</DialogTitle>
                        <DialogDescription className="text-gray-400">Update the song information.</DialogDescription>
                    </DialogHeader>
                    <MusicTrackEditForm track={track} artists={artists} onCancel={onClose} onSaved={onClose} />
                </DialogContent>
            )}
        </Dialog>
    );
}
