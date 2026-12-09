import type { CSSProperties } from 'react';
import { Check, QrCode } from 'lucide-react';
import { PILLARS, type PillarId } from '../data/articleContent';

interface PillarNavProps {
  active: PillarId;
  onSelect: (id: PillarId) => void;
  completedMap: Record<string, boolean>;
}

export function PillarNav({ active, onSelect, completedMap }: PillarNavProps) {
  return (
    <nav
      className="flex md:grid md:grid-cols-5 gap-2 md:gap-2.5 overflow-x-auto md:overflow-visible snap-x no-scrollbar my-3 md:my-4 pb-1 md:pb-0"
      aria-label="Fases do jogo (atalhos 1 a 5)"
    >
      {PILLARS.map((pillar) => {
        const isActive = active === pillar.id;
        const doneInPillar = [0, 1, 2].filter((lvl) => completedMap[`${pillar.id}-${lvl}`]).length;
        const isAllDone = doneInPillar === 3;

        return (
          <button
            key={pillar.id}
            type="button"
            onClick={() => onSelect(pillar.id)}
            data-active={isActive}
            aria-current={isActive ? 'page' : undefined}
            className="ed-tab shrink-0 md:shrink snap-start min-h-[44px] px-3 py-2 md:px-3 md:py-2 flex flex-col justify-center gap-1"
            style={{ '--tab-accent': pillar.accentVar } as CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="font-editorial-mono text-xs font-bold shrink-0"
                  style={{ color: pillar.accentVar }}
                >
                  {pillar.index}
                </span>
                <span className="font-display text-sm font-bold uppercase whitespace-nowrap md:truncate">
                  {pillar.shortTitle}
                </span>
              </div>

              <span
                className="font-editorial-mono text-[11px] font-bold px-1.5 py-0.5 rounded-[2px] shrink-0 inline-flex items-center gap-0.5"
                style={{
                  backgroundColor: isAllDone ? pillar.accentVar : 'var(--ed-bg)',
                  color: isAllDone ? 'var(--ed-on-accent)' : 'var(--ed-text-muted)',
                  border: `1.5px solid ${isAllDone ? 'var(--ed-border)' : 'var(--ed-line)'}`,
                }}
                aria-label={`${doneInPillar} de 3 níveis concluídos`}
              >
                {isAllDone && <Check className="w-3 h-3" strokeWidth={2.4} />}
                {doneInPillar}/3
              </span>
            </div>

            <span
              className="hidden md:block text-xs truncate w-full"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              {pillar.subtitle}
            </span>
          </button>
        );
      })}

      {/* Aba Folder & QR Code */}
      <button
        type="button"
        onClick={() => onSelect('folder')}
        data-active={active === 'folder'}
        aria-current={active === 'folder' ? 'page' : undefined}
        className="ed-tab shrink-0 md:shrink snap-start min-h-[44px] px-3 py-2 md:px-3 md:py-2 flex flex-col justify-center gap-1"
        style={{ '--tab-accent': 'var(--ed-terracotta)' } as CSSProperties}
      >
        <div className="flex items-center gap-1.5 min-w-0 w-full">
          <QrCode
            className="w-4 h-4 shrink-0"
            strokeWidth={1.75}
            style={{ color: 'var(--ed-terracotta)' }}
          />
          <span className="font-display text-sm font-bold uppercase whitespace-nowrap md:truncate">
            Folder &amp; QR
          </span>
        </div>
        <span
          className="hidden md:block text-xs truncate w-full"
          style={{ color: 'var(--ed-text-muted)' }}
        >
          Artigo e equipe
        </span>
      </button>
    </nav>
  );
}
