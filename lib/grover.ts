export const GROVER_QUBITS = 7
export const GROVER_SLOTS = 1 << GROVER_QUBITS // 2^7 = 128 amplitudes

export type GroverStep = {
  iteration: number
  probs: number[]
}

export type GroverSimulation = {
  slots: number
  iterations: number
  steps: GroverStep[]
  finalProbs: number[]
  success: number
}

// Simulated Grover search over real amplitudes: one iteration = oracle + diffusion.
// Iterations = floor(pi/4 * sqrt(N)) = 8 for N = 128.
export function groverSimulate(targetIndex: number): GroverSimulation {
  const N = GROVER_SLOTS
  const iterations = Math.floor((Math.PI / 4) * Math.sqrt(N))
  let amps: number[] = new Array(N).fill(1 / Math.sqrt(N))
  const steps: GroverStep[] = []

  for (let it = 1; it <= iterations; it++) {
    amps = amps.slice()
    // Oracle: flip the sign of the target's amplitude.
    amps[targetIndex] = -amps[targetIndex]
    // Diffusion: reflect every amplitude about the mean.
    const mean = amps.reduce((sum, a) => sum + a, 0) / N
    amps = amps.map((a) => 2 * mean - a)
    steps.push({ iteration: it, probs: amps.map((a) => a * a) })
  }

  const finalProbs = steps[steps.length - 1].probs
  return {
    slots: N,
    iterations,
    steps,
    finalProbs,
    success: finalProbs[targetIndex],
  }
}
