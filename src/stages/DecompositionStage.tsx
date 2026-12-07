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
  scenario: string;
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
    name: 'Nível 01 · Mosaico 3×4',
    scenario: 'Divida uma matriz de 12 células em 3 submódulos horizontais de 4 unidades.',
    cols: 4,
    modules: [
      { code: 'C', label: 'Núcleo', color: 'var(--ed-slate)', target: [0, 1, 1, 0] },
      { code: 'B', label: 'Pilares', color: 'var(--ed-ochre)', target: [1, 0, 0, 1] },
      { code: 'A', label: 'Base', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 1,
    name: 'Nível 02 · Laboratório 4×4',
    scenario:
      'Decomponha a infraestrutura de um laboratório escolar (16 pontos) em 4 subsistemas independentes.',
    cols: 4,
    modules: [
      { code: '04', label: 'Projetor Docente', color: 'var(--ed-forest)', target: [0, 1, 1, 0] },
      { code: '03', label: 'Bancada Norte', color: 'var(--ed-slate)', target: [1, 0, 1, 1] },
      { code: '02', label: 'Bancada Sul', color: 'var(--ed-ochre)', target: [1, 1, 0, 1] },
      { code: '01', label: 'Rede Elétrica', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 2,
    name: 'Nível 03 · Feira Escolar 4×5',
    scenario:
      'Um evento com 20 posições acopladas torna-se gerenciável ao ser separado em 4 setores de 5 blocos.',
    cols: 5,
    modules: [
      { code: '04', label: 'Palco Principal', color: 'var(--ed-forest)', target: [0, 1, 1, 1, 0] },
      { code: '03', label: 'Área Desplugada', color: 'var(--ed-slate)', target: [1, 0, 1, 0, 1] },
      { code: '02', label: 'Matemática & Lógica', color: 'var(--ed-ochre)', target: [1, 1, 0, 1, 1] },
      {
        code: '01',
        label: 'Recepção & Folder',
        color: 'var(--ed-terracotta)',
        target: [1, 0, 1, 0, 1],
      },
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
    (nextIdx = levelIdx) => {
      runIdRef.current += 1;
      activeRunRef.current = null;
      setDemoRunning(false);
      setLevelIdx(nextIdx);
      setDecomposed(false);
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

  // Atalho R para reiniciar nível ativo durante apresentação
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
  const wrongCellCount = level.modules.reduce(
    (acc, m, r) =>
      acc + m.target.filter((val, c) => val === 0 && grid[r]?.[c] === 1).length,
    0,
  );
  const allSolved = moduleStatuses.every(Boolean);

  useEffect(() => {
    if (allSolved) {
      onLevelComplete(levelIdx);
    }
  }, [allSolved, levelIdx, onLevelComplete]);

  const toggleCell = (r: number, c: number) => {
    if (demoRunning) return;
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row,
      ),
    );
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
    const blank = level.modules.map((m) => m.target.map(() => 0));
    setGrid(blank);

    const current = blank.map((r) => [...r]);
    try {
      for (let r = level.modules.length - 1; r >= 0; r--) {
        for (let c = 0; c < level.cols; c++) {
          if (runIdRef.current !== myRun) return;
          if (level.modules[r].target[c] === 1) {
            await demoStepDelay(170);
            if (runIdRef.current !== myRun) return;
            current[r][c] = 1;
            setGrid(current.map((row) => [...row]));
          }
        }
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

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-label="Pilar 01: Decomposição"
    >
      <div className="space-y-4">
        <div
          className="pb-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-sm font-bold shrink-0"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              01
            </span>
            <h2 className="font-display text-base sm:text-xl font-bold uppercase tracking-tight">
              Decomposição: Divisão Modular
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
                  aria-label={`${lv.name}${done ? ' (concluído)' : ''}`}
                  className="ed-pill"
                  style={{
                    borderColor: active ? 'var(--ed-terracotta)' : 'var(--ed-line)',
                    backgroundColor: active ? 'var(--ed-terracotta)' : 'var(--ed-bg)',
                    color: active ? 'var(--ed-on-accent)' : 'var(--ed-text-sec)',
                  }}
                >
                  <span>0{idx + 1}</span>
                  {done && <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Estrutura Global Integrada (zona tonal sem card aninhado) */}
        <div className="ed-zone p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-md">
            <div
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              {level.name} · {totalCells} Células
            </div>
            <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              {level.scenario}
            </p>
            <div
              className="font-editorial-mono text-xs pt-0.5 flex items-center gap-2"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              <span>Complexidade:</span>
              <strong style={{ color: 'var(--ed-text)' }}>
                {decomposed
                  ? `${level.modules.length} submódulos × ${level.cols} blocos`
                  : `${totalCells} blocos acoplados`}
              </strong>
            </div>
          </div>

          <div
            className="grid gap-1.5 p-2 rounded"
            style={{
              gridTemplateColumns: `repeat(${level.cols}, 30px)`,
              backgroundColor: 'var(--ed-surface)',
            }}
            aria-label="Visualização da estrutura global integrada"
          >
            {level.modules.map((mod, r) =>
              mod.target.map((targetVal, c) => {
                const active = grid[r]?.[c] === 1;
                const isWrong = active && targetVal === 0;
                return (
                  <div
                    key={`${r}-${c}`}
                    className="w-[30px] h-[30px] rounded flex items-center justify-center font-editorial-mono text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: isWrong
                        ? 'transparent'
                        : active
                          ? mod.color
                          : 'transparent',
                      border: `1.5px solid ${
                        isWrong
                          ? 'var(--ed-terracotta)'
                          : targetVal === 1
                            ? mod.color
                            : 'var(--ed-line)'
                      }`,
                      color: isWrong
                        ? 'var(--ed-terracotta)'
                        : active
                          ? 'var(--ed-on-accent)'
                          : 'var(--ed-text-muted)',
                      opacity: targetVal === 0 && !active ? 0.42 : 1,
                    }}
                  >
                    {isWrong ? '×' : active ? '■' : targetVal === 1 ? '·' : ''}
                  </div>
                );
              }),
            )}
          </div>
        </div>

        {/* Área de Submódulos */}
        {!decomposed ? (
          <div
            className="py-5 px-4 text-center space-y-3 border-t border-b border-dashed"
            style={{ borderColor: 'var(--ed-line)' }}
          >
            <p
              className="text-sm max-w-lg mx-auto text-pretty"
              style={{ color: 'var(--ed-text-sec)' }}
            >
              A estrutura acima está acoplada em um único bloco de{' '}
              <strong>{totalCells} posições</strong>. Acione a <strong>Decomposição</strong> para
              separá-la em <strong>{level.modules.length} submódulos independentes</strong>.
            </p>
            <button
              type="button"
              onClick={() => setDecomposed(true)}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: 'var(--ed-on-accent)',
              }}
            >
              <Scissors className="w-4 h-4" strokeWidth={1.5} />
              Decompor em {level.modules.length} Submódulos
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
              const modHasWrong = mod.target.some((tv, c) => tv === 0 && grid[r]?.[c] === 1);
              return (
                <div
                  key={`${mod.code}-${mod.label}`}
                  className="ed-zone p-3.5 transition-colors"
                  style={{
                    borderTop: `2.5px solid ${
                      solved
                        ? 'var(--ed-forest)'
                        : modHasWrong
                          ? 'var(--ed-terracotta)'
                          : mod.color
                    }`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="font-editorial-mono text-xs font-bold uppercase truncate"
                      style={{ color: mod.color }}
                    >
                      {mod.code} · {mod.label}
                    </span>
                    <span
                      className="font-editorial-mono text-xs font-bold shrink-0 inline-flex items-center gap-1"
                      style={{
                        color: solved
                          ? 'var(--ed-forest)'
                          : modHasWrong
                            ? 'var(--ed-terracotta)'
                            : 'var(--ed-text-muted)',
                      }}
                    >
                      {solved ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          OK
                        </>
                      ) : modHasWrong ? (
                        'AJUSTE'
                      ) : (
                        'PENDENTE'
                      )}
                    </span>
                  </div>

                  <div
                    className="grid gap-1.5 justify-center py-1"
                    style={{
                      gridTemplateColumns: `repeat(${level.cols}, minmax(40px, 44px))`,
                    }}
                  >
                    {mod.target.map((targetVal, c) => {
                      const active = grid[r]?.[c] === 1;
                      const isWrong = active && targetVal === 0;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => toggleCell(r, c)}
                          aria-pressed={active}
                          aria-label={`${mod.code} ${mod.label}, posição ${c + 1}: ${
                            isWrong
                              ? 'fora do alvo, ativada — toque para desativar'
                              : targetVal === 1
                                ? active
                                  ? 'alvo ativado'
                                  : 'posição alvo pendente — toque para ativar'
                                : 'posição vazia'
                          }`}
                          className="h-11 rounded flex items-center justify-center font-editorial-mono text-xs font-bold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: isWrong
                              ? 'var(--ed-surface-alt)'
                              : active
                                ? mod.color
                                : 'var(--ed-surface)',
                            border: `1.5px ${active ? 'solid' : 'dashed'} ${
                              isWrong
                                ? 'var(--ed-terracotta)'
                                : targetVal === 1
                                  ? mod.color
                                  : 'var(--ed-line)'
                            }`,
                            color: isWrong
                              ? 'var(--ed-terracotta)'
                              : active
                                ? 'var(--ed-on-accent)'
                                : 'var(--ed-text-muted)',
                          }}
                        >
                          {isWrong ? '×' : active ? '■' : targetVal === 1 ? '□' : '·'}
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

      {/* Status (exibido quando decomposto ou concluído, evitando repetição pré-decomposição) + Controles */}
      <div className="space-y-3">
        {decomposed && (
          <div
            role="status"
            aria-live="polite"
            className="ed-status px-3.5 py-2.5 text-sm flex items-start gap-2.5 rounded"
            style={{
              borderColor: allSolved
                ? 'var(--ed-forest)'
                : wrongCellCount > 0
                  ? 'var(--ed-terracotta)'
                  : 'var(--ed-line)',
            }}
          >
            {allSolved ? (
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                strokeWidth={1.75}
                style={{ color: 'var(--ed-forest)' }}
              />
            ) : wrongCellCount > 0 ? (
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                strokeWidth={1.75}
                style={{ color: 'var(--ed-terracotta)' }}
              />
            ) : null}
            <div style={{ color: 'var(--ed-text-sec)' }}>
              <strong
                className="font-editorial-mono text-xs uppercase tracking-wider mr-1.5"
                style={{
                  color: allSolved
                    ? 'var(--ed-forest)'
                    : wrongCellCount > 0
                      ? 'var(--ed-terracotta)'
                      : 'var(--ed-text)',
                }}
              >
                {allSolved
                  ? 'Recomposição Concluída:'
                  : wrongCellCount > 0
                    ? 'Bloco fora do alvo (×):'
                    : 'Interação:'}
              </strong>
              {allSolved
                ? `Todos os ${level.modules.length} submódulos foram resolvidos separadamente e reconstruíram a estrutura de ${totalCells} células.`
                : wrongCellCount > 0
                  ? `Há ${wrongCellCount} posição(ões) vazia(s) marcada(s) com × — toque nela novamente para desativar.`
                  : 'Ative os blocos tracejados (□) em cada submódulo e observe a planta global se recompor automaticamente.'}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runLiveDemo}
              className="ed-btn"
              style={{
                backgroundColor: decomposed ? 'var(--ed-terracotta)' : 'var(--ed-bg)',
                borderColor: 'var(--ed-terracotta)',
                color: decomposed ? 'var(--ed-on-accent)' : 'var(--ed-terracotta)',
              }}
            >
              {demoRunning ? (
                <>
                  <Square className="w-4 h-4" strokeWidth={1.5} />
                  Parar Demo
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={1.5} />
                  Demonstrar ao Vivo
                </>
              )}
            </button>
            <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
              <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              Reiniciar
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {allSolved && levelIdx < LEVELS.length - 1 ? (
              <button
                type="button"
                onClick={() => resetLevel(levelIdx + 1)}
                className="ed-btn"
                style={{
                  backgroundColor: 'var(--ed-forest)',
                  borderColor: 'var(--ed-forest)',
                  color: 'var(--ed-on-accent)',
                }}
              >
                Nível 0{levelIdx + 2} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            ) : (
              <button type="button" onClick={onNextPillar} className="ed-btn">
                Pilar 02: Padrões <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
