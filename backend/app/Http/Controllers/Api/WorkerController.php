<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WorkerProfile;
use App\Models\User;
use App\Models\Review;
use Illuminate\Http\Request;

class WorkerController extends Controller
{
    /**
     * Search and Filter Workers Marketplace
     */
    public function search(Request $request)
    {
        $query = WorkerProfile::query()
            ->with(['user', 'category', 'district', 'taluka', 'skills'])
            ->whereHas('user', function ($q) {
                $q->where('status', 'active');
            });

        // Category filter
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // District filter
        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }

        // Taluka filter
        if ($request->filled('taluka_id')) {
            $query->where('taluka_id', $request->taluka_id);
        }

        // Wage range filters
        if ($request->filled('wage_min')) {
            $query->where('daily_wage', '>=', (float) $request->wage_min);
        }
        if ($request->filled('wage_max')) {
            $query->where('daily_wage', '<=', (float) $request->wage_max);
        }

        // Availability filter
        if ($request->filled('availability')) {
            if ($request->availability === 'available') {
                $query->where('availability_status', 'available_now');
            } else {
                $query->where('availability_status', $request->availability);
            }
        }

        // Verification filter
        if ($request->boolean('verified_only')) {
            $query->where('verification_status', 'verified');
        }

        // Skill filter
        if ($request->filled('skill_id')) {
            $query->whereHas('skills', function ($q) use ($request) {
                $q->where('skills.id', $request->skill_id);
            });
        }

        // Keyword Search (Name, About Me, Village/City, Skill name)
        if ($request->filled('search')) {
            $searchTerm = '%' . $request->search . '%';
            $query->where(function ($q) use ($searchTerm) {
                $q->where('about_me', 'LIKE', $searchTerm)
                  ->orWhere('village_city', 'LIKE', $searchTerm)
                  ->orWhereHas('user', function ($uq) use ($searchTerm) {
                      $uq->where('name', 'LIKE', $searchTerm);
                  })
                  ->orWhereHas('skills', function ($sq) use ($searchTerm) {
                      $sq->where('name', 'LIKE', $searchTerm)
                         ->orWhere('marathi_name', 'LIKE', $searchTerm);
                  });
            });
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'rating');
        switch ($sortBy) {
            case 'experience':
                $query->orderBy('experience_years', 'desc');
                break;
            case 'wage_asc':
                $query->orderBy('daily_wage', 'asc');
                break;
            case 'wage_desc':
                $query->orderBy('daily_wage', 'desc');
                break;
            case 'newest':
                $query->orderBy('created_at', 'desc');
                break;
            case 'rating':
            default:
                $query->orderBy('average_rating', 'desc')
                      ->orderBy('total_reviews', 'desc');
                break;
        }

        $perPage = (int) $request->input('per_page', 12);
        $workers = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $workers,
        ]);
    }

    /**
     * Get Worker Profile Details
     */
    public function show($id)
    {
        $worker = WorkerProfile::with([
            'user',
            'category',
            'subcategory',
            'district',
            'taluka',
            'skills',
            'portfolios',
            'documents' => function ($q) {
                $q->select('id', 'worker_profile_id', 'document_type', 'verification_status', 'created_at');
            },
        ])->where(function ($q) use ($id) {
            $q->where('id', $id)->orWhere('user_id', $id);
        })->firstOrFail();

        // Load reviews received by this worker's user account
        $reviews = Review::with('customer:id,name,profile_photo_path')
            ->where('worker_id', $worker->user_id)
            ->where('status', 'approved')
            ->latest()
            ->take(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'worker' => $worker,
                'reviews' => $reviews,
            ],
        ]);
    }

    /**
     * Featured / Top Rated Verified Workers
     */
    public function featured()
    {
        $featured = WorkerProfile::with(['user', 'category', 'district', 'taluka', 'skills'])
            ->where('verification_status', 'verified')
            ->whereHas('user', function ($q) {
                $q->where('status', 'active');
            })
            ->orderBy('average_rating', 'desc')
            ->orderBy('total_reviews', 'desc')
            ->take(8)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $featured,
        ]);
    }
}
