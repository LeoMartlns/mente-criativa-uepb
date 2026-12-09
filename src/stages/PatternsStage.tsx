import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Square,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

interface PatternLevel {
  id: number;
  name: string;
  isMatrix?: boolean;
  cols: number;
  symbolCount: number;
  cycleSymbols: number[];
  cycleMultiplier: number;
  target: number[];
  initial: number[];
  editable: number[];
  compressionShort: string;
}

const SYMBOL_META = [
  { label: 'Círculo', color: 'var(--ed-terracotta)' },
  { label: 'Triângulo', color: 'var(--ed-ochre)' },
  { label: 'Quadrado', color: 'var(--ed-slate)' },
  { label: 'Losango', color: 'var(--ed-forest)' },
];

function PatternGlyph({ idx, size = 30 }: { idx: number; size?: number }) {
  const color = SYMBOL_META[idx]?.color ?? 'var(--ed-text)';

  if (idx === 0) {
    // Orbe Rubi 16-bit (Círculo pixel art)
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        className="pixel-svg"
        aria-hidden="true"
      >
        <rect x="3" y="1" width="6" height="10" fill="var(--ed-shadow)" />
        <rect x="2" y="2" width="8" height="8" fill="var(--ed-shadow)" />
        <rect x="1" y="3" width="10" height="6" fill="var(--ed-shadow)" />
        <rect x="3" y="2" width="6" height="8" fill={color} />
        <rect x="2" y="3" width="8" height="6" fill={color} />
        <rect x="5" y="5" width="2" height="2" fill="var(--ed-on-accent)" />
        <rect x="3" y="3" width="1" height="1" fill="var(--ed-on-accent)" opacity="0.7" />
      </svg>
    );
  }

  if (idx === 1) {
    // Pirâmide Dourada 16-bit (Triângulo pixel art)
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        className="pixel-svg"
        aria-hidden="true"
      >
        <rect x="5" y="1" width="2" height="1" fill="var(--ed-shadow)" />
        <rect x="4" y="2" width="4" height="2" fill="var(--ed-shadow)" />
        <rect x="3" y="4" width="6" height="2" fill="var(--ed-shadow)" />
        <rect x="2" y="6" width="8" height="2" fill="var(--ed-shadow)" />
        <rect x="1" y="8" width="10" height="3" fill="var(--ed-shadow)" />
        <rect x="5" y="2" width="2" height="2" fill={color} />
        <rect x="4" y="4" width="4" height="2" fill={color} />
        <rect x="3" y="6" width="6" height="2" fill={color} />
        <rect x="2" y="8" width="8" height="2" fill={color} />
        <rect x="5" y="6" width="2" height="2" fill="var(--ed-on-accent)" />
      </svg>
    );
  }

  if (idx === 2) {
    // Bloco Rúnico Cobalto 16-bit (Quadrado pixel art)
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        className="pixel-svg"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="10" height="10" fill="var(--ed-shadow)" />
        <rect x="2" y="2" width="8" height="8" fill={color} />
        <rect x="2" y="2" width="8" height="1" fill="var(--ed-on-accent)" opacity="0.24" />
        <rect x="2" y="2" width="1" height="8" fill="var(--ed-on-accent)" opacity="0.24" />
        <rect x="4" y="4" width="4" height="4" fill="var(--ed-on-accent)" />
        <rect x="5" y="5" width="2" height="2" fill={color} />
      </svg>
    );
  }

  // Cristal Esmeralda 16-bit (Losango pixel art)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      className="pixel-svg"
      aria-hidden="true"
    >
      <rect x="5" y="0" width="2" height="12" fill="var(--ed-shadow)" />
      <rect x="4" y="1" width="4" height="10" fill="var(--ed-shadow)" />
      <rect x="3" y="2" width="6" height="8" fill="var(--ed-shadow)" />
      <rect x="2" y="3" width="8" height="6" fill="var(--ed-shadow)" />
      <rect x="1" y="4" width="10" height="4" fill="var(--ed-shadow)" />
      <rect x="5" y="1" width="2" height="10" fill={color} />
      <rect x="4" y="2" width="4" height="8" fill={color} />
      <rect x="3" y="3" width="6" height="6" fill={color} />
      <rect x="2" y="4" width="8" height="4" fill={color} />
      <rect x="5" y="4" width="2" height="4" fill="var(--ed-on-accent)" />
      <rect x="4" y="5" width="4" height="2" fill="var(--ed-on-accent)" />
    </svg>
  );
}

