import QRCode from "qrcode";

export const SIZES = {
  a6: { label: "Masa kartı (A6)", w: 105, h: 148 },
  a5: { label: "Büyük stand (A5)", w: 148, h: 210 },
  sticker: { label: "Etiket (10×10 cm)", w: 100, h: 100 },
};
export const THEMES = {
  night: { label: "Koyu kahve", bg: "#1d120c", glow: "#5a371f", text: "#faf5ee", accent: "#f0c27b" },
  cream: { label: "Krem", bg: "#faf5ee", glow: "#f0e0c4", text: "#3b2a20", accent: "#a86a34" },
  terracotta: { label: "Kiremit", bg: "#8c3f2b", glow: "#b4593b", text: "#fff6ea", accent: "#ffd79a" },
};
export type SizeKey = keyof typeof SIZES;
export type ThemeKey = keyof typeof THEMES;

const SERIF = '"Playfair Display Variable", Georgia, serif';
const SCRIPT = '"Dancing Script Variable", cursive';
const SANS = '"Manrope Variable", sans-serif';
const px = (mm: number) => Math.round((mm / 25.4) * 300);

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export type PosterOptions = {
  url: string;
  brand: string;
  title: string;
  note: string;
  size: SizeKey;
  theme: ThemeKey;
  table?: number;
};

// Baski kalitesinde (300 dpi) afis uretir.
export async function drawPoster(o: PosterOptions): Promise<string> {
  const sample = `${o.brand} ${o.title} ${o.note} ğüşıöçĞÜŞİÖÇ Masa 0123456789`;
  await Promise.all(
    [`700 40px ${SERIF}`, `700 40px ${SCRIPT}`, `600 40px ${SANS}`].map((font) => document.fonts.load(font, sample))
  );

  const size = SIZES[o.size];
  const theme = THEMES[o.theme];
  const W = px(size.w);
  const H = px(size.h);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const square = o.size === "sticker";
  const u = W / 100;

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 0.8);
  glow.addColorStop(0, theme.glow);
  glow.addColorStop(1, theme.bg);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = u * 0.5;
  ctx.beginPath();
  ctx.roundRect(u * 4, u * 4, W - u * 8, H - u * 8, u * 4);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = theme.text;
  ctx.font = `700 ${u * (square ? 8 : 13)}px ${SERIF}`;
  ctx.fillText(o.brand, W / 2, u * (square ? 12 : 18));

  ctx.fillStyle = theme.accent;
  const titleSize = u * (square ? 5.6 : 8.4);
  ctx.font = `700 ${titleSize}px ${SCRIPT}`;
  const lines = wrap(ctx, o.title, W * 0.82);
  let y = u * (square ? 20 : 33);
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += titleSize * 1.12;
  }

  // QR kutusu: beyaz zemin + koyu moduller (okunabilirlik icin).
  const bottom = square ? u * 14 : u * 30;
  const top = y - titleSize * 0.4;
  const box = Math.min(W * (square ? 0.6 : 0.72), H - bottom - top);
  const bx = (W - box) / 2;
  const by = top + (H - bottom - top - box) / 2;
  ctx.fillStyle = "#fffdf9";
  ctx.beginPath();
  ctx.roundRect(bx, by, box, box, box * 0.08);
  ctx.fill();

  const qr = QRCode.create(o.url, { errorCorrectionLevel: "H" });
  const count = qr.modules.size;
  const cell = Math.floor((box * 0.86) / count);
  const offset = (box - cell * count) / 2;
  ctx.fillStyle = "#1d120c";
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count; col++)
      if (qr.modules.get(row, col)) ctx.fillRect(Math.round(bx + offset + col * cell), Math.round(by + offset + row * cell), cell, cell);

  // Ortadaki kucuk amblem (hata duzeltme H seviyesi bunu tolere eder).
  const badge = cell * count * 0.17;
  ctx.fillStyle = "#fffdf9";
  ctx.beginPath();
  ctx.arc(W / 2, by + box / 2, badge / 2 + cell, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3b2a20";
  ctx.beginPath();
  ctx.arc(W / 2, by + box / 2, badge / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f0c27b";
  ctx.font = `700 ${badge * 0.62}px ${SERIF}`;
  ctx.fillText(o.brand.charAt(0), W / 2, by + box / 2 + badge * 0.03);

  ctx.fillStyle = theme.text;
  if (square) {
    ctx.font = `600 ${u * 3.4}px ${SANS}`;
    ctx.fillText(o.table ? `Masa ${o.table}` : o.note, W / 2, H - u * 10, W * 0.82);
  } else {
    ctx.font = `600 ${u * 3.8}px ${SANS}`;
    ctx.fillText(o.note, W / 2, H - u * 21, W * 0.84);
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${u * 4.2}px ${SANS}`;
    ctx.fillText("🎁  🎬  🍿  ☕", W / 2, H - u * 13);
    if (o.table) {
      ctx.fillStyle = theme.text;
      ctx.font = `700 ${u * 4}px ${SERIF}`;
      ctx.fillText(`Masa ${o.table}`, W / 2, H - u * 7.5);
    }
  }
  return canvas.toDataURL("image/png");
}
