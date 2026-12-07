import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

type CommandType = 'FWD' | 'RIGHT' | 'LEFT' | 'LOOP2' | 'LOOP3';

interface CommandDef {
  type: CommandType;
  label: string;
  shortLabel: string;
  isLoop?: boolean;
}

const MAX_BLOCKS = 14;

const COMMANDS: CommandDef[] = [
  { type: 'FWD', label: 'Avançar 1', shortLabel: 'AVANÇAR' },
  { type: 'RIGHT', label: 'Girar Dir', shortLabel: 'GIRAR DIR' },
  { type: 'LEFT', label: 'Girar Esq', shortLabel: 'GIRAR ESQ' },
  { type: 'LOOP2', label: 'Repetir 2×', shortLabel: 'REPETIR 2×', isLoop: true },
  { type: 'LOOP3', label: 'Repetir 3× [Avançar]', shortLabel: 'REPETIR 3×', isLoop: true },
];

interface AlgoLevel {
  id: number;
  name: string;
  description: string;
  rows: number;
  cols: number;
  start: { r: number; c: number; dir: number }; // 0=Up, 1=Right, 2=Down, 3=Left
  goal: { r: number; c: number };
  walls: string[];
  collectibles: string[];
  parBlocks: number;
  demoProgram: CommandType[];
}

const LEVELS: AlgoLevel[] = [
  {
    id: 0,
    name: 'Nível 01 · Trajeto em L no Pátio',
    description:
      'Empilhe instruções para levar o estudante até o Laboratório (LAB) desviando dos muros. Dica: use 7 passos simples ou 3 blocos com REPETIR 3×.',
    rows: 5,
    cols: 6,
    start: { r: 4, c: 0, dir: 0 },
    goal: { r: 1, c: 3 },
    walls: ['3,1', '2,1', '4,3', '2,3', '0,2'],
    collectibles: [],
    parBlocks: 3,
    demoProgram: ['LOOP3', 'RIGHT', 'LOOP3'],
  },
  {
    id: 1,
    name: 'Nível 02 · Coleta com Loops',
    description:
      'Passe pelo Kit Desplugado (★) no pátio antes de alcançar o Laboratório (LAB). Combine blocos de repetição para compactar a solução.',
    rows: 5,
    cols: 6,
    start: { r: 4, c: 1, dir: 0 },
    goal: { r: 1, c: 5 },
    walls: ['3,2', '2,2', '3,4', '2,4', '4,4'],
    collectibles: ['1,1'],
    parBlocks: 4,
    demoProgram: ['LOOP3', 'RIGHT', 'LOOP3', 'FWD'],
  },
  {
    id: 2,
    name: 'Nível 03 · Circuito das Salas (2 Coletas)',
    description:
      'Desafio completo no pátio: colete os 2 Kits de Lógica (★) e chegue ao Laboratório (LAB) sem colidir com os muros.',
    rows: 5,
    cols: 6,
    start: { r: 4, c: 0, dir: 1 },
    goal: { r: 0, c: 5 },
    // Muro ajustado para '3,4' garantindo rota ótima válida pelos 2 kits até (0,5)
    walls: ['3,0', '3,1', '3,2', '1,2', '1,3', '3,4'],
    collectibles: ['4,3', '2,3'],
    parBlocks: 7,
    demoProgram: ['LOOP3', 'LEFT', 'LOOP2', 'RIGHT', 'LOOP2', 'LEFT', 'LOOP2'],
  },
];

interface AlgorithmsStageProps {
  isActive: boolean;
  completedLevels: boolean[];
  onLevelComplete: (levelIdx: number) => void;
  onOpenFolder: () => void;
}

