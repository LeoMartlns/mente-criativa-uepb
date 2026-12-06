import { useState } from 'react';
import { Download, ExternalLink, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ARTICLE_INFO, TEAM_MEMBERS } from '../data/articleContent';

type FolderVariant = 'triptico_claro' | 'triptico_escuro' | 'vertical_claro';

const FOLDER_FILES: Record<FolderVariant, { label: string; src: string; filename: string }> = {
  triptico_claro: {
    label: 'Tríptico Claro',
    src: './folder/folder_triptico_claro.png',
    filename: 'Folder_Mente_Criativa_Triptico_Claro_UEPB.png',
  },
  triptico_escuro: {
    label: 'Tríptico Escuro',
    src: './folder/folder_triptico_escuro.png',
    filename: 'Folder_Mente_Criativa_Triptico_Escuro_UEPB.png',
  },
  vertical_claro: {
    label: 'Card Vertical',
    src: './folder/folder_vertical_claro.png',
    filename: 'Folder_Mente_Criativa_Vertical_Claro_UEPB.png',
  },
};

export function FolderModalView() {
  const [variant, setVariant] = useState<FolderVariant>('triptico_claro');
  const currentUrl =
    typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
      ? window.location.href
      : 'https://leomartlns.github.io/mente-criativa-uepb/';

  const activeFolder = FOLDER_FILES[variant];

  return (
    <div className="space-y-5">
      {/* Banner superior com QR Code e Download */}
      <section className="ed-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6 items-center">
        <div className="space-y-3">
          <div
            className="ed-eyebrow flex items-center gap-2"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            <span
              className="inline-block w-5 h-[3px]"
              style={{ backgroundColor: 'var(--ed-terracotta)' }}
            />
            <span>MATERIAL COMPLEMENTAR DE DIVULGAÇÃO CIENTÍFICA</span>
          </div>
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight leading-snug">
            {ARTICLE_INFO.title}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            Este material sintetiza, em linguagem clara e acessível, os oito pontos essenciais do
            artigo científico de <strong>Camargo et al. (2023)</strong>, acompanhando o jogo{' '}
            <em>Mente Criativa</em> em formato digital ou impresso.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {(Object.keys(FOLDER_FILES) as FolderVariant[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setVariant(key)}
                className="ed-btn text-[11px]"
                style={{
                  backgroundColor: variant === key ? 'var(--ed-terracotta)' : 'var(--ed-bg)',
                  borderColor: variant === key ? 'var(--ed-terracotta)' : 'var(--ed-line)',
                  color: variant === key ? '#FAF6F5' : 'var(--ed-text)',
                }}
              >
                {FOLDER_FILES[key].label}
              </button>
            ))}

            <a
              href={activeFolder.src}
              download={activeFolder.filename}
              className="ed-btn text-[11px]"
              style={{
                backgroundColor: 'var(--ed-forest)',
                borderColor: 'var(--ed-forest)',
                color: '#FAF6F5',
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Baixar Folder (PNG)
            </a>

            <a
              href={ARTICLE_INFO.url}
              target="_blank"
              rel="noreferrer"
              className="ed-btn text-[11px]"
            >
              Ler Artigo na RBIE <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Cartão de QR Code para apresentação */}
        <div className="ed-well p-4 flex flex-col items-center text-center gap-2.5">
          <div
            className="font-editorial-mono text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>ACESSO RÁPIDO · QR CODE</span>
          </div>
          <div className="p-2.5 bg-white rounded-md border" style={{ borderColor: 'var(--ed-line)' }}>
            <QRCodeSVG value={currentUrl} size={136} bgColor="#FFFFFF" fgColor="#121214" level="M" />
          </div>
          <span
            className="font-editorial-mono text-[10px] leading-tight"
            style={{ color: 'var(--ed-text-muted)' }}
          >
            Aponte a câmera para abrir o jogo e o folder no celular
          </span>
        </div>
      </section>

      {/* Prévia do Folder Gráfico */}
      <section className="ed-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="ed-eyebrow" style={{ color: 'var(--ed-text-muted)' }}>
            PRÉVIA DO FOLDER EDITORIAL · {activeFolder.label.toUpperCase()}
          </span>
          <a
            href={activeFolder.src}
            target="_blank"
            rel="noreferrer"
            className="font-editorial-mono text-[11px] font-bold uppercase tracking-wider hover:underline"
            style={{ color: 'var(--ed-terracotta)' }}
          >
            Abrir imagem em tela cheia ↗
          </a>
        </div>
        <div className="ed-well p-2 flex justify-center">
          <img
            src={activeFolder.src}
            alt={`Folder de divulgação científica — ${activeFolder.label}`}
            className="max-w-full max-h-[620px] w-auto h-auto rounded object-contain"
          />
        </div>
      </section>

      {/* Síntese Estruturada dos 8 Tópicos do Artigo */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ed-card p-5 space-y-2.5">
          <div className="ed-eyebrow" style={{ color: 'var(--ed-terracotta)' }}>
            01 · AUTORES, INSTITUIÇÕES E PUBLICAÇÃO
          </div>
          <ul className="text-sm space-y-1" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.authors.map((a) => (
              <li key={a.name}>
                <strong>{a.name}</strong> — {a.institution}
              </li>
            ))}
          </ul>
          <p className="text-xs pt-2 border-t" style={{ borderColor: 'var(--ed-line)', color: 'var(--ed-text-muted)' }}>
            Publicado em <strong>{ARTICLE_INFO.publishedAt}</strong> na{' '}
            <strong>{ARTICLE_INFO.journal}</strong> ({ARTICLE_INFO.qualis}). DOI: {ARTICLE_INFO.doi}.
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <div className="ed-eyebrow" style={{ color: 'var(--ed-slate)' }}>
            02 · INTRODUÇÃO E OBJETIVO CENTRAL
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.introduction}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            <strong>Objetivo:</strong> {ARTICLE_INFO.objective}
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <div className="ed-eyebrow" style={{ color: 'var(--ed-ochre)' }}>
            03 · METODOLOGIA (CAMINHO DE PESQUISA)
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.methodology}
          </p>
        </div>

        <div className="ed-card p-5 space-y-2.5">
          <div className="ed-eyebrow" style={{ color: 'var(--ed-forest)' }}>
            04 · RESULTADOS E CONSIDERAÇÕES FINAIS
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            {ARTICLE_INFO.results}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ed-text-sec)' }}>
            <strong>Solução proposta:</strong> {ARTICLE_INFO.conclusions}
          </p>
        </div>
      </section>

      {/* Ficha Técnica da Equipe UEPB */}
      <section className="ed-card p-5 space-y-3">
        <div className="ed-eyebrow" style={{ color: 'var(--ed-terracotta)' }}>
          EQUIPE RESPONSÁVEL · UEPB CAMPUS VII (PATOS-PB) · CCEA
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.registration} className="ed-well p-3 space-y-1">
              <div className="font-display text-sm font-bold">{member.name}</div>
              <div
                className="font-editorial-mono text-[11px]"
                style={{ color: 'var(--ed-text-muted)' }}
              >
                Mat.: {member.registration}
              </div>
              <div
                className="font-editorial-mono text-[10px] break-all"
                style={{ color: 'var(--ed-terracotta)' }}
              >
                {member.email}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
