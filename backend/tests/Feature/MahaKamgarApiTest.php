<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Category;
use App\Models\District;
use App\Models\Taluka;
use App\Models\HiringRequest;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MahaKamgarApiTest extends TestCase
{
    public function test_districts_endpoint_returns_36_districts(): void
    {
        $response = $this->getJson('/api/v1/geography/districts');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'count' => 36,
            ]);
    }

    public function test_categories_endpoint_returns_categories(): void
    {
        $response = $this->getJson('/api/v1/categories');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'marathi_name', 'slug', 'icon']
                ]
            ]);
    }

    public function test_worker_search_endpoint_returns_workers(): void
    {
        $response = $this->getJson('/api/v1/workers/search');

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_otp_flow_and_login(): void
    {
        $sendOtpResponse = $this->postJson('/api/v1/auth/send-otp', [
            'mobile' => '9822000001',
            'purpose' => 'login',
        ]);

        $sendOtpResponse->assertStatus(200)
            ->assertJson(['success' => true]);

        $verifyResponse = $this->postJson('/api/v1/auth/verify-otp', [
            'mobile' => '9822000001',
            'otp' => '123456',
        ]);

        $verifyResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
                'is_registered' => true,
            ])
            ->assertJsonStructure([
                'data' => ['token', 'user']
            ]);
    }

    public function test_admin_dashboard_metrics(): void
    {
        $admin = User::where('role', 'superadmin')->first();
        $this->assertNotNull($admin);

        $response = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/dashboard');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure([
                'data' => [
                    'metrics' => [
                        'total_users',
                        'total_workers',
                        'verified_workers',
                        'active_bookings',
                    ]
                ]
            ]);
    }

    public function test_booking_state_machine_and_review(): void
    {
        $customer = User::where('role', 'customer')->first();
        $worker = User::where('role', 'worker')->first();

        $this->assertNotNull($customer);
        $this->assertNotNull($worker);

        $hireResponse = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/v1/bookings/direct-hire', [
                'worker_id' => $worker->id,
                'work_title' => 'Electrical Repair Test Job',
                'start_date' => Carbon::now()->addDay()->toDateString(),
                'duration_days' => 2,
                'daily_wage' => 800,
                'work_address' => 'Test Address, Pune',
            ]);

        $hireResponse->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'work_address' => 'Test Address, Pune',
                ],
            ]);

        $bookingId = $hireResponse->json('data.id');
        $this->assertNotNull($bookingId);

        $this->actingAs($worker, 'sanctum')
            ->postJson("/api/v1/bookings/{$bookingId}/respond", ['action' => 'accept'])
            ->assertStatus(200)
            ->assertJson(['success' => true, 'data' => ['status' => 'accepted']]);

        $this->actingAs($worker, 'sanctum')
            ->postJson("/api/v1/bookings/{$bookingId}/status", [
                'status' => 'in_progress',
                'comment' => 'काम सुरू झाले',
            ])
            ->assertStatus(200)
            ->assertJson(['success' => true, 'data' => ['status' => 'in_progress']]);

        $this->actingAs($customer, 'sanctum')
            ->postJson("/api/v1/bookings/{$bookingId}/status", [
                'status' => 'completed',
                'comment' => 'काम पूर्ण झाले',
            ])
            ->assertStatus(200)
            ->assertJson(['success' => true, 'data' => ['status' => 'completed']]);

        $this->actingAs($customer, 'sanctum')
            ->postJson("/api/v1/bookings/{$bookingId}/review", [
                'rating' => 5,
                'review_text' => 'उत्कृष्ट काम!',
            ])
            ->assertStatus(201)
            ->assertJson(['success' => true]);
    }

    public function test_contractor_hiring_application_acceptance_and_admin_category_crud(): void
    {
        $contractor = User::where('role', 'contractor')->first();
        $worker = User::where('role', 'worker')->skip(2)->first() ?? User::where('role', 'worker')->first();
        $admin = User::where('role', 'superadmin')->first();
        $category = Category::first();
        $district = District::first();
        $taluka = Taluka::where('district_id', $district->id)->first();

        // 1. Contractor posts hiring request
        $postRes = $this->actingAs($contractor, 'sanctum')
            ->postJson('/api/v1/hiring-requests', [
                'title' => 'Group Mason Test Requirement',
                'description' => 'Test group requirement',
                'category_id' => $category->id,
                'district_id' => $district->id,
                'taluka_id' => $taluka->id,
                'work_address' => 'Test Site',
                'start_date' => Carbon::now()->addDays(2)->toDateString(),
                'duration_days' => 5,
                'offered_wage' => 900,
                'workers_needed' => 2,
            ]);
        $postRes->assertStatus(201);
        $hiringId = $postRes->json('data.id');

        // 2. Worker applies
        $applyRes = $this->actingAs($worker, 'sanctum')
            ->postJson("/api/v1/hiring-requests/{$hiringId}/apply", [
                'proposed_wage' => 900,
                'notes' => 'Available immediately',
            ]);
        $applyRes->assertStatus(201);
        $appId = $applyRes->json('data.id');

        // 3. Contractor accepts application -> creates booking
        $respondRes = $this->actingAs($contractor, 'sanctum')
            ->postJson("/api/v1/hiring-requests/{$hiringId}/applications/{$appId}/respond", [
                'action' => 'accept',
            ]);
        $respondRes->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'application' => ['status' => 'accepted'],
                    'hiring_request' => ['workers_confirmed' => 1],
                ],
            ]);

        // 4. Admin creates, updates, and deletes a test category & skill
        $slug = 'test-cat-' . uniqid();
        $catCreate = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/categories', [
                'name' => 'Test Category',
                'marathi_name' => 'चाचणी प्रवर्ग',
                'slug' => $slug,
            ]);
        $catCreate->assertStatus(201);
        $catId = $catCreate->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/categories/{$catId}", [
                'name' => 'Updated Test Category',
            ])
            ->assertStatus(200)
            ->assertJson(['data' => ['name' => 'Updated Test Category']]);

        $skillRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/skills', [
                'category_id' => $catId,
                'name' => 'Test Skill',
                'marathi_name' => 'चाचणी कौशल्य',
            ]);
        $skillRes->assertStatus(201);
        $skillId = $skillRes->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/skills/{$skillId}")
            ->assertStatus(200);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/categories/{$catId}")
            ->assertStatus(200);
    }

    public function test_private_kyc_document_upload_and_admin_streaming(): void
    {
        Storage::fake('local');
        $worker = User::where('role', 'worker')->first();
        $admin = User::where('role', 'superadmin')->first();

        $file = UploadedFile::fake()->create('aadhaar_test.pdf', 100, 'application/pdf');

        $uploadRes = $this->actingAs($worker, 'sanctum')
            ->postJson('/api/v1/worker/documents', [
                'document_type' => 'aadhaar',
                'document_number' => 'XXXX-XXXX-9999',
                'document_file' => $file,
            ]);

        $uploadRes->assertStatus(201);
        $docId = $uploadRes->json('data.id');
        $profileId = $uploadRes->json('data.worker_profile_id');

        // Stream document as Admin
        $streamRes = $this->actingAs($admin, 'sanctum')
            ->get("/api/v1/admin/workers/{$profileId}/documents/{$docId}");
        $streamRes->assertStatus(200);

        // Non-admin worker cannot stream document
        $this->actingAs($worker, 'sanctum')
            ->getJson("/api/v1/admin/workers/{$profileId}/documents/{$docId}")
            ->assertStatus(403);
    }
}