const LEVELS: PatternLevel[] = [
  {
    id: 0,
    name: 'Ciclo de 3',
    cols: 6,
    symbolCount: 3,
    cycleSymbols: [0, 1, 2],
    cycleMultiplier: 4,
    target: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2],
    initial: [0, 1, 0, 0, 1, 2, 0, 2, 2, 0, 0, 2],
    editable: [2, 7, 10],
    compressionShort: '12 → 3 (-75%)',
  },
  {
    id: 1,
    name: 'Onda de 4',
    cols: 6,
    symbolCount: 3,
    cycleSymbols: [0, 1, 2, 1],
    cycleMultiplier: 3,
    target: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1],
    initial: [0, 1, 2, 0, 0, 2, 2, 1, 2, 1, 2, 0],
    editable: [3, 5, 8, 11],
    compressionShort: '12 → 4 (-67%)',
  },
  {
    id: 2,
    name: 'Matriz 4×4',
    isMatrix: true,
    cols: 4,
    symbolCount: 4,
    cycleSymbols: [0, 1, 2, 3],
    cycleMultiplier: 4,
    target: [0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2],
    initial: [0, 1, 0, 3, 1, 2, 3, 2, 2, 0, 0, 1, 3, 0, 1, 0],
    editable: [2, 7, 9, 15],
    compressionShort: '16 → 1 regra',
  },
];

