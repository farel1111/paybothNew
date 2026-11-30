<?php

namespace App\Http\Controllers;

use App\Services\FrameService;

class HomeController extends Controller
{
    public function index()
    {
        return view('home', ['frames' => FrameService::all()]);
    }
}