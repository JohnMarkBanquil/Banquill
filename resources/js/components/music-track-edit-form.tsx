import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEvent } from 'react';

export type MusicTrackEditData = {
    id: number;
    track_title: string;
    track_isrc: string;
    artist_id: number;
};

export type MusicTrackEditArtist = {
    id: number;
    artist_name: string;
    artist_code: string;
};

type Props = {
    track: MusicTrackEditData;
    artists: MusicTrackEditArtist[];
    cancelHref?: string;
    onCancel?: () => void;
    onSaved?: () => void;
};

export default function MusicTrackEditForm({ track, artists, cancelHref, onCancel, onSaved }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        track_title: track.track_title,
        track_isrc: track.track_isrc,
        artist_id: String(track.artist_id),
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/music-tracks/${track.id}`, {
            preserveScroll: true,
            onSuccess: () => onSaved?.(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-6 rounded-2xl border border-white/10 bg-[#151518] p-6">
            <div>
                <label className="mb-2 block text-sm" htmlFor="track-title">
                    Track Title
                </label>
                <input
                    id="track-title"
                    value={data.track_title}
                    onChange={(event) => setData('track_title', event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-white outline-none focus:border-orange-500"
                />
                {errors.track_title && <p className="mt-2 text-sm text-red-400">{errors.track_title}</p>}
            </div>

            <div>
                <label className="mb-2 block text-sm" htmlFor="track-isrc">
                    ISRC Code
                </label>
                <input
                    id="track-isrc"
                    value={data.track_isrc}
                    onChange={(event) => setData('track_isrc', event.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-white uppercase outline-none focus:border-orange-500"
                />
                {errors.track_isrc && <p className="mt-2 text-sm text-red-400">{errors.track_isrc}</p>}
            </div>

            <div>
                <label className="mb-2 block text-sm" htmlFor="track-artist">
                    Select Artist
                </label>
                <select
                    id="track-artist"
                    value={data.artist_id}
                    onChange={(event) => setData('artist_id', event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-white outline-none focus:border-orange-500"
                >
                    {artists.map((artist) => (
                        <option key={artist.id} value={artist.id}>
                            {artist.artist_name} ({artist.artist_code})
                        </option>
                    ))}
                </select>
                {errors.artist_id && <p className="mt-2 text-sm text-red-400">{errors.artist_id}</p>}
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                        className="rounded-xl border border-white/10 px-5 py-3 text-sm disabled:opacity-50"
                    >
                        Cancel
                    </button>
                )}
                {cancelHref && (
                    <Link href={cancelHref} className="rounded-xl border border-white/10 px-5 py-3 text-sm">
                        Cancel
                    </Link>
                )}
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-black hover:bg-orange-400 disabled:opacity-50"
                >
                    <Save size={17} />
                    {processing ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </form>
    );
}
