import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  RotateCcw,
  Scissors,
  Square,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

interface DecompositionLevel {
  id: number;
  name: string;
  cols: number;
  modules: {
    code: string;
    label: string;
    color: string;
    target: number[];
  }[];
}

const LEVELS: DecompositionLevel[] = [
  {
    id: 0,
    name: 'Mosaico 3×4',
    cols: 4,
    modules: [
      { code: '03', label: 'Núcleo', color: 'var(--ed-slate)', target: [0, 1, 1, 0] },
      { code: '02', label: 'Pilares', color: 'var(--ed-ochre)', target: [1, 0, 0, 1] },
      { code: '01', label: 'Base', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 1,
    name: 'Laboratório 4×4',
    cols: 4,
    modules: [
      { code: '04', label: 'Projetor', color: 'var(--ed-forest)', target: [0, 1, 1, 0] },
      { code: '03', label: 'Bancada N', color: 'var(--ed-slate)', target: [1, 0, 1, 1] },
      { code: '02', label: 'Bancada S', color: 'var(--ed-ochre)', target: [1, 1, 0, 1] },
      { code: '01', label: 'Rede', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 2,
    name: 'Feira Escolar 4×5',
    cols: 5,
    modules: [
      { code: '04', label: 'Palco', color: 'var(--ed-forest)', target: [0, 1, 1, 1, 0] },
      { code: '03', label: 'Desplugada', color: 'var(--ed-slate)', target: [1, 0, 1, 0, 1] },
      { code: '02', label: 'Lógica', color: 'var(--ed-ochre)', target: [1, 1, 0, 1, 1] },
      { code: '01', label: 'Recepção', color: 'var(--ed-terracotta)', target: [1, 0, 1, 0, 1] },
    ],
  },
];

interface DecompositionStageProps {
  isActive: boolean;
  completedLevels: boolean[];
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function DecompositionStage({
  isActive,
  completedLevels,
  onLevelComplete,
  onNextPillar,
}: DecompositionStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [decomposed, setDecomposed] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [validation, setValidation] = useState<'idle' | 'error' | 'success'>('idle');
  const [pulseKey, setPulseKey] = useState<string | null>(null);
  const [errorTick, setErrorTick] = useState(0);
  const level = LEVELS[levelIdx];

  const [grid, setGrid] = useState<number[][]>(() =>
    LEVELS[0].modules.map((m) => m.target.map(() => 0)),
  );

  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);

  const stopDemo = useCallback(() => {
    runIdRef.current += 1;
    activeRunRef.current = null;
    setDemoRunning(false);
  }, []);

  const resetLevel = useCallback(
    (nextIdx = levelIdx, keepDecomposed = false) => {
      runIdRef.current += 1;
      activeRunRef.current = null;
      setDemoRunning(false);
      setLevelIdx(nextIdx);
      setDecomposed(keepDecomposed);
      setValidation('idle');
      setPulseKey(null);
      setGrid(LEVELS[nextIdx].modules.map((m) => m.target.map(() => 0)));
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

  const moduleStatuses = level.modules.map((m, r) =>
    m.target.every((val, c) => grid[r]?.[c] === val),
  );
  const allSolved = moduleStatuses.every(Boolean);

  const toggleCell = (r: number, c: number) => {
    if (demoRunning) return;
    if (validation !== 'idle') setValidation('idle');
    setPulseKey(`${r}-${c}-${Date.now()}`);
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row,
      ),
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

    if (!decomposed) {
      setValidation('error');
      setErrorTick((t) => t + 1);
      return;
    }

    if (allSolved) {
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
    setDecomposed(true);
    setValidation('idle');
    const blank = level.modules.map((m) => m.target.map(() => 0));
    setGrid(blank);

    const current = blank.map((r) => [...r]);
    try {
      await demoStepDelay(650);
      for (let r = level.modules.length - 1; r >= 0; r--) {
        for (let c = 0; c < level.cols; c++) {
          if (runIdRef.current !== myRun) return;
          if (level.modules[r].target[c] === 1) {
            await demoStepDelay(580);
            if (runIdRef.current !== myRun) return;
            current[r][c] = 1;
            setPulseKey(`${r}-${c}-${Date.now()}`);
            setGrid(current.map((row) => [...row]));
          }
        }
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

  const totalCells = level.modules.length * level.cols;
  const isThreeModules = level.modules.length === 3;
  const lastCellPrefix = pulseKey ? pulseKey.split('-').slice(0, 2).join('-') : '';
  const hasNextLevel = levelIdx < LEVELS.length - 1;

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-label="Pilar 01: Decomposição"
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
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
                boxShadow: '2px 2px 0 var(--ed-shadow)',
              }}
            >
              01
            </span>
            <h2 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide leading-none">
              Decomposição
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Níveis de Decomposição">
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
                    backgroundColor: active ? 'var(--ed-terracotta)' : 'var(--ed-surface)',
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

        {/* Bloco Inteiro — Gabarito Visual 16-bit */}
        <div
          className="ed-zone p-4 border-2 rounded-[2px] flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="space-y-1">
            <div
              className="font-display text-sm font-bold tracking-wider uppercase"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              Gabarito · {level.name}
            </div>
            <div className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-muted)' }}>
              {decomposed
                ? `Reproduza cada linha nos ${level.modules.length} módulos`
                : `${totalCells} blocos acoplados`}
            </div>
          </div>

          <div
            className={`p-2.5 rounded-[2px] border-2 space-y-1.5 ${
              validation === 'success' ? 'mc-anim-pop' : ''
            }`}
            style={{
              backgroundColor: 'var(--ed-surface)',
              borderColor: 'var(--ed-border)',
              boxShadow: '3px 3px 0 var(--ed-shadow)',
            }}
            aria-label="Gabarito da estrutura inteira"
          >
            {level.modules.map((mod) => (
              <div key={mod.code} className="flex items-center gap-2">
                <span
                  className="font-display text-xs font-bold w-5 text-right shrink-0"
                  style={{ color: mod.color }}
                >
                  {mod.code}
                </span>
                <div
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${level.cols}, 30px)` }}
                >
                  {mod.target.map((targetVal, c) => (
                    <div
                      key={c}
                      className={`w-[30px] h-[30px] rounded-[2px] flex items-center justify-center ${
                        targetVal === 1 ? 'mc-brick' : ''
                      }`}
                      style={{
                        backgroundColor: targetVal === 1 ? mod.color : 'var(--ed-bg)',
                        border:
                          targetVal === 1
                            ? '2px solid var(--ed-border)'
                            : '1.5px dashed var(--ed-line)',
                        opacity: targetVal === 0 ? 0.45 : 1,
                      }}
                    >
                      {targetVal === 1 && (
                        <span
                          className="w-1.5 h-1.5 inline-block"
                          style={{ backgroundColor: 'var(--ed-on-accent)', opacity: 0.85 }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Área de Submódulos */}
        {!decomposed ? (
          <div
            className="py-5 px-4 text-center space-y-3 border-2 border-dashed rounded-[2px]"
            style={{ borderColor: 'var(--ed-line)', backgroundColor: 'var(--ed-bg)' }}
          >
            <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              Separe o gabarito acima em <strong>{level.modules.length} submódulos</strong> para
              montá-los.
            </p>
            <button
              type="button"
              onClick={() => {
                setDecomposed(true);
                setValidation('idle');
              }}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
              }}
            >
              <Scissors className="w-4 h-4" strokeWidth={2} />
              <span>
                Decompor em <span className="font-editorial-mono">{level.modules.length}</span>{' '}
                Partes
              </span>
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3 ${
              isThreeModules ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
            }`}
          >
            {level.modules.map((mod, r) => {
              const solved = moduleStatuses[r];
              const showModuleOk = validation === 'success' && solved;
              const showModuleErr = validation === 'error' && !solved;

              return (
                <div
                  key={`${levelIdx}-${mod.code}-${showModuleErr ? errorTick : 0}`}
                  className={`ed-zone p-3.5 rounded-[2px] border-2 transition-colors ${
                    showModuleErr ? 'mc-anim-shake' : 'mc-anim-card-in'
                  }`}
                  style={{
                    animationDelay: showModuleErr ? undefined : `${r * 65}ms`,
                    borderRightColor: showModuleOk
                      ? 'var(--ed-forest)'
                      : showModuleErr
                        ? 'var(--ed-terracotta)'
                        : 'var(--ed-border)',
                    borderBottomColor: showModuleOk
                      ? 'var(--ed-forest)'
                      : showModuleErr
                        ? 'var(--ed-terracotta)'
                        : 'var(--ed-border)',
                    borderLeftColor: showModuleOk
                      ? 'var(--ed-forest)'
                      : showModuleErr
                        ? 'var(--ed-terracotta)'
                        : 'var(--ed-border)',
                    borderTopWidth: '4px',
                    borderTopColor: showModuleOk
                      ? 'var(--ed-forest)'
                      : showModuleErr
                        ? 'var(--ed-terracotta)'
                        : mod.color,
                    boxShadow: '3px 3px 0 var(--ed-shadow-soft)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="font-display text-sm font-bold uppercase truncate"
                      style={{ color: mod.color }}
                    >
                      {mod.code} · {mod.label}
                    </span>
                    {showModuleOk && (
                      <span
                        className="font-display text-xs font-bold shrink-0 inline-flex items-center gap-1 mc-anim-pop"
                        style={{ color: 'var(--ed-forest)' }}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        OK
                      </span>
                    )}
                    {showModuleErr && (
                      <span
                        className="font-display text-xs font-bold shrink-0"
                        style={{ color: 'var(--ed-terracotta)' }}
                      >
                        REVISAR
                      </span>
                    )}
                  </div>

                  {/* Todos os quadradinhos começam igualmente tracejados (sem dica pré-marcada) */}
                  <div
                    className="grid gap-1.5 justify-center py-1"
                    style={{
                      gridTemplateColumns: `repeat(${level.cols}, minmax(40px, 44px))`,
                    }}
                  >
                    {mod.target.map((targetVal, c) => {
                      const active = grid[r]?.[c] === 1;
                      const isWrongOnCheck = validation === 'error' && active !== (targetVal === 1);
                      const isRecent = lastCellPrefix === `${r}-${c}`;
                      return (
                        <button
                          key={isRecent ? pulseKey : `${r}-${c}`}
                          type="button"
                          onClick={() => toggleCell(r, c)}
                          aria-pressed={active}
                          aria-label={`${mod.code} ${mod.label}, bloco ${c + 1}: ${
                            active ? 'selecionado' : 'desmarcado'
                          }`}
                          className={`h-11 rounded-[2px] flex items-center justify-center cursor-pointer transition-colors ${
                            active ? 'mc-brick' : ''
                          } ${isRecent ? 'mc-anim-pop' : ''}`}
                          style={{
                            backgroundColor: active ? mod.color : 'var(--ed-surface)',
                            border: `2px ${active ? 'solid' : 'dashed'} ${
                              isWrongOnCheck
                                ? 'var(--ed-terracotta)'
                                : active
                                  ? 'var(--ed-border)'
                                  : 'var(--ed-edge)'
                            }`,
                          }}
                        >
                          {active && (
                            <span
                              className="w-2 h-2 inline-block"
                              style={{ backgroundColor: 'var(--ed-on-accent)', opacity: 0.85 }}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Feedback somente após clicar em validar/avançar + Controles */}
      <div className="space-y-3">
        {validation !== 'idle' && (
          <div
            key={`${validation}-${errorTick}`}
            role="status"
            aria-live="polite"
            className={`ed-status px-3.5 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 rounded-[2px] border-2 ${
              validation === 'error' ? 'mc-anim-shake' : 'mc-anim-pop'
            }`}
            style={{
              borderColor:
                validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-terracotta)',
              boxShadow: '2px 2px 0 var(--ed-shadow-soft)',
            }}
          >
            <div className="flex items-center gap-2">
              {validation === 'success' ? (
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  strokeWidth={2}
                  style={{ color: 'var(--ed-forest)' }}
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 shrink-0"
                  strokeWidth={2}
                  style={{ color: 'var(--ed-terracotta)' }}
                />
              )}
              <span style={{ color: 'var(--ed-text-sec)' }}>
                {validation === 'success'
                  ? 'Correto! Os submódulos batem com o gabarito.'
                  : !decomposed
                    ? 'Decomponha a estrutura antes de avançar.'
                    : 'Ainda não bate com o gabarito. Revise os módulos destacados.'}
              </span>
            </div>

            {validation === 'error' && decomposed && (
              <button
                type="button"
                onClick={() => resetLevel(levelIdx, true)}
                className="font-display text-xs font-bold uppercase underline cursor-pointer"
                style={{ color: 'var(--ed-terracotta)' }}
              >
                Tentar novamente
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runLiveDemo}
              className="ed-btn"
              style={{
                borderColor: 'var(--ed-terracotta)',
                color: 'var(--ed-terracotta)',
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
            style={
              validation === 'success'
                ? {
                    backgroundColor: 'var(--ed-forest)',
                    borderColor: 'var(--ed-border)',
                    color: 'var(--ed-on-accent)',
                  }
                : decomposed
                  ? {
                      backgroundColor: 'var(--ed-terracotta)',
                      borderColor: 'var(--ed-border)',
                      color: 'var(--ed-on-accent)',
                    }
                  : undefined
            }
          >
            {validation === 'success' ? (
              hasNextLevel ? (
                <>
                  Ir para Nível <span className="font-editorial-mono">0{levelIdx + 2}</span>
                </>
              ) : (
                <>
                  Ir para Pilar <span className="font-editorial-mono">02</span>: Padrões
                </>
              )
            ) : hasNextLevel ? (
              <>
                Próximo Nível <span className="font-editorial-mono">(0{levelIdx + 2})</span>
              </>
            ) : (
              'Avançar para Padrões'
            )}
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </section>
  );
}
