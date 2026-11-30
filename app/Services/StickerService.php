<?php

namespace App\Services;

class StickerService
{
    public static function all(): array
    {
        $dir = public_path('stickers');

        if (! is_dir($dir)) {
            return [];
        }

        $files = glob($dir . '/*.{png,webp,svg,gif}', GLOB_BRACE) ?: [];

        return collect($files)->map(fn ($f) => [
            'kind'  => 'img',
            'value' => asset('stickers/' . basename($f)),
            'name'  => pathinfo($f, PATHINFO_FILENAME),
        ])->values()->all();
    }
}