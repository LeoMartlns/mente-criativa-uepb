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
    >
      <div>
        <div
          className="pb-2.5 mb-3.5 border-b"
          style={{ borderColor: 'var(--ed-line)' }}
        >
          <div
            className="ed-eyebrow flex items-center gap-2 mb-1"
            style={{ color: pillar.accentVar }}
          >
            <span
              className="inline-block w-4 h-[2.5px]"
              style={{ backgroundColor: pillar.accentVar }}
            />
            <span>CONEXÃO COM O ARTIGO ({pillar.articlePage})</span>
          </div>
          <h3 className="font-display text-base font-bold uppercase tracking-tight">
            {pillar.title}
          </h3>
        </div>

        <div className="space-y-3.5">
          <div className="pb-3 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-[10px] font-bold tracking-widest uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Conceito no Artigo
            </h4>
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.theorySummary}
            </p>
          </div>

          <div className="pb-3 border-b" style={{ borderColor: 'var(--ed-line)' }}>
            <h4
              className="font-editorial-mono text-[10px] font-bold tracking-widest uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Achado em Bagé-RS
            </h4>
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.bageFinding}
            </p>
          </div>

          <div>
            <h4
              className="font-editorial-mono text-[10px] font-bold tracking-widest uppercase mb-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Como Demonstrar
            </h4>
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
              {pillar.classroomTip}
            </p>
          </div>
        </div>
      </div>

      <div
        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: 'var(--ed-line)' }}
      >
        <button type="button" onClick={onOpenFolder} className="ed-btn text-[11px] py-1.5 px-2.5">
          Ver Folder & QR Code
        </button>
        <a
          href={ARTICLE_INFO.url}
          target="_blank"
          rel="noreferrer"
          className="font-editorial-mono text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 hover:underline"
          style={{ color: pillar.accentVar }}
        >
          RBIE <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </aside>
  );
}
