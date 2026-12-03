const FONT = 'Fredoka, system-ui, sans-serif';

export const fontsReady = () => document.fonts.load('700 64px Fredoka').catch(() => {});

export const loadImage = (src) =>
    new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
    });

// angka acak konsisten, supaya preview dan hasil download identik
const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const poly = (c, pts) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
};

/* ---------- bentuk dasar ---------- */
const shapes = {
    dot: (c, x, y, r) => { c.beginPath(); c.arc(x, y, r * 0.6, 0, Math.PI * 2); c.fill(); },
    star: (c, x, y, r) => {
        const p = [];
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
            p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
        }
        poly(c, p);
    },
    heart: (c, x, y, r) => {
        c.beginPath();
        c.moveTo(x, y + r * 0.9);
        c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.4, x, y - r * 0.5);
        c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
        c.fill();
    },
    bolt: (c, x, y, r) =>
        poly(c, [[x + r * 0.2, y - r], [x - r * 0.6, y + r * 0.1], [x - r * 0.05, y + r * 0.1],
                 [x - r * 0.2, y + r], [x + r * 0.6, y - r * 0.15], [x + r * 0.05, y - r * 0.15]]),
    cloud: (c, x, y, r) => {
        [[-0.5, 0.1, 0.5], [0, -0.2, 0.65], [0.5, 0.1, 0.5]].forEach(([dx, dy, rr]) => {
            c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); c.fill();
        });
        c.fillRect(x - r * 0.5, y + r * 0.1, r, r * 0.5);
    },
    paw: (c, x, y, r) => {
        c.beginPath(); c.ellipse(x, y + r * 0.3, r * 0.5, r * 0.4, 0, 0, Math.PI * 2); c.fill();
        [[-0.6, -0.2], [-0.2, -0.6], [0.2, -0.6], [0.6, -0.2]].forEach(([dx, dy]) => {
            c.beginPath(); c.arc(x + dx * r, y + dy * r, r * 0.2, 0, Math.PI * 2); c.fill();
        });
    },
};

const sparkle = (c, x, y, r) => {
    const p = [];
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2, rr = i % 2 ? r * 0.2 : r;
        p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(c, p);
};

function pattern(ctx, type, color, w, h) {
    const step = w / 7, draw = shapes[type] || shapes.dot;
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = color;
    for (let row = 0, y = 0; y < h + step; row++, y += step)
        for (let x = (row % 2) * (step / 2); x < w + step; x += step) draw(ctx, x, y, step * 0.2);
    ctx.restore();
}

/* ---------- dekorasi latar per gaya ---------- */
const bg = {
    racing(c, w, h) {
        c.save();
        c.fillStyle = '#fff';
        c.globalAlpha = 0.07;
        for (let i = -2; i < 10; i++) {
            c.beginPath();
            c.moveTo(i * w * 0.18, 0); c.lineTo(i * w * 0.18 + w * 0.08, 0);
            c.lineTo(i * w * 0.18 - w * 0.5 + w * 0.08, h); c.lineTo(i * w * 0.18 - w * 0.5, h);
            c.fill();
        }
        c.restore();
        const sq = w * 0.04, y0 = h - w * 0.085, x0 = w * 0.04;
        c.save();
        c.beginPath(); c.rect(x0, y0, w * 0.92, sq * 2); c.clip();
        for (let r = 0; r < 2; r++)
            for (let i = 0; i < 24; i++) {
                c.fillStyle = (i + r) % 2 ? '#111' : '#fff';
                c.fillRect(x0 + i * sq, y0 + r * sq, sq, sq);
            }
        c.restore();
    },
    skyline(c, w, h) {
        c.save();
        c.globalAlpha = 0.9;
        c.fillStyle = '#fde68a';
        c.beginPath(); c.arc(w * 0.78, h * 0.2, w * 0.16, 0, Math.PI * 2); c.fill();
        c.restore();
        const r = rng(7);
        c.save();
        c.fillStyle = 'rgba(12,30,60,.35)';
        let x = w * 0.03;
        while (x < w * 0.97) {
            const bw = w * (0.05 + r() * 0.06), bh = h * (0.05 + r() * 0.08);
            c.fillRect(x, h * 0.97 - bh, bw, bh);
            x += bw + w * 0.004;
        }
        c.restore();
    },
    film(c, w, h) {
        c.save();
        c.fillStyle = 'rgba(0,0,0,.28)';
        c.fillRect(w * 0.02, w * 0.02, w * 0.07, h - w * 0.04);
        c.fillRect(w * 0.91, w * 0.02, w * 0.07, h - w * 0.04);
        c.fillStyle = 'rgba(255,255,255,.85)';
        const n = Math.round(h / (w * 0.06));
        for (let i = 0; i < n; i++) {
            const y = w * 0.04 + i * ((h - w * 0.08) / n);
            [w * 0.035, w * 0.925].forEach((x) => {
                c.beginPath(); c.roundRect(x, y, w * 0.04, w * 0.03, w * 0.008); c.fill();
            });
        }
        c.restore();
    },
    neon(c, w, h, t) {
        const r = rng(3);
        c.save();
        c.fillStyle = t.accent;
        c.shadowColor = t.accent;
        c.shadowBlur = w * 0.03;
        for (let i = 0; i < 26; i++) {
            c.globalAlpha = 0.25 + r() * 0.6;
            sparkle(c, r() * w, r() * h, w * (0.008 + r() * 0.022));
        }
        c.restore();
    },
    ribbon() {},
    toy() {},
    pitch(c, w, h) {
        c.save();
        const bands = 10;
        for (let i = 0; i < bands; i++) {
            c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)';
            c.fillRect(0, (i * h) / bands, w, h / bands);
        }
        c.strokeStyle = 'rgba(255,255,255,.28)';
        c.lineWidth = w * 0.008;
        c.beginPath(); c.moveTo(w * 0.03, h * 0.5); c.lineTo(w * 0.97, h * 0.5); c.stroke();
        c.beginPath(); c.arc(w / 2, h * 0.5, w * 0.2, 0, Math.PI * 2); c.stroke();
        c.restore();
    },
};

