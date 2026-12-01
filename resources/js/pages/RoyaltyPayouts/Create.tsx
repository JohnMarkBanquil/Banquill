
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Calculator, Wallet } from 'lucide-react';

type Track = {
    id: number;
    track_title: string;
    track_isrc: string;
    artist: {
        artist_name: string;
    };
};

type Props = {
    tracks: Track[];
};

const MAX_TOTAL_STREAMS = Number.MAX_SAFE_INTEGER;
const MAX_RATE_PER_STREAM = 999999.999999;
const MAX_PAYOUT_AMOUNT = 999999999999.99;
const MAX_STREAM_DIGITS = 16;
const MAX_RATE_WHOLE_DIGITS = 6;
const MAX_RATE_DECIMAL_DIGITS = 6;
const MAX_COMMISSION_WHOLE_DIGITS = 12;
const MAX_COMMISSION_DECIMAL_DIGITS = 2;

export default function Create({ tracks }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        track_id: '',
        total_streams: '',
        rate_per_stream: '',
        platform_commission: '',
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
        rate >= 0 &&
        rate <= MAX_RATE_PER_STREAM &&
        data.rate_per_stream !== '' &&
        commission >= 0 &&
        commission <= MAX_PAYOUT_AMOUNT &&
        data.platform_commission !== '' &&
        commission <= gross &&
        gross <= MAX_PAYOUT_AMOUNT;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        post('/royalty-payouts');
    };

    const money = (value: number) =>
        `₱${value.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    return (
        <AppLayout>
            <Head title="Add Royalty Payout" />

            <div className="min-h-screen space-y-6 bg-[#09090b] p-6 text-white">
                <div className="flex items-center gap-3">
                    <Link
                        href="/royalty-payouts"
                        className="rounded-lg border border-zinc-700 p-2 hover:bg-zinc-800"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-3xl font-bold">Add Royalty Payout</h1>
                        <p className="text-gray-400">
                            Calculate and record artist earnings.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="grid min-w-0 gap-6 lg:grid-cols-3">
                    <div className="min-w-0 space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6 lg:col-span-2">
                        <h2 className="text-lg font-semibold">Payout Information</h2>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Select Music Track
                            </label>

                            <select
                                value={data.track_id}
                                onChange={(e) => setData('track_id', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                            >
                                <option value="">Choose a music track</option>

                                {tracks.map((track) => (
                                    <option key={track.id} value={track.id}>
                                        {track.track_title} - {track.artist?.artist_name}
                                    </option>
                                ))}
                            </select>

                            {errors.track_id && (
                                <p className="mt-1 text-sm text-red-400">{errors.track_id}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Total Streams
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={MAX_STREAM_DIGITS}
                                value={data.total_streams}
                                onChange={(e) =>
                                    updateNumericField(
                                        'total_streams',
                                        e.target.value,
                                        MAX_STREAM_DIGITS,
                                        0,
                                        MAX_TOTAL_STREAMS,
                                    )
                                }
                                placeholder="Enter total streams"
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                            />

                            {errors.total_streams && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.total_streams}
                                </p>
                            )}

                            <p className="mt-1 text-xs text-gray-500">
                                Minimum: 10,000 streams. Maximum: 16 digits.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Rate Per Stream (₱)
                            </label>

                            <input
                                type="text"
                                inputMode="decimal"
                                maxLength={MAX_RATE_WHOLE_DIGITS + MAX_RATE_DECIMAL_DIGITS + 1}
                                value={data.rate_per_stream}
                                onChange={(e) =>
                                    updateNumericField(
                                        'rate_per_stream',
                                        e.target.value,
                                        MAX_RATE_WHOLE_DIGITS,
                                        MAX_RATE_DECIMAL_DIGITS,
                                        MAX_RATE_PER_STREAM,
                                    )
                                }
                                placeholder="Example: 0.005"
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                            />

                            {errors.rate_per_stream && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.rate_per_stream}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                Maximum: 6 digits before and after the decimal.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Platform Commission (₱)
                            </label>

                            <input
                                type="text"
                                inputMode="decimal"
                                maxLength={MAX_COMMISSION_WHOLE_DIGITS + MAX_COMMISSION_DECIMAL_DIGITS + 1}
                                value={data.platform_commission}
                                onChange={(e) =>
                                    updateNumericField(
                                        'platform_commission',
                                        e.target.value,
                                        MAX_COMMISSION_WHOLE_DIGITS,
                                        MAX_COMMISSION_DECIMAL_DIGITS,
                                        MAX_PAYOUT_AMOUNT,
                                    )
                                }
                                placeholder="Enter commission amount"
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
                            />

                            {errors.platform_commission && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.platform_commission}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                Maximum: 12 digits before and 2 after the decimal.
                            </p>
                        </div>

                        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
                            <p className="text-sm text-gray-400">Payout Status</p>
                            <p className="mt-1 font-medium text-yellow-400">
                                Pending (set automatically)
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={!canSubmit || processing}
                            className="w-full rounded-lg bg-orange-500 p-3 font-semibold text-black hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {processing ? 'Saving...' : 'Save Royalty Payout'}
                        </button>
                    </div>

                    <div className="h-fit min-w-0 space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                        <div className="flex items-center gap-2">
                            <Calculator className="text-orange-500" />
                            <h2 className="font-semibold">Earnings Calculator</h2>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-400">Total Streams</p>
                                <p className="break-all text-xl font-semibold">
                                    {streams.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400">Gross Earnings</p>
                                <p className="break-all text-xl font-semibold">
                                    {grossExceedsLimit ? 'Exceeds payout limit' : money(gross)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400">Platform Commission</p>
                                <p className="break-all text-xl font-semibold text-red-400">
                                    -{money(commission)}
                                </p>
                            </div>

                            <div className="border-t border-zinc-700 pt-4">
                                <p className="text-sm text-gray-400">Net Payout</p>
                                <p className="break-all text-3xl font-bold text-green-400">
                                    {grossExceedsLimit ? 'Exceeds payout limit' : money(net)}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-lg bg-zinc-800 p-3 text-sm text-gray-300">
                            <Wallet className="mb-2 text-orange-500" size={20} />
                            Gross = Streams × Rate
                            <br />
                            Net = Gross − Commission
                        </div>

                        {streams > 0 && streams < 10000 && (
                            <p className="text-sm text-red-400">
                                Payout blocked: at least 10,000 streams are required.
                            </p>
                        )}

                        {commission > gross && (
                            <p className="text-sm text-red-400">
                                Commission cannot exceed gross earnings.
                            </p>
                        )}

                        {(streams > MAX_TOTAL_STREAMS ||
                            !Number.isSafeInteger(streams)) && (
                            <p className="text-sm text-red-400">
                                Total streams exceed the maximum supported value.
                            </p>
                        )}

                        {grossExceedsLimit && (
                            <p className="text-sm text-red-400">
                                Calculated gross earnings exceed the maximum supported payout.
                            </p>
                        )}

                        {(rate > MAX_RATE_PER_STREAM ||
                            commission > MAX_PAYOUT_AMOUNT) && (
                            <p className="text-sm text-red-400">
                                Entered amounts exceed the maximum supported value.
                            </p>
                        )}
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
