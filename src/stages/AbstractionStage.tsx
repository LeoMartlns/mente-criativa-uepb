import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Play, RotateCcw } from 'lucide-react';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
}

interface GraphEdge {
  u: string;
  v: string;
  w: number;
}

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
  noiseLabels: { key: NoiseKey; name: string }[];
}

type NoiseKey = 'buildings' | 'trees' | 'traffic' | 'weather';

const LEVELS: AbstractionLevel[] = [
  {
    id: 0,
    name: 'Nível 01 · Rota Casa–Escola (Bagé-RS)',
    description:
      'Desative as 4 camadas irrelevantes para transformar o mapa poluído em um grafo matemático e trace a rota mais rápida de A (Casa) até F (Escola 6º Ano).',
    startId: 'A',
    goalId: 'F',
    optimalPath: ['A', 'C', 'E', 'F'],
    optimalCost: 9,
    nodes: [
      { id: 'A', x: 70, y: 145, label: 'Casa (A)' },
      { id: 'B', x: 205, y: 60, label: 'Parque (B)' },
      { id: 'C', x: 205, y: 230, label: 'Praça (C)' },
      { id: 'D', x: 355, y: 60, label: 'Mercado (D)' },
      { id: 'E', x: 355, y: 230, label: 'Biblioteca (E)' },
      { id: 'F', x: 490, y: 145, label: 'Escola 6º Ano (F)' },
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
      { key: 'buildings', name: 'Fachadas e Prédios' },
      { key: 'trees', name: 'Árvores e Jardins' },
      { key: 'traffic', name: 'Carros Estacionados' },
      { key: 'weather', name: 'Nuvens e Clima' },
    ],
  },
  {
    id: 1,
    name: 'Nível 02 · Rede Escolar de Bagé-RS',
    description:
      'Filtre o ruído visual e encontre o menor trajeto entre a Escola A (Centro) e a Escola G (Silveira Martins) com custo ótimo de 10 minutos.',
    startId: 'A',
    goalId: 'G',
    optimalPath: ['A', 'B', 'E', 'G'],
    optimalCost: 10,
    nodes: [
      { id: 'A', x: 65, y: 145, label: 'Esc. Centro (A)' },
      { id: 'B', x: 185, y: 65, label: 'Av. Sete (B)' },
      { id: 'C', x: 185, y: 225, label: 'Bairro Sul (C)' },
      { id: 'D', x: 300, y: 145, label: 'Rotatória (D)' },
      { id: 'E', x: 395, y: 65, label: 'Ginásio (E)' },
      { id: 'F', x: 395, y: 225, label: 'Terminal (F)' },
      { id: 'G', x: 500, y: 145, label: 'Silveira Martins (G)' },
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
      { key: 'buildings', name: 'Comércios Locais' },
      { key: 'trees', name: 'Praças e Parques' },
      { key: 'traffic', name: 'Fluxo de Veículos' },
      { key: 'weather', name: 'Neblina Matinal' },
    ],
  },
  {
    id: 2,
    name: 'Nível 03 · Entrega de Kits Desplugados (13ª CRE)',
    description:
      'A 13ª CRE (A) precisa levar materiais desplugados até a Escola H. Abstraia as 4 camadas de distração e descubra o caminho mínimo de 11 minutos.',
    startId: 'A',
    goalId: 'H',
    optimalPath: ['A', 'C', 'E', 'G', 'H'],
    optimalCost: 11,
    nodes: [
      { id: 'A', x: 55, y: 145, label: '13ª CRE (A)' },
      { id: 'B', x: 155, y: 60, label: 'Polo Norte (B)' },
      { id: 'C', x: 155, y: 230, label: 'Av. Tupy (C)' },
      { id: 'D', x: 275, y: 60, label: 'Museu (D)' },
      { id: 'E', x: 275, y: 165, label: 'IFSul (E)' },
      { id: 'F', x: 395, y: 60, label: 'Parque (F)' },
      { id: 'G', x: 395, y: 225, label: 'Anexo (G)' },
      { id: 'H', x: 505, y: 145, label: 'Waldemar M. (H)' },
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
      { key: 'buildings', name: 'Quarteirões Urbanos' },
      { key: 'trees', name: 'Vegetação Lateral' },
      { key: 'traffic', name: 'Sinalização Extra' },
      { key: 'weather', name: 'Cobertura de Nuvens' },
    ],
  },
];

interface AbstractionStageProps {
  onLevelComplete: (levelIdx: number) => void;
  onNextPillar: () => void;
}

