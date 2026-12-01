<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('royalty_payouts', 'payment_method')) {
            Schema::table('royalty_payouts', function (Blueprint $table): void {
                $table->string('payment_method')->nullable();
            });
        }

        if (! Schema::hasColumn('royalty_payouts', 'payment_reference')) {
            Schema::table('royalty_payouts', function (Blueprint $table): void {
                $table->string('payment_reference')->nullable();
            });
        }

        if (! Schema::hasColumn('royalty_payouts', 'paid_at')) {
            Schema::table('royalty_payouts', function (Blueprint $table): void {
                $table->timestamp('paid_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        foreach (['payment_method', 'payment_reference', 'paid_at'] as $column) {
            if (Schema::hasColumn('royalty_payouts', $column)) {
                Schema::table('royalty_payouts', function (Blueprint $table) use ($column): void {
                    $table->dropColumn($column);
                });
            }
        }
    }
};
