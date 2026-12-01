---
layout: page
title: A Reshapeable Matrix Engine, from Simulator to Silicon Layout
description: A Gaudi-2 MME-inspired reconfigurable systolic array, carried from a cycle-level simulator to RTL and a routed open-source ASIC layout.
period: Nov – Dec 2026
role: Individual research
importance: 1
---

AI accelerators multiply matrices on fixed grids of multiply–add units called systolic arrays. Gaudi-2 has two 256×256 arrays. When a matrix does not fill the grid, part of the grid sits idle. Short prompts, small batches and thin layers all cause this.

This project asks a simple question: what if the same hardware could change its shape to fit each job? I built the whole chain to test the idea. It runs from a performance simulator to a register-level model, Verilog and a routed chip layout. I checked each step against the one before it.

## What I built

- **Cycle-level simulator** of the Gaudi-2 matrix engine (MME). I compared it against figures published in a Gaudi-2 study and used it for a design-space exploration over 141 designs × 34 workloads.
- **Reshapeable array.** Each 256×256 engine is split into 2×2 blocks of 128×128, giving 8 blocks in a 2×4 floor plan. 25 one-way links between neighbouring blocks let the same blocks act as 7 shapes: one long array, one tall array, or two independent arrays. A multiplexer at each block input chooses between at most 3 sources.
- **C++ register-level model.** It simulates every register on every cycle. From it I derived the exact rule for when two back-to-back jobs collide in the output path.
- **Verilog RTL.** It includes integer, BF16 and pipelined-MAC processing elements, and the rewiring circuit is generated from the configuration table. I converted the RTL to C++ with CXXRTL and compared it with the model output by output (cycle, port, value) for all 7 shapes.
- **Open-source ASIC flow** on the NanGate45 research library: Yosys + ABC synthesis, then OpenROAD placement, clock tree, setup and hold repair, and routing. Sign-off checks were KLayout DRC, transistor-level LVS, static IR drop, and power from a gate-level simulation.

## Results

| Question | Result |
|---|---|
| Does the simulator pick the same array shape as the paper (Fig. 7a)? | 100 of 100 matrix sizes match. The matching rule was fixed after seeing the data. |
| Does it predict Llama-3.1-8B latency (paper Fig. 12b)? | Prefill is predicted at 0.70–0.85× of the measured time and decode at 1.09–1.21×. Both are inside a 2× band that I accepted after seeing the results. The cause of the gap is not identified. |
| When does reshaping pay off? | Only when memory keeps up. For single-token decoding, the speed-up over the fixed engine is ×1.00 at LPDDR5X bandwidth, ×1.29 at Gaudi-2 bandwidth and ×1.84 at Gaudi-3 bandwidth. |
| Does the RTL equal the model? | Yes. It matches on every output for all 7 shapes and the wire-delay variants. |
| Does the schedule ever collide? | No. 600 cross-checked stall cases had 0 collisions and 0 mismatches. The earlier engine had 2 collisions and 11 mismatches on the same cases. |
| Can it be built? | Yes. All 12 routed designs passed with 0 DRC errors, LVS matched, and there were 0 hold violations after repair. |

### The cost of reshaping

With plain wires between blocks, the longest path crosses the rewiring multiplexers. The clock period grows to ×1.15–1.22 of the fixed array, and area grows to ×1.10–1.14.

Putting a register at each block boundary cuts that path. The period drops to ×0.87–0.93 of the fixed array, for ×1.13–1.22 area. The price is one extra cycle of latency for each boundary crossed. A pipelined MAC adds at most 0.057% more cycles in the simulator.

<figure class="project-figure">
  <div class="placement-row">
    {% for d in site.data.placement_maps %}
      <div>
        <img class="theme-light" src="{{ d.light | relative_url }}" alt="Flip-flop placement of the {{ d.name | downcase }} design" width="1000" height="1000" loading="lazy" style="width: {{ d.scale }}%">
        <img class="theme-dark" src="{{ d.dark | relative_url }}" alt="" width="1000" height="1000" loading="lazy" style="width: {{ d.scale }}%">
        <p><strong>{{ d.name }}</strong> · {{ d.die }} µm</p>
      </div>
    {% endfor %}
  </div>
  <figcaption>Where the tool placed each part (B=4, single-cycle MAC). Every dot is a flip-flop coloured by the block it belongs to: blue is MME0, orange is MME1, green is the links and boundary registers. Grey dots are logic and buffers. All three chips are drawn at the same scale.</figcaption>
</figure>

## Limitations

- The simulator was tuned on figures from the same paper it is compared against. That makes the match a consistency check, not independent validation. No measurement was made on real Gaudi hardware.
- The Gaudi MME internals are not public. The array, the reconfiguration circuit and the timing model are my own design and assumptions.
- The layouts use the NanGate45 research library at the typical corner only, with small arrays (B=2 and 4).
- The 1.5 ns clock target was not met. The best periods were 1.80–2.64 ns for the single-cycle MAC and 1.57–1.73 ns for the pipelined MAC.
- IR drop is static only, and no electromigration rules were checked.
- The link between hardware gains and application-level speed-up is a simulator prediction, not a measurement.

**Code:** the code is in a private repository. Access is available on request: [email me](mailto:{{ site.data.profile.email }}?subject=Access%20request%3A%20gaudi-mme-sim).

This is independent research and is not affiliated with Intel. Gaudi is a trademark of Intel.
