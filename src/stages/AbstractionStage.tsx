import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
  labelAnchor?: 'start' | 'middle' | 'end';
  labelDx?: number;
}

interface GraphEdge {
  u: string;
  v: string;
  w: number;
}

type NoiseKey = 'buildings' | 'trees' | 'traffic' | 'weather';

interface AbstractionLevel {
  id: number;
  name: string;
  description: string;
  startId: string;
  goalId: string;
  optimalPath: string[];
  optimalCost: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
  noiseLabels: { key: NoiseKey; name: string; short: string }[];
}

const LEVELS: AbstractionLevel[] = [
  {
    id: 0,
    name: 'Nível 01 · Rota Casa–Escola (Bagé-RS)',
    description:
      'Passo 1: desative as 4 camadas de ruído. Passo 2: trace a rota mais rápida de A (Casa) até F (Escola 6º Ano).',
    startId: 'A',
    goalId: 'F',
    optimalPath: ['A', 'C', 'E', 'F'],
    optimalCost: 9,
    nodes: [
      { id: 'A', x: 72, y: 145, label: 'Casa (A)' },
      { id: 'B', x: 205, y: 62, label: 'Parque (B)' },
      { id: 'C', x: 205, y: 228, label: 'Praça (C)' },
      { id: 'D', x: 355, y: 62, label: 'Mercado (D)' },
      { id: 'E', x: 355, y: 228, label: 'Biblioteca (E)' },
      { id: 'F', x: 486, y: 145, label: 'Escola (F)', labelDx: -8 },
    ],
    edges: [
      { u: 'A', v: 'B', w: 6 },
      { u: 'A', v: 'C', w: 3 },
      { u: 'B', v: 'D', w: 5 },
      { u: 'B', v: 'C', w: 4 },
      { u: 'C', v: 'E', w: 2 },
      { u: 'D', v: 'F', w: 4 },
      { u: 'E', v: 'D', w: 3 },
      { u: 'E', v: 'F', w: 4 },
    ],
    noiseLabels: [
      { key: 'buildings', name: 'Fachadas e Prédios', short: 'Prédios' },
      { key: 'trees', name: 'Árvores e Jardins', short: 'Árvores' },
      { key: 'traffic', name: 'Carros Estacionados', short: 'Carros' },
      { key: 'weather', name: 'Nuvens e Clima', short: 'Nuvens' },
    ],
  },
  {
    id: 1,
    name: 'Nível 02 · Rede Escolar de Bagé-RS',
    description:
      'Filtre o ruído visual e encontre o menor trajeto entre a Escola Centro (A) e Silveira Martins (G) em 10 minutos.',
    startId: 'A',
    goalId: 'G',
    optimalPath: ['A', 'B', 'E', 'G'],
    optimalCost: 10,
    nodes: [
      { id: 'A', x: 68, y: 145, label: 'Centro (A)' },
      { id: 'B', x: 185, y: 65, label: 'Av. Sete (B)' },
      { id: 'C', x: 185, y: 225, label: 'Bairro Sul (C)' },
      { id: 'D', x: 298, y: 145, label: 'Rotatória (D)' },
      { id: 'E', x: 395, y: 65, label: 'Ginásio (E)' },
      { id: 'F', x: 395, y: 225, label: 'Terminal (F)' },
      { id: 'G', x: 492, y: 145, label: 'Silveira M. (G)', labelDx: -10 },
    ],
    edges: [
      { u: 'A', v: 'B', w: 3 },
      { u: 'A', v: 'C', w: 5 },
      { u: 'B', v: 'D', w: 5 },
      { u: 'B', v: 'E', w: 4 },
      { u: 'C', v: 'D', w: 3 },
      { u: 'C', v: 'F', w: 6 },
      { u: 'D', v: 'E', w: 4 },
      { u: 'D', v: 'F', w: 3 },
      { u: 'E', v: 'G', w: 3 },
      { u: 'F', v: 'G', w: 4 },
    ],
    noiseLabels: [
      { key: 'buildings', name: 'Comércios Locais', short: 'Comércios' },
      { key: 'trees', name: 'Praças e Parques', short: 'Praças' },
      { key: 'traffic', name: 'Fluxo de Veículos', short: 'Veículos' },
      { key: 'weather', name: 'Neblina Matinal', short: 'Neblina' },
    ],
  },
  {
    id: 2,
    name: 'Nível 03 · Kits Desplugados (13ª CRE)',
    description:
      'Leve materiais desplugados da 13ª CRE (A) até Waldemar M. (H). Abstraia as 4 camadas e descubra o trajeto de 11 minutos.',
    startId: 'A',
    goalId: 'H',
    optimalPath: ['A', 'C', 'E', 'G', 'H'],
    optimalCost: 11,
    nodes: [
      { id: 'A', x: 60, y: 145, label: '13ª CRE (A)' },
      { id: 'B', x: 158, y: 62, label: 'Polo Norte (B)' },
      { id: 'C', x: 158, y: 228, label: 'Av. Tupy (C)' },
      { id: 'D', x: 276, y: 62, label: 'Museu (D)' },
      { id: 'E', x: 276, y: 165, label: 'IFSul (E)' },
      { id: 'F', x: 392, y: 62, label: 'Parque (F)' },
      { id: 'G', x: 392, y: 225, label: 'Anexo (G)' },
      { id: 'H', x: 494, y: 145, label: 'Waldemar (H)', labelDx: -10 },
    ],
    edges: [
      { u: 'A', v: 'B', w: 5 },
      { u: 'A', v: 'C', w: 2 },
      { u: 'B', v: 'D', w: 4 },
      { u: 'B', v: 'E', w: 5 },
      { u: 'C', v: 'E', w: 3 },
      { u: 'C', v: 'G', w: 7 },
      { u: 'D', v: 'F', w: 4 },
      { u: 'D', v: 'E', w: 4 },
      { u: 'E', v: 'F', w: 5 },
      { u: 'E', v: 'G', w: 3 },
      { u: 'F', v: 'H', w: 4 },
      { u: 'G', v: 'H', w: 3 },
    ],
    noiseLabels: [
      { key: 'buildings', name: 'Quarteirões Urbanos', short: 'Quarteirões' },
      { key: 'trees', name: 'Vegetação Lateral', short: 'Vegetação' },
      { key: 'traffic', name: 'Sinalização Extra', short: 'Sinalização' },
      { key: 'weather', name: 'Cobertura de Nuvens', short: 'Nuvens' },
    ],
  },
];

