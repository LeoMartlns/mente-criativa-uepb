import { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';

interface EditorialHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  completedCount: number;
  totalLevels: number;
  onResetProgress: () => void;
}

export function EditorialHeader({
  isDark,
  onToggleTheme,
  completedCount,
  totalLevels,
  onResetProgress,
}: EditorialHeaderProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
  };

  return (
    <header
      className="pb-3 sm:pb-4 border-b"
      style={{ borderColor: 'var(--ed-line)' }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <svg
            width="32"
            height="24"
            viewBox="0 0 38 28"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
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

          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight uppercase leading-none whitespace-nowrap">
              Mente Criativa
            </h1>
            <p
              className="hidden sm:block font-editorial-mono text-xs tracking-wider uppercase mt-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              Os Quatro Pilares do Pensamento Computacional
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center rounded-md border overflow-hidden"
            style={{
              backgroundColor: 'var(--ed-surface)',
              borderColor: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-line)',
            }}
          >
            <span
              className="font-editorial-mono text-xs font-bold px-2.5 py-2 leading-none"
              style={{
                color: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-text-sec)',
              }}
              aria-label={`${completedCount} de ${totalLevels} níveis demonstrativos concluídos`}
            >
              {completedCount}/{totalLevels}
              <span
                className="hidden sm:inline font-normal ml-1"
                style={{ color: 'var(--ed-text-muted)' }}
              >
                níveis
              </span>
            </span>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmingReset((v) => !v)}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center border-l cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--ed-line)',
                  color: confirmingReset ? 'var(--ed-terracotta)' : 'var(--ed-text-muted)',
                }}
                aria-label="Zerar progresso para nova apresentação"
                aria-expanded={confirmingReset}
                title="Zerar progresso (0/12)"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="ed-btn !px-3"
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
          >
            {isDark ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
            <span className="hidden sm:inline">{isDark ? 'Claro' : 'Escuro'}</span>
          </button>
        </div>
      </div>

      {confirmingReset && (
        <div
          role="region"
          aria-label="Confirmação para zerar progresso"
          className="mt-3 px-3 py-2.5 rounded-md border flex flex-wrap items-center justify-between gap-2 text-xs font-editorial-mono"
          style={{
            backgroundColor: 'var(--ed-surface)',
            borderColor: 'var(--ed-terracotta)',
          }}
        >
          <span style={{ color: 'var(--ed-text)' }}>
            Zerar o contador ({completedCount}/{totalLevels} → 0/{totalLevels}) para iniciar nova
            apresentação?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="ed-btn !min-h-[36px] !py-1 !px-3"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: 'var(--ed-on-accent)',
              }}
            >
              Sim, zerar
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="ed-btn !min-h-[36px] !py-1 !px-3"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
