<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WorkerProfile;
use App\Models\WorkerPortfolio;
use App\Models\WorkerDocument;
use App\Models\Booking;
use App\Models\BookingApplication;
use App\Models\Review;
use App\Models\District;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class WorkerManagementController extends Controller
{
    /**
     * Get or create worker profile for current worker user
     */
    protected function getWorkerProfile(Request $request): WorkerProfile
    {
        $user = $request->user();
        if ($user->role !== 'worker') {
            abort(403, 'फक्त कामगार वापरकर्तेच ही क्रिया करू शकतात.');
        }

        $profile = $user->workerProfile;
        if (!$profile) {
            $profile = WorkerProfile::create([
                'user_id' => $user->id,
                'category_id' => 1,
                'state_id' => 1,
                'district_id' => 1,
                'taluka_id' => 1,
                'village_city' => 'Maharashtra',
                'pin_code' => '400001',
                'daily_wage' => 700.00,
                'availability_status' => 'available_now',
                'verification_status' => 'unverified',
            ]);
        }

        return $profile;
    }

    /**
     * Recalculate worker profile completion percentage
     */
    protected function refreshProfileCompletion(WorkerProfile $profile): void
    {
        $profile->load(['skills', 'portfolios', 'documents']);
        $score = 40;
        if (!empty($profile->about_me)) $score += 15;
        if ($profile->skills->count() > 0) $score += 15;
        if ($profile->portfolios->count() > 0) $score += 15;
        if ($profile->documents->count() > 0) $score += 15;
        $profile->update(['profile_completion_percentage' => min(100, $score)]);
    }

    /**
     * Worker Dashboard Summary
     */
    public function dashboard(Request $request)
    {
        $profile = $this->getWorkerProfile($request);
        $user = $request->user();

        $activeBookingsCount = Booking::where('worker_id', $user->id)
            ->whereIn('status', ['accepted', 'in_progress'])
            ->count();

        $pendingRequestsCount = Booking::where('worker_id', $user->id)
            ->where('status', 'pending')
            ->count();

        $completedBookingsCount = Booking::where('worker_id', $user->id)
            ->where('status', 'completed')
            ->count();

        $totalEarnings = Booking::where('worker_id', $user->id)
            ->where('status', 'completed')
            ->sum('total_estimated_amount');

        $recentBookings = Booking::with([
            'customer:id,name,mobile',
            'district',
            'taluka',
            'statusHistory.user:id,name',
        ])
            ->where('worker_id', $user->id)
            ->latest()
            ->take(20)
            ->get();

        $recentReviews = Review::with('customer:id,name')
            ->where('worker_id', $user->id)
            ->latest()
            ->take(10)
            ->get();

        $applications = BookingApplication::with(['hiringRequest.category', 'hiringRequest.district', 'hiringRequest.customer:id,name,business_name'])
            ->where('worker_id', $user->id)
            ->latest()
            ->take(15)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'profile' => $profile->load(['category', 'district', 'taluka', 'skills', 'portfolios', 'documents']),
                'metrics' => [
                    'active_jobs' => $activeBookingsCount,
                    'pending_requests' => $pendingRequestsCount,
                    'completed_jobs' => $completedBookingsCount,
                    'total_earnings' => (float) $totalEarnings,
                    'average_rating' => (float) $profile->average_rating,
                    'total_reviews' => (int) $profile->total_reviews,
                ],
                'recent_bookings' => $recentBookings,
                'recent_reviews' => $recentReviews,
                'applications' => $applications,
            ],
        ]);
    }

    /**
     * Update Worker Profile
     */
    public function updateProfile(Request $request)
    {
        $profile = $this->getWorkerProfile($request);

        $validator = Validator::make($request->all(), [
            'daily_wage' => ['nullable', 'numeric', 'min:0'],
            'hourly_wage' => ['nullable', 'numeric', 'min:0'],
            'monthly_wage' => ['nullable', 'numeric', 'min:0'],
            'is_wage_negotiable' => ['nullable', 'boolean'],
            'working_radius_km' => ['nullable', 'integer', 'min:1', 'max:200'],
            'about_me' => ['nullable', 'string', 'max:2000'],
            'availability_status' => ['nullable', 'in:available_now,available_from_date,currently_working,temporarily_unavailable'],
            'available_from' => ['nullable', 'date'],
            'village_city' => ['nullable', 'string', 'max:150'],
            'pin_code' => ['nullable', 'string', 'max:10'],
            'district_id' => ['nullable', 'exists:districts,id'],
            'taluka_id' => ['nullable', 'exists:talukas,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:50'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'माहिती अद्यतन त्रुटी.',
                'errors' => $validator->errors(),
            ], 422);
        }

        if ($request->filled('district_id')) {
            $district = District::find($request->district_id);
            if ($district) {
                $profile->state_id = $district->state_id;
            }
        }

        $profile->fill($request->only([
            'daily_wage',
            'hourly_wage',
            'monthly_wage',
            'is_wage_negotiable',
            'working_radius_km',
            'about_me',
            'availability_status',
            'available_from',
            'village_city',
            'pin_code',
            'district_id',
            'taluka_id',
            'category_id',
            'experience_years',
        ]));

        $profile->save();
        $this->refreshProfileCompletion($profile);

        return response()->json([
            'success' => true,
            'message' => 'प्रोफाईल यशस्वीरित्या अद्यतनित झाली.',
            'data' => $profile->fresh(['category', 'district', 'taluka', 'skills', 'portfolios', 'documents']),
        ]);
    }

    /**
     * Update Skills
     */
    public function updateSkills(Request $request)
    {
        $profile = $this->getWorkerProfile($request);

        $request->validate([
            'skills' => ['required', 'array'],
            'skills.*' => ['exists:skills,id'],
        ]);

        $profile->skills()->sync($request->skills);
        $this->refreshProfileCompletion($profile);

        return response()->json([
            'success' => true,
            'message' => 'कौशल्ये अद्यतनित केली.',
            'data' => $profile->skills,
        ]);
    }

    /**
     * Upload Portfolio Photo
     */
    public function uploadPortfolio(Request $request)
    {
        $profile = $this->getWorkerProfile($request);

        $request->validate([
            'image' => ['required', 'image', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
            'title' => ['nullable', 'string', 'max:150'],
        ]);

        $path = $request->file('image')->store('portfolio/' . $profile->id, 'public');

        $portfolio = WorkerPortfolio::create([
            'worker_profile_id' => $profile->id,
            'title' => $request->title ?: 'कामगार काम फोटो',
            'image_path' => $path,
            'display_order' => WorkerPortfolio::where('worker_profile_id', $profile->id)->count() + 1,
        ]);

        $this->refreshProfileCompletion($profile);

        return response()->json([
            'success' => true,
            'message' => 'पोर्टफोलिओ फोटो यशस्वीरित्या जोडला.',
            'data' => $portfolio,
        ], 201);
    }

    /**
     * Delete Portfolio Photo
     */
    public function deletePortfolio(Request $request, $portfolioId)
    {
        $profile = $this->getWorkerProfile($request);

        $portfolio = WorkerPortfolio::where('worker_profile_id', $profile->id)
            ->findOrFail($portfolioId);

        if ($portfolio->image_path && Storage::disk('public')->exists($portfolio->image_path)) {
            Storage::disk('public')->delete($portfolio->image_path);
        }

        $portfolio->delete();
        $this->refreshProfileCompletion($profile);

        return response()->json([
            'success' => true,
            'message' => 'पोर्टफोलिओ फोटो काढून टाकला.',
        ]);
    }

    /**
     * Upload KYC Document (Stored strictly in private local storage)
     */
    public function uploadDocument(Request $request)
    {
        $profile = $this->getWorkerProfile($request);

        $request->validate([
            'document_type' => ['required', 'in:aadhaar,voter_id,driving_license,pan,trade_certificate'],
            'document_number' => ['nullable', 'string', 'max:100'],
            'document_file' => ['required', 'file', 'mimes:jpeg,jpg,png,pdf', 'max:5120'],
        ]);

        $path = $request->file('document_file')->store('private/worker_documents/' . $profile->id, 'local');

        $doc = WorkerDocument::create([
            'worker_profile_id' => $profile->id,
            'document_type' => $request->document_type,
            'document_number' => $request->document_number,
            'file_path' => $path,
            'verification_status' => 'pending',
        ]);

        if (in_array($profile->verification_status, ['unverified', 'rejected'])) {
            $profile->update([
                'verification_status' => 'pending',
                'rejection_reason' => null,
            ]);
        }

        $this->refreshProfileCompletion($profile);

        return response()->json([
            'success' => true,
            'message' => 'दस्तऐवज यशस्वीरित्या अपलोड झाले. पडताळणी प्रलंबित आहे.',
            'data' => $doc,
        ], 201);
    }
}
