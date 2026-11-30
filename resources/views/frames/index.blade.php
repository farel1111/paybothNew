@extends('layouts.app')

@section('title', 'Pilih Frame')

@section('content')
<div x-data="framePicker(@js($frames))"
     @keydown.right.window="next()" @keydown.left.window="prev()"
     class="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 sm:px-8">

    {{-- top bar --}}
    <header class="flex items-center justify-between border-b border-white/10 pb-5">
        <a href="{{ route('home') }}" class="text-lg font-extrabold tracking-tight">payboth</a>
        <ol class="hidden items-center gap-3 text-sm text-stone-500 sm:flex">
            <li class="font-semibold text-stone-100">1 &nbsp;Pilih frame</li>
            <li class="h-px w-8 bg-white/15"></li>
            <li>2 &nbsp;Ambil foto</li>
            <li class="h-px w-8 bg-white/15"></li>
            <li>3 &nbsp;Unduh</li>
        </ol>
        <a href="{{ route('home') }}" class="text-sm text-stone-400 transition hover:text-white">Kembali</a>
    </header>

    <div class="grid flex-1 gap-8 py-8 lg:grid-cols-[320px_1fr] lg:gap-12">

        {{-- KIRI: daftar frame --}}
        <aside class="order-2 lg:order-1">
            <p class="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">Koleksi</p>
            <h1 class="mb-5 text-3xl font-extrabold tracking-tight">Pilih frame</h1>

            <div class="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0 lg:pb-0">
                @foreach ($frames as $i => $f)
                    <button type="button" @click="select({{ $i }})"
                            class="group flex shrink-0 items-center gap-4 rounded-2xl border p-3 text-left transition lg:shrink"
                            :class="current === {{ $i }}
                                ? 'border-white/25 bg-white/[0.08]'
                                : 'border-transparent hover:bg-white/[0.04]'">
                        <canvas data-thumb
                                class="h-20 w-auto rounded-md shadow-lg shadow-black/40 ring-1 ring-white/10"
                                style="aspect-ratio: {{ $f['canvas']['w'] }}/{{ $f['canvas']['h'] }}"></canvas>
                        <span class="hidden min-w-0 sm:block">
                            <span class="block text-xs font-semibold tabular-nums text-stone-500">{{ str_pad($f['id'], 2, '0', STR_PAD_LEFT) }}</span>
                            <span class="block truncate font-semibold">{{ $f['name'] }}</span>
                            <span class="block text-sm text-stone-500">{{ count($f['slots']) }} foto</span>
                        </span>
                        <span class="block pr-2 text-sm font-semibold sm:hidden">{{ $f['id'] }}</span>
                    </button>
                @endforeach
            </div>
        </aside>

        {{-- KANAN: panggung preview --}}
        <section class="order-1 flex flex-col lg:order-2">
            <div class="relative flex flex-1 items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 px-6 py-10"
                 :style="`background:
                    radial-gradient(60% 60% at 50% 45%, ${active.theme.from}33, transparent 70%),
                    #151413`">

                <button type="button" @click="prev()" aria-label="Frame sebelumnya"
                        class="absolute left-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 backdrop-blur transition hover:bg-white/10 sm:grid">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 6l-6 6 6 6"/></svg>
                </button>
                <button type="button" @click="next()" aria-label="Frame berikutnya"
                        class="absolute right-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 backdrop-blur transition hover:bg-white/10 sm:grid">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>
                </button>

                <canvas x-ref="main"
                        class="w-auto max-w-full rounded-md shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/10 transition duration-200"
                        :class="fading ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'"
                        :style="`height:min(66vh,700px); aspect-ratio:${active.canvas.w}/${active.canvas.h}`"></canvas>
            </div>

            {{-- info + aksi --}}
            <div class="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                        Frame <span x-text="String(active.id).padStart(2, '0')"></span>
                        <span class="text-stone-700"> / </span>
                        <span x-text="String(frames.length).padStart(2, '0')"></span>
                    </p>
                    <h2 class="mt-1 text-3xl font-extrabold tracking-tight" x-text="active.name"></h2>
                    <p class="mt-1 text-stone-400" x-text="active.desc"></p>
                </div>

                <div class="flex items-center gap-4">
                    <div class="text-right">
                        <p class="text-2xl font-extrabold leading-none" x-text="active.slots.length"></p>
                        <p class="text-xs text-stone-500">foto</p>
                    </div>
                    <a :href="'{{ url('/booth') }}/' + active.id"
                       class="inline-flex items-center gap-2 rounded-full bg-stone-100 px-7 py-3.5 font-bold text-stone-900 transition hover:bg-white">
                        Gunakan frame ini
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                    </a>
                </div>
            </div>
        </section>
    </div>
</div>
@endsection