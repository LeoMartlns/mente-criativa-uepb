import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Maximize2, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ARTICLE_INFO, TEAM_MEMBERS } from '../data/articleContent';

type FolderVariant = 'triptico_claro' | 'triptico_escuro' | 'vertical_claro';

const FOLDER_FILES: Record<
  FolderVariant,
  { label: string; src: string; filename: string; width: number; height: number }
> = {
  triptico_claro: {
    label: 'Tríptico Claro',
    src: './folder/folder_triptico_claro.png',
    filename: 'Folder_Mente_Criativa_Triptico_Claro_UEPB.png',
    width: 3840,
    height: 2160,
  },
  triptico_escuro: {
    label: 'Tríptico Escuro',
    src: './folder/folder_triptico_escuro.png',
    filename: 'Folder_Mente_Criativa_Triptico_Escuro_UEPB.png',
    width: 3840,
    height: 2160,
  },
  vertical_claro: {
    label: 'Card Vertical',
    src: './folder/folder_vertical_claro.png',
    filename: 'Folder_Mente_Criativa_Vertical_Claro_UEPB.png',
    width: 2160,
    height: 2700,
  },
};

export function FolderModalView() {
  const [variant, setVariant] = useState<FolderVariant>('triptico_claro');
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeModalBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentUrl =
    typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
      ? window.location.href
      : 'https://leomartlns.github.io/mente-criativa-uepb/';
  const shortDisplayUrl = currentUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

  const activeFolder = FOLDER_FILES[variant];

  useEffect(() => {
    if (!qrFullscreen) return;
    closeModalBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQrFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qrFullscreen]);

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard sem HTTPS
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner superior com 2 ações principais + Cartão de QR Code projetável */}
      <section className="ed-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1fr_272px] gap-6 items-center">
        <div className="space-y-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight leading-snug">
            {ARTICLE_INFO.title}
          </h2>
          <p className="text-sm leading-relaxed text-pretty" style={{ color: 'var(--ed-text-sec)' }}>
            Este material sintetiza, em linguagem clara e acessível, os oito pontos essenciais do
            artigo científico de <strong>Camargo et al. (2023)</strong>, acompanhando o jogo{' '}
            <strong>Mente Criativa</strong> em formato digital ou impresso.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={activeFolder.src}
              download={activeFolder.filename}
              className="ed-btn"
              style={{
                backgroundColor: 'var(--ed-forest)',
                borderColor: 'var(--ed-forest)',
                color: 'var(--ed-on-accent)',
              }}
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
              Baixar Folder (PNG)
            </a>

            <a
              href={ARTICLE_INFO.url}
              target="_blank"
              rel="noreferrer"
              className="ed-btn"
            >
              Ler Artigo na RBIE <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>

        {/* Cartão de QR Code para apresentação em sala */}
        <div className="ed-zone p-4 flex flex-col items-center text-center gap-2.5">
          <div
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase flex items-center gap-1.5"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            <QrCode className="w-4 h-4" strokeWidth={1.5} />
            <span>Acesso Rápido · QR Code</span>
          </div>
          <div className="p-2.5 bg-white rounded-md border" style={{ borderColor: 'var(--ed-line)' }}>
            <QRCodeSVG
              value={currentUrl}
              size={168}
              bgColor="#FFFFFF"
              fgColor="#121214"
              level="M"
              title="QR Code para abrir o jogo Mente Criativa no celular"
            />
          </div>
          <div className="w-full space-y-1.5">
            <button
              type="button"
              onClick={() => setQrFullscreen(true)}
              className="ed-btn w-full"
              style={{
                backgroundColor: 'var(--ed-terracotta)',
                borderColor: 'var(--ed-terracotta)',
                color: 'var(--ed-on-accent)',
              }}
            >
              <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
              Projetar QR em Tela Cheia
            </button>
            <button
              type="button"
              onClick={copyShareUrl}
              className="ed-btn w-full"
              aria-live="polite"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  Link Copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" strokeWidth={1.5} />
                  Copiar Link
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Prévia do Folder Gráfico com seletor segmentado separado das ações */}
      <section className="ed-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Versões do folder">
            {(Object.keys(FOLDER_FILES) as FolderVariant[]).map((key) => {
              const active = variant === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setVariant(key)}
                  aria-pressed={active}
                  className="ed-btn !min-h-[36px] !py-1.5 !px-3"
                  style={{
                    backgroundColor: active ? 'var(--ed-terracotta)' : 'var(--ed-bg)',
                    borderColor: active ? 'var(--ed-terracotta)' : 'var(--ed-line)',
                    color: active ? 'var(--ed-on-accent)' : 'var(--ed-text)',
                  }}
                >
                  {FOLDER_FILES[key].label}
                </button>
              );
            })}
          </div>

          <a
            href={activeFolder.src}
            target="_blank"
            rel="noreferrer"
            className="font-editorial-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 min-h-[36px] hover:underline"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            Abrir imagem em tela cheia <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          </a>
        </div>

        <div className="ed-zone p-2 flex justify-center">
          <img
            src={activeFolder.src}
            width={activeFolder.width}
            height={activeFolder.height}
            loading="lazy"
            decoding="async"
            alt={`Folder de divulgação científica — ${activeFolder.label}`}
            className="max-w-full max-h-[620px] w-auto h-auto rounded object-contain"
          />
        </div>
      </section>

      {/* Síntese Estruturada dos 8 Tópicos do Artigo */}
      <section
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        aria-label="Síntese estruturada do artigo"
      >
        <div className="ed-card p-5 space-y-2.5">
          <h3
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            01 · Autores, Instituições e Publicação
          </h3>
          <ul className="text-sm space-y-1" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.authors.map((a) => (
              <li key={a.name}>
                <strong>{a.name}</strong> — {a.institution}
              </li>
            ))}
          </ul>
          <p
            className="text-xs pt-2 border-t"
            style={{ borderColor: 'var(--ed-line)', color: 'var(--ed-text-muted)' }}
          >
            Publicado em <strong>{ARTICLE_INFO.publishedAt}</strong> na{' '}
            <strong>{ARTICLE_INFO.journal}</strong> ({ARTICLE_INFO.qualis}). DOI:{' '}
            {ARTICLE_INFO.doi}.
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <h3
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-slate)' }}
          >
            02 · Introdução e Objetivo Central
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.introduction}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            <strong>Objetivo:</strong> {ARTICLE_INFO.objective}
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <h3
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-ochre)' }}
          >
            03 · Metodologia (Caminho de Pesquisa)
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.methodology}
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <h3
            className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--ed-forest)' }}
          >
            04 · Resultados e Considerações Finais
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.results}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            <strong>Solução proposta:</strong> {ARTICLE_INFO.conclusions}
          </p>
        </div>
      </section>

      {/* Ficha Técnica da Equipe UEPB */}
      <section className="ed-card p-5 space-y-3" aria-label="Equipe responsável">
        <h3
          className="font-editorial-mono text-xs font-bold tracking-wider uppercase"
          style={{ color: 'var(--ed-terracotta)' }}
        >
          Equipe Responsável · UEPB Campus VII (Patos-PB) · CCEA
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.registration} className="ed-zone p-3 space-y-1">
              <div className="font-display text-sm font-bold">{member.name}</div>
              <div
                className="font-editorial-mono text-xs"
                style={{ color: 'var(--ed-text-muted)' }}
              >
                Mat.: {member.registration}
              </div>
              <div
                className="font-editorial-mono text-xs break-all"
                style={{ color: 'var(--ed-terracotta)' }}
              >
                {member.email}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Fullscreen de Projeção do QR Code em Sala */}
      {qrFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(13, 13, 15, 0.84)' }}
          onClick={() => setQrFullscreen(false)}
        >
          <div
            className="rounded-xl p-6 sm:p-8 max-w-md w-full text-center space-y-4"
            style={{
              backgroundColor: '#FAF6F5',
              color: '#121214',
              border: '2px solid #983422',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3
                id="qr-modal-title"
                className="font-display text-base font-bold uppercase tracking-tight"
                style={{ color: '#983422' }}
              >
                Mente Criativa · Acesso em Sala
              </h3>
              <button
                ref={closeModalBtnRef}
                type="button"
                onClick={() => setQrFullscreen(false)}
                className="ed-btn !min-h-[40px] !px-3"
                style={{
                  backgroundColor: '#FAF6F5',
                  color: '#121214',
                  borderColor: '#CFC6BC',
                }}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
                Fechar
              </button>
            </div>

            <div
              className="p-4 bg-white rounded-lg inline-block border"
              style={{ borderColor: '#CFC6BC' }}
            >
              <QRCodeSVG
                value={currentUrl}
                size={300}
                bgColor="#FFFFFF"
                fgColor="#121214"
                level="M"
                className="w-full max-w-[300px] h-auto"
              />
            </div>

            <div className="font-editorial-mono text-sm font-bold break-all">
              {shortDisplayUrl}
            </div>
            <p className="text-xs" style={{ color: '#5E5952' }}>
              Aponte a câmera do celular para abrir o jogo demonstrativo e o folder científico.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
