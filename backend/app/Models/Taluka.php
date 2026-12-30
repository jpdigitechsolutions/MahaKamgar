<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Taluka extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'district_id',
        'name',
        'marathi_name',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function pinCodes()
    {
        return $this->hasMany(PinCode::class);
    }

    public function workers()
    {
        return $this->hasMany(WorkerProfile::class);
    }
}
