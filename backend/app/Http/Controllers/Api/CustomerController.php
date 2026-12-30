<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\HiringRequest;
use App\Models\Review;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * Customer Dashboard
     */
    public function dashboard(Request $request)
    {
        $user = $request->user();

        $activeBookings = Booking::where('customer_id', $user->id)
            ->whereIn('status', ['pending', 'accepted', 'in_progress'])
            ->with(['worker', 'worker.workerProfile.category', 'worker.workerProfile.district'])
            ->latest()
            ->get();

        $completedBookings = Booking::where('customer_id', $user->id)
            ->where('status', 'completed')
            ->count();

        $totalSpent = Booking::where('customer_id', $user->id)
            ->where('status', 'completed')
            ->sum('total_estimated_amount');

        $hiringRequests = HiringRequest::where('customer_id', $user->id)
            ->with(['category', 'district', 'taluka'])
            ->withCount('applications')
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'metrics' => [
                    'active_bookings' => $activeBookings->count(),
                    'completed_bookings' => $completedBookings,
                    'total_spent' => (float) $totalSpent,
                    'hiring_requests_count' => $hiringRequests->count(),
                ],
                'active_bookings' => $activeBookings,
                'recent_hiring_requests' => $hiringRequests,
            ],
        ]);
    }

    /**
     * Customer Bookings List
     */
    public function bookings(Request $request)
    {
        $user = $request->user();

        $bookings = Booking::where('customer_id', $user->id)
            ->with([
                'worker',
                'worker.workerProfile.category',
                'worker.workerProfile.district',
                'worker.workerProfile.taluka',
                'district',
                'taluka',
                'statusHistory.user:id,name',
                'review',
            ])
            ->latest()
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $bookings,
        ]);
    }

    /**
     * Contractor Dashboard
     */
    public function contractorDashboard(Request $request)
    {
        $user = $request->user();

        $openRequests = HiringRequest::where('customer_id', $user->id)
            ->where('status', 'open')
            ->with(['category', 'district', 'taluka'])
            ->withCount('applications')
            ->latest()
            ->get();

        $allRequests = HiringRequest::where('customer_id', $user->id)
            ->with(['category', 'district', 'taluka'])
            ->withCount('applications')
            ->latest()
            ->get();

        $totalWorkersNeeded = HiringRequest::where('customer_id', $user->id)->sum('workers_needed');
        $totalWorkersConfirmed = HiringRequest::where('customer_id', $user->id)->sum('workers_confirmed');

        $activeDirectBookings = Booking::where('customer_id', $user->id)
            ->whereIn('status', ['accepted', 'in_progress'])
            ->with(['worker', 'worker.workerProfile.category'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'metrics' => [
                    'open_requirements' => $openRequests->count(),
                    'workers_needed' => (int) $totalWorkersNeeded,
                    'workers_confirmed' => (int) $totalWorkersConfirmed,
                    'active_contracts' => $activeDirectBookings->count(),
                ],
                'open_requirements' => $openRequests,
                'all_requirements' => $allRequests,
                'active_contracts' => $activeDirectBookings,
            ],
        ]);
    }
}
