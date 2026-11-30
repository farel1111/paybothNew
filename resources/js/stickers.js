import { loadImage } from './frame-renderer';

export async function makeSticker(item, canvasW) {
    const s = { kind: item.kind, value: item.value, img: null, x: 0, y: 0, size: canvasW * 0.22, rot: 0 };
    if (item.kind === 'img') s.img = await loadImage(item.value);
    return s;
}

export function drawStickers(ctx, list, selected = -1) {
    list.forEach((s, i) => {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate((s.rot * Math.PI) / 180);

        let bw = s.size, bh = s.size;

        if (s.kind === 'img') {
            const r = s.img.width / s.img.height;
            bw = r >= 1 ? s.size : s.size * r;
            bh = r >= 1 ? s.size / r : s.size;
            ctx.drawImage(s.img, -bw / 2, -bh / 2, bw, bh);
        } else {
            ctx.font = `${s.size * 0.85}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(s.value, 0, 0);
        }

        if (i === selected) {
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = Math.max(3, s.size * 0.03);
            ctx.setLineDash([s.size * 0.08, s.size * 0.05]);
            ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        }
        ctx.restore();
    });
}

export function hitSticker(list, x, y) {
    for (let i = list.length - 1; i >= 0; i--) {
        if (Math.hypot(x - list[i].x, y - list[i].y) <= list[i].size / 2) return i;
    }
    return -1;
}