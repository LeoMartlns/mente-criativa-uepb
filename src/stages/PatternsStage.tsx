import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react';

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
      'A sequência de 12 sinais repete um ciclo de 3 formas (● ➔ ▲ ➔ ■). Clique nos blocos tracejados (#3, #8 e #11) para restaurar a periodicidade.',
    cols: 6,
    symbolCount: 3,
    target: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2],
    initial: [0, 1, 0, 0, 1, 2, 0, 2, 2, 0, 0, 2],
    editable: [2, 7, 10],
    ruleFormula: '4 × [ ●  ▲  ■ ]',
    savingsLabel: '75% menos símbolos',
  },
  {
    id: 1,
    name: 'Nível 02 · Onda Simétrica',
    description:
      'Observe o padrão de ida e volta a cada 4 passos (● ➔ ▲ ➔ ■ ➔ ▲). Sincronize as 4 células tracejadas para extrair o bloco gerador.',
    cols: 6,
    symbolCount: 3,
    target: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1],
    initial: [0, 1, 2, 0, 0, 2, 2, 1, 2, 1, 2, 0],
    editable: [3, 5, 8, 11],
    ruleFormula: '3 × [ ●  ▲  ■  ▲ ]',
    savingsLabel: '67% menos símbolos',
  },
  {
    id: 2,
    name: 'Nível 03 · Matriz Diagonal 4×4',
    description:
      'Neste padrão bidimensional de 16 células, cada linha desloca a sequência [● ▲ ■ ◆] em 1 posição para a esquerda. Corrija as 4 células tracejadas.',
    isMatrix: true,
    cols: 4,
    symbolCount: 4,
    target: [
      0, 1, 2, 3,
      1, 2, 3, 0,
      2, 3, 0, 1,
      3, 0, 1, 2,
    ],
    initial: [
      0, 1, 0, 3,
      1, 2, 3, 2,
      2, 0, 0, 1,
      3, 0, 1, 0,
    ],
    editable: [2, 7, 9, 15],
    ruleFormula: 'S(L, C) = (L + C) mod 4',
    savingsLabel: '1 regra substitui 16 células',
  },
];

