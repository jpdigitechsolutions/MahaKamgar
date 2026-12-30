<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class District extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'state_id',
        'name',
        'marathi_name',
        'code',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function state()
    {
        return $this->belongsTo(State::class);
    }

    public function talukas()
    {
        return $this->hasMany(Taluka::class);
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
