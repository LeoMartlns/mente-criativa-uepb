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

export default function App() {
  const [activePillar, setActivePillar] = useState<PillarId>('decomposition');
  const [isDark, setIsDark] = useState(false);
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
  }, [isDark]);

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

  const completedCount = Object.values(completedMap).filter(Boolean).length;
  const activeMeta = PILLARS.find((p) => p.id === activePillar);

  return (
    <div className="min-h-screen px-3 py-5 sm:px-6 sm:py-8">
      <div
        className="max-w-6xl mx-auto border-[1.5px] p-5 sm:p-8"
        style={{ borderColor: 'var(--ed-line)', backgroundColor: 'var(--ed-bg)' }}
      >
        <EditorialHeader
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          completedCount={completedCount}
          totalLevels={TOTAL_LEVELS}
        />

        <PillarNav
          active={activePillar}
          onSelect={setActivePillar}
          completedMap={completedMap}
        />

        {activePillar === 'folder' ? (
          <FolderModalView />
        ) : (
          <main className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-5 items-stretch">
            {activePillar === 'decomposition' && (
              <DecompositionStage
                onLevelComplete={(lvl) => markCompleted('decomposition', lvl)}
                onNextPillar={() => setActivePillar('patterns')}
              />
            )}

            {activePillar === 'patterns' && (
              <PatternsStage
                onLevelComplete={(lvl) => markCompleted('patterns', lvl)}
                onNextPillar={() => setActivePillar('abstraction')}
              />
            )}

            {activePillar === 'abstraction' && (
              <AbstractionStage
                onLevelComplete={(lvl) => markCompleted('abstraction', lvl)}
                onNextPillar={() => setActivePillar('algorithms')}
              />
            )}

            {activePillar === 'algorithms' && (
              <AlgorithmsStage
                onLevelComplete={(lvl) => markCompleted('algorithms', lvl)}
                onOpenFolder={() => setActivePillar('folder')}
              />
            )}

            {activeMeta && (
              <ScientificContextPanel
                pillar={activeMeta}
                onOpenFolder={() => setActivePillar('folder')}
              />
            )}
          </main>
        )}

        <EditorialFooter />
      </div>
    </div>
  );
}
