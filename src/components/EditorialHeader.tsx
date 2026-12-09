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
      className="pb-3 sm:pb-4 border-b-[2.5px]"
      style={{ borderColor: 'var(--ed-border)' }}
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Emblema pixel art 2D (quadros sobrepostos 16-bit) */}
          <svg
            viewBox="0 0 18 14"
            fill="none"
            className="w-7 h-[22px] sm:w-9 sm:h-7 shrink-0 pixel-svg"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="11" height="9" fill="var(--ed-surface)" />
            <rect x="0" y="0" width="11" height="1" fill="var(--ed-text)" />
            <rect x="0" y="8" width="11" height="1" fill="var(--ed-text)" />
            <rect x="0" y="0" width="1" height="9" fill="var(--ed-text)" />
            <rect x="10" y="0" width="1" height="9" fill="var(--ed-text)" />
            <rect x="6" y="4" width="11" height="9" fill="var(--ed-surface-alt)" />
            <rect x="6" y="4" width="11" height="1" fill="var(--ed-text)" />
            <rect x="6" y="12" width="11" height="1" fill="var(--ed-text)" />
            <rect x="6" y="4" width="1" height="9" fill="var(--ed-text)" />
            <rect x="16" y="4" width="1" height="9" fill="var(--ed-text)" />
            <rect x="10" y="7" width="3" height="3" fill="var(--ed-terracotta)" />
            <rect x="10" y="7" width="1" height="1" fill="var(--ed-on-accent)" />
          </svg>

          <div className="min-w-0">
            <h1
              className="font-display text-base sm:text-3xl font-bold uppercase leading-none truncate"
              style={{ textShadow: '2px 2px 0 var(--ed-shadow-soft)' }}
            >
              Mente Criativa
            </h1>
            <p
              className="hidden sm:block font-editorial-mono text-xs tracking-wider uppercase mt-1"
              style={{ color: 'var(--ed-text-muted)' }}
            >
              4 Pilares do Pensamento Computacional
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* HUD de Progresso estilo RPG 16-bit */}
          <div
            className="inline-flex items-center border-[2.5px] rounded-[2px] overflow-hidden"
            style={{
              backgroundColor: 'var(--ed-surface)',
              borderColor: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-border)',
              boxShadow: '2px 2px 0 var(--ed-shadow)',
            }}
          >
            <div
              className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-2"
              aria-label={`${completedCount} de ${totalLevels} fases concluídas`}
            >
              {/* Estrela pixel art */}
              <svg
                width="13"
                height="13"
                viewBox="0 0 9 9"
                className="shrink-0 pixel-svg"
                aria-hidden="true"
              >
                <rect x="4" y="0" width="1" height="9" fill="var(--ed-ochre)" />
                <rect x="0" y="4" width="9" height="1" fill="var(--ed-ochre)" />
                <rect x="3" y="2" width="3" height="5" fill="var(--ed-ochre)" />
                <rect x="2" y="3" width="5" height="3" fill="var(--ed-ochre)" />
                <rect x="4" y="3" width="1" height="1" fill="var(--ed-on-accent)" />
              </svg>

              <span
                className="font-editorial-mono text-xs sm:text-sm font-bold leading-none"
                style={{
                  color: completedCount === totalLevels ? 'var(--ed-forest)' : 'var(--ed-text)',
                }}
              >
                {completedCount}/{totalLevels}
              </span>

              {/* Mini barra segmentada de 12 pixels */}
              <div className="hidden md:flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: totalLevels }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1.5 h-3 inline-block"
                    style={{
                      backgroundColor:
                        i < completedCount ? 'var(--ed-forest)' : 'var(--ed-surface-alt)',
                      border: '1px solid var(--ed-border)',
                    }}
                  />
                ))}
              </div>
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmingReset((v) => !v)}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center border-l-[2px] cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--ed-border)',
                  color: confirmingReset ? 'var(--ed-terracotta)' : 'var(--ed-text-muted)',
                }}
                aria-label="Zerar progresso para nova apresentação"
                aria-expanded={confirmingReset}
                title="Zerar progresso (0/12)"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="ed-btn w-10 sm:w-[108px] !px-0 sm:!px-3 shrink-0"
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            )}
            <span className="hidden sm:inline">{isDark ? 'Dia' : 'Noite'}</span>
          </button>
        </div>
      </div>

      {confirmingReset && (
        <div
          role="region"
          aria-label="Confirmação para zerar progresso"
          className="mt-3 px-3.5 py-2.5 border-[2.5px] rounded-[2px] flex flex-wrap items-center justify-between gap-2 text-xs font-editorial-mono"
          style={{
            backgroundColor: 'var(--ed-surface)',
            borderColor: 'var(--ed-terracotta)',
            boxShadow: '3px 3px 0 var(--ed-shadow)',
          }}
        >
          <span style={{ color: 'var(--ed-text)' }}>
            Zerar o progresso ({completedCount}/{totalLevels} → 0/{totalLevels})?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="ed-btn !min-h-[36px] !py-1 !px-3"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-border)',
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
