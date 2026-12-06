import { ExternalLink } from 'lucide-react';
import { ARTICLE_INFO, type PillarMeta } from '../data/articleContent';

interface ScientificContextPanelProps {
  pillar: PillarMeta;
  onOpenFolder: () => void;
}

export function ScientificContextPanel({ pillar, onOpenFolder }: ScientificContextPanelProps) {
  return (
    <aside className="ed-card p-5 flex flex-col justify-between gap-4">
      <div>
        <div
          className="pb-3 mb-4 border-b-[1.5px]"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div
            className="ed-eyebrow flex items-center gap-2 mb-1"
            style={{ color: pillar.accentVar }}
          >
            <span
              className="inline-block w-5 h-[3px]"
              style={{ backgroundColor: pillar.accentVar }}
            />
            <span>CONEXÃO COM O ARTIGO ({pillar.articlePage})</span>
          </div>
          <h3 className="font-display text-lg font-bold uppercase tracking-tight">
            {pillar.title}
          </h3>
        </div>

        <div className="space-y-4">
          <div className="pb-3.5 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase mb-1.5"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              01 · Fundamentação Teórica
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.theorySummary}
            </p>
          </div>

          <div className="pb-3.5 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase mb-1.5"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              02 · Achado em Bagé-RS (Camargo et al., 2023)
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.bageFinding}
            </p>
          </div>

          <div>
            <h4
              className="font-editorial-mono text-[11px] font-bold tracking-widest uppercase mb-1.5"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              03 · Guia de Demonstração
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.classroomTip}
            </p>
          </div>
        </div>
      </div>

      <div
        className="pt-3.5 border-t flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: 'var(--ed-line)' }}
      >
        <button type="button" onClick={onOpenFolder} className="ed-btn text-[11px]">
          Abrir Folder Científico
        </button>
        <a
          href={ARTICLE_INFO.url}
          target="_blank"
          rel="noreferrer"
          className="font-editorial-mono text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 hover:underline"
          style={{ color: pillar.accentVar }}
        >
          Artigo RBIE <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </aside>
  );
}
