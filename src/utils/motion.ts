export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Mantém o ritmo didático passo a passo da demonstração ao vivo mesmo quando
// o SO desativa animações visuais (as animações CSS continuam respeitando reduced-motion).
export function demoStepDelay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
