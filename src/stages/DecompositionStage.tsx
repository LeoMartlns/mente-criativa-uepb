import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, Scissors } from 'lucide-react';

interface DecompositionLevel {
  id: number;
  name: string;
  scenario: string;
  cols: number;
  modules: {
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
      { label: 'Módulo C · Núcleo', color: 'var(--ed-slate)', target: [0, 1, 1, 0] },
      { label: 'Módulo B · Pilares', color: 'var(--ed-ochre)', target: [1, 0, 0, 1] },
      { label: 'Módulo A · Base', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 1,
    name: 'Nível 02 · Laboratório 4×4',
    scenario: 'Decomponha a infraestrutura de um laboratório escolar (16 pontos) em 4 subsistemas independentes.',
    cols: 4,
    modules: [
      { label: '04 · Projetor Docente', color: 'var(--ed-forest)', target: [0, 1, 1, 0] },
      { label: '03 · Bancada Norte', color: 'var(--ed-slate)', target: [1, 0, 1, 1] },
      { label: '02 · Bancada Sul', color: 'var(--ed-ochre)', target: [1, 1, 0, 1] },
      { label: '01 · Rede Elétrica', color: 'var(--ed-terracotta)', target: [1, 1, 1, 1] },
    ],
  },
  {
    id: 2,
    name: 'Nível 03 · Feira Escolar 4×5',
    scenario: 'Um evento com 20 posições acopladas torna-se gerenciável ao ser separado em 4 setores de 5 blocos.',
    cols: 5,
    modules: [
      { label: '04 · Palco Principal', color: 'var(--ed-forest)', target: [0, 1, 1, 1, 0] },
      { label: '03 · Área Desplugada', color: 'var(--ed-slate)', target: [1, 0, 1, 0, 1] },
      { label: '02 · Matemática & Lógica', color: 'var(--ed-ochre)', target: [1, 1, 0, 1, 1] },
      { label: '01 · Recepção & Folder', color: 'var(--ed-terracotta)', target: [1, 0, 1, 0, 1] },
    ],
  },
];

interface DecompositionStageProps {
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function DecompositionStage({ onLevelComplete, onNextPillar }: DecompositionStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [decomposed, setDecomposed] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const level = LEVELS[levelIdx];

  const [grid, setGrid] = useState<number[][]>(() =>
    LEVELS[0].modules.map((m) => m.target.map(() => 0)),
  );

  const demoAbortRef = useRef(false);

  const resetLevel = (nextIdx = levelIdx) => {
    demoAbortRef.current = true;
    setDemoRunning(false);
    setLevelIdx(nextIdx);
    setDecomposed(false);
    setGrid(LEVELS[nextIdx].modules.map((m) => m.target.map(() => 0)));
  };

  const moduleStatuses = level.modules.map((m, r) =>
    m.target.every((val, c) => grid[r]?.[c] === val),
  );
  const allSolved = moduleStatuses.every(Boolean);

  useEffect(() => {
    if (allSolved) {
      onLevelComplete(levelIdx);
    }
  }, [allSolved, levelIdx, onLevelComplete]);

  useEffect(() => {
    return () => {
      demoAbortRef.current = true;
    };
  }, []);

  const toggleCell = (r: number, c: number) => {
    if (demoRunning) return;
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row,
      ),
    );
  };

  const runLiveDemo = async () => {
    demoAbortRef.current = false;
    setDemoRunning(true);
    setDecomposed(true);
    const blank = level.modules.map((m) => m.target.map(() => 0));
    setGrid(blank);

    const current = blank.map((r) => [...r]);
    for (let r = level.modules.length - 1; r >= 0; r--) {
      for (let c = 0; c < level.cols; c++) {
        if (demoAbortRef.current) return;
        if (level.modules[r].target[c] === 1) {
          await new Promise((res) => setTimeout(res, 170));
          if (demoAbortRef.current) return;
          current[r][c] = 1;
          setGrid(current.map((row) => [...row]));
        }
      }
    }
    setDemoRunning(false);
  };

