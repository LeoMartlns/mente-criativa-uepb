import { TEAM_MEMBERS } from '../data/articleContent';

export function EditorialFooter() {
  return (
    <div className="mt-6 space-y-4">
      <section
        className="ed-card px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center"
        aria-label="Ficha institucional da apresentação"
      >
        <div className="md:border-r md:pr-4" style={{ borderColor: 'var(--ed-line)' }}>
          <div
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            Artigo Base · RBIE (SBC)
          </div>
          <div className="font-display text-lg font-bold mt-1">QUALIS A3 · 2023</div>
          <div
            className="font-editorial-mono text-xs uppercase tracking-wider mt-0.5"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            UFPel &amp; IFSul · Estudo em Bagé-RS
          </div>
        </div>

        <div className="md:border-r md:pr-4" style={{ borderColor: 'var(--ed-line)' }}>
          <div
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            Componente Curricular
          </div>
          <div className="font-display text-lg font-bold mt-1">LPT I · GRAD.02946</div>
          <div
            className="font-editorial-mono text-xs uppercase tracking-wider mt-0.5"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            Profa. Suéllen Rodrigues Ramos da Silva
          </div>
        </div>

        <div>
          <div
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            Universidade Estadual da Paraíba
          </div>
          <div className="font-display text-lg font-bold mt-1">UEPB · CAMPUS VII</div>
          <div
            className="font-editorial-mono text-xs uppercase tracking-wider mt-0.5"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            CCEA · Ciência da Computação · Patos-PB
          </div>
        </div>
      </section>

      <footer
        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 font-editorial-mono text-xs tracking-wider uppercase"
        style={{ borderColor: 'var(--ed-line)', color: 'var(--ed-text-muted)' }}
      >
        <span>
          Equipe: {TEAM_MEMBERS.map((m) => m.shortName).join(' · ')}
        </span>
        <span>Mente Criativa · Projeto Unidade II</span>
      </footer>
    </div>
  );
}
