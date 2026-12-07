import { ExternalLink } from 'lucide-react';
import { ARTICLE_INFO, type PillarMeta } from '../data/articleContent';

interface ScientificContextPanelProps {
  pillar: PillarMeta;
  onOpenFolder: () => void;
}

export function ScientificContextPanel({ pillar, onOpenFolder }: ScientificContextPanelProps) {
  return (
    <aside
      className="rounded-lg p-5 flex flex-col justify-between gap-4 border"
      style={{ backgroundColor: 'var(--ed-bg)', borderColor: 'var(--ed-line)' }}
      aria-label={`Conexão com o artigo — ${pillar.title}`}
    >
      <div>
        <div
          className="pb-3 mb-3.5 border-b"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-bold uppercase">
              Conexão com o Artigo
            </h3>
            <span
              className="font-editorial-mono text-xs font-semibold shrink-0"
              style={{ color: pillar.accentVar }}
            >
              {pillar.articlePage}
            </span>
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--ed-text-muted)' }}>
            Pilar {pillar.index} · {pillar.title}
          </p>
        </div>

        <div className="space-y-3.5">
          <div className="pb-3 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Conceito no Artigo
            </h4>
            <p className="text-sm leading-relaxed text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.theorySummary}
            </p>
          </div>

          <div className="pb-3 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Achado em Bagé-RS
            </h4>
            <p className="text-sm leading-relaxed text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.bageFinding}
            </p>
          </div>

          <div>
            <h4
              className="font-editorial-mono text-xs font-bold tracking-wider uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Na Bancada
            </h4>
            <p className="text-sm leading-relaxed text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.classroomTip}
            </p>
          </div>
        </div>
      </div>

      <div
        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: 'var(--ed-line)' }}
      >
        <button type="button" onClick={onOpenFolder} className="ed-btn !py-1.5 !px-3">
          Ver Folder &amp; QR
        </button>
        <a
          href={ARTICLE_INFO.url}
          target="_blank"
          rel="noreferrer"
          className="font-editorial-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 min-h-[36px] px-1 hover:underline"
          style={{ color: pillar.accentVar }}
        >
          RBIE <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
        </a>
      </div>
    </aside>
  );
}
