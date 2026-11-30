import { renderFrame, loadImage, fontsReady } from './frame-renderer';

export default (frames) => ({
    frames,
    current: 0,
    fading: false,

    get active() {
        return this.frames[this.current];
    },

    async init() {
        await fontsReady();
        await this.$nextTick();

        const thumbs = this.$root.querySelectorAll('[data-thumb]');
        // tiap thumbnail berdiri sendiri, satu error tidak menghentikan yang lain
        await Promise.all(this.frames.map((f, i) => this.paint(thumbs[i], f)));
        await this.paint(this.$refs.main, this.active);
    },

    async paint(canvas, frame) {
        if (!canvas) return;
        try {
            canvas.width = frame.canvas.w;
            canvas.height = frame.canvas.h;
            const overlay = frame.overlay_url ? await loadImage(frame.overlay_url).catch(() => null) : null;
            renderFrame(canvas.getContext('2d'), frame, { overlay });
        } catch (e) {
            console.error(`Gagal render frame ${frame.id} (${frame.name}):`, e);
        }
    },

    async select(i) {
        if (i === this.current) return;
        this.fading = true;
        await new Promise((r) => setTimeout(r, 120));
        this.current = i;
        await this.paint(this.$refs.main, this.active);
        this.fading = false;
    },

    next() { this.select((this.current + 1) % this.frames.length); },
    prev() { this.select((this.current - 1 + this.frames.length) % this.frames.length); },
});