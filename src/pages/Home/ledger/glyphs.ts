// w x h is one letter, s the stroke thickness, cut the corner chamfer; all in pixels.
const OSK = {
  wide: { w: 20, h: 30, s: 5, cut: 2 },
  narrow: { w: 9, h: 15, s: 2, cut: 1 },
};

export interface Slot {
  letter: number;
  x: number;
  y: number;
}

function drawOsk({ w, h, s, cut }: { w: number; h: number; s: number; cut: number }) {
  const right = w - 1, bottom = h - 1, middle = bottom / 2;
  const midTop = Math.ceil((h - s) / 2), midBottom = midTop + s - 1;
  const corner = (x: number, y: number, left: boolean, top: boolean) => (left ? x : right - x) + (top ? y : bottom - y) < cut;
  const anyCorner = (x: number, y: number) => corner(x, y, true, true) || corner(x, y, false, true) || corner(x, y, true, false) || corner(x, y, false, false);
  const bar = (y: number) => y < s || y > bottom - s;
  const shapes = [
    (x: number, y: number) => (bar(y) || x < s || x > right - s) && !anyCorner(x, y),
    (x: number, y: number) => {
      const inMiddle = y >= midTop && y <= midBottom;
      const inStem = y < midTop ? x < s : x > right - s;
      const innerCut = x + (midBottom - y) < cut || right - x + (y - midTop) < cut;
      return (bar(y) || inStem || inMiddle) && !(inMiddle && innerCut) && !anyCorner(x, y);
    },
    (x: number, y: number) => {
      const start = Math.round(s - 1 + (Math.abs(y - middle) / middle) * (w - s - s));
      return x < s || (x >= start && x < start + s + 1);
    },
  ];
  const pixels: Slot[] = shapes.flatMap((inside, letter) =>
    Array.from({ length: w * h }, (_, k) => ({ x: k % w, y: Math.floor(k / w) }))
      .filter(({ x, y }) => inside(x, y))
      .map(({ x, y }) => ({ letter, x, y })));
  return { w, h, pixels: pixels.sort((a, b) => a.letter - b.letter || a.x - b.x || a.y - b.y) };
}

export const osk = (size: keyof typeof OSK) => drawOsk(OSK[size]);
