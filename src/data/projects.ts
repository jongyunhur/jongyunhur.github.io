export interface Project {
  slug: string;
  title: string;
  summary: string;
  period: string;
  tags: string[];
  featured?: boolean;
  interactive?: boolean;
  image?: string;
}

export const projects: Project[] = [
  {
    slug: 'reconfig-systolic',
    title: 'A Reshapeable Matrix Engine, from Simulator to Silicon Layout',
    summary:
      'A Gaudi-2 MME-inspired reconfigurable systolic array: cycle-level simulator and design-space exploration, a register-level model, Verilog RTL checked cycle-by-cycle, and an open-source ASIC flow with sign-off checks.',
    period: 'Nov – Dec 2026',
    tags: ['Computer architecture', 'Simulator', 'RTL', 'ASIC flow'],
    featured: true,
    interactive: true,
    image: '/projects/reconfig-systolic/comb-light.webp',
  },
  {
    slug: 'armv8-locks',
    title: 'Comparing Spinlocks and Ticket Locks on ARMv8',
    summary: 'A Pthreads benchmark of lock correctness, fairness, and throughput under contention.',
    period: 'Oct – Dec 2023',
    tags: ['ARMv8', 'Concurrency', 'Benchmarking'],
  },
];
