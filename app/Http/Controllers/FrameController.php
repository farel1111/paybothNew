<?php

namespace App\Http\Controllers;

use App\Services\FrameService;

class FrameController extends Controller
{
    public function index()
    {
        return view('frames.index', [
            'frames' => FrameService::all(),
        ]);
    }
}