import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

const PAYMENT_METHODS = ['Bank transfer', 'GCash', 'Maya', 'PayPal', 'Cash', 'Other'];

export default function RoyaltyPayoutPaymentDialog({
    payoutId,
    onClose,
}: {
    payoutId: number | null;
    onClose: () => void;
}) {
    const form = useForm({
        payment_method: '',
    });

    if (payoutId === null) {
        return null;
    }

    const close = () => {
        form.reset();
        form.clearErrors();
        onClose();
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/royalty-payouts/${payoutId}/mark-paid`, {
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <section
                aria-labelledby="record-payment-title"
                aria-modal="true"
                className="w-full max-w-lg space-y-5 rounded-2xl border border-white/10 bg-[#151518] p-6 text-white shadow-xl"
                role="dialog"
            >
                <div>
                    <h2 className="text-xl font-bold" id="record-payment-title">
                        Record payout payment
                    </h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Confirm the transfer was completed outside this app, then enter its
                        payment details.
                    </p>
                </div>

                <form className="space-y-4" onSubmit={submit}>
                    <label className="block space-y-2 text-sm">
                        <span>Payment method</span>
                        <select
                            className="w-full rounded-lg border border-white/10 bg-[#202024] px-3 py-2 text-white"
                            onChange={(event) =>
                                form.setData('payment_method', event.target.value)
                            }
                            required
                            value={form.data.payment_method}
                        >
                            <option disabled value="">
                                Select a payment method
                            </option>
                            {PAYMENT_METHODS.map((method) => (
                                <option key={method} value={method}>
                                    {method}
                                </option>
                            ))}
                        </select>
                        {form.errors.payment_method && (
                            <span className="block text-red-400">
                                {form.errors.payment_method}
                            </span>
                        )}
                    </label>

                    <div className="space-y-2 text-sm">
                        <span>Transaction reference</span>
                        <p className="text-gray-400">
                            Generated automatically when you confirm payment.
                        </p>
                    </div>

                    {form.errors.payout_status && (
                        <p className="text-sm text-red-400">{form.errors.payout_status}</p>
                    )}

                    <div className="flex justify-end gap-3">
                        <button
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5 disabled:opacity-50"
                            disabled={form.processing}
                            onClick={close}
                            type="button"
                        >
                            Cancel
                        </button>
                        <button
                            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-black hover:bg-orange-400 disabled:opacity-50"
                            disabled={form.processing}
                            type="submit"
                        >
                            {form.processing ? 'Saving...' : 'Confirm payment'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
