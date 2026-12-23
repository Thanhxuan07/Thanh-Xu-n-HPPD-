export interface HeartTileSlot {
  /** Center X in percentage (0..100) of container */
  x: number;
  /** Center Y in percentage (0..100) of container */
  y: number;
  /** Square tile width/height in percentage of container width */
  size: number;
  /** Entrance delay index */
  index: number;
  /** Scattered start offset for fly-in animation */
  startX: number;
  startY: number;
  startRotate: number;
}

/**
 * Classic implicit heart equation:
 * (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
 * Coordinates oriented with y upward (y=+1.2 at top lobes, y=-1.05 at bottom tip).
 */
function heartImplicit(x: number, y: number): number {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

/** Exact handcrafted symmetric heart grids for crisp small/medium photo counts */
const PRESET_GRIDS: Array<{ rows: number[][]; cols: number; total: number }> = [
  {
    total: 11,
    cols: 5,
    rows: [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  {
    total: 14,
    cols: 6,
    rows: [
      [0, 1, 0, 0, 1, 0],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0],
    ],
  },
  {
    total: 16,
    cols: 5,
    rows: [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  {
    total: 20,
    cols: 7,
    rows: [
      [0, 1, 1, 0, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ],
  },
  {
    total: 27,
    cols: 7,
    rows: [
      [0, 1, 1, 0, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ],
  },
  {
    total: 37,
    cols: 9,
    rows: [
      [0, 1, 1, 0, 0, 0, 1, 1, 0],
      [1, 1, 1, 1, 0, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0],
    ],
  },
];

// Deterministic pseudo-random for stable fly-in directions
function seeded(i: number, salt: number): number {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function finalizeSlots(raw: Array<{ x: number; y: number }>, size: number): HeartTileSlot[] {
  return raw.map((pt, index) => ({
    x: pt.x,
    y: pt.y,
    size,
    index,
    startX: (seeded(index, 1) - 0.5) * 420,
    startY: (seeded(index, 2) - 0.5) * 320,
    startRotate: (seeded(index, 3) - 0.5) * 38,
  }));
}

/**
 * Generates symmetric, non-overlapping photo heart coordinates for ANY count >= 1.
 */
export function computeHeartSlots(count: number): HeartTileSlot[] {
  if (count <= 0) return [];

  if (count === 1) {
    return finalizeSlots([{ x: 50, y: 48 }], 38);
  }

  // Exact hand-tuned small silhouettes (2..9)
  const smallMap: Record<number, { pts: Array<[number, number]>; size: number }> = {
    2: {
      size: 28,
      pts: [
        [34, 48],
        [66, 48],
      ],
    },
    3: {
      size: 26,
      pts: [
        [34, 38],
        [66, 38],
        [50, 62],
      ],
    },
    4: {
      size: 23,
      pts: [
        [36, 34],
        [64, 34],
        [36, 62],
        [64, 62],
      ],
    },
    5: {
      size: 21,
      pts: [
        [36, 32],
        [64, 32],
        [24, 52],
        [76, 52],
        [50, 70],
      ],
    },
    6: {
      size: 19.5,
      pts: [
        [37, 29],
        [63, 29],
        [24, 48],
        [50, 48],
        [76, 48],
        [50, 70],
      ],
    },
    7: {
      size: 18.5,
      pts: [
        [34, 27],
        [66, 27],
        [22, 46],
        [41, 46],
        [59, 46],
        [78, 46],
        [50, 69],
      ],
    },
    8: {
      size: 17.5,
      pts: [
        [33, 26],
        [67, 26],
        [21, 45],
        [40, 45],
        [60, 45],
        [79, 45],
        [36, 65],
        [64, 65],
      ],
    },
    9: {
      size: 17,
      pts: [
        [32, 26],
        [68, 26],
        [20, 44],
        [40, 44],
        [60, 44],
        [80, 44],
        [34, 63],
        [66, 63],
        [50, 78],
      ],
    },
  };

  if (smallMap[count]) {
    const entry = smallMap[count];
    return finalizeSlots(
      entry.pts.map(([x, y]) => ({ x, y })),
      entry.size
    );
  }

  // Exact preset check for iconic balanced rows
  if (count === 16) {
    const rows = [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ];
    return gridToSlots(rows, 5, count);
  }

  for (const preset of PRESET_GRIDS) {
    if (preset.total === count && count !== 16) {
      return gridToSlots(preset.rows, preset.cols, count);
    }
  }

  // General high-quality parametric heart grid sampler for any arbitrary count
  // Pick smallest symmetric implicit-heart grid with >= count cells
  let bestCols = 7;
  let bestCells: Array<{ row: number; col: number; x: number; y: number; dist: number }> = [];

  for (let cols = 5; cols <= 13; cols += 2) {
    const rows = cols;
    const cells: Array<{ row: number; col: number; x: number; y: number; dist: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Map grid center to implicit heart space
        const nx = ((c + 0.5) / cols - 0.5) * 2.58;
        const ny = (0.5 - (r + 0.5) / rows) * 2.45 + 0.12;
        const val = heartImplicit(nx, ny);
        if (val <= 0.12) {
          cells.push({
            row: r,
            col: c,
            x: (c + 0.5) / cols,
            y: (r + 0.5) / rows,
            dist: val,
          });
        }
      }
    }
    if (cells.length >= count) {
      bestCols = cols;
      bestCells = cells;
      break;
    }
  }

  // Trim excess cells symmetrically (prefer removing outermost corners farthest inside/outside boundary)
  if (bestCells.length > count) {
    bestCells.sort((a, b) => a.dist - b.dist || Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
    bestCells = bestCells.slice(0, count);
  }

  // Sort nicely top-to-bottom, left-to-right for poetic wave entrance animation
  bestCells.sort((a, b) => a.row - b.row || a.col - b.col);

  // Normalize bounding box to occupy 86% width, 84% height centered in container
  const minX = Math.min(...bestCells.map((c) => c.x));
  const maxX = Math.max(...bestCells.map((c) => c.x));
  const minY = Math.min(...bestCells.map((c) => c.y));
  const maxY = Math.max(...bestCells.map((c) => c.y));
  const spanX = Math.max(0.2, maxX - minX);
  const spanY = Math.max(0.2, maxY - minY);

  const cellStepPct = Math.min(78 / Math.max(1, bestCols - 1), 16.5);
  const tileSize = Math.max(6.2, Math.min(16, cellStepPct * 0.86));

  const paddingX = tileSize * 0.65 + 4;
  const paddingY = tileSize * 0.65 + 4;
  const availW = 100 - paddingX * 2;
  const availH = 100 - paddingY * 2;

  const pts = bestCells.map((c) => ({
    x: paddingX + ((c.x - minX) / spanX) * availW,
    y: paddingY + ((c.y - minY) / spanY) * availH,
  }));

  return finalizeSlots(pts, tileSize);
}

function gridToSlots(rows: number[][], cols: number, _count: number): HeartTileSlot[] {
  const numRows = rows.length;
  const stepX = 82 / cols;
  const stepY = 82 / Math.max(cols * 0.92, numRows);
  const step = Math.min(stepX, stepY);
  const tileSize = step * 0.87;
  const gridW = cols * step;
  const gridH = numRows * step;
  const startX = (100 - gridW) / 2;
  const startY = (100 - gridH) / 2;

  const pts: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rows[r][c] === 1) {
        pts.push({
          x: startX + (c + 0.5) * step,
          y: startY + (r + 0.5) * step,
        });
      }
    }
  }
  return finalizeSlots(pts, tileSize);
}

/** Placeholder slots shown before creator uploads real photos */
export const DEFAULT_DEMO_HEART_COUNT = 20;
