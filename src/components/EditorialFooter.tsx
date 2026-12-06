import { TEAM_MEMBERS } from '../data/articleContent';

export function EditorialFooter() {
  return (
    <div className="mt-6 space-y-4">
      <section
        className="ed-card px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center"
        style={{ borderColor: 'var(--ed-terracotta)' }}
      >
        <div className="md:border-r md:pr-4" style={{ borderColor: 'var(--ed-line)' }}>
          <div className="ed-eyebrow text-[11px]" style={{ color: 'var(--ed-terracotta)' }}>
            ARTIGO BASE · RBIE (SBC)
          </div>
          <div className="font-display text-lg font-bold mt-0.5">QUALIS A3 · 2023</div>
          <div
            className="font-editorial-mono text-[11px] uppercase tracking-wider"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            UFPEL & IFSUL · ESTUDO EM BAGÉ-RS
          </div>
        </div>

        <div className="md:border-r md:pr-4" style={{ borderColor: 'var(--ed-line)' }}>
          <div className="ed-eyebrow text-[11px]" style={{ color: 'var(--ed-terracotta)' }}>
            COMPONENTE CURRICULAR
          </div>
          <div className="font-display text-lg font-bold mt-0.5">LPT I · GRAD.02946</div>
          <div
            className="font-editorial-mono text-[11px] uppercase tracking-wider"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            PROFA. SUÉLLEN RODRIGUES RAMOS DA SILVA
          </div>
        </div>

        <div>
          <div className="ed-eyebrow text-[11px]" style={{ color: 'var(--ed-terracotta)' }}>
            UNIVERSIDADE ESTADUAL DA PARAÍBA
          </div>
          <div className="font-display text-lg font-bold mt-0.5">UEPB · CAMPUS VII</div>
          <div
            className="font-editorial-mono text-[11px] uppercase tracking-wider"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            CCEA · CIÊNCIA DA COMPUTAÇÃO · PATOS-PB
          </div>
        </div>
      </section>

      <footer
        className="pt-3 border-t-[1.5px] flex flex-wrap items-center justify-between gap-2 font-editorial-mono text-[11px] tracking-wider uppercase"
        style={{ borderColor: 'var(--ed-line)', color: 'var(--ed-text-muted)' }}
      >
        <span>
          EQUIPE: {TEAM_MEMBERS.map((m) => m.shortName.toUpperCase()).join(' · ')}
        </span>
        <span>MENTE CRIATIVA · PROJETO UNIDADE II</span>
      </footer>
    </div>
  );
}
