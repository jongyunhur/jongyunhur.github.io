// Figures quoted in the page text, computed from the exported data (never typed by hand).
import fabric from '../data/reconfig/fabric.json';
import demo from '../data/reconfig/systolic_demo.json';
import fig7a from '../data/reconfig/fig7a.json';
import fig12b from '../data/reconfig/fig12b.json';
import dse from '../data/reconfig/dse_bw.json';
import asic from '../data/reconfig/asic.json';
import pep from '../data/reconfig/pep.json';
import checks from '../data/reconfig/checks.json';
import type { Facts } from '../i18n/reconfig';

const f2 = (x: number) => x.toFixed(2);
const range = (xs: number[], d = 2) => {
  const lo = Math.min(...xs), hi = Math.max(...xs);
  return lo.toFixed(d) === hi.toFixed(d) ? lo.toFixed(d) : `${lo.toFixed(d)}–${hi.toFixed(d)}`;
};

type Row = { design: string; B: number; variant: string; area_um2: number; period_ns: number };
const designs = asic.designs as Record<string, Row[]>;
const ratio = (rows: Row[], variant: string, key: 'period_ns' | 'area_um2') =>
  [2, 4].map((B) => {
    const v = rows.find((r) => r.B === B && r.variant === variant)!;
    const b = rows.find((r) => r.B === B && r.variant === 'baseline')!;
    return v[key] / b[key];
  });

const gain = (ref: string) => {
  const t = (dse.refs as Record<string, { times: Record<string, Record<string, number>> }>)[ref].times['llama8B_decode_b1'];
  return f2(t['nonconfig 2x256x256'] / t['paper set']);
};

export const facts: Facts = {
  configs: fabric.configs.length,
  links: fabric.links.length,
  outputs: demo.normal.exits.length,
  finish: demo.normal.finish,
  fig7aMatch: fig7a.match,
  fig7aTotal: fig7a.total,
  prefillMin: f2(Math.min(...fig12b.points.map((p) => p.ratio_prefill_r1))),
  prefillMax: f2(Math.max(...fig12b.points.map((p) => p.ratio_prefill_r1))),
  decodeMin: f2(Math.min(...fig12b.points.map((p) => p.ratio_decode))),
  decodeMax: f2(Math.max(...fig12b.points.map((p) => p.ratio_decode))),
  lpGain: gain('lpddr5x_thor'),
  g2Gain: gain('gaudi2_hbm2e'),
  g3Gain: gain('gaudi3_hbm2e'),
  combPeriod: range(ratio(designs.arith0, 'fabric_comb', 'period_ns')),
  regbPeriod: range(ratio(designs.arith0, 'fabric_reg_boundary', 'period_ns')),
  regbArea: range(ratio(designs.arith0, 'fabric_reg_boundary', 'area_um2')),
  combArea: range(ratio(designs.arith0, 'fabric_comb', 'area_um2')),
  pepMax: (pep.max_rel_increase * 100).toFixed(3),
  designs: Object.values(designs).reduce((n, r) => n + r.length, 0),
  stallCases: checks.stall_crosscheck.cases,
  legacyCollisions: checks.stall_crosscheck.legacy_collisions,
  intPeriods: range(designs.arith0.map((r) => r.period_ns)),
  pipePeriods: range(designs.arith2.map((r) => r.period_ns)),
};
