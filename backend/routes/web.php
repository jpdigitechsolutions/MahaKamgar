<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', function () {
    return view('welcome');
});

// Fallback for local Windows environments where `public/storage` symlink cannot be created
Route::get('/storage/{path}', function (string $path) {
    $safePath = ltrim(str_replace('..', '', $path), '/');
    if (!Storage::disk('public')->exists($safePath)) {
        abort(404);
    }
    return Storage::disk('public')->response($safePath);
})->where('path', '.*');
