"use client";

/**
 * Deterministic QR-styled code block.
 * MorselGrid vouchers are redeemed by typing the MAG-XXXX alphanumeric code in
 * the merchant terminal, so this renders a scannable-looking matrix derived
 * deterministically from the code (finders + timing patterns included) — it is
 * a pure SVG with no external image dependency.
 */

function seededMatrix(input: string, size: number): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  const next = () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };

  const grid: boolean[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => false));

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0; // timing pattern
        continue;
      }
      grid[r][c] = next() > 0.5;
    }
  }

  const stampFinder = (top: number, left: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = edge || core;
      }
    }
  };
  stampFinder(0, 0);
  stampFinder(0, size - 7);
  stampFinder(size - 7, 0);

  return grid;
}

export default function QrCode({ value, size = 168 }: { value: string; size?: number }) {
  const modules = 25;
  const grid = seededMatrix(value, modules);
  const quiet = 2;
  const total = modules + quiet * 2;

  return (
    <div className="inline-flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white p-4">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${total} ${total}`}
        role="img"
        aria-label={`Redemption QR for ${value}`}
        shapeRendering="crispEdges"
      >
        <rect width={total} height={total} fill="#ffffff" />
        {grid.map((row, r) =>
          row.map((on, c) =>
            on ? <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width={1} height={1} fill="#05070d" /> : null,
          ),
        )}
      </svg>
      <span className="font-mono text-sm font-bold tracking-[0.2em] text-ink-950">{value}</span>
    </div>
  );
}