interface PatternsStageProps {
  isActive: boolean;
  completedLevels: boolean[];
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function PatternsStage({
  isActive,
  completedLevels,
  onLevelComplete,
  onNextPillar,
}: PatternsStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [tape, setTape] = useState<number[]>(() => [...LEVELS[0].initial]);
  const [spinCounters, setSpinCounters] = useState<Record<number, number>>({});
  const [validation, setValidation] = useState<'idle' | 'error' | 'success'>('idle');
  const [errorTick, setErrorTick] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);
  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);

  const level = LEVELS[levelIdx];
  const isSynced = level.target.every((val, i) => tape[i] === val);

  const stopDemo = useCallback(() => {
    runIdRef.current += 1;
    activeRunRef.current = null;
    setDemoRunning(false);
  }, []);

  const resetLevel = useCallback(
    (nextIdx = levelIdx) => {
      runIdRef.current += 1;
      activeRunRef.current = null;
      setDemoRunning(false);
      setLevelIdx(nextIdx);
      setValidation('idle');
      setSpinCounters({});
      setTape([...LEVELS[nextIdx].initial]);
    },
    [levelIdx],
  );

  useEffect(() => {
    if (!isActive) {
      runIdRef.current += 1;
      activeRunRef.current = null;
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      activeRunRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'r') {
        resetLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isActive, levelIdx, resetLevel]);

  const cycleTile = (idx: number) => {
    if (demoRunning || !level.editable.includes(idx)) return;
    if (validation !== 'idle') setValidation('idle');
    setSpinCounters((prev) => ({ ...prev, [idx]: (prev[idx] ?? 0) + 1 }));
    setTape((prev) =>
      prev.map((val, i) => (i === idx ? (val + 1) % level.symbolCount : val)),
    );
  };

  const handleCheckOrAdvance = () => {
    if (demoRunning) return;

    if (validation === 'success') {
      if (levelIdx < LEVELS.length - 1) {
        resetLevel(levelIdx + 1);
      } else {
        onNextPillar();
      }
      return;
    }

    if (isSynced) {
      setValidation('success');
      onLevelComplete(levelIdx);
    } else {
      setValidation('error');
      setErrorTick((t) => t + 1);
    }
  };

  const runLiveDemo = async () => {
    if (demoRunning) {
      stopDemo();
      return;
    }
    const myRun = ++runIdRef.current;
    activeRunRef.current = myRun;
    setDemoRunning(true);
    setValidation('idle');
    const current = [...level.initial];
    setTape([...current]);

    try {
      for (const idx of level.editable) {
        await demoStepDelay(1150);
        if (runIdRef.current !== myRun) return;
        current[idx] = level.target[idx];
        setSpinCounters((prev) => ({ ...prev, [idx]: (prev[idx] ?? 0) + 1 }));
        setTape([...current]);
      }
      if (runIdRef.current === myRun) {
        setValidation('success');
        onLevelComplete(levelIdx);
      }
    } finally {
      if (activeRunRef.current === null || activeRunRef.current === myRun) {
        activeRunRef.current = null;
        setDemoRunning(false);
      }
    }
  };

  const hasNextLevel = levelIdx < LEVELS.length - 1;

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-label="Pilar 02: Reconhecimento de Padrões"
    >
      <div className="space-y-4">
        <div
          className="pb-3 border-b-2 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-xs font-bold shrink-0 px-2 py-1 border-2 rounded-[2px] leading-none"
              style={{
                backgroundColor: 'var(--ed-ochre)',
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
                boxShadow: '2px 2px 0 var(--ed-shadow)',
              }}
            >
              02
            </span>
            <h2 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide leading-none">
              Reconhecimento de Padrões
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Níveis de Padrões">
            {LEVELS.map((lv, idx) => {
              const active = levelIdx === idx;
              const done = completedLevels[idx];
              return (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => resetLevel(idx)}
                  aria-pressed={active}
                  aria-label={`Nível 0${idx + 1} ${lv.name}${done ? ' (concluído)' : ''}`}
                  className="ed-pill"
                  style={{
                    borderColor: 'var(--ed-border)',
                    backgroundColor: active ? 'var(--ed-ochre)' : 'var(--ed-surface)',
                    color: active ? 'var(--ed-on-accent)' : 'var(--ed-text-sec)',
                  }}
                >
                  <span>0{idx + 1}</span>
                  {done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Barra visual pura do ciclo (sem números #1 #2 e sem revelar acertos antes de validar) */}
        <div
          className="ed-zone px-3.5 py-2.5 border-2 rounded-[2px] flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-center gap-2 flex-wrap" aria-label={`Sequência base do ${level.name}`}>
            <span
              className="font-display text-sm font-bold uppercase"
              style={{ color: 'var(--ed-ochre)' }}
            >
              {level.name}
            </span>
            <span style={{ color: 'var(--ed-line)' }} aria-hidden="true">
              |
            </span>
            <div className="inline-flex items-center gap-1.5">
              {level.cycleSymbols.map((symIdx, i) => (
                <span key={`${symIdx}-${i}`} className="inline-flex items-center gap-1.5">
                  <PatternGlyph idx={symIdx} size={22} />
                  {i < level.cycleSymbols.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5"
                      strokeWidth={2}
                      style={{ color: 'var(--ed-text-muted)' }}
                      aria-hidden="true"
                    />
                  )}
                </span>
              ))}
              {level.isMatrix && (
                <span
                  className="font-editorial-mono text-xs ml-1"
                  style={{ color: 'var(--ed-text-muted)' }}
                >
                  ↺ desloca por linha
                </span>
              )}
            </div>
          </div>

          <span
            className="font-editorial-mono text-xs"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            {level.editable.length} peças editáveis
          </span>
        </div>

        {/* Grade / Fita de Sinais 16-bit — não fica verde ao escolher; só valida ao tentar avançar */}
        <div
          className={
            level.isMatrix
              ? 'grid grid-cols-4 gap-2.5 max-w-xs mx-auto'
              : 'grid grid-cols-4 sm:grid-cols-6 gap-2.5'
          }
        >
          {tape.map((val, idx) => {
            const isEd = level.editable.includes(idx);
            const isCorrect = val === level.target[idx];
            const sym = SYMBOL_META[val];
            const spinCount = spinCounters[idx] ?? 0;

            const showSuccess = validation === 'success' && isEd;
            const showError = validation === 'error' && isEd && !isCorrect;

            return (
              <button
                key={`${idx}-${showError ? errorTick : 0}`}
                type="button"
                onClick={() => cycleTile(idx)}
                disabled={!isEd}
                aria-label={
                  isEd
                    ? `Peça editável: ${sym.label} — toque para trocar`
                    : `Peça fixa: ${sym.label}`
                }
                className={`relative aspect-square min-h-[64px] rounded-[2px] flex items-center justify-center transition-colors select-none ${
                  isEd ? 'cursor-pointer active:translate-x-[1px] active:translate-y-[1px]' : 'cursor-default'
                } ${validation === 'success' ? 'mc-anim-wave' : showError ? 'mc-anim-shake' : ''}`}
                style={{
                  animationDelay: validation === 'success' ? `${idx * 28}ms` : undefined,
                  backgroundColor: isEd ? 'var(--ed-surface)' : 'var(--ed-surface-alt)',
                  border: isEd
                    ? `2.5px ${showSuccess ? 'solid' : 'dashed'} ${
                        showSuccess
                          ? 'var(--ed-forest)'
                          : showError
                            ? 'var(--ed-terracotta)'
                            : 'var(--ed-ochre)'
                      }`
                    : '2px solid var(--ed-line)',
                  boxShadow: isEd
                    ? '2px 2px 0 var(--ed-shadow-soft)'
                    : 'inset 2px 2px 0 var(--ed-inset-shade)',
                }}
              >
                <span
                  key={spinCount}
                  className={spinCount > 0 ? 'mc-anim-cycle inline-flex' : 'inline-flex'}
                >
                  <PatternGlyph idx={val} size={34} />
                </span>

                {isEd && (
                  <span
                    className={`absolute top-1.5 right-1.5 inline-flex items-center justify-center ${
                      showSuccess ? 'mc-anim-pop' : ''
                    }`}
                    style={{
                      color: showSuccess
                        ? 'var(--ed-forest)'
                        : showError
                          ? 'var(--ed-terracotta)'
                          : 'var(--ed-ochre)',
                    }}
                    aria-hidden="true"
                  >
                    {showSuccess ? (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    ) : (
                      <RotateCw className="w-3.5 h-3.5" strokeWidth={2.2} />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Barra de Compressão / Validação */}
        <div
          key={`${validation}-${errorTick}`}
          role="status"
          aria-live="polite"
          className={`ed-status px-4 py-3 rounded-[2px] border-2 flex flex-wrap items-center justify-between gap-3 ${
            validation === 'error' ? 'mc-anim-shake' : validation === 'success' ? 'mc-anim-pop' : ''
          }`}
          style={{
            borderColor:
              validation === 'success'
                ? 'var(--ed-forest)'
                : validation === 'error'
                  ? 'var(--ed-terracotta)'
                  : 'var(--ed-border)',
            boxShadow: '2px 2px 0 var(--ed-shadow-soft)',
          }}
        >
          <div
            className="font-display text-xs sm:text-sm font-bold tracking-wider uppercase flex items-center gap-2"
            style={{
              color:
                validation === 'success'
                  ? 'var(--ed-forest)'
                  : validation === 'error'
                    ? 'var(--ed-terracotta)'
                    : 'var(--ed-ochre)',
            }}
          >
            {validation === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
            ) : validation === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            ) : (
              <Repeat className="w-4 h-4 shrink-0" strokeWidth={2} />
            )}
            <span>
              {validation === 'success'
                ? `Padrão correto · ${level.compressionShort}`
                : validation === 'error'
                  ? 'Sequência incorreta — revise as peças destacadas'
                  : 'Ajuste as peças tracejadas e clique em avançar'}
            </span>
          </div>

          {validation === 'error' ? (
            <button
              type="button"
              onClick={() => resetLevel(levelIdx)}
              className="font-display text-xs font-bold uppercase underline cursor-pointer"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              Tentar novamente
            </button>
          ) : (
            <div
              className="font-editorial-mono text-sm font-bold px-3 py-1.5 rounded-[2px] border-2 inline-flex items-center gap-1.5"
              style={{
                borderColor: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-border)',
                backgroundColor: 'var(--ed-surface)',
                color: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-text-muted)',
              }}
            >
              {validation === 'success' ? (
                level.isMatrix ? (
                  <span>S(L, C) = (L + C) mod 4</span>
                ) : (
                  <>
                    <span>{level.cycleMultiplier} × [</span>
                    {level.cycleSymbols.map((sIdx, i) => (
                      <PatternGlyph key={`${sIdx}-${i}`} idx={sIdx} size={18} />
                    ))}
                    <span>]</span>
                  </>
                )
              ) : (
                <span>?</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Controles */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runLiveDemo}
            className="ed-btn"
            style={{
              borderColor: 'var(--ed-ochre)',
              color: 'var(--ed-ochre)',
            }}
          >
            {demoRunning ? (
              <>
                <Square className="w-4 h-4" strokeWidth={2} />
                Parar Demo
              </>
            ) : (
              <>
                <Play className="w-4 h-4" strokeWidth={2} />
                Demonstrar ao Vivo
              </>
            )}
          </button>
          <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
            <RotateCcw className="w-4 h-4" strokeWidth={2} />
            Reiniciar
          </button>
        </div>

        <button
          type="button"
          onClick={handleCheckOrAdvance}
          disabled={demoRunning}
          className="ed-btn"
          style={{
            backgroundColor: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-ochre)',
            borderColor: 'var(--ed-border)',
            color: 'var(--ed-on-accent)',
          }}
        >
          {validation === 'success' ? (
            hasNextLevel ? (
              <>
                Ir para Nível <span className="font-editorial-mono">0{levelIdx + 2}</span>
              </>
            ) : (
              <>
                Ir para Pilar <span className="font-editorial-mono">03</span>: Abstração
              </>
            )
          ) : hasNextLevel ? (
            <>
              Próximo Nível <span className="font-editorial-mono">(0{levelIdx + 2})</span>
            </>
          ) : (
            'Avançar para Abstração'
          )}
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    </section>
  );
}
