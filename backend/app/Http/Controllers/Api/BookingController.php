<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingStatusHistory;
use App\Models\HiringRequest;
use App\Models\BookingApplication;
use App\Models\Review;
use App\Models\Complaint;
use App\Models\WorkerProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class BookingController extends Controller
{
    /**
     * Create Direct Hire Booking
     */
    public function directHire(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'worker_id' => ['required', 'exists:users,id'],
            'work_title' => ['required', 'string', 'max:200'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:180'],
            'daily_wage' => ['required', 'numeric', 'min:100'],
            'work_address' => ['required', 'string'],
            'district_id' => ['nullable', 'exists:districts,id'],
            'taluka_id' => ['nullable', 'exists:talukas,id'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'बुकिंग माहिती अवैध आहे.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $customer = $request->user();
        $workerId = $request->worker_id;

        if ($customer->id == $workerId) {
            return response()->json([
                'success' => false,
                'message' => 'तुम्ही स्वतःला कामावर ठेवू शकत नाही.',
            ], 422);
        }

        $worker = User::with('workerProfile')->findOrFail($workerId);
        if ($worker->role !== 'worker') {
            return response()->json([
                'success' => false,
                'message' => 'निवडलेला वापरकर्ता कामगार नाही.',
            ], 422);
        }

        $dailyWage = (float) $request->daily_wage;
        $durationDays = (int) $request->duration_days;
        $totalAmount = $dailyWage * $durationDays;

        $booking = DB::transaction(function () use ($customer, $workerId, $worker, $request, $dailyWage, $durationDays, $totalAmount) {
            $booking = Booking::create([
                'booking_number' => Booking::generateBookingNumber(),
                'customer_id' => $customer->id,
                'worker_id' => $workerId,
                'work_title' => $request->work_title,
                'work_address' => $request->work_address,
                'district_id' => $request->district_id ?? $worker->workerProfile?->district_id,
                'taluka_id' => $request->taluka_id ?? $worker->workerProfile?->taluka_id,
                'start_date' => $request->start_date,
                'duration_days' => $durationDays,
                'daily_wage' => $dailyWage,
                'total_estimated_amount' => $totalAmount,
                'status' => 'pending',
            ]);

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'from_status' => null,
                'to_status' => 'pending',
                'changed_by' => $customer->id,
                'comment' => 'थेट मागणी नोंदवली. (Direct hire request placed)',
                'created_at' => Carbon::now(),
            ]);

            return $booking;
        });

        return response()->json([
            'success' => true,
            'message' => 'बुकिंग यशस्वीरित्या नोंदवली गेली आहे! कामगाराच्या मंजुरीची प्रतीक्षा आहे.',
            'data' => $booking->load(['worker', 'worker.workerProfile.category']),
        ], 201);
    }

    /**
     * Post Open / Group Requirement (Contractors & Customers)
     */
    public function postHiringRequest(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string'],
            'category_id' => ['required', 'exists:categories,id'],
            'district_id' => ['required', 'exists:districts,id'],
            'taluka_id' => ['required', 'exists:talukas,id'],
            'work_address' => ['required', 'string'],
            'pin_code' => ['nullable', 'string', 'max:10'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'duration_days' => ['required', 'integer', 'min:1'],
            'offered_wage' => ['required', 'numeric', 'min:100'],
            'wage_type' => ['nullable', 'in:daily,hourly,fixed_contract'],
            'workers_needed' => ['required', 'integer', 'min:1'],
            'request_type' => ['nullable', 'in:individual,group'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'माहिती तपासा.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = $request->user();

        $hiringRequest = HiringRequest::create([
            'request_type' => $request->request_type ?? ($request->workers_needed > 1 ? 'group' : 'individual'),
            'customer_id' => $user->id,
            'category_id' => $request->category_id,
            'title' => $request->title,
            'description' => $request->description,
            'district_id' => $request->district_id,
            'taluka_id' => $request->taluka_id,
            'work_address' => $request->work_address,
            'pin_code' => $request->pin_code,
            'start_date' => $request->start_date,
            'duration_days' => $request->duration_days,
            'offered_wage' => $request->offered_wage,
            'wage_type' => $request->wage_type ?? 'daily',
            'workers_needed' => $request->workers_needed,
            'workers_confirmed' => 0,
            'status' => 'open',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'कामाची जाहिरात यशस्वीरित्या प्रसिद्ध झाली.',
            'data' => $hiringRequest->load(['category', 'district', 'taluka']),
        ], 201);
    }

    /**
     * List Open Hiring Requirements
     */
    public function listHiringRequests(Request $request)
    {
        $query = HiringRequest::with(['category', 'district', 'taluka', 'customer:id,name,role,business_name'])
            ->where('status', 'open');

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }
        if ($request->filled('taluka_id')) {
            $query->where('taluka_id', $request->taluka_id);
        }

        $requests = $query->latest()->paginate(12);

        return response()->json([
            'success' => true,
            'data' => $requests,
        ]);
    }

    /**
     * Show Hiring Request Details
     */
    public function showHiringRequest(Request $request, $id)
    {
        $authUser = $request->user('sanctum');

        $hiringRequest = HiringRequest::with([
            'category',
            'district',
            'taluka',
            'customer:id,name,mobile,role,business_name',
        ])->withCount('applications')->findOrFail($id);

        if ($authUser && ($authUser->id === $hiringRequest->customer_id || in_array($authUser->role, ['admin', 'superadmin']))) {
            $hiringRequest->load([
                'applications.worker.workerProfile.category',
                'applications.worker.workerProfile.district',
                'applications.worker.workerProfile.taluka',
            ]);
        }

        $myApplication = null;
        if ($authUser && $authUser->role === 'worker') {
            $myApplication = BookingApplication::where('hiring_request_id', $hiringRequest->id)
                ->where('worker_id', $authUser->id)
                ->first();
        }

        return response()->json([
            'success' => true,
            'data' => $hiringRequest,
            'my_application' => $myApplication,
        ]);
    }

    /**
     * Contractor / Request Owner Responds to a Worker Application (Shortlist / Accept / Reject)
     */
    public function respondToApplication(Request $request, $id, $applicationId)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'action' => ['required', 'in:shortlist,accept,reject'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'अवैध कृती.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $action = $request->action;

        $result = DB::transaction(function () use ($id, $applicationId, $user, $action, $request) {
            $hiringRequest = HiringRequest::where('id', $id)->lockForUpdate()->firstOrFail();

            if ($hiringRequest->customer_id !== $user->id) {
                abort(403, 'फक्त या मागणीचा मालकच अर्जांवर निर्णय घेऊ शकतो.');
            }

            $application = BookingApplication::where('hiring_request_id', $hiringRequest->id)
                ->where('id', $applicationId)
                ->lockForUpdate()
                ->firstOrFail();

            if (in_array($application->status, ['accepted', 'rejected', 'withdrawn'])) {
                abort(422, "हा अर्ज आधीच '{$application->status}' स्थितीत आहे.");
            }

            $createdBooking = null;

            if ($action === 'shortlist') {
                $application->status = 'shortlisted';
                if ($request->filled('notes')) {
                    $application->notes = $request->notes;
                }
                $application->save();
            } elseif ($action === 'reject') {
                $application->status = 'rejected';
                if ($request->filled('notes')) {
                    $application->notes = $request->notes;
                }
                $application->save();
            } elseif ($action === 'accept') {
                if ($hiringRequest->workers_confirmed >= $hiringRequest->workers_needed) {
                    abort(422, 'आवश्यक कामगारांची संख्या आधीच पूर्ण झाली आहे.');
                }

                $application->status = 'accepted';
                $application->save();

                $dailyWage = (float) ($application->proposed_wage ?? $hiringRequest->offered_wage);
                $durationDays = (int) $hiringRequest->duration_days;

                $createdBooking = Booking::create([
                    'booking_number' => Booking::generateBookingNumber(),
                    'hiring_request_id' => $hiringRequest->id,
                    'customer_id' => $hiringRequest->customer_id,
                    'worker_id' => $application->worker_id,
                    'work_title' => $hiringRequest->title,
                    'work_address' => $hiringRequest->work_address,
                    'district_id' => $hiringRequest->district_id,
                    'taluka_id' => $hiringRequest->taluka_id,
                    'start_date' => $hiringRequest->start_date,
                    'duration_days' => $durationDays,
                    'daily_wage' => $dailyWage,
                    'total_estimated_amount' => $dailyWage * $durationDays,
                    'status' => 'accepted',
                ]);

                BookingStatusHistory::create([
                    'booking_id' => $createdBooking->id,
                    'from_status' => null,
                    'to_status' => 'accepted',
                    'changed_by' => $user->id,
                    'comment' => 'कंत्राटदाराने अर्ज मंजूर करून काम निश्चित केले.',
                    'created_at' => Carbon::now(),
                ]);

                $hiringRequest->workers_confirmed = $hiringRequest->workers_confirmed + 1;
                if ($hiringRequest->workers_confirmed >= $hiringRequest->workers_needed) {
                    $hiringRequest->status = 'filled';
                }
                $hiringRequest->save();
            }

            return [
                'application' => $application->fresh(['worker.workerProfile.category']),
                'hiring_request' => $hiringRequest->fresh(),
                'booking' => $createdBooking,
            ];
        });

        return response()->json([
            'success' => true,
            'message' => match ($action) {
                'accept' => 'कामगाराचा अर्ज मंजूर केला व बुकिंग तयार झाली!',
                'shortlist' => 'कामगार शॉर्टलिस्ट केला.',
                'reject' => 'अर्ज नाकारला.',
            },
            'data' => $result,
        ]);
    }

    /**
     * Worker Applies to Hiring Request
     */
    public function applyHiringRequest(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'worker') {
            return response()->json([
                'success' => false,
                'message' => 'फक्त नोंदणीकृत कामगारच अर्ज करू शकतात.',
            ], 403);
        }

        $hiringRequest = HiringRequest::where('status', 'open')->findOrFail($id);

        $existing = BookingApplication::where('hiring_request_id', $id)
            ->where('worker_id', $user->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'तुम्ही या कामासाठी आधीच अर्ज केला आहे.',
            ], 422);
        }

        $application = BookingApplication::create([
            'hiring_request_id' => $id,
            'worker_id' => $user->id,
            'proposed_wage' => $request->proposed_wage ?? $hiringRequest->offered_wage,
            'notes' => $request->notes,
            'status' => 'applied',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'आपला अर्ज यशस्वीरित्या सादर करण्यात आला आहे!',
            'data' => $application,
        ], 201);
    }

    /**
     * Worker Responds to Booking (Accept / Reject)
     */
    public function respondToBooking(Request $request, $id)
    {
        $user = $request->user();
        $booking = Booking::where('worker_id', $user->id)->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'action' => ['required', 'in:accept,reject'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'अवैध कृती.',
                'errors' => $validator->errors(),
            ], 422);
        }

        if ($booking->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => "ही बुकिंग आधीच '{$booking->status}' स्थितीत आहे.",
            ], 422);
        }

        $newStatus = ($request->action === 'accept') ? 'accepted' : 'rejected';

        DB::transaction(function () use ($booking, $newStatus, $user, $request) {
            $oldStatus = $booking->status;
            $booking->status = $newStatus;
            if ($newStatus === 'rejected') {
                $booking->cancel_reason = $request->reason ?? 'कामगाराने नकार दिला';
                $booking->cancelled_by = $user->id;
            }
            $booking->save();

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'from_status' => $oldStatus,
                'to_status' => $newStatus,
                'changed_by' => $user->id,
                'comment' => $request->reason ?? ($newStatus === 'accepted' ? 'कामगाराने काम स्वीकारले' : 'कामगाराने नकार दिला'),
                'created_at' => Carbon::now(),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => ($newStatus === 'accepted') ? 'काम यशस्वीरित्या स्वीकारले!' : 'काम नाकारले गेले.',
            'data' => $booking->fresh(['customer', 'statusHistory']),
        ]);
    }

    /**
     * Transition Booking Status (State Machine)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = $request->user();
        $booking = Booking::where(function ($q) use ($user) {
            $q->where('customer_id', $user->id)->orWhere('worker_id', $user->id);
        })->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => ['required', 'in:in_progress,completed,cancelled'],
            'comment' => ['nullable', 'string', 'max:500'],
            'cancel_reason' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'स्थिती बदल त्रुटी.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $targetStatus = $request->status;
        $currentStatus = $booking->status;

        // State Machine transition rules
        $allowed = false;
        if ($targetStatus === 'in_progress' && $currentStatus === 'accepted') {
            $allowed = ($user->id == $booking->worker_id || $user->id == $booking->customer_id);
        } elseif ($targetStatus === 'completed' && ($currentStatus === 'in_progress' || $currentStatus === 'accepted')) {
            $allowed = ($user->id == $booking->customer_id || $user->id == $booking->worker_id);
        } elseif ($targetStatus === 'cancelled' && in_array($currentStatus, ['pending', 'accepted'])) {
            $allowed = true;
        }

        if (!$allowed) {
            return response()->json([
                'success' => false,
                'message' => "'{$currentStatus}' वरून '{$targetStatus}' अशी स्थिती बदलण्यास परवानगी नाही.",
            ], 422);
        }

        DB::transaction(function () use ($booking, $targetStatus, $currentStatus, $user, $request) {
            $booking->status = $targetStatus;
            if ($targetStatus === 'completed') {
                $booking->completed_at = Carbon::now();
            } elseif ($targetStatus === 'cancelled') {
                $booking->cancel_reason = $request->cancel_reason ?? $request->comment ?? 'रद्द करण्यात आले';
                $booking->cancelled_by = $user->id;
            }
            $booking->save();

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'from_status' => $currentStatus,
                'to_status' => $targetStatus,
                'changed_by' => $user->id,
                'comment' => $request->comment ?? "स्थिती बदल: {$targetStatus}",
                'created_at' => Carbon::now(),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => "बुकिंग स्थिती यशस्वीरित्या बदलली: {$targetStatus}",
            'data' => $booking->fresh(['worker', 'customer', 'statusHistory']),
        ]);
    }

    /**
     * Submit Customer Review
     */
    public function submitReview(Request $request, $id)
    {
        $user = $request->user();
        $booking = Booking::where('customer_id', $user->id)
            ->where('status', 'completed')
            ->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'review_text' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'कृपया १ ते ५ मधील रेटिंग निवडा.',
                'errors' => $validator->errors(),
            ], 422);
        }

        if (Review::where('booking_id', $booking->id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'या कामासाठी आधीच अभिप्राय नोंदवला गेला आहे.',
            ], 422);
        }

        $review = DB::transaction(function () use ($booking, $user, $request) {
            $review = Review::create([
                'booking_id' => $booking->id,
                'customer_id' => $user->id,
                'worker_id' => $booking->worker_id,
                'rating' => $request->rating,
                'review_text' => $request->review_text,
                'status' => 'approved',
            ]);

            // Recalculate Worker's Average Rating & Total Reviews
            $avgRating = Review::where('worker_id', $booking->worker_id)
                ->where('status', 'approved')
                ->avg('rating');

            $totalReviews = Review::where('worker_id', $booking->worker_id)
                ->where('status', 'approved')
                ->count();

            WorkerProfile::where('user_id', $booking->worker_id)->update([
                'average_rating' => round($avgRating, 2),
                'total_reviews' => $totalReviews,
            ]);

            return $review;
        });

        return response()->json([
            'success' => true,
            'message' => 'आपला अभिप्राय यशस्वीरित्या नोंदवला गेला. धन्यवाद!',
            'data' => $review,
        ], 201);
    }

    /**
     * File Complaint / Raise Dispute
     */
    public function fileComplaint(Request $request, $id)
    {
        $user = $request->user();
        $booking = Booking::where(function ($q) use ($user) {
            $q->where('customer_id', $user->id)->orWhere('worker_id', $user->id);
        })->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'complaint_category' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:2000'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'तक्रारीचे तपशील आवश्यक आहेत.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $accusedUserId = ($user->id == $booking->customer_id) ? $booking->worker_id : $booking->customer_id;

        $complaint = DB::transaction(function () use ($booking, $user, $accusedUserId, $request) {
            $complaint = Complaint::create([
                'ticket_number' => Complaint::generateTicketNumber(),
                'booking_id' => $booking->id,
                'raised_by' => $user->id,
                'accused_user_id' => $accusedUserId,
                'complaint_category' => $request->complaint_category,
                'description' => $request->description,
                'status' => 'open',
            ]);

            if (in_array($booking->status, ['accepted', 'in_progress'])) {
                $oldStatus = $booking->status;
                $booking->update(['status' => 'disputed']);
                BookingStatusHistory::create([
                    'booking_id' => $booking->id,
                    'from_status' => $oldStatus,
                    'to_status' => 'disputed',
                    'changed_by' => $user->id,
                    'comment' => "तक्रार नोंदवली ({$complaint->ticket_number}): {$request->complaint_category}",
                    'created_at' => Carbon::now(),
                ]);
            }

            return $complaint;
        });

        return response()->json([
            'success' => true,
            'message' => "तक्रार नोंदवली गेली आहे. तिकीट क्र: {$complaint->ticket_number}",
            'data' => $complaint,
        ], 201);
    }
}
