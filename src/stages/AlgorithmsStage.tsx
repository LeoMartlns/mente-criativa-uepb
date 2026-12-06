import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, Trash2, Zap } from 'lucide-react';

type CommandType = 'FWD' | 'RIGHT' | 'LEFT' | 'LOOP2' | 'LOOP3';

interface CommandDef {
  type: CommandType;
  label: string;
  shortLabel: string;
  isLoop?: boolean;
}

const COMMANDS: CommandDef[] = [
  { type: 'FWD', label: 'Avançar 1 Casa', shortLabel: 'AVANÇAR' },
  { type: 'RIGHT', label: 'Girar Direita', shortLabel: 'GIRAR DIR' },
  { type: 'LEFT', label: 'Girar Esquerda', shortLabel: 'GIRAR ESQ' },
  { type: 'LOOP2', label: 'Repetir 2× [Avançar]', shortLabel: 'REPETIR 2×', isLoop: true },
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
      'Empilhe instruções para levar o estudante (círculo terracota) até o Laboratório (LAB) desviando dos muros. Dica: você pode usar 7 blocos simples ou apenas 3 com REPETIR 3×!',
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
      'Passe pelo Kit Desplugado (★) no meio do pátio antes de alcançar o Laboratório (LAB). Use blocos de repetição para criar um algoritmo curto e elegante.',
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
    walls: ['3,0', '3,1', '3,2', '1,2', '1,3', '2,4'],
    collectibles: ['4,3', '2,3'],
    parBlocks: 7,
    demoProgram: ['LOOP3', 'LEFT', 'LOOP2', 'RIGHT', 'LOOP2', 'LEFT', 'LOOP2'],
  },
];

interface AlgorithmsStageProps {
  onLevelComplete: (levelIdx: number) => void;
  onOpenFolder: () => void;
}

