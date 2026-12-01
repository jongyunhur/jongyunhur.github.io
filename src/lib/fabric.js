// Links used by one fabric configuration (gaudi-mme-sim hwdesign/gen_rtl.py CONFIGS): inside each logical array,
// A operands move east along a row, B operands move south along a column, results drain north.
/** @param {{arrays:number[][][][]}} cfg */
export function configLinks(cfg) {
  const out = [];
  for (const arr of cfg.arrays) {
    for (const row of arr) for (let j = 0; j + 1 < row.length; j++) out.push({ kind: 'A', src: row[j], dst: row[j + 1] });
    for (let i = 0; i + 1 < arr.length; i++)
      for (let j = 0; j < arr[i].length; j++) {
        out.push({ kind: 'B', src: arr[i][j], dst: arr[i + 1][j] });
        out.push({ kind: 'D', src: arr[i + 1][j], dst: arr[i][j] });
      }
  }
  return out;
}
/** Top-left corner of block (r, c) in the 470 x 260 SVG. */
export function blockXY(r, c) {
  return { x: 10 + c * 115 + (c >= 2 ? 10 : 0), y: 18 + r * 115 };
}
