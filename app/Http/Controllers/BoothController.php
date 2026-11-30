<?php

namespace App\Http\Controllers;

use App\Services\FrameService;
use App\Services\StickerService;

class BoothController extends Controller
{
    public function show(int $frame)
    {
        $data = FrameService::find($frame);

        abort_if(! $data, 404);

        return view('booth.index', [
            'frame'    => $data,
            'stickers' => StickerService::all(),
        ]);
    }
}