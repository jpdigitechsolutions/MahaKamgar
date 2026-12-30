<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkerPortfolio extends Model
{
    use HasFactory;

    protected $table = 'worker_portfolio';

    protected $fillable = [
        'worker_profile_id',
        'title',
        'image_path',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'display_order' => 'integer',
        ];
    }

    public function workerProfile()
    {
        return $this->belongsTo(WorkerProfile::class);
    }
}
