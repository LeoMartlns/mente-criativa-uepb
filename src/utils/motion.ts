export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function demoStepDelay(ms: number): Promise<void> {
  const effectiveMs = prefersReducedMotion() ? Math.min(ms, 40) : ms;
  return new Promise((resolve) => setTimeout(resolve, effectiveMs));
}