interface AbstractionStageProps {
  isActive: boolean;
  completedLevels: boolean[];
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function AbstractionStage({
  isActive,
  completedLevels,
  onLevelComplete,
  onNextPillar,
}: AbstractionStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [noise, setNoise] = useState<Record<NoiseKey, boolean>>({
    buildings: true,
    trees: true,
    traffic: true,
    weather: true,
  });
  const [route, setRoute] = useState<string[]>(['A']);
  const [hintMsg, setHintMsg] = useState<string | null>(null);
  const [demoRunning, setDemoRunning] = useState(false);
  const runIdRef = useRef(0);
  const activeRunRef = useRef<number | null>(null);

  const level = LEVELS[levelIdx];

  const getEdgeWeight = (u: string, v: string) => {
    const edge = level.edges.find(
      (e) => (e.u === u && e.v === v) || (e.u === v && e.v === u),
    );
    return edge ? edge.w : null;
  };

  const routeCost = route.reduce((acc, node, idx) => {
    if (idx === 0) return 0;
    return acc + (getEdgeWeight(route[idx - 1], node) ?? 0);
  }, 0);

  const activeNoiseCount = Object.values(noise).filter(Boolean).length;
  const abstractionPct = Math.round(((4 - activeNoiseCount) / 4) * 100);
  const isAbstracted = activeNoiseCount === 0;
  const reachedGoal = route[route.length - 1] === level.goalId;
  const isOptimal = isAbstracted && reachedGoal && routeCost === level.optimalCost;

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
      setNoise({ buildings: true, trees: true, traffic: true, weather: true });
      setRoute([LEVELS[nextIdx].startId]);
      setHintMsg(null);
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
    if (isOptimal) {
      onLevelComplete(levelIdx);
    }
  }, [isOptimal, levelIdx, onLevelComplete]);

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

  const toggleNoise = (key: NoiseKey) => {
    if (demoRunning) return;
    setHintMsg(null);
    setNoise((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNodeSelect = (nodeId: string) => {
    if (demoRunning) return;

    // Passo 1 antes do Passo 2: libera o grafo somente após desativar as 4 camadas de ruído
    if (!isAbstracted) {
      setHintMsg(
        `Desative as ${activeNoiseCount} camada(s) de ruído acima primeiro para revelar os tempos e liberar o grafo.`,
      );
      return;
    }

    setHintMsg(null);

    if (nodeId === level.startId) {
      setRoute([level.startId]);
      return;
    }
    const existingIndex = route.indexOf(nodeId);
    if (existingIndex !== -1) {
      setRoute(route.slice(0, existingIndex + 1));
      return;
    }
    const last = route[route.length - 1];
    if (getEdgeWeight(last, nodeId) !== null) {
      setRoute([...route, nodeId]);
    } else {
      setHintMsg(
        `O nó ${nodeId} não liga diretamente a ${last} — escolha um vizinho com contorno tracejado.`,
      );
    }
  };

  const handleNodeKeyDown = (e: ReactKeyboardEvent<SVGGElement>, nodeId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleNodeSelect(nodeId);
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
    setHintMsg(null);
    setNoise({ buildings: true, trees: true, traffic: true, weather: true });
    setRoute([level.startId]);

    try {
      const keys: NoiseKey[] = ['buildings', 'trees', 'traffic', 'weather'];
      for (const k of keys) {
        await demoStepDelay(260);
        if (runIdRef.current !== myRun) return;
        setNoise((prev) => ({ ...prev, [k]: false }));
      }

      const built = [level.startId];
      for (let i = 1; i < level.optimalPath.length; i++) {
        await demoStepDelay(360);
        if (runIdRef.current !== myRun) return;
        built.push(level.optimalPath[i]);
        setRoute([...built]);
      }
    } finally {
      if (activeRunRef.current === null || activeRunRef.current === myRun) {
        activeRunRef.current = null;
        setDemoRunning(false);
      }
    }
  };

  const isEdgeInRoute = (u: string, v: string) => {
    for (let i = 0; i < route.length - 1; i++) {
      if ((route[i] === u && route[i + 1] === v) || (route[i] === v && route[i + 1] === u)) {
        return true;
      }
    }
    return false;
  };

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-3.5"
      aria-label="Pilar 03: Abstração"
    >
      <div className="space-y-3">
        <div
          className="pb-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-sm font-bold shrink-0"
              style={{ color: 'var(--ed-slate)' }}
            >
              03
            </span>
            <h2 className="font-display text-base sm:text-xl font-bold uppercase tracking-tight">
              Abstração: Mapa → Grafo
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className="font-editorial-mono text-xs font-bold"
              style={{ color: isAbstracted ? 'var(--ed-forest)' : 'var(--ed-text-muted)' }}
            >
              {abstractionPct}%
            </span>
            <div className="flex gap-1.5" role="group" aria-label="Níveis de Abstração">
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
                      borderColor: active ? 'var(--ed-slate)' : 'var(--ed-line)',
                      backgroundColor: active ? 'var(--ed-slate)' : 'var(--ed-bg)',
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
        </div>

        <div className="space-y-1">
          <div
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-slate)' }}
          >
            {level.name}
          </div>
          <p className="text-sm text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
            {level.description}
          </p>
        </div>

        {/* Filtros em 1 linha no desktop (sm:grid-cols-4) com alvos ≥44px */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          role="group"
          aria-label="Filtros de ruído visual do mapa"
        >
          {level.noiseLabels.map((item) => {
            const on = noise[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleNoise(item.key)}
                aria-pressed={!on}
                aria-label={`${item.name}: ${on ? 'ruído visível — toque para filtrar' : 'filtrada'}`}
                className="min-h-[44px] px-2.5 py-2 rounded-md border-[1.5px] flex items-center justify-between gap-1.5 cursor-pointer transition-colors font-editorial-mono text-xs"
                style={{
                  backgroundColor: on ? 'var(--ed-surface-alt)' : 'var(--ed-bg)',
                  borderColor: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)',
                  color: on ? 'var(--ed-text)' : 'var(--ed-text-muted)',
                }}
              >
                <span className={`truncate ${on ? 'font-semibold' : 'line-through'}`}>
                  {item.short}
                </span>
                <span
                  className="inline-flex items-center gap-1 font-bold shrink-0"
                  style={{ color: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)' }}
                  aria-hidden="true"
                >
                  {on ? (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* SVG Interativo Acessível por Teclado e Leitor de Tela */}
        <div className="ed-zone p-2 overflow-hidden">
          <svg
            viewBox="0 0 560 288"
            className="w-full h-auto block select-none"
            role="group"
            aria-label={`Grafo interativo de ${level.name}. ${
              isAbstracted
                ? 'Ruído filtrado; navegue nos nós com Tab e Enter para traçar a rota.'
                : 'Desative as camadas de ruído acima para revelar os tempos.'
            }`}
          >
            <defs>
              <pattern id="edGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path
                  d="M 28 0 L 0 0 0 28"
                  fill="none"
                  stroke="var(--ed-line)"
                  strokeWidth="0.6"
                  opacity="0.45"
                />
              </pattern>
            </defs>
            <rect width="560" height="288" fill="url(#edGrid)" />

            {/* Camada de Ruído 1: Prédios */}
            {noise.buildings && (
              <g opacity="0.86" aria-hidden="true">
                {[
                  [110, 22, 58, 34],
                  [250, 18, 66, 36],
                  [110, 186, 58, 42],
                  [252, 188, 66, 42],
                  [406, 22, 56, 34],
                  [245, 114, 68, 38],
                ].map(([x, y, w, h], idx) => (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="3"
                      fill="var(--ed-surface-alt)"
                      stroke="var(--ed-edge)"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + w / 2}
                      y={y + h / 2 + 3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="var(--ed-text-muted)"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      PRÉDIO
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Camada de Ruído 2: Árvores */}
            {noise.trees && (
              <g opacity="0.8" aria-hidden="true">
                {[
                  [135, 102],
                  [160, 152],
                  [295, 92],
                  [325, 168],
                  [428, 198],
                  [95, 238],
                  [440, 88],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="17"
                      fill="var(--ed-forest)"
                      opacity="0.2"
                      stroke="var(--ed-forest)"
                      strokeWidth="1.2"
                    />
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill="var(--ed-forest)"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      ÁRVORE
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Camada de Ruído 3: Trânsito / Carros */}
            {noise.traffic && (
              <g opacity="0.9" aria-hidden="true">
                {[
                  [118, 76],
                  [262, 58],
                  [262, 224],
                  [408, 114],
                  [120, 200],
                ].map(([x, y], idx) => (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width="44"
                      height="17"
                      rx="3"
                      fill="var(--ed-terracotta)"
                    />
                    <text
                      x={x + 22}
                      y={y + 11.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill="var(--ed-on-accent)"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      CARRO
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Arestas do Grafo (contraste ≥3.5:1 no claro e no escuro) */}
            {level.edges.map((e) => {
              const p1 = level.nodes.find((n) => n.id === e.u)!;
              const p2 = level.nodes.find((n) => n.id === e.v)!;
              const active = isAbstracted && isEdgeInRoute(e.u, e.v);
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;

              return (
                <g key={`${e.u}-${e.v}`} aria-hidden="true">
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={active ? 'var(--ed-forest)' : 'var(--ed-edge)'}
                    strokeWidth={active ? 4 : 2.2}
                  />
                  <rect
                    x={mx - 20}
                    y={my - 11}
                    width="40"
                    height="22"
                    rx="4"
                    fill={
                      isAbstracted
                        ? active
                          ? 'var(--ed-forest)'
                          : 'var(--ed-slate)'
                        : 'var(--ed-surface-alt)'
                    }
                    stroke={isAbstracted ? 'none' : 'var(--ed-edge)'}
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isAbstracted ? 'var(--ed-on-accent)' : 'var(--ed-text-muted)'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {isAbstracted ? `${e.w}m` : '???'}
                  </text>
                </g>
              );
            })}

            {/* Camada de Ruído 4: Nuvens */}
            {noise.weather && (
              <g opacity="0.92" aria-hidden="true">
                {[
                  [195, 138, 92, 30],
                  [355, 138, 96, 30],
                ].map(([x, y, w, h], idx) => (
                  <g key={idx}>
                    <rect
                      x={x - w / 2}
                      y={y - h / 2}
                      width={w}
                      height={h}
                      rx="14"
                      fill="var(--ed-surface-alt)"
                      stroke="var(--ed-edge)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="var(--ed-text-muted)"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      NUVEM / CLIMA
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Vértices Interativos Acessíveis (Tab + Enter/Espaço + área de toque r=28) */}
            {level.nodes.map((node) => {
              const visited = isAbstracted && route.includes(node.id);
              const isLast = isAbstracted && route[route.length - 1] === node.id;
              const edgeToNode = getEdgeWeight(route[route.length - 1], node.id);
              const isReachable = isAbstracted && !visited && edgeToNode !== null;
              const lblY = node.y < 100 ? node.y - 25 : node.y + 34;

              const nodeStateLabel = !isAbstracted
                ? 'bloqueado enquanto há ruído visual'
                : visited
                  ? isLast
                    ? 'posição atual na rota'
                    : 'já visitado — pressione Enter para voltar até aqui'
                  : isReachable
                    ? `alcançável em ${edgeToNode} minutos`
                    : 'não conectado ao nó atual';

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeSelect(node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.label}${node.id === level.goalId ? ' (destino)' : ''}, ${nodeStateLabel}`}
                  className="cursor-pointer"
                >
                  {/* Alvo de toque ampliado para mobile (WCAG 2.5.8) */}
                  <circle cx={node.x} cy={node.y} r="28" fill="transparent" />

                  {isReachable && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="24"
                      fill="none"
                      stroke="var(--ed-ochre)"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="18"
                    fill={
                      visited
                        ? 'var(--ed-forest)'
                        : node.id === level.goalId
                          ? 'var(--ed-terracotta)'
                          : 'var(--ed-slate)'
                    }
                    stroke="var(--ed-bg)"
                    strokeWidth={isLast ? 3.5 : 2.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4.5}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="var(--ed-on-accent)"
                    fontFamily="Space Grotesk, sans-serif"
                    aria-hidden="true"
                  >
                    {node.id}
                  </text>
                  <text
                    x={node.x + (node.labelDx ?? 0)}
                    y={lblY}
                    textAnchor={node.labelAnchor ?? 'middle'}
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--ed-text)"
                    stroke="var(--ed-bg)"
                    strokeWidth="4"
                    paintOrder="stroke"
                    fontFamily="IBM Plex Mono, monospace"
                    aria-hidden="true"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Status + Controles */}
      <div className="space-y-3">
        <div
          role="status"
          aria-live="polite"
          className="ed-status px-3.5 py-2.5 text-sm flex items-start gap-2.5 rounded"
          style={{
            borderColor: isOptimal
              ? 'var(--ed-forest)'
              : hintMsg
                ? 'var(--ed-terracotta)'
                : 'var(--ed-line)',
          }}
        >
          {isOptimal && (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              strokeWidth={1.75}
              style={{ color: 'var(--ed-forest)' }}
            />
          )}
          <div style={{ color: 'var(--ed-text-sec)' }}>
            <strong
              className="font-editorial-mono text-xs uppercase tracking-wider mr-1.5"
              style={{
                color: isOptimal
                  ? 'var(--ed-forest)'
                  : hintMsg
                    ? 'var(--ed-terracotta)'
                    : 'var(--ed-text)',
              }}
            >
              {isAbstracted
                ? `Rota (${route.join(' → ')} · ${routeCost} min):`
                : `Passo 1 (${activeNoiseCount} camada(s) ativa(s)):`}
            </strong>
            {hintMsg ??
              (isOptimal
                ? `Abstração e caminho mínimo concluídos (${level.optimalCost} min). Sem ruído visual, o problema real virou um modelo matemático claro.`
                : !isAbstracted
                  ? `Desative as ${activeNoiseCount} camada(s) de ruído acima para revelar os tempos exatos de cada aresta.`
                  : reachedGoal && routeCost > level.optimalCost
                    ? `Você chegou ao destino em ${routeCost} min, mas existe uma rota mais curta de ${level.optimalCost} min. Toque em um nó anterior ou em A para ajustar.`
                    : `Grafo limpo revelado. Selecione os nós vizinhos (contorno tracejado) para chegar a ${level.goalId} em ${level.optimalCost} min.`)}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runLiveDemo}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-slate)',
                borderColor: 'var(--ed-slate)',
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
            {isOptimal && levelIdx < LEVELS.length - 1 ? (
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
                Pilar 04: Algoritmos <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
