<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MasterDataController;
use App\Http\Controllers\Api\WorkerController;
use App\Http\Controllers\Api\WorkerManagementController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\AdminController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('v1')->group(function () {
    // 1. Public Authentication
    Route::post('/auth/send-otp', [AuthController::class, 'sendOtp']);
    Route::post('/auth/verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('/auth/register', [AuthController::class, 'register']);

    // 2. Public Geography & Master Data
    Route::get('/geography/districts', [MasterDataController::class, 'districts']);
    Route::get('/geography/districts/{districtId}/talukas', [MasterDataController::class, 'talukas']);
    Route::get('/categories', [MasterDataController::class, 'categories']);
    Route::get('/settings', [MasterDataController::class, 'settings']);

    // 3. Public Worker Marketplace
    Route::get('/workers/search', [WorkerController::class, 'search']);
    Route::get('/workers/featured', [WorkerController::class, 'featured']);
    Route::get('/workers/{id}', [WorkerController::class, 'show']);

    // 4. Public Hiring Requests
    Route::get('/hiring-requests', [BookingController::class, 'listHiringRequests']);
    Route::get('/hiring-requests/{id}', [BookingController::class, 'showHiringRequest']);

    // Authenticated Endpoints (Sanctum)
    Route::middleware('auth:sanctum')->group(function () {
        // Auth session
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Worker Self-Management
        Route::get('/worker/dashboard', [WorkerManagementController::class, 'dashboard']);
        Route::put('/worker/profile', [WorkerManagementController::class, 'updateProfile']);
        Route::post('/worker/skills', [WorkerManagementController::class, 'updateSkills']);
        Route::post('/worker/portfolio', [WorkerManagementController::class, 'uploadPortfolio']);
        Route::delete('/worker/portfolio/{portfolioId}', [WorkerManagementController::class, 'deletePortfolio']);
        Route::post('/worker/documents', [WorkerManagementController::class, 'uploadDocument']);
        Route::post('/hiring-requests/{id}/apply', [BookingController::class, 'applyHiringRequest']);
        Route::post('/bookings/{id}/respond', [BookingController::class, 'respondToBooking']);

        // Customer & Contractor
        Route::get('/customer/dashboard', [CustomerController::class, 'dashboard']);
        Route::get('/customer/bookings', [CustomerController::class, 'bookings']);
        Route::get('/contractor/dashboard', [CustomerController::class, 'contractorDashboard']);
        Route::post('/bookings/direct-hire', [BookingController::class, 'directHire']);
        Route::post('/hiring-requests', [BookingController::class, 'postHiringRequest']);
        Route::post('/hiring-requests/{id}/applications/{applicationId}/respond', [BookingController::class, 'respondToApplication']);
        Route::post('/bookings/{id}/status', [BookingController::class, 'updateStatus']);
        Route::post('/bookings/{id}/review', [BookingController::class, 'submitReview']);
        Route::post('/bookings/{id}/complaint', [BookingController::class, 'fileComplaint']);

        // Admin Endpoints
        Route::prefix('admin')->group(function () {
            Route::get('/dashboard', [AdminController::class, 'dashboard']);
            Route::get('/workers', [AdminController::class, 'workers']);
            Route::get('/workers/{workerId}/documents/{docId}', [AdminController::class, 'streamWorkerDocument']);
            Route::post('/workers/{id}/verify', [AdminController::class, 'verifyWorker']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::post('/users/{id}/toggle-status', [AdminController::class, 'toggleUserStatus']);
            Route::get('/complaints', [AdminController::class, 'complaints']);
            Route::post('/complaints/{id}/resolve', [AdminController::class, 'resolveComplaint']);
            Route::get('/categories', [AdminController::class, 'categories']);
            Route::post('/categories', [AdminController::class, 'storeCategory']);
            Route::put('/categories/{id}', [AdminController::class, 'updateCategory']);
            Route::delete('/categories/{id}', [AdminController::class, 'deleteCategory']);
            Route::post('/skills', [AdminController::class, 'storeSkill']);
            Route::put('/skills/{id}', [AdminController::class, 'updateSkill']);
            Route::delete('/skills/{id}', [AdminController::class, 'deleteSkill']);
        });
    });
});
