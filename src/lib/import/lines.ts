// Turns positioned PDF text into lines in reading order.
export type TextItem = { str: string; x: number; y: number; width: number; fontSize: number };
export type Line = { text: string; size: number };

type Row = Line & { x: number; end: number; y: number };

function toRows(items: TextItem[]): Row[] {
  const sorted = items.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: TextItem[][] = [];
  for (const item of sorted) {
    const group = groups.at(-1);
    if (group && Math.abs(group[0].y - item.y) < Math.max(2, item.fontSize * 0.35)) group.push(item);
    else groups.push([item]);
  }
  return groups.map((group) => {
    group.sort((a, b) => a.x - b.x);
    let text = "";
    let end = group[0].x;
    for (const item of group) {
      const gap = item.x - end;
      if (text && gap > item.fontSize * 2.5) text += "   "; // a wide gap separates, for example, a title from its dates
      else if (text && gap > item.fontSize * 0.15 && !/\s$/.test(text) && !/^\s/.test(item.str)) text += " ";
      text += item.str;
      end = item.x + item.width;
    }
    return { text: text.trim(), size: Math.max(...group.map((i) => i.fontSize)), x: group[0].x, end, y: group[0].y };
  });
}

/** Finds the x position of an empty vertical strip between two real columns, if there is one. */
function findGutter(items: TextItem[]): number | null {
  const real = items.filter((i) => i.str.trim());
  if (real.length < 20) return null;
  const left = Math.min(...real.map((i) => i.x));
  const right = Math.max(...real.map((i) => i.x + i.width));
  for (let p = 0.25; p <= 0.72; p += 0.01) {
    const x = left + (right - left) * p;
    const crossing = real.filter((i) => i.x < x - 4 && i.x + i.width > x + 4);
    if (crossing.length > 3) continue; // a full-width name or headline is fine
    const a = toRows(real.filter((i) => i.x < x));
    const b = toRows(real.filter((i) => i.x >= x));
    const average = (rows: Row[]) => rows.reduce((n, r) => n + r.text.length, 0) / (rows.length || 1);
    // Right-aligned dates also leave a strip. Real columns have many rows of real text.
    const dates = (rows: Row[]) => rows.filter((r) => /\b(19|20)\d\d\b|present/i.test(r.text)).length / (rows.length || 1);
    if (a.length >= 8 && b.length >= 8 && average(a) > 8 && average(b) > 8 && dates(a) < 0.5 && dates(b) < 0.5) {
      const startsOnGutter = b.filter((r) => r.x - x < (right - left) * 0.12).length / b.length;
      if (startsOnGutter > 0.6) return x;
    }
  }
  return null;
}

export function pagesToLines(pages: TextItem[][], fixedGutter?: number): { side: Line[]; main: Line[] } {
  const side: Line[] = [];
  const main: Line[] = [];
  for (const page of pages) {
    const gutter = fixedGutter ?? findGutter(page);
    if (gutter == null) {
      main.push(...toRows(page));
      continue;
    }
    const a = toRows(page.filter((i) => i.x < gutter));
    const b = toRows(page.filter((i) => i.x >= gutter));
    if (fixedGutter) {
      side.push(...a);
      main.push(...b);
    } else main.push(...a, ...b);
  }
  const clean = (lines: Line[]) => lines.filter((l) => l.text && !/^page \d+ of \d+$/i.test(l.text)).map(({ text, size }) => ({ text, size }));
  return { side: clean(side), main: clean(main) };
}
