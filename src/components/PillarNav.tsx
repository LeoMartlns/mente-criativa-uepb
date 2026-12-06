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
      className="grid grid-cols-2 md:grid-cols-5 gap-2.5 my-4"
      aria-label="Fases do jogo"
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
            className="text-left rounded-lg px-3.5 py-2.5 transition-all cursor-pointer flex items-center justify-between gap-2"
            style={{
              backgroundColor: isActive ? 'var(--ed-surface-alt)' : 'var(--ed-surface)',
              border: `1.5px solid ${isActive ? pillar.accentVar : 'var(--ed-line)'}`,
              boxShadow: isActive ? `inset 3.5px 0 0 ${pillar.accentVar}` : 'none',
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="font-editorial-mono text-xs font-bold"
                  style={{ color: pillar.accentVar }}
                >
                  {pillar.index}
                </span>
                <span className="font-display text-sm font-bold uppercase tracking-tight truncate">
                  {pillar.shortTitle}
                </span>
              </div>
              <span
                className="block text-[11px] truncate mt-0.5"
                style={{ color: 'var(--ed-text-muted)' }}
              >
                {pillar.subtitle}
              </span>
            </div>

            <span
              className="font-editorial-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 flex items-center gap-0.5"
              style={{
                backgroundColor: isAllDone ? pillar.accentVar : 'var(--ed-bg)',
                color: isAllDone ? '#FAF6F5' : 'var(--ed-text-muted)',
                border: `1px solid ${isAllDone ? pillar.accentVar : 'var(--ed-line)'}`,
              }}
            >
              {isAllDone && <Check className="w-2.5 h-2.5" />}
              {doneInPillar}/3
            </span>
          </button>
        );
      })}

      {/* Aba Folder & QR Code */}
      <button
        type="button"
        onClick={() => onSelect('folder')}
        className="col-span-2 md:col-span-1 text-left rounded-lg px-3.5 py-2.5 transition-all cursor-pointer flex items-center justify-between gap-2"
        style={{
          backgroundColor: active === 'folder' ? 'var(--ed-surface-alt)' : 'var(--ed-surface)',
          border: `1.5px solid ${active === 'folder' ? 'var(--ed-text)' : 'var(--ed-line)'}`,
          boxShadow: active === 'folder' ? 'inset 3.5px 0 0 var(--ed-text)' : 'none',
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ed-terracotta)' }} />
            <span className="font-display text-sm font-bold uppercase tracking-tight truncate">
              Folder & QR
            </span>
          </div>
          <span
            className="block text-[11px] truncate mt-0.5"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            Artigo e equipe
          </span>
        </div>
      </button>
    </nav>
  );
}
