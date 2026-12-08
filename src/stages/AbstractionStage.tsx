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
      { key: 'buildings', name: 'Quarteirões Urbanos', short: 'Prédios' },
      { key: 'trees', name: 'Vegetação Lateral', short: 'Árvores' },
      { key: 'traffic', name: 'Carros na Via', short: 'Carros' },
      { key: 'weather', name: 'Cobertura de Nuvens', short: 'Nuvens' },
    ],
  },
];

const BUILDINGS: [number, number, number, number][] = [
  [104, 16, 56, 36],
  [248, 14, 66, 38],
  [104, 188, 56, 42],
  [252, 186, 64, 44],
  [404, 18, 58, 36],
  [246, 114, 66, 38],
];

const TREES: [number, number, number][] = [
  [134, 102, 1],
  [162, 156, 0.92],
  [298, 90, 0.95],
  [328, 168, 1.05],
  [428, 198, 0.98],
  [92, 240, 0.9],
  [442, 88, 0.94],
];

const CARS: [number, number, number][] = [
  [114, 72, -16],
  [260, 56, 0],
  [264, 232, 0],
  [412, 112, 26],
  [118, 196, 22],
];

const CLOUDS: [number, number, number][] = [
  [184, 134, 1.08],
  [352, 132, 1.14],
  [272, 92, 0.88],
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
        await demoStepDelay(320);
        if (runIdRef.current !== myRun) return;
        setNoise((prev) => ({ ...prev, [k]: false }));
      }

      const built = [level.startId];
      for (let i = 1; i < level.optimalPath.length; i++) {
        await demoStepDelay(380);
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
                    aria-label={`Nível 0${idx + 1} ${lv.name}${done ? ' (concluído)' : ''}`}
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-slate)' }}
          >
            {level.name}
          </span>
          <span className="font-editorial-mono text-xs" style={{ color: 'var(--ed-text-muted)' }}>
            {isAbstracted ? `Trajeto: ${route.join(' → ')} (${routeCost} min)` : `Destino: ${level.goalId}`}
          </span>
        </div>

        {/* Filtros de Camadas com ícones correspondentes */}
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
                className="min-h-[44px] px-2.5 py-2 rounded-md border-[1.5px] flex items-center justify-between gap-1.5 cursor-pointer transition-colors font-editorial-mono text-xs"
                style={{
                  backgroundColor: on ? 'var(--ed-surface-alt)' : 'var(--ed-bg)',
                  borderColor: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)',
                  color: on ? 'var(--ed-text)' : 'var(--ed-text-muted)',
                }}
              >
                <span className={`inline-flex items-center gap-1.5 truncate ${on ? 'font-semibold' : 'line-through'}`}>
                  <LayerIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="truncate">{item.short}</span>
                </span>
                <span
                  className="inline-flex items-center shrink-0"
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

        {/* SVG Interativo com Desenhos Translúcidos Reais */}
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

            {/* Camada Translúcida 1: Prédios */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.buildings ? 0.62 : 0,
                transform: noise.buildings ? 'scale(1)' : 'scale(0.94)',
                pointerEvents: 'none',
              }}
            >
              {BUILDINGS.map(([x, y, w, h], idx) => (
                <g key={idx} transform={`translate(${x}, ${y})`}>
                  <rect x="3" y="3" width={w} height={h} rx="3" fill="var(--ed-text)" opacity="0.12" />
                  <rect
                    x="0"
                    y="0"
                    width={w}
                    height={h}
                    rx="3"
                    fill="var(--ed-wall-bg)"
                    stroke="var(--ed-edge)"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="5"
                    y="5"
                    width={w - 10}
                    height={h - 10}
                    rx="1.5"
                    fill="var(--ed-surface)"
                    stroke="var(--ed-edge)"
                    strokeWidth="0.9"
                    opacity="0.85"
                  />
                  <line
                    x1="5"
                    y1={h / 2}
                    x2={w - 5}
                    y2={h / 2}
                    stroke="var(--ed-edge)"
                    strokeWidth="0.9"
                    opacity="0.7"
                  />
                  {[0, 1, 2].map((wi) => (
                    <rect
                      key={wi}
                      x={10 + wi * ((w - 24) / 2.2)}
                      y="8"
                      width="6"
                      height="4.5"
                      rx="0.8"
                      fill="var(--ed-slate)"
                      opacity="0.42"
                    />
                  ))}
                  {[0, 1, 2].map((wi) => (
                    <rect
                      key={wi}
                      x={10 + wi * ((w - 24) / 2.2)}
                      y={h - 12.5}
                      width="6"
                      height="4.5"
                      rx="0.8"
                      fill="var(--ed-slate)"
                      opacity="0.42"
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* Camada Translúcida 2: Árvores */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.trees ? 0.68 : 0,
                transform: noise.trees ? 'scale(1)' : 'scale(0.88)',
                pointerEvents: 'none',
              }}
            >
              {TREES.map(([cx, cy, sc], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy}) scale(${sc})`}>
                  <circle cx="2.5" cy="3" r="15" fill="var(--ed-text)" opacity="0.1" />
                  <circle cx="-6" cy="-4" r="10" fill="var(--ed-forest)" opacity="0.34" stroke="var(--ed-forest)" strokeWidth="1" />
                  <circle cx="6" cy="-3" r="9.5" fill="var(--ed-forest)" opacity="0.38" stroke="var(--ed-forest)" strokeWidth="1" />
                  <circle cx="-4" cy="6" r="9.5" fill="var(--ed-forest)" opacity="0.32" stroke="var(--ed-forest)" strokeWidth="1" />
                  <circle cx="5" cy="5.5" r="9" fill="var(--ed-forest)" opacity="0.36" stroke="var(--ed-forest)" strokeWidth="1" />
                  <circle cx="0" cy="0" r="7.5" fill="var(--ed-forest)" opacity="0.28" />
                  <circle cx="0" cy="0" r="2.2" fill="var(--ed-ochre)" opacity="0.85" />
                </g>
              ))}
            </g>

            {/* Camada Translúcida 3: Carros */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.traffic ? 0.72 : 0,
                transform: noise.traffic ? 'translateX(0)' : 'translateX(14px)',
                pointerEvents: 'none',
              }}
            >
              {CARS.map(([x, y, angle], idx) => (
                <g key={idx} transform={`translate(${x}, ${y}) rotate(${angle})`}>
                  <rect x="4" y="-1.5" width="7" height="2.2" rx="1" fill="var(--ed-text)" opacity="0.55" />
                  <rect x="23" y="-1.5" width="7" height="2.2" rx="1" fill="var(--ed-text)" opacity="0.55" />
                  <rect x="4" y="15.3" width="7" height="2.2" rx="1" fill="var(--ed-text)" opacity="0.55" />
                  <rect x="23" y="15.3" width="7" height="2.2" rx="1" fill="var(--ed-text)" opacity="0.55" />
                  <rect
                    x="0"
                    y="0"
                    width="34"
                    height="16"
                    rx="5"
                    fill="var(--ed-terracotta)"
                    stroke="var(--ed-text)"
                    strokeWidth="0.9"
                    strokeOpacity="0.4"
                  />
                  <rect x="20" y="2.5" width="6.5" height="11" rx="2" fill="var(--ed-bg)" opacity="0.72" />
                  <rect x="6.5" y="3" width="5" height="10" rx="1.5" fill="var(--ed-bg)" opacity="0.55" />
                  <rect x="12" y="3" width="7.5" height="10" rx="1.5" fill="var(--ed-on-accent)" opacity="0.22" />
                  <circle cx="32.5" cy="3.8" r="1.3" fill="var(--ed-ochre)" />
                  <circle cx="32.5" cy="12.2" r="1.3" fill="var(--ed-ochre)" />
                </g>
              ))}
            </g>

            {/* Arestas do Grafo */}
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
                    stroke={active ? activeRouteColor : 'var(--ed-edge)'}
                    strokeWidth={active ? 4 : 2.2}
                    style={{ transition: 'stroke 200ms ease, stroke-width 200ms ease' }}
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
                          ? activeRouteColor
                          : 'var(--ed-slate)'
                        : 'var(--ed-surface-alt)'
                    }
                    stroke={isAbstracted ? 'none' : 'var(--ed-edge)'}
                    style={{ transition: 'fill 220ms ease' }}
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
                    {isAbstracted ? `${e.w}m` : '·'}
                  </text>
                </g>
              );
            })}

            {/* Camada Translúcida 4: Nuvens */}
            <g
              aria-hidden="true"
              className="mc-noise-layer"
              style={{
                opacity: noise.weather ? 0.78 : 0,
                transform: noise.weather ? 'translateY(0)' : 'translateY(-14px)',
                pointerEvents: 'none',
              }}
            >
              {CLOUDS.map(([cx, cy, sc], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy}) scale(${sc})`}>
                  <g className="mc-anim-cloud" style={{ animationDelay: `${idx * 1.4}s` }}>
                    <path
                      d="M-36 10 H34 C43 10 49 4 49 -4 C49 -12 43 -18 35 -18 C33 -27 25 -34 15 -34 C6 -34 -2 -29 -5 -22 C-9 -25 -15 -26 -20 -24 C-27 -21 -31 -14 -31 -7 C-40 -6 -46 0 -46 7 C-46 9 -42 10 -36 10 Z"
                      fill="var(--ed-surface)"
                      fillOpacity="0.86"
                      stroke="var(--ed-edge)"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M-22 2 H22"
                      stroke="var(--ed-line)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </g>
                </g>
              ))}
            </g>

            {/* Vértices Interativos */}
            {level.nodes.map((node) => {
              const visited = isAbstracted && route.includes(node.id);
              const isLast = isAbstracted && route[route.length - 1] === node.id;
              const edgeToNode = getEdgeWeight(route[route.length - 1], node.id);
              const isReachable = isAbstracted && !visited && !reachedGoal && edgeToNode !== null;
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
                  <circle cx={node.x} cy={node.y} r="28" fill="transparent" />

                  {isReachable && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="24"
                      fill="none"
                      stroke="var(--ed-ochre)"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                      className="mc-anim-ring"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="18"
                    fill={
                      visited
                        ? activeRouteColor
                        : node.id === level.goalId
                          ? 'var(--ed-terracotta)'
                          : 'var(--ed-slate)'
                    }
                    stroke="var(--ed-bg)"
                    strokeWidth={isLast ? 3.5 : 2.5}
                    style={{ transition: 'fill 180ms ease' }}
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

      {/* Status + Controles (valida somente quando o jogador clica para avançar) */}
      <div className="space-y-3">
        <div
          key={`${validation}-${errorTick}`}
          role="status"
          aria-live="polite"
          className={`ed-status px-3.5 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 rounded ${
            validation === 'error' ? 'mc-anim-shake' : validation === 'success' ? 'mc-anim-pop' : ''
          }`}
          style={{
            borderColor:
              validation === 'success'
                ? 'var(--ed-forest)'
                : validation === 'error'
                  ? 'var(--ed-terracotta)'
                  : 'var(--ed-line)',
          }}
        >
          <div className="flex items-center gap-2">
            {validation === 'success' ? (
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--ed-forest)' }}
              />
            ) : validation === 'error' ? (
              <AlertCircle
                className="w-4 h-4 shrink-0"
                strokeWidth={1.75}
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
              className="font-editorial-mono text-xs font-bold uppercase underline cursor-pointer"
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

          <button
            type="button"
            onClick={handleCheckOrAdvance}
            disabled={demoRunning}
            className="ed-btn"
            style={{
              backgroundColor: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-slate)',
              borderColor: validation === 'success' ? 'var(--ed-forest)' : 'var(--ed-slate)',
              color: 'var(--ed-on-accent)',
            }}
          >
            {validation === 'success'
              ? hasNextLevel
                ? `Ir para Nível 0${levelIdx + 2}`
                : 'Ir para Pilar 04: Algoritmos'
              : hasNextLevel
                ? `Próximo Nível (0${levelIdx + 2})`
                : 'Avançar para Algoritmos'}
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}
