<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->text('work_address')->nullable()->after('work_title');
            $table->unsignedSmallInteger('district_id')->nullable()->after('work_address');
            $table->unsignedMediumInteger('taluka_id')->nullable()->after('district_id');

            $table->foreign('district_id')->references('id')->on('districts')->nullOnDelete();
            $table->foreign('taluka_id')->references('id')->on('talukas')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropForeign(['district_id']);
            $table->dropForeign(['taluka_id']);
            $table->dropColumn(['work_address', 'district_id', 'taluka_id']);
        });
    }
};
