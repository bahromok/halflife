import { create } from 'zustand';

export interface ParticleState {
  id: number;
  active: boolean;
  decayStep: number | null; // step at which it decayed
}

export interface HistoryEntry {
  step: number;
  decayed: number; // number that decayed this step (activity)
  remaining: number; // number remaining after this step
  activity: number; // same as decayed
}

export interface SimulationRun {
  id: string;
  label: string;
  history: HistoryEntry[];
  initialN: number;
  probability: number;
  color: string;
}

export interface DecayStore {
  // Configuration
  numParticles: number;
  decayProbability: number;
  diceMode: boolean;
  randomSeed: number | null;
  showTheoretical: boolean;
  explainMode: boolean;
  comparisonMode: boolean;
  speed: number; // ms per step for auto-run

  // Simulation state
  particles: ParticleState[];
  currentStep: number;
  isRunning: boolean;
  history: HistoryEntry[];
  
  // Multiple simulation comparison
  simulations: SimulationRun[];
  currentSimColor: string;

  // Actions
  setNumParticles: (n: number) => void;
  setDecayProbability: (p: number) => void;
  setDiceMode: (on: boolean) => void;
  setRandomSeed: (seed: number | null) => void;
  setShowTheoretical: (show: boolean) => void;
  setExplainMode: (on: boolean) => void;
  setComparisonMode: (on: boolean) => void;
  setSpeed: (speed: number) => void;

  initSimulation: () => void;
  stepSimulation: () => void;
  toggleRunning: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  randomize: () => void;
  
  saveCurrentRun: () => void;
  clearSimulations: () => void;
  exportCSV: () => string;
}

const SIM_COLORS = [
  '#22d3ee', // cyan
  '#f97316', // orange
  '#a855f7', // purple
  '#22c55e', // green
  '#ec4899', // pink
  '#eab308', // yellow
];

// Seeded random number generator (xorshift)
class SeededRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed;
  }

  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    this.state = x;
    return (Math.abs(x) % 10000) / 10000;
  }
}

function createParticles(n: number): ParticleState[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    active: true,
    decayStep: null,
  }));
}

export const useDecayStore = create<DecayStore>((set, get) => ({
  // Configuration
  numParticles: 500,
  decayProbability: 1 / 6,
  diceMode: true,
  randomSeed: null,
  showTheoretical: true,
  explainMode: false,
  comparisonMode: false,
  speed: 200,

  // Simulation state
  particles: createParticles(500),
  currentStep: 0,
  isRunning: false,
  history: [],

  // Multiple simulations
  simulations: [],
  currentSimColor: SIM_COLORS[0],

  // Setters
  setNumParticles: (n: number) => {
    set({ numParticles: n });
  },

  setDecayProbability: (p: number) => {
    set({ decayProbability: p });
  },

  setDiceMode: (on: boolean) => {
    const p = on ? 1 / 6 : get().decayProbability;
    set({ diceMode: on, decayProbability: on ? 1 / 6 : p });
  },

  setRandomSeed: (seed: number | null) => {
    set({ randomSeed: seed });
  },

  setShowTheoretical: (show: boolean) => {
    set({ showTheoretical: show });
  },

  setExplainMode: (on: boolean) => {
    set({ explainMode: on });
  },

  setComparisonMode: (on: boolean) => {
    set({ comparisonMode: on });
  },

  setSpeed: (speed: number) => {
    set({ speed });
  },

  initSimulation: () => {
    const { numParticles } = get();
    set({
      particles: createParticles(numParticles),
      currentStep: 0,
      history: [],
      isRunning: false,
    });
  },

  stepSimulation: () => {
    const { particles, decayProbability, currentStep, history, randomSeed } = get();
    
    const activeParticles = particles.filter(p => p.active);
    if (activeParticles.length === 0) {
      set({ isRunning: false });
      return;
    }

    let rng: SeededRNG | null = null;
    if (randomSeed !== null) {
      rng = new SeededRNG(randomSeed + currentStep + 1);
    }

    let decayedCount = 0;
    const newParticles = particles.map(p => {
      if (!p.active) return p;
      const rand = rng ? rng.next() : Math.random();
      if (rand < decayProbability) {
        decayedCount++;
        return { ...p, active: false, decayStep: currentStep + 1 };
      }
      return p;
    });

    const remaining = newParticles.filter(p => p.active).length;
    const newEntry: HistoryEntry = {
      step: currentStep + 1,
      decayed: decayedCount,
      remaining,
      activity: decayedCount,
    };

    set({
      particles: newParticles,
      currentStep: currentStep + 1,
      history: [...history, newEntry],
    });
  },

  toggleRunning: () => {
    set(state => ({ isRunning: !state.isRunning }));
  },

  pauseSimulation: () => {
    set({ isRunning: false });
  },

  resetSimulation: () => {
    const { numParticles } = get();
    set({
      particles: createParticles(numParticles),
      currentStep: 0,
      history: [],
      isRunning: false,
    });
  },

  randomize: () => {
    const { numParticles } = get();
    // Randomize: shuffle which particles are where, change seed
    const newSeed = Math.floor(Math.random() * 100000);
    const shuffled = createParticles(numParticles);
    // Fisher-Yates shuffle for visual randomness
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    set({
      particles: shuffled,
      currentStep: 0,
      history: [],
      isRunning: false,
      randomSeed: newSeed,
    });
  },

  saveCurrentRun: () => {
    const { history, numParticles, decayProbability, simulations } = get();
    const colorIndex = simulations.length % SIM_COLORS.length;
    const newRun: SimulationRun = {
      id: `run-${Date.now()}`,
      label: `Run ${simulations.length + 1} (N₀=${numParticles}, p=${decayProbability.toFixed(3)})`,
      history: [...history],
      initialN: numParticles,
      probability: decayProbability,
      color: SIM_COLORS[colorIndex],
    };
    set({ simulations: [...simulations, newRun] });
  },

  clearSimulations: () => {
    set({ simulations: [] });
  },

  exportCSV: () => {
    const { history, numParticles, decayProbability } = get();
    let csv = 'Time Step,Number Decaying (Activity),Number Remaining\n';
    csv += `0,0,${numParticles}\n`;
    history.forEach(h => {
      csv += `${h.step},${h.decayed},${h.remaining}\n`;
    });
    return csv;
  },
}));

// Utility: Calculate theoretical values
export function calculateTheoretical(N0: number, lambda: number, maxStep: number): { step: number; remaining: number; activity: number }[] {
  const data = [];
  for (let t = 0; t <= maxStep; t++) {
    const remaining = N0 * Math.exp(-lambda * t);
    const activity = t === 0 ? 0 : N0 * lambda * Math.exp(-lambda * (t - 1)) * (1 - Math.exp(-lambda));
    data.push({
      step: t,
      remaining: Math.round(remaining * 100) / 100,
      activity: Math.max(0, Math.round(activity * 100) / 100),
    });
  }
  return data;
}

export function calculateHalfLife(lambda: number): number {
  if (lambda <= 0) return Infinity;
  return Math.log(2) / lambda;
}

export function findHalfLifeFromData(history: HistoryEntry[], N0: number): number | null {
  for (let i = 0; i < history.length; i++) {
    if (history[i].remaining <= N0 / 2) {
      // Interpolate
      if (i === 0) return history[i].step;
      const prev = history[i - 1];
      const curr = history[i];
      const fraction = (N0 / 2 - prev.remaining) / (curr.remaining - prev.remaining);
      return prev.step + fraction * (curr.step - prev.step);
    }
  }
  return null;
}