/* ---------- dekorasi depan per gaya ---------- */
const tape = (c, x, y, w, h, rot, color = 'rgba(255,255,255,.55)') => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.fillStyle = color;
    c.shadowColor = 'rgba(0,0,0,.18)';
    c.shadowBlur = w * 0.1;
    c.fillRect(-w / 2, -h / 2, w, h);
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = Math.max(1, h * 0.06);
    for (let i = -w / 2 + h * 0.5; i < w / 2; i += h * 0.5) {
        c.beginPath(); c.moveTo(i, -h / 2); c.lineTo(i + h * 0.3, h / 2); c.stroke();
    }
    c.restore();
};

const bow = (c, x, y, s, color) => {
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.strokeStyle = 'rgba(0,0,0,.18)';
    c.lineWidth = s * 0.05;
    c.shadowColor = 'rgba(0,0,0,.25)';
    c.shadowBlur = s * 0.2;
    [-1, 1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(s * 0.5, -s * 0.7, s * 1.2, -s * 0.5, s * 1.1, 0);
        c.bezierCurveTo(s * 1.2, s * 0.5, s * 0.5, s * 0.7, 0, 0);
        c.fill(); c.stroke();
        c.restore();
    });
    c.beginPath(); c.arc(0, 0, s * 0.28, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
};

const ball = (c, x, y, r) => {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = r * 0.4; c.shadowOffsetY = r * 0.15;
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#111'; c.strokeStyle = '#111'; c.lineWidth = r * 0.06;
    const pent = (rad) => Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return [x + Math.cos(a) * rad, y + Math.sin(a) * rad];
    });
    poly(c, pent(r * 0.34));
    pent(r * 0.34).forEach(([px, py], i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        c.beginPath(); c.moveTo(px, py);
        c.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); c.stroke();
        poly(c, [
            [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9],
            [x + Math.cos(a + 0.35) * r * 0.62, y + Math.sin(a + 0.35) * r * 0.62],
            [x + Math.cos(a - 0.35) * r * 0.62, y + Math.sin(a - 0.35) * r * 0.62],
        ]);
    });
    c.restore();
};

const fg = {
    toy(c, w, h, t, slots = []) {
        slots.forEach((s) => {
            tape(c, s.x + s.w * 0.12, s.y, w * 0.12, w * 0.04, -0.5, 'rgba(250,204,21,.8)');
            tape(c, s.x + s.w * 0.88, s.y, w * 0.12, w * 0.04, 0.5, 'rgba(244,114,182,.8)');
        });
        c.fillStyle = '#facc15';
        sparkle(c, w * 0.92, h * 0.94, w * 0.05);
        sparkle(c, w * 0.08, h * 0.05, w * 0.035);
    },
    skyline(c, w, h, t, slots = []) {
        slots.forEach((s) => tape(c, s.x + s.w / 2, s.y, w * 0.14, w * 0.04, 0.04, 'rgba(255,255,255,.6)'));
    },
    ribbon(c, w, h, t, slots = []) {
        bow(c, w * 0.5, h * 0.012, w * 0.07, t.accent);
        slots.forEach((s) => tape(c, s.x, s.y, w * 0.1, w * 0.035, -0.7, 'rgba(255,255,255,.6)'));
    },
    pitch(c, w, h) {
        ball(c, w * 0.88, h * 0.925, w * 0.07);
        ball(c, w * 0.12, h * 0.07, w * 0.04);
    },
    racing(c, w, h) {
        c.fillStyle = '#facc15';
        c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = w * 0.02;
        shapes.bolt(c, w * 0.9, h * 0.04, w * 0.07);
    },
    film() {},
    neon() {},
};

