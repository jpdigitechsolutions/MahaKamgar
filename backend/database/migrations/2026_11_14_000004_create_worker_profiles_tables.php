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
        Schema::create('worker_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->unsignedSmallInteger('category_id');
            $table->unsignedSmallInteger('subcategory_id')->nullable();
            $table->unsignedTinyInteger('experience_years')->default(0);
            $table->text('about_me')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->date('dob')->nullable();
            $table->decimal('daily_wage', 10, 2)->default(0.00);
            $table->decimal('hourly_wage', 10, 2)->nullable();
            $table->decimal('monthly_wage', 10, 2)->nullable();
            $table->decimal('contract_wage', 10, 2)->nullable();
            $table->decimal('min_wage', 10, 2)->nullable();
            $table->decimal('max_wage', 10, 2)->nullable();
            $table->boolean('is_wage_negotiable')->default(true);
            $table->unsignedSmallInteger('working_radius_km')->default(25);
            $table->unsignedSmallInteger('state_id');
            $table->unsignedSmallInteger('district_id');
            $table->unsignedMediumInteger('taluka_id');
            $table->string('village_city', 150);
            $table->string('pin_code', 10);
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->enum('availability_status', ['available_now', 'available_from_date', 'currently_working', 'temporarily_unavailable'])->default('available_now');
            $table->date('available_from')->nullable();
            $table->enum('verification_status', ['unverified', 'pending', 'verified', 'rejected'])->default('unverified');
            $table->text('rejection_reason')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('average_rating', 3, 2)->default(0.00);
            $table->unsignedInteger('total_reviews')->default(0);
            $table->unsignedTinyInteger('profile_completion_percentage')->default(40);
            $table->timestamps();

            $table->foreign('category_id')->references('id')->on('categories');
            $table->foreign('subcategory_id')->references('id')->on('subcategories')->nullOnDelete();
            $table->foreign('state_id')->references('id')->on('states');
            $table->foreign('district_id')->references('id')->on('districts');
            $table->foreign('taluka_id')->references('id')->on('talukas');

            $table->index(['district_id', 'taluka_id', 'category_id', 'availability_status', 'verification_status'], 'idx_worker_search');
            $table->index('daily_wage', 'idx_worker_wages');
        });

        Schema::create('worker_skills', function (Blueprint $table) {
            $table->foreignId('worker_profile_id')->constrained('worker_profiles')->cascadeOnDelete();
            $table->unsignedMediumInteger('skill_id');
            $table->primary(['worker_profile_id', 'skill_id']);

            $table->foreign('skill_id')->references('id')->on('skills')->cascadeOnDelete();
        });

        Schema::create('worker_portfolio', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_profile_id')->constrained('worker_profiles')->cascadeOnDelete();
            $table->string('title', 150)->nullable();
            $table->string('image_path', 255);
            $table->unsignedTinyInteger('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('worker_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_profile_id')->constrained('worker_profiles')->cascadeOnDelete();
            $table->enum('document_type', ['aadhaar', 'voter_id', 'driving_license', 'pan', 'trade_certificate']);
            $table->string('document_number', 100)->nullable();
            $table->string('file_path', 255);
            $table->enum('verification_status', ['pending', 'verified', 'rejected'])->default('pending');
            $table->text('rejection_notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('worker_documents');
        Schema::dropIfExists('worker_portfolio');
        Schema::dropIfExists('worker_skills');
        Schema::dropIfExists('worker_profiles');
    }
};
