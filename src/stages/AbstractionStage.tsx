import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Square,
  Trees,
} from 'lucide-react';
import { demoStepDelay } from '../utils/motion';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
  labelAnchor?: 'start' | 'middle' | 'end';
  labelDx?: number;
  labelDy?: number;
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
  startId: string;
  goalId: string;
  optimalPath: string[];
  optimalCost: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
  noiseLabels: { key: NoiseKey; name: string; short: string }[];
}

const NOISE_ICONS: Record<NoiseKey, typeof Building2> = {
  buildings: Building2,
  trees: Trees,
  traffic: Car,
  weather: Cloud,
};

const LEVELS: AbstractionLevel[] = [
  {
    id: 0,
    name: 'Rota Casa–Escola (Bagé-RS)',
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
    name: 'Rede Escolar (Bagé-RS)',
    startId: 'A',
    goalId: 'G',
    optimalPath: ['A', 'B', 'E', 'G'],
    optimalCost: 10,
    nodes: [
      { id: 'A', x: 64, y: 145, label: 'Centro (A)', labelDy: 30 },
      { id: 'B', x: 180, y: 54, label: 'Av. Sete (B)' },
      { id: 'C', x: 180, y: 236, label: 'Bairro Sul (C)' },
      { id: 'D', x: 274, y: 145, label: 'Rotatória (D)', labelDy: -22 },
      { id: 'E', x: 368, y: 54, label: 'Ginásio (E)' },
      { id: 'F', x: 368, y: 236, label: 'Terminal (F)' },
      { id: 'G', x: 502, y: 145, label: 'Silveira M. (G)', labelDx: 4, labelDy: 29 },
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
      { key: 'buildings', name: 'Comércios Locais', short: 'Prédios' },
      { key: 'trees', name: 'Praças e Parques', short: 'Árvores' },
      { key: 'traffic', name: 'Fluxo de Veículos', short: 'Carros' },
      { key: 'weather', name: 'Neblina Matinal', short: 'Nuvens' },
    ],
  },
  {
    id: 2,
    name: 'Entrega de Kits (13ª CRE)',
    startId: 'A',
    goalId: 'H',
    optimalPath: ['A', 'C', 'E', 'G', 'H'],
    optimalCost: 11,
    nodes: [
      { id: 'A', x: 56, y: 145, label: '13ª CRE (A)', labelDx: -4, labelDy: 29 },
      { id: 'B', x: 158, y: 56, label: 'Polo Norte (B)' },
      { id: 'C', x: 158, y: 234, label: 'Av. Tupy (C)' },
      { id: 'D', x: 268, y: 56, label: 'Museu (D)' },
      { id: 'E', x: 268, y: 165, label: 'IFSul (E)' },
      { id: 'F', x: 380, y: 56, label: 'Parque (F)' },
      { id: 'G', x: 380, y: 232, label: 'Anexo (G)' },
      { id: 'H', x: 502, y: 145, label: 'Waldemar (H)', labelDx: 4, labelDy: 29 },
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
      { key: 'buildings', name: 'Quarteirões Urbanos', short: 'Prédios' },
      { key: 'trees', name: 'Vegetação Lateral', short: 'Árvores' },
      { key: 'traffic', name: 'Carros na Via', short: 'Carros' },
      { key: 'weather', name: 'Cobertura de Nuvens', short: 'Nuvens' },
    ],
  },
];

// Coordenadas posicionadas diretamente sobre os corredores/caminhos do mapa
const BUILDINGS: [number, number, number, number][] = [
  [104, 58, 56, 36],
  [244, 34, 64, 38],
  [394, 58, 56, 36],
  [104, 186, 56, 40],
  [246, 206, 64, 40],
  [394, 184, 56, 38],
];

const TREES: [number, number, number][] = [
  [152, 106, 1],
  [208, 146, 0.96],
  [292, 102, 0.96],
  [352, 150, 1.04],
  [428, 110, 0.98],
  [148, 194, 0.94],
  [426, 192, 0.96],
];