/* ---------- grain kertas ---------- */
function grain(c, w, h) {
    const r = rng(11), n = Math.round((w * h) / 700);
    c.save();
    for (let i = 0; i < n; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';
        c.fillRect(r() * w, r() * h, 1.5, 1.5);
    }
    c.restore();
}

/**
 * Gambar frame lengkap. opts: shots[], overlay, highlight, placeholders
 */
export function renderFrame(ctx, frame, opts = {}) {
    const { shots = [], overlay = null, highlight = -1, placeholders = true } = opts;
    const { w, h } = frame.canvas;
    const t = frame.theme;
    const style = frame.style || 'toy';

    // dekorasi yang error dilewati, foto tetap bisa diambil
    const safe = (name, fn) => {
        ctx.save();
        try { fn(); } catch (e) { console.error(`Dekorasi "${name}" gagal:`, e); }
        ctx.restore();
    };

    const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, t.from);
    g.addColorStop(1, t.to);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    pattern(ctx, t.pattern.type, t.pattern.color, w, h);
    safe('bg-' + style, () => (bg[style] || (() => {}))(ctx, w, h, t));

    // garis tepi ganda
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = w * 0.01;
    ctx.beginPath(); ctx.roundRect(w * 0.02, w * 0.02, w * 0.96, h - w * 0.04, w * 0.035); ctx.stroke();
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = w * 0.004;
    ctx.beginPath(); ctx.roundRect(w * 0.036, w * 0.036, w * 0.928, h - w * 0.072, w * 0.025); ctx.stroke();
    ctx.globalAlpha = 1;

    // slot foto bergaya polaroid
    const px = frame.slots.map((s) => ({
        x: (s.x / 100) * w, y: (s.y / 100) * h, w: (s.w / 100) * w, h: (s.h / 100) * h,
    }));
    const b = w * 0.014;

    px.forEach((s, i) => {
        const r = Math.min(s.w, s.h) * 0.03;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.35)';
        ctx.shadowBlur = w * 0.025;
        ctx.shadowOffsetY = w * 0.01;
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath(); ctx.roundRect(s.x - b, s.y - b, s.w + b * 2, s.h + b * 2, r + b * 0.6); ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, r); ctx.clip();
        if (shots[i]) {
            ctx.drawImage(shots[i], s.x, s.y, s.w, s.h);
            const v = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, s.h * 0.35, s.x + s.w / 2, s.y + s.h / 2, s.h * 0.85);
            v.addColorStop(0, 'rgba(0,0,0,0)');
            v.addColorStop(1, 'rgba(0,0,0,.18)');
            ctx.fillStyle = v;
            ctx.fillRect(s.x, s.y, s.w, s.h);
        } else {
            ctx.fillStyle = 'rgba(255,255,255,.6)';
            ctx.fillRect(s.x, s.y, s.w, s.h);
            if (placeholders) {
                ctx.fillStyle = 'rgba(0,0,0,.25)';
                ctx.font = `700 ${Math.min(s.w, s.h) * 0.28}px ${FONT}`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(i + 1, s.x + s.w / 2, s.y + s.h / 2);
            }
        }
        ctx.restore();

        if (i === highlight) {
            ctx.save();
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = w * 0.014;
            ctx.setLineDash([w * 0.03, w * 0.02]);
            ctx.beginPath(); ctx.roundRect(s.x - b, s.y - b, s.w + b * 2, s.h + b * 2, r + b); ctx.stroke();
            ctx.restore();
        }
    });

    safe('fg-' + style, () => (fg[style] || (() => {}))(ctx, w, h, t, px));

    // caption
    if (frame.caption) {
        const cy = (frame.caption.y / 100) * h;
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (style === 'film') {
            ctx.font = `600 ${w * 0.04}px ui-monospace, monospace`;
            ctx.fillStyle = '#c2410c';
            const d = new Date();
            ctx.fillText(`${frame.caption.text}  ·  ${d.getDate()}.${d.getMonth() + 1}.${String(d.getFullYear()).slice(2)}`, w / 2, cy);
        } else {
            ctx.font = `700 ${w * 0.075}px ${FONT}`;
            ctx.lineJoin = 'round';
            ctx.lineWidth = w * 0.012;
            ctx.strokeStyle = 'rgba(0,0,0,.22)';
            ctx.strokeText(frame.caption.text, w / 2, cy + w * 0.005);
            ctx.fillStyle = t.text;
            ctx.fillText(frame.caption.text, w / 2, cy);
        }
        ctx.restore();
    }

    grain(ctx, w, h);
    if (overlay) ctx.drawImage(overlay, 0, 0, w, h);
}