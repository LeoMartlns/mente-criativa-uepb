import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  Repeat,
  RotateCcw,
  Square,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

interface PatternLevel {
  id: number;
  name: string;
  description: string;
  isMatrix?: boolean;
  cols: number;
  symbolCount: number;
  target: number[];
  initial: number[];
  editable: number[];
  ruleFormula: string;
  savingsLabel: string;
}

const SYMBOLS = [
  { glyph: '●', label: 'Círculo', color: 'var(--ed-terracotta)' },
  { glyph: '▲', label: 'Triângulo', color: 'var(--ed-ochre)' },
  { glyph: '■', label: 'Quadrado', color: 'var(--ed-slate)' },
  { glyph: '◆', label: 'Losango', color: 'var(--ed-forest)' },
];

const LEVELS: PatternLevel[] = [
  {
    id: 0,
    name: 'Nível 01 · Ciclo Ternário',
    description:
      'A sequência de 12 sinais repete um ciclo de 3 formas (● → ▲ → ■). Toque nos blocos tracejados (#3, #8 e #11) para restaurar a periodicidade.',
    cols: 6,
    symbolCount: 3,
    target: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2],
    initial: [0, 1, 0, 0, 1, 2, 0, 2, 2, 0, 0, 2],
    editable: [2, 7, 10],
    ruleFormula: '4 × [ ●  ▲  ■ ]',
    savingsLabel: '75% menos símbolos (3 no lugar de 12)',
  },
  {
    id: 1,
    name: 'Nível 02 · Onda Simétrica',
    description:
      'Observe o padrão de ida e volta a cada 4 passos (● → ▲ → ■ → ▲). Sincronize as 4 células tracejadas para extrair o bloco gerador.',
    cols: 6,
    symbolCount: 3,
    target: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1],
    initial: [0, 1, 2, 0, 0, 2, 2, 1, 2, 1, 2, 0],
    editable: [3, 5, 8, 11],
    ruleFormula: '3 × [ ●  ▲  ■  ▲ ]',
    savingsLabel: '67% menos símbolos (4 no lugar de 12)',
  },
  {
    id: 2,
    name: 'Nível 03 · Matriz Diagonal 4×4',
    description:
      'Neste padrão bidimensional de 16 células, cada linha desloca [● ▲ ■ ◆] em 1 posição para a esquerda. Corrija as 4 células tracejadas.',
    isMatrix: true,
    cols: 4,
    symbolCount: 4,
    target: [0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2],
    initial: [0, 1, 0, 3, 1, 2, 3, 2, 2, 0, 0, 1, 3, 0, 1, 0],
    editable: [2, 7, 9, 15],
    ruleFormula: 'S(L, C) = (L + C) mod 4',
    savingsLabel: '1 regra gera todas as 16 células',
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
  const [demoRunning, setDemoRunning] = useState(false);
  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);

  const level = LEVELS[levelIdx];
  const isSynced = level.target.every((val, i) => tape[i] === val);
  const matchedEditable = level.editable.filter((idx) => tape[idx] === level.target[idx]).length;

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
    if (isSynced) {
      onLevelComplete(levelIdx);
    }
  }, [isSynced, levelIdx, onLevelComplete]);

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
    setTape((prev) =>
      prev.map((val, i) => (i === idx ? (val + 1) % level.symbolCount : val)),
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
    const current = [...level.initial];
    setTape([...current]);

    try {
      for (const idx of level.editable) {
        await demoStepDelay(360);
        if (runIdRef.current !== myRun) return;
        current[idx] = level.target[idx];
        setTape([...current]);
      }
    } finally {
      if (activeRunRef.current === null || activeRunRef.current === myRun) {
        activeRunRef.current = null;
        setDemoRunning(false);
      }
    }
  };

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-label="Pilar 02: Reconhecimento de Padrões"
    >
      <div className="space-y-4">
        <div
          className="pb-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-sm font-bold shrink-0"
              style={{ color: 'var(--ed-ochre)' }}
            >
              02
            </span>
            <h2 className="font-display text-base sm:text-xl font-bold uppercase tracking-tight">
              Reconhecimento de Padrões e Compressão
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
                  aria-label={`${lv.name}${done ? ' (concluído)' : ''}`}
                  className="ed-pill"
                  style={{
                    borderColor: active ? 'var(--ed-ochre)' : 'var(--ed-line)',
                    backgroundColor: active ? 'var(--ed-ochre)' : 'var(--ed-bg)',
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

        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--ed-ochre)' }}
            >
              {level.name}
            </span>
            <span
              className="font-editorial-mono text-xs font-bold"
              style={{ color: isSynced ? 'var(--ed-forest)' : 'var(--ed-text-muted)' }}
            >
              Sincronizados: {matchedEditable}/{level.editable.length}
            </span>
          </div>
          <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
            {level.description}
          </p>
        </div>

        {/* Grade / Fita de Sinais: 4 colunas no mobile para alvos ≥64px, 6 no desktop */}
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
            const sym = SYMBOLS[val];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => cycleTile(idx)}
                disabled={!isEd}
                aria-label={
                  isEd
                    ? `Posição ${idx + 1}: ${sym.label}, ${
                        isCorrect ? 'sincronizada' : 'fora do padrão'
                      } — toque para alternar forma`
                    : `Posição fixa ${idx + 1}: ${sym.label}`
                }
                className={`aspect-square min-h-[60px] rounded-lg flex flex-col items-center justify-center transition-colors select-none ${
                  isEd ? 'cursor-pointer' : 'cursor-default'
                }`}
                style={{
                  backgroundColor: isEd ? 'var(--ed-bg)' : 'var(--ed-surface-alt)',
                  border: isEd
                    ? `2px ${isCorrect ? 'solid' : 'dashed'} ${
                        isCorrect ? 'var(--ed-forest)' : 'var(--ed-ochre)'
                      }`
                    : '1.5px solid var(--ed-line)',
                }}
              >
                <span className="text-2xl leading-none" style={{ color: sym.color }} aria-hidden="true">
                  {sym.glyph}
                </span>
                <span
                  className="font-editorial-mono text-xs mt-1 font-semibold"
                  style={{
                    color: isEd
                      ? isCorrect
                        ? 'var(--ed-forest)'
                        : 'var(--ed-ochre)'
                      : 'var(--ed-text-muted)',
                  }}
                >
                  #{idx + 1} {isEd ? (isCorrect ? '✓' : '↻') : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Painel Único de Compressão + Status (elimina redundância e cabe na 1ª dobra) */}
        <div
          role="status"
          aria-live="polite"
          className="ed-status px-4 py-3 rounded flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: isSynced ? 'var(--ed-forest)' : 'var(--ed-line)' }}
        >
          <div className="space-y-1 max-w-md">
            <div
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase flex items-center gap-1.5"
              style={{ color: isSynced ? 'var(--ed-forest)' : 'var(--ed-ochre)' }}
            >
              {isSynced ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              ) : (
                <Repeat className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              )}
              <span>
                {isSynced ? `Padrão Sincronizado · ${level.savingsLabel}` : 'Compressão em Tempo Real'}
              </span>
            </div>
            <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              {isSynced
                ? 'Com a regra extraída, uma única expressão compacta gera toda a sequência.'
                : 'Toque nas células tracejadas para alternar sua forma até restabelecer o ritmo.'}
            </p>
          </div>

          <div
            className="font-editorial-mono text-sm font-bold px-3.5 py-2 rounded-md border-[1.5px]"
            style={{
              borderColor: isSynced ? 'var(--ed-forest)' : 'var(--ed-line)',
              backgroundColor: 'var(--ed-surface)',
              color: isSynced ? 'var(--ed-forest)' : 'var(--ed-text-muted)',
            }}
          >
            {isSynced ? level.ruleFormula : 'Aguardando padrão'}
          </div>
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
              backgroundColor: 'var(--ed-ochre)',
              borderColor: 'var(--ed-ochre)',
              color: 'var(--ed-on-accent)',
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
          {isSynced && levelIdx < LEVELS.length - 1 ? (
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
              Pilar 03: Abstração <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
