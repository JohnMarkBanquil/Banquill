import { useForm } from '@inertiajs/react';
import { Calculator } from 'lucide-react';
import type { FormEvent } from 'react';

export type RoyaltyPayoutEditTrack = {
    id: number;
    track_title: string;
    artist: {
        artist_name: string;
    };
};

export type RoyaltyPayoutEditData = {
    id: number;
    track_id: number;
    total_streams: number;
    rate_per_stream: string;
    platform_commission: string;
};

type Props = {
    payout: RoyaltyPayoutEditData;
    tracks: RoyaltyPayoutEditTrack[];
    onCancel?: () => void;
    onSaved?: () => void;
};

const MAX_TOTAL_STREAMS = Number.MAX_SAFE_INTEGER;
const MAX_RATE_PER_STREAM = 999999.999999;
const MAX_PAYOUT_AMOUNT = 999999999999.99;
const MAX_STREAM_DIGITS = 16;
const MAX_RATE_WHOLE_DIGITS = 6;
const MAX_RATE_DECIMAL_DIGITS = 6;
const MAX_COMMISSION_WHOLE_DIGITS = 12;
const MAX_COMMISSION_DECIMAL_DIGITS = 2;

export default function RoyaltyPayoutEditForm({ payout, tracks, onCancel, onSaved }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        track_id: String(payout.track_id),
        total_streams: String(payout.total_streams),
        rate_per_stream: String(payout.rate_per_stream),
        platform_commission: String(payout.platform_commission),
    });

    const updateNumericField = (
        field: 'total_streams' | 'rate_per_stream' | 'platform_commission',
        value: string,
        maxWholeDigits: number,
        maxDecimalDigits: number,
        maxValue: number,
    ) => {
        const pattern = maxDecimalDigits > 0 ? /^\d*\.?\d*$/ : /^\d*$/;
        if (!pattern.test(value)) return;

        const [whole, fraction = ''] = value.split('.');
        if (whole.length > maxWholeDigits || fraction.length > maxDecimalDigits) return;

        const parsed = Number(value);
        if (value !== '' && (!Number.isFinite(parsed) || parsed > maxValue)) return;

        setData(field, value);
    };

    const streams = Number(data.total_streams) || 0;
    const rate = Number(data.rate_per_stream) || 0;
    const commission = Number(data.platform_commission) || 0;

    const gross = Math.round(streams * rate * 100) / 100;
    const net = Math.round((gross - commission) * 100) / 100;
    const grossExceedsLimit = !Number.isFinite(gross) || gross > MAX_PAYOUT_AMOUNT;

    const canSubmit =
        Number(data.track_id) > 0 &&
        streams >= 10000 &&
        Number.isSafeInteger(streams) &&
        streams <= MAX_TOTAL_STREAMS &&
        data.rate_per_stream !== '' &&
        rate >= 0 &&
        rate <= MAX_RATE_PER_STREAM &&
        data.platform_commission !== '' &&
        commission >= 0 &&
        commission <= MAX_PAYOUT_AMOUNT &&
        commission <= gross &&
        gross <= MAX_PAYOUT_AMOUNT;

    const money = (value: number) =>
        `₱${value.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/royalty-payouts/${payout.id}`, {
            preserveScroll: true,
            onSuccess: () => onSaved?.(),
        });
    };

    return (
        <form onSubmit={submit} className="grid min-w-0 gap-6 lg:grid-cols-3">
            <div className="min-w-0 space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6 lg:col-span-2">
                <h2 className="text-lg font-semibold">Payout Information</h2>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">Music Track</label>
                    <select
                        value={data.track_id}
                        onChange={(event) => setData('track_id', event.target.value)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                    >
                        <option value="">Choose a track</option>
                        {tracks.map((track) => (
                            <option key={track.id} value={track.id}>
                                {track.track_title} - {track.artist?.artist_name}
                            </option>
                        ))}
                    </select>
                    {errors.track_id && <p className="mt-1 text-sm text-red-400">{errors.track_id}</p>}
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">Total Streams</label>
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={MAX_STREAM_DIGITS}
                        value={data.total_streams}
                        onChange={(event) => updateNumericField('total_streams', event.target.value, MAX_STREAM_DIGITS, 0, MAX_TOTAL_STREAMS)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                    />
                    {errors.total_streams && <p className="mt-1 text-sm text-red-400">{errors.total_streams}</p>}
                    <p className="mt-1 text-xs text-gray-500">Minimum: 10,000 streams. Maximum: 16 digits.</p>
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">Rate Per Stream (₱)</label>
                    <input
                        type="text"
                        inputMode="decimal"
                        maxLength={MAX_RATE_WHOLE_DIGITS + MAX_RATE_DECIMAL_DIGITS + 1}
                        value={data.rate_per_stream}
                        onChange={(event) =>
                            updateNumericField(
                                'rate_per_stream',
                                event.target.value,
                                MAX_RATE_WHOLE_DIGITS,
                                MAX_RATE_DECIMAL_DIGITS,
                                MAX_RATE_PER_STREAM,
                            )
                        }
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                    />
                    {errors.rate_per_stream && <p className="mt-1 text-sm text-red-400">{errors.rate_per_stream}</p>}
                    <p className="mt-1 text-xs text-gray-500">Maximum: 6 digits before and after the decimal.</p>
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">Platform Commission (₱)</label>
                    <input
                        type="text"
                        inputMode="decimal"
                        maxLength={MAX_COMMISSION_WHOLE_DIGITS + MAX_COMMISSION_DECIMAL_DIGITS + 1}
                        value={data.platform_commission}
                        onChange={(event) =>
                            updateNumericField(
                                'platform_commission',
                                event.target.value,
                                MAX_COMMISSION_WHOLE_DIGITS,
                                MAX_COMMISSION_DECIMAL_DIGITS,
                                MAX_PAYOUT_AMOUNT,
                            )
                        }
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                    />
                    {errors.platform_commission && <p className="mt-1 text-sm text-red-400">{errors.platform_commission}</p>}
                    <p className="mt-1 text-xs text-gray-500">Maximum: 12 digits before and 2 after the decimal.</p>
                </div>

                <div className={onCancel ? 'flex justify-end gap-3' : undefined}>
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={processing}
                            className="rounded-lg border border-zinc-700 px-4 py-3 font-semibold text-white hover:bg-zinc-800 disabled:opacity-40"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={!canSubmit || processing}
                        className={`${onCancel ? 'flex-1' : 'w-full'} rounded-lg bg-orange-500 p-3 font-semibold text-black hover:bg-orange-400 disabled:opacity-40`}
                    >
                        {processing ? 'Updating...' : 'Update Payout'}
                    </button>
                </div>
            </div>

            <div className="h-fit min-w-0 space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex items-center gap-2">
                    <Calculator className="text-orange-500" />
                    <h2 className="font-semibold">Earnings Calculator</h2>
                </div>

                <div>
                    <p className="text-sm text-gray-400">Gross Earnings</p>
                    <p className="text-xl font-semibold break-all">{grossExceedsLimit ? 'Exceeds payout limit' : money(gross)}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-400">Commission</p>
                    <p className="text-xl font-semibold break-all text-red-400">-{money(commission)}</p>
                </div>

                <div className="border-t border-zinc-700 pt-4">
                    <p className="text-sm text-gray-400">Net Payout</p>
                    <p className="text-3xl font-bold break-all text-green-400">{grossExceedsLimit ? 'Exceeds payout limit' : money(net)}</p>
                </div>

                {streams > 0 && streams < 10000 && <p className="text-sm text-red-400">At least 10,000 streams are required.</p>}

                {commission > gross && <p className="text-sm text-red-400">Commission cannot exceed gross earnings.</p>}

                {(streams > MAX_TOTAL_STREAMS || !Number.isSafeInteger(streams)) && (
                    <p className="text-sm text-red-400">Total streams exceed the maximum supported value.</p>
                )}

                {(rate > MAX_RATE_PER_STREAM || commission > MAX_PAYOUT_AMOUNT || gross > MAX_PAYOUT_AMOUNT) && (
                    <p className="text-sm text-red-400">Payout amounts exceed the maximum supported value.</p>
                )}
            </div>
        </form>
    );
}
