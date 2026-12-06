import { Moon, Sun } from 'lucide-react';
import { ARTICLE_INFO } from '../data/articleContent';

interface EditorialHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  completedCount: number;
  totalLevels: number;
}

export function EditorialHeader({
  isDark,
  onToggleTheme,
  completedCount,
  totalLevels,
}: EditorialHeaderProps) {
  return (
    <header
      className="flex flex-wrap items-start justify-between gap-5 pb-5 border-b-[1.5px]"
      style={{ borderColor: 'var(--ed-line)' }}
    >
      <div className="space-y-1.5 max-w-2xl">
        <div
          className="ed-eyebrow flex items-center gap-2.5"
          style={{ color: 'var(--ed-terracotta)' }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--ed-terracotta)' }}
          />
          <span>JOGO DEMONSTRATIVO · OS QUATRO PILARES DO PENSAMENTO COMPUTACIONAL</span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight uppercase leading-tight">
          Mente Criativa
        </h1>

        <p className="text-sm" style={{ color: 'var(--ed-text-muted)' }}>
          Baseado em <strong style={{ color: 'var(--ed-text-sec)' }}>{ARTICLE_INFO.shortReference}</strong>
        </p>
      </div>

      <div className="flex flex-col items-end gap-2.5 ml-auto">
        <div className="flex items-center gap-3">
          {/* Emblema editorial UEPB · CC */}
          <div className="ed-card px-3.5 py-2 flex items-center gap-3">
            <svg width="34" height="26" viewBox="0 0 38 28" fill="none" aria-hidden="true">
              <rect
                x="1.5"
                y="1.5"
                width="22"
                height="16"
                rx="2.5"
                stroke="var(--ed-text)"
                strokeWidth="1.8"
              />
              <rect
                x="13.5"
                y="9.5"
                width="22"
                height="16"
                rx="2.5"
                stroke="var(--ed-text)"
                strokeWidth="1.8"
              />
              <circle cx="24.5" cy="17.5" r="3.2" fill="var(--ed-terracotta)" />
            </svg>
            <div className="leading-tight">
              <div className="font-editorial-mono text-xs font-bold tracking-widest">
                UEPB · CC
              </div>
              <div
                className="font-editorial-mono text-[10px] font-semibold tracking-widest uppercase"
                style={{ color: 'var(--ed-terracotta)' }}
              >
                CAMPUS VII · PATOS
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="ed-btn"
            aria-label={isDark ? 'Ativar modo editorial claro' : 'Ativar modo escuro'}
            title={isDark ? 'Alternar para Modo Claro (#FAF6F5)' : 'Alternar para Modo Escuro (#0D0D0F)'}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isDark ? 'Claro' : 'Escuro'}</span>
          </button>
        </div>

        <div className="font-editorial-mono text-[11px] tracking-wider uppercase flex items-center gap-2" style={{ color: 'var(--ed-text-muted)' }}>
          <span>Progresso demonstrativo:</span>
          <span
            className="px-2 py-0.5 rounded font-bold"
            style={{
              backgroundColor: 'var(--ed-surface-alt)',
              color: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-text)',
              border: '1px solid var(--ed-line)',
            }}
          >
            {completedCount} / {totalLevels} NÍVEIS
          </span>
        </div>
      </div>
    </header>
  );
}
