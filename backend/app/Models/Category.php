<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'marathi_name',
        'slug',
        'icon',
        'display_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    public function subcategories()
    {
        return $this->hasMany(Subcategory::class)->orderBy('name');
    }

    public function skills()
    {
        return $this->hasMany(Skill::class);
    }

    public function workers()
    {
        return $this->hasMany(WorkerProfile::class);
    }
}