export function AlgorithmsStage({
  isActive,
  completedLevels,
  onLevelComplete,
  onOpenFolder,
}: AlgorithmsStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx];

  const [program, setProgram] = useState<CommandType[]>([]);
  const [savedManualProgram, setSavedManualProgram] = useState<CommandType[] | null>(null);
  const [agent, setAgent] = useState(level.start);
  const [trail, setTrail] = useState<{ r: number; c: number }[]>([
    { r: level.start.r, c: level.start.c },
  ]);
  const [collected, setCollected] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [errorStep, setErrorStep] = useState(-1);
  const [hitWallKey, setHitWallKey] = useState<string | null>(null);
  const [runMode, setRunMode] = useState<'idle' | 'manual' | 'demo'>('idle');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'idle' | 'ok' | 'err'>('idle');

  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);
  const isRunning = runMode !== 'idle';

  const resetRunState = useCallback((lv: AlgoLevel) => {
    setAgent({ ...lv.start });
    setTrail([{ r: lv.start.r, c: lv.start.c }]);
    setCollected([]);
    setActiveStep(-1);
    setErrorStep(-1);
    setHitWallKey(null);
    setStatusMsg(null);
    setStatusKind('idle');
  }, []);

  const stopExecution = useCallback(() => {
    runIdRef.current += 1;
    activeRunRef.current = null;
    setRunMode('idle');
    setActiveStep(-1);
  }, []);

  const selectLevel = useCallback(
    (nextIdx: number) => {
      runIdRef.current += 1;
      activeRunRef.current = null;
      setRunMode('idle');
      setLevelIdx(nextIdx);
      setProgram([]);
      setSavedManualProgram(null);
      resetRunState(LEVELS[nextIdx]);
    },
    [resetRunState],
  );

  // Reiniciar reseta apenas a posição/execução (preserva a fila para depurar!)
  const resetPosition = useCallback(() => {
    runIdRef.current += 1;
    activeRunRef.current = null;
    setRunMode('idle');
    resetRunState(LEVELS[levelIdx]);
  }, [levelIdx, resetRunState]);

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
        resetPosition();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isActive, resetPosition]);

  const addCmd = (cmd: CommandType) => {
    if (isRunning || program.length >= MAX_BLOCKS) return;
    setErrorStep(-1);
    setHitWallKey(null);
    setSavedManualProgram(null);
    setProgram((prev) => [...prev, cmd]);
  };

  const removeCmd = (idx: number) => {
    if (isRunning) return;
    setErrorStep(-1);
    setHitWallKey(null);
    setSavedManualProgram(null);
    setProgram((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearProgram = () => {
    if (isRunning) return;
    setProgram([]);
    setSavedManualProgram(null);
    resetRunState(level);
  };

  const restoreManualProgram = () => {
    if (isRunning || !savedManualProgram) return;
    setProgram(savedManualProgram);
    setSavedManualProgram(null);
    resetRunState(level);
  };

  const executeProgram = async (cmdsToRun: CommandType[], mode: 'manual' | 'demo') => {
    if (cmdsToRun.length === 0) {
      setStatusKind('err');
      setStatusMsg('Adicione blocos de comando à fila antes de executar.');
      return;
    }

    const myRun = ++runIdRef.current;
    activeRunRef.current = myRun;
    setRunMode(mode);
    resetRunState(level);

    const dr = [-1, 0, 1, 0];
    const dc = [0, 1, 0, -1];
    const wallSet = new Set(level.walls);
    const collectSet = new Set(level.collectibles);

    let cur = { ...level.start };
    const curTrail = [{ r: cur.r, c: cur.c }];
    const curCollected = new Set<string>();

    try {
      for (let i = 0; i < cmdsToRun.length; i++) {
        if (runIdRef.current !== myRun) return;
        setActiveStep(i);
        const cmd = cmdsToRun[i];

        if (cmd === 'FWD' || cmd === 'LOOP2' || cmd === 'LOOP3') {
          const steps = cmd === 'LOOP3' ? 3 : cmd === 'LOOP2' ? 2 : 1;
          for (let s = 0; s < steps; s++) {
            await demoStepDelay(220);
            if (runIdRef.current !== myRun) return;

            const nr = cur.r + dr[cur.dir];
            const nc = cur.c + dc[cur.dir];
            const key = `${nr},${nc}`;

            if (nr < 0 || nr >= level.rows || nc < 0 || nc >= level.cols || wallSet.has(key)) {
              setErrorStep(i);
              setHitWallKey(wallSet.has(key) ? key : null);
              setStatusKind('err');
              setStatusMsg(
                `Colisão no passo ${i + 1}: o estudante encontrou um muro ou limite do pátio. Toque no × do bloco destacado para removê-lo.`,
              );
              return;
            }

            cur = { ...cur, r: nr, c: nc };
            curTrail.push({ r: nr, c: nc });
            if (collectSet.has(key)) {
              curCollected.add(key);
            }

            setAgent({ ...cur });
            setTrail([...curTrail]);
            setCollected(Array.from(curCollected));
          }
        } else if (cmd === 'RIGHT') {
          await demoStepDelay(210);
          if (runIdRef.current !== myRun) return;
          cur = { ...cur, dir: (cur.dir + 1) % 4 };
          setAgent({ ...cur });
        } else if (cmd === 'LEFT') {
          await demoStepDelay(210);
          if (runIdRef.current !== myRun) return;
          cur = { ...cur, dir: (cur.dir + 3) % 4 };
          setAgent({ ...cur });
        }
      }

      if (runIdRef.current !== myRun) return;

      const reachedGoal = cur.r === level.goal.r && cur.c === level.goal.c;
      const allItemsCollected = level.collectibles.every((k) => curCollected.has(k));

      if (reachedGoal && allItemsCollected) {
        setStatusKind('ok');
        const usedLoop = cmdsToRun.some((c) => c === 'LOOP2' || c === 'LOOP3');
        setStatusMsg(
          `Algoritmo concluído em ${cmdsToRun.length} bloco(s). ${
            usedLoop
              ? 'Uso eficiente de estrutura de repetição (loop) para compactar os passos.'
              : `Dica: tente compactar para ${level.parBlocks} blocos usando REPETIR.`
          }`,
        );
        onLevelComplete(levelIdx);
      } else if (reachedGoal && !allItemsCollected) {
        setStatusKind('err');
        setStatusMsg(
          'Você chegou ao laboratório, mas ainda faltou coletar o(s) Kit(s) Desplugado(s) (★) no trajeto.',
        );
      } else {
        setStatusKind('err');
        setStatusMsg(
          'O algoritmo terminou antes de alcançar o Laboratório (LAB). Adicione mais blocos ou toque no × para ajustar a fila.',
        );
      }
    } finally {
      if (activeRunRef.current === null || activeRunRef.current === myRun) {
        activeRunRef.current = null;
        setActiveStep(-1);
        setRunMode('idle');
      }
    }
  };

  const runLiveDemo = async () => {
    if (runMode === 'demo') {
      stopExecution();
      return;
    }
    if (isRunning) return;
    // Preserva o algoritmo manual construído pelo usuário para permitir desfazer (F17)
    const isDifferentFromDemo =
      program.length > 0 &&
      (program.length !== level.demoProgram.length ||
        program.some((c, i) => c !== level.demoProgram[i]));
    if (isDifferentFromDemo) {
      setSavedManualProgram([...program]);
    }
    setProgram([...level.demoProgram]);
    await executeProgram([...level.demoProgram], 'demo');
  };

  // Geometria compacta do tabuleiro SVG
  const cellSize = 44;
  const gap = 5;
  const boardW = level.cols * cellSize + (level.cols - 1) * gap;
  const boardH = level.rows * cellSize + (level.rows - 1) * gap;
  const pad = 12;
  const svgW = boardW + pad * 2;
  const svgH = boardH + pad * 2;

  const cellCenter = (r: number, c: number) => ({
    x: pad + c * (cellSize + gap) + cellSize / 2,
    y: pad + r * (cellSize + gap) + cellSize / 2,
  });

  const agentCenter = cellCenter(agent.r, agent.c);
  const dirAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const ang = dirAngles[agent.dir];
  const arrowPoints = [
    `${agentCenter.x + Math.cos(ang) * 11},${agentCenter.y + Math.sin(ang) * 11}`,
    `${agentCenter.x + Math.cos(ang + 2.3) * 7.5},${agentCenter.y + Math.sin(ang + 2.3) * 7.5}`,
    `${agentCenter.x + Math.cos(ang - 2.3) * 7.5},${agentCenter.y + Math.sin(ang - 2.3) * 7.5}`,
  ].join(' ');

  const trailPoints = trail
    .map((pt) => {
      const p = cellCenter(pt.r, pt.c);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-label="Pilar 04: Algoritmos"
    >
      <div className="space-y-3.5">
        <div
          className="pb-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-sm font-bold shrink-0"
              style={{ color: 'var(--ed-forest)' }}
            >
              04
            </span>
            <h2 className="font-display text-base sm:text-xl font-bold uppercase tracking-tight">
              Algoritmos: Sequência e Loops
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Níveis de Algoritmos">
            {LEVELS.map((lv, idx) => {
              const active = levelIdx === idx;
              const done = completedLevels[idx];
              return (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => selectLevel(idx)}
                  aria-pressed={active}
                  aria-label={`${lv.name}${done ? ' (concluído)' : ''}`}
                  className="ed-pill"
                  style={{
                    borderColor: active ? 'var(--ed-forest)' : 'var(--ed-line)',
                    backgroundColor: active ? 'var(--ed-forest)' : 'var(--ed-bg)',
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
              style={{ color: 'var(--ed-forest)' }}
            >
              {level.name}
            </span>
            <span className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-muted)' }}>
              Meta de eficiência: <strong style={{ color: 'var(--ed-text)' }}>{level.parBlocks} blocos</strong>
            </span>
          </div>
          <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
            {level.description}
          </p>
        </div>

        {/* Bancada Lado a Lado no Desktop (cabe inteira no telão 16:9 sem rolagem!) */}
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-stretch">
          {/* Tabuleiro SVG Desplugado com Muros Hachurados de Alto Contraste */}
          <div className="ed-zone p-2.5 flex flex-col items-center justify-center">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full max-w-[316px] h-auto select-none"
              role="img"
              aria-label={`Tabuleiro desplugado ${level.name}: estudante na linha ${agent.r + 1}, coluna ${agent.c + 1}; laboratório na linha ${level.goal.r + 1}, coluna ${level.goal.c + 1}.`}
            >
              <defs>
                <pattern
                  id="algoWallHatch"
                  width="6"
                  height="6"
                  patternTransform="rotate(45)"
                  patternUnits="userSpaceOnUse"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="6"
                    stroke="var(--ed-wall-stroke)"
                    strokeWidth="1.4"
                    opacity="0.6"
                  />
                </pattern>
              </defs>

              {Array.from({ length: level.rows }).map((_, r) =>
                Array.from({ length: level.cols }).map((__, c) => {
                  const key = `${r},${c}`;
                  const x = pad + c * (cellSize + gap);
                  const y = pad + r * (cellSize + gap);
                  const isWall = level.walls.includes(key);
                  const isHitWall = hitWallKey === key;
                  const isGoal = level.goal.r === r && level.goal.c === c;
                  const isCollect = level.collectibles.includes(key);
                  const isPicked = collected.includes(key);

                  return (
                    <g key={key}>
                      <rect
                        x={x}
                        y={y}
                        width={cellSize}
                        height={cellSize}
                        rx="5"
                        fill={isWall ? 'var(--ed-wall-bg)' : 'var(--ed-surface)'}
                        stroke={
                          isHitWall
                            ? 'var(--ed-terracotta)'
                            : isGoal
                              ? 'var(--ed-forest)'
                              : isWall
                                ? 'var(--ed-wall-stroke)'
                                : 'var(--ed-line)'
                        }
                        strokeWidth={isHitWall || isGoal ? 2.4 : 1.4}
                      />
                      {isWall && (
                        <g>
                          <rect
                            x={x + 2}
                            y={y + 2}
                            width={cellSize - 4}
                            height={cellSize - 4}
                            rx="3"
                            fill="url(#algoWallHatch)"
                          />
                          <text
                            x={x + cellSize / 2}
                            y={y + cellSize / 2 + 3.5}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="700"
                            fill={isHitWall ? 'var(--ed-terracotta)' : 'var(--ed-text-sec)'}
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            MURO
                          </text>
                        </g>
                      )}
                      {isGoal && (
                        <g>
                          <rect
                            x={x + 7}
                            y={y + 7}
                            width={cellSize - 14}
                            height={cellSize - 14}
                            rx="4"
                            fill="var(--ed-forest)"
                          />
                          <text
                            x={x + cellSize / 2}
                            y={y + cellSize / 2 + 3.5}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="var(--ed-on-accent)"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            LAB
                          </text>
                        </g>
                      )}
                      {isCollect && !isPicked && (
                        <text
                          x={x + cellSize / 2}
                          y={y + cellSize / 2 + 6}
                          textAnchor="middle"
                          fontSize="18"
                          fill="var(--ed-ochre)"
                        >
                          ★
                        </text>
                      )}
                    </g>
                  );
                }),
              )}

              {trail.length > 1 && (
                <polyline
                  points={trailPoints}
                  fill="none"
                  stroke="var(--ed-terracotta)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.78"
                />
              )}

              <circle
                cx={agentCenter.x}
                cy={agentCenter.y}
                r="14"
                fill="var(--ed-terracotta)"
                stroke="var(--ed-bg)"
                strokeWidth="2.5"
              />
              <polygon points={arrowPoints} fill="var(--ed-on-accent)" />
            </svg>
          </div>

          {/* Paleta em Grade Organizada + Fila de Blocos */}
          <div className="flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between font-editorial-mono text-xs">
                <span style={{ color: 'var(--ed-text-muted)' }}>COMANDOS</span>
                <span
                  style={{
                    color:
                      program.length >= MAX_BLOCKS ? 'var(--ed-terracotta)' : 'var(--ed-text-muted)',
                  }}
                >
                  {program.length}/{MAX_BLOCKS} blocos
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {COMMANDS.map((cmd, idx) => (
                  <button
                    key={cmd.type}
                    type="button"
                    onClick={() => addCmd(cmd.type)}
                    disabled={isRunning || program.length >= MAX_BLOCKS}
                    className={`ed-btn !px-2.5 ${idx === COMMANDS.length - 1 ? 'col-span-2' : ''}`}
                    style={{
                      borderColor: cmd.isLoop ? 'var(--ed-forest)' : 'var(--ed-line)',
                      color: cmd.isLoop ? 'var(--ed-forest)' : 'var(--ed-text)',
                    }}
                  >
                    + {cmd.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="ed-zone p-3 border border-dashed space-y-2"
              style={{ borderColor: 'var(--ed-line)' }}
              aria-label="Fila de instruções do algoritmo"
            >
              <div className="flex items-center justify-between gap-2 font-editorial-mono text-xs">
                <span style={{ color: 'var(--ed-text-muted)' }}>
                  FILA {program.length > 0 ? '(× remove)' : ''}
                </span>
                <div className="flex items-center gap-2">
                  {savedManualProgram && !isRunning && (
                    <button
                      type="button"
                      onClick={restoreManualProgram}
                      className="inline-flex items-center gap-1 underline cursor-pointer"
                      style={{ color: 'var(--ed-forest)' }}
                    >
                      <Undo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Meu código
                    </button>
                  )}
                  {program.length > 0 && (
                    <button
                      type="button"
                      onClick={clearProgram}
                      disabled={isRunning}
                      className="inline-flex items-center gap-1 underline cursor-pointer disabled:opacity-45"
                      style={{ color: 'var(--ed-text-sec)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Limpar
                    </button>
                  )}
                </div>
              </div>

              <div className="min-h-[44px] flex flex-wrap items-center gap-1.5">
                {program.length === 0 ? (
                  <span
                    className="font-editorial-mono text-xs"
                    style={{ color: 'var(--ed-text-muted)' }}
                  >
                    Adicione comandos acima ou use Demonstrar ao Vivo.
                  </span>
                ) : (
                  program.map((cmd, idx) => {
                    const def = COMMANDS.find((c) => c.type === cmd)!;
                    const isCurrent = activeStep === idx;
                    const isFailed = errorStep === idx;
                    return (
                      <button
                        key={`${cmd}-${idx}`}
                        type="button"
                        onClick={() => removeCmd(idx)}
                        disabled={isRunning}
                        aria-label={`Remover passo ${idx + 1}: ${def.label}`}
                        className="font-editorial-mono text-xs font-bold min-h-[36px] px-2.5 py-1 rounded border inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        style={{
                          backgroundColor: isCurrent
                            ? 'var(--ed-forest)'
                            : isFailed
                              ? 'var(--ed-terracotta)'
                              : 'var(--ed-surface-alt)',
                          borderColor: isCurrent
                            ? 'var(--ed-forest)'
                            : isFailed
                              ? 'var(--ed-terracotta)'
                              : 'var(--ed-line)',
                          color:
                            isCurrent || isFailed ? 'var(--ed-on-accent)' : 'var(--ed-text)',
                        }}
                      >
                        <span>
                          {idx + 1}. {def.shortLabel}
                        </span>
                        <X className="w-3.5 h-3.5 opacity-80" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status + Controles (1 tinta por prancha — verde + neutro) */}
      <div className="space-y-3">
        <div
          role="status"
          aria-live="polite"
          className="ed-status px-3.5 py-2.5 text-sm flex items-start gap-2.5 rounded"
          style={{
            borderColor:
              statusKind === 'ok'
                ? 'var(--ed-forest)'
                : statusKind === 'err'
                  ? 'var(--ed-terracotta)'
                  : 'var(--ed-line)',
          }}
        >
          {statusKind === 'ok' ? (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              strokeWidth={1.75}
              style={{ color: 'var(--ed-forest)' }}
            />
          ) : statusKind === 'err' ? (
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
                color:
                  statusKind === 'ok'
                    ? 'var(--ed-forest)'
                    : statusKind === 'err'
                      ? 'var(--ed-terracotta)'
                      : 'var(--ed-text)',
              }}
            >
              Execução ({program.length}/{MAX_BLOCKS}):
            </strong>
            {statusMsg ??
              'Monte sua sequência passo a passo e clique em Executar Algoritmo. Toque no × de qualquer bloco para removê-lo.'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                runMode === 'manual' ? stopExecution() : executeProgram(program, 'manual')
              }
              disabled={(isRunning && runMode !== 'manual') || program.length === 0}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-forest)',
                borderColor: 'var(--ed-forest)',
                color: 'var(--ed-on-accent)',
              }}
            >
              {runMode === 'manual' ? (
                <>
                  <Square className="w-4 h-4" strokeWidth={1.5} />
                  Parar
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={1.5} />
                  Executar
                </>
              )}
            </button>
            <button
              type="button"
              onClick={runLiveDemo}
              disabled={isRunning && runMode !== 'demo'}
              className="ed-btn"
              style={{
                borderColor: 'var(--ed-forest)',
                color: 'var(--ed-forest)',
              }}
            >
              {runMode === 'demo' ? (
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
            <button type="button" onClick={resetPosition} className="ed-btn">
              <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              Reiniciar
            </button>
          </div>

          {statusKind === 'ok' && (
            <div className="flex flex-wrap gap-2">
              {levelIdx < LEVELS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => selectLevel(levelIdx + 1)}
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
                <button
                  type="button"
                  onClick={onOpenFolder}
                  className="ed-btn"
                  style={{
                    backgroundColor: 'var(--ed-forest)',
                    borderColor: 'var(--ed-forest)',
                    color: 'var(--ed-on-accent)',
                  }}
                >
                  Folder &amp; QR <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
