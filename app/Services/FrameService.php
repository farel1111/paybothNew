<?php

namespace App\Services;

class FrameService
{
    public static function all()
    {
        return collect(config('frames'))->map(fn ($f) => self::withOverlay($f))->values();
    }

    public static function find(int $id): ?array
    {
        $f = config("frames.$id");

        return $f ? self::withOverlay($f) : null;
    }

    private static function withOverlay(array $f): array
    {
        $path = "frames/frame-{$f['id']}.png";
        $f['overlay_url'] = file_exists(public_path($path)) ? asset($path) : null;

        return $f;
    }
}