<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\WorkerProfile;
use App\Models\WorkerDocument;
use App\Models\Booking;
use App\Models\BookingStatusHistory;
use App\Models\Complaint;
use App\Models\Category;
use App\Models\Skill;
use App\Models\AdminAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class AdminController extends Controller
{
    /**
     * Ensure current user is Admin or SuperAdmin
     */
    protected function authorizeAdmin(Request $request)
    {
        $user = $request->user();
        if (!in_array($user->role, ['admin', 'superadmin'])) {
            abort(403, 'फक्त प्रशासकालाच परवानगी आहे. (Admin access required)');
        }
        return $user;
    }

    /**
     * Admin Dashboard Metrics
     */
    public function dashboard(Request $request)
    {
        $this->authorizeAdmin($request);

        $totalUsers = User::count();
        $totalWorkers = User::where('role', 'worker')->count();
        $verifiedWorkers = WorkerProfile::where('verification_status', 'verified')->count();
        $pendingKyc = WorkerProfile::where('verification_status', 'pending')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalContractors = User::where('role', 'contractor')->count();
        $activeBookings = Booking::whereIn('status', ['accepted', 'in_progress'])->count();
        $completedBookings = Booking::where('status', 'completed')->count();
        $totalBookingAmount = Booking::where('status', 'completed')->sum('total_estimated_amount');
        $openComplaints = Complaint::where('status', 'open')->count();

        $recentVerifications = WorkerProfile::with(['user', 'category', 'district', 'documents'])
            ->where('verification_status', 'pending')
            ->latest()
            ->take(6)
            ->get();

        $recentComplaints = Complaint::with(['reporter', 'accused', 'booking'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'metrics' => [
                    'total_users' => $totalUsers,
                    'total_workers' => $totalWorkers,
                    'verified_workers' => $verifiedWorkers,
                    'pending_kyc' => $pendingKyc,
                    'total_customers' => $totalCustomers,
                    'total_contractors' => $totalContractors,
                    'active_bookings' => $activeBookings,
                    'completed_bookings' => $completedBookings,
                    'total_volume' => (float) $totalBookingAmount,
                    'open_complaints' => $openComplaints,
                ],
                'pending_verifications' => $recentVerifications,
                'recent_complaints' => $recentComplaints,
            ],
        ]);
    }

    /**
     * Worker Verification Queue & List
     */
    public function workers(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = WorkerProfile::with(['user', 'category', 'district', 'taluka', 'documents']);

        if ($request->filled('status')) {
            $query->where('verification_status', $request->status);
        }

        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'LIKE', $search)->orWhere('mobile', 'LIKE', $search);
            });
        }

        $workers = $query->latest()->paginate((int) $request->input('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $workers,
        ]);
    }

    /**
     * Securely stream private KYC document to authenticated admin
     */
    public function streamWorkerDocument(Request $request, $workerId, $docId)
    {
        $admin = $this->authorizeAdmin($request);

        $doc = WorkerDocument::where('worker_profile_id', $workerId)->findOrFail($docId);

        if (empty($doc->file_path)) {
            return response()->json([
                'success' => false,
                'message' => 'दस्तऐवजाची फाईल अपलोड केलेली नाही.',
            ], 404);
        }

        $disk = Storage::disk('local')->exists($doc->file_path)
            ? 'local'
            : (Storage::disk('public')->exists($doc->file_path) ? 'public' : null);

        if (!$disk) {
            return response()->json([
                'success' => false,
                'message' => 'दस्तऐवज फाईल सर्व्हरवर उपलब्ध नाही.',
            ], 404);
        }

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => 'view_kyc_document',
            'target_type' => 'WorkerDocument',
            'target_id' => $doc->id,
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return Storage::disk($disk)->response($doc->file_path);
    }

    /**
     * Approve or Reject Worker KYC
     */
    public function verifyWorker(Request $request, $id)
    {
        $admin = $this->authorizeAdmin($request);

        $validator = Validator::make($request->all(), [
            'action' => ['required', 'in:approve,reject'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'अवैध पडताळणी पर्याय.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $worker = WorkerProfile::findOrFail($id);
        $oldStatus = $worker->verification_status;
        $newStatus = ($request->action === 'approve') ? 'verified' : 'rejected';

        $worker->verification_status = $newStatus;
        if ($newStatus === 'verified') {
            $worker->verified_at = Carbon::now();
            $worker->verified_by = $admin->id;
            $worker->rejection_reason = null;

            WorkerDocument::where('worker_profile_id', $worker->id)
                ->whereIn('verification_status', ['pending', 'rejected'])
                ->update(['verification_status' => 'verified', 'rejection_notes' => null]);
        } else {
            $worker->rejection_reason = $request->notes ?? 'दस्तऐवज अस्पष्ट किंवा अवैध आहेत.';
            WorkerDocument::where('worker_profile_id', $worker->id)
                ->where('verification_status', 'pending')
                ->update([
                    'verification_status' => 'rejected',
                    'rejection_notes' => $request->notes,
                ]);
        }
        $worker->save();

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => "worker_verification_{$newStatus}",
            'target_type' => 'WorkerProfile',
            'target_id' => $worker->id,
            'old_values' => ['verification_status' => $oldStatus],
            'new_values' => ['verification_status' => $newStatus, 'notes' => $request->notes],
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => ($newStatus === 'verified') ? 'कामगार पडताळणी यशस्वीरीत्या मंजूर केली!' : 'कामगार पडताळणी नाकारली.',
            'data' => $worker->fresh(['user', 'documents']),
        ]);
    }

    /**
     * User Management List
     */
    public function users(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = User::with('workerProfile.category');

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', $search)
                  ->orWhere('mobile', 'LIKE', $search)
                  ->orWhere('email', 'LIKE', $search);
            });
        }

        $users = $query->latest()->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    /**
     * Toggle User Status (Suspend / Activate)
     */
    public function toggleUserStatus(Request $request, $id)
    {
        $admin = $this->authorizeAdmin($request);

        $user = User::findOrFail($id);
        if ($user->role === 'superadmin') {
            return response()->json([
                'success' => false,
                'message' => 'सुपर ॲडमिन खाते निलंबित करता येत नाही.',
            ], 403);
        }

        $oldStatus = $user->status;
        $newStatus = ($user->status === 'active') ? 'suspended' : 'active';
        $user->status = $newStatus;
        $user->save();

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => "user_status_changed_to_{$newStatus}",
            'target_type' => 'User',
            'target_id' => $user->id,
            'old_values' => ['status' => $oldStatus],
            'new_values' => ['status' => $newStatus],
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => "वापरकर्ता स्थिती बदलली: {$newStatus}",
            'data' => $user,
        ]);
    }

    /**
     * Complaints List
     */
    public function complaints(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = Complaint::with(['reporter', 'accused', 'booking', 'resolver']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $complaints = $query->latest()->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $complaints,
        ]);
    }

    /**
     * Resolve Complaint
     */
    public function resolveComplaint(Request $request, $id)
    {
        $admin = $this->authorizeAdmin($request);

        $request->validate([
            'status' => ['required', 'in:resolved,closed,under_review'],
            'resolution_notes' => ['required', 'string', 'max:2000'],
            'booking_resolution' => ['nullable', 'in:completed,cancelled'],
        ]);

        $complaint = DB::transaction(function () use ($request, $admin, $id) {
            $complaint = Complaint::findOrFail($id);
            $oldStatus = $complaint->status;
            $complaint->status = $request->status;
            $complaint->resolution_notes = $request->resolution_notes;
            $complaint->resolved_by = $admin->id;
            $complaint->save();

            if ($complaint->booking_id && $request->filled('booking_resolution')) {
                $booking = Booking::find($complaint->booking_id);
                if ($booking && $booking->status === 'disputed') {
                    $booking->status = $request->booking_resolution;
                    if ($request->booking_resolution === 'completed') {
                        $booking->completed_at = Carbon::now();
                    } elseif ($request->booking_resolution === 'cancelled') {
                        $booking->cancel_reason = $request->resolution_notes;
                        $booking->cancelled_by = $admin->id;
                    }
                    $booking->save();

                    BookingStatusHistory::create([
                        'booking_id' => $booking->id,
                        'from_status' => 'disputed',
                        'to_status' => $request->booking_resolution,
                        'changed_by' => $admin->id,
                        'comment' => "प्रशासक निर्णय ({$complaint->ticket_number}): {$request->resolution_notes}",
                        'created_at' => Carbon::now(),
                    ]);
                }
            }

            AdminAuditLog::create([
                'admin_id' => $admin->id,
                'action' => 'resolve_complaint',
                'target_type' => 'Complaint',
                'target_id' => $complaint->id,
                'old_values' => ['status' => $oldStatus],
                'new_values' => ['status' => $request->status, 'notes' => $request->resolution_notes],
                'ip_address' => $request->ip(),
                'created_at' => Carbon::now(),
            ]);

            return $complaint;
        });

        return response()->json([
            'success' => true,
            'message' => 'तक्रार यशस्वीरित्या निकाली काढली.',
            'data' => $complaint->fresh(['reporter', 'accused', 'booking', 'resolver']),
        ]);
    }

    /**
     * List all Categories & Skills for Admin Management
     */
    public function categories(Request $request)
    {
        $this->authorizeAdmin($request);

        $categories = Category::with(['skills' => function ($q) {
            $q->orderBy('name');
        }])->withCount('workers')->orderBy('display_order')->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    /**
     * Add Category
     */
    public function storeCategory(Request $request)
    {
        $admin = $this->authorizeAdmin($request);

        $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'marathi_name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:120', 'unique:categories,slug'],
            'icon' => ['nullable', 'string', 'max:80'],
            'display_order' => ['nullable', 'integer'],
        ]);

        $category = Category::create([
            'name' => $request->name,
            'marathi_name' => $request->marathi_name,
            'slug' => $request->slug,
            'icon' => $request->icon ?? 'Wrench',
            'display_order' => $request->display_order ?? 0,
            'is_active' => true,
        ]);

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => 'create_category',
            'target_type' => 'Category',
            'target_id' => $category->id,
            'new_values' => $category->toArray(),
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'नवीन प्रवर्ग जोडला गेला.',
            'data' => $category,
        ], 201);
    }

    /**
     * Update Category
     */
    public function updateCategory(Request $request, $id)
    {
        $admin = $this->authorizeAdmin($request);

        $category = Category::findOrFail($id);

        $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'marathi_name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => ['sometimes', 'required', 'string', 'max:120', 'unique:categories,slug,' . $category->id],
            'icon' => ['nullable', 'string', 'max:80'],
            'display_order' => ['nullable', 'integer'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $old = $category->toArray();
        $category->fill($request->only(['name', 'marathi_name', 'slug', 'icon', 'display_order', 'is_active']));
        $category->save();

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => 'update_category',
            'target_type' => 'Category',
            'target_id' => $category->id,
            'old_values' => $old,
            'new_values' => $category->toArray(),
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'प्रवर्ग अद्यतनित केला.',
            'data' => $category,
        ]);
    }

    /**
     * Delete Category (if no workers assigned, else deactivate)
     */
    public function deleteCategory(Request $request, $id)
    {
        $admin = $this->authorizeAdmin($request);

        $category = Category::withCount('workers')->findOrFail($id);

        if ($category->workers_count > 0) {
            $category->update(['is_active' => false]);
            return response()->json([
                'success' => true,
                'message' => 'या प्रवर्गात कामगार नोंदणीकृत असल्याने तो निष्क्रिय (inactive) केला आहे.',
            ]);
        }

        $category->delete();

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => 'delete_category',
            'target_type' => 'Category',
            'target_id' => $id,
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'प्रवर्ग काढून टाकला.',
        ]);
    }

    /**
     * Add Skill
     */
    public function storeSkill(Request $request)
    {
        $admin = $this->authorizeAdmin($request);

        $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:120'],
            'marathi_name' => ['required', 'string', 'max:150'],
        ]);

        $skill = Skill::create([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'marathi_name' => $request->marathi_name,
            'is_active' => true,
        ]);

        AdminAuditLog::create([
            'admin_id' => $admin->id,
            'action' => 'create_skill',
            'target_type' => 'Skill',
            'target_id' => $skill->id,
            'new_values' => $skill->toArray(),
            'ip_address' => $request->ip(),
            'created_at' => Carbon::now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'नवीन कौशल्य जोडले गेले.',
            'data' => $skill,
        ], 201);
    }

    /**
     * Update Skill
     */
    public function updateSkill(Request $request, $id)
    {
        $this->authorizeAdmin($request);

        $skill = Skill::findOrFail($id);

        $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'marathi_name' => ['sometimes', 'required', 'string', 'max:150'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $skill->fill($request->only(['name', 'marathi_name', 'is_active']));
        $skill->save();

        return response()->json([
            'success' => true,
            'message' => 'कौशल्य अद्यतनित केले.',
            'data' => $skill,
        ]);
    }

    /**
     * Delete Skill
     */
    public function deleteSkill(Request $request, $id)
    {
        $this->authorizeAdmin($request);

        $skill = Skill::findOrFail($id);
        $skill->delete();

        return response()->json([
            'success' => true,
            'message' => 'कौशल्य काढून टाकले.',
        ]);
    }
}
