<?php

use App\Http\Controllers\FrameController;
use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BoothController;

Route::get('/', function () {
    return view('welcome');
});



Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/frames', [FrameController::class, 'index'])->name('frames.index');


Route::get('/booth/{frame}', [BoothController::class, 'show'])
    ->whereNumber('frame')
    ->name('booth.show');