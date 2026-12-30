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
        Schema::create('hiring_requests', function (Blueprint $table) {
            $table->id();
            $table->enum('request_type', ['individual', 'group'])->default('individual');
            $table->foreignId('customer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('target_worker_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedSmallInteger('category_id');
            $table->string('title', 200);
            $table->text('description');
            $table->unsignedSmallInteger('district_id');
            $table->unsignedMediumInteger('taluka_id');
            $table->text('work_address');
            $table->string('pin_code', 10)->nullable();
            $table->date('start_date');
            $table->unsignedSmallInteger('duration_days')->default(1);
            $table->decimal('offered_wage', 10, 2);
            $table->enum('wage_type', ['daily', 'hourly', 'fixed_contract'])->default('daily');
            $table->unsignedSmallInteger('workers_needed')->default(1);
            $table->unsignedSmallInteger('workers_confirmed')->default(0);
            $table->enum('status', ['open', 'filled', 'cancelled', 'expired'])->default('open');
            $table->date('application_deadline')->nullable();
            $table->timestamps();

            $table->foreign('category_id')->references('id')->on('categories');
            $table->foreign('district_id')->references('id')->on('districts');
            $table->foreign('taluka_id')->references('id')->on('talukas');

            $table->index(['district_id', 'category_id', 'status'], 'idx_hiring_search');
        });

        Schema::create('booking_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hiring_request_id')->constrained('hiring_requests')->cascadeOnDelete();
            $table->foreignId('worker_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('proposed_wage', 10, 2)->nullable();
            $table->text('notes')->nullable();
            $table->enum('status', ['applied', 'shortlisted', 'accepted', 'rejected', 'withdrawn'])->default('applied');
            $table->timestamps();

            $table->unique(['hiring_request_id', 'worker_id'], 'uk_application');
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_number', 30)->unique();
            $table->foreignId('hiring_request_id')->nullable()->constrained('hiring_requests')->nullOnDelete();
            $table->foreignId('customer_id')->constrained('users');
            $table->foreignId('worker_id')->constrained('users');
            $table->string('work_title', 200);
            $table->date('start_date');
            $table->unsignedSmallInteger('duration_days')->default(1);
            $table->decimal('daily_wage', 10, 2);
            $table->decimal('total_estimated_amount', 10, 2);
            $table->enum('status', ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled', 'disputed'])->default('pending');
            $table->text('cancel_reason')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['customer_id', 'worker_id', 'status'], 'idx_bookings_user');
        });

        Schema::create('booking_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('from_status', 50)->nullable();
            $table->string('to_status', 50);
            $table->foreignId('changed_by')->constrained('users');
            $table->text('comment')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_status_history');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('booking_applications');
        Schema::dropIfExists('hiring_requests');
    }
};