const CARS: [number, number, 1 | -1][] = [
  [118, 96, 1],
  [254, 50, 1],
  [288, 222, -1],
  [444, 96, -1],
  [442, 182, -1],
  [118, 182, 1],
];

const CLOUDS: [number, number, number][] = [
  [206, 128, 1.1],
  [346, 130, 1.14],
  [276, 178, 0.96],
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
  const [validation, setValidation] = useState<'idle' | 'error' | 'success'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorTick, setErrorTick] = useState(0);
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

  // Caminhos e vértices ficam translúcidos sob o ruído e só são totalmente expostos após desativar as 4 camadas
  const pathOpacity = isAbstracted ? 1 : [1, 0.66, 0.5, 0.36, 0.26][activeNoiseCount];
  const nodeOpacity = isAbstracted ? 1 : [1, 0.78, 0.64, 0.52, 0.42][activeNoiseCount];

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
      setValidation('idle');
      setFeedbackMsg(null);
    },
    [levelIdx],
  );

  // Reinicia apenas a rota mantendo o mapa já limpo
  const retryRouteOnly = () => {
    setRoute([level.startId]);
    setValidation('idle');
    setFeedbackMsg(null);
  };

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

  const toggleNoise = (key: NoiseKey) => {
    if (demoRunning) return;
    setValidation('idle');
    setFeedbackMsg(null);
    setNoise((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNodeSelect = (nodeId: string) => {
    if (demoRunning) return;

    if (!isAbstracted) {
      setValidation('error');
      setErrorTick((t) => t + 1);
      setFeedbackMsg(`Desative as ${activeNoiseCount} camada(s) acima para revelar os tempos.`);
      return;
    }

    setValidation('idle');
    setFeedbackMsg(null);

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
      setFeedbackMsg(`Escolha um nó vizinho tracejado a partir de ${last}.`);
    }
  };

  const handleNodeKeyDown = (e: ReactKeyboardEvent<SVGGElement>, nodeId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleNodeSelect(nodeId);
    }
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

    if (!isAbstracted) {
      setValidation('error');
      setErrorTick((t) => t + 1);
      setFeedbackMsg(`Desative as ${activeNoiseCount} camada(s) de ruído antes de avançar.`);
      return;
    }

    if (!reachedGoal) {
      setValidation('error');
      setErrorTick((t) => t + 1);
      setFeedbackMsg(`Complete a rota até o destino ${level.goalId} antes de avançar.`);
      return;
    }

    if (routeCost === level.optimalCost) {
      setValidation('success');
      setFeedbackMsg(`Rota ótima confirmada (${level.optimalCost} min)!`);
      onLevelComplete(levelIdx);
    } else {
      setValidation('error');
      setErrorTick((t) => t + 1);
      setFeedbackMsg(
        `Essa rota leva ${routeCost} min, mas existe um caminho mais próximo. Tente novamente!`,
      );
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
    setFeedbackMsg(null);
    setNoise({ buildings: true, trees: true, traffic: true, weather: true });
    setRoute([level.startId]);

    try {
      const keys: NoiseKey[] = ['buildings', 'trees', 'traffic', 'weather'];
      for (const k of keys) {
        await demoStepDelay(1050);
        if (runIdRef.current !== myRun) return;
        setNoise((prev) => ({ ...prev, [k]: false }));
      }

      await demoStepDelay(750);
      const built = [level.startId];
      for (let i = 1; i < level.optimalPath.length; i++) {
        await demoStepDelay(1100);
        if (runIdRef.current !== myRun) return;
        built.push(level.optimalPath[i]);
        setRoute([...built]);
      }
      if (runIdRef.current === myRun) {
        setValidation('success');
        setFeedbackMsg(`Rota ótima confirmada (${level.optimalCost} min)!`);
        onLevelComplete(levelIdx);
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

  const hasNextLevel = levelIdx < LEVELS.length - 1;

  // Cor da rota traçada: neutra/ocre enquanto testa; verde se validou certo; terracota se validou errado
  const activeRouteColor =
    validation === 'success'
      ? 'var(--ed-forest)'
      : validation === 'error'
        ? 'var(--ed-terracotta)'
        : 'var(--ed-ochre)';

  return (
    <section
      className="ed-card p-4 sm:p-6 flex flex-col justify-between gap-3.5"
      aria-label="Pilar 03: Abstração"
    >
      <div className="space-y-3">
        <div
          className="pb-3 border-b-2 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--ed-border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="font-editorial-mono text-xs font-bold shrink-0 px-2 py-1 border-2 rounded-[2px] leading-none"
              style={{
                backgroundColor: 'var(--ed-slate)',
                borderColor: 'var(--ed-border)',
                color: 'var(--ed-on-accent)',
                boxShadow: '2px 2px 0 var(--ed-shadow)',
              }}
            >
              03
            </span>
            <h2 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-wide leading-none">
              Abstração: Mapa → Grafo
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className="font-editorial-mono text-xs font-bold px-2 py-1 border-2 rounded-[2px]"
              style={{
                backgroundColor: 'var(--ed-bg)',
                borderColor: isAbstracted ? 'var(--ed-forest)' : 'var(--ed-line)',
                color: isAbstracted ? 'var(--ed-forest)' : 'var(--ed-text-muted)',
              }}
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
                    aria-label={`Nível 0${idx + 1} ${lv.name}${done ? ' (concluído)' : ''}`}
                    className="ed-pill"
                    style={{
                      borderColor: 'var(--ed-border)',
                      backgroundColor: active ? 'var(--ed-slate)' : 'var(--ed-surface)',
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-display text-sm font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-slate)' }}
          >
            {level.name}
          </span>
          <span className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-muted)' }}>
            {isAbstracted ? `Trajeto: ${route.join(' → ')} (${routeCost} min)` : `Destino: ${level.goalId}`}
          </span>
        </div>

        {/* Filtros de Camadas estilo interruptores 16-bit */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          role="group"
          aria-label="Filtros de ruído visual do mapa"
        >
          {level.noiseLabels.map((item) => {
            const on = noise[item.key];
            const LayerIcon = NOISE_ICONS[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleNoise(item.key)}
                aria-pressed={!on}
                aria-label={`${item.name}: ${on ? 'visível — toque para ocultar' : 'oculta'}`}
                className="min-h-[44px] px-2.5 py-2 rounded-[2px] border-2 flex items-center justify-between gap-1.5 cursor-pointer transition-colors font-display text-xs uppercase active:translate-x-[1px] active:translate-y-[1px]"
                style={{
                  backgroundColor: on ? 'var(--ed-surface-alt)' : 'var(--ed-bg)',
                  borderColor: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)',
                  color: on ? 'var(--ed-text)' : 'var(--ed-text-muted)',
                  boxShadow: on ? '2px 2px 0 var(--ed-shadow-soft)' : 'none',
                }}
              >
                <span className={`inline-flex items-center gap-1.5 truncate ${on ? 'font-bold' : 'line-through'}`}>
                  <LayerIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{item.short}</span>
                </span>
                <span
                  className="inline-flex items-center shrink-0"
                  style={{ color: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)' }}
                  aria-hidden="true"
                >
                  {on ? (
                    <Eye className="w-4 h-4" strokeWidth={2} />
                  ) : (
                    <EyeOff className="w-4 h-4" strokeWidth={2} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mapa Overworld 16-bit com Desenhos Translúcidos em Pixel Art */}
        <div
          className="ed-zone p-2 border-2 rounded-[2px] overflow-hidden"
          style={{ borderColor: 'var(--ed-border)' }}
        >
          <svg
            viewBox="0 0 560 288"
            className="w-full h-auto block select-none pixel-svg"
            role="group"
            aria-label={`Grafo interativo de ${level.name}. ${
              isAbstracted
                ? 'Ruído filtrado; navegue nos nós com Tab e Enter para traçar a rota.'
                : 'Desative as camadas de ruído acima para revelar os tempos.'
            }`}
          >
            <defs>
              <pattern id="edGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                <path
                  d="M 16 0 L 0 0 0 16"
                  fill="none"
                  stroke="var(--ed-line)"
                  strokeWidth="0.7"
                  opacity="0.32"
                />
                <rect x="7" y="7" width="2" height="2" fill="var(--ed-line)" opacity="0.22" />
              </pattern>
            </defs>
            <rect width="560" height="288" fill="url(#edGrid)" />

            {/* Arestas do Grafo (translúcidas sob o ruído até todas as 4 camadas serem desativadas) */}
            <g style={{ opacity: pathOpacity, transition: 'opacity 260ms var(--ed-ease)' }}>
              {level.edges.map((e) => {
                const p1 = level.nodes.find((n) => n.id === e.u)!;
                const p2 = level.nodes.find((n) => n.id === e.v)!;
                const active = isAbstracted && isEdgeInRoute(e.u, e.v);
                const mx = Math.round((p1.x + p2.x) / 2);
                const my = Math.round((p1.y + p2.y) / 2);

                return (
                  <g key={`${e.u}-${e.v}`} aria-hidden="true">
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={active ? activeRouteColor : 'var(--ed-edge)'}
                      strokeWidth={active ? 5 : 2.8}
                      strokeDasharray={active ? undefined : '6 4'}
                      style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    />
                    {/* Sombra da placa de peso */}
                    <rect x={mx - 18} y={my - 9} width="40" height="22" fill="var(--ed-shadow)" opacity="0.28" />
                    <rect
                      x={mx - 20}
                      y={my - 11}
                      width="40"
                      height="22"
                      fill={
                        isAbstracted
                          ? active
                            ? activeRouteColor
                            : 'var(--ed-slate)'
                          : 'var(--ed-surface-alt)'
                      }
                      stroke="var(--ed-shadow)"
                      strokeWidth="2"
                      style={{ transition: 'fill 180ms ease' }}
                    />
                    <text
                      x={mx}
                      y={my + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill={isAbstracted ? 'var(--ed-on-accent)' : 'var(--ed-text-muted)'}
                      fontFamily="RetroDigits, Pixelify Sans, monospace"
                    >
                      {isAbstracted ? `${e.w}m` : '·'}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Vértices Interativos — também translúcidos sob o ruído e 100% expostos ao abstrair */}
            <g style={{ opacity: nodeOpacity, transition: 'opacity 260ms var(--ed-ease)' }}>
              {level.nodes.map((node) => {
                const visited = isAbstracted && route.includes(node.id);
                const isLast = isAbstracted && route[route.length - 1] === node.id;
                const edgeToNode = getEdgeWeight(route[route.length - 1], node.id);
                const isReachable = isAbstracted && !visited && !reachedGoal && edgeToNode !== null;
                const lblY = node.y + (node.labelDy ?? (node.y < 100 ? -25 : 34));

                const nodeStateLabel = !isAbstracted
                  ? 'bloqueado enquanto há ruído visual'
                  : visited
                    ? isLast
                      ? 'posição atual na rota'
                      : 'já visitado — pressione Enter para voltar até aqui'
                    : isReachable
                      ? `alcançável em ${edgeToNode} minutos`
                      : 'não conectado ao nó atual';

                const nodeFill = visited
                  ? activeRouteColor
                  : node.id === level.goalId
                    ? 'var(--ed-terracotta)'
                    : 'var(--ed-slate)';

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
                    {/* Área de toque acessível preservada */}
                    <circle cx={node.x} cy={node.y} r="28" fill="transparent" />

                    {/* Retículo quadrado piscante 16-bit para vizinhos alcançáveis */}
                    {isReachable && (
                      <rect
                        x={node.x - 22}
                        y={node.y - 22}
                        width="44"
                        height="44"
                        fill="none"
                        stroke="var(--ed-ochre)"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                        className="mc-anim-ring"
                      />
                    )}

                    {/* Sombra pixelada do waypoint */}
                    <rect
                      x={node.x - 14}
                      y={node.y - 14}
                      width="32"
                      height="32"
                      fill="var(--ed-shadow)"
                      opacity="0.38"
                    />

                    {/* Waypoint quadrado 16-bit */}
                    <rect
                      x={node.x - 16}
                      y={node.y - 16}
                      width="32"
                      height="32"
                      fill={nodeFill}
                      stroke={isLast ? 'var(--ed-on-accent)' : 'var(--ed-shadow)'}
                      strokeWidth={isLast ? 3 : 2.5}
                      style={{ transition: 'fill 160ms ease' }}
                    />
                    {isLast && (
                      <rect
                        x={node.x - 18}
                        y={node.y - 18}
                        width="36"
                        height="36"
                        fill="none"
                        stroke="var(--ed-shadow)"
                        strokeWidth="2"
                      />
                    )}
                    {/* Chanfro superior interno 16-bit */}
                    <rect
                      x={node.x - 13}
                      y={node.y - 13}
                      width="26"
                      height="2"
                      fill="var(--ed-on-accent)"
                      opacity="0.28"
                    />

                    <text
                      x={node.x}
                      y={node.y + 5.5}
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="700"
                      fill="var(--ed-on-accent)"
                      fontFamily="RetroDigits, Pixelify Sans, monospace"
                      aria-hidden="true"
                    >
                      {node.id}
                    </text>
                    <text
                      x={node.x + (node.labelDx ?? 0)}
                      y={lblY}
                      textAnchor={node.labelAnchor ?? 'middle'}
                      fontSize="12"
                      fontWeight="600"
                      fill="var(--ed-text)"
                      stroke="var(--ed-bg)"
                      strokeWidth="4"
                      paintOrder="stroke"
                      fontFamily="RetroDigits, Pixelify Sans, monospace"
                      aria-hidden="true"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Camada Translúcida 1 (sobre os caminhos): Prédios 16-bit */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.buildings ? 0.74 : 0,
                transform: noise.buildings ? 'scale(1)' : 'scale(0.94)',
                pointerEvents: 'none',
              }}
            >
              {BUILDINGS.map(([x, y, w, h], idx) => (
                <g key={idx} transform={`translate(${x}, ${y})`}>
                  {/* Sombra dura pixel */}
                  <rect x="4" y="4" width={w} height={h} fill="var(--ed-shadow)" opacity="0.22" />
                  {/* Corpo do prédio */}
                  <rect
                    x="0"
                    y="6"
                    width={w}
                    height={h - 6}
                    fill="var(--ed-surface)"
                    stroke="var(--ed-shadow)"
                    strokeWidth="2"
                  />
                  {/* Telhado pixelado escalonado */}
                  <rect
                    x="4"
                    y="0"
                    width={w - 8}
                    height="8"
                    fill="var(--ed-wall-bg)"
                    stroke="var(--ed-shadow)"
                    strokeWidth="2"
                  />
                  <rect x="10" y="-3" width={w - 20} height="4" fill="var(--ed-wall-bg)" />
                  {/* Faixa de destaque no telhado */}
                  <rect x="6" y="2" width={w - 12} height="2" fill="#FFFDF5" opacity="0.25" />
                  {/* Fileira de janelas pixel */}
                  {[0, 1, 2].map((wi) => (
                    <rect
                      key={wi}
                      x={8 + wi * Math.floor((w - 22) / 2)}
                      y="13"
                      width="8"
                      height="6"
                      fill="var(--ed-slate)"
                      stroke="var(--ed-shadow)"
                      strokeWidth="1"
                      opacity="0.72"
                    />
                  ))}
                  {/* Porta central + janelas térreas */}
                  <rect
                    x={Math.floor(w / 2) - 5}
                    y={h - 11}
                    width="10"
                    height="11"
                    fill="var(--ed-ochre)"
                    stroke="var(--ed-shadow)"
                    strokeWidth="1.2"
                    opacity="0.82"
                  />
                  <rect x="8" y={h - 10} width="6" height="6" fill="var(--ed-slate)" opacity="0.58" />
                  <rect
                    x={w - 14}
                    y={h - 10}
                    width="6"
                    height="6"
                    fill="var(--ed-slate)"
                    opacity="0.58"
                  />
                </g>
              ))}
            </g>

            {/* Camada Translúcida 2 (sobre os caminhos): Árvores Pixel Art (estilo SNES) */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.trees ? 0.76 : 0,
                transform: noise.trees ? 'scale(1)' : 'scale(0.88)',
                pointerEvents: 'none',
              }}
            >
              {TREES.map(([cx, cy, sc], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy}) scale(${sc})`}>
                  {/* Sombra no chão */}
                  <rect x="-10" y="10" width="20" height="4" fill="var(--ed-shadow)" opacity="0.22" />
                  {/* Tronco pixel */}
                  <rect x="-4" y="4" width="8" height="9" fill="var(--ed-shadow)" />
                  <rect x="-2" y="5" width="4" height="7" fill="var(--ed-ochre)" />
                  {/* Copa pixel escalonada com contorno */}
                  <rect x="-10" y="-14" width="20" height="4" fill="var(--ed-shadow)" />
                  <rect x="-14" y="-10" width="28" height="12" fill="var(--ed-shadow)" />
                  <rect x="-12" y="2" width="24" height="4" fill="var(--ed-shadow)" />
                  {/* Folhagem esmeralda */}
                  <rect x="-8" y="-12" width="16" height="4" fill="var(--ed-forest)" />
                  <rect x="-12" y="-8" width="24" height="10" fill="var(--ed-forest)" />
                  <rect x="-10" y="2" width="20" height="2" fill="var(--ed-forest)" />
                  {/* Brilhos de luz na copa */}
                  <rect x="-8" y="-10" width="6" height="4" fill="var(--ed-on-accent)" opacity="0.28" />
                  <rect x="2" y="-6" width="6" height="4" fill="var(--ed-on-accent)" opacity="0.2" />
                </g>
              ))}
            </g>

            {/* Camada Translúcida 3 (sobre os caminhos): Carros Retrô 16-bit */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.traffic ? 0.8 : 0,
                transform: noise.traffic ? 'translateX(0)' : 'translateX(14px)',
                pointerEvents: 'none',
              }}
            >
              {CARS.map(([x, y, dir], idx) => (
                <g key={idx} transform={`translate(${x}, ${y}) scale(${dir}, 1)`}>
                  {/* Sombra */}
                  <rect x="2" y="3" width="32" height="16" fill="var(--ed-shadow)" opacity="0.2" />
                  {/* 4 Pneus pixelados */}
                  <rect x="4" y="-2" width="6" height="3" fill="var(--ed-shadow)" />
                  <rect x="22" y="-2" width="6" height="3" fill="var(--ed-shadow)" />
                  <rect x="4" y="15" width="6" height="3" fill="var(--ed-shadow)" />
                  <rect x="22" y="15" width="6" height="3" fill="var(--ed-shadow)" />
                  {/* Contorno e carroceria 16-bit */}
                  <rect x="0" y="0" width="32" height="16" fill="var(--ed-shadow)" />
                  <rect x="2" y="2" width="28" height="12" fill="var(--ed-terracotta)" />
                  {/* Teto */}
                  <rect x="10" y="4" width="9" height="8" fill="var(--ed-on-accent)" opacity="0.28" />
                  {/* Para-brisa e vidro traseiro */}
                  <rect x="20" y="3" width="5" height="10" fill="var(--ed-bg)" opacity="0.88" />
                  <rect x="5" y="4" width="4" height="8" fill="var(--ed-bg)" opacity="0.65" />
                  {/* Faróis pixel */}
                  <rect x="29" y="3" width="3" height="3" fill="var(--ed-ochre)" />
                  <rect x="29" y="10" width="3" height="3" fill="var(--ed-ochre)" />
                </g>
              ))}
            </g>

            {/* Camada Translúcida 4 (sobre os caminhos): Nuvens Pixel Art */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.weather ? 0.82 : 0,
                transform: noise.weather ? 'translateY(0)' : 'translateY(-14px)',
                pointerEvents: 'none',
              }}
            >
              {CLOUDS.map(([cx, cy, sc], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy}) scale(${sc})`}>
                  <g className="mc-anim-cloud" style={{ animationDelay: `${idx * 1.4}s` }}>
                    {/* Contorno pixel da nuvem */}
                    <rect x="-18" y="-26" width="32" height="6" fill="var(--ed-edge)" />
                    <rect x="-28" y="-20" width="54" height="8" fill="var(--ed-edge)" />
                    <rect x="-38" y="-12" width="76" height="18" fill="var(--ed-edge)" />
                    <rect x="-32" y="6" width="64" height="4" fill="var(--ed-edge)" />
                    {/* Corpo fofo pixel */}
                    <rect x="-16" y="-24" width="28" height="6" fill="var(--ed-surface)" />
                    <rect x="-26" y="-18" width="50" height="8" fill="var(--ed-surface)" />
                    <rect x="-36" y="-10" width="72" height="14" fill="var(--ed-surface)" />
                    <rect x="-30" y="4" width="60" height="4" fill="var(--ed-surface)" />
                    {/* Sombra inferior pixelada da nuvem */}
                    <rect x="-30" y="2" width="60" height="3" fill="var(--ed-line)" opacity="0.65" />
                  </g>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* Status + Controles (valida somente quando o jogador clica para avançar) */}
      <div className="space-y-3">
        <div
          key={`${validation}-${errorTick}`}
          role="status"
          aria-live="polite"
          className={`ed-status px-3.5 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 rounded-[2px] border-2 ${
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
          <div className="flex items-center gap-2">
            {validation === 'success' ? (
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                strokeWidth={2}
                style={{ color: 'var(--ed-forest)' }}
              />
            ) : validation === 'error' ? (
              <AlertCircle
                className="w-4 h-4 shrink-0"
                strokeWidth={2}
                style={{ color: 'var(--ed-terracotta)' }}
              />
            ) : null}
            <span style={{ color: 'var(--ed-text-sec)' }}>
              {feedbackMsg ??
                (!isAbstracted
                  ? `Passo 1: desative as ${activeNoiseCount} camada(s) acima.`
                  : reachedGoal
                    ? `Rota ${route.join(' → ')} (${routeCost} min) pronta — clique para avançar.`
                    : `Passo 2: trace o menor caminho até ${level.goalId}.`)}
            </span>
          </div>

          {validation === 'error' && isAbstracted && (
            <button
              type="button"
              onClick={retryRouteOnly}
              className="font-display text-xs font-bold uppercase underline cursor-pointer"
              style={{ color: 'var(--ed-terracotta)' }}
            >
              Tentar novamente
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runLiveDemo}
              className="ed-btn"
              style={{
                borderColor: 'var(--ed-slate)',
                color: 'var(--ed-slate)',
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
              backgroundColor: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-slate)',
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
                  Ir para Pilar <span className="font-editorial-mono">04</span>: Algoritmos
                </>
              )
            ) : hasNextLevel ? (
              <>
                Próximo Nível <span className="font-editorial-mono">(0{levelIdx + 2})</span>
              </>
            ) : (
              'Avançar para Algoritmos'
            )}
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </section>
  );
}
