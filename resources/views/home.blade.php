@extends('layouts.app')

@section('title', 'Photobooth Online Gratis')

@section('content')
<div x-data="landing(@js($frames))">

    {{-- NAVBAR --}}
    <nav class="sticky top-0 z-40 border-b border-white/10 bg-neutral-950/70 backdrop-blur-xl">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a href="{{ route('home') }}" class="flex items-center gap-2 text-xl font-bold">
                Payboth
            </a>
            <div class="hidden items-center gap-8 text-sm text-neutral-300 md:flex">
                <a href="#cara" class="hover:text-white">Cara Kerja</a>
                <a href="#fitur" class="hover:text-white">Fitur</a>
                <a href="#frame" class="hover:text-white">Frame</a>
                <a href="#faq" class="hover:text-white">FAQ</a>
            </div>
            <a href="{{ route('frames.index') }}"
               class="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black transition hover:scale-105">
                Mulai Foto
            </a>
        </div>
    </nav>

    {{-- HERO --}}
    <header class="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-2 lg:pt-24">
        <div>
            <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-pink-300">
                <span class="h-2 w-2 animate-pulse rounded-full bg-pink-400"></span> Gratis, tanpa install
            </span>
            <h1 class="mt-6 text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
                Photobooth
                <span class="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">seru</span>
                langsung dari jarak jauh
            </h1>
            <p class="mt-6 max-w-lg text-lg text-neutral-300">
                Pilih frame bertema, ambil foto dengan countdown otomatis, tambah stiker dan filter,
                lalu download hasil HD dalam hitungan detik.
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-4">
                <a href="{{ route('frames.index') }}"
                   class="rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 px-9 py-4 text-lg font-bold shadow-xl shadow-pink-500/30 transition hover:scale-105">
                    Mulai Foto 
                </a>
                <a href="#cara" class="rounded-full border border-white/20 px-8 py-4 text-lg font-medium hover:bg-white/10">
                    Lihat Cara Kerja
                </a>
            </div>
            <div class="mt-10 flex gap-10 text-sm text-neutral-400">
                <div><p class="text-3xl font-bold text-white">{{ count($frames) }}</p>Frame tematik</div>
                <div><p class="text-3xl font-bold text-white">HD</p>Hasil PNG</div>
                <div><p class="text-3xl font-bold text-white">100%</p>Privasi aman</div>
            </div>
        </div>

        {{-- frame melayang --}}
        <div class="relative mx-auto h-[460px] w-full max-w-md sm:h-[540px]">
            <div class="absolute -inset-10 -z-10 rounded-full bg-gradient-to-tr from-pink-500/25 via-violet-500/20 to-sky-500/25 blur-3xl"></div>

            <div class="float-b absolute left-0 top-10 w-36 sm:w-44" style="--r:-10deg; transform:rotate(-10deg)">
                <canvas data-frame="1" class="h-auto w-full rounded-lg shadow-2xl ring-4 ring-white/10"></canvas>
            </div>
            <div class="float-b absolute left-1/2 top-0 z-10 w-44 -translate-x-1/2 sm:w-56" style="--r:0deg; animation-delay:-2s">
                <canvas data-frame="6" class="h-auto w-full rounded-lg shadow-2xl ring-4 ring-white/10"></canvas>
            </div>
            <div class="float-b absolute right-0 top-16 w-36 sm:w-44" style="--r:9deg; transform:rotate(9deg); animation-delay:-4s">
                <canvas data-frame="2" class="h-auto w-full rounded-lg shadow-2xl ring-4 ring-white/10"></canvas>
            </div>
        </div>
    </header>

    {{-- CARA KERJA --}}
       {{-- CARA KERJA --}}
    <section id="cara" class="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <div class="mb-12 text-center">
            <p class="text-sm uppercase tracking-widest text-pink-400">Cara Kerja</p>
            <h2 class="mt-2 text-4xl font-bold">Tiga langkah, selesai</h2>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
            @foreach ([
                ['1', 'Pilih frame', 'Pilih layout dan tema favoritmu dari koleksi frame.'],
                ['2', 'Berpose', 'Countdown otomatis, kamu tinggal bergaya. Foto yang kurang bagus bisa diulang per slot.'],
                ['3', 'Download', 'Tambah stiker, lalu simpan hasil PNG HD ke perangkatmu.'],
            ] as [$n, $title, $desc])
                <div class="relative rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur transition hover:-translate-y-1 hover:bg-white/10">
                    <span class="absolute right-6 top-4 text-6xl font-bold text-white/5">{{ $n }}</span>
                    <h3 class="text-xl font-semibold">{{ $title }}</h3>
                    <p class="mt-2 text-neutral-400">{{ $desc }}</p>
                </div>
            @endforeach
        </div>
    </section>

    {{-- FITUR --}}
    <section id="fitur" class="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <div class="mb-12 text-center">
            <p class="text-sm uppercase tracking-widest text-pink-400">Fitur</p>
            <h2 class="mt-2 text-4xl font-bold">Lebih dari sekadar webcam</h2>
        </div>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @foreach ([
                ['', 'Countdown otomatis', 'Timer 3, 5, atau 10 detik, semua slot terisi berurutan.'],
                ['', 'Filter real-time', 'Normal, B&W, Sepia, Vivid, Soft, dan Cool langsung di kamera.'],
                ['', 'Stiker bebas', 'Geser, besarkan, putar, dan hapus stiker sesuka hati.'],
                ['', 'Ulang per slot', 'Tidak puas dengan satu foto? Ulang yang itu saja.'],
                ['', 'Mobile friendly', 'Jalan mulus di HP, tablet, dan laptop, termasuk ganti kamera.'],
                ['', 'Privasi terjaga', 'Foto diproses di browsermu, tidak diunggah ke server.'],
            ] as [$icon, $title, $desc])
                <div class="rounded-2xl border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.02] p-6">
                    <div class="text-3xl">{{ $icon }}</div>
                    <h3 class="mt-3 text-lg font-semibold">{{ $title }}</h3>
                    <p class="mt-1 text-sm text-neutral-400">{{ $desc }}</p>
                </div>
            @endforeach
        </div>
    </section>

    {{-- FRAME --}}
    {{-- FRAME --}}
    <section id="frame" class="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <div class="mb-12 text-center">
            <p class="text-sm uppercase tracking-widest text-pink-400">Koleksi Frame</p>
            <h2 class="mt-2 text-4xl font-bold">Pilih gayamu</h2>
            <p class="mt-2 text-neutral-400">Beberapa contoh dari {{ count($frames) }} frame yang tersedia.</p>
        </div>

        <div class="mx-auto grid max-w-3xl grid-cols-3 gap-6 sm:gap-10">
            @foreach ($frames->take(3) as $f)
                <a href="{{ route('booth.show', $f['id']) }}" class="group text-center">
                    <canvas data-frame="{{ $f['id'] }}"
                            class="h-auto w-full rounded-lg shadow-xl ring-2 ring-white/10 transition duration-300 group-hover:-translate-y-2 group-hover:ring-pink-400"></canvas>
                    <p class="mt-3 text-sm font-semibold">{{ $f['name'] }}</p>
                    <p class="text-xs text-neutral-500">{{ count($f['slots']) }} foto</p>
                </a>
            @endforeach
        </div>

        <div class="mt-12 text-center">
            <a href="{{ route('frames.index') }}"
               class="inline-block rounded-full border border-white/20 px-8 py-3 font-medium transition hover:bg-white/10">
                Lihat semua frame
            </a>
        </div>
    </section>

    {{-- FAQ --}}
    <section id="faq" class="mx-auto max-w-3xl scroll-mt-20 px-6 py-20">
        <div class="mb-10 text-center">
            <p class="text-sm uppercase tracking-widest text-pink-400">FAQ</p>
            <h2 class="mt-2 text-4xl font-bold">Pertanyaan umum</h2>
        </div>
        <div class="space-y-3">
            @foreach ([
                ['Apakah Payboth gratis?', 'Ya, semua frame dan fitur bisa dipakai gratis, termasuk download hasil HD.'],
                ['Apakah fotoku disimpan di server?', 'Tidak. Foto diproses langsung di browser dan baru tersimpan ketika kamu menekan download.'],
                ['Kenapa kameraku tidak menyala?', 'Pastikan kamu mengizinkan akses kamera di browser dan tidak ada aplikasi lain yang memakai kamera.'],
                ['Bisa dipakai di HP?', 'Bisa. Buka lewat Chrome atau Safari, lalu izinkan akses kamera.'],
            ] as [$q, $a])
                <details class="group rounded-2xl border border-white/10 bg-white/5 p-5 open:bg-white/10">
                    <summary class="flex cursor-pointer list-none items-center justify-between font-semibold">
                        {{ $q }}
                        <span class="text-pink-400 transition group-open:rotate-45">+</span>
                    </summary>
                    <p class="mt-3 text-neutral-400">{{ $a }}</p>
                </details>
            @endforeach
        </div>
    </section>

    {{-- CTA --}}
    <section class="mx-auto max-w-5xl px-6 pb-24">
        <div class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600 p-12 text-center shadow-2xl shadow-pink-500/20">
            <h2 class="text-4xl font-bold md:text-5xl">Siap bergaya?</h2>
            <p class="mx-auto mt-3 max-w-md text-white/80">Buka kamera, pilih frame, dan abadikan momenmu sekarang.</p>
            <a href="{{ route('frames.index') }}"
               class="mt-8 inline-block rounded-full bg-white px-10 py-4 text-lg font-bold text-fuchsia-600 transition hover:scale-105">
                Mulai Sekarang →
            </a>
        </div>
    </section>

    {{-- FOOTER --}}
    <footer class="border-t border-white/10 py-8 text-center text-sm text-neutral-500">
        © {{ date('Y') }} Payboth. 
    </footer>
</div>
@endsection