  const totalCells = level.modules.length * level.cols;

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
              style={{ color: 'var(--ed-terracotta)' }}
            >
              <span
                className="inline-block w-5 h-[3px]"
                style={{ backgroundColor: 'var(--ed-terracotta)' }}
              />
              <span>PILAR 01 · BANCADA DEMONSTRATIVA</span>
            </div>
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Decomposição: Divisão Modular de Problemas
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
                  borderColor: levelIdx === idx ? 'var(--ed-terracotta)' : 'var(--ed-line)',
                  backgroundColor: levelIdx === idx ? 'var(--ed-terracotta)' : 'var(--ed-bg)',
                  color: levelIdx === idx ? '#FAF6F5' : 'var(--ed-text-sec)',
                }}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Estrutura Global Integrada */}
        <div className="ed-well p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-md">
            <div
              className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              {level.name} · ESTRUTURA INTEGRADA ({totalCells} CÉLULAS)
            </div>
            <p className="text-sm" style={{ color: 'var(--ed-text-sec)' }}>
              {level.scenario}
            </p>
            <div
              className="font-editorial-mono text-xs pt-1 flex items-center gap-2"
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
            className="grid gap-1.5 p-2.5 rounded-md border"
            style={{
              gridTemplateColumns: `repeat(${level.cols}, 30px)`,
              borderColor: 'var(--ed-line)',
              backgroundColor: 'var(--ed-surface)',
            }}
            aria-label="Visualização da estrutura global integrada"
          >
            {level.modules.map((mod, r) =>
              mod.target.map((targetVal, c) => {
                const active = grid[r]?.[c] === 1;
                return (
                  <div
                    key={`${r}-${c}`}
                    className="w-[30px] h-[30px] rounded flex items-center justify-center font-editorial-mono text-xs font-bold transition-all duration-200"
                    style={{
                      backgroundColor: active ? mod.color : 'transparent',
                      border: `1.5px solid ${targetVal === 1 ? mod.color : 'var(--ed-line)'}`,
                      color: active ? '#FAF6F5' : 'var(--ed-text-muted)',
                      opacity: targetVal === 0 && !active ? 0.38 : 1,
                    }}
                  >
                    {active ? '■' : targetVal === 1 ? '·' : ''}
                  </div>
                );
              }),
            )}
          </div>
        </div>

        {/* Área de Submódulos */}
        {!decomposed ? (
          <div className="ed-well border-dashed p-7 text-center space-y-3">
            <p className="text-sm max-w-lg mx-auto" style={{ color: 'var(--ed-text-sec)' }}>
              A estrutura acima está unificada em um bloco monolítico de{' '}
              <strong>{totalCells} posições</strong>. Clique abaixo para aplicar a{' '}
              <strong>Decomposição</strong> e separá-la em{' '}
              <strong>{level.modules.length} submódulos independentes</strong>:
            </p>
            <button
              type="button"
              onClick={() => setDecomposed(true)}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: '#FAF6F5',
              }}
            >
              <Scissors className="w-3.5 h-3.5" />
              Decompor em {level.modules.length} Submódulos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {level.modules.map((mod, r) => {
              const solved = moduleStatuses[r];
              return (
                <div
                  key={mod.label}
                  className="ed-well p-3.5 transition-all"
                  style={{
                    borderColor: solved ? mod.color : 'var(--ed-line)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="font-editorial-mono text-[11px] font-bold tracking-wider uppercase"
                      style={{ color: mod.color }}
                    >
                      {mod.label}
                    </span>
                    <span
                      className="font-editorial-mono text-[10px] font-bold"
                      style={{ color: solved ? 'var(--ed-forest)' : 'var(--ed-text-muted)' }}
                    >
                      {solved ? 'RESOLVIDO ✓' : 'PENDENTE'}
                    </span>
                  </div>

                  <div
                    className="grid gap-2 justify-center py-1"
                    style={{ gridTemplateColumns: `repeat(${level.cols}, 36px)` }}
                  >
                    {mod.target.map((targetVal, c) => {
                      const active = grid[r]?.[c] === 1;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => toggleCell(r, c)}
                          className="w-9 h-9 rounded flex items-center justify-center font-editorial-mono text-xs font-bold cursor-pointer transition-all hover:scale-105"
                          style={{
                            backgroundColor: active ? mod.color : 'var(--ed-surface)',
                            border: `1.5px ${active ? 'solid' : 'dashed'} ${
                              targetVal === 1 ? mod.color : 'var(--ed-line)'
                            }`,
                            color: active ? '#FAF6F5' : 'var(--ed-text-muted)',
                          }}
                          title={
                            targetVal === 1
                              ? 'Posição alvo deste submódulo — clique para ativar'
                              : 'Posição vazia (mantenha desativada)'
                          }
                        >
                          {active ? '■' : targetVal === 1 ? '□' : '·'}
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

      {/* Status + Controles */}
      <div className="space-y-3">
        <div
          className="ed-well px-4 py-3 text-sm flex items-start gap-2.5"
          style={{ borderColor: allSolved ? 'var(--ed-forest)' : 'var(--ed-line)' }}
        >
          {allSolved && (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--ed-forest)' }}
            />
          )}
          <div style={{ color: 'var(--ed-text-sec)' }}>
            <strong
              className="font-editorial-mono text-xs uppercase tracking-wider mr-1.5"
              style={{ color: allSolved ? 'var(--ed-forest)' : 'var(--ed-text)' }}
            >
              {allSolved ? 'Recomposição Concluída:' : 'Instrução:'}
            </strong>
            {allSolved
              ? `Todos os ${level.modules.length} submódulos foram resolvidos separadamente e reconstruíram a estrutura global de ${totalCells} células.`
              : decomposed
                ? 'Clique nos blocos tracejados (□) em cada submódulo para ativá-los e observe a estrutura global se recompor automaticamente.'
                : 'Acione o botão de decomposição para quebrar o problema completo em partes menores.'}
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
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: '#FAF6F5',
              }}
            >
              <Play className="w-3.5 h-3.5" />
              {demoRunning ? 'Demonstrando...' : 'Demonstrar ao Vivo'}
            </button>
            <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
              <RotateCcw className="w-3.5 h-3.5" />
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
                  color: '#FAF6F5',
                }}
              >
                Nível 0{levelIdx + 2} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="button" onClick={onNextPillar} className="ed-btn">
                Pilar 02: Padrões <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
