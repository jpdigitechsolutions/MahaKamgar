<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'subcategory_id',
        'experience_years',
        'about_me',
        'gender',
        'dob',
        'daily_wage',
        'hourly_wage',
        'monthly_wage',
        'contract_wage',
        'min_wage',
        'max_wage',
        'is_wage_negotiable',
        'working_radius_km',
        'state_id',
        'district_id',
        'taluka_id',
        'village_city',
        'pin_code',
        'latitude',
        'longitude',
        'availability_status',
        'available_from',
        'verification_status',
        'rejection_reason',
        'verified_at',
        'verified_by',
        'average_rating',
        'total_reviews',
        'profile_completion_percentage',
    ];

    protected function casts(): array
    {
        return [
            'dob' => 'date',
            'available_from' => 'date',
            'verified_at' => 'datetime',
            'is_wage_negotiable' => 'boolean',
            'daily_wage' => 'decimal:2',
            'hourly_wage' => 'decimal:2',
            'monthly_wage' => 'decimal:2',
            'contract_wage' => 'decimal:2',
            'min_wage' => 'decimal:2',
            'max_wage' => 'decimal:2',
            'average_rating' => 'decimal:2',
            'total_reviews' => 'integer',
            'experience_years' => 'integer',
            'working_radius_km' => 'integer',
            'profile_completion_percentage' => 'integer',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategory()
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function state()
    {
        return $this->belongsTo(State::class);
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function taluka()
    {
        return $this->belongsTo(Taluka::class);
    }

    public function skills()
    {
        return $this->belongsToMany(Skill::class, 'worker_skills');
    }

    public function portfolios()
    {
        return $this->hasMany(WorkerPortfolio::class)->orderBy('display_order');
    }

    public function documents()
    {
        return $this->hasMany(WorkerDocument::class);
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
