import { renderFrame, loadImage, fontsReady } from './frame-renderer';
import { makeSticker, drawStickers, hitSticker } from './stickers';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default (frame, imgStickers = []) => {
    const n = frame.slots.length;
    let stream = null;
    let shots = Array(n).fill(null);
    let overlayImg = null;
    let placed = [];
    let drag = null;
    let camToken = 0;

    return {
        frame,
        facing: 'user',
        ready: false,
        error: null,
        mode: 'idle', // idle | shooting | done
        taken: Array(n).fill(false),
        currentSlot: 0,
        countdown: null,
        flash: false,
        delay: 3,
        filter: 'none',
        filters: [
            { name: 'Normal', value: 'none' },
            { name: 'B&W', value: 'grayscale(1)' },
            { name: 'Sepia', value: 'sepia(0.8)' },
            { name: 'Vivid', value: 'saturate(1.5) contrast(1.1)' },
            { name: 'Soft', value: 'brightness(1.1) contrast(0.9) saturate(1.2)' },
            { name: 'Cool', value: 'hue-rotate(-15deg) saturate(1.2)' },
        ],

        // stiker
        stickerTab: 'emoji',
        selected: -1,
        selSize: 200,
        selRot: 0,
        stickerCount: 0,
        imgStickers,
        emojiGroups: {
            Balap: ['🏎️', '🏁', '🚗', '🚦', '⚡', '🔥', '🏆', '💨'],
            Hewan: ['🐰', '🦊', '🐶', '🐱', '🐻', '🐼', '🦁', '🐾'],
            Mainan: ['🧸', '🚀', '🤠', '🪀', '🎈', '🪁', '🎮', '🤖'],
            Manis: ['🎀', '💖', '🌸', '⭐', '✨', '🌈', '🍓', '🦋'],
        },
        emojiGroup: 'Balap',

        async init() {
            this.startCamera(); // langsung nyalakan, jangan tunggu font

            try {
                await Promise.race([fontsReady(), sleep(1500)]);
                if (frame.overlay_url) overlayImg = await loadImage(frame.overlay_url).catch(() => null);
                this.draw();
            } catch (e) {
                console.error('Gagal menggambar frame:', e);
                this.error = 'Frame gagal ditampilkan: ' + e.message;
            }

            window.addEventListener('beforeunload', () => this.stopCamera());
        },

        get ratio() {
            const s = frame.slots[this.currentSlot];
            return (s.w * frame.canvas.w) / (s.h * frame.canvas.h);
        },

        get doneCount() {
            return this.taken.filter(Boolean).length;
        },

        draw(highlight = -1) {
            const c = this.$refs.preview;
            if (!c) return;
            c.width = frame.canvas.w;
            c.height = frame.canvas.h;
            const ctx = c.getContext('2d');
            renderFrame(ctx, frame, { shots, overlay: overlayImg, highlight });
            drawStickers(ctx, placed, this.selected);
        },

        // ---------- kamera ----------
        async startCamera() {
            const token = ++camToken;
            this.stopCamera();
            this.error = null;
            this.ready = false;

            const attempts = [
                { video: { facingMode: { ideal: this.facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false },
                { video: { facingMode: { ideal: this.facing } }, audio: false },
                { video: true, audio: false },
            ];

            let s = null;
            let lastErr = null;
            for (const constraints of attempts) {
                try {
                    s = await navigator.mediaDevices.getUserMedia(constraints);
                    break;
                } catch (e) {
                    lastErr = e;
                    if (e.name === 'NotAllowedError') break;
                }
            }

            // ada permintaan kamera yang lebih baru, buang yang ini
            if (token !== camToken) {
                s?.getTracks().forEach((t) => t.stop());
                return;
            }

            if (!s) {
                console.error('Camera error:', lastErr);
                this.error =
                    lastErr?.name === 'NotAllowedError'
                        ? 'Izin kamera ditolak. Klik ikon gembok di address bar lalu izinkan kamera.'
                        : `${lastErr?.name}: ${lastErr?.message}`;
                return;
            }

            stream = s;
            const v = this.$refs.video;
            v.muted = true;
            v.srcObject = s;
            try {
                await v.play();
            } catch (e) {
                console.warn('play() ditunda:', e);
            }
            this.ready = true; // jangan bergantung pada play()
        },

        stopCamera() {
            stream?.getTracks().forEach((t) => t.stop());
            stream = null;
        },

        async switchCamera() {
            this.facing = this.facing === 'user' ? 'environment' : 'user';
            await this.startCamera();
        },

        async runCountdown() {
            for (let i = this.delay; i > 0; i--) {
                this.countdown = i;
                await sleep(1000);
            }
            this.countdown = null;
        },

        capture(i) {
            const s = frame.slots[i];
            const w = Math.round((s.w / 100) * frame.canvas.w);
            const h = Math.round((s.h / 100) * frame.canvas.h);
            const v = this.$refs.video;

            if (!v.videoWidth || !v.videoHeight) {
                throw new Error('Kamera belum siap, coba lagi sebentar.');
            }

            const target = w / h;
            const src = v.videoWidth / v.videoHeight;
            let sw, sh, sx, sy;
            if (src > target) {
                sh = v.videoHeight; sw = sh * target; sx = (v.videoWidth - sw) / 2; sy = 0;
            } else {
                sw = v.videoWidth; sh = sw / target; sx = 0; sy = (v.videoHeight - sh) / 2;
            }

            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.filter = this.filter;
            if (this.facing === 'user') {
                ctx.translate(w, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);

            shots[i] = c;
            this.taken = this.taken.map((t, k) => (k === i ? true : t));

            this.flash = true;
            setTimeout(() => (this.flash = false), 160);
        },

        async start() {
            if (!this.ready || this.mode === 'shooting') return;
            this.mode = 'shooting';
            this.error = null;
            shots = Array(n).fill(null);
            this.taken = Array(n).fill(false);
            this.select(-1);

            try {
                for (let i = 0; i < n; i++) {
                    this.currentSlot = i;
                    this.draw(i);
                    await this.runCountdown();
                    this.capture(i);
                    this.draw(i);
                    await sleep(700);
                }
                this.currentSlot = 0;
                this.draw();
                this.mode = 'done';
            } catch (e) {
                console.error('Gagal memotret:', e);
                this.error = 'Gagal memotret: ' + e.message;
                this.countdown = null;
                this.mode = 'idle';
            }
        },

        async retake(i) {
            if (this.mode === 'shooting') return;
            this.mode = 'shooting';
            this.error = null;
            try {
                this.currentSlot = i;
                this.draw(i);
                await this.runCountdown();
                this.capture(i);
                this.draw();
            } catch (e) {
                console.error('Gagal ulang foto:', e);
                this.error = 'Gagal ulang foto: ' + e.message;
                this.countdown = null;
            }
            this.mode = 'done';
        },

        // ---------- stiker ----------
        async addSticker(item) {
            const s = await makeSticker(item, frame.canvas.w);
            s.x = frame.canvas.w / 2;
            s.y = frame.canvas.h / 2;
            placed.push(s);
            this.stickerCount = placed.length;
            this.select(placed.length - 1);
        },

        select(i) {
            this.selected = i;
            if (i >= 0) {
                this.selSize = Math.round(placed[i].size);
                this.selRot = placed[i].rot;
            }
            this.draw();
        },

        setSize() {
            if (this.selected < 0) return;
            placed[this.selected].size = Number(this.selSize);
            this.draw();
        },

        setRot() {
            if (this.selected < 0) return;
            placed[this.selected].rot = Number(this.selRot);
            this.draw();
        },

        removeSelected() {
            if (this.selected < 0) return;
            placed.splice(this.selected, 1);
            this.stickerCount = placed.length;
            this.select(-1);
        },

        clearStickers() {
            placed = [];
            this.stickerCount = 0;
            this.select(-1);
        },

        pt(e) {
            const c = this.$refs.preview;
            const r = c.getBoundingClientRect();
            return {
                x: ((e.clientX - r.left) / r.width) * c.width,
                y: ((e.clientY - r.top) / r.height) * c.height,
            };
        },

        down(e) {
            const { x, y } = this.pt(e);
            const i = hitSticker(placed, x, y);
            this.select(i);
            if (i >= 0) {
                drag = { dx: placed[i].x - x, dy: placed[i].y - y };
                e.currentTarget.setPointerCapture(e.pointerId);
            }
        },

        move(e) {
            if (!drag || this.selected < 0) return;
            const { x, y } = this.pt(e);
            placed[this.selected].x = x + drag.dx;
            placed[this.selected].y = y + drag.dy;
            this.draw();
        },

        up() {
            drag = null;
        },

        // ---------- hasil ----------
        download() {
            const c = document.createElement('canvas');
            c.width = frame.canvas.w;
            c.height = frame.canvas.h;
            const ctx = c.getContext('2d');
            renderFrame(ctx, frame, { shots, overlay: overlayImg });
            drawStickers(ctx, placed, -1);
            const a = document.createElement('a');
            a.href = c.toDataURL('image/png');
            a.download = `payboth-${frame.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.png`;
            a.click();
        },

        reset() {
            shots = Array(n).fill(null);
            placed = [];
            this.stickerCount = 0;
            this.taken = Array(n).fill(false);
            this.mode = 'idle';
            this.currentSlot = 0;
            this.selected = -1;
            this.draw();
        },
    };
};