<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'mobile',
        'email',
        'password',
        'role',
        'customer_type',
        'business_name',
        'preferred_language',
        'status',
        'mobile_verified_at',
        'email_verified_at',
        'profile_photo_path',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'mobile_verified_at' => 'datetime',
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function workerProfile()
    {
        return $this->hasOne(WorkerProfile::class);
    }

    public function bookingsAsCustomer()
    {
        return $this->hasMany(Booking::class, 'customer_id');
    }

    public function bookingsAsWorker()
    {
        return $this->hasMany(Booking::class, 'worker_id');
    }

    public function hiringRequests()
    {
        return $this->hasMany(HiringRequest::class, 'customer_id');
    }

    public function bookingApplications()
    {
        return $this->hasMany(BookingApplication::class, 'worker_id');
    }

    public function reviewsGiven()
    {
        return $this->hasMany(Review::class, 'customer_id');
    }

    public function reviewsReceived()
    {
        return $this->hasMany(Review::class, 'worker_id');
    }

    public function complaintsRaised()
    {
        return $this->hasMany(Complaint::class, 'raised_by');
    }

    public function devices()
    {
        return $this->hasMany(UserDevice::class);
    }

    public function consents()
    {
        return $this->hasMany(UserConsent::class);
    }
}
