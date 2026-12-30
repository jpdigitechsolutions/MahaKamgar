<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('states', function (Blueprint $table) {
            $table->unsignedSmallInteger('id', true);
            $table->string('name', 100)->unique();
            $table->string('code', 5)->unique();
            $table->boolean('is_active')->default(true);
        });

        Schema::create('districts', function (Blueprint $table) {
            $table->unsignedSmallInteger('id', true);
            $table->unsignedSmallInteger('state_id');
            $table->string('name', 100);
            $table->string('marathi_name', 150);
            $table->string('code', 10)->nullable();
            $table->boolean('is_active')->default(true);

            $table->foreign('state_id')->references('id')->on('states')->cascadeOnDelete();
            $table->unique(['state_id', 'name'], 'uk_district_state');
        });

        Schema::create('talukas', function (Blueprint $table) {
            $table->unsignedMediumInteger('id', true);
            $table->unsignedSmallInteger('district_id');
            $table->string('name', 100);
            $table->string('marathi_name', 150);
            $table->boolean('is_active')->default(true);

            $table->foreign('district_id')->references('id')->on('districts')->cascadeOnDelete();
            $table->index(['district_id', 'name'], 'idx_taluka_district');
        });

        Schema::create('pin_codes', function (Blueprint $table) {
            $table->unsignedInteger('id', true);
            $table->string('pin_code', 10);
            $table->unsignedSmallInteger('district_id');
            $table->unsignedMediumInteger('taluka_id');
            $table->string('post_office', 150)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();

            $table->foreign('district_id')->references('id')->on('districts');
            $table->foreign('taluka_id')->references('id')->on('talukas');
            $table->index('pin_code', 'idx_pincode');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pin_codes');
        Schema::dropIfExists('talukas');
        Schema::dropIfExists('districts');
        Schema::dropIfExists('states');
    }
};
