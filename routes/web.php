<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

// Landing Page Route
Route::get('/mission', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Mission');
});
Route::get('/vision', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Vision');;
});
Route::get('/about', function () {
    return Inertia::render('Landing-Page/About');;
});

require __DIR__ . '/settings.php';
