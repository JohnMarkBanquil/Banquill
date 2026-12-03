import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEvent } from 'react';

export type ArtistEditData = {
    id: number;
    artist_code: string;
    artist_name: string;
    bank_account: string;
};

type Props = {
    artist: ArtistEditData;
    cancelHref?: string;
    onCancel?: () => void;
    onSaved?: () => void;
};

export default function ArtistEditForm({ artist, cancelHref, onCancel, onSaved }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        artist_name: artist.artist_name,
        bank_account: artist.bank_account,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/artists/${artist.id}`, {
            preserveScroll: true,
            onSuccess: () => onSaved?.(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-6 rounded-2xl border border-white/10 bg-[#151518] p-6">
            <div>
                <label className="mb-2 block text-sm" htmlFor="artist-code">
                    Artist Code
                </label>
                <input
                    id="artist-code"
                    value={artist.artist_code}
                    disabled
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-orange-400"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm" htmlFor="artist-name">
                    Artist Name
                </label>
                <input
                    id="artist-name"
                    value={data.artist_name}
                    onChange={(event) => setData('artist_name', event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-white outline-none focus:border-orange-500"
                />
                {errors.artist_name && <p className="mt-2 text-sm text-red-400">{errors.artist_name}</p>}
            </div>

            <div>
                <label className="mb-2 block text-sm" htmlFor="artist-bank-account">
                    Bank Account
                </label>
                <input
                    id="artist-bank-account"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{11}"
                    maxLength={11}
                    value={data.bank_account}
                    onChange={(event) => setData('bank_account', event.target.value.replace(/[^0-9]/g, '').slice(0, 11))}
                    className="w-full rounded-xl border border-white/10 bg-[#202024] px-4 py-3 text-white outline-none focus:border-orange-500"
                />
                {errors.bank_account && <p className="mt-2 text-sm text-red-400">{errors.bank_account}</p>}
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