export function AlgorithmsStage({ onLevelComplete, onOpenFolder }: AlgorithmsStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx];

  const [program, setProgram] = useState<CommandType[]>([]);
  const [agent, setAgent] = useState(level.start);
  const [trail, setTrail] = useState<{ r: number; c: number }[]>([
    { r: level.start.r, c: level.start.c },
  ]);
  const [collected, setCollected] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'idle' | 'ok' | 'err'>('idle');

  const abortRef = useRef(false);

  const resetRunState = (lv: AlgoLevel) => {
    setAgent({ ...lv.start });
    setTrail([{ r: lv.start.r, c: lv.start.c }]);
    setCollected([]);
    setActiveStep(-1);
    setStatusMsg(null);
    setStatusKind('idle');
  };

  const resetLevel = (nextIdx = levelIdx) => {
    abortRef.current = true;
    setIsRunning(false);
    setLevelIdx(nextIdx);
    setProgram([]);
    resetRunState(LEVELS[nextIdx]);
  };

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  const addCmd = (cmd: CommandType) => {
    if (isRunning || program.length >= 14) return;
    setProgram((prev) => [...prev, cmd]);
  };

  const removeCmd = (idx: number) => {
    if (isRunning) return;
    setProgram((prev) => prev.filter((_, i) => i !== idx));
  };

  const executeProgram = async (cmdsToRun: CommandType[]) => {
    if (cmdsToRun.length === 0) {
      setStatusKind('err');
      setStatusMsg('Adicione blocos de comando ao algoritmo antes de executar.');
      return;
    }

    abortRef.current = false;
    setIsRunning(true);
    resetRunState(level);

    const dr = [-1, 0, 1, 0];
    const dc = [0, 1, 0, -1];
    const wallSet = new Set(level.walls);
    const collectSet = new Set(level.collectibles);

    let cur = { ...level.start };
    const curTrail = [{ r: cur.r, c: cur.c }];
    const curCollected = new Set<string>();

    for (let i = 0; i < cmdsToRun.length; i++) {
      if (abortRef.current) return;
      setActiveStep(i);
      const cmd = cmdsToRun[i];

      if (cmd === 'FWD' || cmd === 'LOOP2' || cmd === 'LOOP3') {
        const steps = cmd === 'LOOP3' ? 3 : cmd === 'LOOP2' ? 2 : 1;
        for (let s = 0; s < steps; s++) {
          await new Promise((res) => setTimeout(res, 240));
          if (abortRef.current) return;

          const nr = cur.r + dr[cur.dir];
          const nc = cur.c + dc[cur.dir];
          const key = `${nr},${nc}`;

          if (nr < 0 || nr >= level.rows || nc < 0 || nc >= level.cols || wallSet.has(key)) {
            setActiveStep(-1);
            setIsRunning(false);
            setStatusKind('err');
            setStatusMsg(
              `Colisão no passo ${i + 1}! O estudante encontrou um muro ou limite do pátio. Clique em um bloco para editar ou depurar seu algoritmo.`,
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
        await new Promise((res) => setTimeout(res, 230));
        if (abortRef.current) return;
        cur = { ...cur, dir: (cur.dir + 1) % 4 };
        setAgent({ ...cur });
      } else if (cmd === 'LEFT') {
        await new Promise((res) => setTimeout(res, 230));
        if (abortRef.current) return;
        cur = { ...cur, dir: (cur.dir + 3) % 4 };
        setAgent({ ...cur });
      }
    }

    setActiveStep(-1);
    setIsRunning(false);

    const reachedGoal = cur.r === level.goal.r && cur.c === level.goal.c;
    const allItemsCollected = level.collectibles.every((k) => curCollected.has(k));

    if (reachedGoal && allItemsCollected) {
      setStatusKind('ok');
      const usedLoop = cmdsToRun.some((c) => c === 'LOOP2' || c === 'LOOP3');
      setStatusMsg(
        `Algoritmo executado com sucesso em ${cmdsToRun.length} bloco(s)! ${
          usedLoop
            ? 'Excelente uso de estrutura de repetição (loop) para otimizar os passos.'
            : `Dica: tente otimizar para ${level.parBlocks} blocos usando REPETIR.`
        }`,
      );
      onLevelComplete(levelIdx);
    } else if (reachedGoal && !allItemsCollected) {
      setStatusKind('err');
      setStatusMsg(
        'Você chegou ao laboratório, mas ainda faltou coletar o(s) Kit(s) Desplugado(s) (★) no trajeto!',
      );
    } else {
      setStatusKind('err');
      setStatusMsg(
        'O algoritmo terminou antes de alcançar o Laboratório (LAB). Adicione mais blocos ou clique nos chips para corrigir.',
      );
    }
  };

  const runLiveDemo = async () => {
    setProgram([...level.demoProgram]);
    await executeProgram([...level.demoProgram]);
  };

  // Geometria do tabuleiro SVG
  const cellSize = 46;
  const gap = 6;
  const boardW = level.cols * cellSize + (level.cols - 1) * gap;
  const boardH = level.rows * cellSize + (level.rows - 1) * gap;
  const pad = 16;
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
    `${agentCenter.x + Math.cos(ang) * 12},${agentCenter.y + Math.sin(ang) * 12}`,
    `${agentCenter.x + Math.cos(ang + 2.3) * 8},${agentCenter.y + Math.sin(ang + 2.3) * 8}`,
    `${agentCenter.x + Math.cos(ang - 2.3) * 8},${agentCenter.y + Math.sin(ang - 2.3) * 8}`,
  ].join(' ');

  const trailPoints = trail
    .map((pt) => {
      const p = cellCenter(pt.r, pt.c);
      return `${p.x},${p.y}`;
    })
    .join(' ');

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
              style={{ color: 'var(--ed-forest)' }}
            >
              <span
                className="inline-block w-5 h-[3px]"
                style={{ backgroundColor: 'var(--ed-forest)' }}
              />
              <span>PILAR 04 · COMPUTAÇÃO DESPLUGADA NO PÁTIO</span>
            </div>
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Algoritmos: Sequência Passo a Passo e Loops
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
                  borderColor: levelIdx === idx ? 'var(--ed-forest)' : 'var(--ed-line)',
                  backgroundColor: levelIdx === idx ? 'var(--ed-forest)' : 'var(--ed-bg)',
                  color: levelIdx === idx ? '#FAF6F5' : 'var(--ed-text-sec)',
                }}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase"
            style={{ color: 'var(--ed-forest)' }}
          >
            {level.name}
          </div>
          <div className="font-editorial-mono text-[11px]" style={{ color: 'var(--ed-text-muted)' }}>
            META DE EFICIÊNCIA: <strong>{level.parBlocks} blocos</strong>
          </div>
        </div>

        <p className="text-sm" style={{ color: 'var(--ed-text-sec)' }}>
          {level.description}
        </p>

        {/* Tabuleiro SVG Desplugado */}
        <div className="ed-well p-3 flex justify-center">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full max-w-[400px] h-auto select-none"
            role="img"
            aria-label="Tabuleiro de computação desplugada no pátio escolar"
          >
            {Array.from({ length: level.rows }).map((_, r) =>
              Array.from({ length: level.cols }).map((__, c) => {
                const key = `${r},${c}`;
                const x = pad + c * (cellSize + gap);
                const y = pad + r * (cellSize + gap);
                const isWall = level.walls.includes(key);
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
                      rx="6"
                      fill={isWall ? 'var(--ed-surface-alt)' : 'var(--ed-surface)'}
                      stroke={isGoal ? 'var(--ed-forest)' : 'var(--ed-line)'}
                      strokeWidth={isGoal ? 2.4 : 1.3}
                    />
                    {isWall && (
                      <text
                        x={x + cellSize / 2}
                        y={y + cellSize / 2 + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="var(--ed-text-muted)"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        MURO
                      </text>
                    )}
                    {isGoal && (
                      <g>
                        <rect
                          x={x + 8}
                          y={y + 8}
                          width={cellSize - 16}
                          height={cellSize - 16}
                          rx="4"
                          fill="var(--ed-forest)"
                        />
                        <text
                          x={x + cellSize / 2}
                          y={y + cellSize / 2 + 3.5}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#FAF6F5"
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

            {/* Trilha percorrida */}
            {trail.length > 1 && (
              <polyline
                points={trailPoints}
                fill="none"
                stroke="var(--ed-terracotta)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            )}

            {/* Estudante / Agente */}
            <circle
              cx={agentCenter.x}
              cy={agentCenter.y}
              r="15"
              fill="var(--ed-terracotta)"
              stroke="var(--ed-bg)"
              strokeWidth="2.5"
            />
            <polygon points={arrowPoints} fill="#FAF6F5" />
          </svg>
        </div>

        {/* Paleta de Blocos + Fita de Algoritmo */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {COMMANDS.map((cmd) => (
              <button
                key={cmd.type}
                type="button"
                onClick={() => addCmd(cmd.type)}
                disabled={isRunning || program.length >= 14}
                className="ed-btn text-[11px] py-1.5 px-2.5"
                style={{
                  borderColor: cmd.isLoop ? 'var(--ed-forest)' : 'var(--ed-line)',
                  color: cmd.isLoop ? 'var(--ed-forest)' : 'var(--ed-text)',
                }}
              >
                + {cmd.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (isRunning) return;
                setProgram([]);
                resetRunState(level);
              }}
              disabled={isRunning}
              className="ed-btn text-[11px] py-1.5 px-2.5"
              title="Limpar fila de comandos"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar
            </button>
          </div>

          <div
            className="ed-well border-dashed p-3 min-h-[52px] flex flex-wrap items-center gap-1.5"
            aria-label="Fila de instruções do algoritmo"
          >
            {program.length === 0 ? (
              <span
                className="font-editorial-mono text-xs"
                style={{ color: 'var(--ed-text-muted)' }}
              >
                Clique nos comandos acima para montar seu algoritmo (ou use "Demonstrar ao Vivo")...
              </span>
            ) : (
              program.map((cmd, idx) => {
                const def = COMMANDS.find((c) => c.type === cmd)!;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={`${cmd}-${idx}`}
                    type="button"
                    onClick={() => removeCmd(idx)}
                    disabled={isRunning}
                    title="Clique para remover este passo (depurar)"
                    className="font-editorial-mono text-[11px] font-bold px-2.5 py-1 rounded border cursor-pointer transition-all"
                    style={{
                      backgroundColor: isActive ? 'var(--ed-forest)' : 'var(--ed-surface-alt)',
                      borderColor: isActive ? 'var(--ed-forest)' : 'var(--ed-line)',
                      color: isActive ? '#FAF6F5' : 'var(--ed-text)',
                    }}
                  >
                    {idx + 1}. {def.shortLabel}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Status + Controles */}
      <div className="space-y-3">
        <div
          className="ed-well px-4 py-3 text-sm flex items-start gap-2.5"
          style={{
            borderColor:
              statusKind === 'ok'
                ? 'var(--ed-forest)'
                : statusKind === 'err'
                  ? 'var(--ed-terracotta)'
                  : 'var(--ed-line)',
          }}
        >
          {statusKind === 'ok' && (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--ed-forest)' }}
            />
          )}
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
              EXECUÇÃO ({program.length} BLOCOS):
            </strong>
            {statusMsg ??
              'Monte sua sequência passo a passo e clique em "Executar Algoritmo". Você pode clicar em qualquer bloco da fila para removê-lo.'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => executeProgram(program)}
              disabled={isRunning || program.length === 0}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-forest)',
                borderColor: 'var(--ed-forest)',
                color: '#FAF6F5',
              }}
            >
              <Play className="w-3.5 h-3.5" />
              Executar Algoritmo
            </button>
            <button
              type="button"
              onClick={runLiveDemo}
              disabled={isRunning}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: '#FAF6F5',
              }}
            >
              <Zap className="w-3.5 h-3.5" />
              Demonstrar ao Vivo
            </button>
            <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {statusKind === 'ok' && levelIdx < LEVELS.length - 1 ? (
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
              <button type="button" onClick={onOpenFolder} className="ed-btn">
                Ver Folder & QR Code <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
