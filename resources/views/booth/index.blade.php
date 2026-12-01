@extends('layouts.app')

@section('title', 'Booth - ' . $frame['name'])

@section('content')
<div x-data="booth(@js($frame), @js($stickers))" class="mx-auto max-w-6xl px-6 py-8">

    <header class="mb-6 flex items-center justify-between">
        <div>
            <a href="{{ route('frames.index') }}" class="text-sm text-neutral-400 hover:text-white">&larr; Ganti frame</a>
            <h1 class="mt-1 text-3xl font-bold">{{ $frame['name'] }}</h1>
        </div>
        <button @click="switchCamera()" class="rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10">
            Ganti kamera
        </button>
    </header>

    <div class="grid gap-8 lg:grid-cols-[1.3fr_1fr]">

        {{-- KAMERA --}}
        <section class="flex flex-col items-center gap-5">
            <div x-show="error" x-cloak class="w-full rounded-xl bg-red-500/10 p-4 text-sm text-red-300" x-text="error"></div>

            <div class="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-black shadow-2xl ring-4 ring-white/10 transition-all"
                 :style="`aspect-ratio:${ratio}`">
                <video x-ref="video" autoplay playsinline muted class="h-full w-full object-cover"
                       :style="`filter:${filter}; transform:${facing === 'user' ? 'scaleX(-1)' : 'none'}`"></video>

                <div x-show="countdown" x-cloak class="absolute inset-0 flex items-center justify-center bg-black/30">
                    <span class="text-[10rem] font-bold leading-none drop-shadow-2xl" x-text="countdown"></span>
                </div>

                <div x-show="mode === 'shooting'" x-cloak
                     class="absolute left-4 top-4 rounded-full bg-black/60 px-4 py-1.5 text-sm font-semibold backdrop-blur">
                    Foto <span x-text="currentSlot + 1"></span> / <span x-text="frame.slots.length"></span>
                </div>

                <div x-show="!ready && !error" class="absolute inset-0 flex items-center justify-center text-neutral-400">
                    Menyalakan kamera...
                </div>

                <div x-show="flash" x-cloak class="absolute inset-0 bg-white"></div>
            </div>

            {{-- filter --}}
            <div class="flex flex-wrap justify-center gap-2">
                <template x-for="f in filters" :key="f.name">
                    <button @click="filter = f.value"
                            class="rounded-full px-4 py-1.5 text-sm font-medium transition"
                            :class="filter === f.value ? 'bg-white text-black' : 'bg-white/10 hover:bg-white/20'"
                            x-text="f.name"></button>
                </template>
            </div>

            {{-- timer + tombol --}}
            <div class="flex flex-wrap items-center justify-center gap-6">
                <div class="flex items-center gap-2 text-sm text-neutral-300">
                    Timer
                    <template x-for="d in [3, 5, 10]" :key="d">
                        <button @click="delay = d" class="h-9 w-9 rounded-full text-xs font-semibold transition"
                                :class="delay === d ? 'bg-white text-black' : 'bg-white/10 hover:bg-white/20'"
                                x-text="d + 's'"></button>
                    </template>
                </div>

                <button @click="start()" :disabled="!ready || mode === 'shooting'"
                        class="rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 px-10 py-4 text-lg font-bold shadow-lg shadow-pink-500/30 transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100">
                    <span x-show="mode === 'idle'">Mulai Foto</span>
                    <span x-show="mode === 'shooting'" x-cloak>Sedang memotret...</span>
                    <span x-show="mode === 'done'" x-cloak>Foto Ulang Semua</span>
                </button>
            </div>
        </section>

        {{-- PREVIEW / HASIL + STIKER --}}
        <section class="flex flex-col items-center gap-4">
            <div class="rounded-3xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur">
                <canvas x-ref="preview"
                        @pointerdown="down($event)" @pointermove="move($event)"
                        @pointerup="up()" @pointercancel="up()"
                        class="max-h-[70vh] w-auto max-w-full rounded-lg shadow-2xl"
                        style="touch-action:none; aspect-ratio: {{ $frame['canvas']['w'] }}/{{ $frame['canvas']['h'] }}"></canvas>
            </div>

            {{-- ulang foto per slot --}}
            <div x-show="mode === 'done'" x-cloak class="flex flex-wrap justify-center gap-2 text-sm">
                <span class="text-neutral-400">Ulang foto:</span>
                <template x-for="(s, i) in frame.slots" :key="i">
                    <button @click="retake(i)" class="h-8 w-8 rounded-full bg-white/10 font-semibold hover:bg-white/20" x-text="i + 1"></button>
                </template>
            </div>

            {{-- panel stiker --}}
            <div class="w-full max-w-md rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div class="mb-3 flex items-center justify-between">
                    <h3 class="font-semibold">Stiker</h3>
                    <button x-show="stickerCount" x-cloak @click="clearStickers()" class="text-xs text-neutral-400 hover:text-white">Hapus semua</button>
                </div>

                <div class="mb-3 flex gap-2 text-sm">
                    <button @click="stickerTab = 'emoji'" class="rounded-full px-4 py-1 transition"
                            :class="stickerTab === 'emoji' ? 'bg-white text-black' : 'bg-white/10'">Emoji</button>
                    <template x-if="imgStickers.length">
                        <button @click="stickerTab = 'img'" class="rounded-full px-4 py-1 transition"
                                :class="stickerTab === 'img' ? 'bg-white text-black' : 'bg-white/10'">Gambar</button>
                    </template>
                </div>

                {{-- emoji --}}
                <div x-show="stickerTab === 'emoji'">
                    <div class="mb-3 flex flex-wrap gap-2 text-xs">
                        <template x-for="(list, name) in emojiGroups" :key="name">
                            <button @click="emojiGroup = name" class="rounded-full px-3 py-1"
                                    :class="emojiGroup === name ? 'bg-pink-500' : 'bg-white/10'" x-text="name"></button>
                        </template>
                    </div>
                    <div class="grid grid-cols-8 gap-1">
                        <template x-for="e in emojiGroups[emojiGroup]" :key="e">
                            <button @click="addSticker({ kind: 'emoji', value: e })"
                                    class="rounded-lg p-1 text-2xl transition hover:scale-125 hover:bg-white/10" x-text="e"></button>
                        </template>
                    </div>
                </div>

                {{-- gambar PNG --}}
                <div x-show="stickerTab === 'img'" x-cloak class="grid grid-cols-5 gap-2">
                    <template x-for="s in imgStickers" :key="s.value">
                        <button @click="addSticker(s)" class="rounded-lg bg-white/10 p-1 transition hover:scale-110">
                            <img :src="s.value" :alt="s.name" class="h-12 w-full object-contain">
                        </button>
                    </template>
                </div>

                {{-- kontrol stiker terpilih --}}
                <div x-show="selected >= 0" x-cloak class="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm">
                    <label class="flex items-center gap-3">
                        <span class="w-14 text-neutral-400">Ukuran</span>
                        <input type="range" class="flex-1" min="60" :max="frame.canvas.w * 0.8" x-model="selSize" @input="setSize()">
                    </label>
                    <label class="flex items-center gap-3">
                        <span class="w-14 text-neutral-400">Putar</span>
                        <input type="range" class="flex-1" min="-180" max="180" x-model="selRot" @input="setRot()">
                    </label>
                    <button @click="removeSelected()" class="rounded-full bg-red-500/20 px-4 py-1.5 text-red-300 hover:bg-red-500/30">Hapus stiker ini</button>
                </div>

                <p class="mt-3 text-xs text-neutral-500">Klik stiker untuk menambah, lalu geser di preview untuk memindah.</p>
            </div>

            <div x-show="mode === 'done'" x-cloak class="flex gap-3">
                <button @click="download()" class="rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 px-7 py-3 font-bold transition hover:scale-105">
                    Download PNG
                </button>
                <button @click="reset()" class="rounded-full border border-white/20 px-7 py-3 hover:bg-white/10">
                    Reset
                </button>
            </div>
        </section>
    </div>
</div>
@endsection