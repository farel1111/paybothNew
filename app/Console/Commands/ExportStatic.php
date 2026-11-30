<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class ExportStatic extends Command
{
    protected $signature = 'site:export';
    protected $description = 'Ekspor situs ke folder dist (hosting statis)';

    public function handle(): int
    {
        if (file_exists(public_path('hot'))) {
            $this->error('Hentikan "npm run dev" dan hapus public/hot dulu, lalu jalankan "npm run build".');
            return self::FAILURE;
        }

        $out = base_path('dist');
        File::deleteDirectory($out);
        File::ensureDirectoryExists($out);

        $host = 'http://export.local';
        $pages = ['/' => 'index.html', '/frames' => 'frames/index.html'];
        foreach (array_keys(config('frames')) as $id) {
            $pages["/booth/$id"] = "booth/$id/index.html";
        }

        $kernel = app(Kernel::class);

        foreach ($pages as $uri => $file) {
            $html = $kernel->handle(Request::create($host . $uri))->getContent();
            $html = str_replace([$host, str_replace('/', '\/', $host)], ['', ''], $html);

            File::ensureDirectoryExists(dirname("$out/$file"));
            File::put("$out/$file", $html);
            $this->info("OK  $uri");
        }

        foreach (['build', 'frames', 'stickers'] as $dir) {
            if (is_dir(public_path($dir))) {
                File::copyDirectory(public_path($dir), "$out/$dir");
            }
        }
        foreach (['favicon.ico', 'robots.txt'] as $f) {
            if (file_exists(public_path($f))) {
                File::copy(public_path($f), "$out/$f");
            }
        }

        $this->info('Selesai. Hasil ada di folder dist/');
        return self::SUCCESS;
    }
}