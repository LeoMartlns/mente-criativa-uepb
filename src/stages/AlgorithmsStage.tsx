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
  repeatCount?: number;
}

const MAX_BLOCKS = 14;

const BASIC_COMMANDS: CommandDef[] = [
  { type: 'FWD', label: 'Avançar', shortLabel: 'AVANÇAR' },
  { type: 'RIGHT', label: 'Girar Dir', shortLabel: 'GIRAR DIR' },
  { type: 'LEFT', label: 'Girar Esq', shortLabel: 'GIRAR ESQ' },
];

const LOOP_COMMANDS: CommandDef[] = [
  { type: 'LOOP2', label: '2× Avançar', shortLabel: '2× AVANÇAR', isLoop: true, repeatCount: 2 },
  { type: 'LOOP3', label: '3× Avançar', shortLabel: '3× AVANÇAR', isLoop: true, repeatCount: 3 },
];

const ALL_COMMANDS: CommandDef[] = [...BASIC_COMMANDS, ...LOOP_COMMANDS];

interface AlgoLevel {
  id: number;
  name: string;
  goalHint: string;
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
    name: 'Trajeto em L',
    goalHint: 'Leve o estudante ao LAB',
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
    name: 'Coleta com Loops',
    goalHint: 'Pegue a ★ e chegue ao LAB',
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
    name: 'Circuito das Salas',
    goalHint: 'Pegue as 2 ★ e chegue ao LAB',
    rows: 5,
    cols: 6,
    start: { r: 4, c: 0, dir: 1 },
    goal: { r: 0, c: 5 },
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
  const [headingDeg, setHeadingDeg] = useState(level.start.dir * 90);
  const [trail, setTrail] = useState<{ r: number; c: number }[]>([
    { r: level.start.r, c: level.start.c },
  ]);
  const [collected, setCollected] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [errorStep, setErrorStep] = useState(-1);
  const [hitWallKey, setHitWallKey] = useState<string | null>(null);
  const [boardShakeTick, setBoardShakeTick] = useState(0);
  const [runMode, setRunMode] = useState<'idle' | 'manual' | 'demo'>('idle');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'idle' | 'ok' | 'err'>('idle');

  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);
  const isRunning = runMode !== 'idle';

  const resetRunState = useCallback((lv: AlgoLevel) => {
    setAgent({ ...lv.start });
    setHeadingDeg(lv.start.dir * 90);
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
      setStatusMsg('Adicione blocos acima antes de executar.');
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
    let curDeg = level.start.dir * 90;
    const curTrail = [{ r: cur.r, c: cur.c }];
    const curCollected = new Set<string>();

    const stepMs = mode === 'demo' ? 780 : 240;
    const turnMs = mode === 'demo' ? 720 : 210;

    try {
      for (let i = 0; i < cmdsToRun.length; i++) {
        if (runIdRef.current !== myRun) return;
        setActiveStep(i);
        const cmd = cmdsToRun[i];

        if (mode === 'demo') {
          await demoStepDelay(520);
          if (runIdRef.current !== myRun) return;
        }

        if (cmd === 'FWD' || cmd === 'LOOP2' || cmd === 'LOOP3') {
          const steps = cmd === 'LOOP3' ? 3 : cmd === 'LOOP2' ? 2 : 1;
          for (let s = 0; s < steps; s++) {
            await demoStepDelay(stepMs);
            if (runIdRef.current !== myRun) return;

            const nr = cur.r + dr[cur.dir];
            const nc = cur.c + dc[cur.dir];
            const key = `${nr},${nc}`;

            if (nr < 0 || nr >= level.rows || nc < 0 || nc >= level.cols || wallSet.has(key)) {
              setErrorStep(i);
              setHitWallKey(wallSet.has(key) ? key : null);
              setBoardShakeTick((t) => t + 1);
              setStatusKind('err');
              setStatusMsg(`Colisão no passo ${i + 1}. Toque no × do bloco destacado para ajustar.`);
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
          await demoStepDelay(turnMs);
          if (runIdRef.current !== myRun) return;
          cur = { ...cur, dir: (cur.dir + 1) % 4 };
          curDeg += 90;
          setAgent({ ...cur });
          setHeadingDeg(curDeg);
        } else if (cmd === 'LEFT') {
          await demoStepDelay(turnMs);
          if (runIdRef.current !== myRun) return;
          cur = { ...cur, dir: (cur.dir + 3) % 4 };
          curDeg -= 90;
          setAgent({ ...cur });
          setHeadingDeg(curDeg);
        }
      }

      if (runIdRef.current !== myRun) return;

      const reachedGoal = cur.r === level.goal.r && cur.c === level.goal.c;
      const allItemsCollected = level.collectibles.every((k) => curCollected.has(k));

      if (reachedGoal && allItemsCollected) {
        setStatusKind('ok');
        const usedLoop = cmdsToRun.some((c) => c === 'LOOP2' || c === 'LOOP3');
        setStatusMsg(
          usedLoop
            ? `Concluído em ${cmdsToRun.length} bloco(s) com repetição.`
            : `Concluído em ${cmdsToRun.length} bloco(s) (meta: ${level.parBlocks} com 2×/3×).`,
        );
        onLevelComplete(levelIdx);
      } else if (reachedGoal && !allItemsCollected) {
        setStatusKind('err');
        setStatusMsg('Faltou coletar a ★ no trajeto antes do LAB.');
      } else {
        setStatusKind('err');
        setStatusMsg('Faltaram passos até o LAB. Adicione mais blocos.');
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

  // Geometria do tabuleiro SVG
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
          className="pb-3 border-b-2 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-xs font-bold shrink-0 px-2 py-1 border-2 rounded-[2px] leading-none"
              style={{
                backgroundColor: 'var(--ed-forest)',
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
                boxShadow: '2px 2px 0 var(--ed-shadow)',
              }}
            >
              04
            </span>
            <h2 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide leading-none">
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
                  aria-label={`Nível 0${idx + 1} ${lv.name}${done ? ' (concluído)' : ''}`}
                  className="ed-pill"
                  style={{
                    borderColor: 'var(--ed-border)',
                    backgroundColor: active ? 'var(--ed-forest)' : 'var(--ed-surface)',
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-display text-sm font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-forest)' }}
          >
            {level.name} ·{' '}
            <span className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-sec)' }}>
              {level.goalHint}
            </span>
          </span>
          <span className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-muted)' }}>
            Meta: <strong style={{ color: 'var(--ed-text)' }}>{level.parBlocks} blocos</strong>
          </span>
        </div>

        {/* Bancada Lado a Lado */}
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-stretch">
          {/* Tabuleiro Pixel Art 16-bit com Agente Animado */}
          <div
            key={boardShakeTick}
            className={`ed-zone p-2.5 border-2 rounded-[2px] flex flex-col items-center justify-center ${
              boardShakeTick > 0 ? 'mc-anim-shake' : ''
            }`}
            style={{ borderColor: 'var(--ed-border)' }}
          >
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full max-w-[316px] h-auto select-none pixel-svg"
              role="img"
              aria-label={`Tabuleiro ${level.name}: estudante na linha ${agent.r + 1}, coluna ${agent.c + 1}; laboratório na linha ${level.goal.r + 1}, coluna ${level.goal.c + 1}.`}
            >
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
                      {/* Azulejo base */}
                      <rect
                        x={x}
                        y={y}
                        width={cellSize}
                        height={cellSize}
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
                        strokeWidth={isHitWall || isGoal ? 2.5 : 1.5}
                      />

                      {/* Detalhe sutil de piso 16-bit */}
                      {!isWall && !isGoal && (
                        <g aria-hidden="true">
                          <rect
                            x={x + 2}
                            y={y + 2}
                            width={cellSize - 4}
                            height="2"
                            fill="var(--ed-on-accent)"
                            opacity="0.14"
                          />
                          <rect
                            x={x + cellSize - 6}
                            y={y + cellSize - 6}
                            width="2"
                            height="2"
                            fill="var(--ed-line)"
                            opacity="0.55"
                          />
                        </g>
                      )}

                      {/* Parede de tijolos 16-bit */}
                      {isWall && (
                        <g aria-hidden="true">
                          {/* Rejunte horizontal (3 fiadas) */}
                          <rect x={x + 1} y={y + 14} width={cellSize - 2} height="2.5" fill="var(--ed-wall-mortar)" />
                          <rect x={x + 1} y={y + 28} width={cellSize - 2} height="2.5" fill="var(--ed-wall-mortar)" />
                          {/* Rejunte vertical alternado */}
                          <rect x={x + 21} y={y + 1} width="2.5" height="13" fill="var(--ed-wall-mortar)" />
                          <rect x={x + 10} y={y + 16.5} width="2.5" height="11.5" fill="var(--ed-wall-mortar)" />
                          <rect x={x + 31} y={y + 16.5} width="2.5" height="11.5" fill="var(--ed-wall-mortar)" />
                          <rect x={x + 21} y={y + 30.5} width="2.5" height="12.5" fill="var(--ed-wall-mortar)" />
                          {/* Brilho superior das fiadas de tijolo */}
                          <rect x={x + 2} y={y + 2} width={cellSize - 4} height="2" fill="#FFFDF5" opacity="0.22" />
                          <rect x={x + 2} y={y + 17} width={cellSize - 4} height="2" fill="#FFFDF5" opacity="0.18" />
                          <rect x={x + 2} y={y + 31} width={cellSize - 4} height="2" fill="#FFFDF5" opacity="0.18" />
                          {isHitWall && (
                            <rect
                              x={x + 2}
                              y={y + 2}
                              width={cellSize - 4}
                              height={cellSize - 4}
                              fill="none"
                              stroke="var(--ed-terracotta)"
                              strokeWidth="3"
                            />
                          )}
                        </g>
                      )}

                      {/* Terminal LAB 16-bit */}
                      {isGoal && (
                        <g aria-hidden="true">
                          <rect
                            x={x + 4}
                            y={y + 4}
                            width={cellSize - 8}
                            height={cellSize - 8}
                            fill="var(--ed-forest)"
                            stroke="var(--ed-shadow)"
                            strokeWidth="1.5"
                          />
                          {/* Mini monitor CRT pixel art */}
                          <rect x={x + 14} y={y + 7} width="16" height="11" fill="var(--ed-shadow)" />
                          <rect x={x + 16} y={y + 9} width="12" height="7" fill="var(--ed-on-accent)" />
                          <rect x={x + 18} y={y + 11} width="5" height="2" fill="var(--ed-forest)" />
                          <rect x={x + 19} y={y + 18} width="6" height="2" fill="var(--ed-shadow)" />
                          <text
                            x={x + cellSize / 2}
                            y={y + cellSize - 9}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="var(--ed-on-accent)"
                            fontFamily="RetroDigits, Pixelify Sans, monospace"
                          >
                            LAB
                          </text>
                        </g>
                      )}

                      {/* Estrela coletável 16-bit */}
                      {isCollect && !isPicked && (
                        <g transform={`translate(${x + cellSize / 2}, ${y + cellSize / 2})`}>
                          <g className="mc-anim-float">
                            <rect x="-2" y="-12" width="4" height="24" fill="var(--ed-shadow)" />
                            <rect x="-12" y="-2" width="24" height="4" fill="var(--ed-shadow)" />
                            <rect x="-6" y="-8" width="12" height="16" fill="var(--ed-shadow)" />
                            <rect x="-8" y="-6" width="16" height="12" fill="var(--ed-shadow)" />
                            <rect x="-2" y="-10" width="4" height="20" fill="var(--ed-ochre)" />
                            <rect x="-10" y="-2" width="20" height="4" fill="var(--ed-ochre)" />
                            <rect x="-6" y="-6" width="12" height="12" fill="var(--ed-ochre)" />
                            <rect x="-2" y="-4" width="4" height="4" fill="var(--ed-on-accent)" />
                          </g>
                        </g>
                      )}
                    </g>
                  );
                }),
              )}

              {/* Trilha pixelada */}
              {trail.length > 1 && (
                <g aria-hidden="true">
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="var(--ed-terracotta)"
                    strokeWidth="4"
                    strokeDasharray="6 4"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    opacity="0.82"
                  />
                  {trail.slice(0, -1).map((pt, idx) => {
                    const p = cellCenter(pt.r, pt.c);
                    return (
                      <rect
                        key={`${pt.r}-${pt.c}-${idx}`}
                        x={p.x - 3}
                        y={p.y - 3}
                        width="6"
                        height="6"
                        fill="var(--ed-terracotta)"
                      />
                    );
                  })}
                </g>
              )}

              {/* Agente Robô / Estudante 16-bit com deslocamento e rotação */}
              <g
                className="mc-agent-move"
                style={{
                  transform: `translate(${agentCenter.x}px, ${agentCenter.y}px)`,
                }}
              >
                <g
                  className="mc-agent-rot"
                  style={{
                    transform: `rotate(${headingDeg}deg)`,
                  }}
                >
                  {/* Sombra pixelada */}
                  <rect x="-11" y="-9" width="24" height="22" fill="var(--ed-shadow)" opacity="0.35" />
                  {/* Contorno externo 16-bit */}
                  <rect x="-12" y="-12" width="24" height="24" fill="var(--ed-shadow)" />
                  {/* Antena / bico direcional apontando para cima em 0° */}
                  <rect x="-4" y="-15" width="8" height="4" fill="var(--ed-shadow)" />
                  <rect x="-2" y="-13" width="4" height="3" fill="var(--ed-ochre)" />
                  {/* Corpo principal */}
                  <rect x="-10" y="-10" width="20" height="20" fill="var(--ed-terracotta)" />
                  {/* Brilho superior esquerdo */}
                  <rect x="-10" y="-10" width="20" height="2" fill="var(--ed-on-accent)" opacity="0.22" />
                  {/* Visor / seta de direção */}
                  <rect x="-6" y="-6" width="12" height="5" fill="var(--ed-on-accent)" />
                  <rect x="-2" y="-8" width="4" height="2" fill="var(--ed-on-accent)" />
                  {/* Olhos / LEDs do visor */}
                  <rect x="-4" y="-4" width="2" height="2" fill="var(--ed-shadow)" />
                  <rect x="2" y="-4" width="2" height="2" fill="var(--ed-shadow)" />
                  {/* Mochila traseira */}
                  <rect x="-6" y="4" width="12" height="4" fill="var(--ed-shadow)" opacity="0.35" />
                </g>
              </g>
            </svg>
          </div>

          {/* Paleta Organizada (3 básicos + 2 loops padronizados) + Fila */}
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
                  {program.length}/{MAX_BLOCKS}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {BASIC_COMMANDS.map((cmd) => (
                  <button
                    key={cmd.type}
                    type="button"
                    onClick={() => addCmd(cmd.type)}
                    disabled={isRunning || program.length >= MAX_BLOCKS}
                    className="ed-btn !px-2 !text-xs sm:!text-sm"
                  >
                    + {cmd.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LOOP_COMMANDS.map((cmd) => (
                  <button
                    key={cmd.type}
                    type="button"
                    onClick={() => addCmd(cmd.type)}
                    disabled={isRunning || program.length >= MAX_BLOCKS}
                    className="ed-btn !px-2.5 !text-xs sm:!text-sm"
                    style={{
                      borderColor: 'var(--ed-forest)',
                      color: 'var(--ed-forest)',
                    }}
                  >
                    <span className="font-editorial-mono font-bold">+</span>
                    <span
                      className="font-editorial-mono text-xs font-bold px-1.5 py-0.5 rounded-[2px] border leading-none"
                      style={{
                        backgroundColor: 'var(--ed-forest)',
                        borderColor: 'var(--ed-border)',
                        color: 'var(--ed-on-accent)',
                      }}
                    >
                      {cmd.repeatCount}×
                    </span>
                    <span>Avançar</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className="ed-zone p-3 border-2 border-dashed rounded-[2px] space-y-2"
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
                      <Undo2 className="w-3.5 h-3.5" strokeWidth={2} />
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
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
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
                    Toque nos comandos acima para montar a sequência.
                  </span>
                ) : (
                  program.map((cmd, idx) => {
                    const def = ALL_COMMANDS.find((c) => c.type === cmd)!;
                    const isCurrent = activeStep === idx;
                    const isFailed = errorStep === idx;
                    return (
                      <button
                        key={`${cmd}-${idx}`}
                        type="button"
                        onClick={() => removeCmd(idx)}
                        disabled={isRunning}
                        aria-label={`Remover passo ${idx + 1}: ${def.label}`}
                        className={`font-editorial-mono text-xs font-bold min-h-[36px] px-2.5 py-1 rounded-[2px] border-2 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isFailed ? 'mc-anim-shake' : 'mc-anim-pop'
                        }`}
                        style={{
                          backgroundColor: isCurrent
                            ? 'var(--ed-forest)'
                            : isFailed
                              ? 'var(--ed-terracotta)'
                              : 'var(--ed-surface)',
                          borderColor: 'var(--ed-border)',
                          color:
                            isCurrent || isFailed ? 'var(--ed-on-accent)' : 'var(--ed-text)',
                          boxShadow: '2px 2px 0 var(--ed-shadow-soft)',
                        }}
                      >
                        <span>
                          {idx + 1}. {def.shortLabel}
                        </span>
                        <X className="w-3.5 h-3.5 opacity-80" strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status enxuto + Controles */}
      <div className="space-y-3">
        {statusMsg && (
          <div
            role="status"
            aria-live="polite"
            className="ed-status px-3.5 py-2.5 text-sm flex items-center gap-2 rounded-[2px] border-2"
            style={{
              borderColor:
                statusKind === 'ok'
                  ? 'var(--ed-forest)'
                  : statusKind === 'err'
                    ? 'var(--ed-terracotta)'
                    : 'var(--ed-line)',
              boxShadow: '2px 2px 0 var(--ed-shadow-soft)',
            }}
          >
            {statusKind === 'ok' ? (
              <CheckCircle2
                className="w-4 h-4 shrink-0 mc-anim-pop"
                strokeWidth={2}
                style={{ color: 'var(--ed-forest)' }}
              />
            ) : statusKind === 'err' ? (
              <AlertCircle
                className="w-4 h-4 shrink-0"
                strokeWidth={2}
                style={{ color: 'var(--ed-terracotta)' }}
              />
            ) : null}
            <span style={{ color: 'var(--ed-text-sec)' }}>{statusMsg}</span>
          </div>
        )}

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
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
              }}
            >
              {runMode === 'manual' ? (
                <>
                  <Square className="w-4 h-4" strokeWidth={2} />
                  Parar
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={2} />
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
            <button type="button" onClick={resetPosition} className="ed-btn">
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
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
                    borderColor: 'var(--ed-border)',
                    color: 'var(--ed-on-accent)',
                  }}
                >
                  Nível <span className="font-editorial-mono">0{levelIdx + 2}</span>{' '}
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenFolder}
                  className="ed-btn"
                  style={{
                    backgroundColor: 'var(--ed-forest)',
                    borderColor: 'var(--ed-border)',
                    color: 'var(--ed-on-accent)',
                  }}
                >
                  Folder &amp; QR <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