interface PatternsStageProps {
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function PatternsStage({ onLevelComplete, onNextPillar }: PatternsStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [tape, setTape] = useState<number[]>(() => [...LEVELS[0].initial]);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoAbortRef = useRef(false);

  const level = LEVELS[levelIdx];
  const isSynced = level.target.every((val, i) => tape[i] === val);
  const matchedEditable = level.editable.filter((idx) => tape[idx] === level.target[idx]).length;

  useEffect(() => {
    if (isSynced) {
      onLevelComplete(levelIdx);
    }
  }, [isSynced, levelIdx, onLevelComplete]);

  useEffect(() => {
    return () => {
      demoAbortRef.current = true;
    };
  }, []);

  const resetLevel = (nextIdx = levelIdx) => {
    demoAbortRef.current = true;
    setDemoRunning(false);
    setLevelIdx(nextIdx);
    setTape([...LEVELS[nextIdx].initial]);
  };

  const cycleTile = (idx: number) => {
    if (demoRunning || !level.editable.includes(idx)) return;
    setTape((prev) =>
      prev.map((val, i) => (i === idx ? (val + 1) % level.symbolCount : val)),
    );
  };

  const runLiveDemo = async () => {
    demoAbortRef.current = false;
    setDemoRunning(true);
    const current = [...level.initial];
    setTape([...current]);

    for (const idx of level.editable) {
      await new Promise((res) => setTimeout(res, 380));
      if (demoAbortRef.current) return;
      current[idx] = level.target[idx];
      setTape([...current]);
    }
    setDemoRunning(false);
  };

  return (
    <section className="ed-card p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div
          className="pb-3.5 border-b-[1.5px] flex flex-wrap items-start justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div>
            <div
              className="ed-eyebrow flex items-center gap-2 mb-1"
              style={{ color: 'var(--ed-ochre)' }}
            >
              <span
                className="inline-block w-5 h-[3px]"
                style={{ backgroundColor: 'var(--ed-ochre)' }}
              />
              <span>PILAR 02 · SINTETIZADOR DE REGULARIDADES</span>
            </div>
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Reconhecimento de Padrões e Compressão
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((lv, idx) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => resetLevel(idx)}
                className="font-editorial-mono text-[11px] font-bold px-2.5 py-1 rounded border-[1.5px] cursor-pointer transition-colors"
                style={{
                  borderColor: levelIdx === idx ? 'var(--ed-ochre)' : 'var(--ed-line)',
                  backgroundColor: levelIdx === idx ? 'var(--ed-ochre)' : 'var(--ed-bg)',
                  color: levelIdx === idx ? '#FAF6F5' : 'var(--ed-text-sec)',
                }}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <div
            className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase"
            style={{ color: 'var(--ed-ochre)' }}
          >
            {level.name} · SINCRONIZADOS: {matchedEditable}/{level.editable.length}
          </div>
          <p className="text-sm" style={{ color: 'var(--ed-text-sec)' }}>
            {level.description}
          </p>
        </div>

        {/* Grade / Fita de Sinais */}
        <div
          className={`grid gap-2.5 ${level.isMatrix ? 'max-w-xs mx-auto' : ''}`}
          style={{
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
          }}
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
                className={`aspect-square rounded-lg flex flex-col items-center justify-center transition-all select-none ${
                  isEd ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default'
                }`}
                style={{
                  backgroundColor: isEd ? 'var(--ed-bg)' : 'var(--ed-surface-alt)',
                  border: isEd
                    ? `2px ${isCorrect ? 'solid' : 'dashed'} ${
                        isCorrect ? 'var(--ed-forest)' : 'var(--ed-ochre)'
                      }`
                    : '1.5px solid var(--ed-line)',
                }}
                title={
                  isEd
                    ? `Posição #${idx + 1} (${sym.label}) — clique para alternar forma`
                    : `Posição fixa #${idx + 1} (${sym.label})`
                }
              >
                <span className="text-2xl leading-none" style={{ color: sym.color }}>
                  {sym.glyph}
                </span>
                <span
                  className="font-editorial-mono text-[10px] mt-1 font-semibold"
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

        {/* Painel de Compressão em Tempo Real */}
        <div
          className="ed-well p-4 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: isSynced ? 'var(--ed-forest)' : 'var(--ed-line)' }}
        >
          <div className="space-y-1">
            <div
              className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase flex items-center gap-1.5"
              style={{ color: isSynced ? 'var(--ed-forest)' : 'var(--ed-ochre)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>COMPRESSÃO POR RECONHECIMENTO DE PADRÃO</span>
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--ed-text-sec)' }}>
              {isSynced
                ? `Regularidade extraída com sucesso (${level.savingsLabel}).`
                : 'Alinhe as células tracejadas para que o sistema identifique e comprima a lei de formação.'}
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
            {isSynced ? level.ruleFormula : 'Aguardando padrão...'}
          </div>
        </div>
      </div>

      {/* Status + Controles */}
      <div className="space-y-3">
        <div
          className="ed-well px-4 py-3 text-sm flex items-start gap-2.5"
          style={{ borderColor: isSynced ? 'var(--ed-forest)' : 'var(--ed-line)' }}
        >
          {isSynced && (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--ed-forest)' }}
            />
          )}
          <div style={{ color: 'var(--ed-text-sec)' }}>
            <strong
              className="font-editorial-mono text-xs uppercase tracking-wider mr-1.5"
              style={{ color: isSynced ? 'var(--ed-forest)' : 'var(--ed-text)' }}
            >
              {isSynced ? 'Padrão Sincronizado:' : 'Como funciona:'}
            </strong>
            {isSynced
              ? 'Ao descobrir a regra que se repete, deixamos de memorizar cada elemento isolado e passamos a gerar a solução completa por uma única expressão.'
              : 'Cada clique em uma célula tracejada alterna sua forma geométrica até restabelecer o ritmo exato da sequência.'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runLiveDemo}
              disabled={demoRunning}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-ochre)',
                borderColor: 'var(--ed-ochre)',
                color: '#FAF6F5',
              }}
            >
              <Play className="w-3.5 h-3.5" />
              {demoRunning ? 'Demonstrando...' : 'Demonstrar ao Vivo'}
            </button>
            <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
              <RotateCcw className="w-3.5 h-3.5" />
              Desalinhar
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
                  color: '#FAF6F5',
                }}
              >
                Nível 0{levelIdx + 2} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="button" onClick={onNextPillar} className="ed-btn">
                Pilar 03: Abstração <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