export function AbstractionStage({ onLevelComplete, onNextPillar }: AbstractionStageProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [noise, setNoise] = useState<Record<NoiseKey, boolean>>({
    buildings: true,
    trees: true,
    traffic: true,
    weather: true,
  });
  const [route, setRoute] = useState<string[]>(['A']);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoAbortRef = useRef(false);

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

  useEffect(() => {
    if (isOptimal) {
      onLevelComplete(levelIdx);
    }
  }, [isOptimal, levelIdx, onLevelComplete]);

  useEffect(() => {
    return () => {
      demoAbortRef.current = true;
    };
  }, []);

  const resetLevel = (nextIdx = levelIdx) => {
    demoAbortRef.current = true;
    setDemoRunning(false);
    setLevelIdx(nextIdx);
    setNoise({ buildings: true, trees: true, traffic: true, weather: true });
    setRoute([LEVELS[nextIdx].startId]);
  };

  const toggleNoise = (key: NoiseKey) => {
    if (demoRunning) return;
    setNoise((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNodeClick = (nodeId: string) => {
    if (demoRunning) return;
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
    }
  };

  const runLiveDemo = async () => {
    demoAbortRef.current = false;
    setDemoRunning(true);
    setNoise({ buildings: true, trees: true, traffic: true, weather: true });
    setRoute([level.startId]);

    const keys: NoiseKey[] = ['buildings', 'trees', 'traffic', 'weather'];
    for (const k of keys) {
      await new Promise((res) => setTimeout(res, 280));
      if (demoAbortRef.current) return;
      setNoise((prev) => ({ ...prev, [k]: false }));
    }

    const built = [level.startId];
    for (let i = 1; i < level.optimalPath.length; i++) {
      await new Promise((res) => setTimeout(res, 380));
      if (demoAbortRef.current) return;
      built.push(level.optimalPath[i]);
      setRoute([...built]);
    }
    setDemoRunning(false);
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
    <section className="ed-card p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div
          className="pb-3.5 border-b-[1.5px] flex flex-wrap items-start justify-between gap-3"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div>
            <div
              className="ed-eyebrow flex items-center gap-2 mb-1"
              style={{ color: 'var(--ed-slate)' }}
            >
              <span
                className="inline-block w-5 h-[3px]"
                style={{ backgroundColor: 'var(--ed-slate)' }}
              />
              <span>PILAR 03 · LENTE DE ABSTRAÇÃO EM GRAFOS</span>
            </div>
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Abstração: Do Mapa Poluído ao Grafo Matemático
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
                  borderColor: levelIdx === idx ? 'var(--ed-slate)' : 'var(--ed-line)',
                  backgroundColor: levelIdx === idx ? 'var(--ed-slate)' : 'var(--ed-bg)',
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
            style={{ color: 'var(--ed-slate)' }}
          >
            {level.name}
          </div>
          <div className="font-editorial-mono text-[11px] font-bold" style={{ color: 'var(--ed-text-muted)' }}>
            ABSTRAÇÃO APLICADA:{' '}
            <span style={{ color: isAbstracted ? 'var(--ed-forest)' : 'var(--ed-terracotta)' }}>
              {abstractionPct}%
            </span>
          </div>
        </div>

        <p className="text-sm" style={{ color: 'var(--ed-text-sec)' }}>
          {level.description}
        </p>

        {/* Botões de Filtro de Camada */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {level.noiseLabels.map((item) => {
            const on = noise[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleNoise(item.key)}
                className="px-3 py-2 rounded-md border-[1.5px] flex items-center justify-between gap-2 cursor-pointer transition-all font-editorial-mono text-[11px]"
                style={{
                  backgroundColor: on ? 'var(--ed-surface-alt)' : 'var(--ed-bg)',
                  borderColor: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)',
                  color: on ? 'var(--ed-text)' : 'var(--ed-text-muted)',
                }}
              >
                <span className={on ? 'font-semibold' : 'line-through'}>{item.name}</span>
                <span
                  className="inline-flex items-center gap-1 font-bold uppercase text-[10px]"
                  style={{ color: on ? 'var(--ed-terracotta)' : 'var(--ed-forest)' }}
                >
                  {on ? (
                    <>
                      <Eye className="w-3 h-3" /> Ruído
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3" /> Filtrada
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* SVG Interativo do Mapa / Grafo */}
        <div className="ed-well p-2 overflow-hidden">
          <svg
            viewBox="0 0 560 290"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Mapa urbano abstraído para grafo interativo de rotas"
          >
            {/* Grade arquitetônica sutil */}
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
            <rect width="560" height="290" fill="url(#edGrid)" />

            {/* Camada de Ruído 1: Prédios */}
            {noise.buildings && (
              <g opacity="0.85">
                {[
                  [110, 22, 58, 36],
                  [250, 18, 66, 40],
                  [110, 186, 58, 44],
                  [252, 188, 66, 44],
                  [410, 24, 58, 36],
                  [245, 114, 68, 40],
                ].map(([x, y, w, h], idx) => (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="3"
                      fill="var(--ed-surface-alt)"
                      stroke="var(--ed-line)"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + w / 2}
                      y={y + h / 2 + 3}
                      textAnchor="middle"
                      fontSize="8.5"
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
              <g opacity="0.75">
                {[
                  [135, 102],
                  [160, 152],
                  [295, 92],
                  [325, 168],
                  [430, 198],
                  [95, 240],
                  [445, 88],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="17"
                      fill="var(--ed-forest)"
                      opacity="0.22"
                      stroke="var(--ed-forest)"
                      strokeWidth="1"
                    />
                    <text
                      x={cx}
                      y={cy + 3}
                      textAnchor="middle"
                      fontSize="8"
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
              <g opacity="0.88">
                {[
                  [118, 76],
                  [262, 58],
                  [262, 224],
                  [412, 114],
                  [120, 200],
                ].map(([x, y], idx) => (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width="40"
                      height="16"
                      rx="3"
                      fill="var(--ed-terracotta)"
                    />
                    <text
                      x={x + 20}
                      y={y + 11}
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fill="#FAF6F5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      CARRO
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Arestas do Grafo */}
            {level.edges.map((e) => {
              const p1 = level.nodes.find((n) => n.id === e.u)!;
              const p2 = level.nodes.find((n) => n.id === e.v)!;
              const active = isEdgeInRoute(e.u, e.v);
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;

              return (
                <g key={`${e.u}-${e.v}`}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={active ? 'var(--ed-forest)' : 'var(--ed-line)'}
                    strokeWidth={active ? 4 : 2}
                  />
                  <rect
                    x={mx - 19}
                    y={my - 10}
                    width="38"
                    height="20"
                    rx="4"
                    fill={
                      isAbstracted
                        ? active
                          ? 'var(--ed-forest)'
                          : 'var(--ed-slate)'
                        : 'var(--ed-surface-alt)'
                    }
                    stroke={isAbstracted ? 'none' : 'var(--ed-line)'}
                  />
                  <text
                    x={mx}
                    y={my + 3.5}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={isAbstracted ? '#FAF6F5' : 'var(--ed-text-muted)'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {isAbstracted ? `${e.w}m` : '???'}
                  </text>
                </g>
              );
            })}

            {/* Camada de Ruído 4: Nuvens */}
            {noise.weather && (
              <g opacity="0.92">
                {[
                  [195, 138, 86, 30],
                  [355, 138, 92, 30],
                ].map(([x, y, w, h], idx) => (
                  <g key={idx}>
                    <rect
                      x={x - w / 2}
                      y={y - h / 2}
                      width={w}
                      height={h}
                      rx="14"
                      fill="var(--ed-surface-alt)"
                      stroke="var(--ed-line)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x}
                      y={y + 3}
                      textAnchor="middle"
                      fontSize="8.5"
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

            {/* Vértices Interativos */}
            {level.nodes.map((node) => {
              const visited = route.includes(node.id);
              const isLast = route[route.length - 1] === node.id;
              const isReachable =
                !visited && getEdgeWeight(route[route.length - 1], node.id) !== null;
              const lblY = node.y < 100 ? node.y - 24 : node.y + 32;

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node.id)}
                  className="cursor-pointer"
                >
                  {isReachable && isAbstracted && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="24"
                      fill="none"
                      stroke="var(--ed-ochre)"
                      strokeWidth="1.8"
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
                    fill="#FAF6F5"
                    fontFamily="Space Grotesk, sans-serif"
                  >
                    {node.id}
                  </text>
                  <text
                    x={node.x}
                    y={lblY}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="var(--ed-text)"
                    fontFamily="IBM Plex Mono, monospace"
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
          className="ed-well px-4 py-3 text-sm flex items-start gap-2.5"
          style={{ borderColor: isOptimal ? 'var(--ed-forest)' : 'var(--ed-line)' }}
        >
          {isOptimal && (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--ed-forest)' }}
            />
          )}
          <div style={{ color: 'var(--ed-text-sec)' }}>
            <strong
              className="font-editorial-mono text-xs uppercase tracking-wider mr-1.5"
              style={{ color: isOptimal ? 'var(--ed-forest)' : 'var(--ed-text)' }}
            >
              ROTA ({route.join(' ➔ ')} · {routeCost} MIN):
            </strong>
            {isOptimal
              ? `Abstração e caminho mínimo concluídos (${level.optimalCost} min)! Sem ruído visual, o problema real virou um modelo matemático claro.`
              : !isAbstracted
                ? `Desative as ${activeNoiseCount} camada(s) de ruído acima para revelar os tempos exatos de cada aresta.`
                : reachedGoal && routeCost > level.optimalCost
                  ? `Você chegou ao destino em ${routeCost} min, mas existe uma rota mais curta de ${level.optimalCost} min! Clique em um nó anterior ou em A para ajustar.`
                  : `Grafo limpo revelado! Clique nos nós vizinhos (contorno tracejado) para chegar a ${level.goalId} no menor tempo (${level.optimalCost} min).`}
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
                backgroundColor: 'var(--ed-slate)',
                borderColor: 'var(--ed-slate)',
                color: '#FAF6F5',
              }}
            >
              <Play className="w-3.5 h-3.5" />
              {demoRunning ? 'Demonstrando...' : 'Demonstrar ao Vivo'}
            </button>
            <button type="button" onClick={() => resetLevel(levelIdx)} className="ed-btn">
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar Mapa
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
                  color: '#FAF6F5',
                }}
              >
                Nível 0{levelIdx + 2} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="button" onClick={onNextPillar} className="ed-btn">
                Pilar 04: Algoritmos <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
