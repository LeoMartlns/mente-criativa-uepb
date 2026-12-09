import { useCallback, useEffect, useState } from 'react';
import { EditorialFooter } from './components/EditorialFooter';
import { EditorialHeader } from './components/EditorialHeader';
import { FolderModalView } from './components/FolderModalView';
import { PillarNav } from './components/PillarNav';
import { ScientificContextPanel } from './components/ScientificContextPanel';
import { PILLARS, type PillarId } from './data/articleContent';
import { AbstractionStage } from './stages/AbstractionStage';
import { AlgorithmsStage } from './stages/AlgorithmsStage';
import { DecompositionStage } from './stages/DecompositionStage';
import { PatternsStage } from './stages/PatternsStage';

const TOTAL_LEVELS = 12; // 4 pilares × 3 níveis cada
const STORAGE_KEY = 'mente-criativa-uepb-progress-v1';
const THEME_STORAGE_KEY = 'mente-criativa-uepb-theme-v1';
const PILLAR_SHORTCUTS: PillarId[] = [
  'decomposition',
  'patterns',
  'abstraction',
  'algorithms',
  'folder',
];

export default function App() {
  const [activePillar, setActivePillar] = useState<PillarId>('decomposition');
  const [sessionKey, setSessionKey] = useState(0);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignora falhas de storage em modo privado
    }
    return false;
  });
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignora falhas de storage em modo privado
    }
  }, [isDark]);

  // Atalhos de teclado 1–5 para o apresentador alternar abas rapidamente no telão
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < PILLAR_SHORTCUTS.length && event.key.length === 1) {
        setActivePillar(PILLAR_SHORTCUTS[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const markCompleted = useCallback((pillar: Exclude<PillarId, 'folder'>, levelIdx: number) => {
    const key = `${pillar}-${levelIdx}`;
    setCompletedMap((prev) => {
      if (prev[key]) return prev;
      const next = { ...prev, [key]: true };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora falhas de storage em modo privado
      }
      return next;
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setCompletedMap({});
    setSessionKey((k) => k + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora falhas de storage em modo privado
    }
  }, []);

  const getCompletedLevels = (pillar: Exclude<PillarId, 'folder'>) => [
    Boolean(completedMap[`${pillar}-0`]),
    Boolean(completedMap[`${pillar}-1`]),
    Boolean(completedMap[`${pillar}-2`]),
  ];

  const completedCount = Object.values(completedMap).filter(Boolean).length;
  const activeMeta = PILLARS.find((p) => p.id === activePillar);

  return (
    <div className="min-h-screen px-3 py-3 sm:px-6 sm:py-5">
      <div className="max-w-6xl mx-auto">
        <EditorialHeader
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          completedCount={completedCount}
          totalLevels={TOTAL_LEVELS}
          onResetProgress={resetAllProgress}
        />

        <PillarNav
          active={activePillar}
          onSelect={setActivePillar}
          completedMap={completedMap}
        />

        <main>
          {activePillar === 'folder' && <FolderModalView />}

          {/* Mantém os 4 estágios montados para preservar o trabalho ao consultar Folder & QR */}
          <div
            className={
              activePillar === 'folder'
                ? 'hidden'
                : 'grid grid-cols-1 lg:grid-cols-[1.6fr_0.8fr] gap-5 items-start'
            }
            aria-hidden={activePillar === 'folder'}
          >
            <div className={activePillar === 'decomposition' ? 'block' : 'hidden'}>
              <DecompositionStage
                key={`decomp-${sessionKey}`}
                isActive={activePillar === 'decomposition'}
                completedLevels={getCompletedLevels('decomposition')}
                onLevelComplete={(lvl) => markCompleted('decomposition', lvl)}
                onNextPillar={() => setActivePillar('patterns')}
              />
            </div>

            <div className={activePillar === 'patterns' ? 'block' : 'hidden'}>
              <PatternsStage
                key={`patterns-${sessionKey}`}
                isActive={activePillar === 'patterns'}
                completedLevels={getCompletedLevels('patterns')}
                onLevelComplete={(lvl) => markCompleted('patterns', lvl)}
                onNextPillar={() => setActivePillar('abstraction')}
              />
            </div>

            <div className={activePillar === 'abstraction' ? 'block' : 'hidden'}>
              <AbstractionStage
                key={`abstraction-${sessionKey}`}
                isActive={activePillar === 'abstraction'}
                completedLevels={getCompletedLevels('abstraction')}
                onLevelComplete={(lvl) => markCompleted('abstraction', lvl)}
                onNextPillar={() => setActivePillar('algorithms')}
              />
            </div>

            <div className={activePillar === 'algorithms' ? 'block' : 'hidden'}>
              <AlgorithmsStage
                key={`algorithms-${sessionKey}`}
                isActive={activePillar === 'algorithms'}
                completedLevels={getCompletedLevels('algorithms')}
                onLevelComplete={(lvl) => markCompleted('algorithms', lvl)}
                onOpenFolder={() => setActivePillar('folder')}
              />
            </div>

            {activeMeta && (
              <ScientificContextPanel
                pillar={activeMeta}
                onOpenFolder={() => setActivePillar('folder')}
              />
            )}
          </div>
        </main>

        {activePillar === 'folder' && <EditorialFooter />}
      </div>
    </div>
  );
}
