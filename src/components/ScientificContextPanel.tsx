import { ExternalLink } from 'lucide-react';
import { ARTICLE_INFO, type PillarMeta } from '../data/articleContent';

interface ScientificContextPanelProps {
  pillar: PillarMeta;
  onOpenFolder: () => void;
}

export function ScientificContextPanel({ pillar, onOpenFolder }: ScientificContextPanelProps) {
  return (
    <aside
      className="ed-card p-5 flex flex-col justify-between gap-4"
      aria-label={`Conexão com o artigo — ${pillar.title}`}
    >
      <div>
        <div
          className="pb-3 mb-3.5 border-b-[2px]"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-bold uppercase">
              Conexão com o Artigo
            </h3>
            <span
              className="font-editorial-mono text-xs font-bold shrink-0"
              style={{ color: pillar.accentVar }}
            >
              {pillar.articlePage}
            </span>
          </div>
          <p className="font-editorial-mono text-xs mt-1" style={{ color: 'var(--ed-text-muted)' }}>
            FASE {pillar.index} · {pillar.title}
          </p>
        </div>

        <div>
          <h4
            className="font-display text-xs font-bold tracking-wider uppercase mb-1.5"
            style={{ color: pillar.accentVar }}
          >
            Conceito no Artigo
          </h4>
          <p className="text-sm leading-relaxed text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
            {pillar.theorySummary}
          </p>
        </div>
      </div>

      <div
        className="pt-3 border-t-[2px] flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: 'var(--ed-line)' }}
      >
        <button type="button" onClick={onOpenFolder} className="ed-btn !py-1.5 !px-3">
          Ver Folder &amp; QR
        </button>
        <a
          href={ARTICLE_INFO.url}
          target="_blank"
          rel="noreferrer"
          className="font-display text-sm font-bold uppercase tracking-wider inline-flex items-center gap-1.5 min-h-[36px] px-1 hover:underline"
          style={{ color: pillar.accentVar }}
        >
          RBIE <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
        </a>
      </div>
    </aside>
  );
}
