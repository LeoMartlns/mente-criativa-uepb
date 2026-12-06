import { Moon, Sun } from 'lucide-react';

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
      className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b"
      style={{ borderColor: 'var(--ed-line)' }}
    >
      <div className="flex items-center gap-3.5">
        <svg width="32" height="24" viewBox="0 0 38 28" fill="none" aria-hidden="true">
          <rect
            x="1.5"
            y="1.5"
            width="22"
            height="16"
            rx="2.5"
            stroke="var(--ed-text)"
            strokeWidth="1.9"
          />
          <rect
            x="13.5"
            y="9.5"
            width="22"
            height="16"
            rx="2.5"
            stroke="var(--ed-text)"
            strokeWidth="1.9"
          />
          <circle cx="24.5" cy="17.5" r="3.2" fill="var(--ed-terracotta)" />
        </svg>

        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight uppercase leading-none">
            Mente Criativa
          </h1>
          <p
            className="font-editorial-mono text-[10px] tracking-[0.16em] uppercase mt-1"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            Os Quatro Pilares do Pensamento Computacional
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 ml-auto">
        <div
          className="font-editorial-mono text-[11px] font-bold px-2.5 py-1.5 rounded-md border"
          style={{
            backgroundColor: 'var(--ed-surface)',
            borderColor: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-line)',
            color: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-text-sec)',
          }}
          title="Níveis demonstrativos concluídos"
        >
          {completedCount} / {totalLevels}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="ed-btn py-1.5 px-3"
          aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
          title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isDark ? 'Claro' : 'Escuro'}</span>
        </button>
      </div>
    </header>
  );
}
