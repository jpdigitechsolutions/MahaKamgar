<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_number',
        'hiring_request_id',
        'customer_id',
        'worker_id',
        'work_title',
        'work_address',
        'district_id',
        'taluka_id',
        'start_date',
        'duration_days',
        'daily_wage',
        'total_estimated_amount',
        'status',
        'cancel_reason',
        'cancelled_by',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'completed_at' => 'datetime',
            'daily_wage' => 'decimal:2',
            'total_estimated_amount' => 'decimal:2',
            'duration_days' => 'integer',
        ];
    }

    public function hiringRequest()
    {
        return $this->belongsTo(HiringRequest::class);
    }

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function worker()
    {
        return $this->belongsTo(User::class, 'worker_id');
    }

    public function statusHistory()
    {
        return $this->hasMany(BookingStatusHistory::class)->orderBy('created_at', 'desc');
    }

    public function review()
    {
        return $this->hasOne(Review::class);
    }

    public function complaints()
    {
        return $this->hasMany(Complaint::class);
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function taluka()
    {
        return $this->belongsTo(Taluka::class);
    }

    public static function generateBookingNumber(): string
    {
        return 'KH-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -5));
    }
}
