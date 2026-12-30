<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HiringRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_type',
        'customer_id',
        'target_worker_id',
        'category_id',
        'title',
        'description',
        'district_id',
        'taluka_id',
        'work_address',
        'pin_code',
        'start_date',
        'duration_days',
        'offered_wage',
        'wage_type',
        'workers_needed',
        'workers_confirmed',
        'status',
        'application_deadline',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'application_deadline' => 'date',
            'offered_wage' => 'decimal:2',
            'duration_days' => 'integer',
            'workers_needed' => 'integer',
            'workers_confirmed' => 'integer',
        ];
    }

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function targetWorker()
    {
        return $this->belongsTo(User::class, 'target_worker_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function taluka()
    {
        return $this->belongsTo(Taluka::class);
    }

    public function applications()
    {
        return $this->hasMany(BookingApplication::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
