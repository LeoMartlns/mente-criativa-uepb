import { BookOpen, Check } from 'lucide-react';
import { PILLARS, type PillarId } from '../data/articleContent';

interface PillarNavProps {
  active: PillarId;
  onSelect: (id: PillarId) => void;
  completedMap: Record<string, boolean>;
}

export function PillarNav({ active, onSelect, completedMap }: PillarNavProps) {
  return (
    <nav className="grid grid-cols-2 md:grid-cols-5 gap-3 my-5" aria-label="Fases do Pensamento Computacional">
      {PILLARS.map((pillar) => {
        const isActive = active === pillar.id;
        const doneInPillar = [0, 1, 2].filter((lvl) => completedMap[`${pillar.id}-${lvl}`]).length;
        const isAllDone = doneInPillar === 3;

        return (
          <button
            key={pillar.id}
            type="button"
            onClick={() => onSelect(pillar.id)}
            className="text-left rounded-lg px-4 py-3.5 transition-all cursor-pointer relative"
            style={{
              backgroundColor: isActive ? 'var(--ed-surface-alt)' : 'var(--ed-surface)',
              border: `1.5px solid ${isActive ? pillar.accentVar : 'var(--ed-line)'}`,
              boxShadow: isActive ? `inset 4px 0 0 ${pillar.accentVar}` : 'none',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-display text-xl font-bold leading-none"
                style={{ color: pillar.accentVar }}
              >
                {pillar.index}
              </span>
              <span
                className="font-editorial-mono text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1"
                style={{
                  backgroundColor: isAllDone ? pillar.accentVar : 'var(--ed-bg)',
                  color: isAllDone ? '#FAF6F5' : 'var(--ed-text-muted)',
                  border: `1px solid ${isAllDone ? pillar.accentVar : 'var(--ed-line)'}`,
                }}
              >
                {isAllDone && <Check className="w-2.5 h-2.5" />}
                {doneInPillar}/3
              </span>
            </div>

            <span
              className="block font-editorial-mono text-[10px] tracking-widest uppercase mt-2"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              PILAR {pillar.index}
            </span>
            <span className="block font-display text-sm font-bold uppercase tracking-tight mt-0.5">
              {pillar.shortTitle}
            </span>
          </button>
        );
      })}

      {/* Aba Folder Científico & QR Code */}
      <button
        type="button"
        onClick={() => onSelect('folder')}
        className="col-span-2 md:col-span-1 text-left rounded-lg px-4 py-3.5 transition-all cursor-pointer"
        style={{
          backgroundColor: active === 'folder' ? 'var(--ed-surface-alt)' : 'var(--ed-surface)',
          border: `1.5px solid ${active === 'folder' ? 'var(--ed-text)' : 'var(--ed-line)'}`,
          boxShadow: active === 'folder' ? 'inset 4px 0 0 var(--ed-text)' : 'none',
        }}
      >
        <div className="flex items-center justify-between">
          <BookOpen className="w-5 h-5" style={{ color: 'var(--ed-terracotta)' }} />
          <span
            className="font-editorial-mono text-[10px] font-bold px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: 'var(--ed-bg)',
              color: 'var(--ed-text-muted)',
              border: '1px solid var(--ed-line)',
            }}
          >
            QR + 4K
          </span>
        </div>
        <span
          className="block font-editorial-mono text-[10px] tracking-widest uppercase mt-2"
          style={{ color: 'var(--ed-text-muted)' }}
        >
          COMPLEMENTAR
        </span>
        <span className="block font-display text-sm font-bold uppercase tracking-tight mt-0.5">
          Folder & Artigo
        </span>
      </button>
    </nav>
  );
}
