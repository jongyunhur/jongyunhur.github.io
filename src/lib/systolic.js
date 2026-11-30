// Register-level output-stationary systolic array, JavaScript port of
// gaudi-mme-sim hwdesign/cpp/pe_graph.hpp (monolithic H x W array) and driver.hpp (port streams).
// Tested against the C++ model's golden output (src/data/reconfig/systolic_demo.json) by scripts/test-systolic.mjs.
//
// One PE = a register (passes A east), b register (passes B south), accumulator, drain register.
// Cycle t: a PE takes A from its west neighbour's a register (or the west port), B from its north neighbour's
// b register (or the north port).  If both are valid it multiplies and accumulates; on the operand tagged `last`
// it writes acc into its drain register and clears acc.  Drain registers shift one row NORTH per cycle; the top
// row is the exit.  Loading while the register below holds a value is a COLLISION.

/**
 * @typedef {{id:number,h:number,w:number,K:number,T:number,A:number[],B:number[]}} Tile
 * @typedef {{v:boolean,last?:boolean,tile?:number,x?:number}} Stream
 * @typedef {{v:boolean,tile?:number,y?:number,x?:number,val?:number}} Drain
 * @typedef {{cycle:number, ai:Stream[], bi:Stream[], acc:number[], accTile:number[], d:Drain[], exits:number[][], mac:boolean[], load:boolean[]}} Snapshot
 */

/**
 * @param {number} H rows
 * @param {number} W columns
 * @param {Tile[]} tiles
 * @returns {{exits:number[][], finish:number, snapshots:Snapshot[], collision:null|{pe:number,cycle:number,tile:number,other:number}}}
 */
export function simulate(H, W, tiles) {
  const n = H * W;
  const sorted = [...tiles].sort((p, q) => p.T - q.T);
  let end = 0;
  for (const t of sorted) end = Math.max(end, t.T + H + W + t.K + 8);
  const find = (c) => {
    let hit = null;
    for (const t of sorted) if (t.T <= c) hit = t;
    return hit && c - hit.T < hit.K ? hit : null;
  };
  /** @returns {Stream} */
  const west = (y, c) => {
    const rel = c - y;
    const t = find(rel);
    if (!t || y >= t.h) return { v: false };
    const k = rel - t.T;
    return { v: true, last: k === t.K - 1, tile: t.id, x: t.A[y * t.K + k] };
  };
  /** @returns {Stream} */
  const north = (x, c) => {
    const rel = c - x;
    const t = find(rel);
    if (!t || x >= t.w) return { v: false };
    const k = rel - t.T;
    return { v: true, last: k === t.K - 1, tile: t.id, x: t.B[k * t.w + x] };
  };
  /** @type {Stream[]} */ let a = Array.from({ length: n }, () => ({ v: false }));
  /** @type {Stream[]} */ let b = Array.from({ length: n }, () => ({ v: false }));
  /** @type {Drain[]} */ let d = Array.from({ length: n }, () => ({ v: false }));
  const acc = new Array(n).fill(0);
  const accTile = new Array(n).fill(-1);
  const exits = [];
  const snapshots = [];
  let collision = null;
  for (let t = 0; t < 10000; t++) {
    const cycleExits = [];
    for (let x = 0; x < W; x++) {
      const cur = d[x];
      if (cur.v) {
        const e = [t, x, cur.tile, cur.y, cur.x, cur.val];
        exits.push(e);
        cycleExits.push(e);
      }
    }
    const an = new Array(n), bn = new Array(n), dn = new Array(n);
    const ai = new Array(n), bi = new Array(n), mac = new Array(n).fill(false), load = new Array(n).fill(false);
    let busy = false;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const A = x === 0 ? west(y, t) : a[i - 1];
        const B = y === 0 ? north(x, t) : b[i - W];
        const below = y + 1 < H ? d[i + W] : { v: false };
        ai[i] = A; bi[i] = B;
        an[i] = A; bn[i] = B; dn[i] = below;
        if (A.v || B.v || below.v) busy = true;
        if (A.v && B.v) {
          if (A.tile !== B.tile) throw new Error(`A/B tile mismatch at PE ${i}`);
          acc[i] += A.x * B.x;
          accTile[i] = A.tile;
          mac[i] = true;
          if (A.last) {
            if (below.v && !collision) collision = { pe: i, cycle: t, tile: A.tile, other: below.tile };
            dn[i] = { v: true, tile: A.tile, y, x, val: acc[i] };
            acc[i] = 0;
            load[i] = true;
          }
        }
      }
    }
    snapshots.push({ cycle: t, ai, bi, acc: [...acc], accTile: [...accTile], d: dn, exits: cycleExits, mac, load });
    a = an; b = bn; d = dn;
    for (const r of d) if (r.v) busy = true;
    if (collision) break;
    if (!busy && t >= end + 1) break;
  }
  let finish = 0;
  for (const e of exits) finish = Math.max(finish, e[0] + 1);
  return { exits, finish, snapshots, collision };
}
