<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserConsent;
use App\Models\WorkerProfile;
use App\Models\WorkerDocument;
use App\Models\OtpVerification;
use App\Models\District;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class AuthController extends Controller
{
    /**
     * Request Mobile OTP
     */
    public function sendOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'mobile' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'purpose' => ['nullable', 'in:login,registration,reset_password,profile_update'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'अवैध मोबाईल क्रमांक. (Invalid mobile number)',
                'errors' => $validator->errors(),
            ], 422);
        }

        $mobile = $request->mobile;
        $purpose = $request->purpose ?? 'login';

        // Rate limiting check: max 5 requests per 10 mins (3 in production)
        $maxRequests = app()->environment('production') ? 3 : 8;
        $recentRequests = OtpVerification::where('mobile', $mobile)
            ->where('created_at', '>=', Carbon::now()->subMinutes(10))
            ->count();

        if ($recentRequests >= $maxRequests) {
            return response()->json([
                'success' => false,
                'message' => 'खूप जास्त प्रयत्न. कृपया थोड्या वेळाने प्रयत्न करा. (Too many OTP requests. Try later.)',
            ], 429);
        }

        $isProduction = app()->environment('production');
        $otp = $isProduction ? (string) random_int(100000, 999999) : '123456';
        $otpHash = Hash::make($otp);

        OtpVerification::create([
            'mobile' => $mobile,
            'otp_hash' => $otpHash,
            'purpose' => $purpose,
            'attempts' => 0,
            'is_used' => false,
            'expires_at' => Carbon::now()->addMinutes(5),
        ]);

        if (!$isProduction) {
            Log::info("MahaKamgar Dev OTP generated for {$mobile} ({$purpose})");
        }

        $responseData = [
            'mobile' => $mobile,
            'purpose' => $purpose,
            'cooldown_seconds' => 60,
        ];

        if (!$isProduction) {
            $responseData['test_otp'] = $otp;
        }

        return response()->json([
            'success' => true,
            'message' => "मोबाईल क्रमांक {$mobile} वर OTP पाठवला गेला आहे.",
            'data' => $responseData,
        ]);
    }

    /**
     * Verify OTP & Login
     */
    public function verifyOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'mobile' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'otp' => ['required', 'string', 'size:6'],
            'purpose' => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'OTP आणि मोबाईल क्रमांक तपासा.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $mobile = $request->mobile;
        $otp = $request->otp;
        $isProduction = app()->environment('production');

        $otpRecord = OtpVerification::where('mobile', $mobile)
            ->where('is_used', false)
            ->where('expires_at', '>=', Carbon::now())
            ->latest()
            ->first();

        if ($otpRecord && $otpRecord->attempts >= 3) {
            return response()->json([
                'success' => false,
                'message' => 'चुकीच्या प्रयत्नांची मर्यादा संपली आहे. कृपया नवीन OTP मागवा.',
            ], 429);
        }

        $isValid = false;
        if (!$isProduction && $otp === '123456') {
            $isValid = true;
        } elseif ($otpRecord && Hash::check($otp, $otpRecord->otp_hash)) {
            $isValid = true;
        }

        if (!$isValid) {
            if ($otpRecord) {
                $otpRecord->increment('attempts');
            }
            return response()->json([
                'success' => false,
                'message' => 'चुकीचा किंवा कालबाह्य झालेला OTP. (Invalid or expired OTP)',
            ], 401);
        }

        if ($otpRecord) {
            $otpRecord->update(['is_used' => true]);
        }

        $user = User::with(['workerProfile.category', 'workerProfile.district', 'workerProfile.taluka'])
            ->where('mobile', $mobile)
            ->first();

        if (!$user) {
            return response()->json([
                'success' => true,
                'is_registered' => false,
                'message' => 'मोबाईल क्रमांक सत्यापित झाला आहे. कृपया नोंदणी पूर्ण करा.',
                'data' => [
                    'mobile' => $mobile,
                    'is_registered' => false,
                ],
            ]);
        }

        if ($user->status === 'suspended') {
            return response()->json([
                'success' => false,
                'message' => 'आपले खाते तात्पुरते निलंबित करण्यात आले आहे. कृपया प्रशासनाशी संपर्क साधा.',
            ], 403);
        }

        $token = $user->createToken('MahaKamgarAuth')->plainTextToken;

        return response()->json([
            'success' => true,
            'is_registered' => true,
            'message' => 'यशस्वीरित्या लॉगिन झाले.',
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'mobile' => $user->mobile,
                    'email' => $user->email,
                    'role' => $user->role,
                    'customer_type' => $user->customer_type,
                    'business_name' => $user->business_name,
                    'preferred_language' => $user->preferred_language,
                    'status' => $user->status,
                    'worker_profile' => $user->workerProfile,
                ],
            ],
        ]);
    }

    /**
     * Register Worker / Customer / Contractor
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'regex:/^[6-9]\d{9}$/', 'unique:users,mobile'],
            'otp' => ['required', 'string', 'size:6'],
            'role' => ['required', 'in:worker,customer,contractor'],
            'preferred_language' => ['nullable', 'in:mr,hi,en'],
            'email' => ['nullable', 'email', 'max:191', 'unique:users,email'],
            'customer_type' => ['nullable', 'in:individual,contractor,business'],
            'business_name' => ['nullable', 'string', 'max:200'],

            // Worker specific fields
            'category_id' => ['required_if:role,worker', 'nullable', 'exists:categories,id'],
            'district_id' => ['required_if:role,worker', 'nullable', 'exists:districts,id'],
            'taluka_id' => ['required_if:role,worker', 'nullable', 'exists:talukas,id'],
            'village_city' => ['nullable', 'string', 'max:150'],
            'pin_code' => ['nullable', 'string', 'max:10'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:50'],
            'daily_wage' => ['nullable', 'numeric', 'min:0'],
            'hourly_wage' => ['nullable', 'numeric', 'min:0'],
            'about_me' => ['nullable', 'string'],
            'skills' => ['nullable', 'array'],
            'skills.*' => ['exists:skills,id'],

            // Optional KYC fields at registration
            'document_type' => ['nullable', 'in:aadhaar,voter_id,driving_license,pan,trade_certificate'],
            'document_number' => ['nullable', 'string', 'max:100'],
            'document_file' => ['nullable', 'file', 'mimes:jpeg,jpg,png,pdf', 'max:5120'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'नोंदणी माहिती अपूर्ण किंवा चुकीची आहे.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $isProduction = app()->environment('production');
        $otpRecord = OtpVerification::where('mobile', $request->mobile)
            ->where('is_used', false)
            ->where('expires_at', '>=', Carbon::now())
            ->latest()
            ->first();

        $isOtpValid = false;
        if (!$isProduction && $request->otp === '123456') {
            $isOtpValid = true;
        } elseif ($otpRecord && $otpRecord->attempts < 3 && Hash::check($request->otp, $otpRecord->otp_hash)) {
            $isOtpValid = true;
        }

        if (!$isOtpValid) {
            if ($otpRecord) {
                $otpRecord->increment('attempts');
            }
            return response()->json([
                'success' => false,
                'message' => 'अवैध किंवा कालबाह्य OTP.',
            ], 401);
        }

        if ($otpRecord) {
            $otpRecord->update(['is_used' => true]);
        }

        $now = Carbon::now();

        $user = DB::transaction(function () use ($request, $now) {
            $user = User::create([
                'name' => $request->name,
                'mobile' => $request->mobile,
                'email' => $request->email,
                'password' => Hash::make($request->password ?? 'MahaKamgar@' . substr($request->mobile, -4)),
                'role' => $request->role,
                'customer_type' => $request->role === 'customer'
                    ? ($request->customer_type ?? 'individual')
                    : ($request->role === 'contractor' ? ($request->customer_type ?? 'business') : null),
                'business_name' => $request->business_name,
                'preferred_language' => $request->preferred_language ?? 'mr',
                'status' => 'active',
                'mobile_verified_at' => $now,
            ]);

            // Record DPDP consent
            UserConsent::create([
                'user_id' => $user->id,
                'consent_type' => 'dpdp_terms_privacy',
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
                'consented_at' => $now,
            ]);

            if ($user->role === 'worker') {
                $district = District::find($request->district_id);
                $stateId = $district ? $district->state_id : 1;

                $hasSkills = !empty($request->skills);
                $hasKyc = $request->filled('document_number') || $request->hasFile('document_file');
                $completion = 55 + ($request->filled('about_me') ? 15 : 0) + ($hasSkills ? 15 : 0) + ($hasKyc ? 15 : 0);

                $profile = WorkerProfile::create([
                    'user_id' => $user->id,
                    'category_id' => $request->category_id,
                    'experience_years' => $request->experience_years ?? 1,
                    'about_me' => $request->about_me ?? '',
                    'daily_wage' => $request->daily_wage ?? 700.00,
                    'hourly_wage' => $request->hourly_wage ?? 120.00,
                    'is_wage_negotiable' => true,
                    'working_radius_km' => $request->working_radius_km ?? 25,
                    'state_id' => $stateId,
                    'district_id' => $request->district_id,
                    'taluka_id' => $request->taluka_id,
                    'village_city' => $request->village_city ?? 'City',
                    'pin_code' => $request->pin_code ?? '411001',
                    'availability_status' => 'available_now',
                    'verification_status' => $hasKyc ? 'pending' : 'unverified',
                    'profile_completion_percentage' => min(100, $completion),
                ]);

                if ($hasSkills) {
                    $profile->skills()->sync($request->skills);
                }

                if ($hasKyc) {
                    $filePath = '';
                    if ($request->hasFile('document_file')) {
                        $filePath = $request->file('document_file')->store('private/worker_documents/' . $profile->id, 'local');
                    }

                    WorkerDocument::create([
                        'worker_profile_id' => $profile->id,
                        'document_type' => $request->document_type ?? 'aadhaar',
                        'document_number' => $request->document_number,
                        'file_path' => $filePath,
                        'verification_status' => 'pending',
                    ]);
                }
            }

            return $user;
        });

        $token = $user->createToken('MahaKamgarAuth')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'नोंदणी यशस्वीरित्या पूर्ण झाली!',
            'data' => [
                'token' => $token,
                'user' => $user->fresh(['workerProfile.category', 'workerProfile.district', 'workerProfile.taluka', 'workerProfile.skills', 'workerProfile.documents']),
            ],
        ], 201);
    }

    /**
     * Get Current Authenticated User Profile
     */
    public function me(Request $request)
    {
        $user = $request->user();
        $user->load([
            'workerProfile.category',
            'workerProfile.district',
            'workerProfile.taluka',
            'workerProfile.skills',
            'workerProfile.portfolios',
            'workerProfile.documents',
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
            ],
        ]);
    }

    /**
     * Logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'यशस्वीरित्या लॉगआउट केले.',
        ]);
    }
}
