import { renderFrame, loadImage, fontsReady } from './frame-renderer';

export default (frames) => ({
    async init() {
        await fontsReady();
        await this.$nextTick();

        const canvases = this.$root.querySelectorAll('canvas[data-frame]');

        await Promise.all(
            [...canvases].map(async (c) => {
                const f = frames.find((x) => x.id == c.dataset.frame);
                if (!f) return;
                try {
                    c.width = f.canvas.w;
                    c.height = f.canvas.h;
                    const overlay = f.overlay_url ? await loadImage(f.overlay_url).catch(() => null) : null;
                    renderFrame(c.getContext('2d'), f, { overlay, placeholders: false });
                } catch (e) {
                    console.error(`Gagal render frame ${f.id} (${f.name}):`, e);
                }
            })
        );
    },
});