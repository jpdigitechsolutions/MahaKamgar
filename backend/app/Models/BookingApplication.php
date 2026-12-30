<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BookingApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'hiring_request_id',
        'worker_id',
        'proposed_wage',
        'notes',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'proposed_wage' => 'decimal:2',
        ];
    }

    public function hiringRequest()
    {
        return $this->belongsTo(HiringRequest::class);
    }

    public function worker()
    {
        return $this->belongsTo(User::class, 'worker_id');
    }
}
