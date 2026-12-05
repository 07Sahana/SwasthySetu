import React from 'react';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
}

export const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({
  value,
  size = 132,
  label,
}) => {
  // Deterministic 15x15 matrix seeded from the token/QR string
  const grid = 15;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinderCell = (r: number, c: number) => {
    const inTopLeft = r < 4 && c < 4;
    const inTopRight = r < 4 && c >= grid - 4;
    const inBottomLeft = r >= grid - 4 && c < 4;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= grid - 4 ? r - (grid - 4) : r;
    const lc = c >= grid - 4 ? c - (grid - 4) : c;
    if (lr === 0 || lr === 3 || lc === 0 || lc === 3) return true;
    if (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2) return true;
    return false;
  };

  const cells: { r: number; c: number; filled: boolean }[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const finder = isFinderCell(r, c);
      if (finder !== null) {
        cells.push({ r, c, filled: finder });
      } else {
        const bitSeed = Math.abs((hash ^ (r * 31 + c * 17)) * 2654435761) % 10;
        cells.push({ r, c, filled: bitSeed < 5 });
      }
    }
  }

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${grid} ${grid}`}
        role="img"
        aria-label={`QR Pass ${value}`}
        className="rounded-sm bg-white"
      >
        <rect width={grid} height={grid} fill="#FFFFFF" />
        {cells.map(
          (cell) =>
            cell.filled && (
              <rect
                key={`${cell.r}-${cell.c}`}
                x={cell.c}
                y={cell.r}
                width={0.9}
                height={0.9}
                fill="#0F2942"
              />
            )
        )}
      </svg>
      <span className="mt-2 font-mono text-xs font-medium tracking-wider text-slate-700 tabular-nums">
        {value}
      </span>
      {label && <span className="mt-0.5 text-[11px] text-slate-500">{label}</span>}
    </div>
  );
};
