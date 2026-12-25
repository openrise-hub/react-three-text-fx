export interface LedMarqueeBitmap {
  cols: number;
  rows: number;
  pixels: Uint8Array;
}

const FONT_HEIGHT = 7;
const GLYPH_WIDTH = 5;
const GLYPH_GAP = 1;

const BITMAP_FONT_5X7: Record<string, readonly string[]> = {
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "/": ["00001", "00010", "00100", "00100", "01000", "10000", "00000"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
};

const FALLBACK_GLYPH: readonly string[] = [
  "11111",
  "10001",
  "10101",
  "10001",
  "10101",
  "10001",
  "11111",
];

function wrapMod(value: number, mod: number): number {
  const remainder = value % mod;
  return remainder < 0 ? remainder + mod : remainder;
}

export function rasterizeMarqueeBitmap(text: string): LedMarqueeBitmap {
  const normalized = text.trim().toUpperCase() || "TEXT FX";
  const chars = Array.from(normalized);
  const stride = GLYPH_WIDTH + GLYPH_GAP;
  const trailingGap = 4;
  const cols = chars.length * stride + trailingGap;
  const pixels = new Uint8Array(cols * FONT_HEIGHT);

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const glyph = BITMAP_FONT_5X7[ch] ?? FALLBACK_GLYPH;
    const xOffset = i * stride;
    for (let y = 0; y < FONT_HEIGHT; y += 1) {
      const rowBits = glyph[y];
      const rowBase = y * cols;
      for (let x = 0; x < GLYPH_WIDTH; x += 1) {
        if (rowBits[x] === "1") {
          pixels[rowBase + xOffset + x] = 1;
        }
      }
    }
  }

  return { cols, rows: FONT_HEIGHT, pixels };
}

export function sampleLedGridFrame(
  bitmap: LedMarqueeBitmap,
  viewCols: number,
  viewRows: number,
  scrollColumn: number,
): Float32Array {
  const safeCols = Math.max(1, Math.floor(Number.isFinite(viewCols) ? viewCols : 36));
  const safeRows = Math.max(1, Math.floor(Number.isFinite(viewRows) ? viewRows : 9));
  const frame = new Float32Array(safeCols * safeRows);

  if (bitmap.cols <= 0 || bitmap.rows <= 0 || bitmap.pixels.length === 0) {
    return frame;
  }

  const safeScroll = Number.isFinite(scrollColumn) ? Math.floor(scrollColumn) : 0;
  const yStart = Math.floor((safeRows - bitmap.rows) * 0.5);

  for (let vy = 0; vy < safeRows; vy += 1) {
    const by = vy - yStart;
    if (by < 0 || by >= bitmap.rows) {
      continue;
    }
    const bitmapRowBase = by * bitmap.cols;
    const frameRowBase = vy * safeCols;
    for (let vx = 0; vx < safeCols; vx += 1) {
      const bx = wrapMod(vx + safeScroll, bitmap.cols);
      frame[frameRowBase + vx] = bitmap.pixels[bitmapRowBase + bx] ? 1 : 0;
    }
  }

  return frame;
}
